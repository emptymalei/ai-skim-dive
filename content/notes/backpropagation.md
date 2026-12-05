---
kind: Technical
summary: How a network finds the slope for every one of its weights in a single backward pass, using the chain rule.
---

# Backpropagation: every slope in one pass

[[gradient-descent|Gradient descent]] needs the slope of the loss for every weight. Nudging each weight in turn to see what happens would take one full run of the model per weight, which is hopeless with billions of them. Backpropagation gets them all for roughly the cost of running the model a couple of times.

## A network is a chain

A neural network is a chain of simple steps. With one weight per step, a tiny network looks like this:

$$
x \xrightarrow{\;w_1\;} h \xrightarrow{\;w_2\;} \hat y \longrightarrow L
$$

The chain rule of calculus says a slope through a chain is the product of the slopes of its links:

$$
\frac{\partial L}{\partial w_1} = \frac{\partial L}{\partial \hat y}\cdot\frac{\partial \hat y}{\partial h}\cdot\frac{\partial h}{\partial w_1}
$$

## Why going backwards is cheap

The slope for $w_2$ needs $\frac{\partial L}{\partial \hat y}$. The slope for $w_1$ needs that same factor, times more. So the method starts at the loss and walks back through the network, reusing each product it has already computed instead of starting over for every weight.

1. **Forward pass:** run the model on an example and keep every intermediate value.
2. **Backward pass:** from the loss, multiply slopes link by link back towards the input, reading off each weight's slope on the way.

Frameworks such as PyTorch and JAX do this automatically, which is called automatic differentiation. The method was popularised for neural networks by Rumelhart, Hinton and Williams in 1986.
