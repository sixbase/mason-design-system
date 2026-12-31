import { useEffect, useState } from 'react';
import { markScrollEdges } from './use-scroll-fade';

/**
 * A row that scrolls sideways on some screens and fits on others. While it
 * overflows it has to be a tab stop, or a keyboard can't scroll it (WCAG
 * 2.1.1); where it fits, a tab stop would do nothing. Pair with
 * `ds-scroll-fade`. Returns a callback ref and whether the row overflows.
 */
export function useScrollRow() {
  const [node, setNode] = useState<HTMLElement | null>(null);
  const [overflows, setOverflows] = useState(false);
  useEffect(() => (node ? markScrollEdges(node) : undefined), [node]);
  useEffect(() => {
    if (!node || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => setOverflows(node.scrollWidth > node.clientWidth + 1));
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);
  return [setNode, overflows] as const;
}
