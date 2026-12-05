# ai-skim-dive

The website for ai-skim-dive, built with Slidebook: write markdown, get a full-screen slide website. Series > parts > chapters > slides, with a long details section under every slide and interactive pieces written as components. Built on [Astro](https://astro.build) with [Svelte](https://svelte.dev) for the pieces.

## Start

You need a current Node.js: version 22.23 or newer, or 24.

```bash
npm install        # once
npm run dev        # preview at http://localhost:4321, reloads on every save
npm run build      # build the finished site into dist/
npm run preview    # look at the built site
```

## Publishing

Every push to `main` builds the site and publishes it to GitHub Pages at https://emptymalei.github.io/ai-skim-dive/ (see `.github/workflows/pages.yml`). Pull requests are built too, so a broken link or unknown piece shows up as a failed check before it reaches the site. One-time setup: in the repository's Settings > Pages, set Source to **GitHub Actions**.

`dist/` is plain files. Upload it to any static host (Netlify, GitHub Pages, Cloudflare Pages). It works from any folder on the host because all links are relative.

The full manual is itself a deck: run the preview and open **How to write a chapter**.

## Where things go

```text
content/                                  everything you write
  site.md                                 home page title and intro
  1-sounded-right/                        a series
    _series.md                            title, summary, intro, optional colours
    1-how-ai-learns/                      a part
      _part.md                            title and intro
      1-the-horse-that-could-count/       a chapter
        _chapter.md                       title and summary
        01-opening.md                     slide 1
        02-hans.md                        slide 2
        05-reading-you.md                 slide 5
public/media/                             pictures
src/
  pieces/                                 interactive pieces and games (Hans.svelte)
  lib/deck.js                             the slide engine (arrows, details, addresses)
  lib/slide.js                            lets a piece know when its slide is on screen
  components/  layouts/  pages/           the page templates
  styles/style.css                        the look
slidebook/
  model.mjs                               the writing format: reads content/, checks it
  integration.mjs                         connects src/pieces/ and content/ to Astro
```

The numbers in names set the order and are dropped from web addresses. A slide's file name without its number is its lasting name: `05-reading-you.md` is at `the-horse-that-could-count.html#reading-you`, and links use that name, so renumbering never breaks anything.

## A slide file

```markdown
1907 · The answer

# He was never reading the board. He was reading you.

Hans stopped tapping when the person asking gave the answer away.

???

# What Hans had learned

The long version, in ordinary markdown, with [[#results]] linking to another slide.
```

| Mark | Meaning |
|---|---|
| short line above `#` | the small label above the headline |
| `# ...` | the message. Keep it to 14 words or fewer |
| text under the headline | the lead. One or two sentences |
| `???` | start of the details. Inside, `#` is the title and `##` a subheading |
| `![alt](../../media/x.png)` above the details | picture beside the headline |
| `::: name ... :::` | an interactive piece (see below) |
| `[[chapter#slide]]` | link to another slide. Also `[[chapter]]`, `[[#slide]]`, `[[slide]]`, `[[#slide\|own words]]` |

`_chapter.md` options: `title`, `summary`, `draft: true` (hidden from the built site, shown in preview), `kicker: false` (no automatic label on slide 1).
Slide file front matter (optional): `id: name` to keep a name when you rename the file, `class: stack` to stack a picture under the words.

## Interactive pieces

Built in, no code needed:

```markdown
::: stat
- **89%** right when Hans could see the person asking
- **6%** right when he could not
:::

::: quiz
Which do you run?
- [ ] A wrong option
  Feedback shown after picking it.
- [x] A right option
  Feedback shown after picking it.
:::

::: note
A boxed aside.
:::
```

Your own: add a component to `src/pieces/`, then use it from any slide. The file name is the piece's name (`Hans.svelte` is `hans`, `WolfOrHusky.svelte` is `wolf-or-husky`), and the words after it are passed in as settings.

```markdown
::: hans sum="5 + 3" answer=8
:::
```

```svelte
<script>
  import { onSlide } from '../lib/slide.js';
  let { sum = '2 + 2', answer = 4 } = $props();   // settings from the ::: line
  let taps = $state(0);                            // the piece's own state
  let box;
  $effect(() => onSlide(box, { enter() { /* reader arrived */ }, leave() { /* reader left */ } }));
</script>

<button bind:this={box} onclick={() => taps++}>Hans has tapped {taps} times</button>
```

Text between the `:::` lines reaches the piece as the setting `text`. A piece on a slide sits beside the headline; add `inline` after its name to keep it in the text column. Pieces load only on pages that use them, and only when they come into view.

To write pieces in React or Vue as well, run `npx astro add react` (or `vue`). Files ending in `.jsx`, `.tsx` or `.vue` in `src/pieces/` are picked up the same way.

## Links between atoms

Each slide file is an atom. `[[chapter-folder#slide-file]]` (names without numbers) links to it and uses its headline as the link text. `[[slide-file]]` alone also works when only one slide has that name, as in Obsidian. Every linked slide gets a "Connected slides" list at the end of its details, so readers can go both ways. The build refuses links to slides that don't exist.

## What the build checks

Broken links, unknown pieces, unclosed `:::` blocks, two slides or chapters with the same name, slide files holding more than one slide, quizzes with no right answer, headlines over 14 words, and leads over 45 words. Each problem is printed with its file and line. Errors stop `npm run build`, so a host can't publish a broken site.

## Reading the site

Left and right arrows (or swipe) move between slides. Down opens the details, up and Escape go back. `o` lists all slides in the chapter, `f` is full screen, Home and End jump to the first and last slide. On the last slide, right goes to the next chapter. Every slide has its own address (`chapter.html#reading-you`), so you can send someone straight to it.

A piece that needs the arrow keys or the space bar for itself (a game) can put `data-keys` on its outer element. While the focus is inside it, the deck leaves the keys alone.

## Colours

Add a `theme:` block to `_series.md` to give a series its own colours:

```yaml
theme:
  face: "#1e2a4a"
  accent: "#7fd1ff"
```

Names: `face`, `face-deep`, `face-ink`, `muted`, `accent`, `accent-2`, `paper`, `ink`, `line`.
