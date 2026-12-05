Pictures

# A picture after the headline sits beside it.

![A sketch of a slide with its details below](../../media/slide-and-details.svg)

???

# How layout is chosen

You don't pick layouts. A slide with a picture or an interactive piece gets two columns, words on the left and the visual on the right. On a phone they stack. Add `class: stack` to the slide's front matter to stack them on a laptop too.

```markdown
# A picture after the headline sits beside it.

![A sketch of a slide](../../media/slide-and-details.svg)
```

Put pictures in `public/media/`. The path is written from the page's address, which sits two folders down, so it starts with `../../media/`.
