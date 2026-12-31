import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../button/Button';
import { PRODUCT_REVIEWS, SAMPLE_NOTE } from '../story-fixtures';
import { Review, Reviews } from './Reviews';

const meta: Meta<typeof Reviews> = {
  title: 'Components/Reviews',
  component: Reviews,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'What customers say about a product: the average, how it splits, and every review underneath.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof Reviews>;

const write = <Button variant="secondary" size="sm">Write a review</Button>;
const byId = (id: string) => {
  const { id: _, ...review } = PRODUCT_REVIEWS.find((r) => r.id === id)!;
  return { ...review, variant: 'Sample review' };
};

/** Press a row of stars to see only those. Press it again for all of them. */
export const Default: Story = {
  args: { description: SAMPLE_NOTE, reviews: PRODUCT_REVIEWS, action: write, batch: 4, onHelpful: () => {} },
};

export const WithPhotos: Story = {
  name: 'One review, with photos',
  render: () => <Review {...byId('r1')} onHelpful={() => {}} />,
};

export const LongReview: Story = {
  name: 'A long one folds',
  render: () => <Review {...byId('r4')} />,
};

export const WithReply: Story = {
  name: 'The shop answers',
  render: () => <Review {...byId('r3')} />,
};

export const StarsOnly: Story = {
  name: 'Stars and a name, no words',
  render: () => <Review {...byId('r6')} />,
};

/** The page knows the score but holds none of the reviews. The rows are plain: there is nothing here to filter. */
export const RatingOnly: Story = {
  name: 'Only the rating',
  args: { description: SAMPLE_NOTE, reviews: [], average: 4.5, count: 128, breakdown: [88, 26, 8, 4, 2] },
};

export const Empty: Story = {
  name: 'No reviews yet',
  args: { reviews: [], emptyText: 'No reviews yet. Bought one? Tell us how it’s holding up.', action: write },
};
