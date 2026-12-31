import type { Meta, StoryObj } from '@storybook/react';
import { Text } from '../typography/Typography';
import { Icon } from './Icon';
import * as glyphs from './icons';

const meta: Meta<typeof Icon> = {
  title: 'Components/Icon',
  component: Icon,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Small line drawings (heart, search, cart) that take on the color of the text around them.',
      },
    },
  },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    decorative: { control: 'boolean' },
  },
};
export default meta;

type Story = StoryObj<typeof Icon>;

const { Check, Heart, Search, ShoppingBag, TriangleAlert } = glyphs;
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--spacing-6)' } as const;
const readable = (name: string) => (name === 'X' ? 'Close' : name.replace(/([a-z])([A-Z])/g, '$1 $2'));

/** Every icon that comes ready to use. */
export const IconSet: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <ul
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(calc(8 * var(--measure-character)), 1fr))',
        gap: 'var(--spacing-8) var(--spacing-2)',
        margin: 'var(--spacing-0)',
        padding: 'var(--spacing-0)',
        width: '100%',
        listStyle: 'none',
      }}
    >
      {Object.entries(glyphs).map(([name, Glyph]) => (
        <li key={name} style={{ display: 'grid', justifyItems: 'center', alignContent: 'start', gap: 'var(--spacing-3)' }}>
          <Glyph size="lg" />
          <Text as="span" size="xs" muted style={{ textAlign: 'center', overflowWrap: 'anywhere' }}>{readable(name)}</Text>
        </li>
      ))}
    </ul>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={row}>
      <ShoppingBag size="sm" />
      <ShoppingBag size="md" />
      <ShoppingBag size="lg" />
    </div>
  ),
};

export const ColorInheritance: Story = {
  name: 'Takes the color around it',
  render: () => (
    <div style={row}>
      <Heart />
      <span style={{ color: 'var(--color-foreground-subtle)' }}><Heart /></span>
      <span style={{ color: 'var(--color-success)' }}><Check /></span>
      <span style={{ color: 'var(--color-warning)' }}><TriangleAlert /></span>
      <span style={{ color: 'var(--color-destructive)' }}><TriangleAlert /></span>
    </div>
  ),
};

export const InlineWithText: Story = {
  name: 'Beside text',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
      {([
        ['sm', 'sm', ShoppingBag, 'Add to bag'],
        ['base', 'md', Search, 'Search products'],
        ['lg', 'lg', Heart, 'Wishlist'],
      ] as const).map(([text, size, Glyph, label]) => (
        <Text key={label} as="span" size={text} style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--spacing-2)' }}>
          <Glyph size={size} />
          {label}
        </Text>
      ))}
    </div>
  ),
};

/** `Icon` gives any 24 × 24 drawing the same sizes and color. It gets a `label` when it means something on its own. */
export const YourOwnShape: Story = {
  args: {
    size: 'lg',
    label: 'Favorite',
    children: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />,
  },
};
