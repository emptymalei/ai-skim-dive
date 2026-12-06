Adam

# Adam gives every parameter its own step size.

Same valley. Adam needs 52 steps, gradient descent 236.

::: optimizer-race
:::

???

# The update

For each parameter, Adam keeps two running averages: of the gradient $g$, and of its square.

$$
\begin{aligned}
m_t &= \beta_1\, m_{t-1} + (1 - \beta_1)\, g_t \\
v_t &= \beta_2\, v_{t-1} + (1 - \beta_2)\, g_t^2 \\
\theta_t &= \theta_{t-1} - \alpha\, \frac{\hat m_t}{\sqrt{\hat v_t} + \epsilon}
\end{aligned}
$$

$\hat m_t$ and $\hat v_t$ are the averages with a small correction for starting at zero, explained in [[adam]].

$m$ says which way the gradient has been pointing lately. $\sqrt{v}$ says how big it has typically been. Dividing one by the other leaves a step whose size is set by $\alpha$, not by how steep the slope is. On the very first step the correction makes it exact: $\hat m_1 = g_1$ and $\hat v_1 = g_1^2$, so each parameter moves by $\alpha$, in whichever direction is downhill.

That is why Adam's path starts out diagonal. Across the valley the gradient is large and along it the gradient is tiny, but both coordinates move by about $\alpha = 0.5$ per step. Gradient descent moves each coordinate in proportion to its slope, so it lurches across and creeps along.

# It doesn't care how steep

Multiply the loss by 1,000 and Adam takes the same path, because the scale cancels in $\hat m / \sqrt{\hat v}$ (apart from the tiny $\epsilon$). Gradient descent would need a learning rate 1,000 times smaller.

Steps until the loss first falls below 0.001, from the same start, with gradient descent at its best fixed learning rate each time and Adam at $\alpha = 0.5$, $\beta_1 = 0.9$, $\beta_2 = 0.999$:

| Steeper across by | Gradient descent | Adam |
|---|---|---|
| 1× (a round bowl) | 1 | 76 |
| 10× | 25 | 76 |
| 100× | 236 | 52 |
| 1,000× | 2,341 | 23 |

Adam is not simply faster. In a round bowl, gradient descent with the right learning rate lands on the bottom in one step. Adam's advantage is that one setting works across very different slopes, which is what a real network with millions of parameters has.
