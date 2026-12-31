<script>
  // One round of the ImageNet contest. The reader is the judge: is the right name among the program's five guesses?
  //   ::: contest-round
  //   :::
  // The photos and guesses are made-up examples. The last step, 26 mistakes in 100, is the winner of 2011: https://arxiv.org/abs/1409.0575
  import { onSlide } from '../lib/slide.js';

  const ROUNDS = [
    { pic: 'fruit', label: 'strawberry', guesses: ['apple', 'strawberry', 'orange', 'lemon', 'fig'] },
    { pic: 'dog', label: 'beagle', guesses: ['basset', 'bloodhound', 'foxhound', 'dalmatian', 'tennis ball'] },
  ];
  const WRONG = 26;
  let box;
  let n = $state(0), said = $state('');
  const r = $derived(ROUNDS[n]);
  const hit = $derived(r ? r.guesses.indexOf(r.label) : -1);
  const truth = $derived(hit >= 0 ? 'right' : 'mistake');
  const next = () => { n = (n + 1) % (ROUNDS.length + 1); said = ''; };
  $effect(() => onSlide(box, { leave() { n = 0; said = ''; } }));
</script>

<div class="cr" bind:this={box}>
  {#if r}
    {#key n}
      <div class="round">
        <figure>
          <svg viewBox="0 0 120 104" role="img" aria-label={r.pic === 'fruit' ? 'A photo of a strawberry and an apple' : 'A photo of a dog'}>
            {#if r.pic === 'fruit'}
              <rect width="120" height="104" fill="#dfe6f5" /><path d="M0 76h120v28H0z" fill="#c3cde6" />
              <path d="M78 34c9-7 29-4 29 17s-15 34-22 34c-4 0-5-2-9-2s-5 2-9 2c-7 0-20-14-20-34s20-24 31-17z" fill="#8fb35a" /><path d="M78 34c0-8 3-13 8-16" fill="none" stroke="#6b4a2b" stroke-width="3" stroke-linecap="round" />
              <path d="M36 46c14-6 26 1 24 14-2 15-15 31-24 31S14 75 12 60c-2-13 10-20 24-14z" fill="#d6453d" /><path d="M36 48c-7 3-14 2-18-3 6 1 9-1 12-4 2 1 4 1 6-3 2 4 4 4 6 3 3 3 6 5 12 4-4 5-11 6-18 3z" fill="#4c8a3f" />
              {#each [[24, 58], [36, 57], [48, 58], [30, 67], [42, 67], [36, 77]] as [x, y]}<ellipse cx={x} cy={y} rx="1.4" ry="2" fill="#ffe3a3" />{/each}
            {:else}
              <rect width="120" height="104" fill="#dbe9dc" /><path d="M0 82h120v22H0z" fill="#b4cfb4" />
              <path d="M38 104c0-22 10-30 22-30s22 8 22 30z" fill="#fff" />
              <ellipse cx="60" cy="48" rx="25" ry="27" fill="#c98544" /><path d="M60 22c-6 10-6 18-7 26-9 4-10 20 7 24 17-4 16-20 7-24-1-8-1-16-7-26z" fill="#fff" />
              <path d="M38 26c-14 0-20 18-16 38 2 9 14 7 14-3zM82 26c14 0 20 18 16 38-2 9-14 7-14-3z" fill="#7d4a20" />
              <circle cx="49" cy="44" r="3.4" fill="#1c2540" /><circle cx="71" cy="44" r="3.4" fill="#1c2540" /><ellipse cx="60" cy="56" rx="6" ry="4.4" fill="#1c2540" /><path d="M60 60v5m-7 1q7 5 14 0" fill="none" stroke="#1c2540" stroke-width="1.8" stroke-linecap="round" />
            {/if}
          </svg>
          <figcaption>Right answer<b>{r.label}</b></figcaption>
        </figure>
        <div>
          <p class="h">Its five guesses</p>
          <ol>{#each r.guesses as g, i}<li style:--d={`${.35 + i * .3}s`} class:hit={said && i === hit} class:miss={said && hit < 0}><span>{i + 1}</span>{g}{#if said && i === hit}<i>✓</i>{/if}</li>{/each}</ol>
        </div>
      </div>
    {/key}
    <div class="panel">
      <p aria-live="polite">
        {#if !said}<b>You are the judge:</b> does this count as right, or as a mistake?
        {:else if truth === 'right'}<b>{said === truth ? 'Yes.' : 'Look again.'}</b> “{r.label}” is among the five, so it counts as right.
        {:else}<b>{said === truth ? 'Yes.' : 'Look again.'}</b> “{r.label}” is not among the five, so it is a mistake.{/if}
      </p>
      <div class="go">
        {#if said}<button class="btn" onclick={next}>{n === ROUNDS.length - 1 ? 'See the score' : 'Next photo'}</button>
        {:else}<button class="btn" onclick={() => said = 'right'}>Right</button><button class="btn" onclick={() => said = 'mistake'}>A mistake</button>{/if}
      </div>
    </div>
  {:else}
    <div class="score">
      <p class="h">Best program of 2011, per 100 photos</p>
      <div class="grid" role="img" aria-label={`${100 - WRONG} right, ${WRONG} mistakes`}>{#each Array(100) as _, i}<i class:bad={i >= 100 - WRONG} style:--d={`${i * .012}s`}></i>{/each}</div>
      <p class="key"><i></i>{100 - WRONG} right <i class="bad"></i>{WRONG} mistakes</p>
    </div>
    <div class="panel">
      <p><b>The exam had 100,000 photos.</b> The smallest share of mistakes wins.</p>
      <div class="go"><button class="btn" onclick={next}>Start over</button></div>
    </div>
  {/if}
</div>

<style>
  .cr { max-width: 540px; }
  .round { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: 18px; align-items: start; min-height: 226px; }
  figure { margin: 0; } svg { display: block; width: 100%; height: auto; border-radius: 10px; }
  figcaption { margin-top: 8px; font-size: 14px; line-height: 1.3; color: var(--muted); } figcaption b { display: block; font-size: 17px; }
  .h { margin: 0 0 6px; font-size: 14px; line-height: 1.3; color: var(--muted); }
  ol { list-style: none; margin: 0; padding: 0; font-size: 16px; line-height: 1.3; color: var(--face-ink); }
  li { display: flex; align-items: center; gap: 10px; margin: 0 !important; padding: 7px 8px; border-radius: 8px; animation: arrive .4s ease var(--d) both; transition: background .3s, opacity .3s; }
  li span { width: 1em; font-size: 13px; color: var(--muted); font-variant-numeric: tabular-nums; }
  li i { margin-left: auto; font-style: normal; font-weight: 600; color: var(--ok); }
  .hit { background: color-mix(in srgb, var(--ok) 18%, transparent); font-weight: 600; } .miss { opacity: .55; }
  .panel { margin-top: 12px; padding: 14px 16px 16px; border-radius: 14px; background: color-mix(in srgb, var(--ink) 5%, transparent); }
  .panel p { margin: 0 0 10px; min-height: 2.7em; font-size: clamp(15px, 1.4vw, 18px); line-height: 1.35; color: var(--ink-2); }
  .go { display: flex; gap: 8px; }
  .btn { padding-inline: 16px; background: var(--sheet); color: var(--accent); font-weight: 600; border: 2px solid var(--accent); border-radius: 12px; box-shadow: 0 3px 0 var(--accent); }
  .btn:active { transform: translateY(3px); box-shadow: none; }
  .score { min-height: 226px; }
  .grid { display: grid; grid-template-columns: repeat(20, 1fr); gap: clamp(4px, .5vw, 7px); margin: 12px 0; }
  .grid i { aspect-ratio: 1; border-radius: 3px; background: var(--accent-2); opacity: .55; animation: pop .3s ease var(--d) both; }
  .grid .bad, .key .bad { background: var(--nope); opacity: 1; }
  .key { display: flex; align-items: center; gap: 8px; margin: 0; font-size: 16px; color: var(--face-ink); }
  .key i { width: 12px; height: 12px; border-radius: 3px; background: var(--accent-2); opacity: .55; } .key .bad { margin-left: 14px; }
  @keyframes arrive { from { opacity: 0; transform: translateX(-10px); } }
  @keyframes pop { from { opacity: 0; transform: scale(.3); } }
  @media (max-width: 760px) { .round { gap: 14px; margin-top: -4px; min-height: 178px; } figure { max-width: 200px; } .score { min-height: 176px; } li { padding: 5px 6px; font-size: 15px; } .panel { padding: 10px 12px 13px; } .btn { min-height: 44px; } }
  @media (prefers-reduced-motion: reduce) { .cr * { animation: none; } }
</style>
