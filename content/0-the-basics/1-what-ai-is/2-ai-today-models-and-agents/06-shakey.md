1966 to 1972

# Shakey made a plan, then carried it out.

It was the first mobile robot to put it together: see the world, reason about a goal, act step by step.

::: shakey
:::

???

# Why Shakey stands out

Earlier machines had one half each. Grey Walter's tortoises moved through the real world, but only by reflex. The General Problem Solver reasoned about goals, but only on paper. Shakey did both. It is known as the first general-purpose mobile robot that could reason about its own actions.

It was built at the Stanford Research Institute in California. It had a camera, touch sensors and motors, and a radio link to a computer far too big to carry.

## How it worked

1. **Goal.** A person typed a command, such as "push the block off the platform".
2. **Plan.** A program searched for a chain of actions that leads from the current situation to the goal.
3. **Act.** Shakey carried out the actions one by one.
4. **Check.** Its sensors updated its picture of the world. When something went wrong, it could try again.

## What it left behind

Two inventions from the project are still taught and used:

- **A\*** (say "A star"), from 1968: a way to search for the shortest path. Video games and route planning still use it.
- **STRIPS**, from 1971: a way to write down what each action needs and what it changes, so that a program can plan with it.

## What it couldn't do

It was slow: a colleague remembered it "slowly and laboriously computing models of its environment". And its world was a few rooms with large blocks, ramps and doors, prepared for it. People had written down in logic what every action needs and changes. Outside that world it knew nothing. This is the same limit that [[an-old-idea-that-finally-worked#winters|ended the first boom of AI]]: rules written by hand don't stretch to the real world.

About the name, project leader Charles Rosen said: "it shakes like hell and moves around, let's just call it Shakey."

The drawing on the slide is simplified.

::: later
- From talking to doing
:::

## Sources

- [Computer History Museum on Shakey](https://www.computerhistory.org/revolution/artificial-intelligence-robotics/13/289)
- [Shakey the robot on Wikipedia](https://en.wikipedia.org/wiki/Shakey_the_robot). For the block and the ramp.
- [Shakey: From Conception to History, AI Magazine, 2017](https://web.eecs.umich.edu/~kuipers/papers/Kuipers-aimag-17.pdf). Its firsts, A*, STRIPS, and how slow it was.
- [Shakey the Robot, the final report](https://ai.stanford.edu/~nilsson/OnlinePubs-Nils/shakey-the-robot.pdf). How it planned, checked and recovered from errors.
