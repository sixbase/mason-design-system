import { useRef } from 'react';
import type { PointerEvent } from 'react';

/** Let go past this share of the sheet's height, it closes */
const CLOSE_AT = 0.25;
/** …or flicked faster than this, in px per ms */
const FLICK = 0.5;
/** A finger that rested this long (ms) before letting go wasn't flicking */
const RESTED = 80;
/** A flicked sheet leaves at the finger's speed, within these times (ms) */
const [QUICKEST, SLOWEST] = [100, 262];

interface Drag {
  pointerId: number;
  panel: HTMLElement;
  /** The backdrop, which lightens as the sheet goes down */
  overlay: HTMLElement | null;
  startY: number;
  lastY: number;
  lastTime: number;
  speed: number;
}

/**
 * Pull a bottom sheet down by its header to close it. Spread the handlers on
 * the header, which needs `touch-action: none`; the nearest dialog follows the
 * finger. Let go, its own transition carries on from there: down when it
 * closes, back up when it stays open.
 */
export function useSheetDrag(onClose: () => void) {
  const dragRef = useRef<Drag | null>(null);

  const release = (event: PointerEvent, cancelled: boolean) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    const { panel, overlay } = drag;
    const distance = Math.max(0, event.clientY - drag.startY);
    const speed = event.timeStamp - drag.lastTime > RESTED ? 0 : drag.speed;
    const closes = !cancelled && (distance > panel.offsetHeight * CLOSE_AT || speed > FLICK);
    const time = Math.min(SLOWEST, Math.max(QUICKEST, (panel.offsetHeight - distance) / Math.max(speed, 0.01)));
    for (const el of [panel, overlay]) {
      if (!el) continue;
      delete el.dataset.dragging;
      el.style.removeProperty(el === panel ? 'translate' : 'opacity');
      if (closes) el.style.setProperty('--drawer-exit-time', `${Math.round(time)}ms`);
    }
    if (closes) onClose();
  };

  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      const panel = event.currentTarget.closest<HTMLElement>('[role="dialog"]');
      if (!panel || event.button > 0 || (event.target as Element).closest('button, a')) return;
      const before = panel.previousElementSibling as HTMLElement | null;
      const overlay = before?.classList.contains('ds-drawer__overlay') ? before : null;
      // Caught while it still slides in: take it from there
      const down = parseFloat(getComputedStyle(panel).translate?.split(' ')[1] ?? '') || 0;
      if (down) panel.style.setProperty('translate', `0 ${down}px`);
      dragRef.current = {
        pointerId: event.pointerId,
        panel,
        overlay,
        startY: event.clientY - down,
        lastY: event.clientY,
        lastTime: event.timeStamp,
        speed: 0,
      };
      panel.dataset.dragging = '';
      if (overlay) overlay.dataset.dragging = '';
      event.currentTarget.setPointerCapture?.(event.pointerId);
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      drag.speed = (event.clientY - drag.lastY) / Math.max(1, event.timeStamp - drag.lastTime);
      drag.lastY = event.clientY;
      drag.lastTime = event.timeStamp;
      const distance = Math.max(0, event.clientY - drag.startY);
      drag.panel.style.setProperty('translate', `0 ${distance}px`);
      drag.overlay?.style.setProperty('opacity', String(Math.max(0, 1 - distance / drag.panel.offsetHeight)));
    },
    onPointerUp: (event: PointerEvent<HTMLElement>) => release(event, false),
    onPointerCancel: (event: PointerEvent<HTMLElement>) => release(event, true),
  };
}
