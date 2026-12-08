/**
 * Utilidades de formato numérico, moneda y fechas relativas a HOY en español (es-ES).
 */

export function formatEuro(amount: number | string | null | undefined, decimals = 2): string {
  const num = typeof amount === 'string' ? parseFloat(amount.replace(/[^\d.-]/g, '')) : Number(amount ?? 0);
  const safeNum = Number.isFinite(num) ? num : 0;
  return `${safeNum.toLocaleString('es-ES', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })} €`;
}

export function formatNumberEs(value: number | string | null | undefined, decimals = 2): string {
  const num = typeof value === 'string' ? parseFloat(value) : Number(value ?? 0);
  const safeNum = Number.isFinite(num) ? num : 0;
  return safeNum.toLocaleString('es-ES', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function getTodayIso(): string {
  return getRelativeIsoDate(0);
}

export function getRelativeIsoDate(offsetDays: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function isSameIsoDate(isoDateTime: string | undefined, targetIso: string): boolean {
  if (!isoDateTime || !targetIso) return false;
  return isoDateTime.slice(0, 10) === targetIso;
}

export function formatDateEsShort(isoOrDateTime: string): string {
  const iso = isoOrDateTime.slice(0, 10);
  const today = getRelativeIsoDate(0);
  const yesterday = getRelativeIsoDate(-1);
  const tomorrow = getRelativeIsoDate(1);
  if (iso === today) return 'Hoy';
  if (iso === yesterday) return 'Ayer';
  if (iso === tomorrow) return 'Mañana';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const dateObj = new Date(y, m - 1, d, 12, 0, 0);
  return dateObj.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}

export function formatDateEsLong(isoOrDateTime: string): string {
  const iso = isoOrDateTime.slice(0, 10);
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const dateObj = new Date(y, m - 1, d, 12, 0, 0);
  return dateObj.toLocaleDateString('es-ES', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}
