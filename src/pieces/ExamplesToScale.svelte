<script>
  // How many examples the machine learned from, drawn to scale: one dot is 50 examples.
  //   ::: examples-to-scale
  //   :::
  // 1958: 50 cards = 1 dot. 2012: 1.2 million photos = 24,000 dots.
  // Drawn in whole screen pixels: a dot that falls between two pixels would blur into a checkered pattern.
  const DOTS = 24000;
  let one, many, wide = $state(0);
  $effect(() => {
    if (!wide) return;
    const draw = () => {
      const dpr = window.devicePixelRatio || 1, px = Math.floor(wide * dpr);
      const cell = Math.max(2, Math.round(px / 200)), dot = Math.max(1, Math.round(cell * 0.65));
      const across = Math.floor(px / cell), color = getComputedStyle(many).color;
      for (const [canvas, n] of [[one, 1], [many, DOTS]]) {
        canvas.width = across * cell; canvas.height = Math.ceil(n / across) * cell;
        canvas.style.width = `${canvas.width / dpr}px`; canvas.style.height = `${canvas.height / dpr}px`;
        const c = canvas.getContext('2d'); c.fillStyle = color;
        for (let i = 0; i < n; i++) c.fillRect((i % across) * cell, Math.floor(i / across) * cell, dot, dot);
      }
    };
    draw();
    const theme = new MutationObserver(draw); theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => theme.disconnect();
  });
</script>

<figure bind:clientWidth={wide}>
  <p><b>1958</b> 50 cards</p>
  <canvas width="200" height="1" bind:this={one} aria-hidden="true"></canvas>
  <p><b>2012</b> 1.2 million photos</p>
  <canvas width="200" height="120" bind:this={many} role="img" aria-label="A field of 24,000 dots for 2012, next to a single dot for 1958."></canvas>
  <figcaption>One dot is 50 examples. 1958 is one dot.</figcaption>
</figure>

<style>
  figure { margin: 0; max-width: 600px; }
  @media (max-width: 900px) { figure { max-width: min(600px, 52vh); } }
  p { margin: 0 0 6px; font-size: 16px; color: var(--muted); }
  p b { margin-right: 6px; color: inherit; font-weight: 600; }
  canvas { display: block; width: 100%; height: auto; color: var(--accent); }
  canvas + p { margin-top: 18px; }
  figcaption { margin-top: 10px; font-size: 14px; color: var(--muted); }
  :global(.prose) figure, :global(.detail) figure { margin: 20px 0 24px; }
</style>
