import { useEffect, useRef } from 'react';
import './browser-edge.css';

/* Safari on iPad and Mac reads the color once per page: let go of it there
   and it never comes back. */
const isPhone = () => Math.min(window.screen.width, window.screen.height) < 600;

/* px past the announcement bar: well before the space above the page comes into view. */
const REACH = 200;

/**
 * Colors the browser's own bar (the strip behind a phone's clock) like
 * `strip`'s parent while that parent touches the top of the screen.
 *
 * Safari 26 reads the strip, and fades when it changes. The announcement bar
 * moves with the page, so on a phone it colors the space above the page
 * instead (browser-edge.css) and scrolls away in one piece. Chrome on Android and older Safari read the
 * first theme-color tag, so one is put ahead of the page's own and taken out
 * again. Playbook 09, "The top edge".
 */
export function claimBrowserEdge(strip: HTMLElement): () => void {
  const host = strip.parentElement;
  if (!host || typeof IntersectionObserver === 'undefined') return () => {};

  const tag = document.createElement('meta');
  tag.name = 'theme-color';
  const root = document.documentElement;
  const scrollsAway = strip.dataset.scrollsAway !== undefined && host.getBoundingClientRect().top + window.scrollY < 1;
  let near = scrollsAway;
  let above = false;
  let atTop = false;
  let still: ReturnType<typeof setTimeout>;

  // Not above a sticky header: Safari paints that one's color there, and only
  // a strip takes it back. Not on a page too short to scroll away from it: the
  // color would show below the footer.
  const paintAbove = () => {
    above =
      near &&
      isPhone() &&
      !document.querySelector('.ds-header--sticky') &&
      root.scrollHeight - window.innerHeight > host.offsetHeight + REACH;
    if (above) root.style.setProperty('--top-color', getComputedStyle(host).backgroundColor);
    root.toggleAttribute('data-top-color', above);
  };

  const paint = () => {
    if (scrollsAway) paintAbove();
    if (!atTop || host.getBoundingClientRect().width < window.innerWidth * 0.9) tag.remove();
    else {
      tag.content = getComputedStyle(host).backgroundColor;
      if (!tag.isConnected) document.head.prepend(tag);
    }
    // Last: measuring after this would pin the strip where the page is now, and a moving page would leave it behind.
    strip.hidden = isPhone() && (!atTop || above);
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
      if (atTop && !above && isPhone() && window.scrollY >= 0) lookAgain();
    }, 120);
  };

  const position = new IntersectionObserver(
    (entries) => {
      atTop = entries[entries.length - 1]!.isIntersecting;
      paint();
    },
    { rootMargin: '-8px 0px -96% 0px' }, // the top edge of the screen, once enough shows to be read
  );
  position.observe(host);
  const approach = new IntersectionObserver(
    (entries) => {
      near = entries[entries.length - 1]!.isIntersecting;
      paint();
    },
    { rootMargin: `${REACH}px 0px 0px 0px` },
  );
  if (scrollsAway) {
    approach.observe(host);
    window.addEventListener('load', paint);
    paint();
  }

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
    approach.disconnect();
    if (scrollsAway) {
      root.removeAttribute('data-top-color');
      root.style.removeProperty('--top-color');
    }
    theme.disconnect();
    window.removeEventListener('resize', paint);
    window.removeEventListener('load', paint);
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
