<script>
  // The ImageNet contest: how often the winner of each year was wrong. Every bar carries its value.
  //   ::: contest-errors
  //   :::
  // Top-5 error of the winning entry trained on the contest's own data: https://arxiv.org/abs/1409.0575
  const rows = [{ y: 2010, v: 28.2 }, { y: 2011, v: 25.8 }, { y: 2012, v: 16.4, net: true }, { y: 2013, v: 11.7, net: true }, { y: 2014, v: 6.7, net: true }];
  const MAX = 28.2;
</script>

<figure>
  <figcaption>How often the winner was wrong</figcaption>
  <p><i></i>Other methods <i class="net"></i>Neural networks</p>
  <ol>
    {#each rows as r}
      <li><b>{Math.round(r.v)}%</b><i class:net={r.net} style:height={`calc((100% - 62px) * ${r.v / MAX})`}></i><span>{r.y}</span></li>
    {/each}
  </ol>
</figure>

<style>
  figure { margin: 0; max-width: 540px; }
  figcaption { font-size: 16px; font-weight: 500; }
  ol { list-style: none; display: flex; align-items: flex-end; gap: clamp(10px, 1.6vw, 22px); height: clamp(210px, 38vh, 340px); margin: 6px 0 0; padding: 0; font-size: 15px; }
  li { flex: 1; height: 100%; display: flex; flex-direction: column; justify-content: flex-end; align-items: stretch; text-align: center; margin: 0; }
  li b { font-size: clamp(17px, 1.7vw, 24px); font-weight: 600; line-height: 32px; font-variant-numeric: tabular-nums; }
  li i { border-radius: 4px 4px 0 0; background: var(--accent-2); }
  li span { line-height: 29px; border-top: 1px solid var(--line); margin-right: calc(-1 * clamp(10px, 1.6vw, 22px)); padding-right: clamp(10px, 1.6vw, 22px); color: var(--muted); font-variant-numeric: tabular-nums; }
  li:last-child span { margin-right: 0; padding-right: 0; }
  p { display: flex; align-items: center; gap: 8px; margin: 4px 0 0; font-size: 14px; color: var(--muted); }
  p i { width: 12px; height: 12px; border-radius: 3px; background: var(--accent-2); }
  p i + i, p .net { margin-left: 12px; }
  figure .net { background: var(--accent); }
  @media (max-width: 760px) { ol { height: 205px; } }
</style>
