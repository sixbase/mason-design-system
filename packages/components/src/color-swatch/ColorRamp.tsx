import { forwardRef, useEffect, useState } from 'react';
import type { CSSProperties, HTMLAttributes } from 'react';
import './ColorRamp.css';

export interface ColorRampProps extends HTMLAttributes<HTMLDivElement> {
  /** The family, read out with every step: "Stone" */
  name: string;
  /** Step to hex code, lightest first. Twelve fill the rows. */
  steps: Record<string, string>;
  /** Shown in place of a code that was just copied */
  copiedLabel?: string;
}

/**
 * One color family from light to dark: a strip on a wide screen, two rows on
 * a phone. Pressing a step copies its code.
 */
export const ColorRamp = forwardRef<HTMLDivElement, ColorRampProps>(function ColorRamp(
  { name, steps, copiedLabel = 'Copied', className, ...props },
  ref,
) {
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(null), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = (step: string, hex: string) => {
    // No clipboard without https or permission; the code is on screen anyway
    void navigator.clipboard?.writeText(hex).then(() => setCopied(step), () => {});
  };

  return (
    <div ref={ref} className={['ds-color-ramp', className].filter(Boolean).join(' ')} {...props}>
      <ul className="ds-color-ramp__steps" aria-label={name}>
        {Object.entries(steps).map(([step, hex]) => (
          <li key={step}>
            <button
              type="button"
              className={['ds-color-ramp__step', copied === step && 'ds-color-ramp__step--copied'].filter(Boolean).join(' ')}
              style={{ '--swatch-color': hex } as CSSProperties}
              aria-label={`${name} ${step} ${hex}`}
              onClick={() => copy(step, hex)}
            >
              <span className="ds-color-ramp__name">{step}</span>
              <span className="ds-color-ramp__code">{copied === step ? copiedLabel : hex}</span>
            </button>
          </li>
        ))}
      </ul>
      <span className="ds-color-ramp__sr-only" role="status">{copied && `${copiedLabel}: ${name} ${copied} ${steps[copied]}`}</span>
    </div>
  );
});

ColorRamp.displayName = 'ColorRamp';
