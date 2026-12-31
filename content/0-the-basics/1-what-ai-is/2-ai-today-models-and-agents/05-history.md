1948 to today

# The idea of an agent is nearly 80 years old.

Each generation found a new way to **decide what to do next**.

::: agent-eras
:::

???

# Six ways to decide

An agent, in the widest sense, senses its surroundings and acts on them to reach a goal. People have built such machines since the 1940s. Each generation found a new answer to one question: how does it choose what to do next?

## 1948: by reflex

The neurophysiologist W. Grey Walter built two small robots, Elmer and Elsie, which he called tortoises. They had one eye for light, one sense of touch, and two vacuum tubes instead of a computer. They steered toward a light, backed away when it was too bright, and pushed past obstacles. It looked purposeful, and nothing inside them was a plan.

In the same year the mathematician Norbert Wiener named the science behind it, cybernetics: sense, compare with the goal, adjust.

You may read that the tortoises drove home to recharge. They were designed to, but a later study found no record that it ever fully worked.

## 1957: by reasoning toward a goal

The General Problem Solver, by Allen Newell, J. C. Shaw and Herbert Simon, was a program without a body. It compared where it was with where it wanted to be, and set itself smaller goals to close the gap. It solved puzzles and logic problems. Real problems had too many possible paths.

A year later John McCarthy described the Advice Taker, a program that would use logic and common knowledge to work out what to do. It was a proposal, not a finished machine.

## 1966: by making a plan

[[#shakey|Shakey]] brought sensing, reasoning and acting together in one robot. That is the next slide.

## 1986: by fast reflexes, in layers

Planning was slow, and the world changes while you think. Rodney Brooks at MIT built robots without a central plan. Simple behaviors, such as "don't bump into things" and "wander", ran side by side, and each reacted directly to the sensors. "It turns out to be better to use the world as its own model", he wrote. He later co-founded iRobot, the maker of the Roomba.

## 2015: by trial and error

An agent from DeepMind learned 49 Atari games. It saw only the screen and the score, and nobody told it the rules. It tried, and did more of what raised the score. This is called reinforcement learning.

AlphaGo, which beat the Go champion Lee Sedol in 2016, is often described the same way. In fact it first learned from about 30 million moves by human players, and then improved by playing against itself. Its successor AlphaGo Zero left the human games out.

## Today: by asking a language model

The model reads the goal and what has happened so far, and proposes the next step. More on that in [[#then-and-now]].

## Where the word was settled

In 1995 the textbook that many AI students learn from, by Stuart Russell and Peter Norvig, built the whole subject around the agent: anything that perceives its surroundings and acts on them. In that sense a robot is an agent, a program can be one, and so are you.

The dates are when the work began or was published. The eras overlap, and all of these ways are still in use.

::: later
- From talking to doing
- Many agents
:::

## Sources

- [Owen Holland on the first biologically inspired robots](https://cse-robotics.engr.tamu.edu/dshell/cs689/papers/holland02first.pdf). For how the tortoises worked, and the recharging.
- [IEEE Spectrum on the tortoises](https://spectrum.ieee.org/meet-roombas-ancestor-cybernetic-tortoise)
- [General Problem Solver on Wikipedia](https://en.wikipedia.org/wiki/General_Problem_Solver)
- [McCarthy, Programs with Common Sense](https://www.cs.rit.edu/~rlaz/files/mccarthy1959.pdf). The Advice Taker.
- [Brooks, Intelligence without representation](https://jmvidal.cse.sc.edu/library/brooks91b.pdf)
- [Google on the agent that learned Atari games, 2015](https://research.google/blog/from-pixels-to-actions-human-level-control-through-deep-reinforcement-learning/)
- [AlphaGo on Wikipedia](https://en.wikipedia.org/wiki/AlphaGo)
- [Russell and Norvig, 1995, chapter 2](https://www.math.pku.edu.cn/teachers/linzq/teaching/stm/references/Intelligent%20Agent.pdf)
