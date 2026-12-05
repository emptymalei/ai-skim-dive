---
kind: The maths
summary: Training measures how wrong the model is, then nudges every number inside it downhill. Repeated millions of times.
---

# Gradient descent: how training adjusts a model

A model is a big formula with adjustable numbers in it, called parameters or weights. Write them all together as $\theta$. Training looks for values of $\theta$ that make the model's answers come out right.

## Step 1: measure how wrong it is

Pick examples where the right answer is known, and score the model with a **loss**: one number that is large when the answers are bad and zero when they are perfect. A common choice is the squared error, averaged over $n$ examples:

$$
L(\theta) = \frac{1}{n}\sum_{i=1}^{n}\big(f_\theta(x_i) - y_i\big)^2
$$

Here $x_i$ is an input, $y_i$ the right answer, and $f_\theta(x_i)$ the model's answer.

## Step 2: find which way is downhill

The **gradient** $\nabla L(\theta)$ is the list of slopes of the loss, one for each parameter. It points in the direction where the loss rises fastest, so the opposite direction lowers it fastest.

## Step 3: take a small step

$$
\theta \leftarrow \theta - \eta\,\nabla L(\theta)
$$

The step size $\eta$ is the **learning rate**. Then measure again, and step again.

## A worked example

Take a model with one weight, $f_w(x) = w\,x$, and one example: $x = 2$, $y = 6$. The right weight is $w = 3$.

- Loss: $L(w) = (2w - 6)^2$
- Slope: $L'(w) = 4(2w - 6) = 8w - 24$
- Start at $w = 0$ with $\eta = 0.05$.

| Step | $w$ | Slope $8w - 24$ | New $w$ |
|---|---|---|---|
| 1 | 0 | −24 | 1.2 |
| 2 | 1.2 | −14.4 | 1.92 |
| 3 | 1.92 | −8.64 | 2.352 |

Each step closes 40% of the remaining gap to 3, because $w - 3$ is multiplied by $1 - 8\eta = 0.6$. Set $\eta = 0.3$ instead and that factor becomes $-1.4$: every step overshoots by more than the last, and training blows up. Choosing the learning rate matters.

## What changes at full size

A large language model has billions of weights, and the loss is averaged over a small random batch of examples at each step rather than over all of them (stochastic gradient descent). Nothing in this procedure checks *why* the answers improve. Whatever lowers the loss is kept, which is how [[the-horse-that-could-count#trained|a model can be right for the wrong reason]].

Computing billions of slopes at once is its own trick: [[backpropagation]].
