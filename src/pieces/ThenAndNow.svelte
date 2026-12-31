<script>
  // Two things side by side, one question per row. The first row names them:
  //   ::: then-and-now
  //   | | Then | Now |
  //   | You say | ... | ... |
  //   :::
  let { text = '' } = $props();
  const rows = $derived(text.split(/\r?\n/).map(l => l.trim()).filter(l => l.startsWith('|') && !/^\|[\s:|-]+\|$/.test(l)).map(l => l.slice(1).replace(/\|$/, '').split('|').map(c => c.trim())));
</script>

<table>
  <thead><tr><td></td><th scope="col">{rows[0]?.[1]}</th><th scope="col" class="new">{rows[0]?.[2]}</th></tr></thead>
  <tbody>{#each rows.slice(1) as [q, a, b]}<tr><th scope="row">{q}</th><td>{a}</td><td class="new">{b}</td></tr>{/each}</tbody>
</table>

<style>
  table { width: 100%; max-width: 620px; border-collapse: separate; border-spacing: 0; font-size: clamp(15px, 1.35vw, 19px); line-height: 1.35; color: var(--muted); }
  th, td { padding: clamp(9px, 1.6vh, 18px) 12px; text-align: left; vertical-align: top; border: 0; border-bottom: 1px solid var(--line); background: none; font-weight: 400; }
  tbody th { width: 24%; padding-left: 0; font-size: .92em; }
  thead th { font-weight: 600; color: var(--face-ink); }
  .new { background: color-mix(in srgb, var(--accent) 11%, transparent); color: var(--face-ink); font-weight: 500; }
  thead .new { border-radius: 12px 12px 0 0; color: var(--accent); }
  tbody tr:last-child > * { border-bottom: 0; } tbody tr:last-child .new { border-radius: 0 0 12px 12px; }
  @media (max-width: 560px) { table { line-height: 1.3; } th, td { padding: 7px 9px; } }
</style>
