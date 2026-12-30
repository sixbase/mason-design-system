import { useRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { revealInRow } from './reveal-in-row';
import { markScrollEdges, useScrollFade } from './use-scroll-fade';

function Row() {
  const ref = useRef<HTMLDivElement>(null);
  useScrollFade(ref);
  return (
    <div
      data-testid="row"
      ref={(el) => {
        if (el) {
          Object.defineProperty(el, 'scrollWidth', { value: 300, configurable: true });
          Object.defineProperty(el, 'clientWidth', { value: 100, configurable: true });
        }
        (ref as { current: HTMLDivElement | null }).current = el;
      }}
    />
  );
}
const scrollTo = (x: number) => {
  screen.getByTestId('row').scrollLeft = x;
  fireEvent.scroll(screen.getByTestId('row'));
};
afterEach(() => vi.unstubAllGlobals());

describe('useScrollFade', () => {
  it('marks the edges that have more to scroll to', () => {
    render(<Row />);
    const row = screen.getByTestId('row');
    expect(row.dataset.scrollFade).toBe('end');
    scrollTo(50);
    expect(row.dataset.scrollFade).toBe('start end');
    scrollTo(-50); // RTL
    expect(row.dataset.scrollFade).toBe('start end');
    scrollTo(200);
    expect(row.dataset.scrollFade).toBe('start');
  });

  it('follows a panel that scrolls up and down', () => {
    const el = document.createElement('div');
    Object.defineProperty(el, 'scrollHeight', { value: 300 });
    Object.defineProperty(el, 'clientHeight', { value: 100 });
    const stop = markScrollEdges(el, 'y');
    expect(el.dataset.scrollFade).toBe('end');
    el.scrollTop = 200;
    fireEvent.scroll(el);
    expect(el.dataset.scrollFade).toBe('start');
    stop();
  });

  it('leaves it to CSS where scroll-driven animation is supported', () => {
    vi.stubGlobal('CSS', { supports: () => true });
    render(<Row />);
    expect(screen.getByTestId('row').dataset.scrollFade).toBeUndefined();
  });
});

describe('revealInRow', () => {
  const box = (left: number, right: number) => () => ({ left, right, top: 0, bottom: 40 }) as DOMRect;
  it('stops short of the faded edge', () => {
    const row = document.createElement('div');
    const item = document.createElement('div');
    row.style.scrollPaddingLeft = '20px';
    row.getBoundingClientRect = box(0, 100);
    item.getBoundingClientRect = box(90, 130);
    revealInRow(row, item);
    const pad = parseFloat(getComputedStyle(row).scrollPaddingLeft) || 0;
    expect(row.scrollLeft).toBe(30 + pad);
  });
});
