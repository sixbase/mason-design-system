import { forwardRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { Heading } from '../typography/Typography';
import type { HeadingLevel } from '../typography/Typography';
import { Text } from '../typography/Typography';
import { ActionButton } from '../internal/action-button';
import type { MessageAction } from '../internal/action-button';
import './EmptyState.css';

// ─── Types ────────────────────────────────────────────────

/** A link (`href`) or a button (`onClick`), e.g. "Clear filters" */
export type EmptyStateAction = MessageAction;

export interface EmptyStateProps extends HTMLAttributes<HTMLDivElement> {
  /** Optional icon (shown in a soft circle) or illustration (shown as it is) */
  icon?: ReactNode;
  /** Main heading text */
  heading: string;
  /** Supporting description */
  description?: string;
  /** Primary call to action */
  action?: EmptyStateAction;
  /** Secondary call to action */
  secondaryAction?: EmptyStateAction;
  /** Compact layout for constrained contexts (e.g. Cart Drawer) */
  compact?: boolean;
  /**
   * Heading level (default `h2`). Size is unchanged — pick the level that
   * fits the page outline, e.g. `h3` inside a drawer or section that already
   * has its own `h2`.
   */
  headingLevel?: Exclude<HeadingLevel, 'h1'>;
  /** Anything else that helps, under the actions — popular searches, a contact line */
  children?: ReactNode;
}

// ─── Component ────────────────────────────────────────────

export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  function EmptyState(
    {
      icon,
      heading,
      description,
      action,
      secondaryAction,
      compact = false,
      headingLevel = 'h2',
      children,
      className,
      ...props
    },
    ref,
  ) {
    const classes = [
      'ds-empty-state',
      compact && 'ds-empty-state--compact',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div ref={ref} className={classes} {...props}>
        {icon && <div className="ds-empty-state__icon">{icon}</div>}

        <Heading as={headingLevel} size={compact ? 'xl' : '2xl'} display className="ds-empty-state__heading">
          {heading}
        </Heading>

        {description && (
          <Text as="p" size={compact ? 'sm' : 'base'} className="ds-empty-state__description">
            {description}
          </Text>
        )}

        {(action || secondaryAction) && (
          <div className="ds-empty-state__actions">
            {action && <ActionButton action={action} variant="primary" />}
            {secondaryAction && <ActionButton action={secondaryAction} variant="secondary" />}
          </div>
        )}

        {children && <div className="ds-empty-state__extra">{children}</div>}
      </div>
    );
  },
);

EmptyState.displayName = 'EmptyState';
