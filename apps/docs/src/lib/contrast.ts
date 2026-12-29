import tokens from '../../../../packages/tokens/src/tokens.json';

type Mode = 'light' | 'dark';
const colors = tokens.semantic.color as unknown as Record<Mode, Record<string, { $value: string }>>;
const palette = tokens.primitive.color as unknown as Record<string, Record<string, string>>;

const hex = (mode: Mode, name: string) => {
  const [, family, shade] = colors[mode][name]!.$value.match(/\{primitive\.color\.(\w+)\.(\w+)\}/)!;
  return palette[family!]![shade!]!;
};
const luminance = (value: string) =>
  [1, 3, 5]
    .map((i) => parseInt(value.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i]!, 0);

/** How far apart two colors are, 1 (the same) to 21 (black on white) */
export function contrast(mode: Mode, a: string, b: string) {
  const [hi, lo] = [luminance(hex(mode, a)), luminance(hex(mode, b))].sort((x, y) => y - x) as [number, number];
  return ((hi + 0.05) / (lo + 0.05)).toFixed(1);
}
