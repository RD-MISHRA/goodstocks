// Central palette — Groww-inspired light theme. Single source of truth so the
// whole app stays visually consistent.
export const colors = {
  pageBg: '#f7f7f9',
  surface: '#ffffff',
  surfaceAlt: '#fbfbfc',
  rowEven: '#ffffff',
  rowOdd: '#ffffff',
  border: '#ededed',
  borderStrong: '#e0e0e3',
  grid: '#f0f0f2',
  text: '#1b1b28',
  textMuted: '#7c7e8c',
  up: '#00b386',
  down: '#eb5b3c',
  upSoft: 'rgba(0,179,134,0.10)',
  downSoft: 'rgba(235,91,60,0.10)',
  chipBg: '#f4f4f6',
  accent: '#00d09c',
  accentText: '#ffffff',
  link: '#5367ff',
} as const;

export const mono = '"JetBrains Mono", monospace';

// Deterministic avatar background for a stock's logo circle (Groww shows a
// colored logo tile per company; we don't have real logos, so derive one).
const AVATAR_PALETTE = [
  '#5367ff', '#00b386', '#eb5b3c', '#f5a623', '#8e44ad',
  '#0aa5c4', '#e84393', '#2d98da', '#e67e22', '#16a085',
];

export function avatarColor(key: string): string {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}
