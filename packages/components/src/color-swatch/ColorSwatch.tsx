import { forwardRef } from 'react';
import type { CSSProperties, HTMLAttributes } from 'react';
import '../internal/swatch.css';
import './ColorSwatch.css';

export interface ColorSwatchProps extends HTMLAttributes<HTMLDivElement> {
  /** CSS color value or CSS variable reference */
  color: string;
  /** Token name label */
  name: string;
  /** Optional hex / raw value to display */
  value?: string;
}

/**
 * One color from the design system with its name, for the color sheets.
 * Children go under the name. The sample is announced as an image that names
 * the token and its value, so a screen reader hears the actual color.
 */
export const ColorSwatch = forwardRef<HTMLDivElement, ColorSwatchProps>(function ColorSwatch(
  { color, name, value, className, children, ...props },
  ref,
) {
  return (
    <div ref={ref} className={['ds-color-swatch', className].filter(Boolean).join(' ')} {...props}>
      <div
        className="ds-swatch ds-color-swatch__sample"
        style={{ '--swatch-color': color } as CSSProperties}
        role="img"
        aria-label={`${name}: ${value ?? color}`}
      />
      <div className="ds-color-swatch__info">
        <span className="ds-color-swatch__name">{name}</span>
        {value && <span className="ds-color-swatch__value">{value}</span>}
        {children}
      </div>
    </div>
  );
});

ColorSwatch.displayName = 'ColorSwatch';
