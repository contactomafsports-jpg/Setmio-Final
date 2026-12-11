import { TenantBranding } from '../types/database';

/**
 * Computes accessible foreground contrast text color ('#0B1A2D' dark ink or '#FFFFFF' light ink)
 * for any hex background color using WCAG relative luminance.
 */
export function getContrastTextColor(hex?: string): '#0B1A2D' | '#FFFFFF' {
  const clean = (hex || '').replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return '#0B1A2D';
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const lum = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return lum > 0.42 ? '#0B1A2D' : '#FFFFFF';
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = (hex || '').replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return `rgba(11, 26, 45, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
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
