/**
 * True when slides should jump instead of glide: the OS asks for reduced
 * motion, or the page switched motion off with <html data-motion="off"> —
 * the switch the tokens' global reset and @ds/motion both honour. The CSS
 * reset's `scroll-behavior: auto` can't stop this one: an explicit
 * `scrollTo({ behavior: 'smooth' })` overrides it. (Guarded for jsdom.)
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  if (document.documentElement.dataset.motion === 'off') return true;
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}
