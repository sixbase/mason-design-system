import * as Dialog from '@radix-ui/react-dialog';
import { forwardRef, useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { X } from '../icon';
import { BrowserEdge } from '../internal/browser-edge';
import { dialogOpener, focusOnOpen, returnFocus, trackDialogOpeners } from '../internal/dialog-opener';
import { isRtl } from '../internal/direction';
import { keepOpenForToast } from '../internal/keep-open-for-toast';
import { useKeyboardInset } from '../internal/use-keyboard-inset';
import { useScrollBody } from '../internal/use-scroll-body';
import { useSheetDrag } from '../internal/use-sheet-drag';
import '../internal/leave.css';
import '../internal/overlay-close.css';
import './Drawer.css';

// ─── Types ────────────────────────────────────────────────

export type DrawerSide = 'start' | 'end' | 'left' | 'right' | 'bottom';
export type DrawerSize = 'sm' | 'md' | 'lg';

export interface DrawerProps {
  /** Whether the drawer is open */
  open: boolean;
  /** Callback when the open state changes */
  onOpenChange: (open: boolean) => void;
  /**
   * Which edge the drawer slides from (default `'end'`). `start` is where
   * reading starts: left, or right on a right-to-left page. `bottom` is a
   * bottom sheet.
   */
  side?: DrawerSide;
  /**
   * Width preset for left/right drawers — maps to the modal size tokens
   * (`--size-modal-sm/md/lg`). Ignored for `side="bottom"`. Default `'md'`.
   */
  size?: DrawerSize;
  /** CSS width value (overrides `size`; ignored below 640px, where the drawer fills the screen) */
  width?: string;
  /** Shown at the top, beside the close button, and read by screen readers */
  title: string;
  /** Keep the title for screen readers only, e.g. when the content opens with a picture */
  hideTitle?: boolean;
  /** Shown where the title would be, such as the logo. Screen readers still hear `title` */
  logo?: ReactNode;
  /**
   * Accessible description announced when the drawer opens.
   * When omitted, `aria-describedby` is not set (no redundant text for screen readers).
   */
  description?: string;
  /** Drawer body content; it scrolls when it is too long */
  children: ReactNode;
  /** Stays at the bottom while the body scrolls: Checkout, Apply */
  footer?: ReactNode;
  /** What screen readers call the × button */
  closeLabel?: string;
  /** Additional class name on the panel */
  className?: string;
}

// ─── Component ────────────────────────────────────────────

export const Drawer = forwardRef<HTMLDivElement, DrawerProps>(
  function Drawer(
    {
      open,
      onOpenChange,
      side: sideProp = 'end',
      size = 'md',
      width,
      title,
      hideTitle = false,
      logo,
      description,
      children,
      footer,
      closeLabel = 'Close',
      className,
    },
    ref,
  ) {
    const rtl = open && typeof document !== 'undefined' && isRtl(document.documentElement);
    const side =
      sideProp === 'start' ? (rtl ? 'right' : 'left')
      : sideProp === 'end' ? (rtl ? 'left' : 'right')
      : sideProp;
    const isBottom = side === 'bottom';

    // Drawer is controlled and has no Dialog.Trigger, so Radix's close
    // handler focused `triggerRef.current` — null — and keyboard focus fell
    // to <body> (WCAG 2.4.3). Remember what had focus when the drawer
    // opened (usually the button that opened it) and hand focus back to it.
    const returnFocusRef = useRef<HTMLElement | null>(null);
    // Safari never focuses the button that was clicked/tapped, so the opener
    // is taken from the last press there (see internal/dialog-opener).
    useEffect(() => trackDialogOpeners(), []);
    const [setBodyNode, bodyOverflows] = useScrollBody();
    const setBackdrop = useKeyboardInset();
    const drag = useSheetDrag(() => onOpenChange(false));

    const classes = [
      'ds-drawer__panel',
      `ds-drawer__panel--${side}`,
      !isBottom && `ds-drawer__panel--size-${size}`,
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <Dialog.Root open={open} onOpenChange={onOpenChange}>
        <Dialog.Portal>
          <Dialog.Overlay ref={setBackdrop} className="ds-drawer__overlay" />
          <Dialog.Content
            ref={ref}
            className={classes}
            // No aria-describedby override: Radix (≥1.1.23) only sets it
            // while a Dialog.Description is mounted, which is exactly when
            // `description` is given.
            onInteractOutside={keepOpenForToast}
            // Fires before focus moves in, so activeElement is still the opener
            onOpenAutoFocus={(event) => {
              returnFocusRef.current = dialogOpener();
              focusOnOpen(event);
            }}
            onCloseAutoFocus={(event) => {
              const opener = returnFocusRef.current;
              returnFocusRef.current = null;
              if (opener?.isConnected) {
                event.preventDefault();
                returnFocus(opener);
              }
            }}
            style={
              width && !isBottom
                ? ({ '--drawer-width': width } as React.CSSProperties)
                : undefined
            }
          >
            {!isBottom && <BrowserEdge />}
            <div className="ds-drawer__header" {...(isBottom && drag)}>
              {isBottom && <div className="ds-drawer__handle" aria-hidden="true" />}
              <Dialog.Title className={hideTitle || logo ? 'ds-drawer__hidden' : 'ds-drawer__title'}>
                {title}
              </Dialog.Title>
              {logo}
              <Dialog.Close
                type="button"
                className="ds-overlay-close ds-drawer__close"
                aria-label={closeLabel}
              >
                <X size="sm" />
              </Dialog.Close>
            </div>
            {description && (
              <Dialog.Description className="ds-drawer__hidden">{description}</Dialog.Description>
            )}

            <div
              ref={setBodyNode}
              className="ds-drawer__body ds-scroll-fade ds-scroll-fade--y"
              // A scrollable region must be keyboard-focusable (WCAG 2.1.1,
              // axe scrollable-region-focusable) — see useScrollBody.
              // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
              tabIndex={bodyOverflows ? 0 : undefined}
            >
              {children}
            </div>
            {footer && <div className="ds-drawer__footer">{footer}</div>}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    );
  },
);

Drawer.displayName = 'Drawer';
