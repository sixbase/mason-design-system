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
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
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
  const selected = finishes.find((f) => f.value === value);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)' }}>
      <Text as="span" size="sm" weight="medium">
        Color: <Text as="span" size="sm" weight="normal" muted>{selected?.label}</Text>
      </Text>
      <ColorPicker
        {...props}
        options={props.options ?? finishes}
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

export const Preselected: Story = {
  render: () => <Controlled value="saddle-brown" />,
};

/** `showLabel` names the chosen finish beside the swatches. Arrow keys move between them. */
export const WithSelectedLabel: Story = {
  render: () => <ControlledWithLabel />,
};

export const Small: Story = {
  render: () => <Controlled size="sm" />,
};

export const Large: Story = {
  render: () => <Controlled size="lg" />,
};

function ControlledWithLabel(props: Partial<React.ComponentProps<typeof ColorPicker>>) {
  const [value, setValue] = useState('matte-black');
  return (
    <ColorPicker
      {...props}
      options={finishes}
      value={value}
      onChange={setValue}
      showLabel
      aria-label="Case color"
    />
  );
}

export const AllSizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)' }}>
      <Controlled size="sm" />
      <Controlled size="md" />
      <Controlled size="lg" />
    </div>
  ),
};
