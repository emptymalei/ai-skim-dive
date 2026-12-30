---
kind: Core idea
summary: It weighs what comes in, adds it up, and passes on a number. The first ones could only say yes or no.
short: Artificial neuron
---

# The artificial neuron: a small weighted sum

An artificial neuron is a small calculation. It takes some inputs, counts each one as more or less important, and adds them up. Then it turns the total into its answer.

In the first artificial neurons, the answer was only yes or no: yes if the total was high enough. That is the easiest kind to try, because you make decisions like this too. Tick what is true today, and move the sliders to change how much each thing counts:

::: neuron
:::

How much an input counts is called its **weight**. A positive weight pushes toward yes, a negative one toward no.

## From yes or no to a number

Neurons in today's networks pass on a number instead. A common kind works like this: if the total is below zero it passes on 0, otherwise it passes on the total itself. So it can say "a little" or "a lot", where the old kind could only say "yes".

That also makes learning easier. When a weight changes slightly, the answer changes slightly too, so the machine can tell whether it is getting closer. A plain yes or no often doesn't change at all.

## Learning means changing the weights

If you got wet, you would trust the forecast more next time. A neuron learns the same way: after a wrong answer, its weights move a little. The inputs stay the same, and so does the adding up. Everything a neuron has learned is in its weights.

## Watch the weights change

Here is one neuron learning, with its weights in view. It sees cards with a black mark, and you label each one "left" or "right". Nobody gives it the rule.

It has 24 weights, spread over the card. The mark covers four of them.

1. It adds up the four numbers under the mark.
2. If the sum is above zero, it says "right". Otherwise it says "left".
3. If that is not your label, those four numbers change by 3: up if you said "right", down if you said "left".

That is all it ever does. Weights below zero, which pull toward "left", are orange. Weights above zero, which pull toward "right", are blue:

::: perceptron-cards inside
:::

At the start the numbers are random. At the end, every mark on the right covers four numbers that add up to more than zero, and no mark on the left does. Those 24 numbers are the rule it found. You gave it labels, and nobody typed the numbers in.

## What it has to do with the brain

The idea came from the brain. A brain cell receives signals from other cells and fires when they are strong enough. In 1943 Warren McCulloch and Walter Pitts described this as simple logic. In 1958 Frank Rosenblatt showed one that could learn its own weights.

The likeness ends there. An artificial neuron is a short sum, and a real brain cell is far more complicated.

## In symbols

With inputs $x_1, x_2, \dots$ and weights $w_1, w_2, \dots$, the total is

$$
z = w_1 x_1 + w_2 x_2 + \dots + b
$$

where $b$ shifts the total up or down. The early neuron says yes when $z > 0$. The common modern kind, called ReLU, passes on $\max(0, z)$.

One neuron can't do much. The power comes from connecting many of them: a [[neural-network|neural network]].

## Source

- [McCulloch and Pitts, 1943](https://doi.org/10.1007/BF02478259)
