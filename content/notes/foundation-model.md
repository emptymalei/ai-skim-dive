---
kind: Core idea
summary: A model trained broadly on a huge and varied collection of data. Many different uses can be built on it.
short: Foundation model
---

# The foundation model: learn broadly once, use it for many jobs

A foundation model is a large [[neural-network|neural network]], trained on a huge and varied collection of data, without one particular job in mind. It turns an input into an output, and many different uses are built on top of it.

Think of an engine. The same design can power a car, a boat or a generator. On its own it goes nowhere.

::: one-model
:::

## How it is made

1. **Broad training.** The model [[learning-from-data|learns from data]] at a very large [[scale|scale]]. A language model reads text and guesses the next word, again and again. No person has to label the text.
2. **Shaping.** People show it good answers and rate its own, so that it becomes helpful to talk to.
3. **Use.** You describe the job in a message. Or a company adds its own instructions, documents and examples, and makes a product of it.

The first step is by far the most demanding. That is why few organizations train the largest models, and many build on them.

## Not only language

Language models are the best-known kind. Others work with images, sound or video, and some handle several of these at once.

## What it means for you

- **One tool, many jobs.** You can ask the same assistant to translate, summarize and explain.
- **Shared strengths and shared mistakes.** Many products run on the same few models. If the model has a weakness, all of them can inherit it.
- **It is unfinished on purpose.** The researchers who chose the name wrote that a foundation is built first and is unfinished on its own. What is built on top decides how useful and how safe it is.

Give a model tools and let it choose its own steps, and you get an [[agent|agent]].

## Sources

- [On the Opportunities and Risks of Foundation Models, Stanford, 2021](https://arxiv.org/abs/2108.07258). The report that introduced the name.
- [Reflections on Foundation Models](https://hai.stanford.edu/news/reflections-foundation-models)
- [Training language models to follow instructions, 2022](https://arxiv.org/abs/2203.02155). How people's answers and ratings shape a model.
