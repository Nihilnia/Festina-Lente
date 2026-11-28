// Generates progress.json + ROADMAP.md from index.json + tiers.mjs
// Usage: node gen.mjs [course-index.json] [repoRoot]   (defaults: ./course-index.json, repo root)
import fs from 'node:fs';
import path from 'node:path';

// github.com/<owner>/<repo>/blob/<ref>/<path> -> raw.githubusercontent.com/<owner>/<repo>/<ref>/<path> (direct file, no redirect)
const toRawUrl = (u) => {
  const m = u.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+)$/);
  if (!m) throw new Error(`not a GitHub blob URL: ${u}`);
  return `https://raw.githubusercontent.com/${m[1]}/${m[2]}/${m[3]}`;
};
import { SECTIONS, STUDY_ORDER, EXERCISES, SUPPLEMENTS } from './tiers.mjs';

const HERE = import.meta.dirname;
const [indexFile = path.join(HERE, 'course-index.json'), repoRoot = path.resolve(HERE, '../..')] = process.argv.slice(2);
const index = JSON.parse(fs.readFileSync(indexFile, 'utf8'));
const DAY_MIN = 330;
const TIER = { m: 'must', s: 'skim', x: 'skip' };
const EXTRA_OVERRIDES = { 306: 'm' }; // "MUST READ - Redux createStore() is (not) deprecated"
const DUPLICATE_ZIPS = new Set([478, 650]); // byte-identical to 477 / 649
const SCAFFOLD_STARTERS = { 590: 'vite-react-ts' };
const ALT_STARTERS = new Set([411]); // alternative starter (Query pre-installed) — same project continues
const warn = [];

