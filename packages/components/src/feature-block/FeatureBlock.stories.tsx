import type { Meta, StoryObj } from '@storybook/react';
import { FEATURES } from '../story-fixtures';
import { Heading } from '../typography/Typography';
import { FeatureBlock } from './FeatureBlock';

const meta: Meta<typeof FeatureBlock> = {
  title: 'Components/FeatureBlock',
  component: FeatureBlock,
  parameters: {
    docs: {
      description: {
        component:
          'A picture beside a short headline and paragraph — for telling the brand or product story.',
      },
    },
  },
  argTypes: {
    reverse: { control: 'boolean' },
  },
};
export default meta;

type Story = StoryObj<typeof FeatureBlock>;

const [, weave, magnets] = FEATURES;
const picture = (photo: { src: string; alt: string }) => (
  <img src={photo.src} alt={photo.alt} style={{ display: 'block', width: '100%', borderRadius: 'var(--radius-lg)' }} />
);

/* ─── Stories ──────────────────────────────────────────────────── */

export const Default: Story = {
  args: {
    title: weave!.title,
    description: weave!.description,
    image: picture(weave!.wide),
  },
};

export const Reversed: Story = {
  args: {
    title: magnets!.title,
    description: magnets!.description,
    image: picture(magnets!.wide),
    reverse: true,
  },
};

/**
 * A section of blocks under its own h2: each block's title drops to h3
 * (`headingLevel="h3"`) — same size on screen, correct page outline.
 */
export const AlternatingSection: Story = {
  name: 'Alternating, under a section heading',
  render: () => (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-16)' }}>
      <Heading as="h2" size="2xl" display>How it’s made</Heading>
      <FeatureBlock
        headingLevel="h3"
        title={weave!.title}
        description={weave!.description}
        image={picture(weave!.wide)}
      />
      <FeatureBlock
        headingLevel="h3"
        title={magnets!.title}
        description={magnets!.description}
        image={picture(magnets!.wide)}
        reverse
      />
    </section>
  ),
};
