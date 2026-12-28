// Refreshes content/curriculum.md from the working curriculum doc.
//   node scripts/curriculum-from-doc.mjs <the doc's "Curriculum" tab, exported as markdown>
// Only the table of contents is taken: series, parts, chapters and their messages. Planning notes
// (phases, what to write next, decisions, open questions) stay in the doc, because the site is public.
import fs from 'node:fs';
import { parseCurriculum } from '../slidebook/curriculum.mjs';

const [src, out = 'content/curriculum.md'] = process.argv.slice(2);
if (!src) { console.error('Usage: node scripts/curriculum-from-doc.mjs <exported.md>'); process.exit(1); }
const toc = fs.readFileSync(src, 'utf8').split(/^## /m).find(s => s.startsWith('Table of contents'));
if (!toc) { console.error('No "Table of contents" section in that file.'); process.exit(1); }

const old = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
// the title and the first lines of the page are written here, not in the doc, so they are kept
const head = old.split(/^## /m)[0].trim() || '# Curriculum';
const lines = [head];
for (const line of toc.split('\n').slice(1)) {
  const t = line.trim();
  let m;
  if ((m = t.match(/^### Series (\d+)\. (.+)$/))) lines.push('', `## ${m[1]}. ${m[2]}`, '');
  else if ((m = t.match(/^#### (\d+\.\d+) (.+)$/))) lines.push('', `### ${m[1]} ${m[2]}`, '');
  else if (t.startsWith('|')) {
    const [title, message] = t.slice(1, -1).split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, '|'));
    if (title === 'Chapter' || /^:?-+:?$/.test(title)) continue;
    lines.push(`- **${title}** ${message.replace(/\s*\(demo exists\)/, '')}`);
  } else if (t && lines.some(l => l.startsWith('## '))) lines.push(t);
}
const text = lines.join('\n').replace(/\n{3,}/g, '\n\n') + '\n';

const titles = s => s ? parseCurriculum(s).series.flatMap(x => x.parts.flatMap(p => p.chapters.map(c => c.title))) : [];
const before = titles(old), after = titles(text);
fs.writeFileSync(out, text);
console.log(`${after.length} chapters written to ${out}`);
if (old) {
  for (const t of after.filter(t => !before.includes(t))) console.log(`  + ${t}`);
  for (const t of before.filter(t => !after.includes(t))) console.log(`  - ${t}`);
}
