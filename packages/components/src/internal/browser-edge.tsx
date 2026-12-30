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
  /* The announcement bar runs on behind a phone's clock by itself, and a strip
     would make Safari paint over it, and fade. Except above a sticky header:
     Safari paints that one's color there, and only a strip takes it back. */
  const scrollsAway = strip.dataset.scrollsAway !== undefined;
  const isOff = () => isPhone() && (!atTop || (scrollsAway && !document.querySelector('.ds-header--sticky')));
  let atTop = false;
  let still: ReturnType<typeof setTimeout>;

  const paint = () => {
    if (!atTop || host.getBoundingClientRect().width < window.innerWidth * 0.9) tag.remove();
    else {
      tag.content = getComputedStyle(host).backgroundColor;
      if (!tag.isConnected) document.head.prepend(tag);
    }
    // Last: measuring after this would pin the strip where the page is now, and a moving page would leave it behind.
    strip.hidden = isOff();
  };

  // Safari looks once, when a strip appears. Take it out and put it back, and it looks again.
  const lookAgain = () => {
    strip.hidden = true;
    void host.offsetHeight;
    paint();
  };

  // A look while the page or a panel moves can miss, so look again once it is
  // still. Not while pulled past the top: Safari skips that one.
  const whenStill = () => {
    clearTimeout(still);
    still = setTimeout(() => {
      if (isPhone() && !isOff() && window.scrollY >= 0) lookAgain();
    }, 120);
  };

  const position = new IntersectionObserver(
    (entries) => {
      atTop = entries[entries.length - 1]!.isIntersecting;
      paint();
    },
    { rootMargin: '-8px 0px -96% 0px' }, // the top edge of the screen, once enough shows to be read
  );
  strip.hidden = isPhone();
  if (scrollsAway && host.getBoundingClientRect().top + window.scrollY < 1) strip.dataset.firstOnPage = '';
  position.observe(host);

  // Light ↔ dark
  const theme = new MutationObserver(lookAgain);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  window.addEventListener('resize', paint);
  window.addEventListener('scroll', whenStill, { passive: true });
  host.addEventListener('transitionend', whenStill);
  host.addEventListener('animationend', whenStill);

  return () => {
    clearTimeout(still);
    position.disconnect();
    theme.disconnect();
    window.removeEventListener('resize', paint);
    window.removeEventListener('scroll', whenStill);
    host.removeEventListener('transitionend', whenStill);
    host.removeEventListener('animationend', whenStill);
    tag.remove();
  };
}

/** First child of anything that can fill the top edge of the screen: AnnouncementBar, Drawer, full-screen Modal. */
export function BrowserEdge({ scrollsAway }: { scrollsAway?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => (ref.current ? claimBrowserEdge(ref.current) : undefined), []);
  return <span ref={ref} className="ds-browser-edge" data-scrolls-away={scrollsAway ? '' : undefined} aria-hidden="true" />;
}
