<script>
  // Train the 1958 machine: show it cards until it can tell whether the mark is on the left or the right.
  //   ::: perceptron-cards            the card, what the machine says, what it is told, and how it has done so far
  //   :::
  //   ::: perceptron-cards inside     the same, with the machine's numbers
  //   :::
  // It really learns, here in the page. The learning rule is in src/lib/perceptron.js.
  import { untrack } from 'svelte';
  import { onSlide } from '../lib/slide.js';
  import { COLS, ROWS, CARDS, newWeights, guess, score, learn } from '../lib/perceptron.js';

  let { inside = false } = $props();

  let box, timer;
  let w = $state(Array(COLS * ROWS).fill(0));
  let card = $state(null), said = $state(''), past = $state([]), running = $state(false);
  // once it sorts every possible card it never changes again; a few more cards in a row show that it holds
  const last = $derived(past.lastIndexOf(false) + 1);
  const done = $derived(score(w) === CARDS.length && past.length - last >= 6);
  const correct = $derived(said === card?.side);
  const at = $derived(card ? card.cells[0] : 0);   // top left corner of the mark
  const size = v => Math.min(1, 0.2 + Math.abs(v));

  function fresh() {
    stop();
    // start from random numbers that sort about half the cards, like a coin toss
    let start; do start = newWeights(); while (score(start) < 4 || score(start) > 7);
    w = start; card = CARDS[Math.floor(Math.random() * CARDS.length)]; said = ''; past = [];
  }
  function show() {
    // the first press answers the card already on the table
    let next = card; while (said && next === card) next = CARDS[Math.floor(Math.random() * CARDS.length)];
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
  $effect(() => { if (!box.closest('.col')) untrack(fresh); });   // in a deep-dive note there is no slide to arrive on
</script>

<div class="pc" bind:this={box}>
  <p class="ask">Is the mark on the left or the right?</p>
  <div class="card" role="img" aria-label={card ? `A card with a mark on the ${card.side}` : 'A card'}>
    <span>left</span><span>right</span>
    {#if card}<i style:left={`${at % COLS / COLS * 100}%`} style:top={`${Math.floor(at / COLS) / ROWS * 100}%`}></i>{/if}
  </div>
  <dl aria-live={running ? 'off' : 'polite'}>
    <dt>The machine</dt><dd>{said ? `“${said === 'left' ? 'Left' : 'Right'}.”` : '…'}</dd>
    <dt>You</dt><dd class:good={said && correct} class:bad={said && !correct}>{!said ? '…' : correct ? '“Correct.”' : '“Wrong.” It adjusts.'}</dd>
  </dl>
  {#if inside}
    <div class="nums" role="img" aria-label="The machine's numbers, one for each place on the card">
      {#each w as v}<i><s class:right={v > 0} style:transform={`scale(${size(v)})`}></s></i>{/each}
    </div>
    <p class="cap">The machine's numbers, one for each place on the card. Grey votes “left”, <b>blue votes “right”</b>. Bigger means a stronger vote.</p>
  {/if}
  <div class="past" aria-hidden="true">{#each past.slice(-40) as ok}<i class:ok></i>{/each}</div>
  <p class="say">
    {#if done && !running}
      <b>No more mistakes after card {last}.</b> It found the rule by itself.
    {:else if past.length}
      {past.length} {past.length === 1 ? 'card' : 'cards'} so far
    {:else}
      It has never seen a card, so it can only guess.
    {/if}
  </p>
  <div class="go">
    {#if done && !running}
      <button class="btn" onclick={fresh}>Start over</button>
    {:else}
      <button class="btn quiet" onclick={show} disabled={running}>Show it a card</button>
      <button class="btn" onclick={run}>{running ? 'Pause' : 'Show it many'}</button>
    {/if}
  </div>
</div>

<style>
  .pc { max-width: 560px; }
  :global(.detail) .pc { margin: 8px 0 28px; }
  .ask { margin: 0 0 10px; font-size: clamp(16px, 1.5vw, 20px); font-weight: 500; color: inherit; }
  .card { position: relative; display: grid; grid-template-columns: 1fr 1fr; align-items: end; aspect-ratio: 2.4; border: 1px solid var(--accent-2); border-radius: 10px; background: var(--sheet); overflow: hidden; }
  .card span { height: 100%; display: flex; align-items: end; justify-content: center; padding-bottom: 6px; font-size: 14px; color: var(--muted); }
  .card span + span { border-left: 1px dashed var(--accent-2); }
  .card i { position: absolute; width: 33.34%; height: 50%; padding: 6px; background: var(--ink); background-clip: content-box; }
  dl { display: grid; grid-template-columns: max-content 1fr; gap: 4px 16px; margin: 14px 0 0; font-size: clamp(16px, 1.5vw, 20px); line-height: 1.4; }
  dt { color: var(--muted); }
  dd { margin: 0; font-weight: 500; }
  .good { color: var(--ok); } .bad { color: var(--nope); }
  .past { display: flex; gap: 3px; height: 10px; margin-top: 14px; }
  .past i { flex: 0 1 11px; border-radius: 2px; background: var(--nope); }
  .past .ok { background: var(--ok); }
  .nums { display: grid; grid-template-columns: repeat(6, 1fr); margin: 18px 0 0; }
  .nums i { display: grid; place-items: center; height: 30px; }
  s { width: 24px; height: 24px; border-radius: 2px; background: var(--accent-2); transition: transform .25s var(--ease), background-color .25s; }
  s.right { background: var(--accent); }
  .cap { font-size: 14px; line-height: 1.45; color: var(--muted); margin: 8px 0 0; }
  .cap b { color: var(--accent); font-weight: 500; }
  .say { min-height: 1.45em; margin: 8px 0 12px; font-size: clamp(16px, 1.5vw, 20px); line-height: 1.45; color: var(--muted); }
  .go { display: flex; gap: 10px; flex-wrap: wrap; }
  .btn.quiet { background: none; color: var(--accent); box-shadow: inset 0 0 0 1px var(--line); }
  .btn:disabled { opacity: .45; }
@media (max-width: 760px) { .card { aspect-ratio: 3.4; } dl { margin-top: 10px; } .past { margin-top: 10px; } .say { font-size: 15px; margin: 6px 0 8px; } .ask { margin-bottom: 6px; } .btn { padding-inline: 18px; } }
  @media (prefers-reduced-motion: reduce) { s { transition: none; } }
</style>
