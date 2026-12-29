/**
 * Toasts float above dialogs, but Radix counts a press on one as a press
 * outside, so tapping "Undo" over the bag also closed the bag. Call from a
 * dialog's onInteractOutside.
 */
export function keepOpenForToast(event: { target: EventTarget | null; preventDefault: () => void; detail?: { originalEvent?: Event } }): void {
  const target = event.detail?.originalEvent?.target ?? event.target;
  if (target instanceof Element && target.closest('.ds-toast-container')) event.preventDefault();
}
