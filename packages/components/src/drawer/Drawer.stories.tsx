import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../accordion';
import { Button } from '../button';
import { Checkbox } from '../checkbox';
import { RadioGroup, RadioGroupItem } from '../radio-group';
import { Text } from '../typography/Typography';
import { Drawer } from './Drawer';

const meta: Meta<typeof Drawer> = {
  title: 'Components/Drawer',
  component: Drawer,
  parameters: {
    layout: 'centered',
    docs: {
      // Every state opens its drawer on load (so it can be seen without a
      // click); in their own frames they don't cover the docs page.
      story: { inline: false, iframeHeight: 560 },
      description: {
        component:
          'A panel that slides in from the side or bottom of the screen — for menus, filters and the cart.',
      },
    },
  },
  argTypes: {
    side: {
      control: 'select',
      options: ['left', 'right', 'bottom'],
      description: 'Which edge the drawer slides from — `bottom` renders a bottom sheet',
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Width preset for left/right drawers (--size-modal-sm/md/lg)',
    },
    width: {
      control: 'text',
      description: 'CSS width value (overrides size; ignored on phones)',
    },
    title: { control: 'text', description: 'Shown at the top and read by screen readers' },
    hideTitle: { control: 'boolean', description: 'Keep the title for screen readers only' },
    footer: { table: { disable: true } },
    description: {
      control: 'text',
      description: 'Accessible description announced on open (visually hidden)',
    },
    open: { table: { disable: true } },
    onOpenChange: { table: { disable: true } },
    children: { table: { disable: true } },
    className: { table: { disable: true } },
  },
};

export default meta;
type Story = StoryObj<typeof Drawer>;

export const Default: Story = {
  render: function DefaultStory() {
    const [open, setOpen] = useState(true);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open drawer</Button>
        <Drawer open={open} onOpenChange={setOpen} title="Shipping and returns">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)' }}>
            {[
              ['Free standard shipping', 'On orders over $50. Arrives in 3 to 5 days.'],
              ['Express', '$12, arrives in 1 to 2 days.'],
              ['Returns', 'Accepted within 30 days of delivery, unused and in the original box.'],
            ].map(([heading, body]) => (
              <div key={heading} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-1)' }}>
                <Text weight="semibold">{heading}</Text>
                <Text muted>{body}</Text>
              </div>
            ))}
          </div>
        </Drawer>
      </>
    );
  },
};

const MODELS = [
  'iPhone 18 Pro Max', 'iPhone 18 Pro', 'iPhone Duo', 'iPhone Air', 'iPhone 17 Pro Max', 'iPhone 17 Pro', 'iPhone 17',
  'iPhone 16 Pro Max', 'iPhone 16 Pro', 'iPhone 16 Plus', 'iPhone 16', 'iPhone 15 Pro Max', 'iPhone 15 Pro', 'iPhone 15 Plus',
  'iPhone 15', 'iPhone 14 Pro Max', 'iPhone 14 Pro', 'iPhone 14 Plus', 'iPhone 14', 'iPhone 13 Pro Max', 'iPhone 13 Pro',
];

/** Buttons at the bottom stay in reach while the list scrolls. */
export const WithFooter: Story = {
  name: 'Long list with buttons that stay put',
  render: function WithFooterStory() {
    const [open, setOpen] = useState(true);
    const [picked, setPicked] = useState<string[]>(['iPhone 18 Pro']);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Filter by model</Button>
        <Drawer
          open={open}
          onOpenChange={setOpen}
          size="sm"
          title="Your iPhone"
          footer={
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-3)' }}>
              <Button variant="secondary" fullWidth onClick={() => setPicked([])}>
                Clear
              </Button>
              <Button fullWidth onClick={() => setOpen(false)}>
                Show {picked.length || 'all'}
              </Button>
            </div>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)' }}>
            {MODELS.map((model) => (
              <Checkbox
                key={model}
                label={model}
                checked={picked.includes(model)}
                onCheckedChange={(on) =>
                  setPicked((all) => (on ? [...all, model] : all.filter((m) => m !== model)))
                }
              />
            ))}
          </div>
        </Drawer>
      </>
    );
  },
};

/** Pull the top of the sheet down to close it. */
export const BottomSheet: Story = {
  render: function BottomSheetStory() {
    const [open, setOpen] = useState(true);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Sort</Button>
        <Drawer
          open={open}
          onOpenChange={setOpen}
          side="bottom"
          title="Sort by"
          footer={
            <Button fullWidth onClick={() => setOpen(false)}>
              Show 24 cases
            </Button>
          }
        >
          <RadioGroup aria-label="Sort by" defaultValue="featured">
            <RadioGroupItem value="featured" label="Featured" />
            <RadioGroupItem value="newest" label="Newest" />
            <RadioGroupItem value="price-asc" label="Price: low to high" />
            <RadioGroupItem value="price-desc" label="Price: high to low" />
          </RadioGroup>
        </Drawer>
      </>
    );
  },
};

export const LeftSide: Story = {
  render: function LeftSideStory() {
    const [open, setOpen] = useState(true);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open left drawer</Button>
        <Drawer open={open} onOpenChange={setOpen} side="start" size="sm" title="Care guide">
          <Accordion type="single" collapsible defaultValue="aramid">
            {[
              ['aramid', 'Aramid fiber', 'Wipe with a dry cloth. The weave is sealed, so dust sits on top.'],
              ['leather', 'Leather', 'Wipe with a damp cloth. It darkens and softens with use.'],
              ['clear', 'Clear', 'Wash with mild soap and water, then let it dry flat.'],
            ].map(([value, heading, body]) => (
              <AccordionItem key={value} value={value!}>
                <AccordionTrigger>{heading}</AccordionTrigger>
                <AccordionContent>{body}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Drawer>
      </>
    );
  },
};

/** `size` is `sm`, `md` (the default) or `lg`; `width` sets any other. A phone always gets the full width. */
export const Sizes: Story = {
  render: function SizesStory() {
    const WIDTHS = {
      small: { size: 'sm' },
      medium: { size: 'md' },
      large: { size: 'lg' },
      custom: { width: 'calc(var(--spacing-phi-89) * 2)' },
    } as const;
    type Width = keyof typeof WIDTHS;
    const [shown, setShown] = useState<Width | null>('small');
    return (
      <>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-3)' }}>
          {(Object.keys(WIDTHS) as Width[]).map((name) => (
            <Button key={name} variant="secondary" onClick={() => setShown(name)}>
              Open {name}
            </Button>
          ))}
        </div>
        {(Object.keys(WIDTHS) as Width[]).map((name) => (
          <Drawer
            key={name}
            open={shown === name}
            onOpenChange={(open) => setShown(open ? name : null)}
            {...WIDTHS[name]}
            title={`${name[0]!.toUpperCase()}${name.slice(1)} drawer`}
          >
            <Text>Small, medium and large are the same three widths as the modal.</Text>
          </Drawer>
        ))}
      </>
    );
  },
};
