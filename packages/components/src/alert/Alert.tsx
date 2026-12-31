import { forwardRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { Text } from '../typography/Typography';
import { CircleCheck, CircleX, Info, TriangleAlert, X } from '../icon';
import { ActionButton } from '../internal/action-button';
import type { MessageAction } from '../internal/action-button';
import '../internal/overlay-close.css';
import './Alert.css';

// ─── Types ────────────────────────────────────────────────

export type AlertVariant = 'info' | 'success' | 'warning' | 'destructive';

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  /** Visual style */
  variant?: AlertVariant;
  /** Optional heading */
  title?: string;
  /** Description content */
  children: ReactNode;
  /** The way out: a link (`href`) or a button (`onClick`) */
  action?: MessageAction;
  /** Show dismiss button */
  dismissible?: boolean;
  /** Called when dismiss button is clicked */
  onDismiss?: () => void;
  /** Name of the × for screen readers */
  dismissLabel?: string;
  /** Override the default variant icon */
  icon?: ReactNode;
}

// ─── Variant icons ────────────────────────────────────────

const VARIANT_ICONS: Record<AlertVariant, () => ReactNode> = {
  info: () => <Info size="md" />,
  success: () => <CircleCheck size="md" />,
  warning: () => <TriangleAlert size="md" />,
  destructive: () => <CircleX size="md" />,
};

/** Destructive/warning use assertive role="alert"; info/success use polite role="status" */
const VARIANT_ROLES: Record<AlertVariant, 'alert' | 'status'> = {
  info: 'status',
  success: 'status',
  warning: 'alert',
  destructive: 'alert',
};

// ─── Component ────────────────────────────────────────────

export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  function Alert(
    {
      variant = 'info',
      title,
      children,
      action,
      dismissible = false,
      onDismiss,
      dismissLabel = 'Dismiss alert',
      icon,
      className,
      ...props
    },
    ref,
  ) {
    const classes = [
      'ds-alert',
      `ds-alert--${variant}`,
      dismissible && 'ds-alert--dismissible',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    const VariantIcon = VARIANT_ICONS[variant];

    return (
      <div
        ref={ref}
        className={classes}
        role={VARIANT_ROLES[variant]}
        // Spelled out: an open dialog silences a role="alert" that has only its role
        aria-live={VARIANT_ROLES[variant] === 'alert' ? 'assertive' : 'polite'}
        {...props}
      >
        <span className="ds-alert__icon">
          {icon ?? <VariantIcon />}
        </span>

        <div className="ds-alert__body">
          <div className="ds-alert__content">
            {title && (
              <Text as="p" size="sm" weight="semibold" className="ds-alert__title">
                {title}
              </Text>
            )}
            {/* A div: the message may hold a list, which is invalid inside a <p> */}
            <Text as="div" size="sm" className="ds-alert__description">
              {children}
            </Text>
          </div>
          {action && (
            <ActionButton action={action} variant="secondary" size="sm" className="ds-alert__action" />
          )}
        </div>

        {dismissible && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label={dismissLabel}
            className="ds-overlay-close ds-alert__dismiss"
          >
            <X size="sm" />
          </button>
        )}
      </div>
    );
  },
);

Alert.displayName = 'Alert';
