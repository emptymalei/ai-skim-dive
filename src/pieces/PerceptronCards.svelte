<script>
  // Train the 1958 machine: the reader labels cards, and it learns from the labels to tell left from right.
  //   ::: perceptron-cards            the card, the reader's label, the machine's guess, and how it has done so far
  //   :::
  //   ::: perceptron-cards inside     the same, with the machine's numbers on the card and the sum it makes
  //   :::
  // It really learns, here in the page. The learning rule is in src/lib/perceptron.js.
  import { untrack } from 'svelte';
  import { onSlide } from '../lib/slide.js';
  import { COLS, ROWS, CARDS, newWeights, STEP, total, guess, score, learn } from '../lib/perceptron.js';

  let { inside = false } = $props();

  let box, timer;
  let w = $state(Array(COLS * ROWS).fill(0));
  let card = $state(null), said = $state(''), label = $state(''), past = $state([]), running = $state(false);
  // once it sorts every possible card it never changes again; a few more cards in a row show that it holds
  const last = $derived(past.lastIndexOf(false) + 1);
  const done = $derived(score(w) === CARDS.length && past.length - last >= 6);
  const correct = $derived(said === label);
  const at = $derived(card ? card.cells[0] : 0);   // top left corner of the mark
  const cap = s => s === 'left' ? 'Left' : 'Right';
  const signed = v => v < 0 ? `−${-v}` : v > 0 ? `+${v}` : '0';
  let used = $state(Array(COLS * ROWS).fill(0));   // the numbers it answered with; a correction shows on the next card
  const sum = $derived(card ? total(used, card) : 0);

  function fresh() {
    stop();
    // start from random numbers that sort about half the cards, like a coin toss
    let start; do start = newWeights(); while (score(start) < 4 || score(start) > 7);
    w = used = start; card = CARDS[Math.floor(Math.random() * CARDS.length)]; said = label = ''; past = [];
  }
  const deal = () => { let next = card; while (next === card) next = CARDS[Math.floor(Math.random() * CARDS.length)]; card = next; said = label = ''; used = w; };
  // the machine answers, and only the label it is given (right or not) decides whether it changes
  function give(as) {
    label = as; used = w; said = guess(w, card); past = [...past, said === label]; w = learn(w, card, label);
  }
  function auto() { if (said) deal(); give(card.side); }
  function stop() { clearInterval(timer); running = false; }
  function run() {
    if (running) return stop();
    running = true; auto();
    timer = setInterval(() => done ? stop() : auto(), 550);
  }
  let ready = false;
  $effect(() => onSlide(box, { enter() { if (!ready) { ready = true; fresh(); } }, leave: stop }));
  $effect(() => { if (!box.closest('.col')) untrack(fresh); });   // in a deep-dive note there is no slide to arrive on
</script>

<div class="pc" bind:this={box}>
  <p class="ask">{said ? 'You labelled this card' : 'You label this card: left or right?'}</p>
  <div class="card" role="img" aria-label={card ? `A card with a mark on the ${card.side}` : 'A card'}>
    <span>{inside ? '' : 'left'}</span><span>{inside ? '' : 'right'}</span>
    {#if card}<i style:left={`${at % COLS / COLS * 100}%`} style:top={`${Math.floor(at / COLS) / ROWS * 100}%`}></i>{/if}
    {#if inside}<div class="nums" aria-hidden="true">{#each used as v, i}<b class:marked={card?.cells.includes(i)}>{signed(v)}</b>{/each}</div>{/if}
  </div>
  {#if inside}<p class="sides" aria-hidden="true"><span>left</span><span>right</span></p>{/if}
  <dl class:row={!inside} aria-live={running ? 'off' : 'polite'}>
    {#if inside}<dt>It adds up</dt><dd>{said ? `${card.cells.map(i => used[i]).map((v, k) => k ? `${v < 0 ? '−' : '+'} ${Math.abs(v)}` : `${v}`.replace('-', '−')).join(' ')} = ${signed(sum)}` : 'the four numbers under the mark'}</dd>{/if}
    <dt>Your label</dt><dd>{said ? cap(label) : '…'}</dd>
    <dt>Its guess</dt><dd class:good={said && correct} class:bad={said && !correct}>{said ? cap(said) : '…'}{#if inside && said}<small>{sum > 0 ? 'the sum is above zero' : 'the sum is not above zero'}</small>{/if}</dd>
  </dl>
  <div class="past" aria-hidden="true">{#each past.slice(-40) as ok}<i class:ok></i>{/each}</div>
  <p class="say">
    {#if done && !running}
      <b>No more mistakes after {last} labelled {last === 1 ? 'card' : 'cards'}.</b> Nobody told it the rule.
    {:else if running}
      {past.length} labelled {past.length === 1 ? 'card' : 'cards'} so far
    {:else if !said}
      {past.length ? 'It guesses when you give your label.' : 'No labels yet, so it can only guess.'}
    {:else if correct}
      The guess matches your label. Nothing changes.
    {:else}
      The guess is not your label, so {inside ? `these four numbers each go ${label === 'right' ? 'up' : 'down'} by ${STEP}` : 'the machine adjusts itself'}.
    {/if}
  </p>
  <div class="go">
    {#if done && !running}
      <button class="btn" onclick={fresh}>Start over</button>
    {:else if running}
      <button class="btn" onclick={stop}>Pause</button>
    {:else if said}
      <button class="btn" onclick={deal}>Next card</button>
      <button class="btn quiet" onclick={run}>Label many for me</button>
    {:else}
      <button class="btn" onclick={() => give('left')}>Left</button>
      <button class="btn" onclick={() => give('right')}>Right</button>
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
  .nums { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(6, 1fr); grid-template-rows: repeat(4, 1fr); place-items: center; font-size: clamp(14px, 1.4vw, 18px); font-variant-numeric: tabular-nums; }
  .nums b { font-weight: 500; color: var(--ink-2); }
  .nums .marked { color: var(--sheet); font-weight: 600; }
  .sides { display: grid; grid-template-columns: 1fr 1fr; text-align: center; margin: 6px 0 0; font-size: 14px; color: var(--muted); }
  dd small { margin-left: 8px; font-size: .85em; font-weight: 400; color: var(--muted); }
  .say { min-height: 2.9em; margin: 8px 0 12px; font-size: clamp(16px, 1.5vw, 20px); line-height: 1.45; color: var(--muted); }
  .go { display: flex; gap: 10px; flex-wrap: wrap; }
  .btn.quiet { background: none; color: var(--accent); box-shadow: inset 0 0 0 1px var(--line); }
@media (max-width: 760px) { .card { aspect-ratio: 3.4; } .card:has(.nums) { aspect-ratio: 2.2; } dl { margin-top: 10px; } dl.row { grid-template-columns: max-content 1fr max-content 1fr; gap: 4px 10px; } .past { margin-top: 10px; } .say { font-size: 15px; margin: 6px 0 8px; } .ask { margin-bottom: 6px; } .btn { padding-inline: 18px; } }
</style>
