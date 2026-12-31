import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { Review, Reviews } from './Reviews';
import type { ReviewData } from './Reviews';

const LIST: ReviewData[] = [
  { id: 'a', rating: 5, title: 'A', body: 'First', author: 'Ann', date: '2026-01-03', helpful: 1 },
  { id: 'b', rating: 2, title: 'B', body: 'Second', author: 'Ben', date: '2026-01-05' },
  { id: 'c', rating: 4, title: 'C', body: 'Third', author: 'Cat', date: '2026-01-04', helpful: 9, photos: [{ src: '/1.jpg', alt: 'The case' }] },
  { id: 'd', rating: 5, title: 'D', body: 'Fourth', author: 'Dee', date: '2026-01-01' },
];
const titles = () => screen.getAllByRole('article').map((a) => within(a).getByRole('heading').textContent);

describe('Review', () => {
  it('shows the stars, words, date and who wrote it', () => {
    render(<Review rating={4} title="Good" body="Thin." author="Ann" verified variant="iPhone 18 Pro" date="2026-01-03" />);
    const review = screen.getByRole('article');
    expect(within(review).getByRole('img', { name: /4 out of 5/ })).toBeInTheDocument();
    expect(within(review).getByRole('heading', { level: 3, name: 'Good' })).toBeInTheDocument();
    expect(review).toHaveTextContent('Verified buyer');
    expect(within(review).getByText('Jan 3, 2026')).toHaveAttribute('datetime', '2026-01-03');
  });

  it('leaves out what is missing, and survives a bad date', () => {
    const { container } = render(<Review rating={5} date="soon" />);
    expect(screen.getByText('Customer')).toBeInTheDocument();
    expect(container.querySelector('time, h3, ul, button')).not.toBeInTheDocument();
  });

  it('counts a helpful vote once, and takes it back', async () => {
    const onHelpful = vi.fn();
    render(<Review rating={5} helpful={2} onHelpful={onHelpful} />);
    const button = screen.getByRole('button', { name: 'Helpful (2)' });
    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveTextContent('Helpful (3)');
    await userEvent.click(button);
    expect(button).toHaveTextContent('Helpful (2)');
    expect(onHelpful.mock.calls).toEqual([[true], [false]]);
  });

  it('opens a photo in a dialog', async () => {
    render(<Review rating={5} author="Ann" photos={[{ src: '/1.jpg', alt: 'Front' }, { src: '/2.jpg', alt: 'Back' }]} />);
    await userEvent.click(screen.getByRole('button', { name: 'Open photo: Back' }));
    expect(screen.getByRole('dialog', { name: 'Photos from Ann' })).toBeInTheDocument();
  });

  it('folds long words behind "Read more"', async () => {
    let measure = () => {};
    const Real = globalThis.ResizeObserver;
    globalThis.ResizeObserver = class { constructor(cb: () => void) { measure = cb; } observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver;
    const height = vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(400);
    render(<Review rating={5} body="Long" style={{ lineHeight: '20px', ['--reviews-lines' as string]: 9 }} />);
    const words = screen.getByText('Long');
    words.style.lineHeight = '20px';
    words.style.setProperty('--reviews-lines', '9');
    act(() => measure());
    const button = screen.getByRole('button', { name: 'Read more' });
    expect(words).toHaveClass('ds-review__body--folded');
    expect(button).toHaveAttribute('aria-controls', words.id);
    await userEvent.click(button);
    expect(words).not.toHaveClass('ds-review__body--folded');
    expect(screen.getByRole('button', { name: 'Show less' })).toHaveAttribute('aria-expanded', 'true');
    height.mockRestore();
    globalThis.ResizeObserver = Real;
  });
});

describe('Reviews', () => {
  it('works out the average, the count and the rows', () => {
    render(<Reviews reviews={LIST} />);
    expect(screen.getByRole('region', { name: 'Reviews' })).toHaveTextContent('4 reviews');
    expect(screen.getByText('4.0')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '5 stars, 2 reviews' })).toBeEnabled();
    expect(screen.getByRole('button', { name: '1 star, 0 reviews' })).toBeDisabled();
  });

  it('starts with the newest and sorts', async () => {
    render(<Reviews reviews={LIST} />);
    expect(titles()).toEqual(['B', 'C', 'A', 'D']);
    await userEvent.click(screen.getByRole('combobox', { name: 'Sort reviews' }));
    await userEvent.click(screen.getByRole('option', { name: 'Most helpful' }));
    expect(titles()).toEqual(['C', 'A', 'B', 'D']);
  });

  it('offers only the orders that would change something', async () => {
    render(<Reviews reviews={LIST.map(({ photos: _, helpful: __, ...r }) => r)} />);
    await userEvent.click(screen.getByRole('combobox', { name: 'Sort reviews' }));
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Newest', 'Highest rating', 'Lowest rating']);
  });

  it('filters by stars, says so, and clears', async () => {
    render(<Reviews reviews={LIST} />);
    const row = screen.getByRole('button', { name: '5 stars, 2 reviews' });
    await userEvent.click(row);
    expect(row).toHaveAttribute('aria-pressed', 'true');
    expect(titles()).toEqual(['A', 'D']);
    expect(screen.getByRole('status')).toHaveTextContent('2 reviews with 5 stars, newest');
    await userEvent.click(screen.getByRole('button', { name: 'Remove 5 stars' }));
    expect(titles()).toHaveLength(4);
  });

  it('remembers a vote on a review that was filtered away', async () => {
    const onHelpful = vi.fn();
    render(<Reviews reviews={LIST} onHelpful={onHelpful} />);
    await userEvent.click(within(screen.getAllByRole('article')[0]!).getByRole('button', { name: 'Helpful' }));
    expect(onHelpful).toHaveBeenCalledWith('b', true);
    const row = screen.getByRole('button', { name: '5 stars, 2 reviews' });
    await userEvent.click(row);
    await userEvent.click(row);
    expect(within(screen.getAllByRole('article')[0]!).getByRole('button', { name: 'Helpful (1)' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows more in batches and moves focus to the first new one', async () => {
    render(<Reviews reviews={LIST} batch={3} />);
    expect(screen.getByText('Showing 3 of 4 reviews')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Show more reviews' }));
    expect(screen.getByText('All 4 reviews shown')).toBeInTheDocument();
    expect(document.activeElement).toHaveTextContent('Fourth');
    expect(screen.queryByRole('button', { name: 'Show more reviews' })).not.toBeInTheDocument();
  });

  it('does not filter when the page holds only some of them', () => {
    render(<Reviews reviews={LIST} average={4.5} count={128} breakdown={[88, 26, 8, 4, 2]} />);
    expect(screen.queryByRole('button', { name: /stars, / })).not.toBeInTheDocument();
    expect(screen.getByText('Latest 4 reviews')).toBeInTheDocument();
    expect(screen.getByText('Showing 4 of 128 reviews')).toBeInTheDocument();
  });

  it('shows only the rating when that is all there is', () => {
    render(<Reviews reviews={[]} average={4.5} count={1158} />);
    expect(screen.getByText('4.5')).toBeInTheDocument();
    expect(screen.getByText('1,158 reviews')).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('says when there are none, and keeps the button', () => {
    render(<Reviews reviews={[]} action={<button type="button">Write a review</button>} />);
    expect(screen.getByText('No reviews yet.')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Write a review' })).toHaveLength(1);
    expect(screen.queryByText('0.0')).not.toBeInTheDocument();
  });

  it('forwards its ref, class and id', () => {
    const ref = { current: null as HTMLElement | null };
    render(<Reviews ref={ref} id="reviews" className="mine" reviews={LIST} />);
    expect(ref.current).toHaveAttribute('id', 'reviews');
    expect(ref.current).toHaveClass('ds-reviews', 'mine');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <main>
        <Reviews reviews={[...LIST, { id: 'e', rating: 3, reply: { from: 'Mason', body: 'Sorry.' } }]} onHelpful={() => {}} />
        <Reviews title="Rating" reviews={[]} average={4.5} count={9} breakdown={[5, 2, 1, 1, 0]} />
        <Reviews title="None" reviews={[]} />
      </main>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
