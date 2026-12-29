import type { Meta, StoryObj } from '@storybook/react';
import { PHOTOS, PRODUCTS } from '../story-fixtures';
import { ProductCard } from './ProductCard';
import { Badge } from '../badge/Badge';
import { Button } from '../button/Button';
import { Heart } from '../icon';
import { PriceDisplay } from '../price-display/PriceDisplay';

/** Same Intl formatter the card uses for its own price. */
const money = (cents: number, currency: string) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(cents / 100);

const meta: Meta<typeof ProductCard> = {
  title: 'Components/ProductCard',
  component: ProductCard,
  parameters: {
    docs: {
      description: {
        component:
          'One product in a grid: picture, name and price, with an optional badge, wishlist button and quick add.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof ProductCard>;

const { pro, air, folio, pebble, clear } = PRODUCTS;

export const Default: Story = {
  render: () => (
    <ProductCard
      name={pro.name}
      price={pro.price}
      image={pro.image}
      imageAlt={pro.imageAlt}
    />
  ),
};

/** `size="lg"` — a quarter of the 1200px container, with base-size name and price. */
export const Large: Story = {
  render: () => (
    <ProductCard
      size="lg"
      name={pro.name}
      price={pro.price}
      image={pro.image}
    />
  ),
};

export const WithBadge: Story = {
  render: () => (
    <ProductCard
      name={folio.name}
      price={folio.price}
      image={folio.image}
      badge={<Badge variant="destructive" size="sm">Sale</Badge>}
    />
  ),
};

export const WithRenderPrice: Story = {
  name: 'Sale price (custom price area)',
  render: () => (
    <ProductCard
      name={folio.name}
      price={folio.price}
      image={folio.image}
      badge={<Badge variant="destructive" size="sm">Sale</Badge>}
      // The sale price composes PriceDisplay — the same component the sale
      // page and cart use — rather than a hand-built <s>/<strong> pair.
      renderPrice={(price, currency) => (
        <PriceDisplay size="sm" price={money(price, currency)} comparePrice={money(folio.compareAtPrice ?? folio.price, currency)} />
      )}
    />
  ),
};

/** A second photo swaps in on hover (mouse only — touch keeps the first). */
export const WithHoverImage: Story = {
  name: 'Second photo on hover',
  render: () => (
    <ProductCard
      name={pro.name}
      price={pro.price}
      image={pro.image}
      hoverImage={PHOTOS[3]!.src}
    />
  ),
};

export const WithActionSlot: Story = {
  name: 'With a wishlist button',
  render: () => (
    <ProductCard
      name={pro.name}
      price={pro.price}
      image={pro.image}
      actionSlot={
        // Name the product: a grid of cards otherwise reads "Add to wishlist"
        // twelve times with nothing to tell them apart.
        <Button
          variant="secondary"
          size="sm"
          iconOnly
          aria-label={`Add ${pro.name} to wishlist`}
        >
          <Heart size="sm" />
        </Button>
      }
    />
  ),
};

export const WithFooterSlot: Story = {
  name: 'With a quick-add button',
  render: () => (
    <ProductCard
      name={pro.name}
      price={pro.price}
      image={pro.image}
      footerSlot={
        // Visible words first (label in name), then the product
        <Button variant="secondary" size="sm" fullWidth aria-label={`Quick add ${pro.name}`}>
          Quick add
        </Button>
      }
    />
  ),
};

/**
 * `currency` + `locale` format the price the local way — the same card in
 * Germany (69,99 €) and Japan (￥10,500).
 */
export const OtherCurrencies: Story = {
  name: 'Prices in euros and yen',
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-4)', alignItems: 'flex-start' }}>
      <ProductCard
        name="Aramidfaser-Hülle für iPhone 18 Pro"
        price={pro.price}
        currency="EUR"
        locale="de-DE"
        image={pro.image}
        imageAlt="Mattschwarze gewebte Hülle, von hinten gesehen"
      />
      <ProductCard
        name="アラミド繊維 iPhone 18 Pro ケース"
        price={1050000}
        currency="JPY"
        locale="ja-JP"
        image={pro.image}
        imageAlt="背面から見たマットブラックの織り目ケース"
      />
    </div>
  ),
};

export const NoImage: Story = {
  render: () => (
    <ProductCard name={pebble.name} price={pebble.price} image="" />
  ),
};

export const PhotoFailsToLoad: Story = {
  name: 'Photo fails to load',
  render: () => (
    <ProductCard
      name={pebble.name}
      price={pebble.price}
      image="data:image/png;base64,broken"
      imageAlt={pebble.imageAlt}
    />
  ),
};

/**
 * The card is a container-query component: internals adapt to the grid
 * cell width, not the viewport. Narrow cells (< 200px) tighten insets and
 * type; wide cells (≥ 320px) relax type up to base size.
 */
export const ContainerAdaptive: Story = {
  name: 'Adapts to its column width',
  render: () => (
    // Wraps instead of scrolling sideways on a phone. Each cell width is a
    // token: 178px (< 200 → narrow), 220px (reference), 356px (≥ 320 → wide).
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-4)', alignItems: 'flex-start' }}>
      <div style={{ width: 'var(--spacing-phi-89)', maxWidth: '100%' }}>
        <ProductCard
          name="Narrow Cell (178px)"
          price={pro.price}
          image={pro.image}
          fluid
        />
      </div>
      <div style={{ width: 'calc(var(--spacing-phi-55) * 2)', maxWidth: '100%' }}>
        <ProductCard
          name="Reference Cell (220px)"
          price={pro.price}
          image={air.image}
          fluid
        />
      </div>
      <div style={{ width: 'calc(var(--spacing-phi-89) * 2)', maxWidth: '100%' }}>
        <ProductCard
          name="Wide Cell (356px)"
          price={pro.price}
          image={clear.image}
          fluid
        />
      </div>
    </div>
  ),
};

export const Grid: Story = {
  name: 'In a product grid',
  render: () => (
    // Auto-fill, not a fixed repeat(4, 220px) that ran ~570px off a phone:
    // two up at 375, four up on desktop — like the collection grid. Fluid
    // cards so the grid owns the width.
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(min(var(--spacing-phi-89), calc(50% - var(--spacing-2))), 1fr))',
        gap: 'var(--spacing-4)',
        maxWidth: 'var(--size-container)',
      }}
    >
      <ProductCard
        fluid
        name={pro.name}
        price={pro.price}
        image={pro.image}
      />
      <ProductCard
        fluid
        name={air.name}
        price={air.price}
        image={air.image}
      />
      <ProductCard
        fluid
        name={clear.name}
        price={clear.price}
        image={clear.image}
        badge={<Badge variant="success" size="sm">New</Badge>}
      />
      <ProductCard
        fluid
        name={pebble.name}
        price={pebble.price}
        image={pebble.image}
      />
    </div>
  ),
};
