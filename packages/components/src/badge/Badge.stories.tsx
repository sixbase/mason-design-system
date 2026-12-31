import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Button } from '../button';
import { Badge } from './Badge';

const meta: Meta<typeof Badge> = {
  title: 'Components/Badge',
  component: Badge,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'A small label for status or promotion: “New”, “Sale”, “Low stock”, or a count.',
      },
    },
  },
  argTypes: {
    variant: { control: 'select', options: ['default', 'secondary', 'success', 'warning', 'destructive', 'outline'] },
    size: { control: 'select', options: ['sm', 'md'] },
  },
};
export default meta;

type Story = StoryObj<typeof Badge>;

const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--spacing-2)' } as const;

export const AllVariants: Story = {
  render: () => (
    <div style={row}>
      <Badge>New</Badge>
      <Badge variant="secondary">Bestseller</Badge>
      <Badge variant="success">In stock</Badge>
      <Badge variant="warning">Low stock</Badge>
      <Badge variant="destructive">Sold out</Badge>
      <Badge variant="outline">Preorder</Badge>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={row}>
      <Badge size="sm">Small</Badge>
      <Badge>Medium</Badge>
    </div>
  ),
};

export const StatusDots: Story = {
  render: () => (
    <div style={row}>
      <Badge variant="success" dot>Delivered</Badge>
      <Badge variant="warning" dot>Delayed</Badge>
      <Badge variant="destructive" dot>Canceled</Badge>
      <Badge variant="outline" dot>Returned</Badge>
    </div>
  ),
};

/** Above 99 it reads “99+”; screen readers still hear the real number. */
export const NotificationCount: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--spacing-2)', alignItems: 'center' }}>
      <Badge count={3} />
      <Badge count={1} variant="destructive" />
      <Badge count={42} variant="secondary" />
      <Badge count={128} />
      <Badge count={3} size="sm" />
    </div>
  ),
};

/**
 * A badge is silent by default. Give it `role="status"` only when its text
 * changes while the customer watches (an order moving from Processing to
 * Shipped) — screen readers then read the new text aloud.
 */
export const LiveStatus: Story = {
  name: 'Live status (read aloud when it changes)',
  render: function LiveStatusStory() {
    const steps = [
      ['warning', 'Processing'],
      ['default', 'Shipped'],
      ['success', 'Delivered'],
    ] as const;
    const [step, setStep] = useState(0);
    const [variant, label] = steps[step]!;
    return (
      <div style={{ display: 'flex', gap: 'var(--spacing-3)', flexWrap: 'wrap', alignItems: 'center' }}>
        {/* The button first: the badge changes width with its word */}
        <Button size="sm" variant="secondary" onClick={() => setStep((s) => (s + 1) % steps.length)}>
          Next status
        </Button>
        <div style={{ width: 'calc(12 * var(--measure-character))' }}>
          <Badge role="status" variant={variant} dot>
            {label}
          </Badge>
        </div>
      </div>
    );
  },
};

/** A label longer than its row wraps. */
export const LongLabel: Story = {
  render: () => (
    <div style={{ maxWidth: 'var(--spacing-phi-89)' }}>
      <Badge variant="warning">Ships after January 12, one per customer</Badge>
    </div>
  ),
};
