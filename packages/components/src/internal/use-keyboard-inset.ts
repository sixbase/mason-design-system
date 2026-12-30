import { useEffect, useState } from 'react';

/** Less than this is a toolbar or an accessory bar, not a keyboard */
const KEYBOARD_MIN = 120;

/**
 * Phones draw their keyboard over the page without telling CSS: `100dvh` and
 * `bottom: 0` still reach under it, so a dialog's Save button was hidden while
 * typing. While a dialog is open, the part of the screen the keyboard leaves
 * is published on <html> as --keyboard-top (iOS slides the page up under the
 * status bar) and --keyboard-inset; dialogs and toasts fit themselves to it.
 *
 * Returns a callback ref for the dialog's backdrop, whose box is the full
 * screen as fixed elements see it.
 */
export function useKeyboardInset() {
  const [backdrop, setBackdrop] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const view = window.visualViewport;
    if (!backdrop || !view) return undefined;
    const root = document.documentElement.style;
    const clear = () => {
      root.removeProperty('--keyboard-top');
      root.removeProperty('--keyboard-inset');
    };
    const update = () => {
      const screen = backdrop.getBoundingClientRect();
      // Pinched in, the visible part is the shopper's choice: leave it alone
      if (view.scale > 1.01 || screen.height - view.height < KEYBOARD_MIN) return clear();
      root.setProperty('--keyboard-top', `${Math.max(0, view.offsetTop)}px`);
      root.setProperty('--keyboard-inset', `${Math.max(0, screen.bottom - view.offsetTop - view.height)}px`);
      return undefined;
    };
    update();
    view.addEventListener('resize', update);
    view.addEventListener('scroll', update);
    return () => {
      view.removeEventListener('resize', update);
      view.removeEventListener('scroll', update);
      clear();
    };
  }, [backdrop]);
  return setBackdrop;
}
