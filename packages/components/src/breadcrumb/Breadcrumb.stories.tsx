import type { Meta, StoryObj } from '@storybook/react';
import { Breadcrumb } from './Breadcrumb';

const meta: Meta<typeof Breadcrumb> = {
  title: 'Components/Breadcrumb',
  component: Breadcrumb,
  parameters: {
    docs: {
      description: {
        component:
          'The trail of links above a page title showing where you are: Home › iPhone 18 › Aramid Fiber Case.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof Breadcrumb>;

export const Default: Story = {
  args: {
    items: [
      { label: 'Home', href: '/' },
      { label: 'iPhone 18', href: '/collections/iphone-18' },
      { label: 'Aramid Fiber iPhone 18 Pro Case' },
    ],
  },
};

export const TwoLevels: Story = {
  args: {
    items: [
      { label: 'Home', href: '/' },
      { label: 'All products' },
    ],
  },
};

/** The default mark is “›”; any other character or icon can replace it. */
export const CustomSeparator: Story = {
  args: {
    items: [
      { label: 'Home', href: '/' },
      { label: 'Leather', href: '/collections/leather' },
      { label: 'Pebble Leather iPhone 15 Pro Max Case' },
    ],
    separator: '/',
  },
};

/** Too long for a phone: the middle folds into “…”. Tap it to see the rest. A computer shows it all. */
export const Collapsed: Story = {
  args: {
    items: [
      { label: 'Home', href: '/' },
      { label: 'Collections', href: '/collections' },
      { label: 'Leather', href: '/collections/leather' },
      { label: 'Folio Wallets', href: '/collections/leather/folio' },
      { label: 'Leather iPhone 15 Pro Max Case - Folio Wallet' },
    ],
    maxItems: 3,
  },
};
