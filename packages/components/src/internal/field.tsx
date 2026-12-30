import { CircleAlert } from '../icon';
import './field.css';

/** Class for the label of any form control. */
export const fieldLabel = (required?: boolean) =>
  required ? 'ds-field-label ds-field-label--required' : 'ds-field-label';

interface FieldMessageOptions {
  /** Id of the control */
  id: string;
  hint?: string;
  error?: string;
  /** The consumer's own aria-describedby: kept, not replaced */
  describedBy?: string;
}

/**
 * The hint or error under a form control, and the matching aria-describedby.
 * An error replaces the hint, so only the id that is on the page is listed.
 */
export function fieldMessage({ id, hint, error, describedBy }: FieldMessageOptions) {
  const messageId = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return {
    describedBy: [describedBy, messageId].filter(Boolean).join(' ') || undefined,
    // Keyed: a hint turning into an error must be a NEW element, or some
    // screen readers skip the alert.
    message: error ? (
      <span key="error" id={messageId} className="ds-field-message ds-field-message--error" role="alert">
        <CircleAlert size="sm" />
        <span>{error}</span>
      </span>
    ) : hint ? (
      <span key="hint" id={messageId} className="ds-field-message">
        {hint}
      </span>
    ) : null,
  };
}
