Gradient descent

# In a narrow valley, plain gradient descent zigzags.

This valley is 100 times steeper across than along.

::: optimizer-race show=gd
:::

???

# Why it zigzags

The loss here is

$$
f(x, y) = \frac{x^2}{100} + y^2
$$

Its lowest point is $(0, 0)$, marked with the small ring. Gradient descent steps against the gradient, $\theta \leftarrow \theta - \eta\,\nabla f(\theta)$, and on this surface each coordinate is simply multiplied by a fixed number at every step:

$$
x \leftarrow \Big(1 - \frac{2\eta}{100}\Big)\,x, \qquad y \leftarrow (1 - 2\eta)\,y
$$

The steep direction sets the limit. Above $\eta = 1$ the factor for $y$ is below $-1$, every step overshoots by more than the last, and the run blows up. Close to that limit, $y$ flips sign at every step: that is the zigzag. Meanwhile $x$ shrinks by only about 2% per step.

The animation uses the best fixed learning rate there is for this bowl, $\eta = 2/(\lambda_{\max} + \lambda_{\min}) = 100/101 \approx 0.990$, where $\lambda = 2$ and $0.02$ are the curvatures across and along. Both coordinates then shrink by a factor of about $0.980$ per step, and the loss first falls below $0.001$ after **236 steps**. No fixed learning rate does better here.

# The markdown

```markdown
::: optimizer-race show=gd
:::
```

Leave out `show=gd` to race gradient descent against Adam, as on the next slide. Other settings: `narrow=1000` for a narrower valley, `seconds=8` to play it more slowly, `surface=banana` for a curved valley. The full list is at the top of `src/pieces/OptimizerRace.svelte`.
