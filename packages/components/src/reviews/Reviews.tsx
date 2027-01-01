import { forwardRef, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { Button } from '../button/Button';
import { BadgeCheck, Check, ThumbsUp } from '../icon';
import { ImageGallery } from '../image-gallery/ImageGallery';
import { useChangeAnnouncement } from '../internal/use-change-announcement';
import { Modal, ModalBody, ModalContent, ModalHeader, ModalTitle } from '../modal/Modal';
import { SectionHeading } from '../section-heading/SectionHeading';
import { Select, SelectItem } from '../select/Select';
import { StarRating } from '../star-rating/StarRating';
import { Tag } from '../tag/Tag';
import { Heading, Text } from '../typography/Typography';
import './Reviews.css';

// ─── One review ─────────────────────────────────────────────

export interface ReviewData {
  id: string;
  /** 0 to 5. */
  rating: number;
  title?: string;
  /** Plain text. Line breaks are kept. */
  body?: string;
  /** Shown as "Customer" when missing. */
  author?: string;
  /** Bought it here. */
  verified?: boolean;
  /** What they bought, such as "iPhone 18 Pro". */
  variant?: string;
  /** ISO date, such as "2026-11-02". */
  date?: string;
  photos?: Array<{ src: string; alt: string }>;
  /** How many people found it helpful. */
  helpful?: number;
  /** The shop's public answer. */
  reply?: { from: string; body: string };
}

export interface ReviewProps extends Omit<ReviewData, 'id'>, Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Adds a "Helpful" button. Called with true when pressed, false when taken back. */
  onHelpful?: (helpful: boolean) => void;
  /** Whether this visitor found it helpful. The button keeps track itself unless you pass this. */
  voted?: boolean;
  /** Heading level of the review's own title. */
  headingLevel?: 'h3' | 'h4';
  /** BCP 47 locale for the date and counts. */
  locale?: string;
}

/** Long reviews fold; the button shows only where the fold hides something. */
function Words({ children }: { children: string }) {
  const id = useId();
  const ref = useRef<HTMLParagraphElement>(null);
  const [long, setLong] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const style = getComputedStyle(el);
      const lines = el.scrollHeight / parseFloat(style.lineHeight);
      // Two lines over is not worth a button
      setLong(lines > parseInt(style.getPropertyValue('--reviews-lines'), 10) + 2.5);
    };
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [children]);

  return (
    <>
      <Text ref={ref} id={id} size="sm" className={['ds-review__body', long && !open && 'ds-review__body--folded'].filter(Boolean).join(' ')}>
        {children}
      </Text>
      {long && (
        <button type="button" className="ds-review__more" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          {open ? 'Show less' : 'Read more'}
        </button>
      )}
    </>
  );
}

