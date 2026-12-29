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

export const Default: Story = {
  args: {
    logoSrc,
    logoAlt: 'Mason Supply Co. home',
    navItems,
  },
};

export const WithCartItems: Story = {
  args: {
    logoSrc,
    logoAlt: 'Mason Supply Co. home',
    navItems,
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
    navItems: navItems.map((item) => ({ ...item, current: item.label === 'Hardware' })),
    cartCount: 1,
  },
};

/* A long menu: from 768px the links wrap on the centre track rather than
   pushing the logo or the actions; below 768px they move into the drawer. */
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

export const MobileMenu: Story = {
  args: {
    logoSrc,
    logoAlt: 'Mason Supply Co. home',
    navItems,
    cartCount: 3,
  },
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
  },
};
