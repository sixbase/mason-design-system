import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../button';
import { PRODUCTS } from '../story-fixtures';
import { CartLineItem } from './CartLineItem';

const meta: Meta<typeof CartLineItem> = {
  title: 'Ecommerce/CartLineItem',
  component: CartLineItem,
  parameters: {
    docs: {
      description: {
        component:
          'One product row in the cart: picture, name, options, price, quantity and remove.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof CartLineItem>;

const { pro, clear, air, pebble, folio } = PRODUCTS;

/** A line with working quantity and remove (and a way to bring it back). */
function Controlled(props: Partial<React.ComponentProps<typeof CartLineItem>>) {
  const [quantity, setQuantity] = useState(props.quantity ?? 1);
  const [removed, setRemoved] = useState(false);

  return (
    <div style={{ maxWidth: 'var(--size-content-md)' }}>
      {removed ? (
        <Button variant="secondary" size="sm" onClick={() => setRemoved(false)}>
          Put it back
        </Button>
      ) : (
        <CartLineItem
          id="demo-1"
          name={pro.name}
          price={pro.price}
          image={pro.image}
          imageAlt={pro.imageAlt}
          onQuantityChange={setQuantity}
          onRemove={() => setRemoved(true)}
          {...props}
          quantity={quantity}
        />
      )}
    </div>
  );
}

export const Default: Story = {
  render: () => <Controlled />,
};

export const WithOptions: Story = {
  render: () => (
    <Controlled
      name={clear.name}
      price={clear.price}
      image={clear.image}
      imageAlt={clear.imageAlt}
      options={[
        { name: 'Model', value: 'iPhone 14 Pro' },
        { name: 'Color', value: 'Clear' },
      ]}
    />
  ),
};

export const OnSale: Story = {
  render: () => (
    <Controlled
      name={folio.name}
      price={folio.price}
      compareAtPrice={folio.compareAtPrice}
      image={folio.image}
      imageAlt={folio.imageAlt}
    />
  ),
};

/** `href` makes the picture and name a link back to the product page. */
export const WithLink: Story = {
  render: () => (
    <Controlled
      name={pebble.name}
      price={pebble.price}
      href={pebble.href}
      image={pebble.image}
      imageAlt={pebble.imageAlt}
    />
  ),
};

/** `currency` + `locale` format both prices: 75,00 € and the struck-through 150,00 €. */
export const EuroPrices: Story = {
  name: 'Prices in euros (Germany)',
  render: () => (
    <Controlled
      name={folio.name}
      price={folio.price}
      compareAtPrice={folio.compareAtPrice}
      image={folio.image}
      imageAlt={folio.imageAlt}
      currency="EUR"
      locale="de-DE"
    />
  ),
};

/** For narrow places on a wide screen, like the bag that slides in: the quantity stays under the name. */
export const Compact: Story = {
  name: 'Compact (stays in this layout on every screen)',
  render: () => <Controlled compact quantity={2} />,
};

export const NoImage: Story = {
  render: () => <Controlled name="Gift Card" price={5000} image={undefined} imageAlt={undefined} />,
};

export const LongName: Story = {
  render: () => (
    <Controlled
      name="Hand-Stitched Pebble Leather iPhone 15 Pro Max Folio Wallet Case with Card Slots and a Hands-Free Kickstand"
      price={8500}
      image={folio.image}
      imageAlt="Black leather folio case with a stitched edge and a clasp"
      options={[
        { name: 'Color', value: 'Matte Black' },
        { name: 'Model', value: 'iPhone 15 Pro Max' },
        { name: 'Monogram', value: 'A.T.' },
      ]}
    />
  ),
};

export const MultipleItems: Story = {
  render: function CartList() {
    const [items, setItems] = useState([
      { ...pro, quantity: 1, options: undefined },
      { ...clear, quantity: 2, options: [{ name: 'Color', value: 'Clear' }] },
      { ...air, quantity: 1, options: undefined },
    ]);

    return (
      <div style={{ maxWidth: 'var(--size-content-md)' }}>
        {items.map((item) => (
          <CartLineItem
            key={item.id}
            id={item.id}
            name={item.name}
            price={item.price}
            compareAtPrice={item.compareAtPrice}
            quantity={item.quantity}
            image={item.image}
            imageAlt={item.imageAlt}
            options={item.options}
            href={item.href}
            onQuantityChange={(q) =>
              setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, quantity: q } : i)))
            }
            onRemove={() => setItems((prev) => prev.filter((i) => i.id !== item.id))}
          />
        ))}
      </div>
    );
  },
};
