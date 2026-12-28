import { makeDrawing } from './drawings';

// ─── Product data for prototype pages ──────────────────────

export interface Product {
  id: string;
  name: string;
  price: number; // cents
  compareAtPrice?: number; // cents — original price if on sale
  image: string;
  category: string;
  badge?: string;
  description?: string;
}

// ─── Products ──────────────────────────────────────────────

export const PRODUCTS: Product[] = [
  {
    id: 'minimal-tote',
    name: 'Minimal Canvas Tote',
    price: 4800,
    image: makeDrawing('tote', '#c8bfae'),
    category: 'bags',
    badge: 'Best Seller',
    description: 'Durable organic cotton canvas tote with reinforced handles.',
  },
  {
    id: 'ceramic-mug',
    name: 'Handmade Ceramic Mug',
    price: 3200,
    image: makeDrawing('mug', '#d9cfc0'),
    category: 'home',
    description: 'Hand-thrown stoneware mug with a matte glaze finish.',
  },
  {
    id: 'linen-shirt',
    name: 'Relaxed Linen Shirt',
    price: 8900,
    compareAtPrice: 11200,
    image: makeDrawing('shirt', '#a9a290'),
    category: 'clothing',
    badge: 'Sale',
    description: 'Lightweight linen shirt with a relaxed, boxy fit.',
  },
  {
    id: 'soy-candle',
    name: 'Hand-Poured Soy Candle',
    price: 2800,
    image: makeDrawing('candle', '#ddd4c4'),
    category: 'home',
    description: 'Clean-burning soy wax candle with essential oil blend.',
  },
  {
    id: 'wool-beanie',
    name: 'Merino Wool Beanie',
    price: 3500,
    image: makeDrawing('beanie', '#cfc8ba'),
    category: 'accessories',
    description: 'Soft merino wool beanie knit in a classic ribbed pattern.',
  },
  {
    id: 'leather-wallet',
    name: 'Vegetable-Tanned Wallet',
    price: 6500,
    image: makeDrawing('wallet', '#d8ccb8'),
    category: 'accessories',
    badge: 'New',
    description: 'Full-grain leather wallet that develops a rich patina over time.',
  },
  {
    id: 'cotton-throw',
    name: 'Woven Cotton Throw',
    price: 7200,
    image: makeDrawing('throw', '#a99f8c'),
    category: 'home',
    description: 'Textured cotton throw blanket woven on a traditional loom.',
  },
  {
    id: 'stoneware-bowl',
    name: 'Stoneware Serving Bowl',
    price: 4200,
    image: makeDrawing('bowl', '#d6ccba'),
    category: 'home',
    description: 'Large stoneware bowl with a reactive glaze finish.',
  },
  {
    id: 'organic-tee',
    name: 'Organic Cotton Tee',
    price: 3800,
    image: makeDrawing('tee', '#b3aa97'),
    category: 'clothing',
    description: 'Heavyweight organic cotton tee with a boxy, relaxed fit.',
  },
  {
    id: 'brass-keychain',
    name: 'Solid Brass Keychain',
    price: 2200,
    image: makeDrawing('key', '#5e564c'),
    category: 'accessories',
    description: 'Machined solid brass keychain with a screw-lock clasp.',
  },
  {
    id: 'linen-apron',
    name: 'Washed Linen Apron',
    price: 5400,
    image: makeDrawing('apron', '#8f8b78'),
    category: 'home',
    description: 'Pre-washed linen apron with adjustable leather straps.',
  },
  {
    id: 'cork-notebook',
    name: 'Cork Cover Notebook',
    price: 1800,
    image: makeDrawing('notebook', '#d9d1c2'),
    category: 'accessories',
    description: 'A5 notebook with a natural cork cover and dotted pages.',
  },
];

// ─── Helpers ───────────────────────────────────────────────

export function formatPrice(cents: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(cents / 100);
}
