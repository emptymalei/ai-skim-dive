<script>
  // Train the 1958 machine: feed it punch cards until it can tell which side the holes are on.
  //   ::: perceptron-cards            the card, the machine's answer, and how it has done so far
  //   :::
  //   ::: perceptron-cards inside     the same, with the machine's numbers drawn over the card's places
  //   :::
  // It really learns, here in the page. The learning rule is in src/lib/perceptron.js.
  import { onSlide } from '../lib/slide.js';
  import { COLS, ROWS, CARDS, newWeights, guess, score, learn } from '../lib/perceptron.js';

  let { inside = false } = $props();
  const SLOTS = 4;   // holes drawn side by side for each place on the card

  let box, timer;
  let w = $state(Array(COLS * ROWS).fill(0));
  let card = $state(null), said = $state(''), past = $state([]), running = $state(false);
  // once it sorts every possible card it never changes again; a few more cards in a row show that it holds
  const last = $derived(past.lastIndexOf(false) + 1);
  const done = $derived(score(w) === CARDS.length && past.length - last >= 6);
  const correct = $derived(card && said === card.side);
  const size = v => Math.min(1, 0.2 + Math.abs(v));

  function fresh() {
    stop();
    // start from random numbers that sort about half the cards, like a coin toss
    let start; do start = newWeights(); while (score(start) < 4 || score(start) > 7);
    w = start; card = null; said = ''; past = [];
  }
  function show() {
    let next; do next = CARDS[Math.floor(Math.random() * CARDS.length)]; while (next === card);
    said = guess(w, next); card = next; past = [...past, said === next.side]; w = learn(w, next);
  }
  function stop() { clearInterval(timer); running = false; }
  function run() {
    if (running) return stop();
    running = true; show();
    timer = setInterval(() => done ? stop() : show(), 550);
  }
  let ready = false;
  $effect(() => onSlide(box, { enter() { if (!ready) { ready = true; fresh(); } }, leave: stop }));
</script>

<div class="pc" bind:this={box}>
  <div class="card" role="img" aria-label={card ? `A punch card with holes on the ${card.side}` : 'A blank punch card'}>
    <div class="holes" style:grid-template-columns={`repeat(${COLS * SLOTS}, 1fr)`}>
      {#each Array(ROWS * COLS * SLOTS) as _, i}
        <i class:hole={card?.cells.includes(Math.floor(i / (COLS * SLOTS)) * COLS + Math.floor(i % (COLS * SLOTS) / SLOTS))}></i>
      {/each}
    </div>
  </div>
  <div class="says" class:good={card && correct} class:bad={card && !correct}>
    <span class:on={said === 'left'}>Left</span>
    <em>{!card ? 'Which side are the holes on?' : correct ? 'Machine is correct' : 'Machine is wrong'}</em>
    <span class:on={said === 'right'}>Right</span>
  </div>
  {#if inside}
    <div class="nums" role="img" aria-label="The machine's numbers, one for each place on the card">
      {#each w as v}<i><s class:right={v > 0} style:transform={`scale(${size(v)})`}></s></i>{/each}
    </div>
    <p class="cap">The machine's numbers, one for each place on the card. Grey votes “left”, <b>blue votes “right”</b>. Bigger means a stronger vote.</p>
  {/if}
  <div class="past" aria-hidden="true">{#each past.slice(-40) as ok}<i class:ok></i>{/each}</div>
  <p class="say" aria-live={running ? 'off' : 'polite'}>
    {#if done && !running}
      <b>No more mistakes after card {last}.</b> Nobody told it the rule.
    {:else if card}
      Card {past.length}. {correct ? 'Nothing to change.' : 'It is corrected, and adjusts.'}
    {:else}
      It knows nothing yet, so it guesses.
    {/if}
  </p>
  <div class="go">
    {#if done && !running}
      <button class="btn" onclick={fresh}>Start over</button>
    {:else}
      <button class="btn quiet" onclick={show} disabled={running}>One card</button>
      <button class="btn" onclick={run}>{running ? 'Pause' : 'Keep going'}</button>
    {/if}
  </div>
</div>

<style>
  .pc { max-width: 560px; }
  :global(.detail) .pc { margin: 8px 0 28px; }
  /* a punch card: wide, one corner cut off, rows of narrow slots */
  .card { aspect-ratio: 2.27; padding: 7% 5%; background: var(--line); clip-path: polygon(7% 0, 100% 0, 100% 100%, 0 100%, 0 16%); }
  .holes { display: grid; height: 100%; gap: 14% 0; justify-items: center; }
  .holes i { width: 46%; border-radius: 1px; background: color-mix(in srgb, var(--ink) 9%, transparent); }
  .holes .hole { background: var(--ink); }
  .says { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; font-size: 16px; color: var(--muted); }
  .says em { font-style: normal; }
  .says span { padding: 4px 14px; border-radius: 99px; box-shadow: inset 0 0 0 1px var(--line); font-weight: 500; }
  .good em { color: var(--ok); } .bad em { color: var(--nope); }
  .good .on { background: var(--ok); color: var(--face); box-shadow: none; }
  .bad .on { background: var(--nope); color: var(--face); box-shadow: none; }
  .past { display: flex; gap: 3px; height: 10px; margin-top: 14px; }
  .past i { flex: 0 1 11px; border-radius: 2px; background: var(--nope); }
  .past .ok { background: var(--ok); }
  .nums { display: grid; grid-template-columns: repeat(6, 1fr); margin: 18px 5% 0; }
  .nums i { display: grid; place-items: center; height: 30px; }
  s { width: 24px; height: 24px; border-radius: 2px; background: var(--accent-2); transition: transform .25s var(--ease), background-color .25s; }
  s.right { background: var(--accent); }
  .cap { font-size: 14px; line-height: 1.45; color: var(--muted); margin: 8px 0 0; }
  .cap b { color: var(--accent); font-weight: 500; }
  .say { min-height: 2.9em; margin: 10px 0; font-size: clamp(16px, 1.5vw, 20px); line-height: 1.45; color: var(--muted); }
  .go { display: flex; gap: 10px; flex-wrap: wrap; }
  .btn.quiet { background: none; color: var(--accent); box-shadow: inset 0 0 0 1px var(--line); }
  .btn:disabled { opacity: .45; }
  @media (max-width: 760px) { .card { aspect-ratio: 2.6; padding: 6% 5%; } .says { margin-top: 10px; } .past { margin-top: 10px; } .say { margin: 8px 0; } }
  @media (prefers-reduced-motion: reduce) { s { transition: none; } }
</style>
