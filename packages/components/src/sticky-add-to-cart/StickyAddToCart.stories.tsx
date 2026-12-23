import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { AddToCartButton } from '../add-to-cart-button';
import type { AddToCartStatus } from '../add-to-cart-button';
import { Text } from '../typography';
import { StickyAddToCart } from './StickyAddToCart';

const meta: Meta<typeof StickyAddToCart> = {
  title: 'Components/StickyAddToCart',
  component: StickyAddToCart,
  parameters: {
    docs: {
      description: {
        component:
          'Phones only: keeps the price and Add to Bag in reach while the page’s own button is off screen.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof StickyAddToCart>;

/** `gap` pushes the main button off the first screen */
function Page({ name, comparePrice, status: fixed, offscreen = true }: {
  name: string;
  comparePrice?: string;
  status?: AddToCartStatus;
  offscreen?: boolean;
}) {
  const main = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState<AddToCartStatus>('idle');
  const status = fixed ?? live;
  const add = () => {
    setLive('loading');
    window.setTimeout(() => setLive('success'), 500);
    window.setTimeout(() => setLive('idle'), 2100);
  };
  return (
    <div>
      <Text size="sm" muted>
        {offscreen ? 'On a phone the bar shows until you scroll down to the main button.' : 'The main button is on screen, so there is no bar.'}
      </Text>
      <div ref={main} style={{ marginTop: offscreen ? '120vh' : 'var(--spacing-4)' }}>
        <AddToCartButton fullWidth status={status} onClick={add} />
      </div>
      <StickyAddToCart watch={main} name={name} price="$68.00" comparePrice={comparePrice}>
        <AddToCartButton size="md" announce={false} status={status} onClick={add} />
      </StickyAddToCart>
    </div>
  );
}

export const Default: Story = { render: () => <Page name="Minimal Canvas Tote" /> };
export const OnSaleLongName: Story = {
  name: 'On sale, long name',
  render: () => <Page name="Hand-Stitched Vegetable-Tanned Leather Weekender" comparePrice="$85.00" />,
};
export const SoldOut: Story = { render: () => <Page name="Minimal Canvas Tote" status="sold-out" /> };
export const MainButtonOnScreen: Story = { render: () => <Page name="Minimal Canvas Tote" offscreen={false} /> };
