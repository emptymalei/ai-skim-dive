<script>
  // How many examples the machine learned from, drawn to scale: one dot is 50 examples.
  //   ::: examples-to-scale
  //   :::
  // 1958: 50 cards = 1 dot. 2012: 1.2 million photos = 24,000 dots (200 across, 120 down).
  const id = $props.id();
</script>

<figure>
  <p><b>1958</b> 50 cards</p>
  <svg viewBox="0 0 200 1" aria-hidden="true"><rect width="0.7" height="0.7" /></svg>
  <p><b>2012</b> 1.2 million photos</p>
  <svg viewBox="0 0 200 120" role="img" aria-label="A field of 24,000 dots for 2012, next to a single dot for 1958.">
    <defs><pattern {id} width="1" height="1" patternUnits="userSpaceOnUse"><rect width="0.7" height="0.7" /></pattern></defs>
    <rect class="field" width="200" height="120" fill={`url(#${id})`} />
  </svg>
  <figcaption>One dot is 50 examples. 1958 is one dot.</figcaption>
</figure>

<style>
  figure { margin: 0; max-width: 600px; }
  @media (max-width: 900px) { figure { max-width: min(600px, 52vh); } }
  p { margin: 0 0 6px; font-size: 16px; color: var(--muted); }
  p b { margin-right: 6px; color: inherit; font-weight: 600; }
  svg { display: block; width: 100%; height: auto; overflow: visible; }
  svg + p { margin-top: 18px; }
  rect:not(.field) { fill: var(--accent); }
  figcaption { margin-top: 10px; font-size: 14px; color: var(--muted); }
  :global(.prose) figure, :global(.detail) figure { margin: 20px 0 24px; }
</style>
