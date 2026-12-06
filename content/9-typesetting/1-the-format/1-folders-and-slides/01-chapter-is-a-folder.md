# A chapter is a folder. Each slide is one file.

The folders follow the course: series, part, chapter.

???

# Where things go

```text
content/
  site.md                                the home page
  1-sounded-right/                       a series
    _series.md                           its title and introduction
    1-how-ai-learns/                     a part
      _part.md                           its title and introduction
      1-the-horse-that-could-count/      a chapter
        _chapter.md                      its title and summary
        01-opening.md                    slide 1
        02-hans.md                       slide 2
        05-reading-you.md                slide 5
```

Pictures go in `public/media/`, and interactive pieces in `src/pieces/`.

The numbers at the start of names set the order. They are dropped from web addresses, so you can renumber freely without breaking anything.

`_chapter.md` holds only front matter:

```markdown
---
title: The Horse That Could Count
summary: One line for the contents page.
---
```

Add `draft: true` to keep a chapter off the built site. It still shows while you preview with `npm run dev`.
