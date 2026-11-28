// Validates progress.json against index.json + progress.schema.json
// Usage: node validate.mjs [course-index.json] [repoRoot]   (needs `npm install` in tools/roadmap for ajv)
import fs from 'node:fs';
import path from 'node:path';
import Ajv2020Module from 'ajv/dist/2020.js';
import addFormatsModule from 'ajv-formats';
const Ajv2020 = Ajv2020Module.default ?? Ajv2020Module;
const addFormats = addFormatsModule.default ?? addFormatsModule;

const HERE = import.meta.dirname;
const [indexFile = path.join(HERE, 'course-index.json'), repoRoot = path.resolve(HERE, '../..')] = process.argv.slice(2);
const index = JSON.parse(fs.readFileSync(indexFile, 'utf8'));
const progress = JSON.parse(fs.readFileSync(path.join(repoRoot, 'progress.json'), 'utf8'));
const schema = JSON.parse(fs.readFileSync(path.join(repoRoot, 'progress.schema.json'), 'utf8'));
const errs = [];
const ok = (c, m) => { if (!c) errs.push(m); };

// 1. JSON Schema
const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
const validate = ajv.compile(schema);
if (!validate(progress)) for (const e of validate.errors.slice(0, 20)) errs.push(`schema ${e.instancePath} ${e.message}`);

const lessons = progress.sections.flatMap((s) => s.lessons.map((l) => ({ s, l })));
// 2. Every video exactly once; every non-resource article exactly once
const fileUse = new Map();
for (const { s, l } of lessons) for (const it of l.source) { const k = `${s.sourceDir}/${it.file}`; fileUse.set(k, (fileUse.get(k) || 0) + 1); }
let vids = 0, arts = 0;
for (const s of index.sections) {
  for (const v of s.videos) { vids++; ok(fileUse.get(`${s.dirName}/${v.file}`) === 1, `video not exactly once: ${s.dirName}/${v.file}`); }
  for (const h of s.htmls) { if (/^Module Resources$/i.test(h.title)) continue; arts++; ok(fileUse.get(`${s.dirName}/${h.file}`) === 1, `html not exactly once: ${s.dirName}/${h.file}`); }
  for (const z of s.zips) ok(fileUse.get(`${s.dirName}/${z.file}`) === 1, `zip not exactly once: ${s.dirName}/${z.file}`);
}
ok(progress.sections.length === index.sections.length, 'section count mismatch');
// 3. No absolute paths anywhere
const walk = (v, p) => { if (typeof v === 'string') { if (/^[A-Za-z]:[\\/]|^\\\\|^\/(?!\/)/.test(v) || /C:\\|Users[\\/]Nihil/i.test(v)) errs.push(`absolute path at ${p}: ${v}`); } else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, `${p}/${k}`); };
walk(progress, '');
// 4. Unique ids / repoDirs, lesson dirs under their section, length budget
const ids = new Set(), dirs = new Set(); let maxLen = 0, maxDir = '';
for (const { s, l } of lessons) {
  ok(!ids.has(l.id), `dup id ${l.id}`); ids.add(l.id);
  ok(!dirs.has(l.repoDir), `dup repoDir ${l.repoDir}`); dirs.add(l.repoDir);
  ok(l.repoDir.startsWith(s.repoDir + '/'), `repoDir outside section: ${l.repoDir}`);
  ok(!/[<>:"|?*&#%]/.test(l.repoDir) && !/[. ]$/.test(l.repoDir), `bad chars: ${l.repoDir}`);
  if (l.repoDir.length > maxLen) { maxLen = l.repoDir.length; maxDir = l.repoDir; }
  if (l.project.role === 'continues') ok(lessons.some(({ l: o }) => o.project.role === 'introduces' && o.project.id === l.project.id && o.project.dir === l.project.dir), `dangling project ${l.id} -> ${l.project.id}`);
  if (l.tier !== 'skip') ok(l.day != null && l.studyMin > 0, `unscheduled active item ${l.id}`);
}
// 5. Days monotonic in study order and none overloaded beyond a single item
let last = 0; const perDay = {};
for (const { l } of lessons) if (l.day) { ok(l.day >= last, `day order ${l.id}`); last = l.day; (perDay[l.day] ||= []).push(l.studyMin); }
const cap = progress.plan.hoursPerDay * 60;
for (const [d, m] of Object.entries(perDay)) { const t = m.reduce((a, b) => a + b, 0); if (t > cap && m.length > 1 && t - Math.max(...m) > cap) errs.push(`day ${d} overloaded ${t}`); }
const over = Object.entries(perDay).filter(([, m]) => m.reduce((a, b) => a + b, 0) > cap).map(([d, m]) => `${d}:${m.reduce((a, b) => a + b, 0)}`);
// 6. Deep path estimate: repo root + lesson dir + code/node_modules/... typical deep path
const DEEP = '/code/node_modules/@babel/plugin-transform-async-generator-functions/lib/index.js.map';
const rootLen = repoRoot.replace(/\\/g, '/').length + 1;

console.log(`videos=${vids} htmls=${arts} items=${lessons.length} maxRepoDir=${maxLen} (${maxDir})`);
console.log(`worst-case node_modules path ≈ ${rootLen + maxLen + DEEP.length} chars (MAX_PATH 260) · days over cap (single big build item): ${over.join(', ') || 'none'}`);
console.log(errs.length ? `FAIL (${errs.length})\n` + errs.slice(0, 40).join('\n') : 'ALL CHECKS PASSED');
process.exit(errs.length ? 1 : 0);
