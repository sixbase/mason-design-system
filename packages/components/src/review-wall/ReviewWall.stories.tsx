import type { Meta, StoryObj } from '@storybook/react';
import { SectionHeading } from '../section-heading/SectionHeading';
import { LONG_REVIEWS, SAMPLE_NOTE, WALL_REVIEWS } from '../story-fixtures';
import { ReviewWall } from './ReviewWall';

const meta: Meta<typeof ReviewWall> = {
  title: 'Components/ReviewWall',
  component: ReviewWall,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'A handful of favorite reviews side by side, each card as tall as its words.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof ReviewWall>;

/** A phone shows the first four, then a button for the rest. */
export const Default: Story = {
  render: () => (
    <section>
      <SectionHeading title="What people say" description={SAMPLE_NOTE} />
      <ReviewWall reviews={WALL_REVIEWS} />
    </section>
  ),
};

/** With a long one among them, the whole wall switches to the body font. */
export const LongReviews: Story = {
  name: 'Long reviews',
  render: () => (
    <section>
      <SectionHeading title="What people say" description={SAMPLE_NOTE} />
      <ReviewWall reviews={LONG_REVIEWS} />
    </section>
  ),
};

export const Three: Story = {
  render: () => (
    <section>
      <SectionHeading title="What people say" description={SAMPLE_NOTE} />
      <ReviewWall reviews={WALL_REVIEWS.slice(0, 3)} />
    </section>
  ),
};
