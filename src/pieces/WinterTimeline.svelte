<script>
  // AI from 1956 to 2012, drawn to scale from top to bottom: funded years are solid, the two winters are pale.
  //   ::: winter-timeline
  //   :::
  // The winters' dates are approximate: https://en.wikipedia.org/wiki/AI_winter
  const FROM = 1956, TO = 2014, span = TO - FROM;
  const at = y => `${(y - FROM) / span * 100}%`;
  const winters = [{ from: 1974, to: 1980 }, { from: 1987, to: 2000 }];
  const items = [
    { y: 1956, when: '1956', what: 'Big plans, and money to try' },
    { y: 1974, when: '1974', what: 'First winter: funding is cut', cold: true },
    { y: 1980, when: '1980', what: 'Boom in written rules' },
    { y: 1987, when: '1987', what: 'Second winter: the rules break too easily', cold: true },
    { y: 2000, when: '2000s', what: 'Learning from data spreads quietly' },
    { y: 2012, when: '2012', what: 'A neural network wins a photo contest: 16% mistakes, the runner-up 26%' },
  ];
</script>

<div class="tl">
  <div class="bar" aria-hidden="true">
    {#each winters as w}<i style:top={at(w.from)} style:height={`${(w.to - w.from) / span * 100}%`}></i>{/each}
  </div>
  <ol>
    {#each items as i}<li class:cold={i.cold} style:top={at(i.y)}><b>{i.when}</b><span>{i.what}</span></li>{/each}
  </ol>
</div>

<style>
  .tl { position: relative; height: clamp(300px, 46vh, 440px); max-width: 520px; margin-bottom: 44px; }
  .bar { position: absolute; left: 0; top: 0; bottom: 0; width: 10px; border-radius: 5px; background: var(--accent); overflow: hidden; }
  .bar i { position: absolute; left: 0; width: 100%; background: var(--line); border-block: 2px solid var(--face); }
  ol { list-style: none; margin: 0; padding: 0; height: 100%; font-size: clamp(15px, 1.35vw, 19px); line-height: 1.3; }
  li { position: absolute; left: 26px; right: 0; display: grid; grid-template-columns: 4em 1fr; margin: 0; color: var(--face-ink); }
  b { font-weight: 600; font-variant-numeric: tabular-nums; }
  .cold, .cold b { color: var(--muted); }
  @media (max-width: 760px) { .tl { height: 238px; margin-bottom: 62px; } }
</style>
