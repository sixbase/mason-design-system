import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Text } from '../typography/Typography';
import { ColorPicker } from './ColorPicker';
import type { ColorOption } from './ColorPicker';

const meta: Meta<typeof ColorPicker> = {
  title: 'Components/ColorPicker',
  component: ColorPicker,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Round color swatches for choosing a product finish, like Matte Black or Saddle Brown.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof ColorPicker>;

/* ─── Product finish options ───────────────────────────────────── */

const finishes: ColorOption[] = [
  { color: '#26241F', label: 'Matte Black', value: 'matte-black' },
  { color: '#8B5A3C', label: 'Saddle Brown', value: 'saddle-brown' },
  { color: '#8A8D8F', label: 'Stone Gray', value: 'stone-gray' },
  { color: '#F5F2EC', label: 'Clear', value: 'clear' },
];

function Controlled(props: Partial<React.ComponentProps<typeof ColorPicker>>) {
  const [value, setValue] = useState(props.value ?? 'matte-black');
  const options = props.options ?? finishes;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)', maxWidth: 'var(--size-modal-sm)' }}>
      {!props.showLabel && (
        <Text as="span" size="sm" weight="medium">
          Color: <Text as="span" size="sm" weight="normal" muted>{options.find((o) => o.value === value)?.label}</Text>
        </Text>
      )}
      <ColorPicker
        {...props}
        options={options}
        value={value}
        onChange={setValue}
        aria-label="Case color"
      />
    </div>
  );
}

export const Default: Story = {
  render: () => <Controlled />,
};

/** `showLabel` names the chosen finish beside the swatches. Arrow keys move between them. */
export const WithSelectedLabel: Story = {
  render: () => <Controlled showLabel />,
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)' }}>
      <Controlled size="sm" />
      <Controlled size="md" />
      <Controlled size="lg" />
    </div>
  ),
};

/** Brown is out of stock but can still be chosen. Gray isn't made for this phone. */
export const SoldOut: Story = {
  render: () => (
    <Controlled
      options={finishes.map((f) => ({ ...f, unavailable: f.value === 'saddle-brown', disabled: f.value === 'stone-gray' }))}
    />
  ),
};

export const ManyColors: Story = {
  render: () => (
    <Controlled
      options={[
        ...finishes,
        { color: '#1C2A4A', label: 'Navy', value: 'navy' },
        { color: '#2C4A2E', label: 'Forest', value: 'forest' },
        { color: '#7D2A24', label: 'Oxblood', value: 'oxblood' },
        { color: '#B8853A', label: 'Tan', value: 'tan' },
        { color: '#C8C2B8', label: 'Sand', value: 'sand' },
      ]}
    />
  ),
};
