import { forwardRef, useEffect, useMemo, useRef } from 'react';
import type { ReactNode } from 'react';
import { Drawer } from '../drawer';
import { Text } from '../typography';
import { Button } from '../button';
import { EmptyState } from '../empty-state';
import { ShoppingBag } from '../icon';
import { CartLineItem } from '../cart-line-item';
import type { CartLineItemOption } from '../cart-line-item';
import { formatMoney } from '../internal/format-money';
import { useChangeAnnouncement } from '../internal/use-change-announcement';
import { safeHref } from '../internal/safe-url';
import './CartDrawer.css';

// ─── Types ────────────────────────────────────────────────

export interface CartDrawerItemData {
  /** Unique identifier for the cart line */
  id: string;
  /** Product name */
  name: string;
  /** Unit price in cents */
  price: number;
  /** Original price in cents (shown with strikethrough when on sale) */
  compareAtPrice?: number;
  /** Quantity in cart */
  quantity: number;
  /** Maximum allowed quantity */
  maxQuantity?: number;
  /** Product image URL */
  image?: string;
  /** Alt text for product image */
  imageAlt?: string;
  /** Product options (e.g., Size, Color) */
  options?: CartLineItemOption[];
  /** Link to product detail page */
  href?: string;
}

export interface CartDrawerLabels {
  /** Drawer heading; the item count is added after it */
  title: string;
  subtotal: string;
  checkout: string;
  continueShopping: string;
}

const DEFAULT_LABELS: CartDrawerLabels = {
  title: 'Your Bag',
  subtotal: 'Subtotal',
  checkout: 'Checkout',
  continueShopping: 'Continue Shopping',
};

export interface CartDrawerProps {
  /** Whether the drawer is open */
  open: boolean;
  /** Callback when the open state changes */
  onOpenChange: (open: boolean) => void;
  /** Cart line items */
  items: CartDrawerItemData[];
  /** Cart subtotal in cents */
  subtotal: number;
  /** Currency code for formatting */
  currency?: string;
  /** BCP 47 locale for the subtotal and every line (default `'en-US'`) */
  locale?: string;
  /** Callback when item quantity changes */
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  /** Callback when an item is removed */
  onRemoveItem: (itemId: string) => void;
  /** URL for checkout button */
  checkoutUrl?: string;
  /** Message shown when cart is empty */
  emptyMessage?: string;
  /** Replace any of the drawer's own words, e.g. for another language */
  labels?: Partial<CartDrawerLabels>;
  /** Additional class name */
  className?: string;
  /** Content to render in the footer before the subtotal (e.g., shipping note) */
  children?: ReactNode;
}

// ─── Helpers ──────────────────────────────────────────────

/**
 * Speaks the item count only when it changes while the drawer is open. It
 * mounts with the drawer's content, empty: filled on mount, it was read in
 * browse mode as a hidden repeat of the visible "Your Bag (4)".
 */
function CartCountAnnouncer({ itemCount }: { itemCount: number }) {
  const text = useChangeAnnouncement(
    itemCount > 0
      ? `${itemCount} ${itemCount === 1 ? 'item' : 'items'} in your cart`
      : 'Your cart is empty',
  );
  return (
    <div aria-live="polite" aria-atomic="true" className="ds-sr-only">
      {text}
    </div>
  );
}

// ─── Component ────────────────────────────────────────────

