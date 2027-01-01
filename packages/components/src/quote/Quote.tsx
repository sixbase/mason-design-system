import { forwardRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { BadgeCheck } from '../icon';
import { StarRating } from '../star-rating/StarRating';
import './Quote.css';

export interface QuoteProps extends HTMLAttributes<HTMLElement> {
  /** The words, without quotation marks: they are added in the page's language. */
  children: ReactNode;
  /** Who said it. */
  author?: ReactNode;
  /** More about them, such as a city. */
  detail?: ReactNode;
  /** They bought it here: a small badge before `detail`, which then says "Verified buyer" unless you give your own. */
  verified?: boolean;
  /** Stars beside the name, 0 to 5. */
  rating?: number;
  /** `sm` for more than about 110 characters, `lg` for one quote that fills a section. */
  size?: 'sm' | 'md' | 'lg';
  /** Which edge the words line up with. */
  align?: 'start' | 'center';
}

export const Quote = forwardRef<HTMLElement, QuoteProps>(
  function Quote({ children, author, verified, detail = verified ? 'Verified buyer' : undefined, rating, size = 'md', align = 'start', className, ...props }, ref) {
    // Never one word alone on the last line. `text-wrap` would see to it, but the closing mark is in its way.
    const words = typeof children === 'string' ? children.trim().replace(/ (\S{1,14})$/, '\u00a0$1') : children;
    const named = author != null || detail != null;
    return (
      <figure
        ref={ref}
        className={['ds-quote', `ds-quote--${size}`, align === 'center' && 'ds-quote--center', className].filter(Boolean).join(' ')}
        {...props}
      >
        <blockquote className="ds-quote__words">{words}</blockquote>
        {(named || rating != null) && (
          <figcaption className="ds-quote__source">
            {named && (
              <span className="ds-quote__who">
                {author != null && <span className="ds-quote__author">{author}</span>}
                {detail != null && (
                  <span className="ds-quote__detail">
                    {verified && <BadgeCheck size="sm" />}
                    <span>{detail}</span>
                  </span>
                )}
              </span>
            )}
            {rating != null && <StarRating rating={rating} size="sm" />}
          </figcaption>
        )}
      </figure>
    );
  },
);
Quote.displayName = 'Quote';
