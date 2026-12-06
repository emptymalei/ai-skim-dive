Maths

# Dollar signs make formulas.

$$
\theta \leftarrow \theta - \eta\,\nabla L(\theta)
$$

???

# The markdown

```markdown
The step size $\eta$ is the learning rate.

$$
\theta \leftarrow \theta - \eta\,\nabla L(\theta)
$$
```

One dollar sign on each side puts a formula inside a sentence: the step size $\eta$ is the learning rate. Two on their own lines make a formula on a line of its own, centred.

Formulas are written in LaTeX and turned into typeset maths when the site is built, using KaTeX. Nothing is computed in the reader's browser, so pages stay fast. They work on slides, in details and in notes.

A price like $5 stays text: a formula has to start and end right against the dollar signs, and the closing one can't be followed by a digit. To show a dollar sign that would otherwise start a formula, write `\$`.

If a formula has a mistake, the build names the file and the problem, and stops, the same way it does for a broken link.
