---
kind: Core idea
summary: A model with tools that works toward a goal. It decides, acts, looks at the result, and goes on.
short: Agent
---

# The agent: a model that can also act

An agent today is a system in which a [[foundation-model|model]] chooses its own steps and uses tools to reach a goal.

Think of a self-driving car. The model is the engine inside, the tools are the wheels and steering, and you set the destination. One thing is different from a car: here the engine also does the driving, because the model decides every turn.

::: agent-loop
:::

## The four parts

| Part | What it does | In the example |
|---|---|---|
| Goal | Says what you want | Move the dentist appointment to next week |
| Model | Decides the next step | "First I need to know when it is" |
| Tools | Do things and bring back results | The calendar, the dentist's booking page |
| Loop | Decide, act, look, and again | Four rounds until it is booked |

Take one away and it is something else. Without tools, it is a model that gives you advice. Without the loop, it gets one try. When the steps are fixed in advance, it is ordinary automation.

## An older and wider meaning

In AI textbooks, an agent is anything that perceives its surroundings and acts on them. A robot such as Shakey, from 1972, is one, and so is a person. The narrower meaning, with a language model inside, became common after 2022.

## Sources

- [Building effective agents, Anthropic, 2024](https://www.anthropic.com/research/building-effective-agents)
- [ReAct, 2022](https://arxiv.org/abs/2210.03629)
- [Russell and Norvig, 1995, chapter 2](https://www.math.pku.edu.cn/teachers/linzq/teaching/stm/references/Intelligent%20Agent.pdf)
