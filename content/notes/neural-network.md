---
kind: Core idea
summary: Many simple neurons in layers. Each layer builds on what the one before it found.
short: Neural network
---

# The neural network: simple parts, connected

One [[artificial-neuron|artificial neuron]] makes one simple decision. A neural network connects many of them in layers, so that the answers of one layer become the inputs of the next.

::: network-picture
:::

Each circle is a neuron. Each line is a weight, and the thick ones count for more. Real networks have far more of both.

## Why layers help

Think of recognising a cat in a photo. The first layer only sees dots of colour, and finds edges. The next combines edges into shapes, such as an ear or an eye. A later one combines the shapes into "cat". No neuron knows what a cat is. The network as a whole does the job.

Nobody assigns these roles. They appear during training, when all the weights are adjusted together. This is a simplified picture, and what the layers learn is often less tidy.

"Deep learning" means a network with many layers.

## How big they get

| Network | Weights |
|---|---|
| The left-or-right machine on this site, a single neuron | 24 |
| AlexNet, 2012: naming what is in a photo | 60 million |
| GPT-3, 2020: writing text | 175 billion |

The parts hardly changed. Their number did, and so did the amount of data they [[learning-from-data|learned from]]. This is called [[scale|scale]].

## Going further

How the weights are adjusted: [[gradient-descent|gradient descent]]. How this works through many layers at once: [[backpropagation|backpropagation]].

## Sources

- [The AlexNet paper, 2012](https://courses.cs.duke.edu/fall16/compsci527/papers/Krizhevsky%20et%20al%20DNN%20ImageNet%202012.pdf)
- [The GPT-3 paper, 2020](https://arxiv.org/abs/2005.14165)
