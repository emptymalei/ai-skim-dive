<script>
  import { untrack } from 'svelte';
  // One picture for each of the four ideas, zooming out from one photo to a big network. It follows the list on the slide:
  //   ::: four-ideas
  //   :::
  // Plays once when the reader arrives, then rests on the last idea. Tapping a number, or a line of the list, shows that idea.
  // The slide's list keeps the words and the links; the first four lines belong to the four pictures.
  import { onSlide } from '../lib/slide.js';

  const NAMES = ['Learning from data', 'Artificial neuron', 'Neural network', 'Scale'];
  const ALT = [
    'Photos labeled dog or cat go into a machine. Then it names a new photo by itself: dog.',
    'Three inputs, floppy ears, long nose and pointy ears, reach one neuron. Thicker lines count more. The neuron gives 0.9, so: dog.',
    'A photo goes through three layers of neurons. Out come two numbers: dog 0.9, cat 0.1.',
    'A stream of photos goes through a much bigger network, with many layers in several blocks.',
  ];
  const HOLD = 5200;
  let box;
  let n = $state(0), run = $state(0), auto = $state(false), timer;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = () => [...(box?.closest('.col')?.querySelectorAll('.say-it li') ?? [])].slice(0, 4);

  function play() {
    clearTimeout(timer); n = 0; run++;
    auto = !still();
    if (auto) timer = setTimeout(step, HOLD);
  }
  function step() {
    n++; run++;
    if (n < 3) timer = setTimeout(step, HOLD); else auto = false;
  }
  function show(i) { clearTimeout(timer); auto = false; n = i; run++; }

  $effect(() => { const on = n; items().forEach((li, i) => li.classList.toggle('on', i === on)); });
  $effect(() => {
    const taps = items().map((li, i) => { const f = e => { if (!e.target.closest('a')) show(i); }; li.addEventListener('click', f); return () => li.removeEventListener('click', f); });
    const off = onSlide(box, { enter: () => untrack(play), leave() { clearTimeout(timer); auto = false; } });
    return () => { taps.forEach(f => f()); off(); clearTimeout(timer); };
  });

  // scene 1: labeled photos, in the order they arrive
  const photos = [['dog', 0, 0], ['cat', 1, 0], ['cat', 0, 1], ['dog', 1, 1]].map(([k, x, y], i) => ({ k, x: 12 + x * 66, y: 12 + y * 92, d: i * .35 }));
  // scene 2: what the neuron looks at, and how much each counts
  const inputs = [{ t: 'floppy ears', y: 45, w: 9 }, { t: 'long nose', y: 100, w: 5 }, { t: 'pointy ears', y: 155, w: 1.5 }];
  // scene 3: three layers
  const col = (x, k, gap) => Array.from({ length: k }, (_, i) => ({ x, y: 100 + (i - (k - 1) / 2) * gap }));
  const layers = [col(128, 4, 42), col(186, 5, 36), col(244, 4, 42)];
  // scene 4: blocks of layers
  const big = [[96, 4, 9], [172, 5, 11], [264, 4, 9]].map(([x, cols, rows]) => ({ x, w: cols * 14 + 10, rows, dots: Array.from({ length: cols }, (_, c) => Array.from({ length: rows }, (_, r) => ({ x: x + 12 + c * 14, y: 94 + (r - (rows - 1) / 2) * 14 }))).flat() }));
</script>

