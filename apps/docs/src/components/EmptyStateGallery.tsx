import { EmptyState, Heart, Icon, Search, ShoppingBag } from '@ds/components';

const PackageIcon = () => (
  <Icon decorative>
    <line x1="16.5" y1="9.4" x2="7.5" y2="4.21" />
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </Icon>
);

export function EmptyStateDefault() {
  return (
    <EmptyState
      icon={<ShoppingBag />}
      heading="Your bag is empty"
      description="Looks like you haven't added anything yet."
      action={{ label: 'Browse collection', href: '#' }}
      secondaryAction={{ label: 'Continue shopping', href: '#' }}
    />
  );
}

export function EmptyStateEcommerce() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-10)' }}>
      <EmptyState
        icon={<ShoppingBag />}
        heading="Your bag is empty"
        description="Looks like you haven't added anything yet."
        action={{ label: 'Browse collection', href: '#' }}
        secondaryAction={{ label: 'Continue shopping', href: '#' }}
      />
      <EmptyState
        icon={<Search />}
        heading="No results found"
        description="Try adjusting your search or browse our collections."
        action={{ label: 'Clear search', href: '#' }}
      />
      <EmptyState
        icon={<PackageIcon />}
        heading="No orders yet"
        description="When you place an order, it'll appear here."
        action={{ label: 'Start shopping', href: '#' }}
      />
      <EmptyState
        icon={<Heart />}
        heading="Your wishlist is empty"
        description="Save items you love to revisit them later."
        action={{ label: 'Explore products', href: '#' }}
      />
    </div>
  );
}

export function EmptyStateInformational() {
  return (
    <EmptyState
      heading="No items match your filters"
      description="Try removing some filters to see more results."
    />
  );
}

export function EmptyStateCompact() {
  return (
    <div style={{ maxWidth: '400px', border: 'var(--border-width-sm) solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
      <EmptyState
        icon={<ShoppingBag />}
        heading="Your bag is empty"
        description="You haven't added anything yet."
        action={{ label: 'Browse collection', href: '#' }}
        compact
      />
    </div>
  );
}
