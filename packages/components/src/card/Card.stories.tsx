import type { Meta, StoryObj } from '@storybook/react';
import { Badge } from '../badge/Badge';
import { Button } from '../button/Button';
import { Grid } from '../grid/Grid';
import { PRODUCTS, WIDE } from '../story-fixtures';
import { Text } from '../typography/Typography';
import { Card, CardBody, CardFooter, CardImage } from './Card';

const meta: Meta<typeof Card> = {
  title: 'Components/Card',
  component: Card,
  parameters: {
    docs: {
      description: {
        component:
          'A plain panel that groups related content, with an optional picture and footer.',
      },
    },
  },
  argTypes: {
    variant: { control: 'select', options: ['elevated', 'outlined', 'ghost'] },
    interactive: { control: 'boolean' },
    noPadding: { control: 'boolean' },
  },
};
export default meta;

type Story = StoryObj<typeof Card>;

/** One card column: fills a phone, stops at a comfortable width on desktop. */
const column = { width: '100%', maxWidth: 'var(--size-modal-sm)' };

export const AllVariants: Story = {
  name: 'Three styles',
  render: () => (
    <Grid colsSm={3} colsMd={3} colsLg={3} style={{ width: '100%' }}>
      <Card>
        <CardBody>
          <Text weight="semibold">Raised</Text>
          <Text muted size="sm">Lifted off the page by a crisp shadow. The usual choice.</Text>
        </CardBody>
      </Card>
      <Card variant="outlined">
        <CardBody>
          <Text weight="semibold">Outlined</Text>
          <Text muted size="sm">Flat, with a thin line. For several side by side.</Text>
        </CardBody>
      </Card>
      <Card variant="ghost">
        <CardBody>
          <Text weight="semibold">Tinted</Text>
          <Text muted size="sm">No line, no shadow. For a quiet aside.</Text>
        </CardBody>
      </Card>
    </Grid>
  ),
};

/** `interactive` adds hover and keyboard-focus styles for a card that is one big link. */
export const ProductCard: Story = {
  name: 'Clickable, with a picture and button',
  render: () => (
    // No noPadding here: CardImage is already full-bleed, and noPadding
    // would also strip the body/footer padding (text flush to the edge).
    <Card interactive style={{ ...column, maxWidth: 'calc(var(--spacing-phi-55) * 2)' }}>
      <CardImage src={PRODUCTS.pro.image} alt={PRODUCTS.pro.imageAlt} aspectRatio="4/5" />
      <CardBody>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--spacing-2)' }}>
          <Text weight="semibold" size="sm">{PRODUCTS.pro.name}</Text>
          <Badge variant="default" size="sm">New</Badge>
        </div>
        <Text muted size="sm">0.90 mm thin, 22 g</Text>
        <Text weight="semibold">$69.99</Text>
      </CardBody>
      <CardFooter>
        <Button fullWidth size="sm">Add to bag</Button>
      </CardFooter>
    </Card>
  ),
};

export const WithPicture: Story = {
  name: 'With a wide picture',
  render: () => (
    <Card style={column}>
      <CardImage {...WIDE.weave} aspectRatio="3/2" />
      <CardBody>
        <Text weight="semibold">Woven, not printed</Text>
        <Text muted size="sm">The carbon fiber look comes from the weave itself, so it can’t rub off.</Text>
      </CardBody>
    </Card>
  ),
};

export const WithActions: Story = {
  name: 'With buttons',
  render: () => (
    <Card variant="outlined" style={column}>
      <CardBody>
        <Text weight="semibold">Order #1042 is on its way</Text>
        <Text muted size="sm">Arrives Thursday, March 14. We’ll email you when it’s at your door.</Text>
      </CardBody>
      <CardFooter>
        <Button size="sm">Track it</Button>
        <Button size="sm" variant="ghost">View order</Button>
      </CardFooter>
    </Card>
  ),
};

/** `noPadding` removes body/footer padding for content that brings its own (a flush list). */
export const NoPadding: Story = {
  name: 'A list, edge to edge',
  render: () => (
    <Card variant="outlined" noPadding style={column}>
      <CardBody style={{ gap: 0 }}>
        {([['#1042', 'On its way', '$139.98'], ['#1041', 'Delivered', '$69.99'], ['#1039', 'Delivered', '$75.00']] as const).map(([order, status, total], i) => (
          <div
            key={order}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 'var(--spacing-4)',
              padding: 'var(--spacing-4) var(--spacing-5)',
              borderTop: i ? 'var(--border-width-sm) solid var(--color-border-subtle)' : undefined,
            }}
          >
            <div>
              <Text weight="medium">Order {order}</Text>
              <Text size="sm" muted>{status}</Text>
            </div>
            <Text>{total}</Text>
          </div>
        ))}
      </CardBody>
    </Card>
  ),
};

/** Every `CardImage` `aspectRatio` preset; omitting it falls back to 4/3. */
export const ImageAspectRatios: Story = {
  name: 'Picture shapes',
  render: () => (
    <Grid cols={2} colsSm={3} colsMd={5} colsLg={5} alignItems="end" style={{ width: '100%' }}>
      {([['4/5', 'Portrait'], ['1/1', 'Square'], ['4/3', 'Landscape'], ['3/2', 'Photo'], ['16/9', 'Wide']] as const).map(([ratio, name]) => (
        <div key={ratio} style={{ display: 'grid', gap: 'var(--spacing-2)' }}>
          <Card variant="ghost" noPadding>
            <CardImage {...(ratio === '4/5' || ratio === '1/1' ? { src: PRODUCTS.air.image, alt: PRODUCTS.air.imageAlt } : WIDE.pair)} aspectRatio={ratio} />
          </Card>
          <Text size="sm">{name} <Text as="span" size="sm" muted>{ratio.replace('/', ' : ')}</Text></Text>
        </div>
      ))}
    </Grid>
  ),
};
