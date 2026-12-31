<script>
  // The opening picture: a foundation model as an engine, and an agent as the self-driving car around it. It follows the list on the slide:
  //   ::: model-and-agent
  //   :::
  // Shows the engine first, then the car, and stays there. Tapping a bar, or a line of the list, shows that picture.
  import { untrack } from 'svelte';
  import { onSlide } from '../lib/slide.js';

  const NAMES = ['Foundation model', 'Agent'];
  const ALT = [
    'An engine, labeled model. Lines lead from it to a car, a boat and a power generator: one engine, many machines.',
    'A self-driving car on a road toward a flag. Its engine is labeled model, its wheels tools, its sensor results, and the flag goal.',
  ];
  const HOLD = 6500;
  let box, timer;
  let n = $state(0), run = $state(0), auto = $state(false);
  const items = () => [...(box?.closest('.col')?.querySelectorAll('.say-it li') ?? [])].slice(0, 2);

  function play() {
    clearTimeout(timer); n = 0; run++;
    auto = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (auto) timer = setTimeout(() => { n = 1; run++; auto = false; }, HOLD);
  }
  function show(i) { clearTimeout(timer); auto = false; n = i; run++; }

  $effect(() => { const on = n; items().forEach((li, i) => li.classList.toggle('on', i === on)); });
  $effect(() => {
    const taps = items().map((li, i) => { const f = e => { if (!e.target.closest('a')) show(i); }; li.addEventListener('click', f); return () => li.removeEventListener('click', f); });
    const off = onSlide(box, { enter: () => untrack(play), leave() { clearTimeout(timer); auto = false; } });
    return () => { taps.forEach(f => f()); off(); clearTimeout(timer); };
  });
</script>

