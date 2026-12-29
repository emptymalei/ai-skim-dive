// Reads content/curriculum.md, the plan of the whole site:
//   # Title, and a line or two under it
//   ## 1. A series, and a line about who it is for
//   ### 1.1 A part
//   - **A chapter** Its take-home message.
import fs from 'node:fs';
import path from 'node:path';

export function parseCurriculum(text, file = 'content/curriculum.md') {
  const plan = { title: 'Curriculum', intro: [], series: [] };
  let series = null, part = null;
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    const fail = why => { throw new Error(`${file}, line ${i + 1}: ${why}\n  ${line}`); };
    let m;
    if (!line) return;
    if ((m = line.match(/^# (.+)$/))) plan.title = m[1];
    else if ((m = line.match(/^## (\d+)\. (.+)$/))) { plan.series.push(series = { number: m[1], title: m[2], intro: [], parts: [] }); part = null; }
    else if ((m = line.match(/^### (\d+\.\d+) (.+)$/))) {
      if (!series) fail('a part needs a series ("## 1. Title") above it');
      series.parts.push(part = { number: m[1], title: m[2], chapters: [] });
    } else if ((m = line.match(/^- \*\*(.+?)\*\*\s*(.*)$/))) {
      if (!part) fail('a chapter needs a part ("### 1.1 Title") above it');
      part.chapters.push({ title: m[1], message: m[2] });
    } else if (/^[#\-|]/.test(line) || part) fail('expected "## 1. Series", "### 1.1 Part" or "- **Chapter** message"');
    else (series || plan).intro.push(line);
  });
  return plan;
}

// The plan, with a link on every chapter that is already on the site (matched by its title), or null without the file
export function loadCurriculum(site, root = process.cwd()) {
  const file = path.join(root, 'content/curriculum.md');
  if (!fs.existsSync(file)) return null;
  const plan = parseCurriculum(fs.readFileSync(file, 'utf8'));
  const key = t => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const live = new Map(site.series.flatMap(s => s.parts.flatMap(p => p.chapters)).filter(c => !c.data.draft).map(c => [key(c.title), c.url]));
  for (const s of plan.series) for (const p of s.parts) for (const c of p.chapters) c.url = live.get(key(c.title)) || null;
  return plan;
}
