import { useEffect } from 'react';
import type { RefObject } from 'react';

/**
 * Stand-in for `.ds-scroll-fade` (tokens.css) where CSS can't follow a scroll
 * position by itself: Safari before 26 and Firefox. Marks which sideways
 * edges have more to scroll to; the CSS does the rest. Does nothing in
 * browsers with scroll-driven animation.
 */
export function useScrollFade(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || (typeof CSS !== 'undefined' && CSS.supports?.('animation-timeline: scroll()'))) return undefined;

    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      const at = Math.abs(el.scrollLeft); // negative in RTL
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
  }, [ref]);
}
