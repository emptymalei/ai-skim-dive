Try it

# Your turn: set Adam's dials.

::: optimizer-lab
:::

???

# What the controls do

- **Valley** sets how much steeper the valley is across than along.
- **α** is the learning rate: roughly how far each parameter moves per step.
- **β₁** is how long Adam remembers the direction of past gradients. 0 means no memory at all.
- **β₂** is how long it remembers their size.
- **Gradient descent too** adds plain gradient descent, always at the best fixed learning rate for the valley you picked.

"Steps" is when the loss first falls below 0.001. A run is stopped after 400 steps.

# Things to try

Each of these starts from the default settings: valley 100×, α 0.5, β₁ 0.9, β₂ 0.999, start in the top left.

1. **Valley 1×.** Gradient descent lands in one step and Adam needs 76. In a round bowl there is nothing to fix.
2. **Valley 1000×.** Adam needs 23 steps. Gradient descent is not there after 400; it needs 2,341.
3. **β₁ = 0.99.** Too much memory: Adam overshoots, swings back and forth, gets there at step 139 and keeps swinging.
4. **β₁ = 0.** No momentum. Here it arrives sooner, in 37 steps. Momentum earns its place on real training, where each gradient comes from a small random batch of data and is noisy, which this smooth valley is not.
5. **β₂ = 0.5.** Adam forgets the size of past gradients almost at once, so the step stays about α long even near the bottom. It arrives at step 128 and then rattles around the minimum instead of settling.
6. **α = 0.01.** Small steps of about 0.01 each. Not there after 400 steps.

# The markdown

```markdown
::: optimizer-lab
:::
```

Optional starting values: `narrow=10`, `lr=0.2`, `b1=0.9`, `b2=0.999`, `gd=false`.
