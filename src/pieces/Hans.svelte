<script>
  // The counting horse. In a slide file:
  //   ::: hans sum="3 + 4" answer=7 mode=tally    Hans taps to the answer by himself when the slide arrives
  //   ::: hans sum="5 + 3" answer=8               you ask, Hans taps, you press Nod to stop him
  //   ::: hans sum="9 + 4" answer=13 mode=blind   the card is face down: you nod without knowing the answer
  import { onSlide } from '../lib/slide.js';

  let { sum = '3 + 4', answer = 7, mode = 'ask' } = $props();
  const blind = mode === 'blind';

  let box;
  let width = $state(300);
  let n = $state(0);            // taps so far
  let state = $state('idle');   // idle | counting | stopped | ranOut
  let timer;

  // chalk tally marks: groups of five, with a little hand-drawn wobble
  const marks = $derived.by(() => {
    const gw = 62, per = Math.max(1, Math.floor((width - 36) / gw)), h = 46, top = 66;
    let seed = 7; const out = [];
    for (let i = 0; i < n; i++) {
      const g = Math.floor(i / 5), k = i % 5, row = Math.floor(g / per), c = g % per, x0 = 22 + c * gw, y0 = top + row * (h + 14);
      seed = seed * 16807 % 2147483647; const j = (seed % 7) - 3;
      out.push(k < 4 ? { x1: x0 + k * 11 + j * .4, y1: y0 + j * .5, x2: x0 + k * 11 - j * .3, y2: y0 + h }
                     : { x1: x0 - 6, y1: y0 + h - 8 + j, x2: x0 + 40, y2: y0 + 8 });
    }
    return out;
  });

  function count(every, limit, then) {
    clearInterval(timer); n = 0; state = 'counting';
    timer = setInterval(() => { n++; if (n >= limit) { clearInterval(timer); state = then; } }, every);
  }
  function press() {
    if (state === 'counting') { clearInterval(timer); state = 'stopped'; }
    else count(600, blind ? 24 : answer + 6, 'ranOut');
  }

  let played = false;
  $effect(() => onSlide(box, {
    enter() { if (mode === 'tally' && !played) { played = true; count(480, answer, 'stopped'); } },
    leave() { if (mode !== 'tally' && state === 'counting') { clearInterval(timer); state = 'idle'; n = 0; } },
  }));
</script>

<div class="hans" bind:this={box}>
  <div class="board" bind:clientWidth={width}>
    <span class="sum">{blind ? (state === 'stopped' || state === 'ranOut' ? `${sum} = ${answer}` : '? + ?') : sum}</span>
    <svg aria-hidden="true">
      <g stroke="currentColor" stroke-width="3" stroke-linecap="square">
        {#each marks as m}<line x1={m.x1} y1={m.y1} x2={m.x2} y2={m.y2} />{/each}
      </g>
    </svg>
    <span class="num">{n || ''}</span>
  </div>

  {#if mode !== 'tally'}
    <p class="say" aria-live="polite">
      {#if state === 'counting'}
        Hans is counting…
      {:else if blind && state === 'ranOut'}
        The card said {sum}. Hans tapped <b>{n}</b> times and showed no sign of stopping. Without a signal from you, he had no idea when to stop.
      {:else if blind && state === 'stopped' && n === answer}
        The card said {sum}. Hans stopped at <b>{n}</b>. A lucky hit: you happened to nod on the answer.
      {:else if blind && state === 'stopped'}
        The card said {sum}. The answer was {answer}. Hans stopped at <b>{n}</b>, because that is when you nodded.
      {:else if state === 'ranOut'}
        Hans went past the answer and kept tapping, as if he was waiting for something. Ask again, and nod when he reaches it.
      {:else if state === 'stopped' && n === answer}
        <b>{n}.</b> Correct. Now go to the next slide.
      {:else if state === 'stopped'}
        Hans stopped at <b>{n}</b>. That is wrong. Ask again, and nod when he reaches the answer.
      {/if}
    </p>
    <button class="btn" onclick={press}>{state === 'counting' ? 'Nod' : state === 'idle' ? 'Ask Hans' : 'Ask again'}</button>
  {/if}
</div>

<style>
  /* the board is a counter display: a dark panel on the drawing grid, the sum as a label, the count as a reading */
  .board { background: var(--face-deep); border: 1px solid color-mix(in srgb, var(--face-ink) 28%, transparent); border-top: 3px solid var(--accent); border-radius: var(--radius); position: relative; height: min(46vh, 360px); min-height: 190px; color: var(--face-ink); color-scheme: dark;
    background-image: linear-gradient(to right, color-mix(in srgb, var(--face-ink) 6%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--face-ink) 6%, transparent) 1px, transparent 1px); background-size: 31px 31px; }
  svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .sum { position: absolute; left: 18px; top: 14px; font: 500 26px/1 var(--mono); letter-spacing: .02em; }
  .num { position: absolute; right: 18px; bottom: 10px; font: 600 64px/1 var(--head); font-stretch: 118%; letter-spacing: -.05em; font-variant-numeric: tabular-nums; color: var(--accent); }
  .say { min-height: 2.6em; font-size: clamp(17px, 1.8vw, 22px); margin: 14px 0 10px; }
  .say b { color: var(--accent); }
  :global(.detail) .hans { margin: 8px 0 12px; }
  :global(.detail) .board { height: 230px; }
  :global(.detail) .say b { color: var(--accent-ink); }
  @media (max-width: 760px) { .board { height: 200px; } }
</style>
