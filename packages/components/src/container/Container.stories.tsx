import type { Meta, StoryObj } from '@storybook/react';
import { Card, CardBody, CardImage } from '../card/Card';
import { Grid } from '../grid/Grid';
import { ProductCard } from '../product-card/ProductCard';
import { PRODUCTS, WIDE } from '../story-fixtures';
import { Heading, Text } from '../typography/Typography';
import { Container } from './Container';

const meta: Meta<typeof Container> = {
  title: 'Layout/Container',
  component: Container,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Keeps page content to a readable width and adds side padding on small screens.',
      },
    },
  },
  decorators: [(Story) => <div style={{ paddingBlock: 'var(--spacing-10)' }}><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof Container>;

const stack = { display: 'grid', gap: 'var(--spacing-3)' };

/** The page behind can be any width. What’s inside stays centered, with room at the sides. */
export const Default: Story = {
  name: 'On a page',
  render: () => (
    <Container>
      <div style={{ ...stack, marginBottom: 'var(--spacing-8)' }}>
        <Heading as="h3" size="2xl" display>New for iPhone 18</Heading>
        <Text muted>Woven from aerospace-grade aramid fiber, 0.90 mm thin.</Text>
      </div>
      <Grid cols={2} colsSm={2} colsMd={4}>
        {[PRODUCTS.pro, PRODUCTS.max, PRODUCTS.air, PRODUCTS.pro17].map((p) => (
          <ProductCard key={p.id} fluid name={p.name} price={p.price} image={p.image} imageAlt={p.imageAlt} />
        ))}
      </Grid>
    </Container>
  ),
};

/** They only differ where there is room: large and extra large match until the screen is wider than this example, and on a phone all four do. */
export const Sizes: Story = {
  name: 'Four widths',
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
      {([
        ['sm', 'Small', 'Up to 640 px, for short forms'],
        ['md', 'Medium', 'Up to 768 px, for long reading'],
        ['lg', 'Large', 'Up to 960 px, for account pages'],
        ['xl', 'Extra large', 'Up to 1280 px, for product rows'],
      ] as const).map(([size, name, use]) => (
        <Container key={size} size={size}>
          <Card variant="outlined">
            <CardBody style={{ alignItems: 'center', textAlign: 'center' }}>
              <Text weight="semibold">{name}</Text>
              <Text size="sm" muted>{use}</Text>
            </CardBody>
          </Card>
        </Container>
      ))}
    </div>
  ),
};

export const Fluid: Story = {
  name: 'As wide as the screen',
  render: () => (
    <Container fluid>
      <Grid cols={2} colsSm={2} colsMd={4}>
        {[WIDE.pair, WIDE.weave, WIDE.camera, WIDE.inside].map((photo) => (
          <Card key={photo.alt} variant="ghost" noPadding>
            <CardImage {...photo} aspectRatio="4/3" />
          </Card>
        ))}
      </Grid>
    </Container>
  ),
};

/** `noPadding` drops the side padding — for a container nested inside another one. */
export const NoPadding: Story = {
  name: 'A narrow column inside a wide one',
  render: () => (
    <Container>
      <Container size="sm" noPadding>
        <div style={stack}>
          <Heading as="h3" size="xl">Returns</Heading>
          <Text>
            Changed your mind? Send it back unused, in its original packaging, within 30 days of
            delivery.
          </Text>
          <Text muted>We refund the card you paid with once the case reaches us.</Text>
        </div>
      </Container>
    </Container>
  ),
};
