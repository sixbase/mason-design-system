import { useEffect, useRef } from 'react';
import './browser-edge.css';

/* Safari on iPad and Mac reads the color once per page: let go of it there
   and it never comes back. */
const isPhone = () => Math.min(window.screen.width, window.screen.height) < 600;

/**
 * Colors the browser's own bar (the strip behind a phone's clock) like
 * `strip`'s parent while that parent touches the top of the screen.
 *
 * Safari 26 reads the strip. Chrome on Android and older Safari read the
 * first theme-color tag, so one is put ahead of the page's own and taken out
 * again. Playbook 09, "The top edge".
 */
export function claimBrowserEdge(strip: HTMLElement): () => void {
  const host = strip.parentElement;
  if (!host || typeof IntersectionObserver === 'undefined') return () => {};

  const tag = document.createElement('meta');
  tag.name = 'theme-color';
  let atTop = false;

  const paint = () => {
    strip.hidden = !atTop && isPhone();
    const fullWidth = host.getBoundingClientRect().width >= window.innerWidth * 0.9;
    if (!atTop || !fullWidth) return tag.remove();
    tag.content = getComputedStyle(host).backgroundColor;
    if (!tag.isConnected) document.head.prepend(tag);
  };

  const position = new IntersectionObserver(
    (entries) => {
      atTop = entries[entries.length - 1]!.isIntersecting;
      paint();
    },
    { rootMargin: '0px 0px -99% 0px' }, // only the top edge of the screen counts
  );
  position.observe(host);

  // Light ↔ dark. Safari re-reads when a strip is added, so take it out and put it back.
  const theme = new MutationObserver(() => {
    strip.hidden = true;
    void host.offsetHeight;
    paint();
  });
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  window.addEventListener('resize', paint);

  return () => {
    position.disconnect();
    theme.disconnect();
    window.removeEventListener('resize', paint);
    tag.remove();
  };
}

/** First child of anything that can fill the top edge of the screen: AnnouncementBar, Drawer, full-screen Modal. */
export function BrowserEdge() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => (ref.current ? claimBrowserEdge(ref.current) : undefined), []);
  return <span ref={ref} className="ds-browser-edge" aria-hidden="true" />;
}
