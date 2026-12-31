<script>
  // One model, many jobs: pick a job and the same model does it. The answers are written by hand, not by a model.
  //   ::: one-model
  //   :::
  const JOBS = [
    { name: 'Translate', ask: 'Say “See you tomorrow” in Spanish.', out: 'Hasta mañana.' },
    { name: 'Summarize', ask: 'Sum up this two-page email in one line.', out: 'The launch moves to May, and Ana needs your numbers by Friday.' },
    { name: 'Write code', ask: 'Write Python that adds the numbers 1 to 10.', out: 'print(sum(range(1, 11)))', code: true },
    { name: 'Explain', ask: 'Why is the sky blue? One sentence, for a child.', out: 'The air bounces blue light around more than the other colors.' },
  ];
  let n = $state(0);
  const job = $derived(JOBS[n]);
</script>

<div class="om">
  <p class="hint">Pick a job:</p>
  <div class="go" role="group" aria-label="Jobs">
    {#each JOBS as j, i}<button class="btn" aria-pressed={i === n} onclick={() => n = i}>{j.name}</button>{/each}
  </div>
  <div class="flow" aria-live="polite">
    {#key n}<p class="ask"><small>You ask</small>{job.ask}</p>{/key}
    <p class="model"><span aria-hidden="true">↓</span> <b>The same model</b> <span aria-hidden="true">↓</span></p>
    {#key n}<p class="out" class:code={job.code}><small>It answers</small>{job.out}</p>{/key}
  </div>
</div>

<style>
  .om { max-width: 540px; }
  p { margin: 0; }
  .hint { margin-bottom: 8px; font-size: 16px; color: var(--ink-2); }
  .go { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px; }
  .btn { padding-inline: 14px; background: var(--sheet); color: var(--accent); font-weight: 600; border: 2px solid var(--accent); border-radius: 12px; }
  .btn[aria-pressed=true] { background: var(--accent); color: var(--on-accent); }
  .ask, .out { min-height: 5.4em; padding: 12px 16px; border: 1px solid var(--line); border-radius: 12px; background: var(--sheet); color: var(--ink); font-size: clamp(16px, 1.45vw, 20px); line-height: 1.4; }
  .ask { min-height: 4em; }
  .out { border-color: var(--accent); animation: show .5s ease .35s both; }
  .code { font-family: var(--mono); font-size: clamp(14px, 1.3vw, 17px); }
  small { display: block; margin-bottom: 3px; font: 500 14px/1.3 var(--body); color: var(--ink-2); }
  .model { margin: 8px 0; padding: 12px; border-radius: 12px; background: var(--accent); color: var(--on-accent); text-align: center; font-size: clamp(16px, 1.45vw, 20px); }
  .model b { margin: 0 .6em; color: inherit; font-weight: 600; }
  @keyframes show { from { opacity: 0; transform: translateY(-6px); } }
  @media (max-width: 760px) { .hint { display: none; } .go { gap: 6px; margin-bottom: 10px; } .btn { padding-inline: 10px; font-size: 15px; } .ask, .out { min-height: 0; padding: 7px 13px; } .out { min-height: 5.2em; } .ask { min-height: 5.2em; } .model { margin: 6px 0; padding: 8px; } }
  @media (prefers-reduced-motion: reduce) { .out { animation: none; } }
  :global(:is(.detail, .prose)) .om { margin: 8px 0 28px; }
</style>
