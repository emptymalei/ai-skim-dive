Atoms

# The file name is the slide's lasting name.

`05-reading-you.md` lives at `chapter.html#reading-you`, wherever it moves.

???

# Why the name matters

Each slide is an atom: one idea that stands on its own. Its file name, without the number, is its name. It gives the slide a lasting address that you can send to someone, and it is what other slides use to link to it.

Move `05-reading-you.md` to `03-reading-you.md` and its address and every link to it still work. Rename it to `05-reading-the-room.md` and the build tells you which links you need to update.

To keep a name while changing the file name, set it in front matter at the top of the slide file:

```markdown
---
id: reading-you
---
```
