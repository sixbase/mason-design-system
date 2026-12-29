import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../button';
import { AnnouncementBar } from './AnnouncementBar';

const meta: Meta<typeof AnnouncementBar> = {
  title: 'Components/AnnouncementBar',
  component: AnnouncementBar,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The thin strip across the very top of the store for one short message, like a free-shipping offer.',
      },
    },
  },
  argTypes: {
    dismissible: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof AnnouncementBar>;

export const Default: Story = {
  args: {
    children: 'Free shipping on orders over $50.',
  },
};

export const WithLink: Story = {
  args: {
    href: '/collections/sale',
    children: 'Overstock sale: up to 75% off past models.',
  },
};

export const Dismissible: Story = {
  render: () => {
    function DismissDemo() {
      const [visible, setVisible] = useState(true);

      if (!visible) {
        return (
          <Button variant="secondary" size="sm" onClick={() => setVisible(true)}>
            Show announcement again
          </Button>
        );
      }

      return (
        <AnnouncementBar dismissible onDismiss={() => setVisible(false)}>
          Return or exchange within 30 days of delivery.
        </AnnouncementBar>
      );
    }
    return <DismissDemo />;
  },
};

export const DismissibleWithLink: Story = {
  render: () => {
    function DismissLinkDemo() {
      const [visible, setVisible] = useState(true);

      if (!visible) {
        return (
          <Button variant="secondary" size="sm" onClick={() => setVisible(true)}>
            Show announcement again
          </Button>
        );
      }

      return (
        <AnnouncementBar
          href="/collections/new-arrivals"
          dismissible
          onDismiss={() => setVisible(false)}
        >
          New arrivals just dropped — explore the collection.
        </AnnouncementBar>
      );
    }
    return <DismissLinkDemo />;
  },
};

export const LongMessage: Story = {
  args: {
    children:
      'Due to increased demand, delivery times may be extended by 2–3 business days. We appreciate your patience.',
    dismissible: true,
  },
};
