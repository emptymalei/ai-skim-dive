1958

# A machine learned left from right by itself.

The US Navy expected it to walk, talk and be conscious one day. Train it yourself.

::: perceptron-cards
:::

???

# The perceptron

The psychologist Frank Rosenblatt fed punch cards to a computer that weighed five tons and filled a room. Some cards were marked on the left, some on the right. After 50 tries, it could tell them apart by itself.

His program was called the perceptron. It was a very small neural network: a formula with adjustable numbers in it, loosely inspired by brain cells. Today's AI is built from the same basic idea, with vastly more numbers.

## What the one on the slide does

It is a real perceptron, much smaller than Rosenblatt's, and it learns in your browser. Every place on the card has a number. The machine adds up the numbers under the mark. If the sum is above zero it says "right", otherwise it says "left". When it is wrong, the numbers under the mark move one step towards the correct answer. That is all it ever does.

Watch the small squares while it learns. Blue ones vote for "right", grey ones for "left". They start in a random mix. As it learns, the big grey squares gather on the left and the big blue ones on the right. Start over and it will need a different number of tries, because the starting numbers and the cards are random.

## What the newspapers heard

The New York Times reported that the US Navy, which paid for the work, expected a machine that would "walk, talk, see, write, reproduce itself and be conscious of its existence". It had just learned left from right.

## Sources

[Cornell University on Rosenblatt's perceptron](https://news.cornell.edu/node/313946). [The New York Times, 8 July 1958](https://aitopics.org/doc/news:C85C11EF), with [the longer quote here](https://technical.ly/software-development/ai-history-humanlike-machines-in-1958.md).
