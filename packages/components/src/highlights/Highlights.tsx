import { forwardRef, useCallback } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { Text } from '../typography/Typography';
import { useScrollRow } from '../internal/use-scroll-row';
import './Highlights.css';

/** Titles already ending in terminal punctuation don't get another period. */
const TERMINAL_PUNCTUATION = /[.!?…]$/u;

export interface HighlightsProps extends HTMLAttributes<HTMLDivElement> {}

/**
 * A row of highlight cards: one at a time to swipe through on phones, three
 * (or two, for two or four) side by side from 768px. Compose with {@link Highlight}.
 */
export const Highlights = forwardRef<HTMLDivElement, HighlightsProps>(
  function Highlights({ className, children, ...props }, ref) {
    const [row, scrolls] = useScrollRow();
    const setRef = useCallback(
      (node: HTMLDivElement | null) => {
        row(node);
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      },
      [ref, row],
    );
    return (
      <div
        ref={setRef}
        role="group"
        // Only while there is something to scroll to: arrow keys move the row
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={scrolls ? 0 : undefined}
        className={['ds-highlights ds-scroll-fade ds-scroll-hidden', className].filter(Boolean).join(' ')}
        {...props}
      >
        {children}
      </div>
    );
  },
);
Highlights.displayName = 'Highlights';

export interface HighlightProps extends HTMLAttributes<HTMLDivElement> {
  /** Image node for the 4:5 card. Omit for an empty light placeholder. */
  image?: ReactNode;
  /**
   * Short lead phrase — rendered slightly heavier. A trailing period is added
   * unless the title already ends in `.`, `!`, `?` or `…`.
   */
  title?: string;
  /** Supporting copy — rendered lighter and muted, inline after the title. */
  description?: string;
}

/**
 * A single highlight: a 4:5 image card on a light surface with large (34px)
 * corners, plus an optional inline title + description beneath it.
 */
export const Highlight = forwardRef<HTMLDivElement, HighlightProps>(
  function Highlight({ image, title, description, className, ...props }, ref) {
    return (
      <div
        ref={ref}
        className={['ds-highlights__item', className].filter(Boolean).join(' ')}
        {...props}
      >
        <div className="ds-highlights__media">
          {image ?? <div className="ds-highlights__placeholder" aria-hidden="true" />}
        </div>
        {(title || description) && (
          <Text size="lg" className="ds-highlights__text">
            {title && (
              <span className="ds-highlights__title">
                {title}
                {/* In markup, not CSS ::after — a CSS period can't see that
                    "Cast with intent." already ends in one (rendered ".."). */}
                {!TERMINAL_PUNCTUATION.test(title.trimEnd()) && '.'}
              </span>
            )}{' '}
            {description && <span className="ds-highlights__desc">{description}</span>}
          </Text>
        )}
      </div>
    );
  },
);
Highlight.displayName = 'Highlight';
