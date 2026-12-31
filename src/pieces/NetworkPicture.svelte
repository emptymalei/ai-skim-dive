<script>
  // A picture of a small neural network: circles are neurons, lines are weights.
  //   ::: network-picture
  //   :::
  const layers = [{ n: 5, t: ['Photo'] }, { n: 6, t: ['Small', 'patterns'] }, { n: 6, t: ['Bigger', 'patterns'] }, { n: 2, t: ['Answer'] }];
  const W = 340, H = 190;
  const x = l => 34 + l * (W - 90) / (layers.length - 1);
  const y = (l, k) => H / 2 + (k - (layers[l].n - 1) / 2) * 30;
  const lines = layers.slice(1).flatMap((b, l) => Array.from({ length: layers[l].n * b.n }, (_, i) => {
    const from = i % layers[l].n, to = Math.floor(i / layers[l].n);
    return { l, from, to, strong: (from * 3 + to * 5 + l) % 7 === 0 };   // a few thicker lines: some weights are stronger
  }));
</script>

<svg viewBox={`0 0 ${W} ${H + 40}`} role="img" aria-label="A small neural network. A photo goes in on the left, passes through two layers of neurons, and comes out as an answer: cat or dog.">
  {#each lines as c}<line x1={x(c.l)} y1={y(c.l, c.from)} x2={x(c.l + 1)} y2={y(c.l + 1, c.to)} class:strong={c.strong} />{/each}
  {#each layers as L, l}
    {#each Array(L.n) as _, k}<circle cx={x(l)} cy={y(l, k)} r="8" class:first={l === 0} />{/each}
    {#each L.t as line, i}<text x={x(l)} y={H + 14 + i * 15} text-anchor="middle">{line}</text>{/each}
  {/each}
  <text class="a" x={x(3) + 15} y={y(3, 0) + 4}>cat</text><text class="a" x={x(3) + 15} y={y(3, 1) + 4}>dog</text>
</svg>

<style>
  svg { display: block; width: 100%; max-width: 520px; height: auto; margin: 20px 0; }
  line { stroke: var(--iso); stroke-width: 1; }
  .strong { stroke: var(--accent); stroke-width: 1.8; }
  circle { fill: var(--accent); }
  .first { fill: var(--grey); }
  text { font: 500 12px var(--body); fill: var(--ink-2); }
  .a { fill: var(--ink); }
</style>
