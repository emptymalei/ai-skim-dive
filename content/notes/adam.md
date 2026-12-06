---
kind: The maths
summary: The Adam update in full: two running averages, a correction for starting at zero, and a step whose size doesn't depend on the slope.
---

# Adam: the update in full

Adam (Kingma and Ba, 2015) is a version of [[gradient-descent]] that keeps two numbers for every parameter and uses them to choose that parameter's step.

## The algorithm

Start with $m_0 = 0$ and $v_0 = 0$. At step $t = 1, 2, \dots$, with gradient $g_t$:

$$
\begin{aligned}
m_t &= \beta_1\, m_{t-1} + (1 - \beta_1)\, g_t && \text{average gradient} \\
v_t &= \beta_2\, v_{t-1} + (1 - \beta_2)\, g_t^2 && \text{average squared gradient} \\
\hat m_t &= \frac{m_t}{1 - \beta_1^{\,t}}, \qquad \hat v_t = \frac{v_t}{1 - \beta_2^{\,t}} && \text{bias correction} \\
\theta_t &= \theta_{t-1} - \alpha\, \frac{\hat m_t}{\sqrt{\hat v_t} + \epsilon}
\end{aligned}
$$

Everything is done separately for each parameter: $g_t^2$, the square root and the division are taken one entry at a time.

The paper's defaults are $\alpha = 0.001$, $\beta_1 = 0.9$, $\beta_2 = 0.999$ and $\epsilon = 10^{-8}$.

## Why the correction

The averages start at zero, so early on they are too small. If the gradient kept the same size $g$, then $m_t = (1 - \beta_1^{\,t})\,g$ after $t$ steps. With $\beta_2 = 0.999$, $v_1$ is only $0.001\,g^2$. Dividing by $1 - \beta^{\,t}$ undoes exactly this shrinkage, and the correction fades away as $\beta^{\,t}$ goes to zero.

One consequence: on the first step $\hat m_1 = g_1$ and $\hat v_1 = g_1^2$, so every parameter moves by $\alpha$ (less a hair for $\epsilon$) against the sign of its gradient.

## Why the step size doesn't depend on the slope

Multiply the loss by any constant $c > 0$. Every gradient is multiplied by $c$, $m$ by $c$, $\sqrt{v}$ by $c$, and the ratio $\hat m / \sqrt{\hat v}$ is unchanged. So Adam takes the same steps, as long as $\epsilon$ is tiny next to $\sqrt{\hat v}$. Plain gradient descent would need its learning rate divided by $c$. The same holds for each parameter separately, which is what helps when some parameters sit on steep slopes and others on shallow ones.

## Two cautions

**It is not guaranteed to converge.** Reddi, Kale and Kumar (2018) built simple problems on which Adam does not settle at the best solution, and proposed a fix (AMSGrad). In practice Adam usually works well, often with a learning rate that decreases over training.

**Weight decay.** Adding an L2 penalty to the loss is not the same as weight decay under Adam, because the penalty's gradient also gets divided by $\sqrt{\hat v}$. AdamW (Loshchilov and Hutter, 2019) applies the decay to the weights directly, outside the division. It is the usual choice for training large models.

## Sources

- Kingma and Ba, [Adam: A Method for Stochastic Optimization](https://arxiv.org/abs/1412.6980), ICLR 2015. Algorithm 1 is the update above.
- Reddi, Kale and Kumar, [On the Convergence of Adam and Beyond](https://arxiv.org/abs/1904.09237), ICLR 2018.
- Loshchilov and Hutter, [Decoupled Weight Decay Regularization](https://arxiv.org/abs/1711.05101), ICLR 2019.
