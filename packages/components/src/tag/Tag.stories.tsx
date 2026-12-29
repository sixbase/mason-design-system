import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Check } from '../icon';
import { Tag } from './Tag';

const meta: Meta<typeof Tag> = {
  title: 'Components/Tag',
  component: Tag,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'A small chip, often removable — used for active filters like “iPhone 18 Pro”.',
      },
    },
  },
  argTypes: {
    variant: { control: 'select', options: ['default', 'outline'] },
    size: { control: 'select', options: ['sm', 'md'] },
  },
};
export default meta;

type Story = StoryObj<typeof Tag>;

/* ─── Individual variants ──────────────────────────────────────── */

const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--spacing-2)' } as const;

export const AllVariants: Story = {
  render: () => (
    <div style={row}>
      <Tag>Aramid</Tag>
      <Tag variant="outline">iPhone 18 Pro</Tag>
      <Tag icon={<Check />}>In stock</Tag>
      <Tag onDismiss={() => {}}>Leather</Tag>
      <Tag variant="outline" onDismiss={() => {}}>Under $50</Tag>
    </div>
  ),
};

export const Small: Story = {
  render: () => (
    <div style={row}>
      <Tag size="sm">Aramid</Tag>
      <Tag size="sm" variant="outline">iPhone 18 Pro</Tag>
      <Tag size="sm" icon={<Check />}>In stock</Tag>
      <Tag size="sm" onDismiss={() => {}}>Leather</Tag>
    </div>
  ),
};

/* ─── Active filter row ────────────────────────────────────────── */

function ActiveFiltersDemo() {
  const [filters, setFilters] = useState(['Black', 'iPhone 18 Pro', 'Under $50', 'In stock']);
  return (
    <div style={{ display: 'flex', columnGap: 'var(--spacing-2)', rowGap: 'var(--spacing-5)', flexWrap: 'wrap', alignItems: 'center' }}>
      {filters.map((filter) => (
        <Tag
          key={filter}
          onDismiss={() => setFilters((prev) => prev.filter((f) => f !== filter))}
        >
          {filter}
        </Tag>
      ))}
    </div>
  );
}

export const ActiveFilters: Story = {
  render: () => <ActiveFiltersDemo />,
};

/** A label longer than its row is cut short; the button beside it still reads it out in full. */
export const LongLabel: Story = {
  render: () => (
    <div style={{ width: 'var(--spacing-phi-89)' }}>
      <Tag onDismiss={() => {}}>“thin aramid case for iPhone 18 Pro Max”</Tag>
    </div>
  ),
};
