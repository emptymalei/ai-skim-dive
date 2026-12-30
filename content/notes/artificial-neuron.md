---
kind: Core idea
summary: A small decision-maker. It weighs what comes in, adds it up, and answers yes or no.
short: Artificial neuron
---

# The artificial neuron: a tiny decision-maker

An artificial neuron does three things. It takes some inputs, counts each one as more or less important, and adds them up. If the total is high enough, it answers yes.

You make decisions like this too. Tick what is true today, and move the sliders to change how much each thing counts:

::: neuron
:::

How much an input counts is called its **weight**. A positive weight pushes towards yes, a negative one towards no.

## Learning means changing the weights

If you got wet, you would trust the forecast more next time. A neuron learns the same way: after a wrong answer, its weights move a little. The inputs stay the same, and so does the adding up. Everything a neuron has learned is in its weights.

## What it has to do with the brain

The idea came from the brain. A brain cell receives signals from other cells and fires when they are strong enough. In 1943 Warren McCulloch and Walter Pitts described this as simple logic. In 1958 Frank Rosenblatt showed one that could learn its own weights.

The likeness ends there. An artificial neuron is a short sum, and a real brain cell is far more complicated.

## In symbols

With inputs $x_1, x_2, \dots$ and weights $w_1, w_2, \dots$, the neuron says yes when

$$
w_1 x_1 + w_2 x_2 + \dots + b > 0
$$

where $b$ sets how easily it says yes. Modern neurons answer with a number instead of a plain yes or no.

One neuron can only make simple decisions. The power comes from connecting many of them: a [[neural-network|neural network]].

## Source

- [McCulloch and Pitts, 1943](https://doi.org/10.1007/BF02478259)
