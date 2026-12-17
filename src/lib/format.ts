/**
 * Utilidades de formato numérico, moneda y fechas en español (es-ES).
 * - Números/importes con separación de miles (.) y decimales (,) vía Intl.NumberFormat('es-ES').
 * - Fechas en formato dd/mm/aaaa y horas en formato 24 h.
 * - Cantidades con separación garantizada entre cifra y etiqueta.
 */

function formatSpanishGrouped(value: number, decimals = 2): string {
  const safeNum = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('es-ES', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: 'always',
  } as unknown as Intl.NumberFormatOptions).format(safeNum);
}

export function formatEuro(amount: number | string | null | undefined, decimals = 2): string {
  const num = typeof amount === 'string' ? parseFloat(amount.replace(/[^\d.-]/g, '')) : Number(amount ?? 0);
  return `${formatSpanishGrouped(num, decimals)}\u00A0€`;
}

export function formatNumberEs(value: number | string | null | undefined, decimals = 2): string {
  const num = typeof value === 'string' ? parseFloat(value) : Number(value ?? 0);
  return formatSpanishGrouped(num, decimals);
}

export function formatLevelEs(level: number | string | null | undefined, decimals = 2): string {
  const raw = typeof level === 'string' ? level.replace(',', '.') : level;
  const num = typeof raw === 'string' ? parseFloat(raw) : Number(raw ?? 0);
  const safeNum = Number.isFinite(num) ? num : 0;
  return formatSpanishGrouped(safeNum, decimals);
}

export function formatIntegerEs(value: number | string | null | undefined): string {
  const num = typeof value === 'string' ? parseFloat(value) : Number(value ?? 0);
  const safeInt = Number.isFinite(num) ? Math.round(num) : 0;
  return formatSpanishGrouped(safeInt, 0);
}

export function formatQuantity(count: number, singular: string, plural?: string): string {
  const safeCount = Number.isFinite(count) ? count : 0;
  const label = safeCount === 1 ? singular : (plural || `${singular}s`);
  return `${formatIntegerEs(safeCount)} ${label}`;
}

export function formatRatioQuantity(
  current: number,
  total: number,
  singular: string,
  plural?: string
): string {
  const safeCurrent = Number.isFinite(current) ? current : 0;
  const safeTotal = Number.isFinite(total) ? total : 0;
  const label = safeTotal === 1 ? singular : (plural || `${singular}s`);
  return `${formatIntegerEs(safeCurrent)} de ${formatIntegerEs(safeTotal)} ${label}`;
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

export function formatDateDdMmYyyy(isoOrDate: string | Date | null | undefined): string {
  if (!isoOrDate) return '—';
  if (isoOrDate instanceof Date) {
    if (Number.isNaN(isoOrDate.getTime())) return '—';
    const d = String(isoOrDate.getDate()).padStart(2, '0');
    const m = String(isoOrDate.getMonth() + 1).padStart(2, '0');
    const y = isoOrDate.getFullYear();
    return `${d}/${m}/${y}`;
  }
  const raw = String(isoOrDate).trim();
  const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
  }
  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) {
    const d = String(parsed.getDate()).padStart(2, '0');
    const m = String(parsed.getMonth() + 1).padStart(2, '0');
    const y = parsed.getFullYear();
    return `${d}/${m}/${y}`;
  }
  return raw;
}

export function formatTime24h(isoOrTime: string | Date | null | undefined, includeSuffix = false): string {
  if (!isoOrTime) return '—';
  let hm = '';
  if (isoOrTime instanceof Date) {
    if (Number.isNaN(isoOrTime.getTime())) return '—';
    hm = isoOrTime.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: false });
  } else {
    const raw = String(isoOrTime).trim();
    const timeMatch = raw.match(/(?:T|^)(\d{2}:\d{2})/);
    if (timeMatch) {
      hm = timeMatch[1];
    } else {
      const parsed = new Date(raw);
      if (!Number.isNaN(parsed.getTime())) {
        hm = parsed.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: false });
      } else {
        hm = raw.slice(0, 5);
      }
    }
  }
  return includeSuffix ? `${hm} h` : hm;
}

export function formatDateTimeDdMmYyyy24h(isoOrDate: string | Date | null | undefined): string {
  if (!isoOrDate) return '—';
  const datePart = formatDateDdMmYyyy(isoOrDate);
  const timePart = formatTime24h(isoOrDate, true);
  if (datePart === '—') return '—';
  if (timePart === '—') return datePart;
  return `${datePart} · ${timePart}`;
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
