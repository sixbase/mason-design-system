import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

// useLayoutEffect warns during SSR; it is only needed in the browser.
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * A function that never changes identity but always calls the latest
 * `callback`. For event handlers handed to `memo` children: consumers pass
 * inline arrows, and a new one on every render would defeat the memo.
 * Call it from events only, never while rendering.
 */
export function useStableCallback<Args extends unknown[]>(callback: (...args: Args) => void): (...args: Args) => void {
  const latest = useRef(callback);
  useIsomorphicLayoutEffect(() => {
    latest.current = callback;
  });
  return useCallback((...args: Args) => latest.current(...args), []);
}
