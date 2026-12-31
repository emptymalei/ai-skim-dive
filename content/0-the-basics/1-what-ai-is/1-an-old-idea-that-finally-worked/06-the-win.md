2012: the ImageNet contest

# A neural network beat every other method at naming photos.

The best program of 2011 got 26 of every 100 photos wrong. The [[neural-network|neural network]] of 2012: only 16.

::: contest-errors
:::

???

# What happened in 2012

In the [[#the-contest|ImageNet contest]], programs name what is in 100,000 photos that they have never seen. In 2012 a neural network from the University of Toronto, now known as AlexNet, beat every other entry by a wide margin. Every winner after that was a neural network too.

## What was different

Before 2012, the winning teams decided by hand what their programs should look for in a photo, such as edges and textures. The program learned only the last step: which of these patterns belong to which name.

AlexNet got the photos and their labels, and learned what to look for by itself. That is the idea from [[#left-from-right|1958]], with many more [[artificial-neuron|neurons]] and layers.

## What the numbers measure

A mistake means that the right name was not among a program's five guesses. So 16% means: about 16 of every 100 photos wrong.

| Year | Winner | Mistakes |
|---|---|---|
| 2010 | NEC | 28.2% |
| 2011 | XRCE | 25.8% |
| 2012 | AlexNet | 16.4% |
| 2013 | Clarifai | 11.7% |
| 2014 | GoogLeNet | 6.7% |

These are the results with only the contest's own photos for training. With extra photos, AlexNet reached 15.3%, which is the number you will often see. The second-best team that year was at 26.2%.

::: later
- The year depth won
:::

## Sources

- [The organizers' report on the contest](https://arxiv.org/abs/1409.0575)
- [The AlexNet paper, 2012](https://papers.nips.cc/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html)
