import { forwardRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { StarRating } from '../star-rating/StarRating';
import './Quote.css';

export interface QuoteProps extends HTMLAttributes<HTMLElement> {
  /** The words, without quotation marks: they are added in the page's language. */
  children: ReactNode;
  /** Who said it. */
  author?: ReactNode;
  /** More about them, such as "Verified buyer" or a city. */
  detail?: ReactNode;
  /** Stars beside the name, 0 to 5. */
  rating?: number;
  /** `lg` for one quote that fills a section. */
  size?: 'md' | 'lg';
  /** Which edge the words line up with. */
  align?: 'start' | 'center';
}

export const Quote = forwardRef<HTMLElement, QuoteProps>(
  function Quote({ children, author, detail, rating, size = 'md', align = 'start', className, ...props }, ref) {
    const named = author != null || detail != null;
    return (
      <figure
        ref={ref}
        className={['ds-quote', `ds-quote--${size}`, align === 'center' && 'ds-quote--center', className].filter(Boolean).join(' ')}
        {...props}
      >
        <blockquote className="ds-quote__words">{children}</blockquote>
        {(named || rating != null) && (
          <figcaption className="ds-quote__source">
            {named && (
              <span className="ds-quote__who">
                {author != null && <span className="ds-quote__author">{author}</span>}
                {detail != null && <span>{detail}</span>}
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
