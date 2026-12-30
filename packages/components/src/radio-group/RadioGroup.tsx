import * as RadixRadioGroup from '@radix-ui/react-radio-group';
import { createContext, forwardRef, useContext, useId } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import { fieldLabel, fieldMessage } from '../internal/field';
import '../internal/choice.css';
import './RadioGroup.css';

// ─── Types ────────────────────────────────────────────────

export type RadioGroupSize = 'sm' | 'md';
/** `card` puts each option in a bordered row, for shipping or payment */
export type RadioGroupVariant = 'plain' | 'card';
export type RadioGroupOrientation = 'horizontal' | 'vertical';

export interface RadioGroupProps
  extends Omit<ComponentPropsWithoutRef<typeof RadixRadioGroup.Root>, 'asChild' | 'orientation'> {
  /** Visible label for the whole group */
  label?: string;
  /** Helper text below the group */
  hint?: string;
  /** Error message — adds error styling to all items */
  error?: string;
  /** Size of the radio circles */
  size?: RadioGroupSize;
  /** Plain list, or a bordered card per option */
  variant?: RadioGroupVariant;
  /** Layout direction of the items */
  orientation?: RadioGroupOrientation;
}

export interface RadioGroupItemProps
  extends Omit<ComponentPropsWithoutRef<typeof RadixRadioGroup.Item>, 'asChild'> {
  /** Visible label next to the radio */
  label: string;
  /** Optional helper text below the item label */
  description?: string;
  /** Short text at the end of a card, like a price */
  detail?: string;
}

// ─── Context (group → items) ──────────────────────────────

interface RadioGroupContextValue {
  size: RadioGroupSize;
  variant: RadioGroupVariant;
  hasError: boolean;
  groupDisabled: boolean;
}

const RadioGroupContext = createContext<RadioGroupContextValue>({
  size: 'md',
  variant: 'plain',
  hasError: false,
  groupDisabled: false,
});

// ─── RadioGroup ───────────────────────────────────────────

/**
 * RadioGroup
 *
 * An accessible radio group built on Radix UI. Group-level label, hint, and
 * error; per-item label and optional description. Arrow keys move selection.
 *
 * Common ecommerce uses: shipping method, payment method, delivery frequency,
 * product option pickers where only one choice is valid.
 *
 * @example
 * <RadioGroup label="Shipping method" defaultValue="standard">
 *   <RadioGroupItem value="standard" label="Standard" description="4–7 business days" />
 *   <RadioGroupItem value="express" label="Express" description="1–2 business days" />
 * </RadioGroup>
 */
export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
  {
    label,
    hint,
    error,
    size = 'md',
    variant = 'plain',
    orientation = 'vertical',
    id: idProp,
    className,
    disabled,
    children,
    'aria-describedby': ariaDescribedBy,
    ...rootProps
  },
  ref,
) {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const labelId = `${id}-label`;
  const { describedBy, message } = fieldMessage({ id, hint, error, describedBy: ariaDescribedBy });

  const rootClasses = ['ds-radio-group-root', variant === 'card' && 'ds-radio-group-root--card', className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootClasses}>
      {label && (
        <span id={labelId} className={fieldLabel(rootProps.required)}>
          {label}
        </span>
      )}

      <RadixRadioGroup.Root
        ref={ref}
        id={id}
        className="ds-radio-group-items"
        // Orientation is layout only. Passed to Radix it also restricts the
        // roving focus to one arrow pair — Left/Right did nothing in a
        // vertical group — whereas native radios and the WAI-ARIA radio
        // pattern move on all four arrows. Set the attributes by hand and
        // leave Radix unrestricted.
        aria-orientation={orientation}
        data-orientation={orientation}
        disabled={disabled}
        aria-labelledby={label ? labelId : undefined}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
        {...rootProps}
      >
        <RadioGroupContext.Provider value={{ size, variant, hasError: Boolean(error), groupDisabled: Boolean(disabled) }}>
          {children}
        </RadioGroupContext.Provider>
      </RadixRadioGroup.Root>

      {message}
    </div>
  );
});
RadioGroup.displayName = 'RadioGroup';

// ─── RadioGroupItem ───────────────────────────────────────

/**
 * RadioGroupItem
 *
 * A single option inside a RadioGroup. Label is required; description is
 * optional and announced via aria-describedby, like a card's detail.
 */
export const RadioGroupItem = forwardRef<HTMLButtonElement, RadioGroupItemProps>(
  function RadioGroupItem({ label, description, detail, id: idProp, className, ...itemProps }, ref) {
    const { size, variant, hasError, groupDisabled } = useContext(RadioGroupContext);

    const generatedId = useId();
    const id = idProp ?? generatedId;
    const descriptionId = `${id}-description`;

    const detailId = `${id}-detail`;
    const describedBy =
      [description && descriptionId, detail && detailId].filter(Boolean).join(' ') || undefined;

    const itemClasses = [
      'ds-choice',
      'ds-choice--labelled',
      size === 'sm' && 'ds-choice--sm',
      (groupDisabled || itemProps.disabled) && 'ds-choice--disabled',
      'ds-radio-item',
      `ds-radio-item--${size}`,
      variant === 'card' && 'ds-radio-item--card',
    ]
      .filter(Boolean)
      .join(' ');

    const circleClasses = [
      'ds-radio-item-circle',
      `ds-radio-item-circle--${size}`,
      hasError && 'ds-radio-item-circle--error',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div className={itemClasses}>
        <RadixRadioGroup.Item
          ref={ref}
          id={id}
          className={circleClasses}
          aria-describedby={describedBy}
          {...itemProps}
        >
          <RadixRadioGroup.Indicator className="ds-radio-item-indicator" />
        </RadixRadioGroup.Item>

        <label htmlFor={id} className="ds-choice__label">
          {label}
        </label>

        {description && (
          <span id={descriptionId} className="ds-field-message">
            {description}
          </span>
        )}
        {detail && (
          <span id={detailId} className="ds-radio-item__detail">
            {detail}
          </span>
        )}
      </div>
    );
  },
);
RadioGroupItem.displayName = 'RadioGroupItem';
