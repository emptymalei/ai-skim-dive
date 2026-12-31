// Slidebook model: reads content/ (series > parts > chapters > one file per slide) and turns it into
// data the Astro pages render. The writing format lives here: ??? details, ::: pieces, [[links]], checks.
import fs from 'node:fs';
import path from 'node:path';
import { Marked } from 'marked';
import katex from 'katex';
import { pieceName } from './integration.mjs';
import { loadCurriculum } from './curriculum.mjs';

const ROOT = process.cwd();
const CONTENT = path.join(ROOT, 'content');
const NOTES = path.join(CONTENT, 'notes');
const PIECES = path.join(ROOT, 'src/pieces');
let DEV = false;
// draft chapters are left out of the built site, but the preview server and pull request previews show them
const SHOW_DRAFTS = process.env.SHOW_DRAFTS === '1';
let pieceNames = new Set();

// ---------- small helpers ----------
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const stripTags = s => String(s).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const slugOf = name => name.replace(/\.md$/, '').replace(/^\d+[-_.\s]*/, '');
const orderOf = name => { const m = name.match(/^(\d+)/); return m ? +m[1] : 1e9; };
const words = s => stripTags(s).trim().split(/\s+/).filter(Boolean).length;
const rel = (from, to) => { let r = path.posix.relative(path.posix.dirname(from), to); return r || path.posix.basename(to); };

const problems = [];
// a note is rendered once for every page that shows it, so the same problem is only reported once
const report = (level, where, msg) => { if (!problems.some(p => p.where === where && p.msg === msg)) problems.push({ level, where, msg }); };
const warn = (where, msg) => report('warning', where, msg);
const fail = (where, msg) => report('error', where, msg);

// Front matter: a small YAML subset (key: value, one level of nesting, [a, b] lists).
function frontMatter(src) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  if (!m) return { data: {}, body: src };
  const data = {}; let parent = null;
  for (const raw of m[1].split(/\r?\n/)) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    const kv = raw.match(/^(\s*)([\w-]+):\s*(.*)$/);
    if (!kv) continue;
    const [, indent, key, val] = kv;
    const value = parseScalar(val);
    if (indent && parent) data[parent][key] = value;
    else if (val === '') { data[key] = {}; parent = key; }
    else { data[key] = value; parent = null; }
  }
  return { data, body: src.slice(m[0].length) };
}
function parseScalar(v) {
  v = v.trim();
  if (/^".*"$|^'.*'$/.test(v)) return v.slice(1, -1);
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(v)) return +v;
  if (/^\[.*\]$/.test(v)) return v.slice(1, -1).split(',').map(s => parseScalar(s)).filter(s => s !== '');
  return v;
}

// {#id .class key=value key="two words" flag}
function parseAttrs(s) {
  const a = { classes: [] };
  if (!s) return a;
  const re = /#([\w-]+)|\.([\w-]+)|([\w-]+)=(?:"([^"]*)"|'([^']*)'|(\S+))|([\w-]+)/g;
  let m;
  while ((m = re.exec(s))) {
    if (m[1]) a.id = m[1];
    else if (m[2]) a.classes.push(m[2]);
    else if (m[3]) a[m[3]] = m[4] ?? m[5] ?? parseScalar(m[6]);
    else if (m[7]) a[m[7]] = true;
  }
  return a;
}

