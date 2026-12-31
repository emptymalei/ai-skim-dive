How an agent works

# Decide, act, look. Then again, until it's done.

Nobody wrote down the steps. The model picks each one as it goes.

::: agent-loop
:::

???

# The loop

1. **Decide.** The model looks at the goal and at everything so far, and picks the next step.
2. **Act.** A tool carries it out.
3. **Look.** The result comes back, and the model reads it.

Then it starts again. In the example, the first free time clashes with a meeting. The agent finds that out in round 3 and picks another time. Nobody had to plan for it.

## How is that different from ordinary automation?

| | Automation | Agent |
|---|---|---|
| The steps | Written down in advance | Chosen along the way |
| Something unexpected | It stops, or does the wrong thing | It can try another way |
| The same request twice | The same steps | Perhaps different steps |
| Best for | Work that is always the same | Work where you can't list the steps beforehand |

If you can write the steps down, automation is cheaper and more predictable. An agent is worth it when you can't.

## When does it stop?

When the model judges that the goal is reached, when it needs to ask you something, or when it hits a limit, such as a maximum number of steps. The limit matters, because the model can be wrong about being done, and it can go around in circles.

::: later
- Try, look, try again
- The agent loop
:::

## Sources

- [ReAct, 2022](https://arxiv.org/abs/2210.03629). A language model that takes turns between reasoning and acting.
- [Building effective agents, Anthropic, 2024](https://www.anthropic.com/research/building-effective-agents). On feedback at each step, and on limits.
