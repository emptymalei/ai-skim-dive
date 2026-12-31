<script>
  // A timeline with a small picture for each date. One line per date, the date in bold:
  //   ::: story-dates
  //   - **1956** A summer workshop gives AI its name
  //   :::
  // The first year in the bold part picks the picture (1956, 1958, 1966, 1970, 1995, 2012, 2017, 2021, 2022, 2023, 2026). Another year gets a plain dot.
  let { text = '' } = $props();
  const rows = $derived(text.split(/\r?\n/).map(l => l.match(/^\s*[-*]\s+\*\*(.+?)\*\*\s*(.*)$/)).filter(Boolean).map(m => ({ when: m[1], what: m[2], pic: m[1].match(/\d{4}/)?.[0] })));
  let list, seen = $state(-1);
  $effect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) seen = Math.max(seen, +e.target.dataset.i); }), { threshold: .5 });
    list.querySelectorAll('li').forEach(li => io.observe(li));
    return () => io.disconnect();
  });
</script>

<ol bind:this={list}>
  {#each rows as r, i}
    <li data-i={i} class:seen={i <= seen}>
      <svg viewBox="0 0 96 72" aria-hidden="true">
        {#if r.pic === '1956'}
          <rect class="sheet" x="14" y="6" width="68" height="60" rx="5" /><text x="48" y="35" class="big grow">AI</text><path class="soft" d="M26 46h44M26 54h30" />
        {:else if r.pic === '1958'}
          <rect class="sheet" x="4" y="16" width="40" height="40" rx="5" /><rect class="left grow" x="9" y="28" width="12" height="16" rx="2" />
          <rect class="sheet" x="52" y="16" width="40" height="40" rx="5" /><rect class="right grow two" x="75" y="28" width="12" height="16" rx="2" />
        {:else if r.pic === '1970'}
          <path class="soft" d="M6 62h84" /><path class="trace" pathLength="100" d="M8 50C16 14 24 10 30 24S38 56 46 56 56 18 64 20 72 56 88 56" />
        {:else if r.pic === '2012'}
          <path class="soft" d="M8 58h80" /><rect class="other up" x="18" y="14" width="24" height="44" rx="3" /><rect class="fill up two" x="54" y="31" width="24" height="27" rx="3" /><text x="30" y="70">26%</text><text x="66" y="70">16%</text>
        {:else if r.pic === '2017'}
          <rect class="other" x="4" y="46" width="18" height="10" rx="3" /><rect class="other" x="27" y="46" width="18" height="10" rx="3" /><rect class="other" x="50" y="46" width="18" height="10" rx="3" /><rect class="fill" x="73" y="46" width="18" height="10" rx="3" />
          <path class="trace thin" pathLength="100" d="M82 42C74 2 21 2 13 42" /><path class="trace thin" pathLength="100" d="M82 42C76 16 42 16 36 42" /><path class="trace thin" pathLength="100" d="M82 42C78 28 63 28 59 42" />
        {:else if r.pic === '2022'}
          <rect class="sheet" x="28" y="3" width="40" height="66" rx="7" /><rect class="fill grow" x="42" y="14" width="20" height="10" rx="5" /><rect class="other grow two" x="34" y="30" width="26" height="22" rx="5" /><path class="soft" d="M42 62h12" />
        {:else if r.pic === '1966'}
          <path class="soft" d="M6 64h84" /><rect class="other" x="66" y="42" width="20" height="22" rx="2" /><rect class="sheet" x="20" y="26" width="30" height="26" rx="4" /><rect class="fill grow" x="27" y="12" width="20" height="11" rx="3" /><circle class="fill" cx="27" cy="57" r="6" /><circle class="fill" cx="43" cy="57" r="6" />
        {:else if r.pic === '1995'}
          <path class="sheet" d="M48 16C36 8 20 8 10 12v46c10-4 26-4 38 4 12-8 28-8 38-4V12c-10-4-26-4-38 4z" /><path class="soft" d="M48 16v46M20 24q10-2 19 2M20 34q10-2 19 2" /><circle class="fill grow" cx="67" cy="33" r="8" />
        {:else if r.pic === '2021'}
          <rect class="sheet" x="8" y="8" width="80" height="54" rx="6" /><path class="soft" d="M8 20h80M18 32h26M18 42h20" /><circle class="trace" pathLength="100" cx="62" cy="38" r="10" /><path class="trace" pathLength="100" d="M69 46l9 9" />
        {:else if r.pic === '2023'}
          <path class="trace" pathLength="100" d="M70 24A26 26 0 1 0 74 42" /><path class="fill" d="M62 27l14 4 1-15z" /><text x="48" y="42" class="big grow">?</text>
        {:else if r.pic === '2026'}
          <rect class="sheet" x="14" y="6" width="68" height="60" rx="5" />{#each [18, 34, 50] as y, k}<path class={`trace thin ${k ? 'two' : ''}`} pathLength="100" d={`M24 ${y + 1}l4 4 8-9`} /><path class="soft" d={`M44 ${y}h28`} />{/each}
        {:else}<circle class="fill" cx="48" cy="36" r="6" />{/if}
      </svg>
      <p><b>{r.when}</b>{r.what}</p>
    </li>
  {/each}
</ol>

<style>
  ol { position: relative; list-style: none; margin: 8px 0 32px; padding: 0; }
  li { position: relative; display: grid; grid-template-columns: 104px 1fr; gap: 20px; align-items: center; margin: 0 !important; padding: 12px 0; }
  li + li::before { content: ''; position: absolute; left: 51px; top: -9px; width: 2px; height: 18px; border-radius: 1px; background: var(--line); }
  svg { width: 104px; height: 78px; }
  p { margin: 0 !important; line-height: 1.4; text-wrap: pretty; }
  p b { display: block; margin-bottom: 2px; font-weight: 600; color: var(--accent); font-variant-numeric: tabular-nums; }
  text { font: 600 10.5px/1 var(--body); fill: var(--ink-2); text-anchor: middle; } .big { font-size: 24px; fill: var(--accent); }
  .sheet { fill: var(--sheet); stroke: var(--accent-2); stroke-width: 1.5; }
  .soft { fill: none; stroke: var(--accent-2); stroke-width: 2; stroke-linecap: round; }
  .fill { fill: var(--accent); } .other { fill: var(--accent-2); } .left { fill: var(--left); } .right { fill: var(--right); }
  .trace { fill: none; stroke: var(--accent); stroke-width: 3.5; stroke-linecap: round; } .thin { stroke-width: 2; }
  @media (prefers-reduced-motion: no-preference) {
    .grow { transform-box: fill-box; transform-origin: center; transform: scale(0); transition: transform .5s cubic-bezier(.3, 1.4, .5, 1) .2s; }
    .up { transform-box: fill-box; transform-origin: bottom; transform: scaleY(0); transition: transform .7s ease .2s; }
    .two { transition-delay: .6s; }
    .trace { stroke-dasharray: 100 100; stroke-dashoffset: 100; transition: stroke-dashoffset 1.4s ease .2s; }
    .seen .grow, .seen .up { transform: none; } .seen .trace { stroke-dashoffset: 0; }
  }
</style>