// ---------- reading the content tree ----------
function readTree() {
  const site = { title: 'Slidebook', intro: '', series: [] };
  const sitePath = path.join(CONTENT, 'site.md');
  if (fs.existsSync(sitePath)) {
    const { data, body } = frontMatter(fs.readFileSync(sitePath, 'utf8'));
    Object.assign(site, data); site.intro = body;
  }
  const dirs = p => fs.readdirSync(p, { withFileTypes: true }).filter(d => d.isDirectory() && !d.name.startsWith('.') && !d.name.startsWith('_') && d.name !== 'media' && d.name !== 'notes').map(d => d.name).sort((a, b) => orderOf(a) - orderOf(b) || a.localeCompare(b));
  const mds = p => fs.readdirSync(p).filter(f => f.endsWith('.md') && !f.startsWith('_')).sort((a, b) => orderOf(a) - orderOf(b) || a.localeCompare(b));
  const meta = (dir, file) => { const f = path.join(dir, file); return fs.existsSync(f) ? frontMatter(fs.readFileSync(f, 'utf8')) : { data: {}, body: '' }; };

  for (const sName of dirs(CONTENT)) {
    const sDir = path.join(CONTENT, sName); const sm = meta(sDir, '_series.md');
    const series = { slug: slugOf(sName), title: sm.data.title || slugOf(sName), data: sm.data, intro: sm.body, parts: [] };
    series.url = `${series.slug}/index.html`;
    for (const pName of dirs(sDir)) {
      const pDir = path.join(sDir, pName); const pm = meta(pDir, '_part.md');
      const part = { slug: slugOf(pName), title: pm.data.title || slugOf(pName), data: pm.data, intro: pm.body, chapters: [], series };
      part.number = series.parts.length + 1;
      for (const f of mds(pDir)) fail(path.relative(ROOT, path.join(pDir, f)), 'a chapter is a folder now, with one file per slide. Move this file\'s slides into a folder of their own');
      let hidden = 0;
      for (const cName of dirs(pDir)) {
        const cDir = path.join(pDir, cName);
        const ch = parseChapterDir(cDir);
        if (ch.data.draft && !DEV && !SHOW_DRAFTS) { hidden++; continue; }
        Object.assign(ch, { slug: slugOf(cName), part, series, number: part.chapters.length + 1 });
        ch.url = `${series.slug}/${part.slug}/${ch.slug}.html`;
        ch.title = ch.data.title || stripTags(ch.slides[0]?.headlineMd || ch.slug);
        part.chapters.push(ch);
      }
      // a part with nothing but drafts stays off the site until its first chapter is ready
      if (part.chapters.length || !hidden) series.parts.push(part);
      else series.hidden = true;
    }
    if (series.parts.length || !series.hidden) site.series.push(series);
  }
  return site;
}

// A chapter is a folder: _chapter.md holds its title and summary, and every other .md file is one slide.
// The slide's file name (without its number) is its lasting name, used in its address and in links.
function parseChapterDir(dir) {
  const rp = f => path.relative(ROOT, f);
  const metaFile = path.join(dir, '_chapter.md');
  const data = fs.existsSync(metaFile) ? frontMatter(fs.readFileSync(metaFile, 'utf8')).data : {};
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.md') && !f.startsWith('_')).sort((a, b) => orderOf(a) - orderOf(b) || a.localeCompare(b));
  const slides = [];
  for (const f of files) {
    const file = path.join(dir, f);
    const one = parseChapter(fs.readFileSync(file, 'utf8'), rp(file));
    if (one.slides.length > 1) fail(one.slides[1].where, 'one file is one slide. Move the part after this "---" line into a file of its own');
    const s = one.slides[0];
    if (!s) { warn(rp(file), 'this slide file is empty'); continue; }
    if (one.data.class) s.attrs.classes.push(...String(one.data.class).split(/\s+/));
    s.id = String(one.data.id || slugOf(f));
    s.file = rp(file);
    slides.push(s);
  }
  if (!slides.length) warn(rp(dir), 'this chapter has no slides yet');
  slides.forEach((s, i) => { s.n = i + 1; });
  const ids = new Map();
  for (const s of slides) { if (ids.has(s.id)) fail(s.where, `two slides are both named "${s.id}" (also ${ids.get(s.id)})`); ids.set(s.id, s.file); }
  return { data, file: rp(dir), slides };
}

