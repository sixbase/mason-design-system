import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Button } from '../button';
import { Divider } from '../divider';
import { Input } from '../input';
import { Popover, PopoverArrow, PopoverContent, PopoverTrigger } from '../popover';
import { Text } from '../typography/Typography';
import {
  Modal,
  ModalBody,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  ModalTrigger,
} from './Modal';

const meta: Meta<typeof Modal> = {
  title: 'Components/Modal',
  component: Modal,
  parameters: {
    docs: {
      // Every state opens on load (so it can be seen without a click); in
      // their own frames they don't cover the docs page or each other.
      story: { inline: false, iframeHeight: 560 },
      description: {
        component:
          'A window that opens over the page and must be closed before you carry on — confirmations, forms, policies.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof Modal>;

export const Default: Story = {
  render: () => (
    <Modal defaultOpen>
      <ModalTrigger asChild>
        <Button>Edit profile</Button>
      </ModalTrigger>
      <ModalContent>
        <ModalHeader>
          <ModalTitle>Edit profile</ModalTitle>
          <ModalDescription>
            Make changes to your profile. Click save when you're done.
          </ModalDescription>
        </ModalHeader>
        <ModalBody>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
            <Input label="Name" defaultValue="Maya Chen" />
            <Input label="Email" type="email" defaultValue="maya@example.com" />
          </div>
        </ModalBody>
        <ModalFooter>
          <ModalClose asChild>
            <Button variant="secondary">Cancel</Button>
          </ModalClose>
          <Button>Save changes</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  ),
};

export const Small: Story = {
  render: () => (
    <Modal defaultOpen>
      <ModalTrigger asChild>
        <Button variant="destructive">Delete address</Button>
      </ModalTrigger>
      <ModalContent size="sm">
        <ModalHeader>
          <ModalTitle>Delete this address?</ModalTitle>
          <ModalDescription>
            12 Alder Street, Portland will be removed from your saved addresses.
          </ModalDescription>
        </ModalHeader>
        <ModalFooter>
          <ModalClose asChild>
            <Button variant="secondary">Cancel</Button>
          </ModalClose>
          <Button variant="destructive">Delete</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  ),
};

export const Large: Story = {
  render: () => (
    <Modal defaultOpen>
      <ModalTrigger asChild>
        <Button>View Details</Button>
      </ModalTrigger>
      <ModalContent size="lg">
        <ModalHeader>
          <ModalTitle>Order #12345</ModalTitle>
          <ModalDescription>
            Order placed on March 10, 2026 — 3 items
          </ModalDescription>
        </ModalHeader>
        <ModalBody>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)' }}>
            <Text>Aramid Fiber iPhone 18 Pro Case × 1 — $69.99</Text>
            <Text>Super Thin iPhone 14 Pro Case × 2 — $40.00</Text>
            <Text>Pebble Leather iPhone 15 Pro Max Case × 1 — $85.00</Text>
            <Divider />
            <Text weight="semibold">Total: $144.00</Text>
          </div>
        </ModalBody>
        <ModalFooter>
          <ModalClose asChild>
            <Button variant="secondary">Close</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  ),
};

export const FullScreenOnMobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => (
    <Modal defaultOpen>
      <ModalTrigger asChild>
        <Button>Open full-screen modal</Button>
      </ModalTrigger>
      <ModalContent fullScreenOnMobile>
        <ModalHeader>
          <ModalTitle>Report a problem</ModalTitle>
          <ModalDescription>
            Tell us what happened and we’ll make it right. On a phone this
            fills the whole screen.
          </ModalDescription>
        </ModalHeader>
        <ModalBody>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
            <Input label="Order number" defaultValue="#1042" />
            <Input label="Email" type="email" defaultValue="maya@example.com" />
          </div>
        </ModalBody>
        <ModalFooter>
          <ModalClose asChild>
            <Button variant="secondary">Close</Button>
          </ModalClose>
          <Button>Send</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  ),
};

/** Opened and closed by the page (`open` + `onOpenChange`) instead of its own trigger. */
export const Controlled: Story = {
  name: 'Opened by the page',
  render: function ControlledStory() {
    const [open, setOpen] = useState(true);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open newsletter sign-up</Button>
        <Modal open={open} onOpenChange={setOpen}>
          <ModalContent>
            <ModalHeader>
              <ModalTitle>Get 10% off your first order</ModalTitle>
              <ModalDescription>
                New arrivals and restocks, once a month. No spam.
              </ModalDescription>
            </ModalHeader>
            <ModalBody>
              <Input label="Email" type="email" placeholder="you@example.com" />
            </ModalBody>
            <ModalFooter>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                No thanks
              </Button>
              <Button onClick={() => setOpen(false)}>Subscribe</Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      </>
    );
  },
};

export const LongContent: Story = {
  name: 'Long content (body scrolls)',
  render: () => (
    <Modal defaultOpen>
      <ModalTrigger asChild>
        <Button>Read the returns policy</Button>
      </ModalTrigger>
      <ModalContent>
        <ModalHeader>
          <ModalTitle>Returns policy</ModalTitle>
          <ModalDescription>Header and footer stay put; only the body scrolls.</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)' }}>
            {Array.from({ length: 12 }, (_, i) => (
              <Text key={i}>
                {i + 1}. Items can be returned within 30 days of delivery, unused and in their
                original packaging. Refunds go back to the original payment method.
              </Text>
            ))}
          </div>
        </ModalBody>
        <ModalFooter>
          <ModalClose asChild>
            <Button>Got it</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  ),
};

export const WithPopover: Story = {
  name: 'Popover inside a modal (stacking)',
  render: () => (
    <Modal defaultOpen>
      <ModalTrigger asChild>
        <Button>Open modal</Button>
      </ModalTrigger>
      <ModalContent size="sm">
        <ModalHeader>
          <ModalTitle>Choose your model</ModalTitle>
          <ModalDescription>Not sure? The tip opens above the window, not behind it.</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <Popover defaultOpen>
            <PopoverTrigger asChild>
              <Button variant="secondary">Which iPhone do I have?</Button>
            </PopoverTrigger>
            <PopoverContent>
              <PopoverArrow />
              Open Settings, then General, then About.
            </PopoverContent>
          </Popover>
        </ModalBody>
      </ModalContent>
    </Modal>
  ),
};
