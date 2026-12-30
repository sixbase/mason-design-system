import { useRef } from 'react';
import type { PointerEvent } from 'react';

/** Let go past this share of the sheet's height, it closes */
const CLOSE_AT = 0.25;
/** …or flicked faster than this, in px per ms */
const FLICK = 0.5;

interface Drag {
  pointerId: number;
  panel: HTMLElement;
  startY: number;
  lastY: number;
  lastTime: number;
  speed: number;
}

/**
 * Pull a bottom sheet down by its header to close it. Spread the handlers on
 * the header, which needs `touch-action: none`; the nearest dialog follows the
 * finger. `translate` rather than `transform`, which the slide-in animation
 * holds on to.
 */
export function useSheetDrag(onClose: () => void) {
  const dragRef = useRef<Drag | null>(null);

  const release = (event: PointerEvent, cancelled: boolean) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    const { panel } = drag;
    delete panel.dataset.dragging;
    const distance = Math.max(0, event.clientY - drag.startY);
    const settle = () => panel.style.removeProperty('translate');
    if (cancelled || (distance < panel.offsetHeight * CLOSE_AT && drag.speed < FLICK)) {
      settle();
      return;
    }
    onClose();
    // The page may keep it open (`open` stays true): slide back up then
    requestAnimationFrame(() => {
      if (panel.dataset.state === 'open') settle();
    });
  };

  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      const panel = event.currentTarget.closest<HTMLElement>('[role="dialog"]');
      if (!panel || event.button > 0 || (event.target as Element).closest('button, a')) return;
      dragRef.current = {
        pointerId: event.pointerId,
        panel,
        startY: event.clientY,
        lastY: event.clientY,
        lastTime: event.timeStamp,
        speed: 0,
      };
      panel.dataset.dragging = '';
      event.currentTarget.setPointerCapture?.(event.pointerId);
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      drag.speed = (event.clientY - drag.lastY) / Math.max(1, event.timeStamp - drag.lastTime);
      drag.lastY = event.clientY;
      drag.lastTime = event.timeStamp;
      drag.panel.style.setProperty('translate', `0 ${Math.max(0, event.clientY - drag.startY)}px`);
    },
    onPointerUp: (event: PointerEvent<HTMLElement>) => release(event, false),
    onPointerCancel: (event: PointerEvent<HTMLElement>) => release(event, true),
  };
}
