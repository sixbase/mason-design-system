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

export const FOUNDATIONS: Page[] = [
  ['colors', 'Colors', 'Warm stone, with four quiet accents.'],
  ['typography', 'Type', 'One family, sized to scale with the screen.'],
  ['spacing', 'Space and shape', 'Gaps, corners and shadows that share one rhythm.'],
  ['layout', 'Layout', 'Twelve columns, split a handful of ways.'],
].map(([id, name, text]) => ({ id: id!, label: name!, group: 'Foundations', href: `${base}/tokens/${id}/`, about: text }));

export const COMPONENTS: Page[] = (groups as Array<[string, string[]]>).flatMap(([group, ids]) =>
  ids
    .filter((id) => `../pages/components/${id}.astro` in pages)
    .map((id) => ({ id, label: label(id), group, href: `${base}/components/${id}/`, about: about[id] })),
);

export const PAGES = [...FOUNDATIONS, ...COMPONENTS];
export const GROUPS = [...new Set(PAGES.map((p) => p.group))].map((name) => ({
  name,
  pages: PAGES.filter((p) => p.group === name),
}));
