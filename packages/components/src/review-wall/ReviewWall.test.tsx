import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { describe, expect, it } from 'vitest';
import { ReviewWall } from './ReviewWall';

const REVIEWS = ['One', 'Two', 'Three'].map((words) => ({ words, author: `${words} person`, rating: 5 }));

describe('ReviewWall', () => {
  it('is a list of quotes', () => {
    render(<ReviewWall reviews={REVIEWS} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getAllByRole('figure')[0]).toHaveTextContent('One person');
  });

  it('has no button when everything already shows', () => {
    render(<ReviewWall reviews={REVIEWS} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows the rest and moves focus to the first new one', async () => {
    const { container } = render(<ReviewWall reviews={REVIEWS} initial={2} />);
    expect(container.querySelectorAll('.ds-review-wall__item--later')).toHaveLength(1);
    await userEvent.click(screen.getByRole('button', { name: 'Show all 3 reviews' }));
    expect(container.querySelector('.ds-review-wall__item--later')).not.toBeInTheDocument();
    expect(document.activeElement).toHaveTextContent('Three');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shares the cards out evenly', () => {
    const starts = (n: number, columns: number) => {
      const { container, unmount } = render(<ReviewWall reviews={Array.from({ length: n }, (_, i) => ({ words: `${i}`, author: `P${i}` }))} />);
      const at = [...container.querySelectorAll('li')].flatMap((li, i) => (li.classList.contains(`ds-review-wall__item--opens-${columns}`) ? [i] : []));
      unmount();
      return at;
    };
    expect(starts(7, 3)).toEqual([3, 5]);
    expect(starts(8, 3)).toEqual([3, 6]);
    expect(starts(3, 3)).toEqual([1, 2]);
    expect(starts(7, 2)).toEqual([4]);
  });

  it('forwards its ref and class', () => {
    const ref = { current: null as HTMLDivElement | null };
    render(<ReviewWall ref={ref} className="mine" reviews={REVIEWS} />);
    expect(ref.current).toHaveClass('ds-review-wall', 'mine');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<ReviewWall reviews={REVIEWS} initial={2} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
