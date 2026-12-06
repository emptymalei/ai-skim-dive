A video file

# On a curved valley, Adam still reaches the bottom first.

Rosenbrock's function, 800 steps. This animation is a video, made outside the site.

::: video src="../../media/adam-banana.mp4" poster="../../media/adam-banana.jpg" dark="invert" alt="Adam and gradient descent on Rosenbrock's function. Both follow the curved valley; Adam reaches the minimum at (1, 1), gradient descent is still on the way after 800 steps."
:::

???

# What the video shows

The loss is Rosenbrock's function, a standard test for optimizers:

$$
f(x, y) = (1 - x)^2 + 100\,(y - x^2)^2
$$

Its minimum, $f = 0$, sits at $(1, 1)$ at the end of a long, curved, nearly flat valley. Both runs start at $(-1.2, 1)$, the usual starting point for this test.

- **Adam**, $\alpha = 0.1$, $\beta_1 = 0.9$, $\beta_2 = 0.999$: the loss first falls below 0.001 at step 715.
- **Gradient descent**, $\eta = 0.002$: after 800 steps it is still in the valley with a loss of 0.12. At $\eta = 0.003$ it no longer settles, so it can't simply go faster.

# Embedding a video

```markdown
::: video src="../../media/adam-banana.mp4" poster="../../media/adam-banana.jpg"
:::
```

Put the file in `public/media/`. The path starts with `../../media/`, like a picture's. The video plays muted when the reader arrives on the slide, loops, and pauses when they leave. A tap pauses it. Text between the two `:::` lines becomes a caption. In dark mode a video is dimmed a little; `dark="invert"` turns a chart drawn on white into one drawn on black instead, as here, and `dark="none"` leaves it alone.

Any tool that writes an `.mp4` works: Manim, After Effects, Keynote, a screen recording. This one was drawn with Python and matplotlib by `scripts/render-adam-video.py`. Keep files small, a few MB at most: this one is 80 KB. A `.gif` or animated `.svg` works with the same block.

A video is fixed: the reader can watch it but not change it. The race on the slide before is drawn live by code, so it can be scrubbed, and the next slide lets you change everything.
