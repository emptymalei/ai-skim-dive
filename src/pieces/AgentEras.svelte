<script>
  // Six generations of agents, and how each one decides what to do next. Simplified drawings.
  //   ::: agent-eras
  //   :::
  // Plays through once when the reader arrives. Tapping a year stops it and shows that one.
  import { untrack } from 'svelte';
  import { onSlide } from '../lib/slide.js';
  const ERAS = [
    { year: '1948', name: 'Light-seeking robots', how: 'By reflex', what: 'See a light, steer toward it. No computer inside.' },
    { year: '1957', name: 'General Problem Solver', how: 'By reasoning', what: 'Compare with the goal, then close the gap. Puzzles only.' },
    { year: '1966', name: 'Shakey the robot', how: 'By planning', what: 'Work out all the steps with logic, then do them.' },
    { year: '1986', name: 'Robots without a plan', how: 'By layered reflexes', what: 'Skip the slow planning. React to the sensors at once.' },
    { year: '2015', name: 'Game players', how: 'By trial and error', what: 'Play again and again. Keep what raises the score.' },
    { year: 'Today', name: 'AI agents', how: 'By language model', what: 'Read the goal and the results so far. Propose the next step.' },
  ];
  const HOLD = 4600;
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
  <div class="years" role="group" aria-label="Six generations">
    {#each ERAS as e, i}<button aria-pressed={i === n} class:seen={i < n} onclick={() => show(i)}><i></i>{e.year}</button>{/each}
  </div>
  {#key n}
    <svg viewBox="0 0 360 130" aria-hidden="true">
      <path class="floor" d="M10 116H350" />
      {#if n === 0}
        <circle class="glow" cx="300" cy="44" r="30" /><path class="warm" d="M288 42a12 12 0 1 1 24 0c0 6-5 8-6 14h-12c-1-6-6-8-6-14z" /><path class="line" d="M300 60v56" />
        <g class="walk"><path class="fill" d="M30 100q4-38 42-38t42 38z" /><path class="line" d="M106 80l16-12" /><circle class="eye" cx="124" cy="66" r="6" /><circle class="ink" cx="50" cy="106" r="10" /><circle class="ink" cx="96" cy="106" r="10" /></g>
      {:else if n === 1}
        {#each [70, 180, 290] as x}<path class="line" d={`M${x} 36V112`} />{/each}
        <rect class="fill" x="30" y="98" width="80" height="16" rx="5" /><rect class="fill soft" x="42" y="80" width="56" height="16" rx="5" />
        <rect class="warm disc" x="54" y="62" width="32" height="16" rx="5" />
        <text x="290" y="26">goal</text><rect class="ghost" x="250" y="98" width="80" height="16" rx="5" /><rect class="ghost" x="262" y="80" width="56" height="16" rx="5" /><rect class="ghost" x="274" y="62" width="32" height="16" rx="5" />
      {:else if n === 2}
        <path class="fill soft" d="M258 116V76h72v40z" /><path class="warm" d="M200 116h58V76z" /><rect class="fill" x="292" y="50" width="26" height="26" rx="3" />
        <path class="plan" pathLength="100" d="M92 92H200L258 58H284" />{#each [[150, 80, 1], [222, 62, 2], [274, 44, 3]] as [x, y, t]}<text class="n" style:--d={`${.5 + t * .5}s`} {x} {y}>{t}</text>{/each}
        <g><path class="line" d="M54 54V36l-8-8" /><rect class="box" x="40" y="54" width="30" height="16" rx="3" /><circle class="eye" cx="64" cy="62" r="4" /><rect class="box" x="32" y="70" width="46" height="32" rx="4" /><circle class="ink" cx="43" cy="107" r="9" /><circle class="ink" cx="67" cy="107" r="9" /></g>
      {:else if n === 3}
        <rect class="fill soft" x="306" y="56" width="24" height="60" rx="3" /><rect class="fill soft" x="20" y="76" width="22" height="40" rx="3" />
        <g class="bounce"><path class="fill" d="M60 104q0-30 38-30t38 30z" /><rect class="ink" x="58" y="102" width="80" height="8" rx="4" /><circle class="eye" cx="98" cy="84" r="5" /><path class="ray" d="M146 84q8 10 0 20M156 78q12 16 0 32" /></g>
      {:else if n === 4}
        <rect class="box" x="100" y="6" width="160" height="108" rx="8" />
        {#each [0, 1, 2, 3, 4, 5] as c}{#each [0, 1] as k}<rect class={k ? 'fill soft' : 'fill'} class:hit={c === 3 && k === 1} x={108 + c * 24.5} y={16 + k * 13} width="21" height="9" rx="2" />{/each}{/each}
        <rect class="warm paddle" x="150" y="100" width="36" height="6" rx="3" /><circle class="eye ball" cx="168" cy="94" r="5" /><text class="score" x="296" y="54">score</text><text class="up" x="296" y="80">+1</text>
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
  .years { display: grid; grid-template-columns: repeat(6, 1fr); gap: 4px; }
  .years button { min-height: 44px; padding: 0; background: none; border: 0; border-radius: 0; box-shadow: none; color: var(--muted); font: 500 clamp(14px, 1.2vw, 17px)/1 var(--body); font-variant-numeric: tabular-nums; cursor: pointer; }
  .years i { display: block; height: 4px; margin-bottom: 9px; border-radius: 2px; background: var(--line); }
  .years .seen i { background: var(--accent-2); }
  .years [aria-pressed=true] { color: var(--accent); font-weight: 600; } .years [aria-pressed=true] i { background: var(--accent); }
  svg { display: block; width: 100%; height: auto; margin: 12px 0; }
  .floor, .line, .wire { fill: none; stroke: var(--accent-2); stroke-width: 2; } .line { stroke: var(--ink); stroke-linecap: round; }
  .fill { fill: var(--accent); } .soft { opacity: .5; } .warm { fill: var(--left); } .ink { fill: var(--ink); } .eye { fill: var(--left); }
  .box { fill: var(--sheet); stroke: var(--ink); stroke-width: 1.6; } .ghost { fill: none; stroke: var(--accent-2); stroke-width: 1.6; stroke-dasharray: 4 4; }
  text { font: 500 14px/1 var(--body); fill: var(--ink); text-anchor: middle; } .m { fill: var(--sheet); font-weight: 600; } .n { font-weight: 600; fill: var(--accent); }
  .up { font-size: 20px; font-weight: 600; fill: var(--ok); }
  .glow { fill: var(--left); opacity: .18; }
  .plan { fill: none; stroke: var(--accent); stroke-width: 2.5; stroke-dasharray: 2.5 2; }
  .ray { fill: none; stroke: var(--left); stroke-width: 2; stroke-linecap: round; }
  .walk { transform: translateX(130px); } .bounce { transform: translateX(70px); }
  @media (prefers-reduced-motion: no-preference) {
    svg { animation: show .4s ease both; }
    .walk { animation: walk 3s ease-in-out both; } .glow { transform-box: fill-box; transform-origin: center; animation: glow 1.6s ease-in-out infinite alternate; }
    .disc { animation: disc 1.8s ease-in-out .7s both; } .n { animation: show .4s ease var(--d) both; }
    .bounce { animation: bounce 2.6s ease-in-out infinite alternate; }
    .ball { animation: ball 1.5s linear infinite; } .paddle { animation: paddle 3s ease-in-out infinite alternate; } .up { animation: up 1.5s ease infinite; } .hit { animation: hit 1.5s ease infinite; }
    .pop { animation: show .4s ease var(--d) both; }
  }
  @keyframes show { from { opacity: 0; } }
  @keyframes walk { from { transform: none; } }
  @keyframes glow { to { transform: scale(1.35); } }
  @keyframes disc { 35% { transform: translate(0, -46px); } 70% { transform: translate(110px, -46px); } to { transform: translate(110px, 36px); } }
  @keyframes bounce { from { transform: none; } to { transform: translateX(140px); } }
  @keyframes ball { 50% { transform: translate(24px, -52px); } }
  @keyframes paddle { from { transform: translateX(-6px); } to { transform: translateX(8px); } }
  @keyframes up { 0%, 45% { opacity: 0; transform: translateY(6px); } 55%, 90% { opacity: 1; } to { opacity: 0; } }
  @keyframes hit { 50% { opacity: .5; } 60%, 95% { opacity: .1; } }
  p { margin: 0; font-size: clamp(16px, 1.45vw, 20px); line-height: 1.4; color: var(--ink-2); }
  .say { min-height: 7.6em; }
  .name { font-weight: 600; color: var(--ink); }
  .how { margin: 6px 0; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; } .how span { font-size: .88em; }
  .how b { padding: 3px 10px; border-radius: 8px; background: color-mix(in srgb, var(--accent) 14%, transparent); color: var(--accent); font-weight: 600; }
</style>
