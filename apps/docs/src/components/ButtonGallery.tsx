import { Button, ChevronRight, Heart, Plus, Search } from '@ds/components';
import { Preview } from './Preview';

export function ButtonVariants() {
  return (
    <Preview>
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="destructive">Destructive</Button>
    </Preview>
  );
}

export function ButtonSizes() {
  return (
    <Preview>
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
    </Preview>
  );
}

export function ButtonWithIcons() {
  return (
    <Preview>
      <Button leadingIcon={<Plus size="sm" />}>New item</Button>
      <Button variant="secondary" trailingIcon={<ChevronRight size="sm" />}>Continue</Button>
      <Button variant="ghost" leadingIcon={<Search size="sm" />}>Search</Button>
      <Button variant="secondary" iconOnly aria-label="Add to wishlist">
        <Heart size="sm" />
      </Button>
    </Preview>
  );
}

export function ButtonStates() {
  return (
    <Preview>
      <Button variant="primary" loading>
        Saving…
      </Button>
      <Button variant="primary" disabled>
        Disabled
      </Button>
      <Button variant="secondary" fullWidth>
        Full width
      </Button>
    </Preview>
  );
}
