Agents

# Ask a model, get an answer. Ask an agent, get it done.

The same request, twice. Watch the calendar.

::: answer-or-act
:::

???

# What makes the difference

A model on its own takes something in, usually text, and gives something back, usually text. It can tell you how to move an appointment. It can't open your calendar.

An [[agent|agent]] is a model that has been given **tools**. A tool is anything a program can do for it: look into a calendar, search the web, read a file, send an email.

## How does a model use a tool?

It still only writes. When it needs the calendar, it writes a short request, something like "calendar: show Tuesday". An ordinary program around the model reads the request, does it, and hands the result back as text. The model reads that and carries on.

So the model decides, and the program does. The program also sets the limits: a tool that isn't there can't be used.

## Is ChatGPT a model or an agent?

It can be both, and so can Gemini, Claude and others. Ask for a poem, and the model inside just writes one. Ask for the latest train times, and it may search the web, read a page and then answer. That is already a small agent at work.

There is no sharp line, and people in the field use the word differently. A useful question is: **who decides the next step?** If the model does, it is working as an agent.

::: later
- From talking to doing
- Tools are its hands
- The harness
:::

## Sources

- [Building effective agents, Anthropic, 2024](https://www.anthropic.com/research/building-effective-agents). Draws the line at who directs the steps.
