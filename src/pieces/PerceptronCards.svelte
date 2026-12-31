<script>
  // Train the 1958 machine: the reader labels cards, and it learns from the labels to tell left from right.
  //   ::: perceptron-cards            the card, and next to it what the machine would answer at each place
  //   :::
  //   ::: perceptron-cards inside     the machine's numbers on the card, and the sum it makes
  //   :::
  // One colour means left and one means right, everywhere (--left and --right in style.css).
  // It really learns, here in the page. The learning rule is in src/lib/perceptron.js.
  import { untrack } from 'svelte';
  import { onSlide } from '../lib/slide.js';
  import { COLS, ROWS, CARDS, newWeights, STEP, total, guess, score, learn } from '../lib/perceptron.js';

  let { inside = false } = $props();

  let box, teach, timers = [];
  let w = $state(Array(COLS * ROWS).fill(0));
  let card = $state.raw(CARDS[0]), dealt = $state(0), count = $state(0), running = $state(false);
  let label = $state('');      // what the person says about this card
  let said = $state('');       // what the machine guessed, shown once the label has reached it
  let sum = $state(''), changed = $state(false);
  const done = $derived(count > 0 && score(w) === CARDS.length);
  const correct = $derived(said === label);
  const place = $derived(CARDS.indexOf(card));
  // on the slide the 12 possible places are drawn side by side, 4 across and 3 down; with the numbers the mark covers the four it really covers
  const at = $derived(!inside ? `left:${place % 4 * 25}%;top:${Math.floor(place / 4) * 33.333}%` : `left:${card.cells[0] % COLS / COLS * 100}%;top:${Math.floor(card.cells[0] / COLS) / ROWS * 100}%`);
  const signed = v => v < 0 ? `−${-v}` : v > 0 ? `+${v}` : '0';
  const cap = s => s === 'left' ? 'Left' : 'Right';
  const adding = c => c.cells.map((i, k) => k ? `${w[i] < 0 ? '−' : '+'} ${Math.abs(w[i])}` : `${w[i]}`.replace('-', '−')).join(' ') + ` = ${signed(total(w, c))}`;

  const later = (f, ms) => timers.push(setTimeout(f, ms));
  function stop() { timers.forEach(clearTimeout); timers = []; running = false; }
  function deal() {
    let next = card; while (next === card) next = CARDS[Math.floor(Math.random() * CARDS.length)];
    card = next; dealt++; label = ''; changed = false; if (inside) said = '';
  }
  function fresh() {
    stop();
    // start from random numbers that sort about half the cards, like a coin toss
    let start; do start = newWeights(); while (score(start) < 4 || score(start) > 7);
    w = start; count = 0; deal(); said = '';
  }
  // the machine guesses, and only the label it is given (true or not) decides whether it changes
  function give(as) {
    if (label) return;
    label = as; said = ''; count++;
    const quick = running;
    later(() => { sum = adding(card); said = guess(w, card); }, quick ? 60 : 450);
    later(() => { changed = said !== label; w = learn(w, card, label); }, quick ? 160 : 1100);
    if (quick) later(() => done ? stop() : (deal(), give(card.side)), 420);
    else if (!inside) later(() => { if (!done) deal(); }, 2300);
  }
  function rest() { stop(); running = true; deal(); give(card.side); }
  function pause() { stop(); deal(); said = ''; }

  // L, R and N (next card) press the buttons (the arrow keys turn the slides), but only for the piece the reader is looking at
  function key(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.closest?.('input, textarea, select')) return;
    const as = { l: 'left', r: 'right' }[e.key.toLowerCase()];
    const next = e.key.toLowerCase() === 'n' && inside && said;
    if (running || (done && said) || !(next || (as && !label))) return;
    const b = teach.getBoundingClientRect();
    if (teach.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2))) next ? deal() : give(as);
  }

  let ready = false;
  $effect(() => onSlide(box, { enter() { if (!ready) { ready = true; fresh(); } }, leave() { if (timers.length && !done) pause(); } }));
  $effect(() => { if (!box.closest('.col')) untrack(fresh); return stop; });   // in a deep-dive note there is no slide to arrive on
</script>

<svelte:window onkeydown={key} />

