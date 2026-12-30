import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../button';
import { Icon } from '../icon';
import { Alert } from './Alert';

const meta: Meta<typeof Alert> = {
  title: 'Components/Alert',
  component: Alert,
  parameters: {
    docs: {
      description: {
        component:
          'A message box on the page — information, success, a warning or a problem — with an optional title and close button.',
      },
    },
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['info', 'success', 'warning', 'destructive'],
    },
    dismissible: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof Alert>;

export const Default: Story = {
  args: {
    variant: 'info',
    title: 'Cases for iPhone 18 are here',
    children: 'Every material, for all four sizes.',
  },
};

export const AllVariants: Story = {
  name: 'Four kinds of message',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
      <Alert variant="info" title="Free shipping">
        Orders over $50 qualify for free standard shipping.
      </Alert>
      <Alert variant="success" title="Back in stock">
        The Aramid Fiber iPhone 18 Pro Case is available again.
      </Alert>
      <Alert variant="warning" title="Low stock">
        Only 2 left in Matte Black. Order soon to secure yours.
      </Alert>
      <Alert variant="destructive" title="Payment failed">
        Your card was declined.
      </Alert>
    </div>
  ),
};

/** Says what to do next: a link to a page, or a button that does it here. */
export const WithAction: Story = {
  name: 'With a way out',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
      <Alert
        variant="destructive"
        title="Payment failed"
        action={{ label: 'Use another card', href: '/checkout' }}
      >
        Your card was declined. You have not been charged.
      </Alert>
      <Alert
        variant="warning"
        title="Only 1 left"
        action={{ label: 'Change to 1', onClick: () => {} }}
      >
        Your bag has 2 of this case.
      </Alert>
    </div>
  ),
};

/** One line, no title. */
export const DescriptionOnly: Story = {
  args: {
    variant: 'info',
    children: 'Return or exchange within 30 days of delivery.',
  },
};

/** `icon` swaps the variant's built-in symbol for one that fits the message. */
export const CustomIcon: Story = {
  name: 'With its own icon',
  args: {
    variant: 'info',
    title: 'Ships in 1–2 days',
    children: 'Orders placed on a weekday leave the next morning.',
    icon: (
      <Icon>
        <rect x="1" y="3" width="15" height="13" />
        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
        <circle cx="5.5" cy="18.5" r="2.5" />
        <circle cx="18.5" cy="18.5" r="2.5" />
      </Icon>
    ),
  },
};

export const Dismissible: Story = {
  render: () => {
    function DismissDemo() {
      const [visible, setVisible] = useState(true);

      if (!visible) {
        return (
          <Button variant="secondary" size="sm" onClick={() => setVisible(true)}>
            Show alert again
          </Button>
        );
      }

      return (
        <Alert title="Holiday orders" dismissible onDismiss={() => setVisible(false)}>
          Order by December 18 for delivery before the 25th.
        </Alert>
      );
    }
    return <DismissDemo />;
  },
};

export const LongContent: Story = {
  args: {
    variant: 'warning',
    title: 'Deliveries are taking longer than usual this week',
    children:
      'Orders placed since Monday may arrive 2–3 business days late. Nothing you need to do: we’ll email you as soon as yours is on its way, and the tracking page always has the latest.',
    action: { label: 'Track your order', href: '/account/orders' },
    dismissible: true,
    onDismiss: () => {},
  },
};
