import type { Meta, StoryObj } from '@storybook/react';
import { PHOTOS } from '../story-fixtures';
import { ImageGallery } from './ImageGallery';

const meta: Meta<typeof ImageGallery> = {
  title: 'Components/ImageGallery',
  component: ImageGallery,
  parameters: {
    docs: {
      description: {
        component:
          'The product photo viewer: one large picture with thumbnails to switch between shots.',
      },
    },
  },
  argTypes: {
    loading: { control: 'select', options: ['eager', 'lazy'] },
  },
};
export default meta;

type Story = StoryObj<typeof ImageGallery>;

const placeholderImages = PHOTOS;

export const Default: Story = {
  args: {
    images: placeholderImages,
    aspectRatio: '4/5',
  },
  decorators: [(Story) => <div style={{ maxWidth: 'var(--size-modal-sm)' }}><Story /></div>],
};

export const ThumbsLeft: Story = {
  name: 'Thumbnails on the left (desktop)',
  args: {
    images: placeholderImages,
    aspectRatio: '4/5',
    thumbnailPosition: 'left',
  },
  decorators: [(Story) => <div style={{ maxWidth: 'var(--size-modal-md)' }}><Story /></div>],
};

export const SingleImage: Story = {
  args: {
    images: placeholderImages.slice(0, 1),
    aspectRatio: '4/5',
  },
  decorators: [(Story) => <div style={{ maxWidth: 'var(--size-modal-sm)' }}><Story /></div>],
};

export const SquareRatio: Story = {
  args: {
    images: placeholderImages,
    aspectRatio: '1/1',
  },
  decorators: [(Story) => <div style={{ maxWidth: 'var(--size-modal-sm)' }}><Story /></div>],
};

export const ManyPhotos: Story = {
  name: 'Many photos (thumbnails scroll)',
  args: {
    images: Array.from({ length: 12 }, (_, i) => {
      const image = placeholderImages[i % placeholderImages.length]!;
      return { ...image, alt: `${image.alt} (photo ${i + 1})` };
    }),
    aspectRatio: '1/1',
  },
  decorators: [(Story) => <div style={{ maxWidth: 'var(--size-modal-sm)' }}><Story /></div>],
};