// Split a markdown text into slides. A line "---" starts a new slide, a line "???" starts its details.
function parseChapter(src, file) {
  const { data, body } = frontMatter(src);
  const off = src.slice(0, src.length - body.length).split(/\r?\n/).length - 1;
  const lines = body.split(/\r?\n/);
  const slides = []; let cur = null; let fence = null;
  const start = attrs => { cur = { attrs: parseAttrs(attrs), face: [], details: null, line: 0 }; slides.push(cur); };
  lines.forEach((line, i) => {
    const f = line.match(/^\s*(```+|~~~+)/);
    if (f) { if (!fence) fence = f[1]; else if (line.trim().startsWith(fence)) fence = null; }
    if (!fence) {
      const sep = line.match(/^---\s*(\{.*\})?\s*$/);
      if (sep) { start(sep[1]); cur.line = off + i + 1; return; }
      if (/^\?\?\?\s*$/.test(line)) { if (!cur) start(); if (cur.details) fail(`${file}:${off + i + 1}`, 'a slide can only have one ??? details line'); cur.details = []; return; }
    }
    if (!cur) { if (!line.trim()) return; start(); cur.line = off + i + 1; }
    (cur.details ?? cur.face).push(line);
  });
  const ch = { data, file, slides: slides.filter(s => s.face.join('').trim() || (s.details && s.details.join('').trim())) };
  ch.slides.forEach((s, i) => {
    s.n = i + 1; s.id = s.attrs.id || String(s.n);
    s.where = `${file}:${s.line}`;
    s.faceMd = s.face.join('\n'); s.detailsMd = s.details ? s.details.join('\n') : '';
    const h = s.faceMd.match(/^#[ \t]+(.+)$/m); s.headlineMd = h ? h[1].trim() : '';
    s.labelMd = s.headlineMd || (s.face.find(l => l.trim() && !/^(:::|!\[|<)/.test(l.trim())) || '').trim();
  });
  const ids = new Set();
  for (const s of ch.slides) { if (s.attrs.id) { if (ids.has(s.id)) fail(s.where, `duplicate slide id #${s.id}`); ids.add(s.id); } }
  return ch;
}

// Deep-dive notes: content/notes/ holds one file per note (subfolders are only for your own grouping).
// The file name without its number is the note's name, so [[gradient-descent]] links to gradient-descent.md.
function readNotes() {
  const notes = [];
  if (!fs.existsSync(NOTES)) return notes;
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => orderOf(a.name) - orderOf(b.name) || a.name.localeCompare(b.name))
    .flatMap(e => e.name.startsWith('.') || e.name.startsWith('_') ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.md') ? [path.join(d, e.name)] : []);
  const seen = new Map();
  for (const file of walk(NOTES)) {
    const src = fs.readFileSync(file, 'utf8');
    const { data, body } = frontMatter(src);
    const off = src.slice(0, src.length - body.length).split(/\r?\n/).length - 1;
    const where = path.relative(ROOT, file);
    const lines = body.split(/\r?\n/);
    const h = lines.findIndex(l => /^#[ \t]+/.test(l));
    const titleMd = String(data.title || (h >= 0 ? lines[h].replace(/^#[ \t]+/, '').trim() : slugOf(path.basename(file))));
    if (h >= 0 && !data.title) lines.splice(h, 1);
    if (/^\s*\?\?\?\s*$/m.test(body)) warn(where, 'notes need no ??? line: a note is all depth, so the whole file is shown and the line is ignored');
    const note = {
      id: String(data.id || slugOf(path.basename(file))), file: where, where: `${where}:${off + 1}`, data,
      titleMd, kind: String(data.kind || 'Deep dive'), summaryMd: data.summary ? String(data.summary) : '',
      bodyMd: lines.join('\n').replace(/^\s*\?\?\?\s*$/m, ''),
    };
    note.url = `notes/${note.id}.html`;
    if (seen.has(note.id)) { fail(where, `two notes are both named "${note.id}" (also ${seen.get(note.id)})`); continue; }
    seen.set(note.id, where);
    notes.push(note);
  }
  return notes;
}

// ---------- rendering markdown ----------
// Formulas: $inline$ and $$display$$ (on lines of their own), rendered by KaTeX when the site is built.
let mathWhere = '';
function tex(src, displayMode) {
  try { return katex.renderToString(src, { displayMode, throwOnError: true, output: 'htmlAndMathml', strict: 'ignore' }); }
  catch (e) { fail(mathWhere, `formula ${displayMode ? '$$' : '$'}${src.trim()}${displayMode ? '$$' : '$'} has a mistake: ${String(e.message).replace(/^KaTeX parse error: /, '')}`); return `<code>${esc(src)}</code>`; }
}
const mathExtension = {
  extensions: [{
    name: 'mathBlock', level: 'block',
    start: s => s.match(/^\$\$/m)?.index,
    tokenizer(s) { const m = s.match(/^\$\$([\s\S]+?)\$\$[ \t]*(?:\n+|$)/); if (m) return { type: 'mathBlock', raw: m[0], text: m[1] }; },
    renderer: t => `<div class="math">${tex(t.text, true)}</div>\n`,
  }, {
    name: 'math', level: 'inline',
    start: s => { const i = s.search(/\$(?!\s)/); return i < 0 ? undefined : i; },
    // $...$ opens on a non-space and closes on a non-space not followed by a digit, so "$5 and $10" stays text
    tokenizer(s) { const m = s.match(/^\$\$([^$]+?)\$\$|^\$(?!\s)((?:\\.|[^\\$\n])+?)(?<!\s)\$(?!\d)/); if (m) return { type: 'math', raw: m[0], text: m[1] ?? m[2], display: !!m[1] }; },
    renderer: t => tex(t.text, t.display),
  }],
};
// A list under a "Sources" heading: each item that starts with a web link becomes
// the title, the website it goes to, and the words after the link on a line of their own.
function sourceLists(html) {
  return html.replace(/(<h2[^>]*>Sources?<\/h2>\s*)<ul>([\s\S]*?)<\/ul>/g, (_, head, items) =>
    `${head}<ul class="sources">${items.replace(/<li>\s*(<a href="https?:\/\/(?:www\.)?([^/":?#]+)[^"]*"[^>]*>[\s\S]*?<\/a>)([\s\S]*?)<\/li>/g, (_, link, site, rest) => {
      const about = rest.replace(/^\s*[.,:]?\s*/, '').trim();
      return `<li>${link} <span class="src-site">${site}</span>${about ? `<span class="src-about">${about}</span>` : ''}</li>`;
    })}</ul>`);
}
function makeMarked() {
  return new Marked({ gfm: true }).use(mathExtension);
}
const md = makeMarked();
const renderBlock = s => sourceLists(md.parse(s));
const renderInline = s => md.parseInline(s);

// ::: name attrs ... ::: blocks become components. Built-ins render here; others need components/<name>.js
const BUILTIN = {
  stat(inner) {
    const items = inner.split(/\r?\n/).filter(l => /^\s*[-*]\s+/.test(l)).map(l => l.replace(/^\s*[-*]\s+/, ''));
    return `<div class="stat">${items.map(it => {
      const m = it.match(/^\*\*(.+?)\*\*\s*(.*)$/);
      return m ? `<div><b>${renderInline(m[1])}</b><span>${renderInline(m[2])}</span></div>` : `<div><span>${renderInline(it)}</span></div>`;
    }).join('')}</div>`;
  },
  quiz(inner, attrs, where) {
    const lines = inner.split(/\r?\n/); const prompt = []; const opts = [];
    for (const l of lines) {
      const o = l.match(/^\s*[-*]\s+\[([ xX])\]\s+(.*)$/);
      if (o) opts.push({ ok: o[1] !== ' ', text: o[2], fb: [] });
      else if (opts.length) opts[opts.length - 1].fb.push(l.trim());
      else prompt.push(l);
    }
    if (!opts.length) fail(where, 'quiz has no options. Write them as "- [ ] wrong" and "- [x] right", with feedback indented below each');
    if (!opts.some(o => o.ok)) warn(where, 'quiz has no option marked right with [x]');
    return `<div class="quiz">${prompt.join('').trim() ? `<div class="q">${renderBlock(prompt.join('\n'))}</div>` : ''}<div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}" data-ok="${o.ok ? 1 : 0}" aria-pressed="false">${renderInline(o.text)}</button>`).join('')}</div>${opts.map((o, i) => `<div class="fb" data-fb="${i}" hidden>${renderBlock(o.fb.join('\n'))}</div>`).join('')}</div>`;
  },
  // ::: later  names chapters of the curriculum that go further, one per line. They become one quiet line that links to the curriculum page
  later(inner, attrs, where) {
    const plan = loadCurriculum({ series: [] });
    const titles = new Set((plan?.series || []).flatMap(s => s.parts.flatMap(p => p.chapters.map(c => c.title))));
    const names = inner.split(/\r?\n/).map(l => l.replace(/^\s*[-*]\s+/, '').trim()).filter(Boolean);
    for (const n of names) if (!titles.has(n)) warn(where, `"::: later" names "${n}", which is not a chapter in content/curriculum.md`);
    const list = names.map(n => `<b>${renderInline(n)}</b>`).join(', ').replace(/, (?=<b>[^,]*$)/, ' and ');
    return `<p class="later">More on this in later chapters: ${list}. <a href="../../curriculum/index.html">See the plan</a></p>`;
  },
  note(inner) { return `<aside class="note">${renderBlock(inner)}</aside>`; },
};
const INLINE_BUILTINS = new Set(['stat', 'quiz', 'note', 'later']);

function extractDirectives(mdText, where) {
  const out = []; const blocks = []; const lines = mdText.split(/\r?\n/);
  let open = null; let fence = null;
  for (const line of lines) {
    const f = line.match(/^\s*(```+|~~~+)/);
    if (f && !open) { if (!fence) fence = f[1]; else if (line.trim().startsWith(fence)) fence = null; }
    if (fence) { out.push(line); continue; }
    if (!open) {
      const m = line.match(/^:::\s*([\w-]+)\s*(.*)$/);
      if (m) { open = { name: m[1], attrs: parseAttrs(m[2].replace(/^\{|\}$/g, '')), body: [] }; continue; }
      out.push(line);
    } else if (/^:::\s*$/.test(line)) {
      blocks.push(open); out.push('', `<!--cmp:${blocks.length - 1}-->`, ''); open = null;
    } else open.body.push(line);
  }
  if (open) { fail(where, `"::: ${open.name}" is never closed with a ":::" line`); blocks.push(open); out.push('', `<!--cmp:${blocks.length - 1}-->`, ''); }
  // each block becomes a part: { html } for built-ins, { piece, props } for components in src/pieces/
  const parts = blocks.map(b => {
    const inner = b.body.join('\n');
    if (BUILTIN[b.name]) return { html: BUILTIN[b.name](inner, b.attrs, where) };
    if (!pieceNames.has(b.name)) { fail(where, `unknown piece "${b.name}". Add a component to src/pieces/ (have: ${[...pieceNames].join(', ') || 'none'}) or use a built-in (${Object.keys(BUILTIN).join(', ')})`); return { html: '' }; }
    const { classes, id, inline, visual, ...props } = b.attrs;
    if (inner.trim()) props.text = inner.trim();
    return { piece: b.name, props };
  });
  const visual = blocks.map(b => b.attrs.inline ? false : (b.attrs.visual ? true : !INLINE_BUILTINS.has(b.name)));
  return { md: out.join('\n'), parts, visual };
}
// split rendered html at the piece placeholders into a list of parts
function toParts(html, d) {
  const out = [];
  html.split(/(?:<p>)?<!--cmp:(\d+)-->(?:<\/p>)?/).forEach((chunk, i) => {
    if (i % 2) out.push(d.parts[+chunk]); else if (chunk.trim()) out.push({ html: chunk });
  });
  return out;
}

// [[target]] and [[target|label]] link to another slide, a chapter, or a deep-dive note.
// ch is the chapter the text belongs to (null inside a note, where [[#slide]] has no meaning).
const WIKI = /\[\[([^\]|]+?)(?:\|([^\]]+))?\]\]/g;
function resolveTarget(raw, ch, index) {
  const t = raw.trim();
  if (t.startsWith('#') && !ch) return null;
  const [cSlug, sId] = t.startsWith('#') ? [ch.slug, t.slice(1)] : t.split('#');
  const target = index.chapters.get(cSlug);
  const note = sId === undefined ? index.notes.get(t) : null;
  if (!target) {
    // Obsidian style: a bare slide name, when exactly one slide has it (this chapter wins)
    if (sId !== undefined) return null;
    const own = ch?.slides.find(s => s.id === t);
    const hits = own ? [{ ch, slide: own }] : index.order.flatMap(c => c.slides.filter(s => s.id === t).map(slide => ({ ch: c, slide })));
    if (note && hits.length) return { clash: `a note and a slide are both called "${t}". Rename one of them so the link knows which you mean` };
    if (note) return { note };
    return hits.length === 1 ? hits[0] : null;
  }
  if (sId === undefined) return note ? { clash: `a note and a chapter are both called "${t}". Rename one of them so the link knows which you mean` } : { ch: target, slide: null };
  const slide = target.slides.find(s => s.id === sId);
  return slide ? { ch: target, slide } : null;
}
// apply fn to the parts of a markdown text that are not code (fenced blocks or `inline` spans)
function outsideCode(mdText, fn, codeFn = c => c) {
  return mdText.split(/(^(?:```|~~~)[^\n]*\n[\s\S]*?^(?:```|~~~)[ \t]*$)/m).map((chunk, i) => i % 2 ? codeFn(chunk)
    : chunk.split(/(`+[^`\n]*?`+)/).map((c, j) => j % 2 ? codeFn(c) : fn(c)).join('')).join('');
}
// a link to a note: it points at the note's own page, and on a chapter page it opens the note as a panel instead
const noteLink = (note, url, label) => `<a class="dive" data-note="${esc(note.id)}" href="${esc(rel(url, note.url))}">${label}</a>`;
// ctx: { ch, url, where } — the chapter (or null), the address of the page being built, and where to report problems
function linkWikis(mdText, ctx, index) {
  const { ch, url, where } = ctx;
  return outsideCode(mdText, t => t.replace(WIKI, (all, target, label) => {
    const r = resolveTarget(target, ch, index);
    if (r?.clash) { fail(where, `link [[${target}]]: ${r.clash}`); return label || target; }
    if (!r) { fail(where, `link [[${target}]] points nowhere. Use [[chapter-slug]], [[chapter-slug#slide-id]], [[#slide-id]] or [[note-name]]${ch ? '' : ' (a note needs the chapter: [[chapter-slug#slide-id]])'}`); return label || target; }
    if (r.note) return noteLink(r.note, url, label ? renderInline(label) : renderInline(r.note.titleMd));
    const text = label || (r.slide ? stripTags(renderInline(r.slide.labelMd)) : r.ch.title);
    const href = (r.ch === ch ? '' : rel(url, r.ch.url)) + (r.slide ? `#${r.slide.id}` : '');
    return `[${text.replace(/([\[\]])/g, '\\$1')}](${href || '#1'})`;
  }));
}
// every note a text links to, in order of first mention
function notesIn(mdText, ch, index) {
  const out = [];
  for (const m of outsideCode(mdText, t => t, () => ' ').matchAll(WIKI)) { const r = resolveTarget(m[1], ch, index); if (r?.note && !out.includes(r.note)) out.push(r.note); }
  return out;
}
// a card for the "Go deeper" list
const card = (note, url) => ({ id: note.id, href: rel(url, note.url), title: renderInline(note.titleMd), kind: note.kind, summary: note.summaryMd ? renderInline(note.summaryMd) : '' });

function renderSlide(slide, ch, index) {
  const where = slide.where; mathWhere = where;
  const ctx = { ch, url: ch.url, where };
  // face: kicker (text before the # headline), headline, then lead text and visuals
  const d = extractDirectives(linkWikis(slide.faceMd, ctx, index), where);
  const lines = d.md.split(/\r?\n/);
  const hIdx = lines.findIndex(l => /^#[ \t]+/.test(l));
  let kicker = '', headline = '', restLines = lines;
  if (hIdx >= 0) {
    kicker = lines.slice(0, hIdx).join('\n').trim();
    headline = lines[hIdx].replace(/^#[ \t]+/, '');
    restLines = lines.slice(hIdx + 1);
  } else {
    // no headline (a numbers-only slide): a short first line is still the label
    const f = lines.findIndex(l => l.trim());
    if (f >= 0 && !lines[f].startsWith('<!--cmp:') && !lines[f + 1]?.trim() && words(lines[f]) <= 8) { kicker = lines[f].trim(); restLines = lines.slice(f + 1); }
  }
  // pull visuals (pieces and stand-alone images) into their own column
  const visuals = []; const text = [];
  for (const l of restLines) {
    const c = l.match(/^<!--cmp:(\d+)-->$/);
    if (c && d.visual[+c[1]]) visuals.push(d.parts[+c[1]]);
    else if (/^\s*!\[[^\]]*\]\([^)]*\)\s*$/.test(l)) visuals.push({ html: `<figure class="visual">${renderInline(l.trim())}</figure>` });
    else text.push(l);
  }
  if (!kicker && slide.n === 1 && ch.data.kicker !== false) {
    kicker = `${ch.series.title} · Part ${ch.part.number}: ${ch.part.title} · Chapter ${ch.number}`;
  }
  const body = toParts(renderBlock(text.join('\n')).replace(/<p>(?!<!--cmp)/g, '<p class="lead">'), d);

  // check the face: one short message per slide
  if (!headline && !d.parts.length) warn(where, `slide "${slide.id}" has no "# headline"`);
  if (headline && words(headline) > 14) warn(where, `headline is ${words(headline)} words. A slide carries one short message (aim for 14 or fewer)`);
  const leadWords = words(text.filter(l => !/^\s*[-*]\s/.test(l)).join(' ').replace(/<!--cmp:\d+-->/g, ''));
  if (leadWords > 45) warn(where, `${leadWords} words under the headline. Move the long version below ??? into the details`);

  // details: everything below ???
  let details = null;
  const back = (index.backlinks.get(`${ch.slug}#${slide.id}`) || []).map(b => b.note
    ? { href: rel(ch.url, b.note.url), label: renderInline(b.note.titleMd), chapter: b.note.kind, note: b.note.id }
    : { href: (b.ch === ch ? '' : rel(ch.url, b.ch.url)) + '#' + b.slide.id, label: renderInline(b.slide.labelMd || b.ch.title), chapter: b.ch.title });
  const linked = notesIn(slide.faceMd + '\n' + slide.detailsMd, ch, index);
  const deeper = linked.map(n => card(n, ch.url));
  // a note this slide already offers under "Go deeper" needn't be listed again as connected
  back.splice(0, back.length, ...back.filter(b => !b.note || !linked.some(n => n.id === b.note)));
  if (slide.detailsMd.trim() || back.length || deeper.length) {
    const dd = extractDirectives(linkWikis(slide.detailsMd, ctx, index), where);
    const html = renderBlock(dd.md).replace(/<h1([^>]*)>/g, '<h3 class="dt"$1>').replace(/<\/h1>/g, '</h3>').replace(/<h2([^>]*)>/g, '<h4$1>').replace(/<\/h2>/g, '</h4>');
    details = toParts(html, dd);
  }
  return {
    id: slide.id, n: slide.n, classes: slide.attrs.classes, two: visuals.length > 0 && !slide.attrs.classes.includes('stack'),
    kicker: kicker ? renderInline(kicker) : '', headline: headline ? renderInline(headline) : '', tag: slide.n === 1 ? 'h1' : 'h2',
    label: slide.labelMd ? renderInline(slide.labelMd) : '', body, visuals, details, backlinks: back, deeper,
  };
}

// A note, rendered for the page at url (its own page, or a chapter page that shows it as a panel).
function renderNote(note, url, index) {
  const key = note.id + '|' + url;
  if (index.noteCache.has(key)) return index.noteCache.get(key);
  mathWhere = note.where;
  const d = extractDirectives(linkWikis(note.bodyMd, { ch: null, url, where: note.where }, index), note.where);
  const html = renderBlock(d.md).replace(/<(\/?)h([1-4])([^>]*)>/g, (_, close, n, a) => `<${close}h${Math.max(3, +n + 1)}${close ? '' : a}>`);
  if (!note.bodyMd.trim()) warn(note.file, 'this note is empty');
  const usedIn = (index.usedIn.get(note.id) || []).map(u => u.note
    ? { href: rel(url, u.note.url), label: renderInline(u.note.titleMd), where: u.note.kind, note: u.note.id }
    : { href: (url === u.ch.url ? '' : rel(url, u.ch.url)) + '#' + u.slide.id, label: renderInline(u.slide.labelMd || u.ch.title), where: u.ch.title });
  const out = {
    id: note.id, url: note.url, title: renderInline(note.titleMd), titleText: stripTags(renderInline(note.titleMd)), kind: note.kind,
    // the short name for the panel's trail: front matter "short", or the title up to its colon
    short: String(note.data.short || stripTags(renderInline(note.titleMd)).split(/:\s/)[0]),
    summary: note.summaryMd ? renderInline(note.summaryMd) : '', body: toParts(html, d),
    deeper: note.links.map(n => card(n, url)), usedIn,
  };
  index.noteCache.set(key, out);
  return out;
}

// ---------- the whole site ----------
let cache = null, lastReport = '';
export function loadSite({ dev = false } = {}) {
  if (cache && !dev) return cache;
  DEV = dev; problems.length = 0;
  pieceNames = new Set(fs.existsSync(PIECES) ? fs.readdirSync(PIECES).filter(f => /\.(svelte|jsx|tsx|vue|astro)$/.test(f)).map(pieceName) : []);
  const site = readTree();
  const order = site.series.flatMap(s => s.parts.flatMap(p => p.chapters));
  const notes = readNotes();
  const index = { chapters: new Map(), backlinks: new Map(), order, notes: new Map(notes.map(n => [n.id, n])), usedIn: new Map(), noteCache: new Map() };
  for (const c of order) { if (index.chapters.has(c.slug)) fail(c.file, `two chapters are both called "${c.slug}". Chapter folder names must be unique so links can find them`); index.chapters.set(c.slug, c); }
  for (const c of order) for (const s of c.slides) for (const m of outsideCode(s.faceMd + '\n' + s.detailsMd, t => t, () => ' ').matchAll(WIKI)) {
    const r = resolveTarget(m[1], c, index); if (!r?.slide) continue;
    const key = `${r.ch.slug}#${r.slide.id}`; const list = index.backlinks.get(key) || [];
    if (!list.some(b => b.slide === s) && r.slide !== s) list.push({ ch: c, slide: s }); index.backlinks.set(key, list);
  }
  // notes: what each links to, and who links to each (slides and other notes)
  const use = (n, from) => { const l = index.usedIn.get(n.id) || []; if (!l.some(u => u.slide ? u.slide === from.slide : u.note === from.note)) l.push(from); index.usedIn.set(n.id, l); };
  for (const c of order) for (const s of c.slides) for (const n of notesIn(s.faceMd + '\n' + s.detailsMd, c, index)) use(n, { ch: c, slide: s });
  for (const n of notes) {
    n.links = notesIn(n.bodyMd, null, index).filter(x => x !== n);
    n.links.forEach(x => use(x, { note: n }));
    for (const m of outsideCode(n.bodyMd, t => t, () => ' ').matchAll(WIKI)) {
      const r = resolveTarget(m[1], null, index); if (!r?.slide) continue;
      const key = `${r.ch.slug}#${r.slide.id}`; const list = index.backlinks.get(key) || [];
      if (!list.some(b => b.note === n)) list.push({ note: n }); index.backlinks.set(key, list);
    }
  }
  // the notes a chapter page carries: the ones its slides link to, the ones that link to its slides, and every note those lead to
  const notesFor = c => {
    const seen = new Set(c.slides.flatMap(s => [...notesIn(s.faceMd + '\n' + s.detailsMd, c, index), ...(index.backlinks.get(`${c.slug}#${s.id}`) || []).filter(b => b.note).map(b => b.note)]));
    for (const n of seen) n.links.forEach(x => seen.add(x));
    return [...seen];
  };
  order.forEach((c, i) => {
    c.rendered = c.slides.map(s => renderSlide(s, c, index));
    c.notes = notesFor(c).map(n => renderNote(n, c.url, index));
    c.next = order[i + 1]?.series === c.series ? order[i + 1] : null;
    c.prev = order[i - 1]?.series === c.series ? order[i - 1] : null;
  });
  for (const s of site.series) { s.introHtml = s.intro.trim() ? renderBlock(s.intro) : ''; for (const p of s.parts) p.introHtml = p.intro.trim() ? renderBlock(p.intro) : ''; }
  site.introHtml = site.intro.trim() ? renderBlock(site.intro) : '';
  site.order = order;
  site.notes = notes.map(n => renderNote(n, n.url, index));
  const report = problems.map(p => `${p.level === 'error' ? '✗ error  ' : '! warning'} ${p.where}  ${p.msg}`).join('\n');
  if (report && report !== lastReport) console.log('\n' + report + '\n');
  lastReport = report;
  const errors = problems.filter(p => p.level === 'error');
  if (errors.length) throw new Error(`Slidebook found ${errors.length} problem${errors.length > 1 ? 's' : ''} in content/:\n` + errors.map(p => `  ${p.where}  ${p.msg}`).join('\n'));
  cache = site;
  return site;
}
export { rel, renderInline };
