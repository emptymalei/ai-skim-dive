From 2010: the ImageNet contest

# A yearly exam for computers: what is in this photo?

Each photo has one right answer, out of 1,000 possible names. A program gets five guesses.

::: contest-round
:::

???

# How the contest worked

Whose program is best at recognizing what is in a photo? To find out, give every program the same exam. That was ImageNet: the same photos and the same rules for everybody, every year. Researchers, most of them from Stanford University, ran it.

## Step by step

1. **Pick the names.** The organizers chose 1,000 things to recognize, such as "strawberry", "container ship" and "beagle".
2. **Collect photos.** They searched the web for each name, on Flickr and other sites.
3. **Label them.** Paid online workers looked at each photo and said whether it really shows the thing. Several people voted, and a photo stayed only if a convincing majority said yes.
4. **Let the teams train.** Every team got about 1.2 million photos with their labels. This is [[learning-from-data|learning from data]]: the labels are the right answers to learn from.
5. **Hold the exam.** Then came 100,000 new photos, without the answers. For each one, a program handed in five guesses.
6. **Count the mistakes.** If the right name is among the five guesses, the photo counts as right. If not, it is a mistake. The team with the smallest share of mistakes wins.

The new photos are the important part. A program that only memorized the 1.2 million photos would fail the exam.

## Why five guesses?

A photo often shows more than one thing, but it carries only one label. Take a photo with a strawberry and an apple, labeled "strawberry". A program that says "apple" is not wrong about the photo, so it gets more tries.

## Is it hard for people too?

Yes. The 1,000 names include 120 breeds of dogs. In 2014 the researcher Andrej Karpathy took the exam himself. He practiced on 500 photos, then named 1,500 new ones, and got 5.1% wrong.

The photos and guesses on the slide are made-up examples. The 26 mistakes in 100 are the real result of the 2011 winner.

## Sources

- [The organizers' report on the contest](https://arxiv.org/abs/1409.0575)
- [Andrej Karpathy on taking the exam himself, 2014](http://karpathy.github.io/2014/09/02/what-i-learned-from-competing-against-a-convnet-on-imagenet/)
