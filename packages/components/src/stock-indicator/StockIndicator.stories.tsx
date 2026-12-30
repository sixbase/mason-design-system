import type { Meta, StoryObj } from '@storybook/react';
import { AddToCartButton } from '../add-to-cart-button';
import { PriceDisplay } from '../price-display';
import { StockIndicator } from './StockIndicator';

const meta: Meta<typeof StockIndicator> = {
  title: 'Components/StockIndicator',
  component: StockIndicator,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'A short line saying whether a product is in stock, running low or sold out.',
      },
    },
  },
  argTypes: {
    status: { control: 'select', options: ['in-stock', 'low-stock', 'out-of-stock'] },
  },
};
export default meta;

type Story = StoryObj<typeof StockIndicator>;

export const AllStatuses: Story = {
  name: 'Three statuses',
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
      <StockIndicator status="in-stock" />
      <StockIndicator status="low-stock" />
      <StockIndicator status="out-of-stock" />
    </div>
  ),
};

export const CustomLabel: Story = {
  name: 'With your own words',
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
      <StockIndicator status="in-stock" label="Order today, ships tomorrow" />
      <StockIndicator status="low-stock" label="Only 2 left" />
      <StockIndicator status="out-of-stock" label="Back in 2 weeks" />
    </div>
  ),
};

/** The dot stays level with the first line. */
export const LongLabel: Story = {
  args: {
    status: 'low-stock',
    label: 'Only 2 left in Matte Black. More arrive in the second week of January, and we’ll email you if you leave your address.',
  },
};

export const OnProductPage: Story = {
  name: 'On a product page',
  render: () => (
    <div style={{ width: 'var(--size-modal-sm)', maxWidth: '100%', display: 'grid', gap: 'var(--spacing-4)' }}>
      <PriceDisplay price="$69.99" size="lg" />
      <StockIndicator status="low-stock" label="Only 2 left in Matte Black" />
      <AddToCartButton fullWidth />
    </div>
  ),
};
