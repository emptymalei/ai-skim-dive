1958

# A machine learned left from right by itself.

Computers then read paper cards with holes in them. This one learned to say which side the holes were on.

::: perceptron-cards
:::

???

# The perceptron

Before keyboards and screens were common, punch cards were how people gave a computer its data. The holes were the information.

The psychologist Frank Rosenblatt fed such cards to a computer that weighed five tons and filled a room. Some were marked on the left, some on the right. After 50 tries, it could tell them apart by itself.

His program was called the perceptron. It was a very small neural network: a formula with adjustable numbers in it, loosely inspired by brain cells. Today's AI is built from the same basic idea, with vastly more numbers.

That is why left and right mattered. It was a very easy task, but no person had written down how to do it. A computer that could learn an easy thing from examples might learn harder things the same way.

## Look inside while it learns

The machine on the slide is a real perceptron, much smaller than Rosenblatt's, and it learns in your browser. It keeps one number for every place on the card. It adds up the numbers where the holes are, and the sum decides: "left" or "right". When it is wrong, those numbers move one step towards the correct answer. That is all it ever does.

::: perceptron-cards inside
:::

The numbers start in a random mix. As it learns, the big grey squares gather on the left and the big blue ones on the right. Start over and it will need a different number of cards, because the starting numbers and the cards are random.

## What the newspapers heard

The New York Times reported that the US Navy, which paid for the work, expected a machine that would "walk, talk, see, write, reproduce itself and be conscious of its existence". It had just learned left from right.

## Sources

- [Cornell University on Rosenblatt's perceptron](https://news.cornell.edu/node/313946)
- [The New York Times, 8 July 1958](https://aitopics.org/doc/news:C85C11EF)
- [The same New York Times story, quoted at more length](https://technical.ly/software-development/ai-history-humanlike-machines-in-1958.md)
