/**
 * Sample content for the stories, the docs site and the workbench's store
 * pages: one small Mason Supply Co. catalogue, so a product reads the same
 * (name, price, picture) everywhere. Names, prices and specs follow the public
 * shop; keep it that way, because these pages are public too.
 *
 * Story-only. Nothing in `src/index.ts` imports it and it isn't a
 * `src/<folder>/index.ts` build entry, so it never ships.
 */
import { drawing } from './story-drawings';
import type { Drawing } from './story-drawings';

export interface SampleProduct {
  id: string;
  name: string;
  /** Price in cents (6999 = $69.99) */
  price: number;
  /** Original price in cents, when on sale */
  compareAtPrice?: number;
  /** Picture (4:5) */
  image: string;
  /** Specific alt text for the picture */
  imageAlt: string;
  href: string;
  material: 'aramid' | 'leather' | 'super-thin';
  badge?: string;
  description: string;
}

const ABOUT = {
  aramid: 'Aerospace-grade 1500D aramid fiber, woven rather than printed, with magnets built in.',
  leather: 'Soft, grippy leather that feels as good as it looks.',
  'super-thin': 'So thin it disappears: 0.30 mm, matte, with no branding.',
} as const;

function product(
  id: string,
  name: string,
  material: SampleProduct['material'],
  picture: Drawing,
  price: number,
  imageAlt: string,
  more: { compareAtPrice?: number; badge?: string } = {},
): SampleProduct {
  return { id, name, material, price, image: drawing(picture), imageAlt, href: `/products/${id}`, description: ABOUT[material], ...more };
}

/** The catalogue. Keep names and prices stable: stories across components share them. */
export const PRODUCTS = {
  pro: product('aramid-iphone-18-pro', 'Aramid Fiber iPhone 18 Pro Case', 'aramid', { phone: 'pro' }, 6999, 'Matte black woven case on an iPhone 18 Pro, seen from the back', { badge: 'New' }),
  air: product('aramid-iphone-air', 'Aramid Fiber iPhone Air Case', 'aramid', { phone: 'air', tone: 1 }, 6999, 'Matte black woven case on an iPhone Air, seen from the back'),
  folio: product('leather-folio-iphone-15-pro', 'Leather iPhone 15 Pro Case - Folio Wallet', 'leather', { phone: 'pro-square', material: 'folio' }, 7500, 'Black leather folio case with a stitched edge and a clasp', { compareAtPrice: 15000 }),
  pebble: product('pebble-iphone-15-pro-max', 'Pebble Leather iPhone 15 Pro Max Case', 'leather', { phone: 'pro-square', material: 'pebble', tone: 1 }, 8500, 'Black pebble-grain leather case, seen from the back'),
  base: product('aramid-iphone-17', 'Aramid Fiber iPhone 17 Case', 'aramid', { phone: 'base', tone: 2 }, 6999, 'Matte black woven case on an iPhone 17, seen from the back'),
  clear: product('super-thin-iphone-14-pro', 'Super Thin iPhone 14 Pro Case', 'super-thin', { phone: 'pro-square', material: 'clear', tone: 2 }, 2000, 'Clear case on a pale iPhone 14 Pro', { compareAtPrice: 3000 }),
  max: product('aramid-iphone-18-pro-max', 'Aramid Fiber iPhone 18 Pro Max Case', 'aramid', { phone: 'pro', tone: 3 }, 6999, 'Matte black woven case on an iPhone 18 Pro Max, on a dark backdrop'),
  shadow: product('super-thin-iphone-14', 'Super Thin iPhone 14 Case', 'super-thin', { phone: 'base', material: 'shadow', tone: 1 }, 2000, 'Smoky see-through case on an iPhone 14', { compareAtPrice: 3000 }),
  pro16: product('aramid-iphone-16-pro', 'Aramid Fiber iPhone 16 Pro Case', 'aramid', { phone: 'pro-square' }, 6999, 'Matte black woven case on an iPhone 16 Pro, seen from the back'),
  python: product('python-iphone-13-pro', 'Python Leather iPhone 13 Pro Case', 'leather', { phone: 'pro-square', material: 'python', tone: 1 }, 2500, 'Black python-embossed leather case, seen from the back', { compareAtPrice: 10000 }),
  pro17: product('aramid-iphone-17-pro', 'Aramid Fiber iPhone 17 Pro Case', 'aramid', { phone: 'pro', tone: 2 }, 6999, 'Matte black woven case on an iPhone 17 Pro, seen from the back'),
  crocodile: product('crocodile-iphone-13-pro', 'Crocodile Leather iPhone 13 Pro Case', 'leather', { phone: 'pro-square', material: 'crocodile' }, 2500, 'Black crocodile-embossed leather case, seen from the back', { compareAtPrice: 10000 }),
} satisfies Record<string, SampleProduct>;

export type SampleProductKey = keyof typeof PRODUCTS;

/** One case from every side, for galleries and carousels */
export const PHOTOS = [
  { src: drawing({ phone: 'pro' }), alt: 'Matte black aramid fiber case, seen from the back' },
  { src: drawing({ view: 'camera', tone: 1 }), alt: 'Close-up of the raised lip around the camera' },
  { src: drawing({ view: 'side', tone: 0 }), alt: 'The case from the side, showing how thin it is' },
  { src: drawing({ view: 'inside', tone: 1 }), alt: 'Inside of the case, showing the ring of magnets' },
];

/** Wide pictures (4:3) for feature blocks and lifestyle rows */
export const WIDE = {
  pair: { src: drawing({ view: 'pair', tone: 1, ratio: 0.75 }), alt: 'Two aramid fiber cases side by side' },
  camera: { src: drawing({ view: 'camera', ratio: 0.75 }), alt: 'Close-up of the raised lip around the camera' },
  weave: { src: drawing({ view: 'weave', ratio: 0.75 }), alt: 'Close-up of the aramid fiber weave' },
  inside: { src: drawing({ view: 'inside', tone: 2, ratio: 0.75 }), alt: 'Inside of the case, showing the ring of magnets' },
  side: { src: drawing({ view: 'side', ratio: 0.75 }), alt: 'The case from the side, showing how thin it is' },
};

/** What makes the aramid case worth buying, in the shop's own published facts */
export const FEATURES = [
  { title: 'Protected, not padded', description: 'At 0.90 mm thick and 22 g, it leaves your phone feeling like your phone.', tall: PHOTOS[2]!, wide: WIDE.side },
  { title: 'Woven, not printed', description: 'Aerospace-grade 1500D aramid fiber, with a carbon fiber look that comes from the weave itself.', tall: { src: drawing({ view: 'weave' }), alt: WIDE.weave.alt }, wide: WIDE.weave },
  { title: 'Magnets built in', description: 'MagSafe chargers, wallets and mounts snap on and hold.', tall: PHOTOS[3]!, wide: WIDE.inside },
  { title: 'A lip around the camera', description: 'A raised edge runs around the whole camera, so it doesn’t touch the table when the phone lies on its back.', tall: PHOTOS[1]!, wide: WIDE.camera },
];

/** Made-up customers, and labelled so: these pages are public. */
export const REVIEWS = [
  { words: 'I forgot I had a case on, until I dropped it.', author: 'Maya R.', detail: 'Sample review', rating: 5 },
  { words: 'It feels like the phone, not like a case.', author: 'Daniel K.', detail: 'Sample review', rating: 5 },
  { words: 'The weave gives you something to hold on to, and it still slides into a pocket.', author: 'Priya S.', detail: 'Sample review', rating: 4.5 },
];
