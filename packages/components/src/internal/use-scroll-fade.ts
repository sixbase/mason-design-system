import { useEffect } from 'react';
import type { RefObject } from 'react';

/**
 * Stand-in for `.ds-scroll-fade` (tokens.css) where CSS can't follow a scroll
 * position by itself: Safari before 26 and Firefox. Marks which edges have
 * more to scroll to; the CSS does the rest. Does nothing in browsers with
 * scroll-driven animation. Returns its cleanup.
 */
export function markScrollEdges(el: HTMLElement, axis: 'x' | 'y' = 'x'): () => void {
  if (typeof CSS !== 'undefined' && CSS.supports?.('animation-timeline: scroll()')) return () => {};

  const update = () => {
    const max = axis === 'x' ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight;
    const at = axis === 'x' ? Math.abs(el.scrollLeft) : el.scrollTop; // scrollLeft is negative in RTL
    el.dataset.scrollFade = [at > 1 && 'start', max - at > 1 && 'end'].filter(Boolean).join(' ');
  };
  update();
  el.addEventListener('scroll', update, { passive: true });
  const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
  resize?.observe(el);
  for (const child of el.children) resize?.observe(child);
  return () => {
    el.removeEventListener('scroll', update);
    resize?.disconnect();
  };
}

/** The same, for an element that is there from the first render. */
export function useScrollFade(ref: RefObject<HTMLElement | null>) {
  useEffect(() => (ref.current ? markScrollEdges(ref.current) : undefined), [ref]);
}
