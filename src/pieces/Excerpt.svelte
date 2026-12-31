<script>
  // A passage from an original document, set as a page. ==Words between double equals signs== are highlighted.
  //   ::: excerpt title="The title of the document" by="Who wrote it, and when"
  //   The passage, one paragraph per block.
  //   :::
  let { title = '', by = '', text = '' } = $props();
  const paras = $derived(text.trim().split(/\n\s*\n/).map(p => p.split('==').map((t, i) => ({ t, hi: i % 2 === 1 }))));
</script>

<figure>
  <blockquote>
    {#if title}<p class="title">{title}</p>{/if}
    {#each paras as p}<p>{#each p as s}{#if s.hi}<mark>{s.t}</mark>{:else}{s.t}{/if}{/each}</p>{/each}
  </blockquote>
  {#if by}<figcaption>{by}</figcaption>{/if}
</figure>

<style>
  figure { margin: 0; max-width: 560px; }
  blockquote { margin: 0; padding: clamp(18px, 2.4vw, 34px); border: 1px solid var(--line); border-radius: 12px; background: var(--sheet); color: var(--ink-soft); }
  p { margin: 0; font-size: clamp(16px, 1.45vw, 20px); line-height: 1.5; }
  p + p { margin-top: .8em; }
  .title { font-weight: 600; color: var(--ink); }
  mark { background: color-mix(in srgb, var(--accent) 20%, transparent); color: var(--ink); padding: .1em 0; }
  figcaption { margin-top: 10px; font-size: 14px; line-height: 1.4; color: var(--muted); }
</style>
