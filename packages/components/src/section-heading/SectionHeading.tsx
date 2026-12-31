import { forwardRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { Heading, Text } from '../typography/Typography';
import './SectionHeading.css';

export interface SectionHeadingProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The headline. */
  title: ReactNode;
  /** One or two short lines under it. */
  description?: ReactNode;
  /** Usually one small link or button, such as "View all". */
  action?: ReactNode;
  /** `start` keeps the action at the end of the row; `center` puts it underneath. */
  align?: 'start' | 'center';
  /** Headline size: `2xl` for a section, `3xl` for a page, `xl` inside a panel. */
  size?: 'xl' | '2xl' | '3xl';
  /** Heading level (default `h2`). Pick it for the page outline; the size stays the same. */
  headingLevel?: 'h1' | 'h2' | 'h3';
  /** For the heading element itself, e.g. an `id` that names the section around it. */
  titleProps?: HTMLAttributes<HTMLHeadingElement> & { [data: `data-${string}`]: unknown };
}

export const SectionHeading = forwardRef<HTMLDivElement, SectionHeadingProps>(
  function SectionHeading(
    { title, description, action, align = 'start', size = '2xl', headingLevel = 'h2', titleProps, className, ...props },
    ref,
  ) {
    return (
      <div
        ref={ref}
        className={['ds-section-heading', align === 'center' && 'ds-section-heading--center', className].filter(Boolean).join(' ')}
        {...props}
      >
        <div className="ds-section-heading__words">
          <Heading {...titleProps} as={headingLevel} size={size} display>{title}</Heading>
          {description != null && <Text muted className="ds-section-heading__description">{description}</Text>}
        </div>
        {action != null && <div className="ds-section-heading__action">{action}</div>}
      </div>
    );
  },
);
SectionHeading.displayName = 'SectionHeading';
