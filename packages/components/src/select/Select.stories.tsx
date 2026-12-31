import type { Meta, StoryObj } from '@storybook/react';
import { Select, SelectGroup, SelectItem, SelectSeparator } from './Select';

const meta: Meta<typeof Select> = {
  title: 'Components/Select',
  component: Select,
  parameters: {
    docs: {
      description: {
        component:
          'A dropdown list for picking one option, like a phone, a country or a sort order.',
      },
    },
  },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
};
export default meta;

type Story = StoryObj<typeof Select>;

export const Default: Story = {
  args: {
    label: 'Model',
    placeholder: 'Choose your iPhone',
  },
  render: (args) => (
    <Select {...args}>
      <SelectItem value="18-pro-max">iPhone 18 Pro Max</SelectItem>
      <SelectItem value="18-pro">iPhone 18 Pro</SelectItem>
      <SelectItem value="air">iPhone Air</SelectItem>
      <SelectItem value="17-pro">iPhone 17 Pro</SelectItem>
      <SelectItem value="17">iPhone 17</SelectItem>
    </Select>
  ),
};

/** The list is as wide as its longest choice. The chosen one has a tick. */
export const Open: Story = {
  parameters: { solo: true, docs: { story: { inline: false, iframeHeight: 340 } } },
  render: () => (
    <Select label="Model" defaultValue="18-pro" defaultOpen>
      <SelectItem value="18-pro-max">iPhone 18 Pro Max</SelectItem>
      <SelectItem value="18-pro">iPhone 18 Pro</SelectItem>
      <SelectItem value="air">iPhone Air</SelectItem>
      <SelectItem value="17-pro">iPhone 17 Pro</SelectItem>
      <SelectItem value="17" disabled>iPhone 17 (sold out)</SelectItem>
    </Select>
  ),
};

export const SortOrder: Story = {
  name: 'With a value chosen',
  render: () => (
    <Select label="Sort by" defaultValue="featured">
      <SelectItem value="featured">Featured</SelectItem>
      <SelectItem value="newest">Newest arrivals</SelectItem>
      <SelectItem value="price-asc">Price: low to high</SelectItem>
      <SelectItem value="price-desc">Price: high to low</SelectItem>
      <SelectItem value="rating">Top rated</SelectItem>
    </Select>
  ),
};

/** A toolbar select with no label on screen still needs a name: pass `aria-label`. */
export const NoVisibleLabel: Story = {
  name: 'No visible label (toolbar)',
  render: () => (
    <Select aria-label="Sort by" defaultValue="featured">
      <SelectItem value="featured">Featured</SelectItem>
      <SelectItem value="newest">Newest arrivals</SelectItem>
      <SelectItem value="price-asc">Price: low to high</SelectItem>
      <SelectItem value="price-desc">Price: high to low</SelectItem>
    </Select>
  ),
};

export const WithGroups: Story = {
  render: () => (
    <Select label="Model" placeholder="Choose your iPhone">
      <SelectGroup label="iPhone 18">
        <SelectItem value="18-pro-max">iPhone 18 Pro Max</SelectItem>
        <SelectItem value="18-pro">iPhone 18 Pro</SelectItem>
      </SelectGroup>
      <SelectSeparator />
      <SelectGroup label="iPhone 17">
        <SelectItem value="17-pro">iPhone 17 Pro</SelectItem>
        <SelectItem value="17">iPhone 17</SelectItem>
        <SelectItem value="air">iPhone Air</SelectItem>
      </SelectGroup>
    </Select>
  ),
};

export const FullWidth: Story = {
  render: () => (
    <div style={{ width: '100%', maxWidth: 'var(--size-modal-sm)' }}>
      <Select label="Shipping method" fullWidth placeholder="Choose shipping">
        <SelectItem value="standard">Standard (5–7 days)</SelectItem>
        <SelectItem value="express">Express (2–3 days)</SelectItem>
        <SelectItem value="overnight">Overnight</SelectItem>
      </Select>
    </div>
  ),
};

export const AllSizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)', width: '100%', maxWidth: 'var(--size-modal-sm)' }}>
      {([
        ['sm', 'Small'],
        ['md', 'Medium (default)'],
        ['lg', 'Large'],
      ] as const).map(([size, name]) => (
        <Select key={size} size={size} label={name} defaultValue="black">
          <SelectItem value="black">Matte Black</SelectItem>
          <SelectItem value="clear">Clear</SelectItem>
          <SelectItem value="shadow">Shadow</SelectItem>
        </Select>
      ))}
    </div>
  ),
};

export const WithHint: Story = {
  render: () => (
    <Select label="Country" hint="Used for shipping calculations" placeholder="Select country">
      <SelectItem value="us">United States</SelectItem>
      <SelectItem value="ca">Canada</SelectItem>
      <SelectItem value="gb">United Kingdom</SelectItem>
      <SelectItem value="au">Australia</SelectItem>
    </Select>
  ),
};

export const WithError: Story = {
  render: () => (
    <Select label="Model" required error="Choose your iPhone to continue" placeholder="Choose your iPhone">
      <SelectItem value="18-pro">iPhone 18 Pro</SelectItem>
      <SelectItem value="17-pro">iPhone 17 Pro</SelectItem>
      <SelectItem value="17">iPhone 17</SelectItem>
    </Select>
  ),
};

export const Disabled: Story = {
  render: () => (
    <Select label="Model" disabled placeholder="Out of stock">
      <SelectItem value="18-pro">iPhone 18 Pro</SelectItem>
      <SelectItem value="17-pro">iPhone 17 Pro</SelectItem>
    </Select>
  ),
};

export const DisabledItems: Story = {
  name: 'Some options sold out',
  render: () => (
    <Select label="Model" placeholder="Choose your iPhone">
      <SelectItem value="air">iPhone Air</SelectItem>
      <SelectItem value="18-pro">iPhone 18 Pro</SelectItem>
      <SelectItem value="17-pro" disabled>iPhone 17 Pro (sold out)</SelectItem>
      <SelectItem value="17">iPhone 17</SelectItem>
      <SelectItem value="16-pro" disabled>iPhone 16 Pro (sold out)</SelectItem>
    </Select>
  ),
};
