<script>
  // Shakey gets a goal and works out the steps: fetch the ramp, drive up, push the block off. A simplified drawing.
  //   ::: shakey
  //   :::
  // Plays once when the reader arrives. The button plays it again.
  import { untrack } from 'svelte';
  import { onSlide } from '../lib/slide.js';
  const STEPS = ['See the block on the platform', 'Fetch the ramp', 'Push it against the platform', 'Drive up', 'Push the block off'];
  const HOLD = 1900;
  let box, timer;
  let n = $state(4);
  function play() {
    clearInterval(timer);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { n = 4; return; }
    n = 0;
    timer = setInterval(() => { if (n < 4) n++; else clearInterval(timer); }, HOLD);
  }
  $effect(() => {
    const off = onSlide(box, { enter: () => untrack(play), leave() { clearInterval(timer); } });
    return () => { off(); clearInterval(timer); };
  });
  // where the robot and the ramp stand at each step
  const robot = ['20px, 0px', '34px, 0px', '96px, 0px', '204px, -50px', '232px, -50px'];
  const ramp = [0, 0, 62, 62, 62];
</script>

<div class="sh" bind:this={box}>
  <p class="cmd"><span aria-hidden="true">&gt;</span> push the block off the platform</p>
  <svg viewBox="0 0 400 190" role="img" aria-label="A robot on wheels pushes a ramp against a platform, drives up, and pushes a block off the other side.">
    <path class="floor" d="M0 170H400" />
    <rect class="plat" x="220" y="120" width="120" height="50" />
    <path class="ramp" style:transform={`translateX(${ramp[n]}px)`} d="M88 170H158V120Z" />
    <rect class="block" class:off={n === 4} x="296" y="90" width="30" height="30" rx="3" />
    <g class="bot" style:transform={`translate(${robot[n]})`}>
      <path class="line" d="M28 106V86M28 86l-9-10" /><circle class="tip" cx="18" cy="75" r="3" />
      <rect class="head" x="16" y="104" width="30" height="16" rx="3" /><circle class="eye" cx="41" cy="112" r="4" />
      <rect class="body" x="8" y="120" width="44" height="34" rx="4" /><path class="slots" d="M14 129h32M14 137h32M14 145h32" />
      <circle class="wheel" cx="18" cy="161" r="9" /><circle class="wheel" cx="42" cy="161" r="9" />
    </g>
  </svg>
  <div class="row">
    <ol>{#each STEPS as s, i}<li class:on={i === n} class:seen={i < n}>{s}</li>{/each}</ol>
    <button class="again" onclick={play} aria-label="Play again"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5v5h5M5.5 10a7.5 7.5 0 1 1-.6 5" /></svg></button>
  </div>
</div>

<style>
  .sh { max-width: 560px; }
  .cmd { margin: 0 0 10px; padding: 10px 14px; border-radius: 10px; background: var(--code); color: var(--ink); font: 500 clamp(14px, 1.3vw, 17px)/1.4 var(--mono); }
  .cmd span { color: var(--accent); }
  svg { display: block; width: 100%; height: auto; }
  .floor { stroke: var(--accent-2); stroke-width: 2; }
  .plat { fill: var(--accent-2); opacity: .55; }
  .ramp { fill: var(--left); transition: transform 1.3s ease-in-out .2s; }
  .block { fill: var(--accent); transition: transform 1.2s cubic-bezier(.5, 0, .8, .6) .4s; transform-box: fill-box; transform-origin: center; }
  .block.off { transform: translate(58px, 50px) rotate(90deg); }
  .bot { transition: transform 1.3s ease-in-out .2s; }
  .head, .body { fill: var(--sheet); stroke: var(--ink); stroke-width: 2; } .slots, .line { fill: none; stroke: var(--ink); stroke-width: 2; }
  .slots { opacity: .35; } .eye, .tip { fill: var(--accent); } .wheel { fill: var(--ink); }
  .row { display: flex; align-items: flex-start; gap: 12px; margin-top: 12px; }
  ol { flex: 1; list-style: none; margin: 0; padding: 0; font-size: clamp(15px, 1.35vw, 18px); line-height: 1.35; }
  li { margin: 0 !important; padding: 3px 0 3px 14px; border-left: 3px solid var(--line); color: var(--muted); transition: color .3s, border-color .3s; }
  li.seen { border-color: var(--accent); } li.on { border-color: var(--accent); color: var(--face-ink); font-weight: 600; }
  .again { flex: none; width: 44px; height: 44px; padding: 0; display: grid; place-items: center; color: var(--accent); background: var(--sheet); border: 2px solid var(--accent); border-radius: 12px; }
  .again svg { width: 20px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
  @media (max-width: 760px) { .cmd { padding: 7px 10px; font-size: 13px; margin-bottom: 4px; } .row { margin-top: 8px; } li { padding-block: 1px; } }
  @media (max-width: 900px) { svg { max-width: 440px; } }
  @media (prefers-reduced-motion: reduce) { .sh * { transition: none !important; } }
</style>
