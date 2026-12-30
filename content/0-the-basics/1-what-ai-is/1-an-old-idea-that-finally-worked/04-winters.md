1970s and 1980s: the AI winters

# The promises were too big. The money ran out, twice.

One layer of neurons learns only simple rules, and training many layers came later.

::: winter-timeline
:::

???

# Two winters

"Winter" is the field's own word for the years when interest and money dried up.

## Why the 1958 machine stalled

Rosenblatt's perceptron had one layer of neurons that learned. That is enough for left and right, but many simple-looking tasks are out of its reach. In 1969 Marvin Minsky and Seymour Papert published a book that proved some of these limits. For example, if each part of a one-layer machine sees only a piece of the picture, the machine can't tell whether the number of black dots is odd or even.

More layers get around such limits, and that was known. What was missing was a good way to train them. The book is often blamed for the drop in interest that followed, but its authors disagreed, and historians still argue about it.

## What happened to the money

**The first, from about 1974.** The machines handled small, tidy problems and got stuck on real ones. A critical report to the British research council, published in 1973, and cuts by the US defense research agency took much of the funding away.

**The second, from about 1987.** Companies had bought "expert systems": programs filled with rules written down by human experts. They were expensive to maintain and broke in situations nobody had written a rule for.

For decades, many researchers bet on this other way: write down the rules and the logic, and let the machine reason with them. It is still useful, for example for planning a route or playing chess. It struggled with everything that nobody can put into rules.

Learning from examples never disappeared. In 1986 a paper made [[backpropagation|backpropagation]] widely known, a way to train a [[neural-network|neural network]] with several layers. That removed the limit of the 1958 machine. It still lacked something.

The dates are approximate, and historians draw the lines differently. The timeline ends the second winter around 2000, although some date the recovery earlier.

::: later
- Layers build features
- Backpropagation
:::

## Sources

- [AI winter on Wikipedia](https://en.wikipedia.org/wiki/AI_winter)
- [Perceptrons, the 1969 book, on Wikipedia](https://en.wikipedia.org/wiki/Perceptrons_(book))
- [Jon Agar's history of the 1973 Lighthill report](https://discovery.ucl.ac.uk/10105726/3/Agar_What%20is%20science%20for,%20the%20Lighthill%20report%20and%20the%20purpose%20of%20artificial%20intelligence%20research,%20revised%20for%20BJHS.pdf)
- [The 1986 paper](https://ui.adsabs.harvard.edu/abs/1986Natur.323..533R/abstract). The one that made backpropagation widely known.
