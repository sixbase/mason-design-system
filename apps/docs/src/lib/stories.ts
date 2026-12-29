/**
 * Every example on a component page is that component's story, so the docs, the
 * workbench and the tests all show the same thing and nothing is written twice.
 * Read at build time only; `Story.tsx` loads the live ones in the browser.
 */
type Params = { layout?: string; viewport?: { defaultViewport?: string }; docs?: { story?: { inline?: boolean; iframeHeight?: number } } };
type Named = { name?: string; parameters?: Params };

const files = import.meta.glob<Record<string, Named>>('../../../../packages/components/src/*/*.stories.tsx', { eager: true });
const sources = import.meta.glob<string>('../../../../packages/components/src/*/*.stories.tsx', { query: '?raw', import: 'default', eager: true });

export interface Example {
  id: string;
  name: string;
  label: string;
  slug: string;
  /** Plain words shown under the heading */
  note?: string;
  /** The same, when it is about code */
  codeNote?: string;
  layout: string;
  /** Needs a screen of its own: it opens over the page, or only exists on phones */
  screen?: { phone: boolean; height: number };
}

const WORDS: Record<string, string> = { sm: 'small', md: 'medium', lg: 'large', ssr: 'plain-link' };
const humanize = (name: string) => {
  const words = name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z])([A-Z][a-z])/g, '$1 $2').toLowerCase().split(' ');
  const text = words.map((w) => WORDS[w] ?? w).join(' ');
  return text[0]!.toUpperCase() + text.slice(1);
};

export function examplesOf(id: string): Example[] {
  const path = Object.keys(files).find((p) => p.split('/').at(-2) === id);
  if (!path) return [];
  const mod = files[path]!;
  const source = sources[path]!;
  // Source order, not the alphabetical order of a module's exports
  return [...source.matchAll(/(?:\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\n)?^export const (\w+): Story/gm)].map(([, comment, name]) => {
    const story = mod[name!]!;
    const meta = mod.default?.parameters ?? {};
    const own = story.parameters ?? {};
    const frame = { ...meta.docs?.story, ...own.docs?.story };
    const phone = (own.viewport ?? meta.viewport)?.defaultViewport === 'mobile1';
    const label = story.name ?? humanize(name!);
    const text = comment?.replace(/\s*\n\s*\*\s?/g, ' ').trim();
    return {
      id,
      name: name!,
      label,
      slug: label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      note: text?.includes('`') ? undefined : text,
      codeNote: text?.includes('`') ? text : undefined,
      layout: own.layout ?? meta.layout ?? 'padded',
      screen: frame.inline === false || phone ? { phone, height: frame.iframeHeight ?? 600 } : undefined,
    };
  });
}
