import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../button';
import { Heart, Moon, Search, ShoppingBag } from '../icon';
import { Tooltip } from './Tooltip';

const meta: Meta<typeof Tooltip> = {
  title: 'Components/Tooltip',
  component: Tooltip,
  parameters: {
    docs: {
      story: { inline: false, iframeHeight: 200 },
      description: {
        component:
          'A tiny label that appears when you hover over or tab to a button, naming what it does.',
      },
    },
  },
  argTypes: {
    side: { control: 'select', options: ['top', 'right', 'bottom', 'left'] },
    align: { control: 'select', options: ['start', 'center', 'end'] },
  },
};
export default meta;

type Story = StoryObj<typeof Tooltip>;

// Open on load so it can be seen without hovering; it closes like any tooltip once you move away
export const Default: Story = {
  args: {
    content: 'Add to wishlist',
    defaultOpen: true,
  },
  render: (args) => (
    <div style={{ padding: 'var(--spacing-12) 0' }}>
      <Tooltip {...args}>
        <Button variant="secondary" iconOnly aria-label="Add to wishlist">
          <Heart size="sm" />
        </Button>
      </Tooltip>
    </div>
  ),
};

export const AllSides: Story = {
  parameters: { docs: { story: { iframeHeight: 420 } } },
  render: () => (
    // One per row with room between, so no label covers the next button
    <div style={{ display: 'grid', justifyItems: 'center', gap: 'var(--spacing-12)', padding: 'var(--spacing-10) 0' }}>
      {(['top', 'right', 'left', 'bottom'] as const).map((side) => (
        <Tooltip key={side} defaultOpen content={`On the ${side}`} side={side}>
          <Button variant="secondary" iconOnly aria-label={`Save (label on the ${side})`}>
            <Heart size="sm" />
          </Button>
        </Tooltip>
      ))}
    </div>
  ),
};

/** Rest on one, then move along the row: only the first one makes you wait. */
export const Row: Story = {
  name: 'Along a row of buttons',
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--spacing-2)', padding: 'var(--spacing-12) 0' }}>
      {(
        [
          ['Search', Search],
          ['Save for later', Heart],
          ['Dark mode', Moon],
          ['Your bag', ShoppingBag],
        ] as const
      ).map(([label, Icon], i) => (
        <Tooltip key={label} content={label} defaultOpen={i === 1}>
          <Button variant="secondary" iconOnly aria-label={label}>
            <Icon size="sm" />
          </Button>
        </Tooltip>
      ))}
    </div>
  ),
};

export const LongContent: Story = {
  render: () => (
    <div style={{ padding: 'var(--spacing-16) 0' }}>
      <Tooltip defaultOpen content="Free standard shipping applies to orders over $50, after discounts and before taxes.">
        <Button variant="secondary">Shipping details</Button>
      </Tooltip>
    </div>
  ),
};

export const InstantOpen: Story = {
  name: 'No delay before showing',
  render: () => (
    <div style={{ padding: 'var(--spacing-12) 0' }}>
      <Tooltip defaultOpen content="Share this product" delayDuration={0}>
        <Button variant="secondary">Share</Button>
      </Tooltip>
    </div>
  ),
};
