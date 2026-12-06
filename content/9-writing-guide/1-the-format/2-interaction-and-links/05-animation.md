Animation

# Animate with code, or embed a video.

::: optimizer-race seconds=4
:::

???

# Two kinds of animation

**Drawn by code.** A piece in `src/pieces/` that draws each frame itself. It can start when the reader arrives on the slide, be paused and scrubbed, and show exact numbers. The race above is `src/pieces/OptimizerRace.svelte`:

```markdown
::: optimizer-race seconds=4
:::
```

To start something when the reader arrives, and stop it when they leave, a piece uses `onSlide` from `src/lib/slide.js`. Readers who have asked their phone for reduced motion see the last frame instead.

**A video file.** Anything made elsewhere (Manim, After Effects, Keynote, a screen recording), saved as `.mp4` in `public/media/`:

```markdown
::: video src="../../media/adam-banana.mp4" poster="../../media/adam-banana.jpg"
A caption, if you want one.
:::
```

It plays muted when the reader arrives, loops, and pauses when they leave. A tap pauses it. A `.gif` or animated `.svg` works too.

Both are in use in the sample chapter [[how-adam-takes-a-step]], together with an interactive widget.
