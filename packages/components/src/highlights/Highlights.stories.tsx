import type { Meta, StoryObj } from '@storybook/react';
import { FEATURES } from '../story-fixtures';
import { Highlight, Highlights } from './Highlights';

const meta: Meta<typeof Highlights> = {
  title: 'Components/Highlights',
  component: Highlights,
  parameters: {
    docs: {
      description: {
        component:
          'A row of picture cards, each with a short bold phrase and a line of detail.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof Highlights>;

const three = FEATURES.slice(0, 3);
const picture = (photo: { src: string; alt: string }) => (
  <img src={photo.src} alt={photo.alt} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
);
const full = (f: (typeof three)[number]) => (
  <Highlight key={f.title} image={picture(f.tall)} title={`${f.title}.`} description={f.description} />
);

/* ─── Stories ──────────────────────────────────────────────────── */

export const Default: Story = {
  render: () => (
    <Highlights>{three.map(full)}</Highlights>
  ),
};

export const Placeholders: Story = {
  render: () => (
    <Highlights>
      {three.map((f) => <Highlight key={f.title} title={`${f.title}.`} description={f.description} />)}
    </Highlights>
  ),
};

export const ImagesOnly: Story = {
  render: () => (
    <Highlights>
      {three.map((f) => <Highlight key={f.title} image={picture(f.tall)} />)}
    </Highlights>
  ),
};

export const TwoUp: Story = {
  render: () => (
    <Highlights>{three.slice(0, 2).map(full)}</Highlights>
  ),
};
