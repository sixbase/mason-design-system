import type { Meta, StoryObj } from '@storybook/react';
import { Grid } from '../grid/Grid';
import { LONG_REVIEWS, REVIEWS } from '../story-fixtures';
import { Quote } from './Quote';

const meta: Meta<typeof Quote> = {
  title: 'Components/Quote',
  component: Quote,
  parameters: {
    docs: {
      description: {
        component: 'Someone else’s words, with their name and, if they left one, their star rating.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof Quote>;

const [first, second, third] = REVIEWS;

export const Default: Story = {
  args: { children: first!.words, author: first!.author, detail: first!.detail, rating: first!.rating },
};

/** They bought it here: a small filled badge. */
export const VerifiedBuyer: Story = {
  name: 'Verified buyer',
  args: { children: second!.words, author: second!.author, verified: true, detail: 'Verified buyer (sample)', rating: second!.rating },
};

/** One strong quote can fill a whole section. */
export const Large: Story = {
  args: { size: 'lg', align: 'center', children: second!.words, author: second!.author, detail: second!.detail, rating: second!.rating },
};

/** More than two sentences read better in the body font. */
export const Long: Story = {
  args: { size: 'sm', children: LONG_REVIEWS[0]!.words, author: LONG_REVIEWS[0]!.author, detail: 'Sample review', rating: LONG_REVIEWS[0]!.rating },
};

/** Side by side, the names stay level. */
export const InARow: Story = {
  name: 'In a row',
  render: () => (
    <Grid colsSm={1} colsMd={3} colsLg={3} gap={12}>
      {REVIEWS.map((review) => (
        <Quote key={review.author} author={review.author} detail={review.detail} rating={review.rating}>{review.words}</Quote>
      ))}
    </Grid>
  ),
};

export const WordsOnly: Story = {
  args: { children: third!.words },
};
