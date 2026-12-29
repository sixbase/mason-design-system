import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleCheck,
  CircleX,
  Heart,
  Image,
  Info,
  Menu,
  Minus,
  Moon,
  Plus,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sun,
  TriangleAlert,
  X,
} from '@ds/components';
import { Preview } from './Preview';

export function IconDefault() {
  return (
    <Preview>
      <Menu />
      <X />
      <Check />
      <Plus />
      <Minus />
      <Search />
      <Heart />
      <ShoppingBag />
      <ShoppingCart />
      <ChevronUp />
      <ChevronRight />
      <ChevronDown />
      <ChevronLeft />
      <Info />
      <CircleCheck />
      <TriangleAlert />
      <CircleX />
      <Image />
      <Sun />
      <Moon />
    </Preview>
  );
}

export function IconSizes() {
  return (
    <Preview>
      <Heart size="sm" />
      <Heart size="md" />
      <Heart size="lg" />
    </Preview>
  );
}

export function IconColors() {
  return (
    <Preview>
      <span style={{ color: 'var(--color-foreground)' }}>
        <Heart />
      </span>
      <span style={{ color: 'var(--color-foreground-subtle)' }}>
        <Heart />
      </span>
      <span style={{ color: 'var(--color-success)' }}>
        <Check />
      </span>
      <span style={{ color: 'var(--color-destructive)' }}>
        <TriangleAlert />
      </span>
      <span style={{ color: 'var(--color-warning)' }}>
        <TriangleAlert />
      </span>
    </Preview>
  );
}

export function IconAccessible() {
  return (
    <Preview>
      <Heart label="Favorite" />
      <Search label="Search" />
      <ShoppingCart label="Shopping cart" />
    </Preview>
  );
}

export function IconInline() {
  return (
    <Preview stack>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--spacing-2)', fontSize: 'var(--font-size-sm)' }}>
        <ShoppingCart size="sm" />
        Add to cart
      </span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--spacing-2)', fontSize: 'var(--font-size-base)' }}>
        <Search size="md" />
        Search products
      </span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--spacing-2)', fontSize: 'var(--font-size-lg)' }}>
        <Heart size="lg" />
        Wishlist
      </span>
    </Preview>
  );
}
