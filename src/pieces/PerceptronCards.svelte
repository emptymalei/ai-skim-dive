<script>
  // Train the 1958 machine: show it marked cards until it can tell left from right.
  //   ::: perceptron-cards
  //   :::
  // It really learns, here in the page. The learning rule is in src/lib/perceptron.js.
  import { onSlide } from '../lib/slide.js';
  import { COLS, ROWS, CARDS, newWeights, guess, score, learn } from '../lib/perceptron.js';

  let box, timer;
  let w = $state(Array(COLS * ROWS).fill(0));
  let card = $state(null), said = $state(''), seen = $state(0), running = $state(false);
  const known = $derived(score(w));
  const done = $derived(seen > 0 && known === CARDS.length);
  const size = v => Math.min(1, 0.2 + Math.abs(v));

  function fresh() {
    stop();
    // start from random numbers that sort about half the cards, like a coin toss
    let start; do start = newWeights(); while (score(start) < 4 || score(start) > 7);
    w = start; card = null; said = ''; seen = 0;
  }
  function show() {
    let next; do next = CARDS[Math.floor(Math.random() * CARDS.length)]; while (next === card);
    said = guess(w, next); card = next; w = learn(w, next); seen++;
  }
  function stop() { clearInterval(timer); running = false; }
  function run() {
    if (running) return stop();
    running = true; show();
    timer = setInterval(() => done ? stop() : show(), 380);
  }
  let ready = false;
  $effect(() => onSlide(box, { enter() { if (!ready) { ready = true; fresh(); } }, leave: stop }));
</script>

<div class="pc" bind:this={box}>
  <div class="pair">
    <figure>
      <div class="grid" role="img" aria-label={card ? `A card marked on the ${card.side}` : 'An empty card'}>
        {#each w as _, i}<i class:mark={card?.cells.includes(i)}></i>{/each}
      </div>
      <figcaption>The card</figcaption>
    </figure>
    <figure>
      <div class="grid" role="img" aria-label="The machine's numbers, one for each place on the card">
        {#each w as v}<i><s class:right={v > 0} style:transform={`scale(${size(v)})`}></s></i>{/each}
      </div>
      <figcaption>Votes: <span class="r">right</span>, left</figcaption>
    </figure>
  </div>
  <p class="say" aria-live={running ? 'off' : 'polite'}>
    {#if done && !running}
      <b>It sorts every card, after {seen} {seen === 1 ? 'try' : 'tries'}.</b> Nobody told it the rule.
    {:else if card}
      It says “{said}”. {said === card.side ? 'Correct.' : 'Wrong, so it adjusts.'}<br />It now sorts {known} of {CARDS.length} cards.
    {:else}
      It starts by guessing. Show it some cards.
    {/if}
  </p>
  <div class="go">
    {#if done && !running}
      <button class="btn" onclick={fresh}>Start over</button>
    {:else}
      <button class="btn quiet" onclick={show} disabled={running}>Show a card</button>
      <button class="btn" onclick={run}>{running ? 'Pause' : 'Keep going'}</button>
    {/if}
  </div>
</div>

<style>
  .pair { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(14px, 2vw, 28px); }
  figure { margin: 0; }
  .grid { display: grid; grid-template-columns: repeat(6, 1fr); aspect-ratio: 6 / 4; padding: 6px; border: 1px solid var(--line); border-radius: 12px; background: var(--sheet); }
  .grid i { display: grid; aspect-ratio: 1; }
  .mark { background: var(--ink); }
  s { display: block; margin: 8%; border-radius: 2px; background: var(--accent-2); transition: transform .25s var(--ease), background-color .25s; }
  s.right { background: var(--accent); }
  figcaption { margin-top: 8px; font-size: 14px; line-height: 1.35; color: var(--muted); }
  .r { color: var(--accent); }
  .say { min-height: 3em; margin: 12px 0; font-size: clamp(16px, 1.5vw, 20px); line-height: 1.45; color: var(--muted); }
  .say b { color: inherit; }
  .go { display: flex; gap: 10px; flex-wrap: wrap; }
  .btn.quiet { background: none; color: var(--accent); box-shadow: inset 0 0 0 1px var(--line); }
  .btn:disabled { opacity: .45; }
  @media (max-width: 760px) { .say { margin: 8px 0 10px; } figcaption { margin-top: 6px; } }
  @media (prefers-reduced-motion: reduce) { s { transition: none; } }
</style>
