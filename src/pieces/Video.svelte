<script>
  // An animation made somewhere else (Manim, After Effects, Keynote, a screen recording), embedded as a file.
  // It plays, muted, when the reader arrives on the slide and pauses when they leave. Tap it to pause or play.
  //   ::: video src="../../media/adam-banana.mp4" poster="../../media/adam-banana.jpg"
  //   A caption, as plain text, goes here. It is optional.
  //   :::
  // Settings: src (an .mp4 or .webm in public/media/; a .gif, .webp or .svg animation also works), poster (a still shown
  // before it loads), loop (true unless loop=false), controls (true to show the browser's own controls), alt (for screen readers),
  // dark (what to do in dark mode: dim, the default, softens it a little; invert turns a chart drawn on white into one
  // drawn on black, keeping its colours; none leaves it as it is).
  // Paths are written like picture paths: from the page's address, so a slide starts them with ../../media/.
  import { onSlide } from '../lib/slide.js';

  let { src, poster = null, loop = true, controls = false, alt = '', text = '', dark = 'dim' } = $props();
  const still = /\.(gif|webp|svg|png|apng)$/i.test(src || '');
  const looping = loop !== false && loop !== 'false';
  const showControls = controls === true || controls === 'true';

  let box, video;
  let paused = $state(true);
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  $effect(() => onSlide(box, {
    enter() { if (video && !reduce) video.play().catch(() => {}); },
    leave() { video?.pause(); },
  }));
  function toggle() { if (!video || showControls) return; video.paused ? video.play().catch(() => {}) : video.pause(); }
</script>

<figure class="vid" data-dark={dark} bind:this={box}>
  {#if still}
    <img {src} alt={alt} />
  {:else}
    <!-- svelte-ignore a11y_media_has_caption -->
    <video bind:this={video} {src} {poster} muted playsinline preload="metadata" loop={looping} controls={showControls}
      aria-label={alt || null} onclick={toggle} onplay={() => paused = false} onpause={() => paused = true}></video>
    {#if !showControls}
      <button class="pp" onclick={toggle} aria-label={paused ? 'Play' : 'Pause'}>
        {#if paused}<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>{:else}<svg viewBox="0 0 24 24"><rect x="6.5" y="5" width="4" height="14" /><rect x="13.5" y="5" width="4" height="14" /></svg>{/if}
      </button>
    {/if}
  {/if}
  {#if text}<figcaption>{text}</figcaption>{/if}
</figure>

<style>
  .vid { position: relative; margin: 0; width: 100%; }
  video, img { display: block; width: 100%; height: auto; border: 1px solid var(--line); border-radius: var(--radius); background: var(--sheet); }
  video { cursor: pointer; }
  /* dark mode: soften the picture, or turn a white chart black (the hue turn keeps its colours) */
  :global(:root[data-theme=dark]) .vid[data-dark=dim] :is(video, img) { filter: brightness(.86); }
  :global(:root[data-theme=dark]) .vid[data-dark=invert] :is(video, img) { filter: invert(.92) hue-rotate(180deg); border-color: var(--line); }
  .pp { position: absolute; right: 10px; top: 10px; width: 36px; height: 36px; border: 1px solid var(--line); border-radius: 50%; background: color-mix(in srgb, var(--sheet) 88%, transparent); color: var(--ink); display: grid; place-items: center; padding: 0; cursor: pointer; }
  .pp svg { width: 16px; height: 16px; fill: currentColor; }
  figcaption { margin-top: 10px; font-size: 13px; line-height: 1.45; color: var(--muted); }
</style>
