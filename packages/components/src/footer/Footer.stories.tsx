import type { Meta, StoryObj } from '@storybook/react';
import logoSrc from '../story-logo.svg?url';
import { Footer } from './Footer';

const meta: Meta<typeof Footer> = {
  title: 'Components/Footer',
  component: Footer,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The bottom of every page: logo, link columns, copyright and legal links.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof Footer>;

const columns = [
  {
    heading: 'Shop',
    links: [
      { label: 'Aramid Fiber', href: '/collections/aramid' },
      { label: 'Leather', href: '/collections/leather' },
      { label: 'Super Thin', href: '/collections/super-thin' },
      { label: 'Gift Cards', href: '/products/gift-card' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'Our Story', href: '/pages/about' },
      { label: 'Journal', href: '/blogs/journal' },
      { label: 'Contact', href: '/pages/contact' },
    ],
  },
  {
    heading: 'Support',
    links: [
      { label: 'Shipping & Returns', href: '/pages/shipping' },
      { label: 'Care Guides', href: '/pages/care' },
      { label: 'FAQ', href: '/pages/faq' },
    ],
  },
];

export const Default: Story = {
  args: {
    logoSrc,
    logoAlt: 'Mason Supply Co. home',
    tagline: 'Thin, strong iPhone cases in aramid fiber and leather.',
    columns,
    copyright: '© 2026 Mason Supply Co. All rights reserved.',
    legalLinks: [
      { label: 'Privacy Policy', href: '/policies/privacy' },
      { label: 'Terms of Service', href: '/policies/terms' },
    ],
  },
};

export const WithoutTagline: Story = {
  args: {
    logoSrc,
    logoAlt: 'Mason Supply Co. home',
    columns,
    copyright: '© 2026 Mason Supply Co. All rights reserved.',
  },
};

/* Five link columns: at desktop the brand takes its own row and the
   columns sit two grid columns wide beneath it; at tablet, four across. */
export const ManyColumns: Story = {
  args: {
    logoSrc,
    logoAlt: 'Mason Supply Co. home',
    tagline: 'Thin, strong iPhone cases in aramid fiber and leather.',
    columns: [
      ...columns,
      {
        heading: 'Visit',
        links: [
          { label: 'Find a Store', href: '/pages/stores' },
          { label: 'Events', href: '/pages/events' },
        ],
      },
      {
        heading: 'Trade',
        links: [
          { label: 'Wholesale', href: '/pages/wholesale' },
          { label: 'Press', href: '/pages/press' },
        ],
      },
    ],
    copyright: '© 2026 Mason Supply Co. All rights reserved.',
    legalLinks: [
      { label: 'Privacy Policy', href: '/policies/privacy' },
      { label: 'Terms of Service', href: '/policies/terms' },
      { label: 'Refund Policy', href: '/policies/refund' },
      { label: 'Shipping Policy', href: '/policies/shipping' },
    ],
  },
};

export const Minimal: Story = {
  args: {
    logoSrc,
    logoAlt: 'Mason Supply Co. home',
    copyright: '© 2026 Mason Supply Co. All rights reserved.',
  },
};
