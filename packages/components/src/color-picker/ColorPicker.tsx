import { forwardRef, useRef } from 'react';
import type { CSSProperties, HTMLAttributes, KeyboardEvent } from 'react';
import { isRtl } from '../internal/direction';
import '../internal/swatch.css';
import './ColorPicker.css';

export interface ColorOption {
  /** CSS color value */
  color: string;
  /** Accessible label for this color (e.g. "Carbon Black") */
  label: string;
  /** Unique value identifier */
  value: string;
  /** Out of stock but still choosable: struck through, and announced */
  unavailable?: boolean;
  /** Doesn't exist in this combination: shown dimmed, can't be chosen */
  disabled?: boolean;
}

/** Swatch diameter step. */
export type ColorPickerSize = 'sm' | 'md' | 'lg';

export interface ColorPickerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Available color options */
  options: ColorOption[];
  /**
   * Currently selected value. Controlled only — the picker keeps no
   * selection of its own, so pass `value` and update it in `onChange`.
   */
  value?: string;
  /** Called with the chosen option's `value` (not an event) */
  onChange?: (value: string) => void;
  /** Size of the swatches */
  size?: ColorPickerSize;
  /** Show the selected option's name next to the swatch group */
  showLabel?: boolean;
}

/**
 * ColorPicker
 *
 * A group of selectable color swatches. Used for product option selection
 * such as choosing a case color on a PDP.
 *
 * Follows the WAI-ARIA radio group pattern: one tab stop (roving tabindex),
 * arrow keys move and select, Space selects the focused swatch.
 */
export const ColorPicker = forwardRef<HTMLDivElement, ColorPickerProps>(
  function ColorPicker(
    { options, value, onChange, size = 'md', showLabel = false, className, ...props },
    ref,
  ) {
    const buttonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

    const selectedIndex = options.findIndex((option) => option.value === value);
    const selected = options[selectedIndex];
    // Roving tabindex: the selected swatch is the single tab stop;
    // fall back to the first one that can be chosen.
    const tabStopIndex = selected && !selected.disabled ? selectedIndex : options.findIndex((option) => !option.disabled);

    const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
      // Swatches lay out right-to-left in RTL, so the horizontal arrows swap.
      const rtl = isRtl(event.currentTarget);
      const forwardKey = rtl ? 'ArrowLeft' : 'ArrowRight';
      const backwardKey = rtl ? 'ArrowRight' : 'ArrowLeft';

      let step: number;
      if (event.key === forwardKey || event.key === 'ArrowDown') {
        step = 1;
      } else if (event.key === backwardKey || event.key === 'ArrowUp') {
        step = -1;
      } else {
        return;
      }
      const choosable = options.filter((option, i) => i === index || !option.disabled);
      const from = choosable.indexOf(options[index]!);
      const next = choosable[(from + step + choosable.length) % choosable.length];
      if (!next) return;
      event.preventDefault();
      // A one-swatch group wraps onto itself — don't report a "change".
      if (next.value !== value) onChange?.(next.value);
      buttonRefs.current.get(next.value)?.focus();
    };

    const classes = [
      'ds-color-picker',
      `ds-color-picker--${size}`,
      className,
    ]
      .filter(Boolean)
      .join(' ');

    const group = (
      <div
        ref={ref}
        className={classes}
        role="radiogroup"
        {...props}
      >
        {options.map((option, index) => (
          <button
            key={option.value}
            ref={(node) => {
              if (node) {
                buttonRefs.current.set(option.value, node);
              } else {
                buttonRefs.current.delete(option.value);
              }
            }}
            type="button"
            className={[
              'ds-color-picker__btn',
              value === option.value && 'ds-color-picker__btn--active',
              option.unavailable && 'ds-color-picker__btn--unavailable',
            ]
              .filter(Boolean)
              .join(' ')}
            aria-label={option.unavailable ? `${option.label} (out of stock)` : option.label}
            aria-checked={value === option.value}
            role="radio"
            disabled={option.disabled}
            tabIndex={index === tabStopIndex ? 0 : -1}
            onClick={() => onChange?.(option.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            <span className="ds-swatch ds-color-picker__color" style={{ '--swatch-color': option.color } as CSSProperties} />
          </button>
        ))}
      </div>
    );

    if (!showLabel) return group;

    return (
      <div className="ds-color-picker-root">
        {group}
        <span className="ds-color-picker-label">
          {selected && <span>{selected.label}</span>}
          {/* In an attribute, not as text: only there for their width */}
          {options.map((option) => (
            <span key={option.value} className="ds-color-picker-label__sizer" data-label={option.label} aria-hidden="true" />
          ))}
        </span>
      </div>
    );
  },
);

ColorPicker.displayName = 'ColorPicker';
