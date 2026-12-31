<script>
  // How often a task comes out right when every step has to be right: (right per step) to the power of (steps).
  //   ::: steps-add-up right=95 steps=20
  //   :::
  // Simplified on purpose: no mistake is ever noticed or repaired. The slide's details say so.
  let { right = 95, steps = 20 } = $props();
  // svelte-ignore state_referenced_locally
  let p = $state(+right), n = $state(+steps);
  const ok = $derived(Math.round(Math.pow(p / 100, n) * 100));
</script>

<div class="su">
  <p class="big" aria-live="polite"><b>{ok}</b> of 100 tasks without a mistake</p>
  <div class="grid" aria-hidden="true">{#each Array(100) as _, i}<i class:ok={i < ok}></i>{/each}</div>
  <label><span>Steps in the task <b>{n}</b></span><input type="range" min="1" max="50" bind:value={n} data-keys /></label>
  <div class="go" role="group" aria-label="Right steps out of 100">
    <span>Each step is right</span>
    {#each [90, 95, 99] as v}<button class="btn" aria-pressed={v === p} onclick={() => p = v}>{v}%</button>{/each}
  </div>
</div>

<style>
  .su { max-width: 480px; }
  .big { margin: 0 0 12px; font-size: clamp(17px, 1.5vw, 21px); line-height: 1.2; color: var(--face-ink); }
  .big b { font-size: 2.4em; font-weight: 600; letter-spacing: -.04em; font-variant-numeric: tabular-nums; color: var(--ok); }
  .grid { display: grid; grid-template-columns: repeat(20, 1fr); gap: 5px; }
  i { aspect-ratio: 1; border-radius: 50%; background: color-mix(in srgb, var(--nope) 28%, transparent); transition: background .25s; } i.ok { background: var(--ok); }
  label { display: block; margin-top: 18px; font-size: 16px; color: var(--ink-2); }
  label span { display: flex; justify-content: space-between; } label b { font-size: 1.2em; color: var(--ink); font-variant-numeric: tabular-nums; }
  input { width: 100%; height: 40px; margin: 0; accent-color: var(--accent); }
  .go { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 16px; color: var(--ink-2); } .go span { margin-right: auto; }
  .btn { padding-inline: 12px; background: var(--sheet); color: var(--accent); font-weight: 600; border: 2px solid var(--accent); border-radius: 12px; }
  .btn[aria-pressed=true] { background: var(--accent); color: var(--on-accent); }
  @media (max-width: 560px) { label { margin-top: 12px; } .go { flex-wrap: nowrap; gap: 6px; font-size: 15px; } .btn { padding-inline: 8px; } }
  @media (prefers-reduced-motion: reduce) { i { transition: none; } }
</style>