export const Review = forwardRef<HTMLElement, ReviewProps>(function Review(
  { rating, title, body, author = 'Customer', verified, variant, date, photos = [], helpful = 0, reply, onHelpful, voted, headingLevel = 'h3', locale = 'en-US', className, ...props },
  ref,
) {
  const [photo, setPhoto] = useState<number | null>(null);
  const [ownVote, setOwnVote] = useState(false);
  const pressed = voted ?? ownVote;
  const tally = (votes: number) => `Helpful${votes > 0 ? ` (${votes.toLocaleString(locale)})` : ''}`;
  // UTC, or a server and a browser in different time zones print different days
  const day = date && !Number.isNaN(Date.parse(date)) && new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(date));

  return (
    <article ref={ref} className={['ds-review', className].filter(Boolean).join(' ')} {...props}>
      <div className="ds-review__layout">
        <div className="ds-review__main">
          <div className="ds-review__head">
            <StarRating rating={rating} size="sm" />
            {day && <time className="ds-review__date" dateTime={date}>{day}</time>}
            {title && <Heading as={headingLevel} size="lg" weight="medium" className="ds-review__title">{title}</Heading>}
          </div>
          {body && <div className="ds-review__words"><Words>{body}</Words></div>}
          {photos.length > 0 && (
            <ul className="ds-review__photos">
              {photos.map((p, i) => (
                <li key={p.src}>
                  <button type="button" className="ds-review__photo" aria-label={`Open photo: ${p.alt}`} onClick={() => setPhoto(i)}>
                    <img src={p.src} alt="" loading="lazy" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="ds-review__byline">
          <span className="ds-review__author">{author}</span>
          {verified && <span className="ds-review__verified"><BadgeCheck size="sm" />Verified buyer</span>}
          {variant && <span className="ds-review__variant">{variant}</span>}
        </div>

        {onHelpful && (
          <div className="ds-review__helpful">
            <Button variant="ghost" size="sm" aria-pressed={pressed} leadingIcon={pressed ? <Check size="sm" /> : <ThumbsUp size="sm" />} onClick={() => { setOwnVote(!pressed); onHelpful(!pressed); }}>
              {/* As wide as it is with this visitor's vote, so pressing it moves nothing */}
              <span className="ds-review__tally" data-widest={tally(helpful + 1)}>{tally(helpful + (pressed ? 1 : 0))}</span>
            </Button>
          </div>
        )}

        {reply && (
          <div className="ds-review__reply">
            <Text size="sm" weight="medium">{reply.from} replied</Text>
            <Text size="sm">{reply.body}</Text>
          </div>
        )}
      </div>

      {photos.length > 0 && (
        <Modal open={photo != null} onOpenChange={(open) => !open && setPhoto(null)}>
          <ModalContent aria-describedby={undefined}>
            <ModalHeader><ModalTitle>{photos.length > 1 ? 'Photos' : 'Photo'} from {author}</ModalTitle></ModalHeader>
            <ModalBody><ImageGallery images={photos} defaultIndex={photo ?? 0} /></ModalBody>
          </ModalContent>
        </Modal>
      )}
    </article>
  );
});
Review.displayName = 'Review';

// ─── The section ────────────────────────────────────────────

const SORTS = {
  newest: 'Newest',
  helpful: 'Most helpful',
  highest: 'Highest rating',
  lowest: 'Lowest rating',
  photos: 'With photos first',
} as const;
type Sort = keyof typeof SORTS;

const newest = (a: ReviewData, b: ReviewData) => (b.date ?? '').localeCompare(a.date ?? '');
const ORDER: Record<Sort, (a: ReviewData, b: ReviewData) => number> = {
  newest,
  helpful: (a, b) => (b.helpful ?? 0) - (a.helpful ?? 0) || newest(a, b),
  highest: (a, b) => b.rating - a.rating || newest(a, b),
  lowest: (a, b) => a.rating - b.rating || newest(a, b),
  photos: (a, b) => Number(!!b.photos?.length) - Number(!!a.photos?.length) || newest(a, b),
};

const STARS = [5, 4, 3, 2, 1] as const;
const starsOf = (r: ReviewData) => Math.min(5, Math.max(1, Math.round(r.rating)));

export interface ReviewsProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** The reviews on this page, in any order. */
  reviews: ReviewData[];
  /** The section's title. */
  title?: ReactNode;
  /** A short line under the title. */
  description?: ReactNode;
  /** Usually a "Write a review" button. */
  action?: ReactNode;
  /** Average of every review, when the page holds only some of them. */
  average?: number;
  /** How many reviews there are, when the page holds only some of them. */
  count?: number;
  /** How many have 5, 4, 3, 2 and 1 stars, when the page holds only some of them. */
  breakdown?: [number, number, number, number, number];
  /** How many to show at first, and with each "Show more". */
  batch?: number;
  /** Shown when there are no reviews and no rating. */
  emptyText?: string;
  /** Adds a "Helpful" button to every review. */
  onHelpful?: (id: string, helpful: boolean) => void;
  /** BCP 47 locale for dates and counts. */
  locale?: string;
}

const plural = (n: number, locale: string) => `${n.toLocaleString(locale)} ${n === 1 ? 'review' : 'reviews'}`;

export const Reviews = forwardRef<HTMLElement, ReviewsProps>(function Reviews(
  {
    reviews, title = 'Reviews', description, action, average, count, breakdown, batch = 6,
    emptyText = 'No reviews yet.', onHelpful, locale = 'en-US', id: ownId, className, ...props
  },
  ref,
) {
  const autoId = useId();
  const id = ownId ?? autoId;
  const [stars, setStars] = useState<number | null>(null);
  const [sort, setSort] = useState<Sort>('newest');
  const [shown, setShown] = useState(batch);
  // Kept here: a filtered-out review unmounts, and would forget its own vote
  const [votes, setVotes] = useState<Record<string, boolean>>({});
  const listRef = useRef<HTMLOListElement>(null);
  const focusFrom = useRef<number | null>(null);

  const total = count ?? reviews.length;
  const mean = average ?? (reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0);
  const bars = breakdown ?? STARS.map((n) => reviews.filter((r) => starsOf(r) === n).length);
  const counted = Math.max(1, bars.reduce((sum, n) => sum + n, 0));
  // A bar filters only when it counts the reviews on this page. Pressing
  // "88" and getting the 5 that happen to be loaded would be a broken promise.
  const canFilter = !breakdown && total === reviews.length && reviews.length > 1;

  const matching = useMemo(
    () => reviews.filter((r) => stars == null || starsOf(r) === stars).sort(ORDER[sort]),
    [reviews, stars, sort],
  );
  const visible = matching.slice(0, shown);
  const outOf = stars == null ? total : matching.length;
  const progress = visible.length < outOf ? `Showing ${visible.length} of ${plural(outOf, locale)}` : outOf > batch ? `All ${plural(outOf, locale)} shown` : '';
  const said = useChangeAnnouncement(
    `${plural(matching.length, locale)}${stars ? ` with ${stars} ${stars === 1 ? 'star' : 'stars'}` : ''}, ${SORTS[sort].toLowerCase()}`,
  );

  // "Show more" can take itself away, so focus goes to the first new review
  useEffect(() => {
    if (focusFrom.current == null) return;
    (listRef.current?.children[focusFrom.current] as HTMLElement | undefined)?.focus({ preventScroll: true });
    focusFrom.current = null;
  }, [shown]);

  const pick = (next: number | null) => {
    setStars(next);
    setShown(batch);
  };

  const rated = total > 0 && Number.isFinite(mean);
  const Bar = canFilter ? 'button' : 'div';

  return (
    <section ref={ref} id={ownId} aria-labelledby={`${id}-title`} className={['ds-reviews', className].filter(Boolean).join(' ')} {...props}>
      <SectionHeading title={title} description={description} action={rated ? action : undefined} titleProps={{ id: `${id}-title` }} />

      {!rated ? (
        <div className="ds-reviews__empty">
          <StarRating rating={0} aria-hidden="true" />
          <Text muted>{emptyText}</Text>
          {action}
        </div>
      ) : (
        <div className={['ds-reviews__layout', !reviews.length && 'ds-reviews__layout--summary'].filter(Boolean).join(' ')}>
          <div className="ds-reviews__summary">
            <div className="ds-reviews__average">
              <span className="ds-reviews__number" aria-hidden="true">{mean.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</span>
              <div>
                <StarRating rating={mean} />
                <span className="ds-reviews__count">{plural(total, locale)}</span>
              </div>
            </div>
            {(breakdown || reviews.length > 0) && (
              <ul className="ds-reviews__bars" aria-label="Reviews by rating">
                {STARS.map((n, i) => (
                  <li key={n}>
                    <Bar
                      className="ds-reviews__bar"
                      {...(canFilter && {
                        type: 'button' as const,
                        'aria-pressed': stars === n,
                        'aria-label': `${n} ${n === 1 ? 'star' : 'stars'}, ${plural(bars[i]!, locale)}`,
                        disabled: bars[i] === 0,
                        onClick: () => pick(stars === n ? null : n),
                      })}
                    >
                      <span>{n}<span className="ds-reviews__visually-hidden">{n === 1 ? ' star' : ' stars'}</span></span>
                      <span className="ds-reviews__track"><span style={{ inlineSize: `${(bars[i]! / counted) * 100}%` }} /></span>
                      <span className="ds-reviews__tally">{bars[i]!.toLocaleString(locale)}</span>
                    </Bar>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {reviews.length > 0 && (
            <div className="ds-reviews__main">
              {reviews.length > 1 && (
                <div className="ds-reviews__tools">
                  {stars == null
                    ? <span className="ds-reviews__count">{reviews.length < total ? `Latest ${plural(reviews.length, locale)}` : 'All reviews'}</span>
                    : <Tag onDismiss={() => pick(null)}>{`${stars} ${stars === 1 ? 'star' : 'stars'}`}</Tag>}
                  <Select size="sm" value={sort} onValueChange={(v) => { setSort(v as Sort); setShown(batch); }} aria-label="Sort reviews">
                    {(Object.keys(SORTS) as Sort[])
                      .filter((s) => (s !== 'photos' || reviews.some((r) => r.photos?.length)) && (s !== 'helpful' || reviews.some((r) => r.helpful)))
                      .map((s) => <SelectItem key={s} value={s}>{SORTS[s]}</SelectItem>)}
                  </Select>
                  <span role="status" className="ds-reviews__visually-hidden">{said}</span>
                </div>
              )}
              <ol className="ds-reviews__list" ref={listRef}>
                {visible.map(({ id: key, ...review }, i) => (
                  <li key={key} tabIndex={-1} className={['ds-reviews__item', i >= batch && 'ds-reviews__item--added'].filter(Boolean).join(' ')}>
                    <Review {...review} locale={locale} voted={!!votes[key]} onHelpful={onHelpful && ((helpful) => { setVotes((v) => ({ ...v, [key]: helpful })); onHelpful(key, helpful); })} />
                  </li>
                ))}
              </ol>
              {progress && (
                <div className="ds-reviews__end">
                  <span className="ds-reviews__count">{progress}</span>
                  {visible.length < matching.length && (
                    <Button variant="secondary" onClick={() => { focusFrom.current = shown; setShown(shown + batch); }}>Show more reviews</Button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
});
Reviews.displayName = 'Reviews';
