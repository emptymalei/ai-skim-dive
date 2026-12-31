<script>
  // The opening picture: a model answers, and an agent is that model with tools around it. It follows the list on the slide:
  //   ::: model-and-agent
  //   :::
  // Shows the model first, then grows into the agent and stays there. Tapping a bar, or a line of the list, shows that picture.
  import { untrack } from 'svelte';
  import { onSlide } from '../lib/slide.js';

  const NAMES = ['Foundation model', 'Agent'];
  const ALT = [
    'One model in the middle. Lines lead out to five jobs: translate, summarize, write code, answer, explain.',
    'The same model, now with four tools around it: calendar, web, files and email. A dot travels between the model and one tool after another.',
  ];
  const HOLD = 5500;
  const jobs = [['translate', 66, 34], ['summarize', 294, 34], ['write code', 54, 110], ['answer', 306, 110], ['explain', 180, 202]];
  const tools = [['calendar', 180, 34], ['web', 292, 110], ['files', 180, 186], ['email', 68, 110]];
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

<div class="ma" bind:this={box}>
  <svg viewBox="0 0 360 222" role="img" aria-label={ALT[n]}>
    {#key run}
      {#if n === 0}
        {#each jobs as [t, x, y], i}
          <g class="in" style:--d={`${.5 + i * .45}s`}>
            <path class="wire" d={`M180 110L${x} ${y}`} />
            <rect class="job" x={x - 46} y={y - 16} width="92" height="32" rx="16" /><text x={x} y={y + 5}>{t}</text>
          </g>
        {/each}
      {:else}
        <rect class="ring" x="10" y="4" width="340" height="212" rx="30" /><text class="name" x="318" y="28">agent</text>
        {#each tools as [t, x, y], i}
          <g class="in" style:--d={`${.3 + i * .2}s`}>
            <path class="wire" d={`M180 110L${x} ${y}`} />
            <rect class="tool" x={x - 40} y={y - 17} width="80" height="34" rx="9" /><text x={x} y={y + 5}>{t}</text>
          </g>
        {/each}
        <circle class="dot" r="6" />
      {/if}
    {/key}
    <circle class="model" cx="180" cy="110" r="36" /><text class="m" x="180" y="115">model</text>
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
  .name { font-weight: 600; fill: var(--warm); }
  .model { fill: var(--warm); } .m { font-size: 16px; font-weight: 600; fill: var(--on); }
  .wire { stroke: rgba(255, 255, 255, .45); stroke-width: 1.5; }
  .job { fill: var(--brand); stroke: rgba(255, 255, 255, .75); }
  .tool { fill: #fff; } .tool + text { fill: var(--on); font-weight: 600; }
  .ring { fill: rgba(255, 255, 255, .1); stroke: var(--warm); stroke-width: 1.5; stroke-dasharray: 5 5; animation: fade .7s ease both; }
  .dot { fill: var(--warm); stroke: var(--on); stroke-width: 1.5; animation: trip 9s ease-in-out 1.4s infinite both; }
  .in { animation: fade .5s ease var(--d) both; }
  @keyframes fade { from { opacity: 0; } }
  @keyframes trip {
    0%, 25%, 50%, 75%, 100% { transform: translate(180px, 110px); }
    10%, 15% { transform: translate(180px, 58px); } 35%, 40% { transform: translate(246px, 110px); }
    60%, 65% { transform: translate(180px, 162px); } 85%, 90% { transform: translate(114px, 110px); }
  }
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
  @media (prefers-reduced-motion: reduce) { .ma *, .steps .auto b { animation: none; } .dot { display: none; } }

  :global(.face:has(.ma) .say-it li) { grid-template-columns: 1fr; gap: 0; font-size: clamp(16px, 1.35vw, 20px); cursor: pointer; opacity: .62; transition: opacity .3s; }
  :global(.face:has(.ma) .say-it li.on) { opacity: 1; }
  :global(.face.two:has(.ma) :is(h1, h2)) { font-size: clamp(38px, 4.4vw, 76px); }
  @media (max-width: 900px) { .ma { max-width: 480px; } :global(.face:has(.ma)) { gap: 4px; } :global(.face:has(.ma) .say-it li) { padding: 5px 0; } }
</style>
