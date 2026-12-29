/**
 * Sample "product photos": drawings of the phone cases Mason sells, so a card,
 * cart or whole page can be judged as the shop instead of as grey boxes.
 * Self-contained SVG data URLs; nothing loads from the network. Story-only,
 * like `story-fixtures.ts`. The colours are picture content, not styling.
 */

/** Camera layout, which is how you tell the phones apart */
export type Phone = 'pro' | 'pro-square' | 'air' | 'base';
export type Material = 'aramid' | 'pebble' | 'folio' | 'clear' | 'shadow' | 'python' | 'crocodile';
export type View = 'back' | 'side' | 'camera' | 'weave' | 'pair' | 'inside';

export interface Drawing {
  phone?: Phone;
  material?: Material;
  view?: View;
  /** Backdrop: 0 is the palest, 3 the darkest */
  tone?: 0 | 1 | 2 | 3;
  /** Height ÷ width of the 800-wide picture */
  ratio?: number;
}

const BACKDROPS = [['#efebe4', '#d3ccc0'], ['#dfd8cc', '#b9b0a2'], ['#c3baac', '#93897b'], ['#6b6359', '#38332e']] as const;

const BODY: Record<Material, readonly [string, string, string]> = {
  // light edge, body, dark edge
  aramid: ['#4b4743', '#2a2725', '#151312'],
  pebble: ['#56504b', '#36312d', '#1d1a18'],
  folio: ['#5b5149', '#3b342e', '#201c19'],
  python: ['#5a544d', '#38332e', '#1e1b18'],
  crocodile: ['#4f4944', '#302b28', '#191614'],
  shadow: ['#77726c', '#4c4844', '#322f2c'],
  clear: ['#ffffff', '#e4e1db', '#bdb7ae'],
};

/** Surface textures, drawn as repeating tiles */
const TEXTURE: Record<Material, string> = {
  aramid:
    '<pattern id="t" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M0 0h8v8H0zM8 8h8v8H8z" fill="#fff" fill-opacity=".1"/><path d="M8 0h8v8H8zM0 8h8v8H0z" fill="#000" fill-opacity=".22"/><path d="M0 2.5h8M0 5.5h8M8 10.5h8M8 13.5h8" stroke="#000" stroke-opacity=".2"/><path d="M10.5 0v8M13.5 0v8M2.5 8v8M5.5 8v8" stroke="#fff" stroke-opacity=".07"/></pattern>',
  pebble:
    '<pattern id="t" width="26" height="24" patternUnits="userSpaceOnUse"><g fill="#fff" fill-opacity=".09" stroke="#000" stroke-opacity=".28" stroke-width="1.4"><ellipse cx="6" cy="6" rx="6" ry="5"/><ellipse cx="19" cy="5" rx="6.4" ry="4.6"/><ellipse cx="12.5" cy="14" rx="5.6" ry="5"/><ellipse cx="0" cy="16" rx="5" ry="5.4"/><ellipse cx="26" cy="16" rx="5" ry="5.4"/><ellipse cx="7" cy="23" rx="5.6" ry="4"/><ellipse cx="20" cy="22" rx="5" ry="4.4"/></g></pattern>',
  folio: '<pattern id="t" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#000" fill-opacity=".2"/><circle cx="6.5" cy="6" r="1" fill="#fff" fill-opacity=".08"/></pattern>',
  python:
    '<pattern id="t" width="44" height="34" patternUnits="userSpaceOnUse"><path d="M0 17L22 0l22 17-22 17z" fill="#fff" fill-opacity=".1" stroke="#000" stroke-opacity=".45" stroke-width="2.4"/><path d="M9 17L22 7l13 10-13 10z" fill="#fff" fill-opacity=".07"/></pattern>',
  crocodile:
    '<pattern id="t" width="74" height="52" patternUnits="userSpaceOnUse"><g fill="#fff" fill-opacity=".09" stroke="#000" stroke-opacity=".45" stroke-width="3"><rect x="2" y="2" width="33" height="22" rx="8"/><rect x="39" y="2" width="33" height="22" rx="8"/><rect x="-16" y="28" width="33" height="22" rx="8"/><rect x="21" y="28" width="33" height="22" rx="8"/><rect x="58" y="28" width="33" height="22" rx="8"/></g></pattern>',
  shadow: '',
  clear: '',
};

