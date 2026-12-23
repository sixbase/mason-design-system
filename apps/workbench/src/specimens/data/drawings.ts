/**
 * Sample "product photos" for the store pages: simple drawings in the brand's
 * stone tones, so a page can be judged as a shop instead of as grey boxes.
 * Self-contained SVG data URLs; nothing loads from the network.
 */
const g = (id: string, a: string, b: string, angle = 0) =>
  `<linearGradient id="${id}" gradientTransform="rotate(${angle})"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

const CASE = (x = 250, y = 190, w = 300, body = 'url(#dark)') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${w * 2.05}" rx="${w * 0.17}" fill="${body}"/>` +
  `<rect x="${x}" y="${y}" width="${w}" height="${w * 2.05}" rx="${w * 0.17}" fill="url(#weave)" opacity=".5"/>` +
  `<rect x="${x + w * 0.07}" y="${y + w * 0.07}" width="${w * 0.86}" height="${w * 0.42}" rx="${w * 0.12}" fill="#1b1816"/>` +
  [[0.21, 0.18], [0.21, 0.37], [0.4, 0.275]].map(([a, b]) => `<circle cx="${x + w * a!}" cy="${y + w * b!}" r="${w * 0.075}" fill="#0c0a09" stroke="#5c544b" stroke-width="${w * 0.014}"/>`).join('') +
  `<circle cx="${x + w * 0.8}" cy="${y + w * 0.18}" r="${w * 0.03}" fill="#d9d2c6"/>`;

const SHAPES = {
  tote: '<path d="M300 430V330q0-110 100-110t100 110v100" fill="none" stroke="#8d7c62" stroke-width="26"/><path d="M190 410h420l34 400q2 26-24 26H180q-26 0-24-26z" fill="url(#cream)"/><path d="M190 410h420l3 36H187z" fill="#000" opacity=".07"/><path d="M280 410v90m240-90v90" stroke="#8d7c62" stroke-width="26"/>',
  mug: '<path d="M540 460h40q90 0 90 100t-90 100h-50" fill="none" stroke="#6d6357" stroke-width="38"/><path d="M200 380h350v300q0 90-90 90H290q-90 0-90-90z" fill="url(#dark2)"/><path d="M200 380h350v120q-90 40-175 5t-175 20z" fill="#efe8db"/><ellipse cx="375" cy="380" rx="175" ry="32" fill="#d8cdbb"/><ellipse cx="375" cy="386" rx="152" ry="22" fill="#4a3526"/>',
  shirt: '<path d="M300 230l-150 80-60 220 95 30 35-90v360h360V470l35 90 95-30-60-220-150-80q-100 70-200 0z" fill="url(#cream)"/><path d="M300 230q100 70 200 0l-30-14q-70 40-140 0z" fill="#b9ab92"/><path d="M400 275v555" stroke="#a59880" stroke-width="5"/><g fill="#8d7c62"><circle cx="400" cy="360" r="8"/><circle cx="400" cy="460" r="8"/><circle cx="400" cy="560" r="8"/><circle cx="400" cy="660" r="8"/></g>',
  tee: '<path d="M290 260l-190 100 60 170 80-30v320h320V500l80 30 60-170-190-100q-110 90-220 0z" fill="url(#light)"/><path d="M290 260q110 90 220 0l-22-10q-88 66-176 0z" fill="#cfc4b1"/>',
  candle: '<path d="M400 330q-46-66 0-140 46 74 0 140z" fill="#e8a94c"/><path d="M400 322q-20-34 0-76 20 42 0 76z" fill="#fdf0cf"/><path d="M400 326v60" stroke="#342f2a" stroke-width="7"/><rect x="240" y="380" width="320" height="420" rx="34" fill="url(#amber)"/><rect x="240" y="380" width="320" height="70" rx="34" fill="#f3ead9"/><rect x="296" y="540" width="208" height="150" rx="6" fill="#f6f1e7"/><path d="M330 590h140m-110 36h80" stroke="#675f56" stroke-width="8"/>',
  beanie: '<path d="M190 640q-10-390 210-390t210 390z" fill="url(#dark2)"/><path d="M270 630q10-300 90-370m170 370q-10-300-90-370M400 250v380" stroke="#000" stroke-opacity=".16" stroke-width="12" fill="none"/><rect x="165" y="610" width="470" height="140" rx="36" fill="#6f6559"/><path d="M225 614v132m58-132v132m58-132v132m58-132v132m58-132v132m58-132v132m58-132v132" stroke="#000" stroke-opacity=".18" stroke-width="10"/>',
  wallet: '<rect x="150" y="330" width="500" height="360" rx="30" fill="url(#leather)"/><rect x="172" y="352" width="456" height="316" rx="18" fill="none" stroke="#e3c79c" stroke-opacity=".7" stroke-width="5" stroke-dasharray="16 11"/><path d="M470 450h180v120H470q-60 0-60-60t60-60z" fill="#7c4f2c"/><circle cx="476" cy="510" r="20" fill="#d8b36a"/>',
  throw: '<path d="M170 420q0-50 50-50h360q50 0 50 50v300H170z" fill="url(#light)"/><path d="M170 500h460M170 600h460" stroke="#b9a78a" stroke-width="22"/><path d="M170 540q230 60 460 0v180q-230 60-460 0z" fill="#e9dfcd"/><path d="M170 620q230 60 460 0" stroke="#8d7c62" stroke-width="20" fill="none"/><path d="M190 735v46m52-38v46m52-40v46m52-42v46m52-44v46m52-46v46m52-50v46m52-54v46m52-60v46" stroke="#d6c9b2" stroke-width="10"/>',
  bowl: '<path d="M140 470h520q-10 260-190 290H330q-180-30-190-290z" fill="url(#dark2)"/><ellipse cx="400" cy="470" rx="260" ry="62" fill="#e6dccb"/><ellipse cx="400" cy="480" rx="222" ry="44" fill="#a99a84"/><path d="M144 510q130 60 256 40t252-10" stroke="#efe8db" stroke-opacity=".5" stroke-width="14" fill="none"/>',
  key: '<circle cx="400" cy="360" r="110" fill="none" stroke="url(#brass)" stroke-width="26"/><rect x="366" y="450" width="68" height="330" rx="30" fill="url(#brass)"/><rect x="366" y="520" width="68" height="14" fill="#000" opacity=".16"/><rect x="366" y="552" width="68" height="14" fill="#000" opacity=".16"/><circle cx="400" cy="735" r="14" fill="#6b5122"/>',
  apron: '<path d="M310 300q-10-120 90-120t90 120" fill="none" stroke="#7a5636" stroke-width="18"/><path d="M300 290h200l20 170q60 30 90 80v300H190V540q30-50 90-80z" fill="url(#cream)"/><path d="M190 545H90m520 0h100" stroke="#7a5636" stroke-width="18"/><rect x="290" y="600" width="220" height="130" rx="8" fill="#000" fill-opacity=".07" stroke="#8d7c62" stroke-width="4"/><path d="M400 600v130" stroke="#8d7c62" stroke-width="4"/>',
  notebook: '<rect x="222" y="242" width="390" height="540" rx="14" fill="#f6f1e7"/><rect x="205" y="230" width="390" height="540" rx="18" fill="url(#cork)"/><g fill="#7a5a34" opacity=".45"><circle cx="280" cy="310" r="6"/><circle cx="410" cy="350" r="8"/><circle cx="520" cy="290" r="5"/><circle cx="330" cy="470" r="7"/><circle cx="470" cy="520" r="6"/><circle cx="290" cy="640" r="8"/><circle cx="420" cy="690" r="5"/></g><rect x="530" y="230" width="18" height="540" fill="#342f2a"/>',
  case: CASE(),
  'case-side': '<rect x="372" y="180" width="56" height="640" rx="26" fill="url(#dark)"/><rect x="420" y="225" width="22" height="130" rx="10" fill="#1b1816"/><rect x="366" y="380" width="10" height="70" rx="5" fill="#847d73"/>',
  'case-detail': CASE(110, 260, 760),
  'case-pair': CASE(150, 230, 250, 'url(#dark2)') + CASE(400, 270, 250),
  leaf: '<path d="M400 830V430" stroke="#5d6a4c" stroke-width="14"/><path d="M400 560q-190-20-200-230 200 10 200 230z" fill="#7d8a68"/><path d="M400 480q10-210 200-230 0 220-200 230z" fill="#93a07c"/><path d="M400 720q-150 0-170-160 160 0 170 160z" fill="#6b785a"/>',
  spool: '<rect x="250" y="250" width="300" height="70" rx="20" fill="#a8845a"/><rect x="250" y="690" width="300" height="70" rx="20" fill="#a8845a"/><rect x="285" y="320" width="230" height="370" fill="url(#cream)"/><path d="M285 360l230 26m-230 24l230 26m-230 24l230 26m-230 24l230 26m-230 24l230 26m-230 24l230 26" stroke="#a59880" stroke-width="6"/>',
} as const;

