import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { HTMLAttributes, ReactNode, RefObject } from 'react';
import { PriceDisplay } from '../price-display';
import { Text } from '../typography';
import './StickyAddToCart.css';

export interface StickyAddToCartProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The page's own Add to Bag button (or its wrapper). The bar shows only while this is off screen. */
  watch: RefObject<Element | null>;
  /** Product name, cut to one line */
  name: string;
  /** Current price, already formatted (e.g. "$48.00") */
  price: string;
  /** Original price, already formatted — shown struck through */
  comparePrice?: string;
  /** The action: an `<AddToCartButton size="md" announce={false}>` sharing the main button's status */
  children: ReactNode;
}

/**
 * StickyAddToCart
 *
 * Phones only: keeps the price and the Add to Bag button within thumb's
 * reach while the page's own button is scrolled off screen. Place it outside
 * anything with a transform (a transformed ancestor would pin it to itself
 * instead of the screen).
 *
 * @example
 * <div ref={mainRef}><AddToCartButton status={status} onClick={add} /></div>
 * <StickyAddToCart watch={mainRef} name="Aramid Fiber iPhone 18 Pro Case" price="$69.99">
 *   <AddToCartButton size="md" announce={false} status={status} onClick={add} />
 * </StickyAddToCart>
 */
export const StickyAddToCart = forwardRef<HTMLDivElement, StickyAddToCartProps>(
  function StickyAddToCart({ watch, name, price, comparePrice, children, className, ...props }, ref) {
    // Hidden until measured, so the bar never flashes over a visible button
    const [visible, setVisible] = useState(false);

    // Checked after every render, not once: when the product loads later than
    // the bar, the button to watch doesn't exist yet on the first one.
    const watched = useRef<{ target: Element; observer: IntersectionObserver } | null>(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a ref's target isn't a dependency; it returns early unless the target changed
    useEffect(() => {
      const target = watch.current;
      if (typeof IntersectionObserver === 'undefined' || (watched.current?.target ?? null) === target) return;
      watched.current?.observer.disconnect();
      watched.current = null;
      if (!target) {
        setVisible(false);
        return;
      }
      const observer = new IntersectionObserver((entries) => {
        const last = entries[entries.length - 1];
        if (last) setVisible(!last.isIntersecting);
      });
      observer.observe(target);
      watched.current = { target, observer };
    });
    useEffect(
      () => () => {
        watched.current?.observer.disconnect();
        watched.current = null;
      },
      [],
    );

    // Its height, for the room the page keeps at its end (StickyAddToCart.css).
    // Measured, not a token: enlarged text makes the bar taller.
    const bar = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => bar.current!, []);
    useEffect(() => {
      const root = document.documentElement;
      const publish = () => {
        const height = bar.current?.offsetHeight;
        if (height) root.style.setProperty('--sticky-add-to-cart-size', `${height}px`);
      };
      publish();
      const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(publish);
      if (bar.current) observer?.observe(bar.current, { box: 'border-box' });
      return () => {
        observer?.disconnect();
        root.style.removeProperty('--sticky-add-to-cart-size');
      };
    }, []);

    const classes = ['ds-sticky-add-to-cart', visible && 'ds-sticky-add-to-cart--visible', className]
      .filter(Boolean)
      .join(' ');

    return (
      <div ref={bar} role="region" aria-label={`Buy ${name}`} {...props} className={classes}>
        <div className="ds-sticky-add-to-cart__info">
          <Text as="span" size="sm" weight="medium" className="ds-sticky-add-to-cart__name">
            {name}
          </Text>
          <PriceDisplay price={price} comparePrice={comparePrice} size="sm" />
        </div>
        <div className="ds-sticky-add-to-cart__action">{children}</div>
      </div>
    );
  },
);

StickyAddToCart.displayName = 'StickyAddToCart';
