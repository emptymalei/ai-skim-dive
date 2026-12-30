<script>
  // Guess the next word, the way a language model is trained: the text itself holds the right answer.
  //   ::: next-word
  //   :::
  // Keys 1, 2 and 3 pick a word, N goes on. Each step hides the word after `text`; `right` is what the text says.
  import { onSlide } from '../lib/slide.js';

  const STEPS = [
    { text: 'The cat sat on the', options: ['because', 'mat', 'moon'], right: 'mat' },
    { text: 'The cat sat on the mat and watched the', options: ['bird', 'dog', 'yesterday'], right: 'bird' },
    { text: 'The cat sat on the mat and watched the bird fly', options: ['mat', 'the', 'away'], right: 'away' },
  ];
  let box, panel;
  let n = $state(0), picked = $state('');
  const step = $derived(STEPS[n]);
  const correct = $derived(picked === step.right);
  const end = $derived(picked && n === STEPS.length - 1);

  const pick = word => { if (!picked) picked = word; };
  const next = () => { n = end ? 0 : n + 1; picked = ''; };
  function key(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.closest?.('input, textarea, select')) return;
    const word = step.options[+e.key - 1], on = e.key.toLowerCase() === 'n' && picked;
    if (!on && !(word && !picked)) return;
    const b = panel.getBoundingClientRect();
    if (panel.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2))) on ? next() : pick(word);
  }
  $effect(() => onSlide(box, { leave() { n = 0; picked = ''; } }));
</script>

<svelte:window onkeydown={key} />

<div class="nw" bind:this={box}>
  <p class="text">{step.text} {#if picked}<b class="word">{step.right}</b>{:else}<span class="gap"><span class="sr-only">hidden word</span></span>{/if}</p>
  <p class="say" aria-live="polite">
    {#if !picked}The next word is hidden.
    {:else if correct}<b class="good">✓</b> The text says “{step.right}”. Nothing to change.
    {:else}<b class="bad">✗</b> The text says “{step.right}”. So the machine adjusts.{/if}
  </p>
  <div class="panel" bind:this={panel}>
    <p class="ask">{#if end}Nobody labeled anything. The text did.{:else if picked}The answer was already in the text.{:else}<b>You are the machine:</b> what's next?{/if}</p>
    <div class="go">
      {#if picked}
        <button class="btn" onclick={next} aria-keyshortcuts="N">{end ? 'Start over' : 'Next word'} <kbd aria-hidden="true">N</kbd></button>
      {:else}
        {#each step.options as o, i (n + o)}<button class="btn" onclick={() => pick(o)} aria-keyshortcuts={`${i + 1}`}>{o} <kbd aria-hidden="true">{i + 1}</kbd></button>{/each}
      {/if}
    </div>
  </div>
</div>

<style>
  .nw { max-width: 560px; }
  .text { min-height: 4.2em; margin: 0; padding: clamp(14px, 2vw, 22px); border: 1px solid var(--accent-2); border-radius: 10px; background: var(--sheet); color: var(--ink); font-size: clamp(18px, 1.9vw, 24px); line-height: 1.45; }
  .gap { display: inline-block; width: 3.6em; height: 1.15em; vertical-align: -.2em; border-radius: 5px; background: color-mix(in srgb, var(--accent) 22%, transparent); animation: wait 1.8s ease-in-out infinite; }
  .word { padding: 0 .2em; border-radius: 5px; font-weight: 600; background: color-mix(in srgb, var(--accent) 22%, transparent); animation: show .4s ease both; }
  .say { min-height: 1.45em; margin: 12px 0; font-size: clamp(16px, 1.5vw, 19px); line-height: 1.45; color: var(--ink-2); }
  .good { color: var(--ok); } .bad { color: var(--nope); }
  .panel { padding: 14px 16px 16px; border-radius: 14px; background: color-mix(in srgb, var(--ink) 5%, transparent); }
  .ask { margin: 0 0 10px; font-size: clamp(16px, 1.5vw, 19px); line-height: 1.35; color: var(--ink-2); }
  .ask b { font-weight: 600; color: var(--ink); }
  .go { display: flex; flex-wrap: wrap; gap: 8px; }
  .btn { padding-inline: 14px; background: var(--sheet); color: var(--accent); font-weight: 600; border: 2px solid var(--accent); border-radius: 12px; box-shadow: 0 3px 0 var(--accent); }
  .btn:active { transform: translateY(3px); box-shadow: none; }
  kbd { margin-left: 4px; padding: 2px 6px; border: 1px solid currentColor; border-radius: 5px; font: 600 12px/1.2 var(--body); opacity: .75; }
  @media (hover: none) { kbd { display: none; } }
  @keyframes wait { 50% { opacity: .45; } }
  @keyframes show { from { opacity: 0; transform: translateY(-6px); } }
  @media (max-width: 760px) { .say { margin: 8px 0; font-size: 15px; } .panel { padding: 10px 10px 13px; } .ask { margin-bottom: 8px; font-size: 15px; } .btn { padding-inline: 10px; } .text { min-height: 0; padding: 12px 14px; } }
  @media (prefers-reduced-motion: reduce) { .nw * { animation: none; } }
  :global(.detail) .nw { margin: 8px 0 28px; }
</style>
