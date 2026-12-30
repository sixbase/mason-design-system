import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../button';
import { ProgressBar } from './ProgressBar';

const meta: Meta<typeof ProgressBar> = {
  title: 'Components/ProgressBar',
  component: ProgressBar,
  parameters: {
    docs: {
      description: {
        component:
          'A bar that fills to show progress — toward free shipping, through checkout, or while loading.',
      },
    },
  },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    size: { control: 'select', options: ['sm', 'md'] },
    variant: { control: 'select', options: ['default', 'success'] },
  },
};
export default meta;

type Story = StoryObj<typeof ProgressBar>;

export const Default: Story = {
  args: { value: 45, label: 'Uploading your review photo', showValue: true },
};

/** The sentence under the bar says what is left. At 100% the bar turns green and gets a tick. */
export const FreeShipping: Story = {
  render: () => {
    function BagDemo() {
      const goal = 50;
      const [total, setTotal] = useState(20);
      const left = goal - total;
      return (
        <div style={{ maxWidth: 'var(--size-modal-sm)', display: 'grid', gap: 'var(--spacing-5)' }}>
          <ProgressBar
            value={total}
            max={goal}
            variant="success"
            label={left > 0 ? 'Free shipping over $50' : 'You have free shipping'}
            valueText={left > 0 ? `$${left} to go` : `Your bag is $${total}`}
          />
          <Button
            variant="secondary"
            size="sm"
            style={{ justifySelf: 'start' }}
            onClick={() => setTotal(left > 0 ? total + 15 : 20)}
          >
            {left > 0 ? 'Add a $15 screen protector' : 'Start again'}
          </Button>
        </div>
      );
    }
    return <BagDemo />;
  },
};

/** When nobody knows how long it takes, a band sweeps along the track until it is done. */
export const Indeterminate: Story = {
  name: 'Unknown length',
  args: { indeterminate: true, label: 'Loading products' },
};

export const AllSizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
      <ProgressBar value={60} size="sm" label="Small" />
      <ProgressBar value={60} size="md" label="Medium" />
    </div>
  ),
};

/** Nothing yet, just started, and finished. */
export const Ends: Story = {
  name: 'From 0 to 100%',
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
      <ProgressBar value={0} label="Waiting to start" showValue />
      <ProgressBar value={1} label="Just started" showValue />
      <ProgressBar value={100} label="Finished" showValue variant="success" />
    </div>
  ),
};

/** Under something that already says what is loading; `aria-label` names it for screen readers. */
export const NoLabel: Story = {
  name: 'Bar only',
  args: { value: 50, size: 'sm', 'aria-label': 'Checkout progress' },
};
