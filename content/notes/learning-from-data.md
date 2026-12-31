---
kind: Core idea
summary: Some rules are too hard to write down. So show the machine examples, and let it find the rule.
short: Learning from data
---

# Learning from data: don't write the rule, find it

There are two ways to get a computer to do something.

| | Write the rule | Learn the rule |
|---|---|---|
| A person provides | The rule | Examples with the right answers (labels) |
| The machine | Follows it | Finds a rule that fits |
| Works when | Someone can explain it | There are enough good examples |
| When it goes wrong | You fix the rule | You look at the examples |

## Why not just write the rule?

Often you should. "Add 19% tax" is one line, and it is always right.

But try to write down how to recognize a cat. Four legs? So has a table. Pointed ears? Some cats' ears are folded. Fur? Not every cat has it. You know a cat when you see one, and you still can't write the rule. Faces, speech and everyday language are the same.

## How the learning works

1. Show the machine an example.
2. Let it answer.
3. Compare its answer with the right one.
4. If it was wrong, change it a little, and go back to step 1.

Do this enough times and the machine usually answers well, also for examples it has never seen. This is what people mean by "data-driven" and by "machine learning". Try it here. You give the labels:

::: perceptron-cards
:::

## What you give up

Nobody wrote the rule, so nobody can simply read it either. And the machine learns whatever is in the examples, including mistakes and habits you didn't notice.

What is it inside the machine that changes? The numbers in an [[artificial-neuron|artificial neuron]].