const pad3 = (n) => String(n).padStart(3, '0');
const pad2 = (n) => String(n).padStart(2, '0');
function slug(s, max = 40) {
  let out = s.toLowerCase().replace(/&/g, ' and ').replace(/\+/g, ' plus ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (out.length > max) { out = out.slice(0, max); const i = out.lastIndexOf('-'); if (i > 20) out = out.slice(0, i); out = out.replace(/-+$/, ''); }
  return out;
}
const safeDirName = (s) => s.replace(/&/g, 'and').replace(/[<>:"/\\|?*#%!^()[\]{}']/g, '').replace(/\s+/g, ' ').trim();
const ceil = (x) => Math.max(1, Math.ceil(x));
const isAbs = (p) => /^[A-Za-z]:|^[\\/]/.test(p);

function studyMinutes(item) {
  if (item.tier === 'skip') return 0;
  if (item.kind === 'video') {
    const base = item.tier === 'must' ? (item.durationSec * 1.6) / 60 : ((item.durationSec / 2) * 1.15) / 60;
    return ceil(base + (item._build || 0));
  }
  if (item.kind === 'article') return (item.tier === 'must' ? 10 : 5) + (item._build || 0);
  return item._min;
}

const out = { sections: [] };
const bySection = new Map(index.sections.map((s) => [s.number, s]));

for (const sn of STUDY_ORDER) {
  const src = bySection.get(sn);
  const cfg = SECTIONS[sn];
  if (!src || !cfg) throw new Error(`missing section ${sn}`);
  const sid = `s${pad2(sn)}`;
  const repoDir = `Section ${sn} — ${safeDirName(cfg.short)}`;
  const vmin = Math.min(...src.videos.map((v) => v.number));
  const isModuleRes = (h) => /^Module Resources$/i.test(h.title);
  const articles = src.htmls.filter((h) => !isModuleRes(h) && (h.number >= vmin || h.number >= 100));
  const exerciseHtmls = src.htmls.filter((h) => !isModuleRes(h) && h.number < vmin && h.number < 100);
  const moduleRes = src.htmls.filter(isModuleRes);
  const pdfs = src.others.filter((o) => /\.pdf$/i.test(o)).map((f) => ({ number: Number(/\/(\d+)\s*-/.exec(f)?.[1]), file: f }));

  // Raw numbered lessons (videos + articles) in number order
  const raw = [
    ...src.videos.map((v) => ({ kind: 'video', number: v.number, title: v.title, file: v.file, durationSec: v.durationSec })),
    ...articles.map((h) => ({ kind: 'article', number: h.number, title: h.title, file: h.file, durationSec: null })),
  ].sort((a, b) => a.number - b.number);
  const seen = new Set();
  for (const r of raw) { if (seen.has(r.number)) warn.push(`dup number ${r.number} in S${sn}`); seen.add(r.number); }

  const lessonLinks = src.resourceLinks || {};
  const sectionLinks = [];
  for (const [n, r] of Object.entries(lessonLinks)) if (!seen.has(Number(n))) sectionLinks.push(...r.links);

  const lessons = [];
  let project = null; let pCount = 0;
  const newProject = () => `${sid}-p${pad2(++pCount)}`;

  for (const r of raw) {
    const t = TIER[EXTRA_OVERRIDES[r.number] || (cfg.o && cfg.o[r.number]) || cfg.d];
    const shortT = Object.entries(TIER).find(([, v]) => v === t)[0];
    const rationale = (cfg.n && cfg.n[r.number]) || (cfg.rat && cfg.rat[shortT]) || '';
    const lrepo = `${repoDir}/${pad3(r.number)}-${slug(r.title)}`;
    const links = (lessonLinks[r.number]?.links || []).map((l) => ({ label: l.label, url: l.url }));

    // Source files and attachments
    const source = [{ file: r.file, kind: r.kind === 'video' ? 'video' : 'html', dest: r.kind === 'video' ? '.' : '_local/' }];
    let localStarter = null;
    for (const z of src.zips.filter((z) => z.number === r.number)) {
      if (z.cls === 'video-archive') source.push({ file: z.file, kind: 'video-archive', dest: null });
      else if (z.cls === 'slides') source.push({ file: z.file, kind: 'slides', dest: '_local/' });
      else if (z.cls === 'code' && DUPLICATE_ZIPS.has(z.number)) source.push({ file: z.file, kind: 'duplicate', dest: null });
      else if (z.cls === 'code') { source.push({ file: z.file, kind: 'code', dest: 'code/' }); localStarter = z.file; }
      else warn.push(`unknown zip ${z.file}`);
    }
    for (const p of pdfs.filter((p) => p.number === r.number)) source.push({ file: p.file, kind: 'pdf', dest: '_local/' });

    // Starter detection
    let starter = null;
    if (SCAFFOLD_STARTERS[r.number]) starter = { type: 'scaffold', template: SCAFFOLD_STARTERS[r.number] };
    else if (localStarter) starter = { type: 'local-zip', file: localStarter };
    else {
      const gh = links.find((l) => /github\.com\/.+\/blob\/.+\.zip$/i.test(l.url) && !/finished/i.test(l.label));
      const csb = links.find((l) => /codesandbox\.io/i.test(l.url) && /start/i.test(l.label));
      if (gh) starter = { type: 'remote-zip', url: gh.url, rawUrl: toRawUrl(gh.url) };
      else if (csb && !DUPLICATE_ZIPS.has(r.number)) starter = { type: 'external', url: csb.url };
    }
    let proj;
    if (starter && (ALT_STARTERS.has(r.number) || (project && project.starter.url && project.starter.url === starter.url))) {
      proj = { role: 'continues', id: project.id, dir: project.dir, alternativeStarter: ALT_STARTERS.has(r.number) ? starter : undefined };
    } else if (starter) {
      project = { id: newProject(), dir: `${lrepo}/code`, starter };
      proj = { role: 'introduces', id: project.id, dir: project.dir, starter };
    } else if (project) proj = { role: 'continues', id: project.id, dir: project.dir };
    else proj = { role: 'none' };
    if (proj.alternativeStarter === undefined) delete proj.alternativeStarter;

    const item = {
      id: `${sid}-l${pad3(r.number)}`, number: r.number, kind: r.kind, title: r.title,
      tier: t, speed: t === 'must' ? 1 : t === 'skim' ? 2 : null, rationale,
      durationSec: r.durationSec, studyMin: 0, day: null,
      source, links, repoDir: lrepo, project: proj,
      status: 'not_started', startedAt: null, completedAt: null,
      _build: cfg.build?.[r.number] || 0,
    };
    if (item._build) item.buildMin = item._build;
    lessons.push(item);
  }

  // Folded Udemy exercises → one replacement task
  const ex = EXERCISES[sn];
  if (exerciseHtmls.length && !ex) warn.push(`S${sn} has exercise htmls but no EXERCISES entry`);
  if (ex) {
    const exRepo = `${repoDir}/ex-${slug(ex.title.split(' — ')[0], 30)}`;
    let proj = { role: 'none' }; const starterFrom = ex.starterFrom;
    if (starterFrom?.startsWith('scaffold:')) proj = { role: 'introduces', id: `${sid}-ex`, dir: `${exRepo}/code`, starter: { type: 'scaffold', template: starterFrom.slice(9) } };
    else if (starterFrom) {
      const host = lessons.find((l) => l.project.role === 'introduces' && l.project.id === starterFrom);
      if (!host) warn.push(`exercise S${sn} starterFrom ${starterFrom} not found`);
      else proj = { role: 'continues', id: starterFrom, dir: host.project.dir };
    }
    lessons.push({
      id: `${sid}-ex`, number: null, kind: 'exercise', title: ex.title, tier: ex.tier, speed: null,
      rationale: ex.tier === 'skip' ? 'Udemy exercises for content you already know — nothing to do' : 'Replaces the Udemy in-browser exercises: do it in your own editor, no video',
      task: ex.task, replaces: exerciseHtmls.map((h) => h.title), starterFrom,
      durationSec: null, studyMin: 0, day: null,
      source: exerciseHtmls.map((h) => ({ file: h.file, kind: 'html', dest: '_local/' })), links: [],
      repoDir: exRepo, project: proj, status: 'not_started', startedAt: null, completedAt: null, _min: ex.min,
    });
  }
  // Modern supplements
  for (const sup of SUPPLEMENTS[sn] || []) {
    const supRepo = `${repoDir}/sup-${sup.slug}`;
    let proj = { role: 'none' };
    if (sup.starterFrom?.startsWith('scaffold:')) proj = { role: 'introduces', id: `${sid}-sup-${sup.slug}`, dir: `${supRepo}/code`, starter: { type: 'scaffold', template: sup.starterFrom.slice(9) } };
    else if (sup.starterFrom) {
      const host = lessons.find((l) => l.project.role === 'introduces' && l.project.id === sup.starterFrom);
      if (!host) warn.push(`supplement ${sup.slug} starterFrom ${sup.starterFrom} not found`);
      else proj = { role: 'continues', id: sup.starterFrom, dir: host.project.dir };
    }
    lessons.push({
      id: `${sid}-sup-${sup.slug}`, number: null, kind: 'supplement', title: sup.title, tier: 'supplement', speed: null,
      rationale: sup.rationale, task: sup.task, starterFrom: sup.starterFrom,
      durationSec: null, studyMin: 0, day: null, source: [],
      links: sup.links.map(([label, url]) => ({ label, url })),
      repoDir: supRepo, project: proj, status: 'not_started', startedAt: null, completedAt: null, _min: sup.min,
    });
  }
  for (const l of lessons) { l.studyMin = studyMinutes(l); }

  out.sections.push({
    id: sid, number: sn, title: src.title, shortTitle: cfg.short, track: cfg.track,
    sourceDir: src.dirName, repoDir, createdAt: null,
    links: [...moduleRes.map((h) => ({ label: 'Module Resources (local)', file: h.file })), ...sectionLinks.map((l) => ({ label: l.label, url: l.url }))],
    lessons,
  });
}

// Day schedule (greedy, study order)
let day = 1; let used = 0;
for (const s of out.sections) for (const l of s.lessons) {
  if (l.tier === 'skip' || !l.studyMin) continue;
  if (used > 0 && used + l.studyMin > DAY_MIN) { day++; used = 0; }
  l.day = day; used += l.studyMin;
}
const totalDays = day;
for (const s of out.sections) for (const l of s.lessons) { delete l._build; delete l._min; }

const TIERS = {
  must: { label: 'Must Watch', short: 'MUST', speed: 1, description: 'Core mental models and modern patterns — watch at 1× and code along' },
  skim: { label: 'Skim / 2×', short: 'SKIM', speed: 2, description: 'Useful refreshers, setup and solution walkthroughs — watch at 2×' },
  skip: { label: 'Skip', short: 'SKIP', speed: null, description: 'Outdated APIs, beginner JS filler or duplicated content — not scheduled' },
  supplement: { label: 'Modern Supplement', short: 'SUPP', speed: null, description: 'Current React / Next.js topics the course lacks or teaches in an outdated way — docs + hands-on task' },
};
const TRACKS = {
  core: { label: 'Core React', description: 'Components, state, effects, refs, context, forms and Actions (S1–S19)' },
  router: { label: 'Routing, Auth & Deploy', description: 'React Router data APIs, authentication, deployment (S22–S24)' },
  data: { label: 'Server State', description: 'TanStack Query (S25)' },
  typescript: { label: 'TypeScript', description: 'TypeScript fundamentals and React + TS (S32)' },
  redux: { label: 'Redux & Global State', description: 'Redux Toolkit, async Redux, store alternatives (S20, S21, S30)' },
  next: { label: 'Next.js & RSC', description: 'App Router, Server Components, Server Actions (S26, S27)' },
  extras: { label: 'Animations & Patterns', description: 'Motion and component patterns (S28, S29)' },
  testing: { label: 'Testing', description: 'Unit and component testing (S31)' },
  legacy: { label: 'Legacy & Bonus', description: 'Class components, summary and old-course bonus content (S14, S33–S40)' },
};
const progress = {
  $schema: './progress.schema.json',
  schemaVersion: 1,
  course: {
    title: 'React - The Complete Guide (incl. Next.js, Redux)', repo: 'Nihilnia/Festina-Lente', branch: 'main',
    pagesUrl: 'https://nihilnia.github.io/Festina-Lente/',
  },
  plan: { hoursPerDay: DAY_MIN / 60, totalDays, startDate: null, order: STUDY_ORDER },
  tiers: TIERS, tracks: TRACKS,
  updatedAt: new Date().toISOString(),
  sections: out.sections,
};
fs.writeFileSync(path.join(repoRoot, 'progress.json'), JSON.stringify(progress, null, 2) + '\n');

// ---------- ROADMAP.md ----------
const all = out.sections.flatMap((s) => s.lessons.map((l) => ({ s, l })));
const hm = (min) => { const h = Math.floor(min / 60), m = min % 60; return h ? `${h}h${m ? ' ' + pad2(m) + 'm' : ''}` : `${m}m`; };
const tierBadge = { must: '🟢 Must', skim: '🟡 Skim 2×', skip: '⚪ Skip', supplement: '🔵 Supplement' };
const kindLabel = { video: '▶', article: '📄', exercise: '🛠', supplement: '✚' };
const esc = (s) => String(s).replace(/\|/g, '\\|');
const md = [];
md.push('# Festina Lente — React Comeback Roadmap', '');
md.push('> *Festina lente* — make haste slowly. Generated from [`progress.json`](progress.json); the desktop app and the GitHub Pages site read the same file.', '');
md.push(`**Course:** ${progress.course.title}  `);
const sched = all.filter(({ l }) => l.day);
const totMin = sched.reduce((a, { l }) => a + l.studyMin, 0);
const vids = all.filter(({ l }) => l.kind === 'video');
md.push(`**Plan:** ${totalDays} study days at ${progress.plan.hoursPerDay} h/day · ${hm(totMin)} scheduled · ${vids.length} videos (${hm(Math.round(vids.reduce((a, { l }) => a + l.durationSec, 0) / 60))} raw runtime)`, '');
md.push('## Legend', '');
md.push('| Tier | Meaning | Time budget |', '|---|---|---|');
md.push('| 🟢 Must | Core mental models & modern patterns — 1×, code along | runtime × 1.6 |');
md.push('| 🟡 Skim 2× | Refreshers, setup, solution walkthroughs | runtime ÷ 2 × 1.15 |');
md.push('| ⚪ Skip | Outdated APIs, beginner filler, duplicates — not scheduled | 0 |');
md.push('| 🔵 Supplement | Modern topics the course lacks — docs + hands-on task | fixed estimate |');
md.push('', 'Kinds: ▶ video · 📄 text lecture · 🛠 replacement exercise (for the folded Udemy coding exercises) · ✚ supplement. **Build-first** lessons include extra minutes to build the project yourself before watching the solution.', '');
md.push('Project column: **★ new** = lesson introduces a starter project (extracted into `code/`), **↳ s04-p01** = continues that project, inside the folder of the lesson marked ★.', '');

md.push('## Tracks', '');
md.push('| Track | Sections | Must | Skim | Supp | Exercise | Skip | Study time |', '|---|---|---:|---:|---:|---:|---:|---:|');
for (const [tid, tr] of Object.entries(TRACKS)) {
  const ss = out.sections.filter((s) => s.track === tid);
  const ls = ss.flatMap((s) => s.lessons);
  const c = (f) => ls.filter(f).length;
  md.push(`| ${tr.label} | ${ss.map((s) => s.number).join(', ')} | ${c((l) => l.tier === 'must')} | ${c((l) => l.tier === 'skim')} | ${c((l) => l.tier === 'supplement')} | ${c((l) => l.kind === 'exercise' && l.tier !== 'skip')} | ${c((l) => l.tier === 'skip')} | ${hm(ls.reduce((a, l) => a + (l.day ? l.studyMin : 0), 0))} |`);
}
md.push('');

md.push('## Day plan', '');
md.push('| Day | Sections | From → To | Items | Time |', '|---:|---|---|---:|---:|');
for (let d = 1; d <= totalDays; d++) {
  const items = sched.filter(({ l }) => l.day === d);
  const secs = [...new Set(items.map(({ s }) => s.number))];
  const lab = ({ l }) => l.number != null ? `#${l.number}` : (l.kind === 'exercise' ? 'kata' : l.title.split(/[:—]/)[0].trim());
  md.push(`| ${d} | ${secs.map((n) => 'S' + n).join(', ')} | ${esc(lab(items[0]))} → ${esc(lab(items.at(-1)))} | ${items.length} | ${hm(items.reduce((a, { l }) => a + l.studyMin, 0))} |`);
}
md.push('');

md.push('## Sections (study order)', '');
for (const s of out.sections) {
  const ls = s.lessons; const active = ls.filter((l) => l.tier !== 'skip');
  const days = [...new Set(active.map((l) => l.day).filter(Boolean))];
  md.push(`### Section ${s.number} — ${s.shortTitle}`, '');
  md.push(`*${s.title}* · track **${TRACKS[s.track].label}** · ${active.length}/${ls.length} items scheduled · ${hm(active.reduce((a, l) => a + l.studyMin, 0))}${days.length ? ` · day${days.length > 1 ? 's' : ''} ${days[0]}${days.length > 1 ? '–' + days.at(-1) : ''}` : ''}`, '');
  if (active.length) {
    md.push('| # | | Lesson | Tier | Time | Day | Project | Why |', '|---:|---|---|---|---:|---:|---|---|');
    for (const l of active) {
      const proj = l.project.role === 'introduces' ? `★ new (${l.project.starter.type})` : l.project.role === 'continues' ? `↳ ${l.project.id}` : '';
      const why = l.kind === 'exercise' || l.kind === 'supplement'
        ? `${l.task}${l.links.length ? ' — ' + l.links.map((k) => `[${k.label}](${k.url})`).join(', ') : ''}`
        : l.rationale + (l.buildMin ? ` (+${hm(l.buildMin)} build)` : '');
      md.push(`| ${l.number ?? ''} | ${kindLabel[l.kind]} | ${esc(l.title)} | ${tierBadge[l.tier]} | ${hm(l.studyMin)} | ${l.day ?? ''} | ${proj} | ${esc(why)} |`);
    }
    md.push('');
  }
  const skipped = ls.filter((l) => l.tier === 'skip');
  if (skipped.length) {
    const reasons = [...new Set(skipped.map((l) => l.rationale))];
    md.push(`**Skipped (${skipped.length}):** ${skipped.map((l) => l.number ?? l.title).join(', ')}  `);
    md.push(`*${reasons.map(esc).join(' · ')}*`, '');
  }
}
fs.writeFileSync(path.join(repoRoot, 'ROADMAP.md'), md.join('\n'));

const cnt = (f) => all.filter(f).length;
console.log(`days=${totalDays} scheduled=${hm(totMin)} items=${all.length} must=${cnt(({ l }) => l.tier === 'must')} skim=${cnt(({ l }) => l.tier === 'skim')} skip=${cnt(({ l }) => l.tier === 'skip')} supp=${cnt(({ l }) => l.tier === 'supplement')} ex=${cnt(({ l }) => l.kind === 'exercise')}`);
if (warn.length) console.log('WARN:\n' + warn.join('\n'));