export type DrawingName = keyof typeof SHAPES;

/** A drawing on a softly lit backdrop. `ratio` is height ÷ width of an 800-wide picture. */
export function makeDrawing(name: DrawingName, backdrop: string, ratio = 1.25): string {
  const h = Math.round(800 * ratio);
  // Shapes are drawn on an 800 × 1000 sheet; shorter pictures scale them to fit
  const k = Math.min(1, h / 1000);
  const place = name === 'case-detail' ? '' : `transform="translate(${400 - 400 * k * 0.82} ${h / 2 - 510 * k * 0.82}) scale(${k * 0.82})"`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="${h}" viewBox="0 0 800 ${h}"><defs>` +
    g('cream', '#efe5d2', '#cdbd9f', 60) + g('light', '#faf6ee', '#ddd2bf', 60) + g('dark', '#4a433c', '#211d1a', 60) + g('dark2', '#8b8073', '#5a5046', 60) +
    g('leather', '#a9713f', '#7a4b28', 60) + g('amber', '#c98f45', '#8a5a22', 60) + g('brass', '#ecd08c', '#a57c33', 60) + g('cork', '#d3a970', '#b38750', 60) +
    `<radialGradient id="lit" cx=".35" cy=".25" r=".95"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#3a2f22" stop-opacity=".14"/></radialGradient>` +
    `<radialGradient id="floor"><stop offset="0" stop-color="#2a2119" stop-opacity=".38"/><stop offset="1" stop-color="#2a2119" stop-opacity="0"/></radialGradient>` +
    `<pattern id="weave" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#fff" fill-opacity=".12"/><rect x="7" y="7" width="7" height="7" fill="#fff" fill-opacity=".12"/></pattern></defs>` +
    `<rect width="800" height="${h}" fill="${backdrop}"/><rect width="800" height="${h}" fill="url(#lit)"/>` +
    `<g ${place}>${name === 'case-detail' ? '' : '<ellipse cx="400" cy="815" rx="330" ry="46" fill="url(#floor)"/>'}${SHAPES[name]}</g></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
