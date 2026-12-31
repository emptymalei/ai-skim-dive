<script>
  // The same request to a model alone and to an agent. Only the agent changes the calendar.
  //   ::: answer-or-act
  //   :::
  const WAYS = [
    { name: 'Model alone', says: 'Call the dentist, or pick a new time on their booking page.', now: 'Nothing has changed. The rest is up to you.' },
    { name: 'Agent', says: 'Done. Your appointment is now Thursday at 10 am.', now: 'The calendar has changed.' },
  ];
  let n = $state(0);
  const way = $derived(WAYS[n]);
</script>

<div class="aa">
  <p class="you"><small>You</small>Move my dentist appointment to next week.</p>
  <div class="go" role="group" aria-label="Who gets the request">
    {#each WAYS as w, i}<button class="btn" aria-pressed={i === n} onclick={() => n = i}>{w.name}</button>{/each}
  </div>
  <div aria-live="polite">
    {#key n}<p class="it"><small>{way.name}</small>{way.says}</p>{/key}
    <div class="cal">
      <div class="week"><small>This week, Tue</small><span class="slot" class:gone={n === 1}>{n ? 'free' : 'Dentist 3 pm'}</span></div>
      <div class="week"><small>Next week, Thu</small><span class="slot" class:gone={n === 0} class:new={n === 1}>{n ? 'Dentist 10 am' : 'free'}</span></div>
    </div>
    <p class="now" class:yes={n === 1}>{way.now}</p>
  </div>
</div>

<style>
  .aa { max-width: 540px; }
  p { margin: 0; }
  small { display: block; margin-bottom: 3px; font: 500 14px/1.3 var(--body); color: var(--ink-2); }
  .you, .it { padding: 12px 16px; border-radius: 14px; font-size: clamp(16px, 1.45vw, 20px); line-height: 1.4; color: var(--ink); }
  .you { margin-left: 12%; background: color-mix(in srgb, var(--accent) 14%, transparent); }
  .it { min-height: 6.2em; margin-right: 12%; border: 1px solid var(--line); background: var(--sheet); animation: show .4s ease both; }
  .go { display: flex; gap: 8px; margin: 14px 0; }
  .btn { flex: 1; background: var(--sheet); color: var(--accent); font-weight: 600; border: 2px solid var(--accent); border-radius: 12px; }
  .btn[aria-pressed=true] { background: var(--accent); color: var(--on-accent); }
  .cal { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 14px; }
  .week { padding: 10px 12px; border: 1px solid var(--line); border-radius: 12px; background: var(--sheet); }
  .slot { display: block; padding: 8px 10px; border-radius: 8px; background: var(--accent); color: var(--on-accent); font-weight: 600; font-size: 15px; transition: background .4s; }
  .slot.gone { background: transparent; color: var(--ink-2); font-weight: 400; box-shadow: inset 0 0 0 1px var(--line); }
  .slot.new { background: var(--ok); color: var(--sheet); }
  .now { margin-top: 10px; font-size: 16px; color: var(--ink-2); } .yes { color: var(--ok); font-weight: 600; }
  @keyframes show { from { opacity: 0; transform: translateY(6px); } }
  @media (max-width: 760px) { .you, .it { padding: 7px 13px; } .it { min-height: 5.2em; } .go { margin: 10px 0; } .cal { margin-top: 10px; } .week { padding: 6px 9px 9px; } .now { margin-top: 6px; font-size: 15px; } }
  @media (prefers-reduced-motion: reduce) { .it { animation: none; } .slot { transition: none; } }
</style>
