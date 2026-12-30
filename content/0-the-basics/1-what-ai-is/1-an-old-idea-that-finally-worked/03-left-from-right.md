1958

# Don't write the rule. Let the machine find it.

Some rules are too hard to write, like how to recognise a face. Let it [[learning-from-data|learn from examples]].

::: perceptron-cards
:::

???

# The idea behind the experiment

Normally a person writes the rules and the computer follows them. This experiment left the rule out. The machine saw an example, answered, and heard whether it was right. After each mistake it changed itself a little.

With enough examples, the rule ends up inside the machine, although nobody wrote it. This is the old idea of this chapter's title, and today's AI still runs on it. There is more about it in [[learning-from-data|learning from data]].

## Why left and right?

In 1958 the psychologist Frank Rosenblatt tried this with the simplest task he could show. He gave a computer cards marked on the left or on the right. For this task, anyone could have written the rule. He didn't, and after 50 tries the machine could tell the cards apart. The point was how it got there.

The computer weighed five tons and filled a room. The cards were punch cards, the paper cards that computers of the time read their data from. His program was called the perceptron, and at its heart were [[artificial-neuron|artificial neurons]] that could learn.

## Look inside while it learns

The machine on the slide is a real perceptron, much smaller than Rosenblatt's, and it learns in your browser. It keeps one number for every place on the card. It adds up the numbers under the mark, and the sum decides: "left" or "right". When it is wrong, those numbers move one step towards the correct answer. That is all it ever does.

::: perceptron-cards inside
:::

The numbers start in a random mix. As it learns, the big grey squares gather on the left and the big blue ones on the right. That pattern is the rule it found.

## What the newspapers heard

The New York Times reported that the US Navy, which paid for the work, expected a machine that would "walk, talk, see, write, reproduce itself and be conscious of its existence". It had just learned left from right.

## Sources

- [Cornell University on Rosenblatt's perceptron](https://news.cornell.edu/node/313946)
- [The New York Times, 8 July 1958](https://aitopics.org/doc/news:C85C11EF)
- [The same New York Times story, quoted at more length](https://technical.ly/software-development/ai-history-humanlike-machines-in-1958.md)
