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

export interface RelativeMonthMeta {
  year: number;
  monthIndex: number; // 0-11
  monthNumber: string; // '01'-'12'
  isoPrefix: string; // 'YYYY-MM'
  monthNameEs: string; // 'enero'
  monthShortEs: string; // 'ene'
  labelEs: string; // 'Enero 2027'
  firstDayIso: string; // 'YYYY-MM-01'
  lastDayIso: string; // 'YYYY-MM-31'
  daysInMonth: number;
}

export function getRelativeMonthMeta(offsetMonths = 0): RelativeMonthMeta {
  const base = new Date();
  const d = new Date(base.getFullYear(), base.getMonth() + offsetMonths, 1, 12, 0, 0);
  const year = d.getFullYear();
  const monthIndex = d.getMonth();
  const monthNumber = String(monthIndex + 1).padStart(2, '0');
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const rawMonthName = d.toLocaleDateString('es-ES', { month: 'long' }).replace(/\.$/, '');
  const monthShortEs = d.toLocaleDateString('es-ES', { month: 'short' }).replace(/\.$/, '');
  const capitalized = rawMonthName.charAt(0).toUpperCase() + rawMonthName.slice(1);
  return {
    year,
    monthIndex,
    monthNumber,
    isoPrefix: `${year}-${monthNumber}`,
    monthNameEs: rawMonthName,
    monthShortEs,
    labelEs: `${capitalized} ${year}`,
    firstDayIso: `${year}-${monthNumber}-01`,
    lastDayIso: `${year}-${monthNumber}-${String(daysInMonth).padStart(2, '0')}`,
    daysInMonth,
  };
}

export function getRelativeTimeSlotFromNow(
  minutesAgo: number
): { dateIso: string; dateLabel: string; timeHm: string } {
  const d = new Date(Date.now() - Math.max(0, minutesAgo) * 60_000);
  const todayIso = getRelativeIsoDate(0);
  const yesterdayIso = getRelativeIsoDate(-1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const dateIso = `${y}-${m}-${day}`;
  const timeHm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const dateLabel =
    dateIso === todayIso ? 'Hoy' : dateIso === yesterdayIso ? 'Ayer' : formatDateEsShort(dateIso);
  return { dateIso, dateLabel, timeHm };
}

export function parseLocalDateTimeMs(dateIso: string, timeHm = '00:00'): number {
  const [y, m, d] = (dateIso || '').slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return NaN;
  const cleanHm = (timeHm || '00:00').trim().slice(0, 5);
  const [hh, mm] = cleanHm.split(':').map(Number);
  return new Date(
    y,
    m - 1,
    d,
    Number.isFinite(hh) ? hh : 0,
    Number.isFinite(mm) ? mm : 0,
    0,
    0
  ).getTime();
}

export type TemporalPhase = 'upcoming' | 'in_progress' | 'completed';

export function getTemporalPhase(
  dateIso: string,
  startHm: string,
  durationMinutes = 60,
  nowMs: number = Date.now()
): TemporalPhase {
  const startMs = parseLocalDateTimeMs(dateIso, startHm);
  if (!Number.isFinite(startMs)) return 'upcoming';
  const endMs = startMs + Math.max(1, durationMinutes) * 60_000;
  if (nowMs < startMs) return 'upcoming';
  if (nowMs < endMs) return 'in_progress';
  return 'completed';
}

export function formatDateShortWithYearEs(isoDate: string): string {
  const clean = (isoDate || '').slice(0, 10);
  const [y, m, d] = clean.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(y, m - 1, d, 12, 0, 0);
  const monthShort = dt.toLocaleDateString('es-ES', { month: 'short' }).replace(/\.$/, '');
  return `${d} ${monthShort} ${y}`;
}

export function formatDateRangeEsShort(startIso: string, endIso: string): string {
  const [sy, sm, sd] = (startIso || '').slice(0, 10).split('-').map(Number);
  const [ey, em, ed] = (endIso || '').slice(0, 10).split('-').map(Number);
  if (!sy || !sm || !sd) return startIso;
  if (!ey || !em || !ed || (sy === ey && sm === em && sd === ed)) {
    return formatDateShortWithYearEs(startIso);
  }
  const startDt = new Date(sy, sm - 1, sd, 12, 0, 0);
  const endDt = new Date(ey, em - 1, ed, 12, 0, 0);
  const sMonth = startDt.toLocaleDateString('es-ES', { month: 'short' }).replace(/\.$/, '');
  const eMonth = endDt.toLocaleDateString('es-ES', { month: 'short' }).replace(/\.$/, '');
  if (sy === ey && sm === em) {
    return `${sd}–${ed} ${eMonth} ${ey}`;
  }
  if (sy === ey) {
    return `${sd} ${sMonth} – ${ed} ${eMonth} ${ey}`;
  }
  return `${sd} ${sMonth} ${sy} – ${ed} ${eMonth} ${ey}`;
}

export function formatUpcomingWeekdayTimeEs(
  targetWeekday: number,
  timeHm: string
): string {
  const now = new Date();
  const [hh, mm] = (timeHm || '10:00').split(':').map(Number);
  const deltaRaw = (targetWeekday - now.getDay() + 7) % 7;
  const candidate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + deltaRaw, hh || 10, mm || 0, 0, 0);
  if (candidate.getTime() <= now.getTime()) {
    candidate.setDate(candidate.getDate() + 7);
  }
  const wdRaw = candidate.toLocaleDateString('es-ES', { weekday: 'short' }).replace(/\.$/, '');
  const wd = wdRaw.charAt(0).toUpperCase() + wdRaw.slice(1);
  const mRaw = candidate.toLocaleDateString('es-ES', { month: 'short' }).replace(/\.$/, '');
  return `${wd} ${candidate.getDate()} ${mRaw} · ${timeHm} h`;
}

