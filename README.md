# ai-skim-dive

The website for ai-skim-dive, built with Slidebook: write markdown, get a full-screen slide website. Series > parts > chapters > slides, with three layers of depth: the slide (the message), its details (the explanation, one press down), and deep-dive notes (the maths and technical depth, opened as a panel). Interactive pieces are written as components. Built on [Astro](https://astro.build) with [Svelte](https://svelte.dev) for the pieces.

## Start

You need a current Node.js: version 22.23 or newer, or 24.

```bash
npm install        # once
npm run dev        # preview at http://localhost:4321, reloads on every save
npm run build      # build the finished site into dist/
npm run preview    # look at the built site
```

## Publishing

Every push to `main` builds the site and publishes it to GitHub Pages at https://ai.leima.is/ (see `.github/workflows/publish.yml`). One-time setup: in the repository's Settings > Pages, set Source to **GitHub Actions** and Custom domain to `ai.leima.is` (a `CNAME` file in the repository has no effect with this kind of publishing).

Every open pull request also gets its own preview at `https://ai.leima.is/pr-preview/pr-<number>/`, posted as a comment on the pull request. It updates on every push and disappears when the pull request is merged or closed. Previews are hidden from search engines. Pull requests are also built as a check (`.github/workflows/pages.yml`), so a broken link or unknown piece shows up as a failed check before it reaches the site.

A chapter can be written a slide at a time: with `draft: true` in its `_chapter.md`, its slides can be merged as they come and stay off the site. Remove the line when the chapter is ready. The repository is public, so drafts can still be read there. `SHOW_DRAFTS=1 npm run build` builds the site with drafts included.

`dist/` is plain files. Upload it to any static host (Netlify, GitHub Pages, Cloudflare Pages). It works from any folder on the host because all links are relative.

The full manual is itself a deck: run the preview and open **Typesetting**.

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
  notes/                                  deep-dive notes, one file per note
    gradient-descent.md
public/media/                             pictures and videos
src/
  pieces/                                 interactive pieces and games (Hans, OptimizerRace, OptimizerLab, Video)
  lib/optim.js                            loss surfaces and optimizers used by the optimizer pieces
  lib/deck.js                             the slide engine (arrows, details, addresses)
  lib/dive.js                             the deep-dive panel (notes, their stack, the back gesture)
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
| a list under the headline | ruled rows. Start a row with a `[[note]]` link and the words after it line up in a second column |
| `???` | start of the details. Inside, `#` is the title and `##` a subheading |
| `![alt](../../media/x.png)` above the details | picture beside the headline |
| `::: name ... :::` | an interactive piece (see below) |
| `[[chapter#slide]]` | link to another slide. Also `[[chapter]]`, `[[#slide]]`, `[[slide]]`, `[[#slide\|own words]]` |
| `[[note-name]]` | link to a deep-dive note: opens it as a panel over the page |
| `$x^2$`, `$$ ... $$` | a formula inside a sentence, or on a line of its own |

`_chapter.md` options: `title`, `summary`, `draft: true` (hidden from the published site, shown by `npm run dev` and in pull request previews), `kicker: false` (no automatic label on slide 1).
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

A timeline with a small picture for each date (`story-dates`). The first year of each line picks the picture; a year without one gets a dot:

```markdown
::: story-dates
- **1956** A summer workshop gives AI its name
- **1970s and 1980s** The promises fail, and the money dries up, twice
:::
```

Pieces that ship with the site, each documented at the top of its file:

- `::: video src="../../media/clip.mp4"`: an animation made elsewhere (Manim, After Effects, a screen recording). Plays muted when the slide arrives, pauses when it leaves. `.gif` and animated `.svg` work too.
- `::: optimizer-race`: an animation drawn by code: gradient descent and Adam walking down a loss surface, with play, pause and scrubbing.
- `::: optimizer-lab`: an interactive widget: change Adam's α, β₁, β₂ and the valley's shape, tap to move the start.
- `::: hans`: the counting horse.
- `::: perceptron-cards`: the reader labels cards, and a small machine learns left from right from the labels. The `L` and `R` keys label the card too. Add `inside` to show its numbers; there `N` takes the next card.
- `::: neuron`: one artificial neuron with weights to adjust.
- `::: network-picture`: a drawing of a small neural network.
- `::: excerpt title="..." by="..."`: a passage from an original document, with ==highlighted== words.
- `::: winter-timeline`, `::: contest-errors`: the AI winters, and the ImageNet results by year.
- `::: later`: names curriculum chapters that go further, one per line. It shows as one quiet line at the end of a slide's details, with a link to the curriculum. The build warns when a name isn't in `content/curriculum.md`.
- `::: next-word`: the reader guesses the next word of a sentence, the way a language model is trained. Keys `1` to `3` pick, `N` goes on.
- `::: examples-to-scale`: 50 cards next to 1.2 million photos, one dot for every 50.

`scripts/render-adam-video.py` shows how the sample video was made. The worked example using all three is Typesetting, part 2: `content/9-typesetting/2-animation-and-widgets/`.

To write pieces in React or Vue as well, run `npx astro add react` (or `vue`). Files ending in `.jsx`, `.tsx` or `.vue` in `src/pieces/` are picked up the same way.

## Deep dives: the third layer

The maths and technical depth go in notes, one markdown file per note in `content/notes/` (subfolders are only for your own grouping). A note is written once and any slide can point to it, so the same explanation of gradient descent serves every chapter that needs it.

```markdown
---
kind: The maths
summary: One or two sentences for the note's card.
short: Gradient descent
---

# Gradient descent: how training adjusts a model

The long version, with formulas: $\theta \leftarrow \theta - \eta\,\nabla L(\theta)$, and [[backpropagation]] for a deeper note.
```

`kind` is the label above the title (default "Deep dive"); `short` is the name in the panel's trail (default: the title up to its colon). Link a note from a slide's details with `[[gradient-descent]]` or `[[gradient-descent|own words]]`. On a chapter page the link opens the note as a panel over the page; a link inside a note opens the next note on top, and the trail at the top of the panel leads back up. Escape, the panel's back arrow, or the phone's back gesture closes one layer. The address keeps the stack (`chapter.html#trained/gradient-descent/backpropagation`), so a deep dive can be sent to someone.

Each slide's details end with a "Go deeper" card for every note it links to, and each note lists the slides and notes that use it. Every note also has its own page (`notes/gradient-descent.html`), listed on the Deep dives page linked from the home page. A depth rail on the right edge shows the reader's layer (slide, details, deep dive) and which layers the current slide has; a slide without details says "Slide only" in the bottom bar.

Formulas are LaTeX between dollar signs, typeset by [KaTeX](https://katex.org) when the site is built, so readers' browsers do no maths work. A formula has to start and end right against its dollar signs, so prices like $5 stay text; write `\$` for a literal dollar sign. A formula with a mistake stops the build with the file and the problem.

## Sources

End the details (or a note) with a `## Sources` heading and a list, one source per item, starting with the link:

```markdown
## Sources

- [Clever Hans on Wikipedia](https://en.wikipedia.org/wiki/Clever_Hans). For the commission and Pfungst's figures.
- [Pfungst's own book](https://gutenberg.org/files/33936/33936-h/33936-h.htm)
```

Each source gets its own row with the website's name beside the title. The words after the link, if any, go on a quieter line below.

## Links between atoms

Each slide file is an atom. `[[chapter-folder#slide-file]]` (names without numbers) links to it and uses its headline as the link text. `[[slide-file]]` alone also works when only one slide has that name, as in Obsidian. Every linked slide gets a "Connected slides" list at the end of its details, so readers can go both ways. The build refuses links to slides that don't exist.

## What the build checks

Broken links (to slides and notes), formulas with mistakes, unknown pieces, unclosed `:::` blocks, two slides or chapters with the same name, slide files holding more than one slide, quizzes with no right answer, headlines over 14 words, and leads over 45 words. Each problem is printed with its file and line. Errors stop `npm run build`, so a host can't publish a broken site.

## The curriculum page

`content/curriculum.md` is the plan of the whole site, shown at `/curriculum/` and opened by the small icon at the bottom of the front page. A chapter turns into a link by itself once a chapter with the same title is on the site. Edit the file by hand, or refresh it from the working curriculum doc: export the doc's Curriculum tab as markdown and run

```bash
node scripts/curriculum-from-doc.mjs exported.md
```

It takes only the series, parts, chapters and messages, keeps the title and the lines under it, and lists the chapters that were added or removed. Planning notes stay in the doc.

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