{#snippet chip(side)}<b class="chip {side}">{cap(side)}</b>{/snippet}

<div class="pc" class:inside bind:this={box}>
  <div class="stage">
    {#if !inside}
      <div>
        {#key dealt}<div class="card fresh" role="img" aria-label={`A card with a mark on the ${card.side}`}><i class="mark {label}" style={at}></i></div>{/key}
        <p class="cap">The card</p>
      </div>
      <div class="wire {label}" class:on={label} aria-hidden="true"><svg viewBox="0 0 10 10"><path d="M1 5h8M6 2l3 3-3 3" /></svg></div>
    {/if}
    <div>
      <div class="card map" class:hit={said && !correct && !changed} role="img" aria-label={inside ? `A card with a mark on the ${card.side}, and the machine's numbers` : `The machine now gets ${score(w)} of ${CARDS.length} places right`}>
        {#if inside}
          <i class="mark {label}" style={at}></i>
          {#each w as v, i}<span class="num" class:neg={v < 0} class:pos={v > 0} class:marked={card.cells.includes(i)} class:pop={changed && card.cells.includes(i)}>{signed(v)}</span>{/each}
        {:else}
          {#each CARDS as c, i}<span class="cell {guess(w, c)}" class:look={label && i === place}></span>{/each}
        {/if}
      </div>
      <p class="cap legend">{inside ? "The machine's numbers:" : 'The machine says:'} <span class="keys"><span class="key left">{inside ? 'pulls left' : 'left'}</span><span class="key right">{inside ? 'pulls right' : 'right'}</span></span></p>
    </div>
  </div>

  <p class="say" aria-live={running ? 'off' : 'polite'}>
    {#if done && !running && said}
      <b>It found the rule</b> after {count} {count === 1 ? 'label' : 'labels'}.
    {:else if said}
      {#if inside}<span class="sum">{sum}</span>{/if}
      It guessed {@render chip(said)}
      {#if correct}<b class="good">✓</b> Nothing to change.{:else}<b class="bad">✗</b> {inside ? `So these four go ${label === 'right' ? 'up' : 'down'} by ${STEP}.` : 'So it changes.'}{/if}
    {:else if count}
      {label ? 'It looks at the same place…' : 'Next card.'}
    {:else}
      It starts with random answers.
    {/if}
  </p>

  <div class="teach" bind:this={teach}>
  <p class="ask">{#if done && !running && said}You gave it labels, never the rule.{:else if inside && said && !running}See the sum, then take the next card.{:else}<b>Teach it:</b> which side is the mark on?{/if}</p>
  <div class="go">
    {#if done && !running && said}
      <button class="btn quiet" onclick={fresh}>Start over</button>
    {:else if running}
      <button class="btn quiet" onclick={pause}>Pause</button>
    {:else if inside && said}
      <button class="btn quiet" onclick={deal} aria-keyshortcuts="N">Next card <kbd aria-hidden="true">N</kbd></button>
    {:else}
      <button class="btn side left" class:hint={!count} disabled={!!label} onclick={() => give('left')} aria-keyshortcuts="L">Left <kbd aria-hidden="true">L</kbd></button>
      <button class="btn side right" class:hint={!count} disabled={!!label} onclick={() => give('right')} aria-keyshortcuts="R">Right <kbd aria-hidden="true">R</kbd></button>
    {/if}
    {#if count && !done && !running}<button class="btn plain" onclick={rest}>Do the rest</button>{/if}
  </div>
  </div>
</div>

<style>
  .pc { max-width: 560px; }
  .left { --c: var(--left); } .right { --c: var(--right); }
  :global(.detail) .pc { margin: 8px 0 28px; }
  /* the only place to press: a panel with raised, outlined buttons, so they don't look like the solid blocks above */
  .teach { padding: 14px 16px 16px; border-radius: 14px; background: color-mix(in srgb, var(--ink) 5%, transparent); }
  .ask { margin: 0 0 10px; font-size: clamp(16px, 1.5vw, 19px); line-height: 1.35; color: var(--ink-2); }
  .ask b { font-weight: 600; color: var(--ink); }
  .stage { display: grid; grid-template-columns: 1fr 28px 1fr; gap: 8px; }
  .inside .stage { grid-template-columns: 1fr; }
  .card { position: relative; aspect-ratio: 1.5; border-radius: 10px; background: var(--sheet); overflow: hidden; box-shadow: inset 0 0 0 1px var(--accent-2); }
  .inside .card { aspect-ratio: 2.2; }
  .card::after { content: ""; position: absolute; inset: 0 auto 0 50%; border-left: 1px dashed var(--accent-2); }
  .map { display: grid; grid-template-columns: repeat(6, 1fr); grid-template-rows: repeat(4, 1fr); }
  .pc:not(.inside) .map { grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(3, 1fr); }
  .cell { margin: 5px; border-radius: 4px; background: var(--c); transition: background-color .5s ease; }
  .cell.look { outline: 3px solid var(--ink); outline-offset: 1px; animation: look .45s ease both; }
  .mark { position: absolute; width: 25%; height: 33.34%; padding: 5px; }
  .inside .mark { width: 33.34%; height: 50%; }
  .mark { background: var(--c, var(--ink)); background-clip: content-box; transition: background-color .25s ease; }
  .num { position: relative; z-index: 1; place-self: center; font-size: clamp(15px, 1.5vw, 19px); font-weight: 600; font-variant-numeric: tabular-nums; color: var(--muted); }
  .neg { color: var(--left); } .pos { color: var(--right); }
  .num.marked { color: var(--sheet); }
  .num.pop { animation: pop .6s ease; }
  .cap { margin: 8px 0 0; font-size: 14px; line-height: 1.3; color: var(--muted); }
  .legend { display: flex; flex-wrap: wrap; gap: 2px 12px; }
  .keys { display: inline-flex; gap: 12px; }
  .key { display: inline-flex; align-items: center; gap: 6px; color: var(--ink-2); }
  .key::before { content: ""; width: 12px; height: 12px; border-radius: 3px; background: var(--c); }
  .wire { height: 28px; align-self: center; margin-bottom: 26px; color: var(--accent-2); }
  .wire svg { width: 100%; height: 100%; fill: none; stroke: currentColor; stroke-width: 1; stroke-linecap: round; stroke-linejoin: round; transition: color .2s; }
  .wire.on { color: var(--c); }
  .wire.on svg { animation: send .45s ease; }
  .fresh { animation: deal .35s ease both; }
  .hit { animation: shake .4s ease; }
  .say { min-height: 1.45em; margin: 12px 0 12px; font-size: clamp(16px, 1.5vw, 19px); line-height: 1.45; color: var(--ink-2); }
  .say b { font-weight: 600; }
  .say .sum { display: block; font-weight: 600; color: var(--ink); font-variant-numeric: tabular-nums; }
  .chip { display: inline-block; padding: 0 .55em; border-radius: 99px; background: var(--c); color: var(--sheet); }
  .good { color: var(--ok); } .bad { color: var(--nope); }
  .go { display: flex; gap: 10px; flex-wrap: wrap; }
  .side { gap: 8px; min-width: 112px; justify-content: center; background: var(--sheet); color: var(--c); font-weight: 600; border: 2px solid var(--c); border-radius: 12px; box-shadow: 0 3px 0 var(--c); transition: transform .1s, box-shadow .1s; }
  kbd { padding: 2px 6px; border: 1px solid currentColor; border-radius: 5px; font: 600 12px/1.2 var(--body); opacity: .75; }
  @media (hover: none) { kbd { display: none; } }
  .side:hover:not(:disabled) { background: color-mix(in srgb, var(--c) 12%, var(--sheet)); }
  .side:active:not(:disabled) { transform: translateY(3px); box-shadow: none; }
  .side:disabled { opacity: .4; cursor: default; }
  .hint { animation: hint 1.8s ease-in-out infinite; }
  .hint.right { animation-delay: .9s; }
  .plain { background: none; color: var(--accent); padding-inline: 10px; }
  .quiet { background: var(--sheet); color: var(--accent); box-shadow: inset 0 0 0 1px var(--line); }
  @keyframes deal { from { opacity: 0; transform: translateY(-14px) rotate(-2deg); } }
  @keyframes send { from { transform: translateX(-14px); opacity: .2; } }
  @keyframes look { from { transform: scale(1.5); } }
  @keyframes shake { 25% { transform: translateX(-5px); } 50% { transform: translateX(5px); } 75% { transform: translateX(-3px); } }
  @keyframes pop { 40% { transform: scale(1.5); } }
  @keyframes hint { 0%, 100% { box-shadow: 0 3px 0 var(--c); } 40% { box-shadow: 0 3px 0 var(--c), 0 0 0 7px color-mix(in srgb, var(--c) 28%, transparent); } }
  @media (max-width: 760px) { .stage { grid-template-columns: 1fr 20px 1fr; gap: 6px; } .cap { font-size: 13px; margin-top: 6px; } .say { margin: 8px 0; font-size: 16px; } .teach { padding: 10px 10px 13px; } .ask { margin-bottom: 8px; font-size: 15px; } .go { gap: 6px; } .btn { padding-inline: 12px; } .side { min-width: 80px; padding-inline: 8px; gap: 6px; } .plain { padding-inline: 4px; font-size: 15px; } }
  @media (prefers-reduced-motion: reduce) { .pc :is(*, ::before) { animation: none; transition: none; } }
</style>
