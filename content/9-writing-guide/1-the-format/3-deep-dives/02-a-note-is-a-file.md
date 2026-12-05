One file per note

# A deep dive is a note, written once.

Notes live in `content/notes/`. Any slide can point to them.

???

# Where notes go

```text
content/
  notes/
    gradient-descent.md      the note "gradient-descent"
    backpropagation.md
    maths/                   subfolders are only for your own grouping
      chain-rule.md
```

The file name is the note's name, just as with slides, and the names must be unique across all notes. A note looks like a slide's details with a title on top:

```markdown
---
kind: The maths
summary: One or two sentences, shown on the note's card.
---

# Gradient descent: how training adjusts a model

A model is a big formula with adjustable numbers in it ...

## Step 1: measure how wrong it is
```

`kind` is the small label above the title. Use it to tell readers what sort of depth they're getting, such as "The maths", "Technical" or "The study". Leave it out and it reads "Deep dive". The panel's trail shows the title up to its colon ("Gradient descent"); set `short:` to choose other words.

Because a note is written once, the same explanation of [[gradient-descent]] can serve every chapter that needs it. Fix it in one place and every chapter gets the fix.
