import { forwardRef, useState } from 'react';
import type { HTMLAttributes, MouseEvent, ReactNode } from 'react';
import { Text } from '../typography/Typography';
import { X } from '../icon';
import { BrowserEdge } from '../internal/browser-edge';
import { prefersReducedMotion } from '../internal/reduced-motion';
import { safeHref } from '../internal/safe-url';
import './AnnouncementBar.css';

// ─── Types ────────────────────────────────────────────────

export interface AnnouncementBarProps extends HTMLAttributes<HTMLElement> {
  /** Announcement message text */
  children: ReactNode;
  /** Optional link URL — wraps the message in an anchor */
  href?: string;
  /** Whether the bar can be dismissed */
  dismissible?: boolean;
  /** Called when the bar has been dismissed and has folded away */
  onDismiss?: () => void;
}

// ─── Component ────────────────────────────────────────────

export const AnnouncementBar = forwardRef<HTMLElement, AnnouncementBarProps>(
  function AnnouncementBar(
    {
      children,
      href,
      dismissible = false,
      onDismiss,
      className,
      ...props
    },
    ref,
  ) {
    const [dismissed, setDismissed] = useState(false);
    // A javascript:/data: link from store data renders as plain text (internal/safe-url)
    const linkHref = safeHref(href);

    // It leaves the way it scrolls: solid, up and out of the top. Removed at
    // once, it threw the page up by its own height.
    const handleDismiss = (event: MouseEvent<HTMLButtonElement>) => {
      const bar = event.currentTarget.closest<HTMLElement>('.ds-announcement-bar');
      if (bar?.dataset.leaving !== undefined) return;
      const done = () => {
        setDismissed(true);
        onDismiss?.();
      };
      if (!bar?.animate || prefersReducedMotion()) return done();
      bar.dataset.leaving = '';
      const style = getComputedStyle(bar);
      bar.animate([{ height: style.height }, { height: '0px' }], {
        duration: parseFloat(style.getPropertyValue('--transition-duration-slow')) || 0,
        easing: style.getPropertyValue('--transition-easing-glide').trim() || 'ease',
        fill: 'forwards',
      }).onfinish = done;
    };

    if (dismissed) return null;

    const classes = [
      'ds-announcement-bar',
      dismissible && 'ds-announcement-bar--dismissible',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    const message = (
      <Text as="span" size="sm" className="ds-announcement-bar__message">
        {children}
      </Text>
    );

    return (
      <aside
        ref={ref}
        className={classes}
        role="region"
        aria-label="Store announcement"
        {...props}
      >
        <BrowserEdge scrollsAway />
        <div className="ds-announcement-bar__inner">
          {linkHref ? (
            <a href={linkHref} className="ds-announcement-bar__link">
              {message}
            </a>
          ) : (
            message
          )}

          {dismissible && (
            <button
              type="button"
              className="ds-announcement-bar__dismiss"
              aria-label="Dismiss announcement"
              onClick={handleDismiss}
            >
              <X size="sm" />
            </button>
          )}
        </div>
      </aside>
    );
  },
);

AnnouncementBar.displayName = 'AnnouncementBar';