{#snippet head(kind)}
  {#if kind === 'dog'}
    <ellipse class="dog" cx="24" cy="25" rx="13" ry="14" />
    <path class="dog2" d="M13 13c-7 0-9 7-7 17 1 4 7 3 7-1zM35 13c7 0 9 7 7 17-1 4-7 3-7-1z" />
    <circle class="ink" cx="19" cy="22" r="1.9" /><circle class="ink" cx="29" cy="22" r="1.9" />
    <ellipse class="ink" cx="24" cy="29" rx="3.6" ry="2.6" /><path class="line" d="M24 31v3m-4 1q4 3 8 0" />
  {:else}
    <path class="cat" d="M10 8l9 5h10l9-5v18a14 13 0 0 1-28 0z" />
    <circle class="ink" cx="18.5" cy="23" r="1.9" /><circle class="ink" cx="29.5" cy="23" r="1.9" />
    <path class="ink" d="M22 27.5h4l-2 2.5z" /><path class="line" d="M24 30v2m-4 1q2 1 4-1 2 2 4 1M5 25l8 2M5 31l8-1M43 25l-8 2M43 31l-8-1" />
  {/if}
{/snippet}
{#snippet photo(kind, x, y, s = 1)}
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect class="paper" width="48" height="44" rx="6" />{@render head(kind)}</g>
{/snippet}

<div class="fi" bind:this={box}>
  <svg viewBox="0 0 360 200" role="img" aria-label={ALT[n]}>
    {#key run}
      {#if n === 0}
        <g class="scene">
          {#each photos as p}
            <g class="in" style:--d={`${p.d}s`}>
              {@render photo(p.k, p.x, p.y, 1.15)}
              <text class={`tag ${p.k}`} x={p.x + 27.5} y={p.y + 68}>{p.k}</text>
            </g>
          {/each}
          <g class="in" style:--d="1.5s"><path class="arrow" d="M150 100h26m-8-7 8 7-8 7" /></g>
          <g class="in" style:--d="1.8s"><rect class="machine" x="188" y="66" width="62" height="68" rx="14" /><text class="mid" x="219" y="105">learns</text></g>
          <g class="in" style:--d="2.4s"><path class="arrow" d="M262 100h20m-8-7 8 7-8 7" /></g>
          <g class="in" style:--d="2.7s">{@render photo('dog', 293, 62, 1.15)}<text class="small" x="320" y="50">new photo</text></g>
          <text class="tag dog pop" style:--d="3.5s" x="320" y="138">dog ✓</text>
        </g>
      {:else if n === 1}
        <g class="scene">
          {#each inputs as i, k}
            <path class="wire" d={`M112 ${i.y}L212 100`} stroke-width={i.w} />
            {#if k < 2}<path class="pulse" style:--d={`${.7 + k * .2}s`} pathLength="100" d={`M112 ${i.y}L212 100`} stroke-width={i.w} />{/if}
            <text class="input" class:faint={k === 2} x="102" y={i.y + 5}>{i.t}</text>
          {/each}
          <circle class="node" cx="238" cy="100" r="30" />
          <circle class="node lit" style:--d="1.6s" cx="238" cy="100" r="30" />
          <text class="num pop" style:--d="1.8s" x="238" y="107">0.9</text>
          <g class="in" style:--d="2.3s"><path class="arrow" d="M276 100h18m-8-7 8 7-8 7" /><text class="tag dog" x="325" y="106">dog</text></g>
          <text class="small in" style:--d=".3s" x="162" y="190">thicker line = counts more</text>
        </g>
      {:else if n === 2}
        <g class="scene">
          {@render photo('dog', 10, 74, 1.15)}
          {#each layers as l, k}
            {#each l as a}{#each (layers[k + 1] ?? [{ x: 294, y: 74 }, { x: 294, y: 126 }]) as b}<path class="thread" d={`M${a.x} ${a.y}L${b.x} ${b.y}`} />{/each}{/each}
          {/each}
          {#each layers[0] as b}<path class="thread" d={`M66 100L${b.x} ${b.y}`} />{/each}
          {#each layers as l, k}{#each l as a, i}<circle class="node" cx={a.x} cy={a.y} r="11" /><circle class="node wave" style:--d={`${.5 + k * .45}s`} class:strong={(i + k) % 2 === 0} cx={a.x} cy={a.y} r="11" />{/each}{/each}
          <text class="tag dog pop" style:--d="2s" x="325" y="72">dog</text><text class="num s pop" style:--d="2s" x="325" y="91">0.9</text>
          <text class="tag cat pop" style:--d="2.2s" x="325" y="122">cat</text><text class="num s pop" style:--d="2.2s" x="325" y="141">0.1</text>
        </g>
      {:else}
        <g class="scene">
          <g class="stream">{#each [0, 1, 2, 3, 4, 5, 6, 7] as i}{@render photo((i * 3) % 4 < 2 ? 'dog' : 'cat', 14 + (i % 2) * 32, 8 + (i >> 1) * 42, .62)}{/each}</g>
          {#each big as b, k}
            <rect class="machine" x={b.x} y="12" width={b.w} height="164" rx="12" />
            {#each b.dots as d}<circle class="dot" style:--d={`${(d.x - 96) * .009}s`} cx={d.x} cy={d.y} r="4.2" />{/each}
          {/each}
          <text class="small" x="42" y="194">more data</text><text class="small" x="224" y="194">more neurons, layers, structure</text>
        </g>
      {/if}
    {/key}
  </svg>
  <div class="steps" role="group" aria-label="The four ideas">
    {#each NAMES as name, i}<button aria-label={name} aria-current={i === n ? 'step' : undefined} class:done={i < n} class:auto onclick={() => show(i)}><i>{#if i === n}{#key run}<b style:animation-duration={`${HOLD}ms`}></b>{/key}{/if}</i></button>{/each}
    <button class="again" aria-label="Play from the start" onclick={play}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5v5h5M5.5 10a7.5 7.5 0 1 1-.6 5" /></svg></button>
  </div>
</div>

<style>
  .fi { --dog: #ffd193; --cat: #a9e5d4; --on: #2f4378; width: 100%; max-width: 620px; }
  svg { display: block; width: 100%; height: auto; }
  text { font: 500 14px/1 var(--body); fill: #fff; text-anchor: middle; }
  .small { font-size: 13px; fill: rgba(255, 255, 255, .85); }
  .input { text-anchor: end; font-size: 15px; } .faint { opacity: .75; }
  .mid { font-size: 15px; }
  .tag { font-size: 16px; font-weight: 600; } text.dog { fill: var(--dog); } text.cat { fill: var(--cat); }
  .num { font-size: 21px; font-weight: 600; fill: var(--on); } .num.s { font-size: 14px; fill: #fff; }
  .paper { fill: #fff; } .dog { fill: #e9a24f; } .dog2 { fill: #b9722a; } .cat { fill: #5fb39c; } .ink { fill: #1c2540; } .line { fill: none; stroke: #1c2540; stroke-width: 1.2; stroke-linecap: round; }
  .arrow { fill: none; stroke: #fff; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
  .machine { fill: rgba(255, 255, 255, .13); stroke: rgba(255, 255, 255, .5); }
  .wire { stroke: rgba(255, 255, 255, .38); stroke-linecap: round; }
  .pulse { stroke: var(--dog); stroke-linecap: round; stroke-dasharray: 100 100; animation: flow .9s ease-in-out var(--d) both; }
  .thread { stroke: rgba(255, 255, 255, .26); }
  .node { fill: var(--brand); stroke: rgba(255, 255, 255, .8); stroke-width: 1.5; }
  .node.lit { fill: var(--dog); stroke: var(--dog); animation: fade .5s ease var(--d) both; }
  .node.wave { fill: var(--dog); stroke: none; opacity: .3; animation: wave 2.6s ease var(--d) infinite both; } .node.wave.strong { opacity: 1; animation-name: wave-strong; }
  .dot { fill: #fff; opacity: .75; animation: ripple 2.4s ease-in-out var(--d) infinite both; }
  .scene { transform-origin: 180px 100px; animation: zoom .8s cubic-bezier(.2, .7, .2, 1) both; }
  .in { animation: arrive .5s ease var(--d) both; }
  .pop { transform-box: fill-box; transform-origin: center; animation: pop .45s cubic-bezier(.3, 1.6, .5, 1) var(--d) both; }
  @keyframes zoom { from { opacity: 0; transform: scale(1.35); } }
  @keyframes arrive { from { opacity: 0; transform: translateX(-12px); } }
  @keyframes pop { from { opacity: 0; transform: scale(.4); } }
  @keyframes fade { from { opacity: 0; } }
  @keyframes flow { from { stroke-dashoffset: 100; } to { stroke-dashoffset: 0; } }
  @keyframes wave { 0%, 60%, 100% { opacity: 0; } 20% { opacity: .3; } }
  @keyframes wave-strong { 0%, 100% { opacity: .1; } 20%, 50% { opacity: 1; } }
  @keyframes ripple { 0%, 55%, 100% { opacity: .4; fill: #fff; } 20% { opacity: 1; fill: var(--dog); } }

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
  @media (prefers-reduced-motion: reduce) { .fi *, .steps .auto b { animation: none; } }

  /* the slide's list: the line that belongs to the picture stands out */
  :global(.face:has(.fi) .say-it li) { grid-template-columns: 1fr; gap: 0; padding: clamp(6px, 1vh, 14px) 0; font-size: clamp(16px, 1.35vw, 20px); cursor: pointer; opacity: .62; transition: opacity .3s; }
  :global(.face:has(.fi) .say-it li.on) { opacity: 1; }
  :global(.face.two:has(.fi) :is(h1, h2)) { font-size: clamp(38px, 4.4vw, 76px); }
  /* small screens: headline, picture, then only the line that belongs to the picture. The four bars switch between them */
  @media (max-width: 900px) {
    .fi { max-width: 520px; }
    :global(.face:has(.fi)) { gap: 0; }
    :global(.face:has(.fi) .say-it) { display: contents; }
    :global(.face:has(.fi) .show-it) { order: 1; margin-top: 18px; }
    :global(.face:has(.fi) .say-it ul) { order: 2; margin-top: 0; width: 100%; min-height: 78px; border-top: 0; }
    :global(.face:has(.fi) .say-it li) { border-bottom: 0; padding: 4px 0; font-size: 16px; }
    :global(.face:has(.fi) .say-it li a) { font-size: 18px; }
    :global(.face:has(.fi) .say-it ul:has(.on) li:not(.on)) { display: none; }
  }
</style>
