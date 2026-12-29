import type { Meta, StoryObj } from '@storybook/react';
import { Card, CardBody } from '../card';
import { Skeleton } from './Skeleton';

const meta: Meta<typeof Skeleton> = {
  title: 'Components/Skeleton',
  component: Skeleton,
  parameters: {
    docs: {
      description: {
        component:
          'Gray placeholder shapes that stand in for content while it loads.',
      },
    },
  },
  argTypes: {
    variant: { control: 'select', options: ['text', 'circular', 'rectangular'] },
    width: { control: 'text' },
    height: { control: 'text' },
    lines: { control: 'number' },
    animate: { control: 'boolean' },
  },
};
export default meta;

type Story = StoryObj<typeof Skeleton>;

/** A 4:5 picture over a name and a price */
const Product = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)', minWidth: 'var(--spacing-0)' }}>
    <Skeleton style={{ aspectRatio: 'var(--aspect-portrait)', borderRadius: 'var(--radius-lg)' }} />
    <Skeleton variant="text" />
    <Skeleton variant="text" width="40%" />
  </div>
);

export const ProductGrid: Story = {
  name: 'Products on their way',
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(var(--spacing-phi-55), 1fr))', gap: 'var(--spacing-6)' }}>
      {[1, 2, 3, 4].map((n) => <Product key={n} />)}
    </div>
  ),
};

export const PictureAndText: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--spacing-3)', alignItems: 'center', maxWidth: 'var(--size-modal-sm)' }}>
      <Skeleton variant="circular" width="var(--size-control-lg)" height="var(--size-control-lg)" style={{ flexShrink: 0 }} />
      <Skeleton variant="text" lines={2} />
    </div>
  ),
};

export const Paragraph: Story = {
  render: () => (
    <div style={{ maxWidth: 'var(--size-modal-sm)' }}>
      <Skeleton variant="text" lines={4} />
    </div>
  ),
};

/** The shapes stay visible on a card too, in light and dark. */
export const OnACard: Story = {
  render: () => (
    <Card style={{ maxWidth: 'var(--size-modal-sm)' }}>
      <CardBody>
        <Skeleton variant="text" lines={3} />
      </CardBody>
    </Card>
  ),
};

/** Without movement, as it shows for anyone who has turned animations off. */
export const Still: Story = {
  render: () => (
    <div style={{ maxWidth: 'var(--size-modal-sm)' }}>
      <Skeleton variant="text" lines={3} animate={false} />
    </div>
  ),
};
