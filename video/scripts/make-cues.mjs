import fs from 'node:fs';
import path from 'node:path';

const dir = path.join(import.meta.dirname, '..', 'public', 'voice');
const toSec = (s) => { const [h, m, r] = s.split(':'); return +h * 3600 + +m * 60 + parseFloat(r.replace(',', '.')); };
const out = {};
for (let k = 1; k <= 6; k++) {
  const raw = fs.readFileSync(path.join(dir, `s${k}.vtt`), 'utf8').replace(/\r/g, '');
  const cues = [];
  for (const block of raw.split(/\n\n+/)) {
    const m = block.match(/(\d+:\d+:\d+[,.]\d+) --> (\d+:\d+:\d+[,.]\d+)\n([\s\S]+)/);
    if (m) cues.push({ start: toSec(m[1]), end: toSec(m[2]), text: m[3].replace(/\n/g, ' ').trim() });
  }
  for (let i = 0; i < cues.length - 1; i++) cues[i].end = Math.min(cues[i].end, cues[i + 1].start);
  out[k] = cues;
}
fs.writeFileSync(path.join(import.meta.dirname, '..', 'src', 'cues.json'), JSON.stringify(out, null, 1));
console.log(Object.entries(out).map(([k, v]) => `${k}:${v.length}cues`).join(' '));
