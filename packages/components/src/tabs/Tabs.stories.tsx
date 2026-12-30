import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { StarRating } from '../star-rating/StarRating';
import { Text } from '../typography/Typography';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './Tabs';

const meta: Meta<typeof Tabs> = {
  title: 'Components/Tabs',
  component: Tabs,
  parameters: {
    docs: {
      description: {
        component:
          'Buttons that switch between panels of related content — Description, Reviews, Specifications.',
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: '100%', maxWidth: 'var(--size-content-sm)' }}><Story /></div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof Tabs>;

const Description = () => (
  <Text>
    For people who want their iPhone protected, not padded. Woven from aerospace-grade aramid fiber,
    and thin enough that the phone still feels like the phone.
  </Text>
);

const Reviews = () => (
  <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
    <StarRating rating={4.8} reviewCount={127} />
    <Text>Most people mention the grip first, then how quickly they forgot it was there.</Text>
  </div>
);

const Specs = () => <Text>1500D aramid fiber, 0.90 mm thick, 22 g, with MagSafe magnets built in.</Text>;

export const Default: Story = {
  name: 'Three tabs',
  render: () => (
    <Tabs defaultValue="description">
      <TabsList>
        <TabsTrigger value="description">Description</TabsTrigger>
        <TabsTrigger value="reviews">Reviews</TabsTrigger>
        <TabsTrigger value="specs">Specifications</TabsTrigger>
      </TabsList>
      <TabsContent value="description"><Description /></TabsContent>
      <TabsContent value="reviews"><Reviews /></TabsContent>
      <TabsContent value="specs"><Specs /></TabsContent>
    </Tabs>
  ),
};

export const WithBadges: Story = {
  name: 'With counts',
  render: () => (
    <Tabs defaultValue="reviews">
      <TabsList>
        <TabsTrigger value="description">Description</TabsTrigger>
        <TabsTrigger value="reviews" badge={127}>Reviews</TabsTrigger>
        <TabsTrigger value="questions" badge={4}>Questions</TabsTrigger>
      </TabsList>
      <TabsContent value="description"><Description /></TabsContent>
      <TabsContent value="reviews"><Reviews /></TabsContent>
      <TabsContent value="questions"><Text>Four answered questions about fit, MagSafe and shipping.</Text></TabsContent>
    </Tabs>
  ),
};

/** The row slides sideways, and the chosen tab always comes into view. */
export const ManyTabs: Story = {
  name: 'More tabs than fit',
  render: () => (
    <div style={{ maxWidth: 'var(--size-modal-sm)' }}>
      <Tabs defaultValue="tab-1">
        <TabsList>
          <TabsTrigger value="tab-1">Description</TabsTrigger>
          <TabsTrigger value="tab-2">Reviews</TabsTrigger>
          <TabsTrigger value="tab-3">Specifications</TabsTrigger>
          <TabsTrigger value="tab-4">Shipping</TabsTrigger>
          <TabsTrigger value="tab-5">Returns</TabsTrigger>
          <TabsTrigger value="tab-6">Warranty</TabsTrigger>
        </TabsList>
        <TabsContent value="tab-1"><Description /></TabsContent>
        <TabsContent value="tab-2"><Reviews /></TabsContent>
        <TabsContent value="tab-3"><Specs /></TabsContent>
        <TabsContent value="tab-4"><Text>Free standard shipping on orders over $50.</Text></TabsContent>
        <TabsContent value="tab-5"><Text>Free returns within 30 days of delivery.</Text></TabsContent>
        <TabsContent value="tab-6"><Text>Covered for a year of normal use.</Text></TabsContent>
      </Tabs>
    </div>
  ),
};

/** The page picks the tab, so a “Read reviews” link can jump straight to Reviews. */
export const Controlled: Story = {
  name: 'Opened from elsewhere',
  render: function ControlledStory() {
    const [value, setValue] = useState('reviews');
    return (
      <Tabs value={value} onValueChange={setValue}>
        <TabsList>
          <TabsTrigger value="description">Description</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
          <TabsTrigger value="specs">Specifications</TabsTrigger>
        </TabsList>
        <TabsContent value="description"><Description /></TabsContent>
        <TabsContent value="reviews"><Reviews /></TabsContent>
        <TabsContent value="specs"><Specs /></TabsContent>
      </Tabs>
    );
  },
};

export const WithDisabledTab: Story = {
  name: 'One switched off',
  render: () => (
    <Tabs defaultValue="description">
      <TabsList>
        <TabsTrigger value="description">Description</TabsTrigger>
        <TabsTrigger value="reviews" disabled>Reviews (coming soon)</TabsTrigger>
        <TabsTrigger value="specs">Specifications</TabsTrigger>
      </TabsList>
      <TabsContent value="description"><Description /></TabsContent>
      <TabsContent value="reviews"><Text>Reviews open once the first orders arrive.</Text></TabsContent>
      <TabsContent value="specs"><Specs /></TabsContent>
    </Tabs>
  ),
};
