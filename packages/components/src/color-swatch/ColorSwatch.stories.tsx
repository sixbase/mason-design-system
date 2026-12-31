import type { Meta, StoryObj } from '@storybook/react';
import tokens from '../../../tokens/src/tokens.json';
import { ColorRamp } from './ColorRamp';
import { ColorSwatch } from './ColorSwatch';

const meta: Meta<typeof ColorSwatch> = {
  title: 'Foundation/Colors',
  component: ColorSwatch,
  parameters: {
    layout: 'padded',
    docs: { description: { component: 'Shows a color from the design system with its name. The color sheets are built from it.' } },
  },
};

export default meta;
type Story = StoryObj<typeof ColorSwatch>;

const palette = tokens.primitive.color;

export const Default: Story = {
  args: { color: 'var(--color-primary)', name: 'primary', value: '#342F2A', style: { width: 'var(--spacing-24)' } },
};

/** Named for what they do, so they change in dark mode. */
export const NamedColors: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(calc(10 * var(--measure-character)), 1fr))', gap: 'var(--spacing-4)' }}>
      {['background', 'background-subtle', 'foreground', 'foreground-subtle', 'border', 'primary', 'secondary', 'success', 'warning', 'destructive'].map((name) => (
        <ColorSwatch key={name} color={`var(--color-${name})`} name={name} />
      ))}
    </div>
  ),
};

/** One family from light to dark. Press a step to copy its code. */
export const Ramp: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--spacing-8)' }}>
      <ColorRamp name="Brick" steps={palette.brick} />
      <ColorRamp name="Sage" steps={palette.sage} />
    </div>
  ),
};
