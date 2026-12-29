import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { AddToCartButton } from '../add-to-cart-button';
import type { AddToCartStatus } from '../add-to-cart-button';
import { PRODUCTS } from '../story-fixtures';
import { Heading, Text } from '../typography';
import { StickyAddToCart } from './StickyAddToCart';

const meta: Meta<typeof StickyAddToCart> = {
  title: 'Components/StickyAddToCart',
  component: StickyAddToCart,
  parameters: {
    viewport: { defaultViewport: 'mobile1' }, // the bar only exists on phones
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

/** `offscreen` pushes the main button off the first screen */
function Page({ name, image = PRODUCTS.pro.image, price = '$69.99', comparePrice, status: fixed, offscreen = true }: {
  name: string;
  image?: string;
  price?: string;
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
      <img src={image} alt="" style={{ display: 'block', width: '100%', borderRadius: 'var(--radius-xl)' }} />
      <Heading as="h2" size="xl" style={{ marginTop: 'var(--spacing-4)' }}>{name}</Heading>
      <Text size="sm" muted style={{ marginTop: 'var(--spacing-2)' }}>
        {offscreen ? 'The bar shows until you scroll down to the main button.' : 'The main button is on screen, so there is no bar.'}
      </Text>
      <div ref={main} style={{ marginTop: offscreen ? '50vh' : 'var(--spacing-4)' }}>
        <AddToCartButton fullWidth status={status} onClick={add} />
      </div>
      <StickyAddToCart watch={main} name={name} price={price} comparePrice={comparePrice}>
        <AddToCartButton size="md" announce={false} status={status} onClick={add} />
      </StickyAddToCart>
    </div>
  );
}

export const Default: Story = { render: () => <Page name="Aramid Fiber iPhone 18 Pro Case" /> };
export const OnSaleLongName: Story = {
  name: 'On sale, long name',
  render: () => <Page name="Leather iPhone 15 Pro Case - Folio Wallet" image={PRODUCTS.folio.image} price="$75.00" comparePrice="$150.00" />,
};
export const SoldOut: Story = { render: () => <Page name="Aramid Fiber iPhone 18 Pro Case" status="sold-out" /> };
export const MainButtonOnScreen: Story = { render: () => <Page name="Aramid Fiber iPhone 18 Pro Case" offscreen={false} /> };