const lens = (x: number, y: number, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#141210"/><circle cx="${x}" cy="${y}" r="${r * 0.98}" fill="none" stroke="#7d756b" stroke-width="${r * 0.1}"/>` +
  `<circle cx="${x}" cy="${y}" r="${r * 0.66}" fill="url(#glass)"/><circle cx="${x}" cy="${y}" r="${r * 0.3}" fill="#07070a"/><ellipse cx="${x - r * 0.24}" cy="${y - r * 0.28}" rx="${r * 0.15}" ry="${r * 0.1}" fill="#fff" fill-opacity=".75" transform="rotate(-35 ${x - r * 0.24} ${y - r * 0.28})"/>`;
const flash = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f1eadc"/><circle cx="${x}" cy="${y}" r="${r * 0.55}" fill="#fffaf0"/>`;

/** Camera cut-out for a case `w` wide with its corner at 0,0 */
function camera(phone: Phone, w: number): string {
  const island = (x: number, y: number, width: number, height: number, r: number) =>
    `<rect x="${x * w}" y="${y * w}" width="${width * w}" height="${height * w}" rx="${r * w}" fill="#000" fill-opacity=".35"/>` +
    `<rect x="${(x + 0.012) * w}" y="${(y + 0.012) * w}" width="${(width - 0.024) * w}" height="${(height - 0.024) * w}" rx="${(r - 0.01) * w}" fill="url(#island)"/>`;
  if (phone === 'base') return island(0.07, 0.07, 0.25, 0.47, 0.125) + lens(0.195 * w, 0.195 * w, 0.085 * w) + lens(0.195 * w, 0.415 * w, 0.085 * w) + flash(0.4 * w, 0.2 * w, 0.03 * w);
  if (phone === 'air') return island(0.055, 0.06, 0.89, 0.25, 0.125) + lens(0.19 * w, 0.185 * w, 0.095 * w) + flash(0.79 * w, 0.185 * w, 0.03 * w);
  const three = lens(0.2 * w, 0.19 * w, 0.088 * w) + lens(0.2 * w, 0.405 * w, 0.088 * w) + lens(0.395 * w, 0.297 * w, 0.088 * w);
  if (phone === 'pro-square') return island(0.07, 0.06, 0.46, 0.475, 0.13) + three + flash(0.395 * w, 0.14 * w, 0.026 * w);
  return island(0.055, 0.055, 0.89, 0.485, 0.15) + three + flash(0.82 * w, 0.17 * w, 0.032 * w) + `<circle cx="${0.82 * w}" cy="${0.42 * w}" r="${0.034 * w}" fill="#0b0a09" stroke="#4a443d" stroke-width="${0.006 * w}"/>`;
}

function back(phone: Phone, material: Material, x: number, y: number, w: number): string {
  const h = w * 2.07;
  const r = w * 0.17;
  const see = material === 'clear' || material === 'shadow';
  const shape = (inset: number, fill: string, extra = '') =>
    `<rect x="${inset}" y="${inset}" width="${w - inset * 2}" height="${h - inset * 2}" rx="${r - inset}" fill="${fill}" ${extra}/>`;
  const folio =
    material === 'folio'
      ? `<path d="M${w * 0.045} ${r}V${h - r}" stroke="#000" stroke-opacity=".45" stroke-width="${w * 0.02}"/>` +
        shape(w * 0.05, 'none', `stroke="#a89a88" stroke-opacity=".55" stroke-width="${w * 0.007}" stroke-dasharray="${w * 0.028} ${w * 0.018}"`) +
        `<rect x="${w * 0.72}" y="${h * 0.52}" width="${w * 0.31}" height="${w * 0.2}" rx="${w * 0.07}" fill="url(#body)" stroke="#000" stroke-opacity=".5" stroke-width="${w * 0.008}"/><circle cx="${w * 0.82}" cy="${h * 0.52 + w * 0.1}" r="${w * 0.035}" fill="#b9ab97"/>`
      : '';
  // A clear case shows the phone's own back and ring of magnets
  const phoneBack = see ? shape(w * 0.028, material === 'clear' ? '#cfc8bd' : '#3a3734') + `<circle cx="${w / 2}" cy="${h * 0.56}" r="${w * 0.24}" fill="none" stroke="#fff" stroke-opacity="${material === 'clear' ? 0.45 : 0.1}" stroke-width="${w * 0.03}"/>` : '';
  return (
    `<g transform="translate(${x} ${y})">` +
    `<rect x="${w - w * 0.012}" y="${h * 0.3}" width="${w * 0.024}" height="${h * 0.12}" rx="${w * 0.01}" fill="url(#body)"/><rect x="${-w * 0.012}" y="${h * 0.24}" width="${w * 0.024}" height="${h * 0.07}" rx="${w * 0.01}" fill="url(#body)"/>` +
    shape(0, 'url(#body)') +
    phoneBack +
    (TEXTURE[material] && shape(0, 'url(#t)')) +
    shape(0, 'url(#sheen)') +
    shape(w * 0.006, 'none', `stroke="#fff" stroke-opacity="${see ? 0.55 : 0.2}" stroke-width="${w * 0.012}"`) +
    camera(phone, w) +
    folio +
    '</g>'
  );
}

const shadow = (cx: number, cy: number, rx: number) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * 0.13}" fill="url(#floor)"/>`;

export function drawing({ phone = 'pro', material = 'aramid', view = 'back', tone = 0, ratio = 1.25 }: Drawing = {}): string {
  const H = Math.round(800 * ratio);
  const [lit, dim] = BACKDROPS[tone];
  const [edge, body, deep] = BODY[material];
  // Tall enough to fill the picture, never so wide it crowds it
  const w = Math.min(372, (H * 0.8) / 2.07);
  const h = w * 2.07;
  const top = (H - h) / 2 - H * 0.02;
  const floor = shadow(400, top + h + 4, w * 0.72);
  const views: Record<View, () => string> = {
    back: () => floor + back(phone, material, 400 - w / 2, top, w),
    pair: () =>
      shadow(400, top + h + 4, w * 1.15) +
      `<g transform="rotate(-7 400 ${H / 2})">${back(phone, material, 400 - w * 0.98, top + h * 0.03, w * 0.9)}</g>` +
      `<g transform="rotate(6 400 ${H / 2})">${back(phone, material, 400 + w * 0.02, top + h * 0.04, w * 0.94)}</g>`,
    camera: () => `<g transform="rotate(-14 400 ${H / 2})">${back(phone, material, 90, H * 0.24, 760)}</g>`,
    weave: () => {
      const big = TEXTURE[material].replace('id="t"', 'id="big" patternTransform="scale(5) rotate(32)"');
      return `<defs>${big}</defs><rect width="800" height="${H}" fill="${body}"/><rect width="800" height="${H}" fill="url(#big)"/><rect width="800" height="${H}" fill="url(#sheen)"/>`;
    },
    side: () => {
      const t = w * 0.13;
      return (
        shadow(400, top + h + 4, w * 0.3) +
        `<rect x="${400 - t / 2}" y="${top}" width="${t}" height="${h}" rx="${t * 0.45}" fill="url(#edge)"/><rect x="${400 + t * 0.32}" y="${top + h * 0.05}" width="${t * 0.42}" height="${h * 0.22}" rx="${t * 0.2}" fill="#1b1816"/>` +
        [0.24, 0.33, 0.43].map((p) => `<rect x="${400 - t * 0.2}" y="${top + h * p}" width="${t * 0.24}" height="${h * (p < 0.3 ? 0.045 : 0.075)}" rx="${t * 0.1}" fill="#8b8377"/>`).join('')
      );
    },
    // The inside, where the ring of magnets sits
    inside: () => {
      const r = w * 0.17;
      const cy = h * 0.56;
      return (
        floor +
        `<g transform="translate(${400 - w / 2} ${top})"><rect width="${w}" height="${h}" rx="${r}" fill="url(#body)"/><rect x="${w * 0.03}" y="${w * 0.03}" width="${w * 0.94}" height="${h - w * 0.06}" rx="${r - w * 0.03}" fill="#3b3733"/>` +
        `<rect x="${w * 0.055}" y="${w * 0.055}" width="${w * 0.89}" height="${w * 0.485}" rx="${w * 0.15}" fill="${dim}"/>` +
        `<circle cx="${w / 2}" cy="${cy}" r="${w * 0.27}" fill="none" stroke="#8f867a" stroke-width="${w * 0.055}" stroke-dasharray="${w * 0.083} ${w * 0.0113}"/><rect x="${w * 0.47}" y="${cy + w * 0.36}" width="${w * 0.06}" height="${w * 0.16}" rx="${w * 0.02}" fill="#8f867a"/><rect width="${w}" height="${h}" rx="${r}" fill="url(#sheen)"/></g>`
      );
    },
  };
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="${H}" viewBox="0 0 800 ${H}"><defs>` +
    `<linearGradient id="body" x2="1" y2="1"><stop stop-color="${edge}"/><stop offset=".45" stop-color="${body}"/><stop offset="1" stop-color="${deep}"/></linearGradient>` +
    `<linearGradient id="edge"><stop stop-color="${edge}"/><stop offset="1" stop-color="${deep}"/></linearGradient>` +
    `<linearGradient id="island" x2="1" y2="1"><stop stop-color="#3a3531"/><stop offset="1" stop-color="#1c1917"/></linearGradient>` +
    `<radialGradient id="glass" cx=".35" cy=".3"><stop stop-color="#4a5470"/><stop offset=".6" stop-color="#1b1c2a"/><stop offset="1" stop-color="#0a0a10"/></radialGradient>` +
    `<linearGradient id="sheen" x2="1" y2=".8"><stop stop-color="#fff" stop-opacity=".22"/><stop offset=".32" stop-color="#fff" stop-opacity=".05"/><stop offset=".33" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>` +
    `<radialGradient id="bg" cx=".32" cy=".2" r="1.05"><stop stop-color="${lit}"/><stop offset="1" stop-color="${dim}"/></radialGradient>` +
    `<radialGradient id="floor"><stop stop-color="#1d1712" stop-opacity=".5"/><stop offset="1" stop-color="#1d1712" stop-opacity="0"/></radialGradient>${TEXTURE[material]}</defs>` +
    `<rect width="800" height="${H}" fill="url(#bg)"/>${views[view]()}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
