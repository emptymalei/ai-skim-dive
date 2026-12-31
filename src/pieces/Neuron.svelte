<script>
  // One artificial neuron the reader can adjust: "Should I take an umbrella?"
  //   ::: neuron
  //   :::
  let ins = $state([
    { name: 'Dark clouds', on: true, w: 1 },
    { name: 'The forecast says rain', on: false, w: 2 },
    { name: 'I am going by car', on: true, w: -2 },
  ]);
  const sum = $derived(ins.reduce((s, i) => s + (i.on ? i.w : 0), 0));
  const sign = v => v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0';
</script>

<div class="neuron">
  <p class="q">Should I take an umbrella?</p>
  {#each ins as i}
    <div class="row" class:off={!i.on}>
      <label class="what"><input type="checkbox" bind:checked={i.on} /> {i.name}</label>
      <label class="w"><span class="sr-only">How much “{i.name}” counts</span><input type="range" min="-3" max="3" step="1" bind:value={i.w} /><output>{sign(i.w)}</output></label>
    </div>
  {/each}
  <p class="out" aria-live="polite">
    <span>{ins.some(i => i.on) ? ins.filter(i => i.on).map(i => sign(i.w)).join('  ') : 'nothing'} = {sign(sum)}</span>
    <b class:yes={sum > 0}>{sum > 0 ? 'Yes, take it' : 'No, leave it'}</b>
  </p>
</div>

<style>
  .neuron { margin: 20px 0 24px; padding: 18px 20px; border: 1px solid var(--line); border-radius: 16px; background: var(--sheet); color: var(--ink); }
  .q { margin: 0 0 8px; font-weight: 600; }
  .row { display: grid; grid-template-columns: 1.1fr 1fr; gap: 4px 16px; align-items: center; padding: 4px 0; border-top: 1px solid var(--line); }
  .off .w { opacity: .4; }
  .what { display: flex; gap: 10px; align-items: center; min-height: 44px; cursor: pointer; line-height: 1.3; }
  .w { display: flex; gap: 10px; align-items: center; }
  input[type=checkbox] { width: 20px; height: 20px; margin: 0; flex: none; accent-color: var(--accent); }
  input[type=range] { flex: 1; width: 100%; height: 40px; margin: 0; accent-color: var(--accent); }
  output { width: 2em; text-align: right; font-variant-numeric: tabular-nums; }
  .out { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin: 0; padding-top: 14px; border-top: 1px solid var(--line); font-variant-numeric: tabular-nums; white-space: pre-wrap; }
  .out b { padding: 6px 14px; border-radius: 99px; font-weight: 500; box-shadow: inset 0 0 0 1px var(--line); }
  .out .yes { background: var(--accent); color: var(--on-accent); box-shadow: none; }
</style>
