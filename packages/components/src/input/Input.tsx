import { forwardRef, useId } from 'react';
import type { InputHTMLAttributes, MouseEvent, ReactNode } from 'react';
import { fieldLabel, fieldMessage } from '../internal/field';
import './Input.css';

export type InputSize = 'sm' | 'md' | 'lg';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Visible label above the input */
  label?: string;
  /** Helper text shown below the input */
  hint?: string;
  /** Error message — sets aria-invalid and shows error styling */
  error?: string;
  /** Size of the input field */
  size?: InputSize;
  /** Icon or element before the input value */
  leadingAdornment?: ReactNode;
  /** Icon or element after the input value */
  trailingAdornment?: ReactNode;
}

/**
 * Input
 *
 * A text input with built-in label, hint, and error state. Accessible by
 * default — label is always associated with the input via htmlFor/id, and
 * error messages are announced via aria-describedby.
 *
 * @example
 * <Input label="Email" type="email" placeholder="you@example.com" />
 * <Input label="Email" error="Please enter a valid email" />
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    hint,
    error,
    size = 'md',
    leadingAdornment,
    trailingAdornment,
    id: idProp,
    required,
    disabled,
    className,
    'aria-describedby': ariaDescribedBy,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const { describedBy, message } = fieldMessage({ id, hint, error, describedBy: ariaDescribedBy });

  const hasLeading = Boolean(leadingAdornment);
  const hasTrailing = Boolean(trailingAdornment);

  const wrapperClasses = [
    'ds-input-wrapper',
    `ds-input-wrapper--${size}`,
    hasLeading && 'ds-input-wrapper--leading',
    hasTrailing && 'ds-input-wrapper--trailing',
  ]
    .filter(Boolean)
    .join(' ');

  const fieldClasses = ['ds-input-field', className].filter(Boolean).join(' ');

  // The box is wider than the input when there is an icon or unit: a press on
  // those must still put the cursor in the field.
  const isFrame = (event: MouseEvent<HTMLDivElement>) => event.target === event.currentTarget;

  return (
    <div className="ds-input-root">
      {label && (
        <label htmlFor={id} className={fieldLabel(required)}>
          {label}
        </label>
      )}

      <div
        role="presentation"
        className={wrapperClasses}
        onMouseDown={(event) => {
          if (isFrame(event)) event.preventDefault(); // keep the focus the field already has
        }}
        onClick={(event) => {
          if (isFrame(event)) event.currentTarget.querySelector('input')?.focus();
        }}
      >
        {hasLeading && (
          <span className="ds-input-adornment ds-input-adornment--leading" aria-hidden="true">
            {leadingAdornment}
          </span>
        )}

        <input
          ref={ref}
          id={id}
          className={fieldClasses}
          disabled={disabled}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...props}
        />

        {hasTrailing && (
          <span className="ds-input-adornment ds-input-adornment--trailing" aria-hidden="true">
            {trailingAdornment}
          </span>
        )}
      </div>

      {message}
    </div>
  );
});

Input.displayName = 'Input';
