import { useState, useMemo } from 'react';
import {
  Badge, Breadcrumb, Button, Grid, ProductCard,
  PriceDisplay, SectionHeading, Select, SelectItem, Text,
} from '@ds/components';
import { PRODUCTS, formatPrice } from '../data/products';
import type { Product } from '../data/products';
import './SaleDemo.css';

const SALE_PRODUCTS: Product[] = PRODUCTS.filter((p) => p.compareAtPrice);

// ─── Sort helpers ─────────────────────────────────────────

type SortKey = 'newest' | 'price-asc' | 'price-desc' | 'discount';

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'discount', label: 'Biggest Savings' },
];

function sortProducts(products: Product[], key: SortKey): Product[] {
  const sorted = [...products];
  switch (key) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price);
    case 'discount':
      return sorted.sort((a, b) => {
        const discountA = (a.compareAtPrice ?? a.price) - a.price;
        const discountB = (b.compareAtPrice ?? b.price) - b.price;
        return discountB - discountA;
      });
    case 'newest':
    default:
      return sorted;
  }
}

// ─── Component ────────────────────────────────────────────

export function SaleDemo({ basePath = '' }: { basePath?: string }) {
  const [sortValue, setSortValue] = useState<SortKey>('newest');

  const sorted = useMemo(
    () => sortProducts(SALE_PRODUCTS, sortValue),
    [sortValue],
  );

  return (
    <div>
      <Breadcrumb
        items={[
          { label: 'Home', href: `${basePath}/examples/homepage` },
          { label: 'Sale' },
        ]}
      />

      {/* ── Sale Banner ──────────────────────────────────── */}
      <div className="ds-sale__banner">
        <SectionHeading
          align="center"
          headingLevel="h1"
          title="Overstock Sale"
          description="Cases for earlier iPhones, up to 75% off while they last."
        />
      </div>

      {/* ── Results Header ───────────────────────────────── */}
      <div className="ds-results-header">
        <div className="ds-results-header__row">
          <div>
            <Text size="sm" muted>
              {sorted.length} {sorted.length === 1 ? 'item' : 'items'} on sale
            </Text>
          </div>
          <div className="ds-results-header__sort">
            <Select
              size="sm"
              value={sortValue}
              onValueChange={(v) => setSortValue(v as SortKey)}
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

      {/* ── Product Grid ─────────────────────────────────── */}
      <Grid cols={2} colsSm={2} colsMd={3} colsLg={4}>
        {sorted.map((product, index) => (
          <a
            key={product.id}
            href={`${basePath}/examples/product-detail`}
            className="ds-unstyled-link"
          >
            <ProductCard
              name={product.name}
              price={product.price}
              image={product.image}
              fluid
              priority={index < 4}
              // Visual only: the price already reads "Sale price …, Original price …"
              badge={<Badge variant="destructive" size="sm" aria-hidden="true">Sale</Badge>}
              renderPrice={
                product.compareAtPrice
                  ? (p, c) => (
                      <PriceDisplay
                        price={formatPrice(p)}
                        comparePrice={formatPrice(product.compareAtPrice!)}
                        size="sm"
                      />
                    )
                  : undefined
              }
            />
          </a>
        ))}
      </Grid>
    </div>
  );
}
