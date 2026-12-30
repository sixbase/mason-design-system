import * as RadixCheckbox from '@radix-ui/react-checkbox';
import { forwardRef, useId } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import { fieldMessage } from '../internal/field';
import '../internal/choice.css';
import './Checkbox.css';

// ─── Types ────────────────────────────────────────────────

export type CheckboxSize = 'sm' | 'md';

export interface CheckboxProps extends Omit<ComponentPropsWithoutRef<typeof RadixCheckbox.Root>, 'asChild'> {
  /** Visible label next to the checkbox */
  label?: string;
  /** Helper text below the label */
  hint?: string;
  /** Error message — adds error styling */
  error?: string;
  /** Size of the checkbox */
  size?: CheckboxSize;
}

/**
 * Checkbox
 *
 * An accessible checkbox built on Radix UI. Supports indeterminate state,
 * label, hint, and error. All keyboard-accessible by default.
 *
 * Common ecommerce uses: filter panels, newsletter opt-in, terms acceptance,
 * cart item selection.
 *
 * @example
 * <Checkbox label="Remember me" />
 * <Checkbox label="I agree to the terms" error="You must accept the terms" />
 * <Checkbox checked="indeterminate" label="Select all" />
 */
export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(function Checkbox(
  {
    label,
    hint,
    error,
    size = 'md',
    id: idProp,
    className,
    disabled,
    'aria-describedby': ariaDescribedBy,
    ...rootProps
  },
  ref,
) {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const { describedBy, message } = fieldMessage({ id, hint, error, describedBy: ariaDescribedBy });

  const rootClasses = [
    'ds-choice',
    size === 'sm' && 'ds-choice--sm',
    label && 'ds-choice--labelled',
    disabled && 'ds-choice--disabled',
    'ds-checkbox-root',
    `ds-checkbox-root--${size}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const boxClasses = [
    'ds-checkbox-box',
    `ds-checkbox-box--${size}`,
    error && 'ds-checkbox-box--error',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootClasses}>
      <RadixCheckbox.Root
        ref={ref}
        id={id}
        className={boxClasses}
        disabled={disabled}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
        {...rootProps}
      >
        <RadixCheckbox.Indicator className="ds-checkbox-indicator">
          <CheckIcon />
          <DashIcon />
        </RadixCheckbox.Indicator>
      </RadixCheckbox.Root>

      {label && (
        <label
          htmlFor={id}
          className={['ds-choice__label', rootProps.required && 'ds-field-label--required'].filter(Boolean).join(' ')}
        >
          {label}
        </label>
      )}
      {message}
    </div>
  );
});
Checkbox.displayName = 'Checkbox';

// ─── Icon ──────────────────────────────────────────────────

function CheckIcon() {
  return (
    <svg
      className="ds-checkbox-icon ds-checkbox-icon--check"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        pathLength={1}
        d="M3.5 8.5L6.5 11.5L12.5 5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Indeterminate dash. A stroked glyph (currentColor), not a CSS background:
 * forced-colors mode repaints backgrounds to the canvas color, which erased
 * the old ::before dash and made "indeterminate" look unchecked.
 */
function DashIcon() {
  return (
    <svg
      className="ds-checkbox-icon ds-checkbox-icon--dash"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path d="M4 8H12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
