import { forwardRef, useEffect, useRef, useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { Button } from '../button/Button';
import { Quote } from '../quote/Quote';
import './ReviewWall.css';

export interface WallReview {
  /** The words, without quotation marks. */
  words: string;
  author: string;
  /** They bought it here. Adds a small badge and "Verified buyer". */
  verified?: boolean;
  /** More about them, such as a city. */
  detail?: ReactNode;
  /** Stars beside the name, 0 to 5. */
  rating?: number;
}

export interface ReviewWallProps extends HTMLAttributes<HTMLDivElement> {
  /** Your favorites, best first. */
  reviews: WallReview[];
  /** A phone shows this many, then a button for the rest. */
  initial?: number;
}

/** About how tall a card is, in lines: its padding and name, then its words. */
const lines = ({ words }: WallReview) => 3.4 + Math.ceil(words.length / 28);

/** Past this many characters the serif italic gets hard to read */
const LONG = 110;

/** Which cards open a new column, so the columns end as level as they can. Left to the browser, 7 cards came out as 3, 3 and 1. */
const share = (tall: number[], columns: number, from = 0): { cost: number; at: number[] } => {
  const column = (to?: number) => tall.slice(from, to).reduce((a, b) => a + b, 0) ** 2;
  let best = { cost: columns === 1 || tall.length - from < 2 ? column() : Infinity, at: [] as number[] };
  if (columns > 1) {
    for (let i = from + 1; i < tall.length; i++) {
      const rest = share(tall, columns - 1, i);
      if (column(i) + rest.cost <= best.cost) best = { cost: column(i) + rest.cost, at: [i, ...rest.at] };
    }
  }
  return best;
};

export const ReviewWall = forwardRef<HTMLDivElement, ReviewWallProps>(function ReviewWall(
  { reviews, initial = 4, className, ...props },
  ref,
) {
  const [all, setAll] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const tall = reviews.map(lines);
  // One style for the whole wall: the two side by side look like a mistake
  const size = reviews.some(({ words }) => words.length > LONG) ? 'sm' : 'md';
  const two = share(tall, 2).at;
  const three = share(tall, 3).at;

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
              two.includes(i) && 'ds-review-wall__item--opens-2',
              three.includes(i) && 'ds-review-wall__item--opens-3',
            ].filter(Boolean).join(' ')}
          >
            <div className="ds-review-wall__card">
              <Quote size={size} author={review.author} verified={review.verified} detail={review.detail} rating={review.rating}>{review.words}</Quote>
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
