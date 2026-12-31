<script>
  // Step through an agent at work: decide, act, look, and again until the goal is reached. The example is written by hand.
  //   ::: agent-loop
  //   :::
  // N goes to the next step.
  import { onSlide } from '../lib/slide.js';
  const PHASES = ['Decide', 'Act', 'Look'];
  const ROUNDS = [
    ['First I need to know when it is.', 'Opens your calendar', 'Dentist: this Tuesday, 3 pm.'],
    ['Now I need the free times next week.', 'Opens the dentist’s booking page', 'Free: Tuesday 3 pm, Thursday 10 am.'],
    ['Am I free on Tuesday at 3 pm?', 'Opens your calendar', 'Tuesday: team meeting. Thursday: free.'],
    ['Tuesday clashes, so I take Thursday.', 'Books Thursday, 10 am', 'Booking confirmed.'],
  ];
  const LAST = ROUNDS.length * 3;
  let box, panel;
  let n = $state(0);
  const done = $derived(n === LAST);
  const round = $derived(done ? ROUNDS.length - 1 : Math.floor(n / 3));
  const phase = $derived(done ? 3 : n % 3);
  const next = () => { n = done ? 0 : n + 1; };
  function key(e) {
    if (e.key.toLowerCase() !== 'n' || e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.closest?.('input, textarea, select')) return;
    const b = panel.getBoundingClientRect();
    if (panel.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2))) next();
  }
  $effect(() => onSlide(box, { leave() { n = 0; } }));
</script>

<svelte:window onkeydown={key} />

<div class="al" bind:this={box}>
  <p class="goal"><b>Goal:</b> move my dentist appointment to next week</p>
  <p class="count">Round {round + 1} of {ROUNDS.length}</p>
  <ol aria-live="polite">
    {#each PHASES as p, i}
      <li class={`p${i}`} class:on={phase === i} class:seen={i < phase}>
        <b>{p}</b><span>{i <= phase ? ROUNDS[round][i] : ''}</span>
      </li>
    {/each}
  </ol>
  <div class="panel" bind:this={panel}>
    <p class:ok={done}>{#if done}✓ Goal reached: Thursday, 10 am.{:else if phase === 2 && round < ROUNDS.length - 1}Not there yet. Go again.{:else if phase === 0}The model decides.{:else if phase === 1}A tool does it.{:else}The model reads the result.{/if}</p>
    <button class="btn" onclick={next} aria-keyshortcuts="N">{done ? 'Start over' : phase === 2 && round < ROUNDS.length - 1 ? 'Next round' : 'Next step'} <kbd aria-hidden="true">N</kbd></button>
  </div>
</div>

<style>
  .al { max-width: 560px; }
  p { margin: 0; }
  .goal { padding: 12px 16px; border-radius: 12px; background: color-mix(in srgb, var(--accent) 14%, transparent); color: var(--ink); font-size: clamp(16px, 1.45vw, 20px); line-height: 1.35; }
  .goal b { color: inherit; font-weight: 600; }
  .count { margin: 12px 0 6px; font-size: 15px; color: var(--ink-2); font-variant-numeric: tabular-nums; }
  ol { list-style: none; margin: 0; padding: 0; max-width: none; font-size: clamp(16px, 1.4vw, 19px); }
  li { --c: var(--accent); display: grid; grid-template-columns: 4.6em 1fr; align-items: center; min-height: 3.6em; margin: 0 0 8px !important; padding: 8px 14px 8px 12px; border: 1px solid var(--line); border-left: 6px solid var(--c); border-radius: 10px; background: var(--sheet); color: var(--ink); line-height: 1.35; opacity: .5; transition: opacity .3s, box-shadow .3s; }
  .p1 { --c: var(--left); } .p2 { --c: var(--ok); }
  li b { color: var(--c); font-weight: 600; }
  li.seen { opacity: 1; } li.on { opacity: 1; box-shadow: 0 0 0 2px var(--c); }
  .panel { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 12px; padding: 12px 14px 14px; border-radius: 14px; background: color-mix(in srgb, var(--ink) 5%, transparent); }
  .panel p { font-size: clamp(15px, 1.4vw, 18px); line-height: 1.35; color: var(--ink-2); } .panel .ok { color: var(--ok); font-weight: 600; }
  .btn { flex: none; padding-inline: 14px; background: var(--sheet); color: var(--accent); font-weight: 600; border: 2px solid var(--accent); border-radius: 12px; box-shadow: 0 3px 0 var(--accent); }
  .btn:active { transform: translateY(3px); box-shadow: none; }
  kbd { margin-left: 4px; padding: 2px 6px; border: 1px solid currentColor; border-radius: 5px; font: 600 12px/1.2 var(--body); opacity: .75; }
  @media (hover: none) { kbd { display: none; } }
  @media (max-width: 760px) { .goal { padding: 7px 13px; font-size: 15px; } .count { margin: 8px 0 5px; } li { min-height: 3.2em; font-size: 15px; margin-bottom: 6px !important; padding-block: 5px; } .panel { margin-top: 8px; padding: 9px 11px 12px; } }
  @media (prefers-reduced-motion: reduce) { li { transition: none; } }
  :global(:is(.detail, .prose)) .al { margin: 8px 0 28px; }
</style>
