import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { AnnouncementBar } from '../announcement-bar';
import { Button } from '../button';
import { Text } from '../typography';
import { Countdown } from './Countdown';

const MINUTE = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

const meta: Meta<typeof Countdown> = {
  title: 'Components/Countdown',
  component: Countdown,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'A live timer counting down to a moment — the end of a sale or a product launch.',
      },
    },
  },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md'] },
    hideZeroUnits: { control: 'boolean' },
    target: { control: false },
    onComplete: { control: false },
  },
};
export default meta;

type Story = StoryObj<typeof Countdown>;

export const Default: Story = {
  args: {
    label: 'Sale ends in',
    target: new Date(Date.now() + 2 * DAY + 3 * HOUR + 24 * MINUTE),
  },
};

/** The small size is one line, and takes the size and color of the text around it. */
export const Small: Story = {
  name: 'Small, in a line of text',
  parameters: { layout: 'padded' },
  render: () => {
    const target = new Date(Date.now() + 2 * DAY + 3 * HOUR + 24 * MINUTE);
    return (
      <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
        <AnnouncementBar>
          <Countdown size="sm" label="Overstock sale ends in" target={target} />
        </AnnouncementBar>
        <Text>
          Order within <Countdown size="sm" target={new Date(Date.now() + 3 * HOUR + 12 * MINUTE)} /> to
          have it shipped today.
        </Text>
      </div>
    );
  },
};

/** Units that have run out drop away. */
export const HideZeroUnits: Story = {
  name: 'Under an hour',
  args: {
    label: 'Sale ends in',
    target: new Date(Date.now() + 45 * MINUTE),
    hideZeroUnits: true,
  },
};

export const WhenItEnds: Story = {
  render: () => {
    function EndDemo() {
      const [target, setTarget] = useState(() => new Date(Date.now() + 5_000));
      return (
        <div style={{ display: 'grid', justifyItems: 'center', gap: 'var(--spacing-5)' }}>
          <Countdown label="Sale ends in" target={target} completeText="The sale has ended" hideZeroUnits />
          <Button variant="secondary" size="sm" onClick={() => setTarget(new Date(Date.now() + 5_000))}>
            Run it again
          </Button>
        </div>
      );
    }
    return <EndDemo />;
  },
};

export const CustomLabels: Story = {
  args: {
    label: 'Noch',
    target: new Date(Date.now() + 1 * DAY + 6 * HOUR + 12 * MINUTE),
    labels: { days: 'Tag', hours: 'Std', minutes: 'Min', seconds: 'Sek' },
  },
};