{#snippet engine(x, y, k)}
  <g transform={`translate(${x} ${y}) scale(${k})`}><path class="engine" d="M8 8h6V3h18v5h6v7h5v-3h4v16h-4v-3h-5v6H18l-5-6H8v-6H4v4H0V9h4v4h4z" /><path class="fins" d="M17 14v9M23 14v9M29 14v9" /></g>
{/snippet}

<div class="ma" bind:this={box}>
  <svg viewBox="0 0 360 226" role="img" aria-label={ALT[n]}>
    {#key run}
      {#if n === 0}
        <g class="in" style:--d=".1s">{@render engine(30, 66, 2.1)}<text class="b" x="80" y="164">model</text><text x="80" y="182">engine</text></g>
        {#each [36, 104, 172] as y, i}<path class="wire in" style:--d={`${.8 + i * .5}s`} d={`M138 104C190 104 180 ${y} 226 ${y}`} />{/each}
        <g class="in" style:--d="1s"><path class="shape" d="M240 40v-9q0-4 5-5l9-2 8-11h22l10 12 10 2q4 1 4 5v8z" /><circle class="hub" cx="256" cy="41" r="7" /><circle class="hub" cx="292" cy="41" r="7" /><text class="l" x="318" y="37">car</text></g>
        <g class="in" style:--d="1.5s"><path class="shape" d="M238 104h72l-11 18h-50zM262 101V88h22l6 13z" /><path class="wave" d="M234 127q7-6 14 0t14 0 14 0 14 0 14 0 14 0" /><text class="l" x="318" y="113">boat</text></g>
        <g class="in" style:--d="2s"><rect class="shape" x="242" y="156" width="64" height="36" rx="5" /><path class="bolt" d="M277 160l-11 16h8l-3 12 12-16h-8z" /><text class="l" x="312" y="179">power</text></g>
      {:else}
        <path class="road" d="M8 186H352" /><path class="dash" d="M8 198H352" />
        <g class="in" style:--d=".9s"><path class="pole" d="M326 186V112" /><path class="flag" d="M326 112l-26 11 26 11z" /><text class="b" x="322" y="82">goal</text><text x="314" y="100">destination</text></g>
        <g class="car">
          <path class="body" d="M58 170v-34q0-9 9-11l27-6 25-30q5-6 13-6h42q8 0 13 6l22 28 38 7q11 2 11 13v33z" />
          <path class="glass" d="M106 118l20-24q3-3 7-3h13v27zM154 91h18q5 0 8 4l18 23h-44z" />
          <path class="shape" d="M136 83v-7q0-6 7-6h14q7 0 7 6v7z" />
          {@render engine(204, 126, .92)}
          <circle class="tyre" cx="95" cy="170" r="16" /><circle class="hub" cx="95" cy="170" r="7" /><circle class="tyre" cx="214" cy="170" r="16" /><circle class="hub" cx="214" cy="170" r="7" />
        </g>
        {#each [0, 1, 2] as i}<path class="scan" style:--d={`${1.6 + i * .25}s`} d={`M${172 + i * 9} ${66 - i * 4}q${7 + i * 2} ${10 + i * 3} 0 ${20 + i * 6}`} />{/each}
        <g class="in" style:--d=".4s"><text class="b" x="240" y="82">model</text><text x="240" y="100">engine</text><path class="wire" d="M240 105v16" /></g>
        <g class="in" style:--d="1.4s"><text class="b" x="80" y="42">results</text><text x="80" y="60">sensors</text><path class="wire" d="M108 54L138 71" /></g>
        <g class="in" style:--d="1.9s"><text class="b r" x="150" y="218">tools</text><text class="l" x="156" y="218">wheels and steering</text></g>
      {/if}
    {/key}
  </svg>
  <div class="steps" role="group" aria-label="The two ideas">
    {#each NAMES as name, i}<button aria-label={name} aria-current={i === n ? 'step' : undefined} class:done={i < n} class:auto onclick={() => show(i)}><i>{#if i === n}{#key run}<b style:animation-duration={`${HOLD}ms`}></b>{/key}{/if}</i></button>{/each}
    <button class="again" aria-label="Play from the start" onclick={play}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5v5h5M5.5 10a7.5 7.5 0 1 1-.6 5" /></svg></button>
  </div>
</div>

<style>
  .ma { --warm: #ffd193; --on: #2f4378; width: 100%; max-width: 600px; }
  svg { display: block; width: 100%; height: auto; }
  text { font: 500 14px/1 var(--body); fill: #fff; text-anchor: middle; }
  .b { font-size: 16px; font-weight: 600; fill: var(--warm); } .l { text-anchor: start; } .r { text-anchor: end; }
  .engine { fill: var(--warm); } .fins { stroke: var(--on); stroke-width: 2; stroke-linecap: round; }
  .shape { fill: #fff; } .hub { fill: var(--on); stroke: #fff; stroke-width: 2.5; } .tyre { fill: var(--on); stroke: #fff; stroke-width: 2; } .bolt { fill: var(--on); }
  .body { fill: rgba(255, 255, 255, .2); stroke: #fff; stroke-width: 2.2; stroke-linejoin: round; } .glass { fill: rgba(255, 255, 255, .32); }
  .wire { fill: none; stroke: rgba(255, 255, 255, .6); stroke-width: 1.6; } .wave, .pole { fill: none; stroke: #fff; stroke-width: 2.2; stroke-linecap: round; } .flag { fill: var(--warm); }
  .road { stroke: #fff; stroke-width: 2; } .dash { stroke: rgba(255, 255, 255, .5); stroke-width: 2; stroke-dasharray: 16 14; animation: road 1.1s linear 5 both; }
  .scan { fill: none; stroke: var(--warm); stroke-width: 2; stroke-linecap: round; animation: fade .6s ease var(--d) both; }
  .car { animation: arrive 1.2s cubic-bezier(.2, .7, .2, 1) both; }
  .in { animation: fade .5s ease var(--d) both; }
  @keyframes fade { from { opacity: 0; } }
  @keyframes arrive { from { opacity: 0; transform: translateX(-60px); } }
  @keyframes road { to { stroke-dashoffset: 30; } }
  .steps { display: flex; align-items: center; gap: 6px; margin-top: 4px; }
  .steps button { flex: 1; height: 44px; padding: 0; background: none; border: 0; cursor: pointer; color: #fff; }
  .steps i { display: block; height: 4px; border-radius: 2px; background: rgba(255, 255, 255, .3); overflow: hidden; }
  .steps .done i { background: rgba(255, 255, 255, .7); }
  .steps b { display: block; height: 100%; background: #fff; }
  .steps .auto b { transform-origin: left; animation: fill linear both; }
  .steps .again { flex: 0 0 44px; display: grid; place-items: center; }
  .again svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
  .steps button:focus-visible { outline-color: #fff; }
  @keyframes fill { from { transform: scaleX(0); } }
  @media (prefers-reduced-motion: reduce) { .ma *, .steps .auto b { animation: none; } }

  :global(.face:has(.ma) .say-it li) { grid-template-columns: 1fr; gap: 0; font-size: clamp(16px, 1.35vw, 20px); cursor: pointer; opacity: .62; transition: opacity .3s; }
  :global(.face:has(.ma) .say-it li.on) { opacity: 1; }
  :global(.face.two:has(.ma) :is(h1, h2)) { font-size: clamp(38px, 4.4vw, 76px); }
  /* small screens: headline, picture, then only the line that belongs to the picture. The bars switch between them */
  @media (max-width: 900px) {
    .ma { max-width: 500px; }
    :global(.face:has(.ma)) { gap: 0; }
    :global(.face:has(.ma) .say-it) { display: contents; }
    :global(.face:has(.ma) .show-it) { order: 1; margin-top: 16px; }
    :global(.face:has(.ma) .say-it ul) { order: 2; margin-top: 0; width: 100%; min-height: 96px; border-top: 0; }
    :global(.face:has(.ma) .say-it li) { border-bottom: 0; padding: 4px 0; font-size: 16px; }
    :global(.face:has(.ma) .say-it li a) { font-size: 18px; }
    :global(.face:has(.ma) .say-it ul:has(.on) li:not(.on)) { display: none; }
  }
</style>
