2017 to 2022

# Then the same method learned to guess the next word.

Text needs no labels: the right answer is the next word. This is how a language model learns.

::: next-word
:::

???

# From photos to language models

The method stayed the same: show an example, let the machine guess, compare, adjust. What changed is where the examples and the right answers come from.

| | Example | Who gives the right answer |
|---|---|---|
| 1958 | A card | A person |
| 2012 | A photo | People, by hand, for 1.2 million photos |
| 2020 | A piece of text | The text itself: it is the next word |

This removed a limit. Labeling photos takes people and time, but there is already an enormous amount of text. GPT-3 trained on 300 billion pieces of it in 2020.

To guess the next word well, a machine has to pick up a lot along the way: grammar, facts, and how an argument usually continues. It also picks up the mistakes in the text.

## The structure that made it possible

In 2017 researchers at Google published a new kind of [[neural-network|neural network]], the transformer. It lets every word look directly at the other words around it and work out which ones matter. It could also be trained on many processors at once, so it could grow. This is the "more structure" part of [[scale|scale]].

## From guessing words to AI assistants

To write, the machine guesses a word, adds it to the text, and guesses again. A whole answer is written this way, one piece at a time.

That alone gives you a machine that continues texts, not one that helps you. So people came back in. They wrote example answers and ranked the machine's own answers from better to worse, and it learned from those too. In November 2022 OpenAI put the result online as ChatGPT. Others followed, such as Gemini from Google and Claude from Anthropic.

They are often called chatbots, but chatting is only how you talk to them. They are AI assistants: a language model with a product built around it. They can also search the web, read your files, write code and carry out tasks.

The game on the slide is simplified. Real models work with pieces of words, and they don't pick one word: they give every possible next piece a probability.

::: later
- You are the AI
- The transformer
- Trained to please
:::

## Sources

- [Attention Is All You Need, 2017](https://arxiv.org/abs/1706.03762). The transformer paper.
- [The GPT-3 paper, 2020](https://arxiv.org/abs/2005.14165)
- [Training language models to follow instructions, 2022](https://arxiv.org/abs/2203.02155). How people's answers and rankings were used.
- [OpenAI introduces ChatGPT, 30 November 2022](https://openai.com/index/chatgpt/)
