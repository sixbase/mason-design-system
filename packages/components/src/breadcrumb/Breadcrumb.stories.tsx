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

/* Deep trail with maxItems: below 768px the middle crumbs fold into "…"
   and the current page truncates on one line; from 768px every crumb shows. */

/**
 * `schema` also writes the trail as search-engine data (a hidden JSON-LD
 * script), so Google can show “Home › iPhone 18 › …” under the result. It looks
 * exactly like Default — check the page source, not the pixels.
 */
export const WithSearchData: Story = {
  name: 'With search-result data (looks the same)',
  args: {
    items: [
      { label: 'Home', href: '/' },
      { label: 'iPhone 18', href: '/collections/iphone-18' },
      { label: 'Aramid Fiber iPhone 18 Pro Case' },
    ],
    schema: 'https://masonsupply.co',
  },
};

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
