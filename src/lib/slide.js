// For pieces: know when the reader arrives on, or leaves, the slide your piece sits on.
//
//   import { onSlide } from '../lib/slide.js';
//   let box;                                   // bind:this={box} on any element of the piece
//   $effect(() => onSlide(box, { enter() { ... }, leave() { ... } }));
//
// enter also runs right away if the reader is already on the slide. Returns a function that stops listening.
export function onSlide(node, { enter, leave } = {}) {
  const col = node?.closest('.col');
  if (!col) return () => {};
  const e = () => enter?.(), l = () => leave?.();
  col.addEventListener('slide:enter', e);
  col.addEventListener('slide:leave', l);
  if (col.classList.contains('here')) e();
  return () => { col.removeEventListener('slide:enter', e); col.removeEventListener('slide:leave', l); };
}
// true when the piece sits in the details under a slide, false when it is on the slide itself
export const inDetails = node => !!node?.closest('.detail');
