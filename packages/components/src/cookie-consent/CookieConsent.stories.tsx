import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Button } from '../button/Button';
import { WIDE } from '../story-fixtures';
import { Heading, Text } from '../typography';
import { CookieConsent } from './CookieConsent';
import type { CookieCategory } from './CookieConsent';

const categories: CookieCategory[] = [
  {
    id: 'essential',
    label: 'Strictly Necessary Cookies',
    description: 'These keep the site running — things like staying logged in, keeping your cart, and processing secure payments. They can\'t be turned off.',
    required: true,
    defaultChecked: true,
    learnMoreHref: '#',
  },
  {
    id: 'functional',
    label: 'Functional Cookies',
    description: 'These remember your preferences — like your language, region, or how you\'ve customized the site. Some are set by us, others by third-party services we use to enhance your experience. If you turn these off, some of those features may not work as expected.',
    learnMoreHref: '#',
  },
  {
    id: 'performance',
    label: 'Performance Cookies',
    description: 'These help us understand how the site is performing and how people are using it — things like which pages get the most visits, where traffic is coming from, and where things could be smoother. This data helps us improve the experience. None of it is tied to you personally.',
    learnMoreHref: '#',
  },
  {
    id: 'targeting',
    label: 'Targeting Cookies',
    description: 'These may be placed by our advertising partners to build a profile of your interests based on your browsing activity. They\'re used to show you more relevant ads on other sites. They don\'t store personal information directly, but work by identifying your browser and device. If you turn these off, you\'ll see less targeted advertising.',
    learnMoreHref: '#',
  },
];

const meta: Meta<typeof CookieConsent> = {
  title: 'Components/CookieConsent',
  component: CookieConsent,
  decorators: [
    // A page for the banner to sit on; each state gets a screen of its own
    (Story) => (
      <div style={{ transform: 'translateZ(0)', position: 'relative', minHeight: '100dvh', overflow: 'hidden' }}>
        <img src={WIDE.pair.src} alt="" style={{ display: 'block', width: '100%' }} />
        <Heading as="h2" size="2xl" style={{ padding: 'var(--spacing-6) var(--spacing-4)', textAlign: 'center' }}>Protection so thin it disappears</Heading>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      story: { inline: false, iframeHeight: 600 },
      description: {
        component:
          'The cookie banner pinned to the bottom of the screen, with Accept, Reject and a preferences panel.',
      },
    },
    layout: 'fullscreen',
  },
};

export default meta;
type Story = StoryObj<typeof CookieConsent>;

export const Default: Story = {
  args: {
    onAccept: (ids: string[]) => console.log('Accepted:', ids),
    onReject: () => console.log('Rejected'),
  },
};

/** Adds the Preferences button; it opens a panel with one switch per cookie type. */
export const WithCategories: Story = {
  name: 'With cookie types to choose from',
  args: {
    categories,
    onAccept: (ids: string[]) => console.log('Accepted:', ids),
    onReject: () => console.log('Rejected'),
  },
};

export const CustomLabels: Story = {
  args: {
    categories,
    heading: 'Cookie Settings',
    description: 'This website uses cookies to ensure you get the best experience.',
    acceptLabel: 'Allow All Cookies',
    rejectLabel: 'Deny All',
    preferencesLabel: 'Manage Cookies',
    saveLabel: 'Confirm My Choices',
    closeLabel: 'Dismiss',
    onAccept: (ids: string[]) => console.log('Accepted:', ids),
    onReject: () => console.log('Rejected'),
  },
};

/** Shown and hidden by the page (`open` + `onOpenChange`) — e.g. a “Cookie settings” link in the footer. */
export const Controlled: Story = {
  name: 'Opened by the page',
  render: function ControlledStory() {
    const [open, setOpen] = useState(true);

    return (
      <>
        <div style={{ padding: 'var(--spacing-6)' }}>
          <Button onClick={() => setOpen(true)}>Cookie settings</Button>
          <Text size="sm" muted style={{ marginTop: 'var(--spacing-3)' }}>
            Banner is {open ? 'visible' : 'hidden'}
          </Text>
        </div>
        <CookieConsent
          open={open}
          onOpenChange={setOpen}
          categories={categories}
          onAccept={(ids) => {
            console.log('Accepted:', ids);
            setOpen(false);
          }}
          onReject={() => {
            console.log('Rejected');
            setOpen(false);
          }}
        />
      </>
    );
  },
};
