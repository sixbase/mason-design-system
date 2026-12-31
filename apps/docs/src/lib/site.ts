import groups from '../../../component-groups.json';

export interface Page {
  id: string;
  label: string;
  group: string;
  href: string;
  /** Plain one-line description, taken from the component's story */
  about?: string;
}

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
const stories = import.meta.glob<string>('../../../../packages/components/src/*/*.stories.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const pages = import.meta.glob('../pages/components/*.astro');

const about = Object.fromEntries(
  Object.entries(stories).map(([path, source]) => [
    path.split('/').at(-2),
    /description: \{\s*component:\s*(['"`])([\s\S]*?[^\\])\1/.exec(source)?.[2]?.replace(/\\(.)/g, '$1').replace(/`/g, ''),
  ]),
);

const label = (id: string) =>
  id.replace(/-/g, ' ').replace(/(^| )(?!to |of |and )(\w)/g, (_, gap: string, letter: string) => gap + letter.toUpperCase());

export const STORE: Page[] = [
  ['homepage', 'Home', 'The front door: one promise, the newest cases, and why they’re different.'],
  ['collection', 'Collection', 'Every case in one grid, with filters and sorting.'],
  ['product-detail', 'Product', 'Photos, options and one clear way to buy.'],
  ['cart', 'Cart', 'What’s in it, what it costs, and the way to checkout.'],
  ['search', 'Search', 'Results for a word or two, as easy to scan as a collection.'],
  ['sale', 'Sale', 'Past models at a lower price, with the old price beside it.'],
  ['account', 'Account', 'Signing in, with nothing else in the way.'],
  ['terms', 'Policies', 'Long text, set to be read.'],
].map(([id, name, text]) => ({ id: id!, label: name!, group: 'Store pages', href: `${base}/store/${id}/`, about: text }));

export const FOUNDATIONS: Page[] = [
  ['colors', 'Colors', 'Warm stone, with four quiet accents.'],
  ['typography', 'Type', 'A serif for headlines, a clear sans for everything else.'],
  ['spacing', 'Space and shape', 'Gaps, corners and shadows that share one rhythm.'],
  ['layout', 'Layout', 'Twelve columns, split a handful of ways.'],
  ['motion', 'Motion', 'Quick to answer, slower to arrive.'],
].map(([id, name, text]) => ({ id: id!, label: name!, group: 'Foundations', href: `${base}/tokens/${id}/`, about: text }));

export const COMPONENTS: Page[] = (groups as Array<[string, string[]]>).flatMap(([group, ids]) =>
  ids
    .filter((id) => `../pages/components/${id}.astro` in pages)
    .map((id) => ({ id, label: label(id), group, href: `${base}/components/${id}/`, about: about[id] })),
);

// Which store pages show each component, read from the pages themselves
const demos = import.meta.glob<string>('../../../workbench/src/specimens/pages/*.tsx', { query: '?raw', import: 'default', eager: true });
const FILES: Record<string, string> = { homepage: 'HomepageDemo', collection: 'CollectionDemo', 'product-detail': 'PDPDemo', cart: 'CartDemo', search: 'SearchDemo', sale: 'SaleDemo', account: 'AccountDemo', terms: 'TermsDemo' };
const uses = (file: string, id: string) => {
  const tag = id.split('-').map((word) => word[0]!.toUpperCase() + word.slice(1)).join('');
  return new RegExp(`<${tag}[\\s/>]`).test(Object.entries(demos).find(([path]) => path.endsWith(`/${file}.tsx`))?.[1] ?? '');
};
export const seenIn = (id: string): Page[] => STORE.filter((page) => uses(FILES[page.id]!, id) || (page.id === 'homepage' && uses('PageChrome', id)));

export const PAGES = [...STORE, ...FOUNDATIONS, ...COMPONENTS];
export const GROUPS = [...new Set(PAGES.map((p) => p.group))].map((name) => ({
  name,
  pages: PAGES.filter((p) => p.group === name),
}));
