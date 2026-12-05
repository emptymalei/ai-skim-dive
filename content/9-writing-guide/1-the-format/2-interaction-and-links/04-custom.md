Your own pieces

# Write a piece once, use it in any chapter.

::: hans sum="2 + 2" answer=4
:::

???

# The markdown

```markdown
::: hans sum="2 + 2" answer=4
:::
```

This is the counting horse from the Clever Hans chapter. It lives in one file, `src/pieces/Hans.svelte`. The file name is the piece's name, and the words after the name in the markdown are its settings.

A piece is a component. It keeps its own state, redraws itself when the state changes, and can use any animation or game library:

```svelte
<script>
  let { sum = '2 + 2', answer = 4 } = $props();   // the settings
  let taps = $state(0);                            // the piece's own state
</script>

<button onclick={() => taps++}>Hans has tapped {taps} times</button>
```

Drop a new file into `src/pieces/` and it works in every chapter. Pieces here are written in Svelte. React and Vue pieces can sit beside them once that framework is added to the project.

A piece can react to the reader arriving on its slide, as the horse on the second slide of the Clever Hans chapter does. See `src/lib/slide.js`.

Only the pieces a chapter uses are loaded on its page, and only when they scroll into view. If a slide names a piece that doesn't exist, the build says so.
