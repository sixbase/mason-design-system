import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ChevronRight, Heart, Search, ShoppingBag } from '../icon';
import { PRODUCTS } from '../story-fixtures';
import { Button } from './Button';

const meta: Meta<typeof Button> = {
  title: 'Components/Button',
  component: Button,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'The standard button: four styles, three sizes, plus loading, disabled and icon versions.',
      },
    },
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'ghost', 'destructive', 'overlay'],
      description: 'Visual style variant',
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Size of the button',
    },
    loading: { control: 'boolean' },
    disabled: { control: 'boolean' },
    fullWidth: { control: 'boolean' },
    iconOnly: { control: 'boolean' },
    asChild: { table: { disable: true } },
    leadingIcon: { table: { disable: true } },
    trailingIcon: { table: { disable: true } },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--spacing-3)' } as const;

export const AllVariants: Story = {
  render: () => (
    <div style={row}>
      <Button>Add to Bag</Button>
      <Button variant="secondary">View details</Button>
      <Button variant="ghost">Not now</Button>
      <Button variant="destructive">Delete</Button>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={row}>
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
    </div>
  ),
};

export const WithIcons: Story = {
  render: () => (
    <div style={row}>
      <Button leadingIcon={<ShoppingBag size="sm" />}>Add to Bag</Button>
      <Button variant="secondary" trailingIcon={<ChevronRight size="sm" />}>See all cases</Button>
    </div>
  ),
};

/** Small ones still give a finger 44 pixels to hit. */
export const IconOnly: Story = {
  render: () => (
    <div style={row}>
      <Button size="sm" variant="secondary" iconOnly aria-label="Save (small)"><Heart size="sm" /></Button>
      <Button size="md" variant="secondary" iconOnly aria-label="Search (medium)"><Search /></Button>
      <Button size="lg" iconOnly aria-label="Open bag (large)"><ShoppingBag /></Button>
    </div>
  ),
};

/** `overlay` is for a button on top of a picture: a raised, round surface that shows on any photo. */
export const OnAPhoto: Story = {
  name: 'On a photo (overlay)',
  render: () => (
    <div style={{ position: 'relative', width: 'var(--size-modal-sm)', maxWidth: '100%' }}>
      <img src={PRODUCTS.pro.image} alt={PRODUCTS.pro.imageAlt} style={{ display: 'block', width: '100%', borderRadius: 'var(--radius-3xl)' }} />
      <div style={{ position: 'absolute', insetBlockStart: 'var(--spacing-4)', insetInlineEnd: 'var(--spacing-4)' }}>
        <Button variant="overlay" iconOnly aria-label={`Save ${PRODUCTS.pro.name}`}><Heart /></Button>
      </div>
    </div>
  ),
};

/** Press one: it waits two seconds and keeps its size. */
export const Loading: Story = {
  render: function LoadingStory() {
    const [busy, setBusy] = useState('');
    const wait = (name: string) => ({
      loading: busy === name,
      onClick: () => {
        setBusy(name);
        setTimeout(() => setBusy(''), 2000);
      },
    });
    return (
      <div style={row}>
        <Button {...wait('save')}>Save</Button>
        <Button {...wait('stock')} variant="secondary" leadingIcon={<Search size="sm" />}>Check stock</Button>
        <Button loading loadingText="Saving…" variant="secondary">Save</Button>
        <Button loading iconOnly variant="ghost" aria-label="Refreshing" />
      </div>
    );
  },
};

export const Disabled: Story = {
  render: () => (
    <div style={row}>
      <Button disabled>Sold out</Button>
      <Button disabled variant="secondary">Notify me</Button>
    </div>
  ),
};

export const FullWidth: Story = {
  render: () => (
    <div style={{ width: '100%', maxWidth: 'var(--size-modal-sm)' }}>
      <Button size="lg" fullWidth>Check out</Button>
    </div>
  ),
};

/** On a phone, a label wider than the screen wraps. */
export const LongLabel: Story = {
  render: () => (
    <div style={{ maxWidth: 'var(--size-modal-sm)' }}>
      <Button>Email me when the iPhone 18 Pro Max case is back in stock</Button>
    </div>
  ),
};

/** `asChild` gives a real link (it navigates, opens in a new tab) the button's look. */
export const AsLink: Story = {
  name: 'As a link (looks like a button)',
  render: () => (
    <Button asChild variant="secondary">
      <a href="/collections/new-arrivals">Shop new arrivals</a>
    </Button>
  ),
};
