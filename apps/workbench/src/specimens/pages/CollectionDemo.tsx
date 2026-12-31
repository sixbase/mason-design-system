import { useMemo, useState } from 'react';
import {
  Badge,
  Breadcrumb,
  CollectionFilters,
  Grid,
  Heading,
  PriceDisplay,
  ProductCard,
  Select,
  SelectItem,
  Text,
} from '@ds/components';
import type { Filter } from '@ds/components';
import { MATERIALS, PRODUCTS, formatPrice } from '../data/products';
import type { Product } from '../data/products';
import { useFlip } from '@ds/motion/react';
import './CollectionDemo.css';

// ─── Sort helpers ─────────────────────────────────────────

type SortKey = 'newest' | 'price-asc' | 'price-desc' | 'best-selling';

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'best-selling', label: 'Best Selling' },
];

function sortProducts(products: Product[], key: SortKey): Product[] {
  const sorted = [...products];
  switch (key) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price);
    case 'best-selling':
      return sorted.sort((a, b) => (b.badge ? 1 : 0) - (a.badge ? 1 : 0));
    case 'newest':
    default:
      return sorted;
  }
}

// ─── Filter helpers ────────────────────────────────────────

interface FilterState {
  materials: Set<string>;
  priceMin: number | null; // cents
  priceMax: number | null; // cents
  onSale: boolean;
}

const EMPTY_FILTERS: FilterState = {
  materials: new Set(),
  priceMin: null,
  priceMax: null,
  onSale: false,
};

function applyFilters(products: Product[], state: FilterState): Product[] {
  return products.filter((p) => {
    if (state.materials.size > 0 && !state.materials.has(p.material)) return false;
    if (state.priceMin != null && p.price < state.priceMin) return false;
    if (state.priceMax != null && p.price > state.priceMax) return false;
    if (state.onSale && !p.compareAtPrice) return false;
    return true;
  });
}

function countActive(state: FilterState): number {
  let n = state.materials.size;
  if (state.priceMin != null || state.priceMax != null) n += 1;
  if (state.onSale) n += 1;
  return n;
}

// ─── Component ────────────────────────────────────────────

export function CollectionDemo({ basePath = '' }: { basePath?: string }) {
  const [sortValue, setSortValue] = useState<SortKey>('newest');
  const [filterState, setFilterState] = useState<FilterState>(EMPTY_FILTERS);
  // Filtering and sorting rearrange the grid: cards glide to their new
  // slots, removed cards fade where they stood, new ones rise in.
  const { ref: gridRef, capture } = useFlip<HTMLDivElement>();

  const filtered = useMemo(
    () => sortProducts(applyFilters(PRODUCTS, filterState), sortValue),
    [filterState, sortValue],
  );

  // Build the filter definitions for <CollectionFilters>. Counts reflect the
  // total inventory per material, not the filtered subset — this is the
  // ecommerce convention so users see what's available before narrowing.
  const filters: Filter[] = useMemo(() => {
    const counts = PRODUCTS.reduce<Record<string, number>>((acc, p) => {
      acc[p.material] = (acc[p.material] ?? 0) + 1;
      return acc;
    }, {});
    return [
      {
        id: 'material',
        label: 'Material',
        type: 'list',
        values: Object.entries(MATERIALS).map(([value, label]) => ({
          label,
          value,
          count: counts[value] ?? 0,
          active: filterState.materials.has(value),
        })),
      },
      {
        id: 'price',
        label: 'Price',
        type: 'price_range',
        min: 0,
        max: 10000,
        activeMin: filterState.priceMin ?? undefined,
        activeMax: filterState.priceMax ?? undefined,
      },
      {
        id: 'on-sale',
        label: 'On sale',
        type: 'boolean',
        values: [
          { label: 'On sale', value: 'on-sale', active: filterState.onSale },
        ],
      },
    ];
  }, [filterState]);

  const handleFilterChange = (
    filterId: string,
    value: string | [number, number],
    active: boolean,
  ) => {
    capture();
    setFilterState((prev) => {
      if (filterId === 'material' && typeof value === 'string') {
        const next = new Set(prev.materials);
        if (active) next.add(value);
        else next.delete(value);
        return { ...prev, materials: next };
      }
      if (filterId === 'price' && Array.isArray(value)) {
        return { ...prev, priceMin: value[0], priceMax: value[1] };
      }
      if (filterId === 'on-sale') {
        return { ...prev, onSale: active };
      }
      return prev;
    });
  };

  const handleClearAll = () => {
    capture();
    setFilterState(EMPTY_FILTERS);
  };

  const activeCount = countActive(filterState);

  return (
    <div>
      <Breadcrumb
        items={[
          { label: 'Home', href: `${basePath}/examples/homepage` },
          { label: 'Collections', href: `${basePath}/examples/collection` },
          { label: 'All Cases' },
        ]}
      />

      <div className="ds-results-header">
        <div className="ds-results-header__row">
          <div>
            <Heading as="h1" size="2xl" display>
              All Cases
            </Heading>
            <Text size="sm" muted>
              {filtered.length} of {PRODUCTS.length} products
            </Text>
          </div>
          <div className="ds-results-header__sort">
            <Select
              size="sm"
              value={sortValue}
              onValueChange={(v) => {
                capture();
                setSortValue(v as SortKey);
              }}
              placeholder="Sort by"
              aria-label="Sort by"
            >
              {SORT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </Select>
          </div>
        </div>
      </div>

      <div className="ds-collection-layout ds-collection-layout--with-filters">
        <aside className="ds-collection-layout__sidebar" aria-label="Filters">
          <CollectionFilters
            headingLevel="h2"
            filters={filters}
            activeCount={activeCount}
            onFilterChange={handleFilterChange}
            onClearAll={handleClearAll}
            resultsCount={filtered.length}
          />
        </aside>

        <div className="ds-collection-layout__main" ref={gridRef}>
          {filtered.length > 0 ? (
            <Grid cols={2} colsSm={2} colsMd={3} colsLg={3}>
              {filtered.map((product, index) => (
                <a
                  key={product.id}
                  data-flip-id={product.id}
                  href={`${basePath}/examples/product-detail`}
                  className="ds-unstyled-link"
                >
                  <ProductCard
                    fluid
                    priority={index < 4}
                    name={product.name}
                    price={product.price}
                    image={product.image}
                    // Visual only: the price already reads both amounts
                    badge={product.compareAtPrice ? <Badge variant="destructive" size="sm" aria-hidden="true">Sale</Badge> : product.badge && <Badge size="sm">{product.badge}</Badge>}
                    renderPrice={
                      product.compareAtPrice
                        ? (price) => <PriceDisplay size="sm" price={formatPrice(price)} comparePrice={formatPrice(product.compareAtPrice!)} />
                        : undefined
                    }
                  />
                </a>
              ))}
            </Grid>
          ) : (
            <div className="ds-collection-layout__empty">
              <Text>No products match the current filters.</Text>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
