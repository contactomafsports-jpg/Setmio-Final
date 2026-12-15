import React from 'react';
import { TenantBranding } from '../types/database';

function parseHex(hex?: string): [number, number, number] | null {
  const clean = (hex || '').replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export function getLuminance(hex?: string): number {
  const rgb = parseHex(hex);
  if (!rgb) return 0.5;
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(rgb[0]) + 0.7152 * toLinear(rgb[1]) + 0.0722 * toLinear(rgb[2]);
}

function mixHex(hexA: string, hexB: string, weightA: number): string {
  const a = parseHex(hexA);
  const b = parseHex(hexB);
  if (!a || !b) return hexA;
  const w = Math.max(0, Math.min(1, weightA));
  const r = Math.round(a[0] * w + b[0] * (1 - w));
  const g = Math.round(a[1] * w + b[1] * (1 - w));
  const bl = Math.round(a[2] * w + b[2] * (1 - w));
  return `#${[r, g, bl].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/**
 * Computes accessible foreground contrast text color ('#0B1A2D' dark ink or '#FFFFFF' light ink)
 * for any hex background color using WCAG relative luminance.
 */
export function getContrastTextColor(hex?: string): '#0B1A2D' | '#FFFFFF' {
  const rgb = parseHex(hex);
  if (!rgb) return '#0B1A2D';
  return getLuminance(hex) > 0.36 ? '#0B1A2D' : '#FFFFFF';
}

export function hexToRgba(hex: string, alpha: number): string {
  const rgb = parseHex(hex);
  if (!rgb) return `rgba(11, 26, 45, ${alpha})`;
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

/**
 * Derives a 2-3 letter monogram from a club's shortName or full name,
 * avoiding hardcoded 'PÁD' fallbacks on white-label portals.
 */
export function getClubMonogram(name?: string, shortName?: string): string {
  const source = (shortName || name || 'CL').trim();
  const rawWords = source
    .split(/[\s\-—·.,/]+/)
    .map((w) => w.trim())
    .filter(Boolean);
  const stopWords = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'y', 'e', '&']);
  const meaningful = rawWords.filter((w) => !stopWords.has(w.toLowerCase()));
  const words = meaningful.length > 0 ? meaningful : rawWords;
  if (words.length >= 2) {
    return words
      .slice(0, 3)
      .map((w) => w[0])
      .join('')
      .toUpperCase();
  }
  const single = words[0] || 'CL';
  return single.slice(0, Math.min(3, single.length)).toUpperCase();
}

export function getClubFontStack(font?: TenantBranding['fontFamily']): {
  body: string;
  heading: string;
} {
  switch (font) {
    case 'manrope':
      return {
        body: "'Manrope', 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif",
        heading: "'Manrope', 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif",
      };
    case 'outfit':
      return {
        body: "'Outfit', 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif",
        heading: "'Outfit', 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif",
      };
    case 'oswald':
      return {
        body: "'Plus Jakarta Sans', 'Manrope', ui-sans-serif, system-ui, sans-serif",
        heading: "'Oswald', 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif",
      };
    case 'plus-jakarta':
    default:
      return {
        body: "'Plus Jakarta Sans', 'Manrope', ui-sans-serif, system-ui, sans-serif",
        heading: "'Plus Jakarta Sans', 'Manrope', ui-sans-serif, system-ui, sans-serif",
      };
  }
}

/**
 * Generates CSS custom properties for White-Label Club sites with safe contrast
 * in both light and dark modes for any club-chosen primary/secondary/accent colors.
 */
export function getClubThemeCssVars(branding?: TenantBranding): React.CSSProperties {
  const primary = parseHex(branding?.primaryColor) ? branding!.primaryColor : '#0B1A2D';
  const secondary = parseHex(branding?.secondaryColor) ? branding!.secondaryColor : primary;
  const accent = parseHex(branding?.accentColor) ? branding!.accentColor : '#B7F229';

  const primaryInk = getContrastTextColor(primary);
  const secondaryInk = getContrastTextColor(secondary);
  const accentInk = getContrastTextColor(accent);

  const primaryLum = getLuminance(primary);
  const secondaryLum = getLuminance(secondary);
  const accentLum = getLuminance(accent);

  // Dark brand container color (used for dark heroes / featured club banners / footer)
  const brandDark =
    primaryLum <= 0.24 ? primary : secondaryLum <= 0.24 ? secondary : mixHex(primary, '#071220', 0.28);

  // Accessible emphasis color on light surfaces (white / #F8FAFC)
  const lightCandidate =
    primaryLum <= 0.34 ? primary : secondaryLum <= 0.34 ? secondary : accentLum <= 0.34 ? accent : primary;
  const emphasisLight =
    getLuminance(lightCandidate) <= 0.18
      ? lightCandidate
      : mixHex(lightCandidate, '#0B1A2D', 0.72);

  // Accessible emphasis color on dark surfaces (#0B1A2D / #0E2239 / #071220)
  const darkCandidate =
    accentLum >= 0.34 ? accent : primaryLum >= 0.34 ? primary : secondaryLum >= 0.34 ? secondary : accent;
  const emphasisDark =
    getLuminance(darkCandidate) >= 0.34
      ? darkCandidate
      : mixHex(darkCandidate, '#FFFFFF', 0.58);

  const fontStack = getClubFontStack(branding?.fontFamily);

  return {
    fontFamily: fontStack.body,
    '--color-primary': primary,
    '--color-secondary': secondary,
    '--color-accent': accent,
    '--club-primary': primary,
    '--club-primary-ink': primaryInk,
    '--club-secondary': secondary,
    '--club-secondary-ink': secondaryInk,
    '--club-accent': accent,
    '--club-accent-ink': accentInk,
    '--club-brand-dark': brandDark,
    '--club-brand-card': mixHex(brandDark, '#FFFFFF', 0.92),
    '--club-brand-border': mixHex(brandDark, '#FFFFFF', 0.84),
    '--club-emphasis-light': emphasisLight,
    '--club-emphasis-dark': emphasisDark,
    '--club-tint': hexToRgba(primary, 0.08),
    '--club-accent-tint': hexToRgba(accent, 0.18),
  } as React.CSSProperties;
}

