import * as RadixSwitch from '@radix-ui/react-switch';
import { forwardRef, useId } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import { fieldMessage } from '../internal/field';
import '../internal/choice.css';
import './Switch.css';

// ─── Types ────────────────────────────────────────────────

export type SwitchSize = 'sm' | 'md';

export interface SwitchProps extends Omit<ComponentPropsWithoutRef<typeof RadixSwitch.Root>, 'asChild'> {
  /** Visible label next to the switch */
  label?: string;
  /** Helper text below the label */
  hint?: string;
  /** Error message — adds error styling */
  error?: string;
  /**
   * Side the label is on. `start` stretches across the page with the switch at
   * the far end, the way phones lay out a list of settings.
   */
  labelPosition?: 'start' | 'end';
  /** Size of the switch */
  size?: SwitchSize;
}

/**
 * Switch
 *
 * An accessible toggle switch built on Radix UI. Supports label, hint, and
 * error. Use for instant on/off settings — unlike a checkbox, a switch
 * implies the change takes effect immediately.
 *
 * Common ecommerce uses: notification preferences, gift wrapping toggle,
 * billing address same-as-shipping, marketing opt-in in account settings.
 *
 * @example
 * <Switch label="Email me about restocks" />
 * <Switch label="Gift wrapping" hint="Adds $5.00 at checkout" />
 * <Switch label="Accept terms" error="You must enable this to continue" />
 */
export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
  {
    label,
    hint,
    error,
    size = 'md',
    labelPosition = 'end',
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
    'ds-switch-root',
    `ds-switch-root--${size}`,
    labelPosition === 'start' && 'ds-switch-root--label-start',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const trackClasses = [
    'ds-switch-track',
    `ds-switch-track--${size}`,
    error && 'ds-switch-track--error',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootClasses}>
      <RadixSwitch.Root
        ref={ref}
        id={id}
        className={trackClasses}
        disabled={disabled}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
        {...rootProps}
      >
        <RadixSwitch.Thumb className="ds-switch-thumb" />
      </RadixSwitch.Root>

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
Switch.displayName = 'Switch';
