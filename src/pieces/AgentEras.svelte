<script>
  // Three generations of agents, and how each one decides what to do next. Simplified drawings.
  //   ::: agent-eras
  //   :::
  // Plays through once when the reader arrives. Tapping a year stops it and shows that one.
  import { untrack } from 'svelte';
  import { onSlide } from '../lib/slide.js';
  const ERAS = [
    { year: '1948', name: 'Light-seeking robots', how: 'By reflex', what: 'See a light, steer toward it. No computer, no plan.' },
    { year: '1966', name: 'Shakey the robot', how: 'By planning', what: 'Work out the steps with logic written by people, then do them.' },
    { year: 'Today', name: 'AI agents', how: 'By language model', what: 'Read the goal and the results so far. Propose the next step.' },
  ];
  const HOLD = 5200;
  let box, timer;
  let n = $state(0), auto = $state(false);
  const era = $derived(ERAS[n]);
  function step() { n++; if (n < ERAS.length - 1) timer = setTimeout(step, HOLD); else auto = false; }
  function play() {
    clearTimeout(timer); n = 0;
    auto = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (auto) timer = setTimeout(step, HOLD);
  }
  function show(i) { clearTimeout(timer); auto = false; n = i; }
  $effect(() => {
    const off = onSlide(box, { enter: () => untrack(play), leave() { clearTimeout(timer); auto = false; } });
    return () => { off(); clearTimeout(timer); };
  });
</script>

<div class="ae" bind:this={box}>
  <div class="years" role="group" aria-label="Three generations">
    {#each ERAS as e, i}<button aria-pressed={i === n} class:seen={i < n} onclick={() => show(i)}><i></i>{e.year}</button>{/each}
  </div>
  {#key n}
    <svg viewBox="0 0 360 130" aria-hidden="true">
      <path class="floor" d="M10 116H350" />
      {#if n === 0}
        <circle class="glow" cx="300" cy="44" r="30" /><path class="warm" d="M288 42a12 12 0 1 1 24 0c0 6-5 8-6 14h-12c-1-6-6-8-6-14z" /><path class="line" d="M300 60v56" />
        <g class="walk"><path class="fill" d="M30 100q4-38 42-38t42 38z" /><path class="line" d="M106 80l16-12" /><circle class="eye" cx="124" cy="66" r="6" /><circle class="ink" cx="50" cy="106" r="10" /><circle class="ink" cx="96" cy="106" r="10" /></g>
      {:else if n === 1}
        <path class="fill soft" d="M258 116V76h72v40z" /><path class="warm" d="M200 116h58V76z" /><rect class="fill" x="292" y="50" width="26" height="26" rx="3" />
        <path class="plan" pathLength="100" d="M92 92H200L258 58H284" />{#each [[150, 80, 1], [222, 62, 2], [274, 44, 3]] as [x, y, t]}<text class="n" style:--d={`${.5 + t * .5}s`} {x} {y}>{t}</text>{/each}
        <g><path class="line" d="M54 54V36l-8-8" /><rect class="box" x="40" y="54" width="30" height="16" rx="3" /><circle class="eye" cx="64" cy="62" r="4" /><rect class="box" x="32" y="70" width="46" height="32" rx="4" /><circle class="ink" cx="43" cy="107" r="9" /><circle class="ink" cx="67" cy="107" r="9" /></g>
      {:else}
        <circle class="warm" cx="180" cy="62" r="27" /><text class="m" x="180" y="67">model</text>
        {#each [['goal', 60, 30], ['results', 60, 94], ['search', 300, 24], ['files', 300, 62], ['email', 300, 100]] as [t, x, y], i}<path class="wire" d={`M${x < 180 ? 156 : 204} 62L${x < 180 ? x + 32 : x - 32} ${y}`} /><rect class="box pop" style:--d={`${i * .25}s`} x={x - 34} y={y - 14} width="68" height="28" rx="8" /><text x={x} y={y + 5}>{t}</text>{/each}
      {/if}
    </svg>
  {/key}
  <div class="say" aria-live={auto ? 'off' : 'polite'}>
    <p class="name">{era.name}</p>
    <p class="how"><span>How it decides</span> <b>{era.how}</b></p>
    <p>{era.what}</p>
  </div>
</div>

<style>
  .ae { max-width: 580px; }
  .years { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; }
  .years button { min-height: 44px; padding: 0; background: none; border: 0; border-radius: 0; box-shadow: none; color: var(--muted); font: 500 clamp(14px, 1.2vw, 17px)/1 var(--body); font-variant-numeric: tabular-nums; cursor: pointer; }
  .years i { display: block; height: 4px; margin-bottom: 9px; border-radius: 2px; background: var(--line); }
  .years .seen i { background: var(--accent-2); }
  .years [aria-pressed=true] { color: var(--accent); font-weight: 600; } .years [aria-pressed=true] i { background: var(--accent); }
  svg { display: block; width: 100%; height: auto; margin: 12px 0; }
  .floor, .line, .wire { fill: none; stroke: var(--accent-2); stroke-width: 2; } .line { stroke: var(--ink); stroke-linecap: round; }
  .fill { fill: var(--accent); } .soft { opacity: .5; } .warm { fill: var(--left); } .ink { fill: var(--ink); } .eye { fill: var(--left); }
  .box { fill: var(--sheet); stroke: var(--ink); stroke-width: 1.6; }
  text { font: 500 14px/1 var(--body); fill: var(--ink); text-anchor: middle; } .m { fill: var(--sheet); font-weight: 600; } .n { font-weight: 600; fill: var(--accent); }
  .glow { fill: var(--left); opacity: .18; }
  .plan { fill: none; stroke: var(--accent); stroke-width: 2.5; stroke-dasharray: 2.5 2; }
  .walk { transform: translateX(130px); }
  @media (prefers-reduced-motion: no-preference) {
    svg { animation: show .4s ease both; }
    .walk { animation: walk 3s ease-in-out both; }
    .n { animation: show .4s ease var(--d) both; } .glow { transform-box: fill-box; transform-origin: center; animation: glow 1.6s ease-in-out infinite alternate; }
    .pop { animation: show .4s ease var(--d) both; }
  }
  @keyframes show { from { opacity: 0; } }
  @keyframes walk { from { transform: none; } }
  @keyframes glow { to { transform: scale(1.35); } }
  p { margin: 0; font-size: clamp(16px, 1.45vw, 20px); line-height: 1.4; color: var(--ink-2); }
  .say { min-height: 7.6em; }
  .name { font-weight: 600; color: var(--ink); }
  .how { margin: 6px 0; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; } .how span { font-size: .88em; }
  .how b { padding: 3px 10px; border-radius: 8px; background: color-mix(in srgb, var(--accent) 14%, transparent); color: var(--accent); font-weight: 600; }
</style>
