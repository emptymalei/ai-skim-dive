// Slidebook model: reads content/ (series > parts > chapters > one file per slide) and turns it into
// data the Astro pages render. The writing format lives here: ??? details, ::: pieces, [[links]], checks.
import fs from 'node:fs';
import path from 'node:path';
import { Marked } from 'marked';
import { pieceName } from './integration.mjs';

const ROOT = process.cwd();
const CONTENT = path.join(ROOT, 'content');
const PIECES = path.join(ROOT, 'src/pieces');
let DEV = false;
let pieceNames = new Set();

// ---------- small helpers ----------
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const stripTags = s => String(s).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const slugOf = name => name.replace(/\.md$/, '').replace(/^\d+[-_.\s]*/, '');
const orderOf = name => { const m = name.match(/^(\d+)/); return m ? +m[1] : 1e9; };
const words = s => stripTags(s).trim().split(/\s+/).filter(Boolean).length;
const rel = (from, to) => { let r = path.posix.relative(path.posix.dirname(from), to); return r || path.posix.basename(to); };

const problems = [];
const warn = (where, msg) => problems.push({ level: 'warning', where, msg });
const fail = (where, msg) => problems.push({ level: 'error', where, msg });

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
  const dirs = p => fs.readdirSync(p, { withFileTypes: true }).filter(d => d.isDirectory() && !d.name.startsWith('.') && !d.name.startsWith('_') && d.name !== 'media').map(d => d.name).sort((a, b) => orderOf(a) - orderOf(b) || a.localeCompare(b));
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
      for (const cName of dirs(pDir)) {
        const cDir = path.join(pDir, cName);
        const ch = parseChapterDir(cDir);
        if (ch.data.draft && !DEV) continue;
        Object.assign(ch, { slug: slugOf(cName), part, series, number: part.chapters.length + 1 });
        ch.url = `${series.slug}/${part.slug}/${ch.slug}.html`;
        ch.title = ch.data.title || stripTags(ch.slides[0]?.headlineMd || ch.slug);
        part.chapters.push(ch);
      }
      series.parts.push(part);
    }
    site.series.push(series);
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

// ---------- rendering markdown ----------
function makeMarked() {
  return new Marked({ gfm: true });
}
const md = makeMarked();
const renderBlock = s => md.parse(s);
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
  note(inner) { return `<aside class="note">${renderBlock(inner)}</aside>`; },
};
const INLINE_BUILTINS = new Set(['stat', 'quiz', 'note']);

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

