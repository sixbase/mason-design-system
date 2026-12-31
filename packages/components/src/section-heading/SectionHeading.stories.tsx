import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../button/Button';
import { SectionHeading } from './SectionHeading';

const meta: Meta<typeof SectionHeading> = {
  title: 'Layout/SectionHeading',
  component: SectionHeading,
  parameters: {
    docs: {
      description: {
        component: 'The title at the top of a section, with an optional line of text and a link. It also sets the space before what comes next.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof SectionHeading>;

const viewAll = <Button asChild variant="secondary" size="sm"><a href="/collections/all">View all</a></Button>;

export const Default: Story = {
  args: { title: 'New for iPhone 18', description: 'Woven, leather and super thin, for all four sizes.', action: viewAll },
};

/** For a section people should notice, such as a campaign. */
export const Centered: Story = {
  args: { align: 'center', title: 'Why Mason', description: 'Strength you can actually feel.' },
};

export const CenteredWithALink: Story = {
  name: 'Centered, with a link',
  args: { align: 'center', title: 'Made to disappear', description: 'Every case starts as thread and ends up thinner than a dime.', action: viewAll },
};

export const TitleOnly: Story = {
  args: { title: 'You may also like', action: viewAll },
};

/** The largest size is for the title of a page. */
export const Sizes: Story = {
  render: () => (
    <>
      <SectionHeading headingLevel="h2" size="3xl" title="Page title" />
      <SectionHeading headingLevel="h3" size="2xl" title="Section title" />
      <SectionHeading headingLevel="h3" size="xl" title="Panel title" />
    </>
  ),
};
