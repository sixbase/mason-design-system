import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { VariantSelector } from './VariantSelector';
import type { VariantOption } from './VariantSelector';

const meta: Meta<typeof VariantSelector> = {
  title: 'Ecommerce/VariantSelector',
  component: VariantSelector,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Picks a product’s options on the product page: color swatches, and buttons for the phone or material.',
      },
    },
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md'],
      description: 'Size of the controls',
    },
    options: { table: { disable: true } },
    selectedValues: { table: { disable: true } },
    onValueChange: { table: { disable: true } },
  },
};

export default meta;
type Story = StoryObj<typeof VariantSelector>;

// ─── Sample data ────────────────────────────────────────────

const colorOption: VariantOption = {
  name: 'Color',
  type: 'color',
  values: [
    { label: 'Carbon Black', value: 'carbon-black', colorHex: '#1A1A1A' },
    { label: 'Bone White', value: 'bone-white', colorHex: '#F5F0E8' },
    { label: 'Navy Blue', value: 'navy-blue', colorHex: '#1B2A4A' },
    { label: 'Forest Green', value: 'forest-green', colorHex: '#2D4A2D' },
  ],
};

const sizeOption: VariantOption = {
  name: 'Model',
  type: 'button',
  values: [
    { label: 'Air', value: 'air' },
    { label: '17', value: '17' },
    { label: '17 Pro', value: '17-pro' },
    { label: '18 Pro', value: '18-pro' },
    { label: '18 Pro Max', value: '18-pro-max' },
    { label: '16 Pro', value: '16-pro' },
  ],
};

const materialOption: VariantOption = {
  name: 'Material',
  type: 'button',
  values: [
    { label: 'Aramid', value: 'aramid' },
    { label: 'Leather', value: 'leather' },
    { label: 'Super Thin', value: 'super-thin' },
  ],
};

// ─── Interactive wrapper ────────────────────────────────────

function InteractiveVariantSelector({
  options,
  initialValues,
  size,
}: {
  options: VariantOption[];
  initialValues: Record<string, string>;
  size?: 'sm' | 'md';
}) {
  const [selected, setSelected] = useState(initialValues);

  return (
    <VariantSelector
      options={options}
      selectedValues={selected}
      onValueChange={(name, value) =>
        setSelected((prev) => ({ ...prev, [name]: value }))
      }
      size={size}
    />
  );
}

// ─── Stories ────────────────────────────────────────────────

/** A product-page column: full width on phones, form width on desktop. */
const column = { width: '100%', maxWidth: 'var(--size-modal-sm)' };

export const Default: Story = {
  render: () => (
    <div style={column}>
      <InteractiveVariantSelector
        options={[colorOption, sizeOption]}
        initialValues={{ Color: 'carbon-black', Model: '17-pro' }}
      />
    </div>
  ),
};

export const Small: Story = {
  render: () => (
    <div style={column}>
      <InteractiveVariantSelector
        options={[colorOption, sizeOption]}
        initialValues={{ Color: 'navy-blue', Model: '18-pro' }}
        size="sm"
      />
    </div>
  ),
};

export const MultipleOptionGroups: Story = {
  render: () => (
    <div style={column}>
      <InteractiveVariantSelector
        options={[colorOption, sizeOption, materialOption]}
        initialValues={{ Color: 'bone-white', Model: '17', Material: 'leather' }}
      />
    </div>
  ),
};

/** Out-of-stock sizes stay choosable (shown crossed through) so shoppers can still see them. */
export const WithUnavailableOptions: Story = {
  name: 'Some sizes out of stock',
  render: () => {
    const sizeWithStock: VariantOption = {
      name: 'Model',
      type: 'button',
      values: [
        { label: 'Air', value: 'air', available: false },
        { label: '17', value: '17' },
        { label: '17 Pro', value: '17-pro' },
        { label: '18 Pro', value: '18-pro' },
        { label: '18 Pro Max', value: '18-pro-max', available: false },
        { label: '16 Pro', value: '16-pro', available: false },
      ],
    };

    return (
      <div style={column}>
        <InteractiveVariantSelector
          options={[colorOption, sizeWithStock]}
          initialValues={{ Color: 'carbon-black', Model: '17-pro' }}
        />
      </div>
    );
  },
};

export const WithUnavailableColors: Story = {
  name: 'Some colors out of stock',
  render: () => {
    const colorWithStock: VariantOption = {
      name: 'Color',
      type: 'color',
      values: [
        { label: 'Carbon Black', value: 'carbon-black', colorHex: '#1A1A1A' },
        { label: 'Bone White', value: 'bone-white', colorHex: '#F5F0E8', available: false },
        { label: 'Navy Blue', value: 'navy-blue', colorHex: '#1B2A4A' },
        { label: 'Forest Green', value: 'forest-green', colorHex: '#2D4A2D', available: false },
      ],
    };

    return (
      <div style={column}>
        <InteractiveVariantSelector
          options={[colorWithStock]}
          initialValues={{ Color: 'carbon-black' }}
        />
      </div>
    );
  },
};

/** Disabled options can't be chosen at all — for combinations that don't exist. */
export const WithDisabledOptions: Story = {
  name: 'An option that doesn’t exist',
  render: () => {
    const colorWithDisabled: VariantOption = {
      name: 'Color',
      type: 'color',
      values: [
        { label: 'Carbon Black', value: 'carbon-black', colorHex: '#1A1A1A' },
        { label: 'Navy Blue', value: 'navy-blue', colorHex: '#1B2A4A' },
        { label: 'Forest Green', value: 'forest-green', colorHex: '#2D4A2D', disabled: true },
      ],
    };
    const sizeWithDisabled: VariantOption = {
      name: 'Model',
      type: 'button',
      values: [
        { label: '17', value: '17' },
        { label: '17 Pro', value: '17-pro' },
        { label: '18 Pro', value: '18-pro' },
        { label: '18 Pro Max', value: '18-pro-max', disabled: true },
      ],
    };

    return (
      <div style={column}>
        <InteractiveVariantSelector
          options={[colorWithDisabled, sizeWithDisabled]}
          initialValues={{ Color: 'carbon-black', Model: '17-pro' }}
        />
      </div>
    );
  },
};

export const ButtonOnlyOptions: Story = {
  name: 'Buttons only (no colors)',
  render: () => (
    <div style={column}>
      <InteractiveVariantSelector
        options={[sizeOption, materialOption]}
        initialValues={{ Model: '18-pro', Material: 'aramid' }}
      />
    </div>
  ),
};

export const LongLabels: Story = {
  render: () => {
    const materialLong: VariantOption = {
      name: 'Material',
      type: 'button',
      values: [
        { label: 'Hand-Stitched Pebble Leather', value: 'leather' },
        { label: 'Aerospace-Grade Aramid Fiber', value: 'aramid' },
        { label: 'Super Thin Matte Resin', value: 'resin' },
      ],
    };

    return (
      <div style={column}>
        <InteractiveVariantSelector
          options={[materialLong]}
          initialValues={{ Material: 'leather' }}
        />
      </div>
    );
  },
};

export const SingleValue: Story = {
  name: 'Only one choice',
  render: () => {
    const singleOption: VariantOption = {
      name: 'Style',
      type: 'button',
      values: [{ label: 'Classic', value: 'classic' }],
    };

    return (
      <div style={column}>
        <InteractiveVariantSelector
          options={[singleOption]}
          initialValues={{ Style: 'classic' }}
        />
      </div>
    );
  },
};