// [[target]] and [[target|label]] link to another slide or chapter
const WIKI = /\[\[([^\]|]+?)(?:\|([^\]]+))?\]\]/g;
function resolveTarget(raw, ch, index) {
  const t = raw.trim();
  const [cSlug, sId] = t.startsWith('#') ? [ch.slug, t.slice(1)] : t.split('#');
  const target = index.chapters.get(cSlug);
  if (!target) {
    // Obsidian style: a bare slide name, when exactly one slide has it (this chapter wins)
    if (sId || t.startsWith('#')) return null;
    const own = ch.slides.find(s => s.id === t); if (own) return { ch, slide: own };
    const hits = index.order.flatMap(c => c.slides.filter(s => s.id === t).map(slide => ({ ch: c, slide })));
    return hits.length === 1 ? hits[0] : null;
  }
  if (!sId) return { ch: target, slide: null };
  const slide = target.slides.find(s => s.id === sId);
  return slide ? { ch: target, slide } : null;
}
// apply fn to the parts of a markdown text that are not code (fenced blocks or `inline` spans)
function outsideCode(mdText, fn, codeFn = c => c) {
  return mdText.split(/(^(?:```|~~~)[^\n]*\n[\s\S]*?^(?:```|~~~)[ \t]*$)/m).map((chunk, i) => i % 2 ? codeFn(chunk)
    : chunk.split(/(`+[^`\n]*?`+)/).map((c, j) => j % 2 ? codeFn(c) : fn(c)).join('')).join('');
}
function linkWikis(mdText, ch, slide, index) {
  return outsideCode(mdText, t => t.replace(WIKI, (all, target, label) => {
    const r = resolveTarget(target, ch, index);
    if (!r) { fail(slide.where, `link [[${target}]] points nowhere. Use [[chapter-slug]], [[chapter-slug#slide-id]] or [[#slide-id]]`); return label || target; }
    const text = label || (r.slide ? stripTags(renderInline(r.slide.labelMd)) : r.ch.title);
    const href = (r.ch === ch ? '' : rel(ch.url, r.ch.url)) + (r.slide ? `#${r.slide.id}` : '');
    return `[${text.replace(/([\[\]])/g, '\\$1')}](${href || '#1'})`;
  }));
}

function renderSlide(slide, ch, index) {
  const where = slide.where;
  // face: kicker (text before the # headline), headline, then lead text and visuals
  const d = extractDirectives(linkWikis(slide.faceMd, ch, slide, index), where);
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
  const leadWords = words(text.join(' ').replace(/<!--cmp:\d+-->/g, ''));
  if (leadWords > 45) warn(where, `${leadWords} words under the headline. Move the long version below ??? into the details`);

  // details: everything below ???
  let details = null;
  const back = (index.backlinks.get(`${ch.slug}#${slide.id}`) || []).map(b => ({ href: (b.ch === ch ? '' : rel(ch.url, b.ch.url)) + '#' + b.slide.id, label: renderInline(b.slide.labelMd || b.ch.title), chapter: b.ch.title }));
  if (slide.detailsMd.trim() || back.length) {
    const dd = extractDirectives(linkWikis(slide.detailsMd, ch, slide, index), where);
    const html = renderBlock(dd.md).replace(/<h1([^>]*)>/g, '<h3 class="dt"$1>').replace(/<\/h1>/g, '</h3>').replace(/<h2([^>]*)>/g, '<h4$1>').replace(/<\/h2>/g, '</h4>');
    details = toParts(html, dd);
  }
  return {
    id: slide.id, n: slide.n, classes: slide.attrs.classes, two: visuals.length > 0 && !slide.attrs.classes.includes('stack'),
    kicker: kicker ? renderInline(kicker) : '', headline: headline ? renderInline(headline) : '', tag: slide.n === 1 ? 'h1' : 'h2',
    label: slide.labelMd ? renderInline(slide.labelMd) : '', body, visuals, details, backlinks: back,
  };
}

// ---------- the whole site ----------
let cache = null, lastReport = '';
export function loadSite({ dev = false } = {}) {
  if (cache && !dev) return cache;
  DEV = dev; problems.length = 0;
  pieceNames = new Set(fs.existsSync(PIECES) ? fs.readdirSync(PIECES).filter(f => /\.(svelte|jsx|tsx|vue|astro)$/.test(f)).map(pieceName) : []);
  const site = readTree();
  const order = site.series.flatMap(s => s.parts.flatMap(p => p.chapters));
  const index = { chapters: new Map(), backlinks: new Map(), order };
  for (const c of order) { if (index.chapters.has(c.slug)) fail(c.file, `two chapters are both called "${c.slug}". Chapter folder names must be unique so links can find them`); index.chapters.set(c.slug, c); }
  for (const c of order) for (const s of c.slides) for (const m of outsideCode(s.faceMd + '\n' + s.detailsMd, t => t, () => ' ').matchAll(WIKI)) {
    const r = resolveTarget(m[1], c, index); if (!r?.slide) continue;
    const key = `${r.ch.slug}#${r.slide.id}`; const list = index.backlinks.get(key) || [];
    if (!list.some(b => b.slide === s) && r.slide !== s) list.push({ ch: c, slide: s }); index.backlinks.set(key, list);
  }
  order.forEach((c, i) => {
    c.rendered = c.slides.map(s => renderSlide(s, c, index));
    c.next = order[i + 1]?.series === c.series ? order[i + 1] : null;
    c.prev = order[i - 1]?.series === c.series ? order[i - 1] : null;
  });
  for (const s of site.series) { s.introHtml = s.intro.trim() ? renderBlock(s.intro) : ''; for (const p of s.parts) p.introHtml = p.intro.trim() ? renderBlock(p.intro) : ''; }
  site.introHtml = site.intro.trim() ? renderBlock(site.intro) : '';
  site.order = order;
  const report = problems.map(p => `${p.level === 'error' ? '✗ error  ' : '! warning'} ${p.where}  ${p.msg}`).join('\n');
  if (report && report !== lastReport) console.log('\n' + report + '\n');
  lastReport = report;
  const errors = problems.filter(p => p.level === 'error');
  if (errors.length) throw new Error(`Slidebook found ${errors.length} problem${errors.length > 1 ? 's' : ''} in content/:\n` + errors.map(p => `  ${p.where}  ${p.msg}`).join('\n'));
  cache = site;
  return site;
}
export { rel, renderInline };
