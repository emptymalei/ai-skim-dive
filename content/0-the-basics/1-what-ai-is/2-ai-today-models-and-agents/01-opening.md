# AI today: models and agents

A model is like an engine. An agent is like a self‑driving car.

- [[foundation-model|Foundation model]] A large neural network, trained on broad data, that turns an input into an output and can serve many uses
- [[agent|Agent]] A system in which a model chooses its own steps and uses tools to reach a goal

::: model-and-agent
:::

???

# The engine and the self-driving car

| In the car | In AI | What it does |
|---|---|---|
| Engine | Foundation model | Powers everything. The same one fits many machines |
| Destination | Goal | You set it |
| Wheels and steering | Tools | Turn a decision into an action: search, open a file, send an email |
| Sensors | Results | Show what happened after each step |
| Brakes and speed limits | Permissions and limits | Set what it may not do, and when it must stop |

**An engine alone goes nowhere.** A model on its own takes an input, such as your question, and returns an output, such as text. It can't open your calendar or send anything.

**One engine, many machines.** The same model can sit inside an assistant, a translation app and a coding tool. That is what "foundation" means.

**Why a self-driving car?** In an ordinary car, you make every turn. That is like chatting with an assistant: you ask, it answers, and you decide what comes next. An agent is given the destination and works out the turns by itself.

## Where the comparison breaks

An engine only supplies power. It decides nothing. In an agent, the model also does the driving: it reads the situation and chooses the next step. So the model is engine and driver in one.

An engine is also predictable, and a model is less so. It can take a wrong turn and be sure that it is right. More on that in [[#small-mistakes]].

## In the products you know

ChatGPT, Gemini and Claude are products built around models. When they only answer you, you are using the model fairly directly. When they search, read files and carry out a task over several steps, they are working as agents.

The last chapter told [[an-old-idea-that-finally-worked#opening|how AI got here]]. This one is about what it can do now, and where agents come from.
