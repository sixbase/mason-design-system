import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from './Accordion';

const meta: Meta<typeof Accordion> = {
  title: 'Components/Accordion',
  component: Accordion,
  parameters: {
    docs: {
      description: {
        component: 'Questions and details that open one at a time — shipping, returns, care. Only the headings show until you open one.',
      },
    },
  },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    bordered: { control: 'boolean' },
    flush: { table: { disable: true } },
  },
  decorators: [
    (Story) => (
      <div style={{ width: '100%', maxWidth: 'var(--size-content-sm)' }}><Story /></div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof Accordion>;

export const Default: Story = {
  name: 'One open at a time',
  args: {
    type: 'single',
    collapsible: true,
    defaultValue: 'shipping',
  },
  render: (args) => (
    <Accordion {...args}>
      <AccordionItem value="shipping">
        <AccordionTrigger>How long does shipping take?</AccordionTrigger>
        <AccordionContent>
          Standard shipping takes 3 to 5 business days and is free over $50. Express gets it to you
          in 1 to 2, for $9.99.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="returns">
        <AccordionTrigger>Can I send it back?</AccordionTrigger>
        <AccordionContent>
          Yes, within 30 days of delivery. It needs to be unused and in its original packaging.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="magsafe">
        <AccordionTrigger>Does it work with MagSafe?</AccordionTrigger>
        <AccordionContent>
          Yes. The magnets are built in, so chargers, wallets and mounts snap on and hold.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};

/** `bordered` puts the accordion in its own rounded panel (e.g. inside a card or sidebar). */
export const Bordered: Story = {
  name: 'In a panel',
  args: {
    type: 'single',
    collapsible: true,
    bordered: true,
    defaultValue: 'materials',
  },
  render: (args) => (
    <Accordion {...args}>
      <AccordionItem value="materials">
        <AccordionTrigger>Materials</AccordionTrigger>
        <AccordionContent>Aerospace-grade 1500D aramid fiber, woven rather than printed.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="fit">
        <AccordionTrigger>Fit</AccordionTrigger>
        <AccordionContent>Made for one phone each, 0.90 mm thin, with a raised lip around the camera.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="care">
        <AccordionTrigger>Care</AccordionTrigger>
        <AccordionContent>Wipe with a damp cloth. Take the phone out first.</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};

export const Multiple: Story = {
  name: 'Several open at once',
  args: {
    type: 'multiple',
    defaultValue: ['materials', 'care'],
  },
  render: (args) => (
    <Accordion {...args}>
      <AccordionItem value="materials">
        <AccordionTrigger>Materials</AccordionTrigger>
        <AccordionContent>Aerospace-grade 1500D aramid fiber, with magnets built in.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="care">
        <AccordionTrigger>Care</AccordionTrigger>
        <AccordionContent>Wipe with a damp cloth. Take the phone out first.</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};

export const WithCheckbox: Story = {
  name: 'With checkboxes',
  render: function WithCheckboxStory() {
    const [checked, setChecked] = useState<Record<string, boolean>>({
      essential: true,
      functional: false,
      performance: false,
      targeting: false,
    });

    return (
      <Accordion type="multiple" size="sm">
        <AccordionItem value="essential">
          <AccordionTrigger
            checked={checked.essential}
            checkboxDisabled
            checkboxLabel="Strictly Necessary Cookies"
          >
            Strictly Necessary Cookies
          </AccordionTrigger>
          <AccordionContent>
            These cookies are essential for the website to function and cannot be switched off.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="functional">
          <AccordionTrigger
            checked={checked.functional}
            onCheckedChange={(c) => setChecked((s) => ({ ...s, functional: c === true }))}
            checkboxLabel="Functional Cookies"
          >
            Functional Cookies
          </AccordionTrigger>
          <AccordionContent>
            These cookies enable enhanced functionality and personalization.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="performance">
          <AccordionTrigger
            checked={checked.performance}
            onCheckedChange={(c) => setChecked((s) => ({ ...s, performance: c === true }))}
            checkboxLabel="Performance Cookies"
          >
            Performance Cookies
          </AccordionTrigger>
          <AccordionContent>
            These cookies help us understand how visitors interact with the website.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="targeting">
          <AccordionTrigger
            checked={checked.targeting}
            onCheckedChange={(c) => setChecked((s) => ({ ...s, targeting: c === true }))}
            checkboxLabel="Targeting Cookies"
          >
            Targeting Cookies
          </AccordionTrigger>
          <AccordionContent>
            These cookies are used to deliver personalized advertisements.
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    );
  },
};

export const Sizes: Story = {
  name: 'Three sizes',
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-10)' }}>
      {([
        ['sm', 'Small'],
        ['md', 'Medium'],
        ['lg', 'Large'],
      ] as const).map(([size, name]) => (
        <Accordion key={size} type="single" collapsible size={size} defaultValue="open">
          <AccordionItem value="open">
            <AccordionTrigger>{name}: what’s in the box?</AccordionTrigger>
            <AccordionContent>The case, and a cloth to keep it clean.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="closed">
            <AccordionTrigger>{name}: is it recyclable?</AccordionTrigger>
            <AccordionContent>The packaging is. Send us the case and we’ll handle it.</AccordionContent>
          </AccordionItem>
        </Accordion>
      ))}
    </div>
  ),
};

export const DisabledItem: Story = {
  name: 'One switched off',
  args: {
    type: 'single',
    collapsible: true,
  },
  render: (args) => (
    <Accordion {...args}>
      <AccordionItem value="shipping">
        <AccordionTrigger>Shipping</AccordionTrigger>
        <AccordionContent>Free standard shipping on orders over $50.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="preorders" disabled>
        <AccordionTrigger>Pre-orders (coming soon)</AccordionTrigger>
        <AccordionContent>Pre-order details will be published closer to launch.</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};
