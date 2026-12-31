import { forwardRef, useEffect, useRef, useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { Button } from '../button/Button';
import { Quote } from '../quote/Quote';
import './ReviewWall.css';

export interface WallReview {
  /** The words, without quotation marks. */
  words: string;
  author: string;
  /** More about them, such as "Verified buyer". */
  detail?: ReactNode;
  /** Stars above the words, 0 to 5. */
  rating?: number;
}

export interface ReviewWallProps extends HTMLAttributes<HTMLDivElement> {
  /** Your favorites, best first. */
  reviews: WallReview[];
  /** A phone shows this many, then a button for the rest. */
  initial?: number;
}

/** Does card i open a column, when n cards share this many? Left to the browser, 7 cards came out as 3, 3 and 1. */
const opens = (i: number, n: number, columns: number) => {
  for (let start = 0, left = columns; left > 1; left--) {
    start += Math.ceil((n - start) / left);
    if (i === start) return true;
  }
  return false;
};

export const ReviewWall = forwardRef<HTMLDivElement, ReviewWallProps>(function ReviewWall(
  { reviews, initial = 4, className, ...props },
  ref,
) {
  const [all, setAll] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);

  // The button goes away when pressed, so focus moves to the first new card
  useEffect(() => {
    if (all) (listRef.current?.children[initial] as HTMLElement | undefined)?.focus({ preventScroll: true });
  }, [all, initial]);

  return (
    <div ref={ref} className={['ds-review-wall', className].filter(Boolean).join(' ')} {...props}>
      <ul className="ds-review-wall__cards" ref={listRef}>
        {reviews.map((review, i) => (
          <li
            key={review.author + review.words}
            tabIndex={-1}
            className={[
              'ds-review-wall__item',
              !all && i >= initial && 'ds-review-wall__item--later',
              opens(i, reviews.length, 2) && 'ds-review-wall__item--opens-2',
              opens(i, reviews.length, 3) && 'ds-review-wall__item--opens-3',
            ].filter(Boolean).join(' ')}
          >
            <div className="ds-review-wall__card">
              <Quote author={review.author} detail={review.detail} rating={review.rating}>{review.words}</Quote>
            </div>
          </li>
        ))}
      </ul>
      {!all && reviews.length > initial && (
        <Button variant="secondary" className="ds-review-wall__more" onClick={() => setAll(true)}>Show all {reviews.length} reviews</Button>
      )}
    </div>
  );
});
ReviewWall.displayName = 'ReviewWall';
