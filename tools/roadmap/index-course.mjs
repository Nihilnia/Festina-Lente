// Read-only indexer for the local course directory -> index.json
// Usage: node index-course.mjs "<courseRoot>" [outFile]   (default ./course-index.json; needs ffprobe on PATH; zips listed with Windows bsdtar). No absolute paths are stored.
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run = promisify(execFile);

const [root, outFile = path.join(import.meta.dirname, 'course-index.json')] = process.argv.slice(2);
if (!root) { console.error('usage: node index-course.mjs "<courseRoot>" [outFile]'); process.exit(1); }
const num = (name) => { const m = /^(\d+)\s*-\s*/.exec(name); return m ? Number(m[1]) : null; };
const strip = (name) => name.replace(/^\d+\s*-\s*/, '').replace(/\.[^.]+$/, '');

async function duration(file) {
  try {
    const { stdout } = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', file]);
    return Math.round(Number(stdout.trim()));
  } catch { return null; }
}
async function zipClass(file) {
  try {
    const { stdout } = await run('C:/Windows/System32/tar.exe', ['-tf', file], { maxBuffer: 64 * 1024 * 1024 });
    const entries = stdout.split(/\r?\n/).filter((e) => e && !e.startsWith('__MACOSX/') && !e.endsWith('/') && !e.endsWith('.DS_Store'));
    if (entries.some((e) => /\.(mp4|mkv|mov|webm|avi)$/i.test(e))) return { cls: 'video-archive', entries: entries.length };
    if (entries.length && entries.every((e) => /\.(jpe?g|png|gif|webp|pdf)$/i.test(e))) return { cls: 'slides', entries: entries.length };
    const roots = [...new Set(entries.map((e) => e.split('/')[0]))];
    return { cls: 'code', entries: entries.length, roots, hasPackageJson: entries.some((e) => /(^|\/)package\.json$/.test(e)) };
  } catch (err) { return { cls: 'unknown', error: String(err.message).slice(0, 200) }; }
}
function parseResourceLinks(file) {
  const out = {};
  if (!fs.existsSync(file)) return out;
  let cur = null;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const h = /^##\s+(\d+)\.\s+(.*)$/.exec(line);
    if (h) { cur = Number(h[1]); out[cur] = { heading: h[2].trim(), links: [] }; continue; }
    const l = /^-\s+\[(.*?)\]\((.*?)\)/.exec(line);
    if (l && cur != null) out[cur].links.push({ label: l[1], url: l[2] });
  }
  return out;
}
async function pool(items, n, fn) {
  const res = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; res[k] = await fn(items[k]); } }));
  return res;
}

const sections = [];
for (const d of fs.readdirSync(root, { withFileTypes: true })) {
  if (!d.isDirectory() || num(d.name) == null) continue;
  const dir = path.join(root, d.name);
  const resDir = path.join(dir, 'Resources and Links');
  const files = fs.readdirSync(dir, { withFileTypes: true }).filter((f) => f.isFile());
  const res = fs.existsSync(resDir) ? fs.readdirSync(resDir, { withFileTypes: true }).filter((f) => f.isFile()) : [];
  const videos = files.filter((f) => /\.mp4$/i.test(f.name)).map((f) => ({ number: num(f.name), title: strip(f.name), file: f.name, sizeBytes: fs.statSync(path.join(dir, f.name)).size }));
  const htmls = res.filter((f) => /\.html$/i.test(f.name)).map((f) => ({ number: num(f.name), title: strip(f.name), file: `Resources and Links/${f.name}`, sizeBytes: fs.statSync(path.join(resDir, f.name)).size }));
  const zips = res.filter((f) => /\.zip$/i.test(f.name)).map((f) => ({ number: num(f.name), title: strip(f.name), file: `Resources and Links/${f.name}`, sizeBytes: fs.statSync(path.join(resDir, f.name)).size }));
  const others = [...files.filter((f) => !/\.mp4$/i.test(f.name)).map((f) => f.name), ...res.filter((f) => !/\.(html|zip)$/i.test(f.name)).map((f) => `Resources and Links/${f.name}`)];
  sections.push({ number: num(d.name), title: strip(d.name + '.x'), dirName: d.name, videos, htmls, zips, others, resourceLinks: parseResourceLinks(path.join(resDir, 'resources-links.md')) });
}
sections.sort((a, b) => a.number - b.number);
const allVideos = sections.flatMap((s) => s.videos.map((v) => ({ s, v })));
await pool(allVideos, 8, async ({ s, v }) => { v.durationSec = await duration(path.join(root, s.dirName, v.file)); });
const allZips = sections.flatMap((s) => s.zips.map((z) => ({ s, z })));
await pool(allZips, 4, async ({ s, z }) => { Object.assign(z, await zipClass(path.join(root, s.dirName, z.file))); });
for (const s of sections) s.videos.sort((a, b) => a.number - b.number);
fs.writeFileSync(outFile, JSON.stringify({ generatedAt: new Date().toISOString(), sections }, null, 2));
const tot = allVideos.reduce((a, { v }) => a + (v.durationSec || 0), 0);
console.log(`sections=${sections.length} videos=${allVideos.length} missingDur=${allVideos.filter(({ v }) => v.durationSec == null).length} total=${(tot / 3600).toFixed(2)}h zips=${JSON.stringify(allZips.reduce((a, { z }) => ((a[z.cls] = (a[z.cls] || 0) + 1), a), {}))}`);
