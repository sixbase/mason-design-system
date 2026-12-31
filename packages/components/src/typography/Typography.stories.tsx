import type { Meta, StoryObj } from '@storybook/react';
import { Caption, Code, Heading, Text } from './Typography';

const meta: Meta = {
  title: 'Components/Typography',
  parameters: {
    docs: {
      description: {
        component:
          'The text styles: heading sizes, body sizes, weights, muted text and cutting off long lines.',
      },
    },
    layout: 'padded',
  },
};

export default meta;

export const HeadingScale: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-5)' }}>
      <Heading as="h3" size="4xl">Under a millimeter</Heading>
      <Heading as="h3" size="3xl">Made from aramid fiber</Heading>
      <Heading as="h3" size="2xl">Drop protection you can feel</Heading>
      <Heading as="h3" size="xl">What’s in the box</Heading>
    </div>
  ),
};

/** Ancizar Serif, a serif like our logo's. For the title of a page or section, never for buttons, prices or reading. */
export const DisplayScale: StoryObj = {
  name: 'Headlines',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)' }}>
      <Heading as="h3" size="4xl" display>Barely there</Heading>
      <Heading as="h3" size="3xl" display>Thinner than a dime</Heading>
      <Heading as="h3" size="2xl" display>Woven, not molded</Heading>
      <Heading as="h3" size="xl" display>New for iPhone 18</Heading>
    </div>
  ),
};

export const BodyScale: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
      <Text size="xl">Extra large opens a story or holds a quote.</Text>
      <Text size="lg">Large introduces a page, just under its title.</Text>
      <Text>Regular is for reading. Our cases are woven from aramid fiber, the material used in body armor, so they stay thin and still take a fall.</Text>
      <Text size="sm">Small is for labels, hints and details.</Text>
      <Text size="xs">Extra small is for fine print.</Text>
    </div>
  ),
};

export const Weights: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-2)' }}>
      <Text weight="normal">Normal weight (400)</Text>
      <Text weight="medium">Medium weight (500)</Text>
      <Text weight="semibold">Semibold weight (600)</Text>
      <Text weight="bold">Bold weight (700)</Text>
    </div>
  ),
};

export const Muted: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-2)' }}>
      <Heading as="h3">Normal heading</Heading>
      <Heading as="h3" muted>Muted heading</Heading>
      <Text>Normal text</Text>
      <Text muted>Muted text</Text>
    </div>
  ),
};

export const CaptionAndCode: StoryObj = {
  name: 'Caption and code',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)' }}>
      <Caption>Last modified March 14, 2026 · 2 min read</Caption>
      <Text>
        Search for <Code>aramid</Code>, or paste a link such as{' '}
        <Code>https://example.com/products/aramid-case-for-iphone-18-pro-max?variant=black</Code>.
      </Text>
    </div>
  ),
};

export const Truncate: StoryObj = {
  name: 'Cut off on one line',
  render: () => (
    <div style={{ width: 'var(--spacing-phi-89)' }}>
      <Text truncate>Hand-Stitched Pebble Leather iPhone 15 Pro Max Folio Wallet Case</Text>
      <Heading as="h3" size="xl" truncate>Rugged aramid iPhone 18 Pro Max case</Heading>
    </div>
  ),
};

export const LineClamp: StoryObj = {
  name: 'Cut off after a few lines',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)', maxWidth: 'var(--size-modal-sm)' }}>
      <Text lineClamp={1}>
        One line only. Our phone cases are made from aramid fiber, the same material used in
        aerospace and body armor, precision-cut for your exact device model.
      </Text>
      <Text lineClamp={2}>
        Two lines max. Our phone cases are made from aramid fiber, the same material used in
        aerospace and body armor. At 0.90 mm thin, they add virtually no bulk while protecting
        against drops up to 6 feet.
      </Text>
      <Text lineClamp={3}>
        Three lines max. Our phone cases are made from aramid fiber, the same material used in
        aerospace and body armor. At 0.90 mm thin, they add virtually no bulk while protecting
        against drops up to 6 feet. Each case is precision-cut for your exact device model with
        openings for every port and button.
      </Text>
    </div>
  ),
};
