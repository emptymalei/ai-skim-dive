<script>
  // The drawing shared by the optimizer pieces: contour lines of a loss surface, and the paths optimizers take on it.
  //   surface   from src/lib/optim.js
  //   runs      [{ path: [[x, y], ...], kind: 'adam' | 'gd', label }]
  //   upto      how many steps of each path to draw (Infinity for all)
  //   onpick    optional: called with [x, y] when the reader taps or drags on the map (moves the start)
  import { contours } from '../lib/optim.js';

  let { surface, runs = [], upto = Infinity, onpick = null, label = 'Loss surface' } = $props();

  let w = $state(320);
  const [x0, x1, y0, y1] = $derived(surface.box);
  const h = $derived(Math.round(w * (y1 - y0) / (x1 - x0)));
  const X = x => (x - x0) / (x1 - x0) * w, Y = y => (y1 - y) / (y1 - y0) * h;

  // contour lines only change with the surface and the size, not with every step
  const iso = $derived(contours(surface));
  const isoPaths = $derived(iso.map(({ segs }) => segs.map(s => `M${X(s[0]).toFixed(1)} ${Y(s[1]).toFixed(1)}L${X(s[2]).toFixed(1)} ${Y(s[3]).toFixed(1)}`).join('')));

  const clip = v => Math.max(-1e4, Math.min(1e4, v));
  const shown = $derived(runs.map(r => {
    const pts = r.path.slice(0, Math.max(1, Math.min(r.path.length, upto + 1)));
    return { ...r, d: 'M' + pts.map(p => `${clip(X(p[0])).toFixed(1)} ${clip(Y(p[1])).toFixed(1)}`).join('L'), head: pts[pts.length - 1], pts };
  }));

  let svg;
  function pick(e) {
    if (!onpick) return;
    const r = svg.getBoundingClientRect();
    const x = x0 + (e.clientX - r.left) / r.width * (x1 - x0), y = y1 - (e.clientY - r.top) / r.height * (y1 - y0);
    onpick([Math.max(x0, Math.min(x1, x)), Math.max(y0, Math.min(y1, y))]);
  }
  let dragging = false;
</script>

<div class="map" bind:clientWidth={w}>
  <svg bind:this={svg} width={w} height={h} viewBox="0 0 {w} {h}" role={onpick ? 'application' : 'img'} aria-label={label}
    class:pickable={!!onpick}
    onpointerdown={e => { if (!onpick) return; dragging = true; svg.setPointerCapture(e.pointerId); pick(e); }}
    onpointermove={e => { if (dragging) pick(e); }}
    onpointerup={() => dragging = false} onpointercancel={() => dragging = false}>
    <g class="iso">{#each isoPaths as d}<path {d} />{/each}</g>
    <g class="axes">
      <line x1={X(surface.min[0])} y1="0" x2={X(surface.min[0])} y2={h} />
      <line x1="0" y1={Y(surface.min[1])} x2={w} y2={Y(surface.min[1])} />
    </g>
    <circle class="goal" cx={X(surface.min[0])} cy={Y(surface.min[1])} r="4" />
    {#each shown as r}
      <g class="run {r.kind}">
        <path class="trail" d={r.d} />
        {#if r.pts.length < 80}{#each r.pts as p}<circle class="dot" cx={X(p[0])} cy={Y(p[1])} r="1.8" />{/each}{/if}
        <circle class="head" cx={clip(X(r.head[0]))} cy={clip(Y(r.head[1]))} r="5" />
      </g>
    {/each}
    {#if runs[0]}<circle class="start" cx={X(runs[0].path[0][0])} cy={Y(runs[0].path[0][1])} r={onpick ? 7 : 4} />{/if}
  </svg>
</div>

<style>
  .map { width: 100%; border: 1px solid var(--line); border-radius: var(--radius); background: var(--sheet); overflow: hidden; }
  svg { display: block; }
  .pickable { touch-action: none; cursor: crosshair; }
  .iso path { fill: none; stroke: var(--iso); stroke-width: 1; }
  .axes line { stroke: var(--line); stroke-width: 1; stroke-dasharray: 2 4; }
  .goal { fill: var(--sheet); stroke: var(--ink); stroke-width: 1.5; }
  .trail { fill: none; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
  .run.adam { color: var(--accent); }
  .run.gd { color: var(--grey); }
  .run .trail { stroke: currentColor; }
  .run.gd .trail { stroke-width: 1.5; }
  .dot { fill: currentColor; }
  .head { fill: currentColor; stroke: var(--sheet); stroke-width: 2; }
  .start { fill: none; stroke: var(--ink); stroke-width: 1.5; }
</style>
