import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Icon } from '../icon/Icon';
import { Search, ShoppingBag } from '../icon';
import { Button } from '../button';
import { Heading, Text } from '../typography';
import { PRODUCTS } from '../story-fixtures';
import { EmptyState } from './EmptyState';

const meta: Meta<typeof EmptyState> = {
  title: 'Components/EmptyState',
  component: EmptyState,
  parameters: {
    docs: {
      description: {
        component:
          'What shows when there’s nothing there yet — an empty cart, no search results, no orders.',
      },
    },
  },
  argTypes: {
    compact: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof EmptyState>;

const PackageIcon = () => (
  <Icon decorative>
    <line x1="16.5" y1="9.4" x2="7.5" y2="4.21" />
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </Icon>
);

export const Default: Story = {
  args: {
    icon: <ShoppingBag />,
    heading: 'Your bag is empty',
    description: 'Shipping is free on orders over $50.',
    action: { label: 'Shop cases', href: '/collections' },
  },
};

export const TwoActions: Story = {
  args: {
    icon: <PackageIcon />,
    heading: 'No orders yet',
    description: 'When you place an order, it’ll appear here.',
    action: { label: 'Start shopping', href: '/' },
    secondaryAction: { label: 'Track by email', href: '/track' },
  },
};

/** An action can also be a button that fixes it on the spot. */
export const ClearFilters: Story = {
  name: 'With a button that fixes it',
  render: () => {
    function FiltersDemo() {
      const [filtered, setFiltered] = useState(true);
      if (!filtered) {
        return (
          <div style={{ display: 'grid', justifyItems: 'center', gap: 'var(--spacing-4)' }}>
            <Text>All 24 cases are back.</Text>
            <Button variant="secondary" size="sm" onClick={() => setFiltered(true)}>
              Filter again
            </Button>
          </div>
        );
      }
      return (
        <EmptyState
          role="status"
          heading="No cases match your filters"
          description="Try fewer filters, or start over."
          action={{ label: 'Clear all filters', onClick: () => setFiltered(false) }}
        />
      );
    }
    return <FiltersDemo />;
  },
};

/** Children go under the actions: here, searches that do find something. */
export const NoSearchResults: Story = {
  args: {
    icon: <Search />,
    heading: 'No results for “samsung galaxy”',
    description: 'We only make cases for iPhone.',
    children: (
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 'var(--spacing-2)' }}>
        {['iPhone 18 Pro', 'Aramid fiber', 'Leather'].map((term) => (
          <Button key={term} asChild variant="secondary" size="sm">
            <a href={`/search?q=${encodeURIComponent(term)}`}>{term}</a>
          </Button>
        ))}
      </div>
    ),
  },
};

/** For a bag, a menu or any other small space. */
export const Compact: Story = {
  args: {
    icon: <ShoppingBag />,
    heading: 'Your bag is empty',
    description: 'Cases for every iPhone since the 12.',
    action: { label: 'Shop cases', href: '/collections' },
    compact: true,
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 'var(--size-modal-sm)', marginInline: 'auto', paddingInline: 'var(--spacing-4)', border: 'var(--border-width-sm) solid var(--color-border)', borderRadius: 'var(--radius-lg)' }}>
        <Story />
      </div>
    ),
  ],
};

/** Your own artwork is shown as it is, without the circle. */
export const Illustration: Story = {
  args: {
    icon: (
      <img
        src={PRODUCTS.clear.image}
        alt=""
        style={{ width: 'var(--spacing-24)', borderRadius: 'var(--radius-lg)' }}
      />
    ),
    heading: 'Nothing saved yet',
    description: 'Tap the heart on a case to keep it here.',
    action: { label: 'Browse cases', href: '/collections' },
  },
};

/**
 * Under a section's own h2, drop the empty state's heading one level with
 * `headingLevel="h3"` — same size on screen, correct page outline.
 */
export const InsideSection: Story = {
  name: 'Inside a section (heading one level down)',
  render: () => (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)' }}>
      <Heading as="h2" size="xl">Your orders</Heading>
      <EmptyState
        headingLevel="h3"
        compact
        icon={<PackageIcon />}
        heading="No orders yet"
        description="When you place an order, it’ll appear here."
        action={{ label: 'Start shopping', href: '/' }}
      />
    </section>
  ),
};
