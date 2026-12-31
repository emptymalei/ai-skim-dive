Foundation models

# One model, many jobs

It used to be one model per job. A [[foundation-model|foundation model]] learns broadly first. Then you just ask.

::: one-model
:::

???

# From one job to many

For a long time, the usual way was one model per job. A spam filter could sort email and nothing else. A translation system could translate and nothing else. A new job meant new examples and new training.

| | One model per job | Foundation model |
|---|---|---|
| Learns from | Examples of that one job | A huge and varied collection, such as text from the web |
| A new job | Collect examples, train again | Ask for it, often in a sentence |
| Example | A spam filter | The models behind ChatGPT, Gemini and Claude |

## How can one model do so much?

A language model [[an-old-idea-that-finally-worked#next-word|learns to guess the next word]]. Its text contains translations, summaries, code, letters, and questions with their answers. To guess well in all of these, it has to pick up something about each.

GPT-3 made this visible in 2020. Its makers gave it many different tasks, such as translating, answering questions and doing small sums. They described each task in words, sometimes with a few examples, and did not train the model again for any of them.

## Why "foundation"?

The name comes from researchers at Stanford University, in 2021. A foundation is built first, and it is unfinished on its own: other things are built on top. In the same way, one model can carry an assistant, a translation app and a coding tool.

## The model is not the app

The model is the engine, and the app is the car around it. ChatGPT is a product you open. Inside it runs a model, and the maker can swap the model for a newer one while the product keeps its name. That is why the same app can behave differently a few months later.

One model for many jobs does not mean equally good at all of them. The answers on the slide are written by hand to show the idea.

::: later
- The many things called AI
- The jagged frontier
- Choose the right tool
:::

## Sources

- [On the Opportunities and Risks of Foundation Models, Stanford, 2021](https://arxiv.org/abs/2108.07258). The report that introduced the name.
- [Reflections on Foundation Models](https://hai.stanford.edu/news/reflections-foundation-models). The authors explain why they chose the word.
- [The GPT-3 paper, 2020](https://arxiv.org/abs/2005.14165)
