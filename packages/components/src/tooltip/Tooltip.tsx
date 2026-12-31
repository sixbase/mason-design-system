import * as RadixTooltip from '@radix-ui/react-tooltip';
import { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
import type { ComponentPropsWithoutRef, PointerEvent, ReactNode } from 'react';
import './Tooltip.css';

// ─── Types ────────────────────────────────────────────────

export type TooltipSide = 'top' | 'right' | 'bottom' | 'left';
export type TooltipAlign = 'start' | 'center' | 'end';

/**
 * Default open delay. φ transition scale: 262ms = var(--transition-duration-slow).
 * Keep in sync with the tokens — CSS custom properties are not readable in JS
 * without a runtime lookup, so the value is mirrored here.
 */
const DEFAULT_DELAY_DURATION = 262;

/** Collision padding: 16px = var(--spacing-4). Keeps content clear of viewport edges. */
const COLLISION_PADDING = 16;

/** Keeps the tail off the rounded corners when the bubble slides away from a screen edge. */
const ARROW_PADDING = 8;

/** Gap between trigger and tooltip: 4px = var(--spacing-1). */
const DEFAULT_SIDE_OFFSET = 4;

/** The tail, in px. Half as tall as it is wide, plus the soft corners where it meets the bubble. */
const ARROW = { width: 14, height: 6 };

/**
 * After one tooltip, the next opens at once for this long: reading along a row
 * of icons, nobody should wait for each name. 424ms = --transition-duration-slower.
 */
const WARM_MS = 424;

/** The tooltip that is open now, and until when the next one may skip the wait. One per page. */
const page: { close: (() => void) | null; warmUntil: number } = { close: null, warmUntil: 0 };

export interface TooltipProps
  extends Omit<ComponentPropsWithoutRef<typeof RadixTooltip.Content>, 'content'> {
  /** Tooltip text or content shown in the floating bubble */
  content: ReactNode;
  /** The trigger element — must accept a ref (Radix `asChild`) */
  children: ReactNode;
  /** Preferred side — flips automatically on collision */
  side?: TooltipSide;
  /** Alignment along the trigger edge */
  align?: TooltipAlign;
  /** Delay before showing, in ms. Defaults to 262 (= --transition-duration-slow) */
  delayDuration?: number;
  /** Controlled open state */
  open?: boolean;
  /** Initial open state (uncontrolled) */
  defaultOpen?: boolean;
  /** Open state change handler */
  onOpenChange?: (open: boolean) => void;
}

/**
 * Tooltip
 *
 * A small floating label that appears on hover or keyboard focus. Built on
 * Radix UI Tooltip for correct positioning, collision handling, and ARIA wiring.
 *
 * Provider-wrapped convenience API — each Tooltip carries its own provider,
 * so no app-level setup is required.
 *
 * Accessibility note: tooltips never appear on touch devices. Never make the
 * tooltip the only way to access information — it must be supplementary.
 *
 * @example
 * <Tooltip content="Add to wishlist">
 *   <Button variant="ghost" aria-label="Add to wishlist"><Heart /></Button>
 * </Tooltip>
 */
export const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(function Tooltip(
  {
    content,
    children,
    side = 'top',
    align = 'center',
    delayDuration = DEFAULT_DELAY_DURATION,
    open,
    defaultOpen,
    onOpenChange,
    className,
    sideOffset = DEFAULT_SIDE_OFFSET,
    collisionPadding = COLLISION_PADDING,
    ...contentProps
  },
  ref,
) {
  const [openHere, setOpenHere] = useState(defaultOpen ?? false);
  const isOpen = open ?? openHere;
  // Set when this one took over from its neighbor, so it skips the entrance
  const [next, setNext] = useState(false);

  const change = useCallback(
    (value: boolean) => {
      setOpenHere(value);
      if (!value) setNext(false);
      onOpenChange?.(value);
    },
    [onOpenChange],
  );
  const latest = useRef(change);
  latest.current = change;

  useEffect(() => {
    if (!isOpen) return;
    const close = () => latest.current(false);
    page.close = close;
    return () => {
      if (page.close === close) page.close = null;
      page.warmUntil = performance.now() + WARM_MS;
    };
  }, [isOpen]);

  // Already open, so Radix must not start its own wait: it would open a second time
  const tookOver = useRef(false);
  const move = (event: PointerEvent) => {
    if (tookOver.current) event.preventDefault();
  };
  const enter = (event: PointerEvent) => {
    tookOver.current = false;
    if (event.pointerType === 'touch' || isOpen) return;
    const warm = page.close !== null || performance.now() < page.warmUntil;
    setNext(warm);
    tookOver.current = warm;
    if (!warm) return;
    page.close?.();
    change(true);
  };

  const contentClasses = ['ds-tooltip', next && 'ds-tooltip--next', className].filter(Boolean).join(' ');

  return (
    <RadixTooltip.Provider delayDuration={delayDuration}>
      <RadixTooltip.Root open={isOpen} onOpenChange={change}>
        <RadixTooltip.Trigger asChild onPointerEnter={enter} onPointerMove={move}>
          {children}
        </RadixTooltip.Trigger>
        <RadixTooltip.Portal>
          <RadixTooltip.Content
            ref={ref}
            className={contentClasses}
            side={side}
            align={align}
            sideOffset={sideOffset}
            collisionPadding={collisionPadding}
            arrowPadding={ARROW_PADDING}
            {...contentProps}
          >
            {content}
            {/* Decorative: without aria-hidden the SVG surfaced as an unnamed image */}
            <RadixTooltip.Arrow asChild {...ARROW}>
              <svg className="ds-tooltip__arrow" viewBox="0 0 14 6" aria-hidden="true">
                <path d="M0-1V0C2.6 0 3.5 1 4.5 2.4L6 4.7C6.5 5.5 7.5 5.5 8 4.7L9.5 2.4C10.5 1 11.4 0 14 0V-1Z" />
              </svg>
            </RadixTooltip.Arrow>
          </RadixTooltip.Content>
        </RadixTooltip.Portal>
      </RadixTooltip.Root>
    </RadixTooltip.Provider>
  );
});
Tooltip.displayName = 'Tooltip';
