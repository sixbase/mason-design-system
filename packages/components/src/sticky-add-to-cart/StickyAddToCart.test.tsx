import { createRef } from 'react';
import { act, render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AddToCartButton } from '../add-to-cart-button';
import { StickyAddToCart } from './StickyAddToCart';

let notify: (isIntersecting: boolean) => void;
const disconnect = vi.fn();

beforeEach(() => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(cb: (entries: Array<{ isIntersecting: boolean }>) => void) {
        notify = (isIntersecting) => act(() => cb([{ isIntersecting }]));
      }
      observe() {}
      disconnect = disconnect;
    },
  );
});
afterEach(() => vi.unstubAllGlobals());

function setup() {
  const main = createRef<HTMLDivElement>();
  return render(
    <>
      <div ref={main} />
      <StickyAddToCart watch={main} name="Canvas Tote" price="$48.00" comparePrice="$60.00">
        <AddToCartButton size="md" announce={false} />
      </StickyAddToCart>
    </>,
  );
}

const bar = () => screen.getByRole('region', { name: 'Buy Canvas Tote' });

describe('StickyAddToCart', () => {
  it('shows only while the main button is off screen', () => {
    setup();
    expect(bar()).not.toHaveClass('ds-sticky-add-to-cart--visible');
    notify(false);
    expect(bar()).toHaveClass('ds-sticky-add-to-cart--visible');
    notify(true);
    expect(bar()).not.toHaveClass('ds-sticky-add-to-cart--visible');
  });

  it('shows the name, both prices and the action', () => {
    setup();
    expect(screen.getByText('Canvas Tote')).toBeInTheDocument();
    expect(bar()).toHaveTextContent('$48.00');
    expect(bar()).toHaveTextContent('$60.00');
    expect(screen.getByRole('button', { name: 'Add to Bag' })).toBeInTheDocument();
  });

  it('stops watching on unmount', () => {
    setup().unmount();
    expect(disconnect).toHaveBeenCalled();
  });

  it('tells the page how much room it takes, and takes that back on unmount', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(93);
    const { unmount } = setup();
    const room = () => document.documentElement.style.getPropertyValue('--sticky-add-to-cart-size');
    expect(room()).toBe('93px');
    unmount();
    expect(room()).toBe('');
    vi.restoreAllMocks();
  });

  it('stays hidden where IntersectionObserver is missing', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    setup();
    expect(bar()).not.toHaveClass('ds-sticky-add-to-cart--visible');
  });

  it('forwards its ref and has no accessibility violations', async () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <StickyAddToCart ref={ref} watch={createRef()} name="Canvas Tote" price="$48.00">
        <AddToCartButton size="md" announce={false} />
      </StickyAddToCart>,
    );
    expect(ref.current).toBe(bar());
    expect(await axe(container)).toHaveNoViolations();
  });
});
