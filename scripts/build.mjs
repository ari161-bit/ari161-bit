// Generates the profile banner and project cards as self-contained SVGs.
// Fonts are embedded (Instrument Serif, SIL OFL 1.1), because GitHub renders
// README images without loading web fonts.
//
//   node scripts/build.mjs

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root));
const write = (p, s) => { writeFileSync(new URL(p, root), s); console.log('wrote', p, `${(s.length / 1024).toFixed(1)} KB`); };
mkdirSync(new URL('assets/cards/', root), { recursive: true });

const fontRegular = read('assets/fonts/regular.woff2').toString('base64');
const fontItalic = read('assets/fonts/italic.woff2').toString('base64');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const THEMES = {
  dark: {
    bg: '#0b0b0c', card: '#101012', fg: '#f2efe9', dim: '#a19d94', faint: '#66635d',
    line: 'rgba(242,239,233,0.09)', gold: '#d8b46a', glow: 0.16,
  },
  light: {
    bg: '#faf8f4', card: '#ffffff', fg: '#1b1a17', dim: '#5f5b53', faint: '#8f8a80',
    line: 'rgba(27,26,23,0.1)', gold: '#9a6b1f', glow: 0.12,
  },
};

const SANS = "Inter, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";

const fontFace = (italic) => `
    @font-face { font-family: 'Instrument Serif'; font-style: normal; src: url(data:font/woff2;base64,${fontRegular}) format('woff2'); }${italic ? `
    @font-face { font-family: 'Instrument Serif'; font-style: italic; src: url(data:font/woff2;base64,${fontItalic}) format('woff2'); }` : ''}`;

// Deterministic pseudo-random numbers so builds are reproducible.
const rand = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------------------------------------------------------- banner

