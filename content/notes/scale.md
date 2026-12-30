---
kind: Core idea
summary: More neurons, more layers and more structure, with the data and computing power to train them. The same method gets much better.
short: Scale
---

# Scale: more of the same, and it gets better

A machine that [[learning-from-data|learns from data]] can improve without a new idea. Give it more examples, more computing power and a [[neural-network|network]] with more neurons, more layers and more structure, and the same method often gets better results.

::: examples-to-scale
:::

## The three things that grow

- **Data:** more examples to learn from.
- **The network:** more neurons, more layers and more structure. Structure means that the network has different kinds of parts, each with its own job. In a language model, for example, one kind of part works out which earlier words matter for the next one. All of this adds weights, so there is more room to store what it learned.
- **Computing power:** more examples and more weights mean far more arithmetic.

They have to grow together. A big network with few examples memorizes them, and a small network can't make use of millions.

| | Learned from | Layers | Weights |
|---|---|---|---|
| AlexNet, 2012 | 1.2 million photos | 8 | 60 million |
| GPT-3, 2020 | 300 billion pieces of text | 96 | 175 billion |

GPT-3's layers are also richer: each one combines several kinds of parts.

The pieces of text are words and parts of words, and some were read more than once.

## It is surprisingly predictable

In 2020 researchers at OpenAI trained many language models of different sizes and measured their errors. The errors fell along a smooth curve as data, network and computing power grew. That made it possible to estimate how good a bigger model would be before building it.

The curve has a catch. Each further step of the same size takes several times more of everything, so progress gets expensive.

## The bitter lesson

The researcher Rich Sutton looked back at 70 years of AI and saw the same story again and again. People built their own knowledge into the machine, and it helped for a while. Then a more general method with more computing power overtook it. He called this "the bitter lesson", because it is hard to accept for people who spent years on the clever version.

## What scale does not do

Scale alone did not make today's AI. Better methods mattered too, and some of them are what made growing possible. A bigger model also still makes mistakes, and still learns whatever is in its examples. How much further scale can go is an open question.

## Sources

- [Scaling laws for neural language models, 2020](https://arxiv.org/abs/2001.08361)
- [Rich Sutton, The Bitter Lesson, 2019](https://www.cs.utexas.edu/~eunsol/courses/data/bitter_lesson.pdf)
- [The AlexNet paper, 2012](https://courses.cs.duke.edu/fall16/compsci527/papers/Krizhevsky%20et%20al%20DNN%20ImageNet%202012.pdf)
- [The GPT-3 paper, 2020](https://arxiv.org/abs/2005.14165)
