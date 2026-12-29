import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../button';
import { Text } from '../typography/Typography';
import { Divider } from './Divider';

const meta: Meta<typeof Divider> = {
  title: 'Components/Divider',
  component: Divider,
  parameters: {
    docs: {
      description: {
        component:
          'A thin line between pieces of content, optionally with a word in the middle like “OR”.',
      },
    },
  },
  argTypes: {
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
    spacing: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
  },
};
export default meta;

type Story = StoryObj<typeof Divider>;

const column = { width: '100%', maxWidth: 'var(--size-modal-sm)' } as const;
const line = { display: 'flex', justifyContent: 'space-between', gap: 'var(--spacing-4)' } as const;

export const BetweenLines: Story = {
  name: 'Between the lines of an order',
  render: () => (
    <div style={column}>
      <Text as="div" style={line}><span>Subtotal</span><span>$137.00</span></Text>
      <Divider />
      <Text as="div" style={line}><span>Shipping</span><span>Free</span></Text>
      <Divider />
      <Text as="div" style={line}><span>Estimated tax</span><span>$11.30</span></Text>
    </div>
  ),
};

export const WithLabel: Story = {
  render: () => (
    <div style={column}>
      <Button size="lg" fullWidth>Express checkout</Button>
      <Divider label="or" spacing="lg" />
      <Button size="lg" variant="secondary" fullWidth>Pay with card</Button>
    </div>
  ),
};

/** The label wraps, and the lines on each side never disappear. */
export const LongLabel: Story = {
  render: () => (
    <div style={{ width: '100%', maxWidth: 'calc(var(--spacing-24) * 3)' }}>
      <Divider spacing="none" label="or choose another way to pay for this order" />
    </div>
  ),
};

export const Spacings: Story = {
  render: () => (
    <div style={column}>
      <Text>None</Text>
      <Divider spacing="none" />
      <Text>Small</Text>
      <Divider spacing="sm" />
      <Text>Medium</Text>
      <Divider spacing="md" />
      <Text>Large</Text>
      <Divider spacing="lg" />
      <Text>End</Text>
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center' }}>
      <Text as="span">Details</Text>
      <Divider orientation="vertical" />
      <Text as="span">Specs</Text>
      <Divider orientation="vertical" />
      <Text as="span">Reviews</Text>
    </div>
  ),
};
