import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { WIDE } from '../story-fixtures';
import logoSrc from '../story-logo.svg?url';
import { Header } from './Header';

const meta: Meta<typeof Header> = {
  title: 'Components/Header',
  component: Header,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The top of every page: logo, main links, theme switch and cart. On phones the links move into a menu.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof Header>;

const navItems = [
  { label: 'iPhone 18', href: '/collections/iphone-18' },
  { label: 'Aramid', href: '/collections/aramid' },
  { label: 'Leather', href: '/collections/leather' },
  { label: 'Super Thin', href: '/collections/super-thin' },
];

const menuLinks = [
  { label: 'Account', href: '/account' },
  { label: 'Contact', href: '/pages/contact' },
];

export const Default: Story = {
  args: {
    logoSrc,
    logoAlt: 'Mason Supply Co. home',
    navItems,
  },
};

/** With `searchHref`. On phones search moves into the menu. */
export const WithSearchAndCart: Story = {
  args: {
    logoSrc,
    logoAlt: 'Mason Supply Co. home',
    navItems,
    searchHref: '/search',
    menuLinks,
    cartCount: 3,
  },
};

export const WithoutThemeToggle: Story = {
  args: {
    logoSrc,
    logoAlt: 'Mason Supply Co. home',
    navItems,
    showThemeToggle: false,
  },
};

export const LogoOnly: Story = {
  args: {
    logoSrc,
    logoAlt: 'Mason Supply Co. home',
    showThemeToggle: false,
  },
};

export const CurrentPage: Story = {
  args: {
    logoSrc,
    logoAlt: 'Mason Supply Co. home',
    navItems: navItems.map((item) => ({ ...item, current: item.label === 'Aramid' })),
    cartCount: 1,
  },
};

/** On a computer a long menu takes a second row. Phones and tablets get the menu button. */
export const ManyLinks: Story = {
  args: {
    logoSrc,
    logoAlt: 'Mason Supply Co. home',
    navItems: [
      ...navItems,
      { label: 'Folio Wallets', href: '/collections/folio' },
      { label: 'Overstock', href: '/collections/overstock' },
      { label: 'Journal', href: '/blogs/journal' },
      { label: 'Gift Cards', href: '/products/gift-card' },
      { label: 'Sale', href: '/collections/sale' },
    ],
    cartCount: 12,
  },
};

export const Sticky: Story = {
  args: {
    logoSrc,
    logoAlt: 'Mason Supply Co. home',
    navItems,
    sticky: true,
    cartCount: 2,
  },
  parameters: { docs: { story: { inline: false, iframeHeight: 300 } } },
  render: (args) => (
    <div>
      <Header {...args} />
      <img src={WIDE.pair.src} alt="" style={{ display: 'block', width: '100%' }} />
    </div>
  ),
};

/** The menu fills a phone screen. Search and dark mode wait at the bottom, by the thumb. */
export const MobileMenu: Story = {
  args: {
    logoSrc,
    logoAlt: 'Mason Supply Co. home',
    navItems: navItems.map((item) => ({ ...item, current: item.label === 'Aramid' })),
    searchHref: '/search',
    menuLinks,
    cartCount: 3,
  },
  parameters: {
    solo: true, // opens over everything: not on the workbench's page of all states
    viewport: { defaultViewport: 'mobile1' },
  },
  render: function MobileMenuStory(args) {
    const [open, setOpen] = useState(true);
    return <Header {...args} menuOpen={open} onMenuOpenChange={setOpen} />;
  },
};