function banner(t) {
  const W = 1600;
  const H = 540;
  const lines = [];
  for (let i = 0; i < 22; i++) {
    const y = 40 + i * 22 + rand(i) * 10;
    const a = (rand(i + 50) - 0.5) * 160;
    const b = (rand(i + 90) - 0.5) * 200;
    const c = (rand(i + 130) - 0.5) * 120;
    const d = `M-40 ${y.toFixed(1)} C 520 ${(y + a).toFixed(1)}, 1060 ${(y + b).toFixed(1)}, 1660 ${(y + c).toFixed(1)}`;
    const op = (0.05 + rand(i + 7) * 0.1).toFixed(3);
    const dur = (16 + rand(i + 21) * 18).toFixed(1);
    const delay = (-rand(i + 33) * 30).toFixed(1);
    lines.push(`<path d="${d}" class="base" stroke-opacity="${op}"/>`);
    if (i % 2 === 0) lines.push(`<path d="${d}" class="streak" style="animation-duration:${dur}s;animation-delay:${delay}s"/>`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="ari161-bit: software for the moments people wait, buy, learn and talk.">
  <style>${fontFace(true)}
    .serif { font-family: 'Instrument Serif', 'Iowan Old Style', Georgia, serif; }
    .mono { font-family: ${MONO}; }
    .base { fill: none; stroke: ${t.gold}; stroke-width: 1; }
    .streak { fill: none; stroke: ${t.gold}; stroke-width: 1.4; stroke-opacity: 0.55; stroke-linecap: round;
      stroke-dasharray: 160 1840; stroke-dashoffset: 2000; animation: flow linear infinite; }
    @keyframes flow { to { stroke-dashoffset: 0; } }
    @media (prefers-reduced-motion: reduce) { .streak { animation: none; stroke-opacity: 0; } }
  </style>
  <defs>
    <linearGradient id="fade" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/>
      <stop offset="0.38" stop-color="#fff" stop-opacity="0.15"/>
      <stop offset="0.75" stop-color="#fff" stop-opacity="1"/>
    </linearGradient>
    <mask id="m"><rect width="${W}" height="${H}" fill="url(#fade)"/></mask>
    <radialGradient id="glow" cx="0.86" cy="0.1" r="0.7">
      <stop offset="0" stop-color="${t.gold}" stop-opacity="${t.glow}"/>
      <stop offset="1" stop-color="${t.gold}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="frame"><rect width="${W}" height="${H}" rx="28"/></clipPath>
  </defs>
  <g clip-path="url(#frame)">
    <rect width="${W}" height="${H}" fill="${t.bg}"/>
    <rect width="${W}" height="${H}" fill="url(#glow)"/>
    <g mask="url(#m)">${lines.join('')}</g>
  </g>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="28" fill="none" stroke="${t.line}"/>

  <text x="88" y="98" class="mono" font-size="18" letter-spacing="4" fill="${t.fg}">ARI161-BIT</text>
  <text x="${W - 88}" y="98" class="mono" font-size="18" letter-spacing="4" fill="${t.faint}" text-anchor="end">FULL-STACK PRODUCT ENGINEER</text>

  <text x="82" y="282" class="serif" font-size="100" letter-spacing="-2" fill="${t.fg}">Software for the moments</text>
  <text x="82" y="384" class="serif" font-size="100" letter-spacing="-2" font-style="italic" fill="${t.gold}">people wait, buy, learn and talk.</text>

  <line x1="88" x2="${W - 88}" y1="440" y2="440" stroke="${t.line}"/>
  <text x="88" y="486" class="mono" font-size="17" letter-spacing="2.4" fill="${t.dim}">NEXT.JS · REACT · TYPESCRIPT · NODE · POSTGRES · SUPABASE · WEBGL</text>
  <text x="${W - 88}" y="486" class="mono" font-size="17" letter-spacing="2.4" fill="${t.faint}" text-anchor="end">SELECTED WORK BELOW</text>
</svg>
`;
}

// ---------------------------------------------------------------- cards

const PROJECTS = [
  {
    slug: 'tidal', name: 'Tidal', kind: 'WebGL2 · Generative', live: true,
    accent: { dark: '#62d8c4', light: '#1f8a79' },
    desc: ['A quarter-million particles on a curl-noise', 'current, simulated entirely on the GPU.'],
    stack: 'GLSL · TRANSFORM FEEDBACK · ZERO DEPS',
  },
  {
    slug: 'strata', name: 'Strata', kind: 'Web Component · Library', live: true,
    accent: { dark: '#d8b46a', light: '#9a6b1f' },
    desc: ['A ⌘K command palette in one custom element:', 'fuzzy ranking, nested pages, full a11y.'],
    stack: 'CUSTOM ELEMENTS · NODE:TEST · 8 KB GZIP',
  },
  {
    slug: 'brightpath', name: 'Brightpath', kind: 'EdTech · Accessibility', live: true,
    accent: { dark: '#8fb3ff', light: '#3a5fb0' },
    desc: ['Learning that adapts to students with dyslexia,', 'and the teachers, parents and schools around them.'],
    stack: 'NEXT.JS · TYPESCRIPT · SUPABASE · SHADCN/UI',
  },
  {
    slug: 'queueless', name: 'Queueless', kind: 'SaaS · Operations', live: true,
    accent: { dark: '#ff7a5c', light: '#c2462a' },
    desc: ['Digital queues for clinics and salons: take a', 'token, get notified when it is your turn.'],
    stack: 'REACT · VITE · EXPRESS · SUPABASE',
  },
  {
    slug: 'lumera', name: 'LUMÉRA', kind: 'Commerce · Full stack', live: true,
    accent: { dark: '#e6c38f', light: '#94672a' },
    desc: ['A luxury candle storefront with its own API,', 'Postgres schema and admin dashboard.'],
    stack: 'REACT · TAILWIND · EXPRESS · SUPABASE',
  },
  {
    slug: 'earthscape', name: 'EarthScape', kind: 'Data · Climate', live: true,
    accent: { dark: '#86c79a', light: '#2f7a48' },
    desc: ['Climate monitoring with Hadoop MapReduce,', 'ML forecasts and a role-based dashboard.'],
    stack: 'DJANGO · HADOOP · SCIKIT-LEARN',
  },
  {
    slug: 'feekiller', name: 'FeeKiller', kind: 'Consumer · Computer vision', live: true,
    accent: { dark: '#f4c95d', light: '#9a7414' },
    desc: ['Upload a delivery-app receipt; get the markup,', 'the direct restaurant link and a refund script.'],
    stack: 'NEXT.JS · VISION · SUPABASE · TAILWIND',
  },
  {
    slug: 'archestra', name: 'Usage Limits', kind: 'Open source · Prototype', live: true,
    accent: { dark: '#9ec5d6', light: '#3d6f85' },
    desc: ['Usage-limit visibility for an MCP gateway chat:', 'live limit bar, threshold alerts, error card.'],
    stack: 'NEXT.JS · TYPESCRIPT · MCP · RATE LIMITS',
  },
];

function card(p, i, t, mode) {
  const W = 800;
  const H = 400;
  const accent = p.accent[mode];
  const num = String(i + 1).padStart(2, '0');
  const pill = p.live ? 'LIVE DEMO' : 'SOURCE';
  const pillW = pill.length * 10 + 38;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(`${p.name}: ${p.desc.join(' ')}`)}">
  <style>${fontFace(false)}
    .serif { font-family: 'Instrument Serif', 'Iowan Old Style', Georgia, serif; }
    .sans { font-family: ${SANS}; }
    .mono { font-family: ${MONO}; }
  </style>
  <defs>
    <radialGradient id="g" cx="1" cy="0" r="0.9">
      <stop offset="0" stop-color="${accent}" stop-opacity="${t.glow}"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="c"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="24"/></clipPath>
  </defs>
  <g clip-path="url(#c)">
    <rect width="${W}" height="${H}" fill="${t.card}"/>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    <g fill="none" stroke="${accent}" stroke-opacity="0.22">
      <circle cx="${W}" cy="0" r="150"/><circle cx="${W}" cy="0" r="215"/><circle cx="${W}" cy="0" r="280" stroke-opacity="0.12"/>
    </g>
  </g>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="24" fill="none" stroke="${t.line}" stroke-width="2"/>

  <text x="52" y="76" class="mono" font-size="17" letter-spacing="2.6" fill="${accent}">${num}  ·  ${esc(p.kind.toUpperCase())}</text>
  <g transform="translate(${W - 52 - pillW} 50)">
    <rect width="${pillW}" height="40" rx="20" fill="${t.card}" stroke="${t.line}" stroke-width="1.5"/>
    <text x="${pillW / 2}" y="26" class="mono" font-size="15" letter-spacing="1.5" fill="${t.fg}" text-anchor="middle">${pill}</text>
  </g>

  <text x="48" y="190" class="serif" font-size="78" letter-spacing="-1.5" fill="${t.fg}">${esc(p.name)}</text>
  <text x="52" y="248" class="sans" font-size="23" fill="${t.dim}">${esc(p.desc[0])}</text>
  <text x="52" y="282" class="sans" font-size="23" fill="${t.dim}">${esc(p.desc[1])}</text>

  <line x1="52" x2="${W - 52}" y1="320" y2="320" stroke="${t.line}" stroke-width="1.5"/>
  <text x="52" y="362" class="mono" font-size="16" letter-spacing="2" fill="${t.faint}">${esc(p.stack)}</text>
  <text x="${W - 52}" y="362" class="mono" font-size="18" fill="${accent}" text-anchor="end">→</text>
</svg>
`;
}

for (const [mode, t] of Object.entries(THEMES)) {
  write(`assets/header-${mode}.svg`, banner(t));
  PROJECTS.forEach((p, i) => write(`assets/cards/${p.slug}-${mode}.svg`, card(p, i, t, mode)));
}
