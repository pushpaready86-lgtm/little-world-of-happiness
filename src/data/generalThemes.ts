import type { GeneralThemePalette } from '../types';
import { getNameSeed, normalizeName } from './nameRules';

export const GENERAL_THEME_PALETTES: readonly GeneralThemePalette[] = Object.freeze([
  {
    id: 'aurora-violet',
    name: 'Aurora Violet',
    skyTop: 0x261a4c,
    skyBottom: 0x7c5ca8,
    accentHex: '#9d72d6',
    secondaryHex: '#f5b8e1',
    particleHex: '#f7d9ff',
    gradientCss: 'linear-gradient(160deg, #ede9fe 0%, #ddd6fe 45%, #c4b5fd 100%)',
    badgeTextColor: '#4c1d95',
    cardTintCss: 'rgba(245, 240, 255, 0.84)',
    wishAccent: 'May shimmering aurora-like calm brighten every chapter of your 2027.',
  },
  {
    id: 'golden-dawn',
    name: 'Golden Dawn',
    skyTop: 0x3b2748,
    skyBottom: 0xd99b52,
    accentHex: '#d98f3a',
    secondaryHex: '#ffe3a3',
    particleHex: '#fff0c2',
    gradientCss: 'linear-gradient(160deg, #fff7ed 0%, #fde6c4 48%, #f8d4a4 100%)',
    badgeTextColor: '#7c3f10',
    cardTintCss: 'rgba(255, 250, 240, 0.86)',
    wishAccent: 'May every sunrise in 2027 greet you with warmth, clarity, and optimism.',
  },
  {
    id: 'rose-dusk',
    name: 'Rose Dusk',
    skyTop: 0x3c1f3d,
    skyBottom: 0xc97395,
    accentHex: '#c7618a',
    secondaryHex: '#ffd1e3',
    particleHex: '#ffe0ec',
    gradientCss: 'linear-gradient(160deg, #fff1f5 0%, #fbd5e3 48%, #f4bfd6 100%)',
    badgeTextColor: '#831843',
    cardTintCss: 'rgba(255, 244, 248, 0.86)',
    wishAccent: 'May gentle laughter and rosy moments color your whole year ahead.',
  },
  {
    id: 'celestial-teal',
    name: 'Celestial Teal',
    skyTop: 0x163244,
    skyBottom: 0x4b9da8,
    accentHex: '#2f8a98',
    secondaryHex: '#bcecf2',
    particleHex: '#d9faff',
    gradientCss: 'linear-gradient(160deg, #ecfeff 0%, #cffafe 48%, #b3e8f0 100%)',
    badgeTextColor: '#134e5e',
    cardTintCss: 'rgba(240, 253, 255, 0.86)',
    wishAccent: 'May 2027 bring refreshing horizons, serenity, and bright new paths.',
  },
]);

/**
 * Selects a deterministic theme palette for any General Branch name
 * so different names (e.g., Bindu vs. Ananya vs. Priya) feel distinctly styled.
 */
export function getGeneralThemeForName(name: string): GeneralThemePalette {
  const seed = getNameSeed(normalizeName(name));
  return GENERAL_THEME_PALETTES[seed % GENERAL_THEME_PALETTES.length];
}
