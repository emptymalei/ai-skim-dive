<script>
  // An interactive widget: change Adam's settings and the shape of the valley, and see the path change at once.
  // Tap or drag on the map to move the starting point. In a slide file:
  //   ::: optimizer-lab
  //   ::: optimizer-lab narrow=10 lr=0.2 gd=false
  // Settings (all optional): narrow (1, 10, 100, 1000), lr, b1, b2 (starting values), gd (true/false: show gradient descent).
  import LossMap from '../components/LossMap.svelte';
  import { valley, gd as GD, adam as ADAM, run } from '../lib/optim.js';
  import { onSlide } from '../lib/slide.js';

  let { narrow = 100, lr = 0.5, b1 = 0.9, b2 = 0.999, gd = true } = $props();

  const NARROW = [1, 10, 100, 1000];
  const LR = [0.01, 0.02, 0.05, 0.1, 0.2, 0.3, 0.5, 1, 2];
  const B1 = [0, 0.5, 0.8, 0.9, 0.95, 0.99];
  const B2 = [0.5, 0.9, 0.99, 0.999, 0.9999];
  const near = (list, v) => list.reduce((bi, x, i) => Math.abs(x - v) < Math.abs(list[bi] - v) ? i : bi, 0);
  const BUDGET = 400;

  let k = $state(NARROW[near(NARROW, +narrow)]);
  let iLr = $state(near(LR, +lr)), iB1 = $state(near(B1, +b1)), iB2 = $state(near(B2, +b2));
  let showGd = $state(gd !== false && gd !== 'false');
  let start = $state(null);

  const S = $derived(valley(k));
  const from = $derived(start ?? S.start);
  const runs = $derived([
    ...(showGd ? [{ ...run(S, GD({ lr: S.gd }), from, BUDGET), kind: 'gd', label: 'Gradient descent', setting: `η ${+S.gd.toFixed(3)}` }] : []),
    { ...run(S, ADAM({ lr: LR[iLr], b1: B1[iB1], b2: B2[iB2] }), from, BUDGET), kind: 'adam', label: 'Adam', setting: '' },
  ]);

  // each change replays the walk quickly, so the reader sees it move, not just appear
  let upto = $state(Infinity), raf;
  const longest = $derived(Math.max(...runs.map(r => (r.arrived ?? r.path.length - 1))) + 4);
  function replay() {
    cancelAnimationFrame(raf);
    const n = Math.min(BUDGET, longest), t0 = performance.now(), ms = 900 + n * 4;
    const tick = t => { upto = Math.min(n, Math.floor((t - t0) / ms * n)); if (upto < n) raf = requestAnimationFrame(tick); else upto = Infinity; };
    raf = requestAnimationFrame(tick);
  }
  $effect(() => { runs; replay(); return () => cancelAnimationFrame(raf); });

  let box;
  $effect(() => onSlide(box, { enter: replay }));

  const status = r => r.blewUp ? 'blew up' : r.arrived !== null ? `${r.arrived} step${r.arrived === 1 ? "" : "s"}` : `not there after ${BUDGET}`;
</script>

<div class="lab" bind:this={box}>
  <LossMap surface={S} {runs} {upto} onpick={p => start = p} label="Loss surface. Tap or drag to move the starting point." />
  <p class="hint">Tap or drag the map to move the start.{#if start}<button class="link" onclick={() => start = null}>Reset</button>{/if}</p>

  <ul class="legend">
    {#each runs as r}
      <li class={r.kind}><i></i><span class="name">{r.label}</span>{#if r.setting}<span class="set">{r.setting}</span>{/if}<span class="state">{status(r)}</span></li>
    {/each}
  </ul>

  <div class="controls">
    <div class="row seg" role="radiogroup" aria-label="How narrow the valley is">
      <span class="lab-name">Valley</span>
      <div class="segs">
        {#each NARROW as n}<button role="radio" aria-checked={k === n} class:on={k === n} onclick={() => k = n}>{n}×</button>{/each}
      </div>
    </div>
    <label class="row"><span class="lab-name">α</span><input type="range" min="0" max={LR.length - 1} bind:value={iLr} /><output>{LR[iLr]}</output></label>
    <label class="row"><span class="lab-name">β₁</span><input type="range" min="0" max={B1.length - 1} bind:value={iB1} /><output>{B1[iB1]}</output></label>
    <label class="row"><span class="lab-name">β₂</span><input type="range" min="0" max={B2.length - 1} bind:value={iB2} /><output>{B2[iB2]}</output></label>
    <label class="row check"><input type="checkbox" bind:checked={showGd} /><span>Gradient descent too <em>(best fixed η)</em></span></label>
  </div>
</div>

<style>
  .lab { width: 100%; }
  .hint { margin: 6px 0 2px; font-size: 13px; color: var(--muted); display: flex; gap: 12px; align-items: baseline; min-height: 20px; }
  .link { border: 0; background: none; padding: 0; color: var(--accent); font: inherit; font-weight: 560; cursor: pointer; }
  .legend { list-style: none; margin: 4px 0 6px; padding: 0; border-top: 1px solid var(--line); }
  .legend li { display: grid; grid-template-columns: 14px auto 1fr auto; align-items: baseline; gap: 2px 10px; padding: 7px 0; border-bottom: 1px solid var(--line); font-size: 14px; }
  .legend i { width: 14px; height: 2px; background: currentColor; align-self: center; }
  .legend .adam { color: var(--accent); }
  .legend .gd { color: var(--grey); }
  .name { color: var(--ink); font-weight: 560; }
  .set { color: var(--muted); font: 12px/1.3 var(--mono); }
  .state { color: var(--ink); font: 500 12px/1.3 var(--mono); text-align: right; font-variant-numeric: tabular-nums; }
  .controls { display: grid; gap: 0; }
  .row { display: grid; grid-template-columns: 4.2em 1fr 3.6em; align-items: center; gap: 10px; min-height: 38px; }
  .lab-name { font: 500 13px/1 var(--mono); color: var(--muted); }
  input[type=range] { width: 100%; margin: 0; height: 40px; accent-color: var(--accent); }
  output { font: 500 13px/1 var(--mono); color: var(--ink); text-align: right; font-variant-numeric: tabular-nums; }
  .seg { grid-template-columns: 4.2em 1fr; }
  .segs { display: grid; grid-template-columns: repeat(4, 1fr); border: 1px solid var(--line); border-radius: 999px; overflow: hidden; }
  .segs button { border: 0; background: none; padding: 9px 0; min-height: 36px; font: 500 13px/1 var(--mono); color: var(--muted); cursor: pointer; }
  .segs button + button { border-left: 1px solid var(--line); }
  .segs button.on { background: var(--accent); color: var(--on-accent); }
  .check { grid-template-columns: auto 1fr; font-size: 14px; color: var(--ink); cursor: pointer; }
  .check em { font-style: normal; color: var(--muted); }
  .check input { width: 18px; height: 18px; accent-color: var(--accent); margin: 0; }
</style>
