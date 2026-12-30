import type { Meta, StoryObj } from '@storybook/react';
import { Card, CardBody, CardImage } from '../card/Card';
import { ProductCard } from '../product-card/ProductCard';
import { FEATURES, PHOTOS, PRODUCTS, WIDE } from '../story-fixtures';
import { Text } from '../typography/Typography';
import { Grid } from './Grid';

const meta: Meta<typeof Grid> = {
  title: 'Layout/Grid',
  component: Grid,
  parameters: {
    docs: {
      description: {
        component:
          'Lays items out in even columns that change with screen width — product grids, card rows.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Grid>;

const Photo = ({ src, alt, ratio = '1/1' }: { src: string; alt: string; ratio?: '1/1' | '4/3' }) => (
  <Card variant="ghost" noPadding>
    <CardImage src={src} alt={alt} aspectRatio={ratio} />
  </Card>
);

const { pro, folio, air, pebble } = PRODUCTS;

/** Two across on a phone, three on a tablet, four on a computer. */
export const ProductGrid: Story = {
  name: 'Products',
  render: () => (
    <Grid cols={2} colsSm={2} colsMd={3} colsLg={4}>
      {[pro, folio, air, pebble].map((p) => (
        <ProductCard key={p.id} fluid name={p.name} price={p.price} image={p.image} imageAlt={p.imageAlt} />
      ))}
    </Grid>
  ),
};

/** Without any settings: one column on a phone, up to four on a computer. */
export const Default: Story = {
  name: 'Cards',
  render: () => (
    <Grid>
      {FEATURES.map(({ title, description }) => (
        <Card key={title} variant="outlined">
          <CardBody>
            <Text weight="semibold">{title}</Text>
            <Text size="sm" muted>{description}</Text>
          </CardBody>
        </Card>
      ))}
    </Grid>
  ),
};

export const FixedTwoColumns: Story = {
  name: 'Always two columns',
  render: () => (
    <Grid cols={2} colsSm={2} colsMd={2} colsLg={2}>
      <Photo {...WIDE.pair} ratio="4/3" />
      <Photo {...WIDE.weave} ratio="4/3" />
    </Grid>
  ),
};

export const CustomGap: Story = {
  name: 'Wider gaps',
  render: () => (
    <Grid cols={2} colsSm={2} colsMd={2} colsLg={2} gap={8}>
      <Photo {...WIDE.camera} ratio="4/3" />
      <Photo {...WIDE.inside} ratio="4/3" />
    </Grid>
  ),
};

export const PerAxisGaps: Story = {
  name: 'More space between rows than columns',
  render: () => (
    <Grid cols={3} colsSm={3} colsMd={3} colsLg={3} rowGap={8} columnGap={2}>
      {[...PHOTOS, WIDE.pair, WIDE.weave].map((photo, i) => <Photo key={i} {...photo} />)}
    </Grid>
  ),
};

export const Alignment: Story = {
  name: 'Different heights, centered',
  render: () => (
    <Grid cols={2} colsSm={2} colsMd={2} colsLg={2} alignItems="center">
      <Photo {...WIDE.camera} ratio="4/3" />
      <div>
        <Text weight="semibold">{FEATURES[3]!.title}</Text>
        <Text size="sm" muted>A raised edge keeps the glass off the table.</Text>
      </div>
    </Grid>
  ),
};

/** Fits as many as the space allows, so it needs no column count. */
export const AutoFit: Story = {
  name: 'As many as fit',
  render: () => (
    <Grid minChildWidth="calc(15 * var(--measure-character))" gap={3}>
      {['iPhone 18 Pro', 'iPhone Air', 'iPhone 17 Pro', 'iPhone 17', 'iPhone 16 Pro', 'iPhone 15 Pro', 'iPhone 14 Pro', 'iPhone 13 Pro'].map((model) => (
        <Card key={model} variant="outlined">
          <CardBody>
            <Text size="sm" weight="medium">{model}</Text>
          </CardBody>
        </Card>
      ))}
    </Grid>
  ),
};
