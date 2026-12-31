import { PRODUCTS as CATALOGUE } from '../../../../../packages/components/src/story-fixtures';
import type { SampleProduct } from '../../../../../packages/components/src/story-fixtures';

// The same sample catalogue the stories and the docs site use, as a list
export { FEATURES, PHOTOS, PRODUCT_REVIEWS, SAMPLE_NOTE, WALL_REVIEWS, WIDE } from '../../../../../packages/components/src/story-fixtures';
export type Product = SampleProduct;
export const PRODUCTS: Product[] = Object.values(CATALOGUE);

export const MATERIALS: Record<Product['material'], string> = {
  aramid: 'Aramid Fiber',
  leather: 'Leather',
  'super-thin': 'Super Thin',
};

export function formatPrice(cents: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(cents / 100);
}
