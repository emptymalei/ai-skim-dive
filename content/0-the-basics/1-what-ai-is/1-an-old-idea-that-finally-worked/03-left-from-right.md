1958

# Don't program the rule. Let the machine learn it from data.

A person labels the examples. The machine finds the rule by itself. This is [[learning-from-data|learning from data]].

::: perceptron-cards
:::

???

# The idea behind the experiment

| | Programming | Learning from data |
|---|---|---|
| A person | Writes the rule | Labels examples |
| The machine | Follows the rule | Finds a rule that fits the labels |

Normally a programmer writes the rule by hand: "if the mark is in the left half, say left". This experiment left the rule out. The machine saw an example, answered, and its answer was compared with the right one, the label. After each mistake it changed itself a little.

This matters because some rules are too hard to write, like how to recognise a face. Putting the right name on a photo of a face is easy.

With enough examples, the rule ends up inside the machine, although nobody wrote it. This is the old idea of this chapter's title, and today's AI still runs on it. There is more about it in [[learning-from-data|learning from data]].

## Does a person always label the examples?

No. Learning from labelled examples is called supervised learning, and it is what you do on this slide. A chatbot first learns from ordinary text, where the next word is already there to check each guess against, so nobody has to label it. Both are learning from data: nobody programs the rule.

## Why left and right?

In 1958 the psychologist Frank Rosenblatt tried this with the simplest task he could show. He gave a computer cards marked on the left or on the right. For this task, anyone could have written the rule. He didn't, and after 50 tries the machine could tell the cards apart. The point was how it got there.

The computer weighed five tons and filled a room. The cards were punch cards, the paper cards that computers of the time read their data from. His program was called the perceptron, and at its heart were [[artificial-neuron|artificial neurons]] that could learn.

## Look inside while it learns

The machine on the slide is a real perceptron, much smaller than Rosenblatt's, and it learns in your browser. Inside, it is only a set of numbers: 24 of them, spread over the card. The mark can sit in 12 places. The slide draws those side by side; here you see them as they are, overlapping.

1. The mark covers four numbers. The machine adds them up.
2. If the sum is above zero, it says "right". Otherwise it says "left".
3. If that is not your label, those four numbers change by 3: up if you said "right", down if you said "left".

That is all it ever does. Label some cards and watch its numbers. The ones below zero, which pull towards "left", are orange. The ones above zero, which pull towards "right", are blue:

::: perceptron-cards inside
:::

At the start the numbers are random. At the end, every mark on the right covers four numbers that add up to more than zero, and no mark on the left does. Those 24 numbers are the rule it found. You gave it labels, and nobody typed the numbers in.

## What the newspapers heard

The New York Times reported that the US Navy, which paid for the work, expected a machine that would "walk, talk, see, write, reproduce itself and be conscious of its existence". It had just learned left from right.

## Sources

- [Cornell University on Rosenblatt's perceptron](https://news.cornell.edu/node/313946)
- [The New York Times, 8 July 1958](https://aitopics.org/doc/news:C85C11EF)
- [The same New York Times story, quoted at more length](https://technical.ly/software-development/ai-history-humanlike-machines-in-1958.md)
