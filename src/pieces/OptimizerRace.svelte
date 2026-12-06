<script>
  // An animation: optimizers walking down a loss surface, step by step. It plays when the reader arrives on the slide,
  // and the reader can pause it and scrub through the steps. In a slide file:
  //   ::: optimizer-race                          gradient descent and Adam in a valley 100 times steeper across than along
  //   ::: optimizer-race show=gd                  only gradient descent
  //   ::: optimizer-race narrow=1000 seconds=8    a narrower valley, played more slowly
  //   ::: optimizer-race surface=banana steps=800 Rosenbrock's curved valley
  // Settings: show ("gd adam"), surface (valley | banana), narrow (valley only), steps, seconds,
  //           lr (Adam's α), b1, b2, gd (gradient descent's learning rate). Leave them out for the defaults.
  import LossMap from '../components/LossMap.svelte';
  import { surface as makeSurface, gd as GD, adam as ADAM, run } from '../lib/optim.js';
  import { onSlide } from '../lib/slide.js';

  let { show = 'gd adam', surface = 'valley', narrow = 100, steps = null, seconds = 5, lr = null, b1 = 0.9, b2 = 0.999, gd = null } = $props();

  const S = makeSurface(surface, narrow);
  const kinds = String(show).split(/[\s,]+/).filter(k => k === 'gd' || k === 'adam');
  const total = +steps || 300;
  const runs = kinds.map(kind => {
    const r = kind === 'adam'
      ? run(S, ADAM({ lr: +(lr ?? S.adam), b1: +b1, b2: +b2 }), S.start, total)
      : run(S, GD({ lr: +(gd ?? S.gd) }), S.start, total);
    const label = kind === 'adam' ? 'Adam' : 'Gradient descent';
    const setting = kind === 'adam' ? `α ${+(lr ?? S.adam)} · β₁ ${+b1} · β₂ ${+b2}` : `η ${+(+(gd ?? S.gd)).toFixed(3)}`;
    return { ...r, kind, label, setting };
  });
  // without steps=, play until the slower run has arrived, plus a short pause
  const last = +steps || Math.min(total, Math.max(...runs.map(r => r.arrived ?? r.path.length - 1)) + 8);

  let box;
  let upto = $state(0);
  let playing = $state(false);
  let raf, t0;
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function frame(t) {
    if (!playing) return;
    if (t0 === undefined) t0 = t - upto / last * seconds * 1000;
    upto = Math.min(last, Math.floor((t - t0) / (seconds * 1000) * last));
    if (upto >= last) { playing = false; return; }
    raf = requestAnimationFrame(frame);
  }
  function play() { if (upto >= last) upto = 0; t0 = undefined; playing = true; raf = requestAnimationFrame(frame); }
  function pause() { playing = false; cancelAnimationFrame(raf); }
  function scrub(e) { pause(); upto = +e.currentTarget.value; }

  let played = false;
  $effect(() => onSlide(box, {
    enter() { if (!played) { played = true; if (reduce) upto = last; else play(); } },
    leave() { pause(); },
  }));
</script>

<div class="race" bind:this={box}>
  <LossMap surface={S} {runs} {upto} label="Paths of {runs.map(r => r.label).join(' and ')} on the loss surface" />

  <div class="bar">
    <button class="icon" onclick={() => playing ? pause() : play()} aria-label={playing ? 'Pause' : upto >= last ? 'Replay' : 'Play'}>
      {#if playing}
        <svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" /><rect x="14" y="5" width="4" height="14" /></svg>
      {:else if upto >= last}
        <svg viewBox="0 0 24 24" class="line"><path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5" /></svg>
      {:else}
        <svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z" /></svg>
      {/if}
    </button>
    <input type="range" min="0" max={last} step="1" value={upto} oninput={scrub} aria-label="Step" />
    <span class="step">Step <b>{upto}</b></span>
  </div>

  <ul class="legend">
    {#each runs as r}
      <li class={r.kind}>
        <i></i><span class="name">{r.label}</span><span class="set">{r.setting}</span>
        <span class="state">
          {#if r.arrived !== null && upto >= r.arrived}{r.arrived} step{r.arrived === 1 ? "" : "s"}
          {:else if r.blewUp && upto >= r.path.length - 1}blew up
          {:else}loss {r.loss[Math.min(upto, r.loss.length - 1)].toPrecision(2)}{/if}
        </span>
      </li>
    {/each}
  </ul>
</div>

<style>
  .race { width: 100%; }
  .bar { display: flex; align-items: center; gap: 10px; margin: 10px 0 4px; }
  .icon { flex: none; width: 44px; height: 44px; border: 0; border-radius: 50%; background: var(--accent); color: var(--on-accent); display: grid; place-items: center; cursor: pointer; padding: 0; }
  .icon svg { width: 20px; height: 20px; fill: currentColor; }
  .icon svg.line { fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
  input[type=range] { flex: 1; min-width: 0; accent-color: var(--accent); height: 44px; margin: 0; }
  .step { flex: none; font: 500 13px/1 var(--mono); color: var(--muted); min-width: 6.5em; text-align: right; font-variant-numeric: tabular-nums; }
  .step b { color: var(--ink); font-weight: 500; }
  .legend { list-style: none; margin: 4px 0 0; padding: 0; border-top: 1px solid var(--line); }
  .legend li { display: grid; grid-template-columns: 14px auto 1fr auto; align-items: baseline; gap: 2px 10px; padding: 7px 0; border-bottom: 1px solid var(--line); font-size: 14px; }
  .legend i { width: 14px; height: 2px; background: currentColor; align-self: center; }
  .legend .adam { color: var(--accent); }
  .legend .gd { color: var(--grey); }
  .name { color: var(--ink); font-weight: 560; }
  .set { color: var(--muted); font: 12px/1.3 var(--mono); }
  .state { color: var(--ink); font: 500 12px/1.3 var(--mono); text-align: right; font-variant-numeric: tabular-nums; }
  @media (max-width: 420px) {
    .legend li { grid-template-columns: 14px 1fr auto; }
    .set { grid-column: 2 / 4; grid-row: 2; }
  }
</style>