export const CartDrawer = forwardRef<HTMLDivElement, CartDrawerProps>(
  function CartDrawer(
    {
      open,
      onOpenChange,
      items,
      subtotal,
      currency = 'USD',
      locale,
      onUpdateQuantity,
      onRemoveItem,
      checkoutUrl = '/checkout',
      emptyMessage = 'Your bag is empty',
      labels,
      className,
      children,
    },
    ref,
  ) {
    const itemCount = useMemo(
      () => items.reduce((sum, item) => sum + item.quantity, 0),
      [items],
    );

    const text = { ...DEFAULT_LABELS, ...labels };
    const drawerTitle = itemCount > 0 ? `${text.title} (${itemCount})` : text.title;

    const isEmpty = items.length === 0;

    // Removing a line unmounts the Remove button that had focus; Radix then
    // parks focus on the panel itself, and the keyboard user starts over
    // from the top of the drawer. Once the line is gone, focus the Remove
    // button of the line now in its place (or the last one), or the empty
    // state's button when the bag is empty.
    const contentRef = useRef<HTMLDivElement>(null);
    const removedIndexRef = useRef<number | null>(null);
    useEffect(() => {
      const index = removedIndexRef.current;
      if (index === null) return;
      const content = contentRef.current;
      const focused = document.activeElement;
      const lost =
        !focused || focused === document.body || focused.getAttribute('role') === 'dialog';
      if (!lost) {
        // Still on the Remove button (update not in yet): keep waiting.
        if (!content?.contains(focused)) removedIndexRef.current = null;
        return;
      }
      removedIndexRef.current = null;
      const removeButtons = content?.querySelectorAll<HTMLElement>('.ds-cart-line-item__remove button');
      if (removeButtons && removeButtons.length > 0) {
        removeButtons[Math.min(index, removeButtons.length - 1)]?.focus();
        return;
      }
      content?.querySelector<HTMLElement>('.ds-cart-drawer__empty button')?.focus();
    });

    const classes = ['ds-cart-drawer', className].filter(Boolean).join(' ');

    return (
      <Drawer
        ref={ref}
        open={open}
        onOpenChange={onOpenChange}
        side="right"
        title={drawerTitle}
        className={classes}
        footer={
          !isEmpty && (
            <div className="ds-cart-drawer__footer">
              {children}
              <div className="ds-cart-drawer__subtotal">
                <Text size="base" weight="medium">
                  {text.subtotal}
                </Text>
                <Text
                  size="base"
                  weight="semibold"
                  className="ds-cart-drawer__subtotal-value"
                >
                  {formatMoney(subtotal, currency, locale)}
                </Text>
              </div>
              <Button
                variant="primary"
                size="lg"
                fullWidth
                asChild
              >
                <a href={safeHref(checkoutUrl)}>{text.checkout}</a>
              </Button>
              <Button
                variant="ghost"
                size="md"
                fullWidth
                onClick={() => onOpenChange(false)}
              >
                {text.continueShopping}
              </Button>
            </div>
          )
        }
      >
        <div ref={contentRef} className="ds-cart-drawer__content">
          {isEmpty ? (
            /* ── Empty state ───────────────────────────────── */
            <EmptyState
              compact
              headingLevel="h3"
              icon={<ShoppingBag />}
              heading={emptyMessage}
              action={{ label: text.continueShopping, onClick: () => onOpenChange(false) }}
              className="ds-cart-drawer__empty"
            />
          ) : (
            <>
              {/* ── Items list ─────────────────────────────── */}
              <div className="ds-cart-drawer__items">
                {items.map((item, index) => (
                  <CartLineItem
                    key={item.id}
                    compact
                    id={item.id}
                    name={item.name}
                    price={item.price}
                    compareAtPrice={item.compareAtPrice}
                    // Lines must format in the drawer's currency and locale —
                    // they used to show $ beside a € subtotal.
                    currency={currency}
                    locale={locale}
                    quantity={item.quantity}
                    maxQuantity={item.maxQuantity}
                    image={item.image}
                    imageAlt={item.imageAlt}
                    options={item.options}
                    href={item.href}
                    onQuantityChange={(qty) => onUpdateQuantity(item.id, qty)}
                    onRemove={() => {
                      removedIndexRef.current = index;
                      onRemoveItem(item.id);
                    }}
                  />
                ))}
              </div>

            </>
          )}
        </div>

        {/* Live region for item count announcements */}
        <CartCountAnnouncer itemCount={itemCount} />
      </Drawer>
    );
  },
);

CartDrawer.displayName = 'CartDrawer';
