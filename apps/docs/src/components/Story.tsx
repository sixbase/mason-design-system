import { Suspense, lazy } from 'react';
import type { ComponentType } from 'react';

type Args = Record<string, unknown>;
type Decorator = (story: ComponentType, context: { args: Args }) => JSX.Element;
interface StoryLike {
  args?: Args;
  decorators?: Decorator[];
  render?: ComponentType<Args>;
  component?: ComponentType<Args>;
}

const files = import.meta.glob<Record<string, StoryLike>>('../../../../packages/components/src/*/*.stories.tsx');
const cache = new Map<string, ComponentType>();

function load(id: string, name: string): ComponentType {
  const key = `${id}/${name}`;
  if (!cache.has(key)) {
    const path = Object.keys(files).find((p) => p.split('/').at(-2) === id)!;
    cache.set(
      key,
      lazy(async () => {
        const mod = await files[path]!();
        const [meta, story] = [mod.default ?? {}, mod[name]!];
        const args = { ...meta.args, ...story.args };
        const View = (story.render ?? meta.render ?? meta.component)!;
        const all = [...(story.decorators ?? []), ...(meta.decorators ?? [])];
        return { default: all.reduce<ComponentType>((Inner, wrap) => () => wrap(Inner, { args }), () => <View {...args} />) };
      }),
    );
  }
  return cache.get(key)!;
}

/** One story, live */
export function Story({ id, name }: { id: string; name: string }) {
  const View = load(id, name);
  return (
    <Suspense fallback={null}>
      <View />
    </Suspense>
  );
}
