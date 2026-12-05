Connecting atoms

# Double brackets link one slide to another.

The link takes the other slide's headline as its words, and the other slide lists who links to it.

???

# The markdown

```markdown
[[the-horse-that-could-count#reading-you]]
[[the-horse-that-could-count]]
[[#quiz]]
[[#quiz|a different label]]
[[reading-you]]
```

These make: [[the-horse-that-could-count#reading-you]], [[the-horse-that-could-count]], [[#quiz]], [[#quiz|a different label]], and [[reading-you]].

The part before `#` is the chapter's folder name, and the part after it is the slide's file name, both without their numbers. Leave out the chapter to link inside the same chapter. A slide's name on its own, as in the last line, also works as long as only one slide has that name. That is how links are written in Obsidian.

Every slide that is linked to gets a "Connected slides" list at the end of its details, so readers can travel both ways. The build stops you from linking to a slide that doesn't exist, so renaming a slide never leaves a dead link behind.

This slide links to [[folders-and-slides#file-name]], so that slide now lists this one.
