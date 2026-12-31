import type { Meta, StoryObj } from '@storybook/react';
import type { CSSProperties, ReactNode } from 'react';
import { Button } from '../button/Button';
import { Card, CardBody, CardFooter, CardImage } from '../card/Card';
import { Divider } from '../divider/Divider';
import { FEATURES, PHOTOS, PRODUCTS, WIDE } from '../story-fixtures';
import { Heading, Text } from '../typography/Typography';
import { LayoutGrid, LayoutGridItem, PageContainer, Section } from './LayoutGrid';

const meta: Meta<typeof LayoutGrid> = {
  title: 'Layout/LayoutGrid',
  component: LayoutGrid,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The page’s 12-column structure and its fixed splits (7 + 5, halves, thirds…). Pages are built on these.',
      },
    },
  },
  decorators: [
    (Story) => (
      <PageContainer style={{ paddingBlock: 'var(--spacing-10)' }}><Story /></PageContainer>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof LayoutGrid>;

type Ratio = '1/1' | '4/5' | '4/3' | '3/2' | '16/9';

const Photo = ({ src, alt, ratio = '4/3' }: { src: string; alt: string; ratio?: Ratio }) => (
  <Card variant="ghost" noPadding>
    <CardImage src={src} alt={alt} aspectRatio={ratio} />
  </Card>
);

const Copy = ({ title, children, action }: { title: string; children: ReactNode; action?: string }) => (
  <div style={{ display: 'grid', alignContent: 'center', justifyItems: 'start', gap: 'var(--spacing-4)', height: '100%' }}>
    <Heading as="h3" size="2xl" display>{title}</Heading>
    <Text muted>{children}</Text>
    {action && <Button variant="secondary">{action}</Button>}
  </div>
);

const Fact = ({ value, label }: { value: string; label: string }) => (
  <div>
    <Heading as="h3" size="2xl">{value}</Heading>
    <Text size="sm" muted>{label}</Text>
  </div>
);

const row: CSSProperties = { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 'var(--spacing-4)' };

const Summary = () => (
  <Card>
    <CardBody>
      <Text weight="semibold">Order summary</Text>
      <div style={row}><Text size="sm" muted>Subtotal</Text><Text size="sm">$139.98</Text></div>
      <div style={row}><Text size="sm" muted>Shipping</Text><Text size="sm">Free</Text></div>
      <Divider />
      <div style={row}><Text weight="semibold">Total</Text><Text weight="semibold">$139.98</Text></div>
    </CardBody>
    <CardFooter><Button fullWidth>Check out</Button></CardFooter>
  </Card>
);

/** The usual choice for two columns. On a phone the second drops below the first. */
export const Golden: Story = {
  name: 'Picture and text (7 + 5)',
  render: () => (
    <LayoutGrid variant="golden">
      <LayoutGridItem><Photo {...WIDE.side} /></LayoutGridItem>
      <LayoutGridItem>
        <Copy title={FEATURES[0]!.title} action="See the case">{FEATURES[0]!.description}</Copy>
      </LayoutGridItem>
    </LayoutGrid>
  ),
};

export const GoldenReverse: Story = {
  name: 'Text and picture (5 + 7)',
  render: () => (
    <LayoutGrid variant="golden-reverse">
      <LayoutGridItem><Copy title={FEATURES[1]!.title}>{FEATURES[1]!.description}</Copy></LayoutGridItem>
      <LayoutGridItem><Photo {...WIDE.weave} /></LayoutGridItem>
    </LayoutGrid>
  ),
};

export const Halves: Story = {
  name: 'Two halves (6 + 6)',
  render: () => (
    <LayoutGrid variant="halves">
      <LayoutGridItem><Photo {...WIDE.pair} /></LayoutGridItem>
      <LayoutGridItem><Photo {...WIDE.inside} /></LayoutGridItem>
    </LayoutGrid>
  ),
};

export const WideNarrow: Story = {
  name: 'Main and side (8 + 4)',
  render: () => (
    <LayoutGrid variant="wide-narrow">
      <LayoutGridItem>
        <Heading as="h3" size="xl">Your bag</Heading>
        {[PRODUCTS.pro, PRODUCTS.air].map((p, i) => (
          <div key={p.id}>
            {i > 0 && <Divider />}
            <div style={{ ...row, paddingBlock: 'var(--spacing-4)' }}>
              <div><Text weight="medium">{p.name}</Text><Text size="sm" muted>Quantity 1</Text></div>
              <Text>$69.99</Text>
            </div>
          </div>
        ))}
      </LayoutGridItem>
      <LayoutGridItem><Summary /></LayoutGridItem>
    </LayoutGrid>
  ),
};

export const Thirds: Story = {
  name: 'Three across (4 + 4 + 4)',
  render: () => (
    <LayoutGrid variant="thirds">
      {FEATURES.slice(1).map(({ title, description, wide }) => (
        <LayoutGridItem key={title}>
          <Card variant="outlined" style={{ height: '100%' }}>
            <CardImage {...wide} aspectRatio="4/3" />
            <CardBody>
              <Text weight="semibold">{title}</Text>
              <Text size="sm" muted>{description}</Text>
            </CardBody>
          </Card>
        </LayoutGridItem>
      ))}
    </LayoutGrid>
  ),
};

export const Quarters: Story = {
  name: 'Four across (3 + 3 + 3 + 3)',
  render: () => (
    <LayoutGrid variant="quarters">
      <LayoutGridItem><Fact value="0.90 mm" label="How thin it is" /></LayoutGridItem>
      <LayoutGridItem><Fact value="22 g" label="What it weighs" /></LayoutGridItem>
      <LayoutGridItem><Fact value="1500D" label="Aramid fiber, aerospace grade" /></LayoutGridItem>
      <LayoutGridItem><Fact value="30 days" label="To change your mind" /></LayoutGridItem>
    </LayoutGrid>
  ),
};

export const Full: Story = {
  name: 'Full width (12)',
  render: () => (
    <LayoutGrid variant="full">
      <LayoutGridItem><Photo {...WIDE.camera} ratio="16/9" /></LayoutGridItem>
    </LayoutGrid>
  ),
};

export const SpanAll: Story = {
  name: 'A title above the columns',
  render: () => (
    <LayoutGrid variant="thirds">
      <LayoutGridItem spanAll><Heading as="h3" size="2xl" display>Up close</Heading></LayoutGridItem>
      {[PHOTOS[1]!, PHOTOS[2]!, PHOTOS[3]!].map((photo) => (
        <LayoutGridItem key={photo.alt}><Photo {...photo} ratio="1/1" /></LayoutGridItem>
      ))}
    </LayoutGrid>
  ),
};

/** Scroll down: on a computer the summary stays in view beside the pictures. */
export const StickySidebar: Story = {
  name: 'A side column that stays in view',
  render: () => (
    <LayoutGrid variant="golden">
      <LayoutGridItem>
        <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
          {[WIDE.pair, WIDE.camera, WIDE.inside].map((photo) => <Photo key={photo.alt} {...photo} />)}
        </div>
      </LayoutGridItem>
      <LayoutGridItem sticky><Summary /></LayoutGridItem>
    </LayoutGrid>
  ),
};

/** Major parts of a page sit 64 pixels apart. */
export const SectionRhythm: Story = {
  name: 'Space between sections',
  render: () => (
    <>
      <Section><Copy title="Made to disappear">You feel the phone, not the case.</Copy></Section>
      <LayoutGrid variant="halves" section>
        <LayoutGridItem><Photo {...WIDE.side} /></LayoutGridItem>
        <LayoutGridItem><Photo {...WIDE.weave} /></LayoutGridItem>
      </LayoutGrid>
      <Section><Copy title="Made to stay on">Magnets hold chargers, wallets and mounts in place.</Copy></Section>
    </>
  ),
};
