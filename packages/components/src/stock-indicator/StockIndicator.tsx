import { forwardRef } from 'react';
import type { HTMLAttributes } from 'react';
import { Text } from '../typography/Typography';
import './StockIndicator.css';

export type StockStatus = 'in-stock' | 'low-stock' | 'out-of-stock';

export interface StockIndicatorProps extends HTMLAttributes<HTMLElement> {
  /**
   * Stock status. Missing (inventory not loaded, a null from the API) and with
   * no `label`, nothing renders: it used to fall back to "In stock and ready
   * to ship", a promise the page had no data for.
   */
  status?: StockStatus;
  /** Custom label. Defaults to a label based on status. */
  label?: string;
}

const defaultLabels: Record<StockStatus, string> = {
  'in-stock': 'In stock and ready to ship',
  'low-stock': 'Low stock — order soon',
  'out-of-stock': 'Out of stock',
};

export const StockIndicator = forwardRef<HTMLElement, StockIndicatorProps>(
  function StockIndicator(
    { status, label, className, ...props },
    ref,
  ) {
    const text = label ?? (status && defaultLabels[status]);
    if (!text) return null;
    const animate = status === 'in-stock' || status === 'low-stock';

    return (
      <Text
        ref={ref}
        size="sm"
        muted
        className={[
          'ds-stock-indicator',
          status && `ds-stock-indicator--${status}`,
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      >
        <span
          // Remounted when the status changes, so the new one gets its own beats
          key={status}
          className={[
            'ds-stock-indicator__dot',
            animate && 'ds-stock-indicator__dot--pulse',
          ]
            .filter(Boolean)
            .join(' ')}
        />
        {text}
      </Text>
    );
  },
);
StockIndicator.displayName = 'StockIndicator';
