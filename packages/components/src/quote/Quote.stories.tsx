import type { Meta, StoryObj } from '@storybook/react';
import { Card, CardBody } from '../card/Card';
import { Grid } from '../grid/Grid';
import { REVIEWS } from '../story-fixtures';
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

/** One strong quote can fill a whole section. */
export const Large: Story = {
  args: { size: 'lg', align: 'center', children: second!.words, author: second!.author, detail: second!.detail },
};

export const InCards: Story = {
  name: 'A row of reviews',
  render: () => (
    <Grid colsSm={1} colsMd={3} colsLg={3} gap={6}>
      {REVIEWS.map((review) => (
        <Card key={review.author} variant="outlined">
          <CardBody>
            <Quote author={review.author} detail={review.detail} rating={review.rating}>{review.words}</Quote>
          </CardBody>
        </Card>
      ))}
    </Grid>
  ),
};

export const WordsOnly: Story = {
  args: { children: third!.words },
};
