// Prints section contents for tiering: node dump.mjs <fromSection> <toSection>
import fs from 'node:fs';
const j = JSON.parse(fs.readFileSync(new URL('./course-index.json', import.meta.url),'utf8'));
const [a,b] = process.argv.slice(2).map(Number);
const mm = s => `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
for (const s of j.sections.filter(s=>s.number>=a&&s.number<=b)) {
  const tot = s.videos.reduce((x,v)=>x+v.durationSec,0);
  console.log(`\n# S${s.number} ${s.title} [${(tot/60).toFixed(0)}m]`);
  const first = s.videos[0]?.number ?? 0;
  const items = [...s.videos.map(v=>({n:v.number,t:v.title,d:mm(v.durationSec),k:'v'})), ...s.htmls.map(h=>({n:h.number??-1,t:h.title,d:(h.sizeBytes/1024).toFixed(0)+'k',k:h.number==null?'H?':(h.number>=first?'A':'X')}))].sort((x,y)=>x.n-y.n);
  for (const i of items) {
    const rl = s.resourceLinks[i.n]; const st = rl && rl.links.some(l=>/start|\.zip/i.test(l.label+l.url)) ? ' *zip' : '';
    console.log(`${i.k} ${i.n} ${i.d} ${i.t}${st}`);
  }
}
