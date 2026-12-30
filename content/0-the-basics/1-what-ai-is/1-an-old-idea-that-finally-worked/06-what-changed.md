What had changed

# The idea was old. The data and the computers were new.

More neurons, layers and structure, more data, more computing power. That is [[scale|scale]].

::: examples-to-scale
:::

???

# Two missing ingredients

**Data.** A machine that [[learning-from-data|learns from data]] needs a lot of it. The internet had filled up with pictures. The 2012 network learned from about 1.2 million photos that people had labeled by hand. Rosenblatt's machine had 50 tries.

**Computing power.** The network trained for five to six days on two graphics cards made for video games. They happened to be very good at the kind of arithmetic a neural network needs.

The authors wrote that their results could be improved "simply by waiting for faster GPUs and bigger datasets to become available". GPUs are graphics cards. Much of what came next followed that sentence.

## Was it really the same idea?

The core was: show examples, adjust the numbers, repeat. The methods also got better along the way, and those improvements mattered. But one of the authors, looking back, said that what the networks of the 1980s had needed was far more labeled data and far more computation.

If you want to see how the adjusting works, open [[gradient-descent]].

::: later
- The data decides
- Scaling laws
:::

## Sources

- [The AlexNet paper, 2012](https://courses.cs.duke.edu/fall16/compsci527/papers/Krizhevsky%20et%20al%20DNN%20ImageNet%202012.pdf)
- [The authors looking back, 2017](https://cacm.acm.org/research/imagenet-classification-with-deep-convolutional-neural-networks)
