import { Booking } from '../types/database';
import { adminT } from './adminI18n';

export type UnifiedBookingStatusCode =
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'canceled'
  | 'no_show';

export type UnifiedPaymentStatusCode =
  | 'paid'
  | 'pending'
  | 'partially_paid'
  | 'refunded';

export interface ResolvedBookingStatus {
  code: UnifiedBookingStatusCode;
  label: string;
  badgeClass: string;
  dotClass: string;
}

export interface ResolvedPaymentStatus {
  code: UnifiedPaymentStatusCode;
  label: string;
  badgeClass: string;
  dotClass: string;
  paidAmount: number;
  pendingAmount: number;
}

export const BOOKING_STATUS_FILTER_OPTIONS: { value: 'all' | UnifiedBookingStatusCode; label: string }[] = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'confirmed', label: 'Programada' },
  { value: 'in_progress', label: 'En curso' },
  { value: 'completed', label: 'Finalizada' },
  { value: 'canceled', label: 'Cancelada' },
  { value: 'no_show', label: 'No presentada' },
];

export const PAYMENT_STATUS_FILTER_OPTIONS: { value: 'all' | UnifiedPaymentStatusCode; label: string }[] = [
  { value: 'all', label: 'Todos los pagos' },
  { value: 'paid', label: 'Pagado' },
  { value: 'pending', label: 'Pendiente' },
  { value: 'partially_paid', label: 'Pago parcial' },
  { value: 'refunded', label: 'Reembolsado' },
];

export function getBookingStatusFilterOptions(
  lang?: string | null
): { value: 'all' | UnifiedBookingStatusCode; label: string }[] {
  return [
    { value: 'all', label: adminT(lang, 'status.booking.all', undefined, 'Todos los estados') },
    { value: 'confirmed', label: adminT(lang, 'status.booking.confirmed', undefined, 'Programada') },
    { value: 'in_progress', label: adminT(lang, 'status.booking.in_progress', undefined, 'En curso') },
    { value: 'completed', label: adminT(lang, 'status.booking.completed', undefined, 'Finalizada') },
    { value: 'canceled', label: adminT(lang, 'status.booking.canceled', undefined, 'Cancelada') },
    { value: 'no_show', label: adminT(lang, 'status.booking.no_show', undefined, 'No presentada') },
  ];
}

export function getPaymentStatusFilterOptions(
  lang?: string | null
): { value: 'all' | UnifiedPaymentStatusCode; label: string }[] {
  return [
    { value: 'all', label: adminT(lang, 'status.payment.all', undefined, 'Todos los pagos') },
    { value: 'paid', label: adminT(lang, 'status.payment.paid', undefined, 'Pagado') },
    { value: 'pending', label: adminT(lang, 'status.payment.pending', undefined, 'Pendiente') },
    { value: 'partially_paid', label: adminT(lang, 'status.payment.partially_paid', undefined, 'Pago parcial') },
    { value: 'refunded', label: adminT(lang, 'status.payment.refunded', undefined, 'Reembolsado') },
  ];
}

export function resolveBookingStatus(
  booking: { status: Booking['status']; startTime: string; endTime?: string },
  nowMs: number = Date.now(),
  lang?: string | null
): ResolvedBookingStatus {
  if (booking.status === 'canceled') {
    return {
      code: 'canceled',
      label: lang ? adminT(lang, 'status.booking.canceled', undefined, 'Cancelada') : 'Cancelada',
      badgeClass:
        'bg-[#F5F7F8] text-[#64748B] border-slate-200 dark:bg-[#0E2239] dark:text-slate-400 dark:border-[#1A314D]',
      dotClass: 'bg-[#64748B]',
    };
  }

  if (booking.status === 'no_show') {
    return {
      code: 'no_show',
      label: lang ? adminT(lang, 'status.booking.no_show', undefined, 'No presentada') : 'No presentada',
      badgeClass:
        'bg-[#0B1A2D]/8 text-[#0B1A2D] border-[#0B1A2D]/20 dark:bg-white/10 dark:text-slate-200 dark:border-white/20',
      dotClass: 'bg-[#0B1A2D] dark:bg-slate-300',
    };
  }

  const startDate = booking.startTime ? new Date(booking.startTime) : null;
  const endDate = booking.endTime
    ? new Date(booking.endTime)
    : startDate && !isNaN(startDate.getTime())
    ? new Date(startDate.getTime() + 90 * 60_000)
    : null;

  if (
    booking.status === 'completed' ||
    (endDate && !isNaN(endDate.getTime()) && endDate.getTime() <= nowMs)
  ) {
    return {
      code: 'completed',
      label: lang ? adminT(lang, 'status.booking.completed', undefined, 'Finalizada') : 'Finalizada',
      badgeClass:
        'bg-[#F5F7F8] text-[#64748B] border-slate-200 dark:bg-[#0E2239] dark:text-slate-300 dark:border-[#1A314D]',
      dotClass: 'bg-[#64748B]',
    };
  }

  if (
    startDate &&
    endDate &&
    !isNaN(startDate.getTime()) &&
    !isNaN(endDate.getTime()) &&
    startDate.getTime() <= nowMs &&
    endDate.getTime() > nowMs
  ) {
    return {
      code: 'in_progress',
      label: lang ? adminT(lang, 'status.booking.in_progress', undefined, 'En curso') : 'En curso',
      badgeClass:
        'bg-[#8B5CF6]/15 text-[#8B5CF6] border-[#8B5CF6]/35 dark:bg-[#8B5CF6]/20 dark:text-white dark:border-[#8B5CF6]/45',
      dotClass: 'bg-[#8B5CF6]',
    };
  }

  return {
    code: 'confirmed',
    label: lang ? adminT(lang, 'status.booking.confirmed', undefined, 'Programada') : 'Programada',
    badgeClass:
      'bg-[#F5F7F8] text-[#0B1A2D] border-slate-200 dark:bg-[#0E2239] dark:text-white dark:border-[#1A314D]',
    dotClass: 'bg-[#B7F229]',
  };
}

export function resolvePaymentStatus(
  booking: {
    status: Booking['status'];
    paymentStatus: Booking['paymentStatus'];
    totalPrice: number;
    participants?: Array<{ paid: boolean; amount?: number }>;
  },
  lang?: string | null
): ResolvedPaymentStatus {
  const total = Math.max(0, Number(booking.totalPrice || 0));

  if (booking.paymentStatus === 'refunded') {
    return {
      code: 'refunded',
      label: lang ? adminT(lang, 'status.payment.refunded', undefined, 'Reembolsado') : 'Reembolsado',
      badgeClass:
        'bg-[#F5F7F8] text-[#64748B] border-slate-200 dark:bg-[#0E2239] dark:text-slate-300 dark:border-[#1A314D]',
      dotClass: 'bg-[#64748B]',
      paidAmount: 0,
      pendingAmount: 0,
    };
  }

  if (booking.status === 'canceled') {
    return {
      code: 'pending',
      label: lang ? adminT(lang, 'status.payment.noCharge', undefined, 'Sin cobro') : 'Sin cobro',
      badgeClass:
        'bg-[#F5F7F8] text-[#64748B] border-slate-200 dark:bg-[#0E2239] dark:text-slate-400 dark:border-[#1A314D]',
      dotClass: 'bg-[#64748B]',
      paidAmount: 0,
      pendingAmount: 0,
    };
  }

  if (booking.paymentStatus === 'paid') {
    return {
      code: 'paid',
      label: lang ? adminT(lang, 'status.payment.paid', undefined, 'Pagado') : 'Pagado',
      badgeClass:
        'bg-[#B7F229]/22 text-[#0B1A2D] border-[#B7F229]/55 dark:bg-[#B7F229]/15 dark:text-[#B7F229] dark:border-[#B7F229]/35',
      dotClass: 'bg-[#B7F229]',
      paidAmount: total,
      pendingAmount: 0,
    };
  }

  if (booking.paymentStatus === 'partially_paid') {
    let paidAmount = 0;
    let pendingAmount = 0;
    const parts = booking.participants || [];
    if (parts.length > 0) {
      const partSum = parts.reduce((acc, p) => acc + Number(p.amount || 0), 0);
      if (partSum > 0) {
        paidAmount = parts.filter((p) => p.paid).reduce((acc, p) => acc + Number(p.amount || 0), 0);
        pendingAmount = Math.max(0, Math.round((total - paidAmount) * 100) / 100);
      } else {
        const paidCount = parts.filter((p) => p.paid).length;
        paidAmount = Math.round(((total * paidCount) / parts.length) * 100) / 100;
        pendingAmount = Math.max(0, Math.round((total - paidAmount) * 100) / 100);
      }
    } else {
      paidAmount = Math.round((total / 2) * 100) / 100;
      pendingAmount = Math.max(0, Math.round((total - paidAmount) * 100) / 100);
    }

    return {
      code: 'partially_paid',
      label: lang ? adminT(lang, 'status.payment.pending', undefined, 'Pendiente') : 'Pendiente',
      badgeClass:
        'bg-[#8B5CF6]/12 text-[#0B1A2D] border-[#8B5CF6]/30 dark:bg-[#8B5CF6]/20 dark:text-white dark:border-[#8B5CF6]/40',
      dotClass: 'bg-[#8B5CF6]',
      paidAmount,
      pendingAmount,
    };
  }

  return {
    code: 'pending',
    label: lang ? adminT(lang, 'status.payment.pending', undefined, 'Pendiente') : 'Pendiente',
    badgeClass:
      'bg-[#8B5CF6]/12 text-[#0B1A2D] border-[#8B5CF6]/30 dark:bg-[#8B5CF6]/20 dark:text-white dark:border-[#8B5CF6]/40',
    dotClass: 'bg-[#8B5CF6]',
    paidAmount: 0,
    pendingAmount: total,
  };
}

export function localizeCourtName(courtName?: string, lang?: string | null): string {
  const courtWord = lang ? adminT(lang, 'dialog.court', undefined, 'Pista') : 'Pista';
  if (!courtName) return courtWord;
  const trimmed = courtName.trim();
  if (/^todas\s+las\s+pistas$/i.test(trimmed)) {
    return lang ? adminT(lang, 'allBookings.filter.allCourts', undefined, courtName) : courtName;
  }
  if (!lang || lang === 'es' || lang === 'gl') return courtName;
  const courtsWord = adminT(lang, 'dialog.courts', undefined, 'Pistas');
  return courtName
    .replace(/\bPistas\b/g, courtsWord)
    .replace(/\bpistas\b/g, courtsWord.toLowerCase())
    .replace(/\bPista\b/g, courtWord)
    .replace(/\bpista\b/g, courtWord.toLowerCase());
}

export function localizeVenueName(venueName?: string, lang?: string | null): string {
  const venueWord = lang ? adminT(lang, 'venue.venueWord', undefined, 'Sede') : 'Sede';
  if (!venueName) return venueWord;
  if (!lang || lang === 'es' || lang === 'gl') return venueName;
  return venueName
    .replace(/\bSede\b/g, venueWord)
    .replace(/\bsede\b/g, venueWord.toLowerCase());
}

export function cleanVenueShortName(name?: string, venueId?: string): string {
  if (venueId === 'venue-san-mateo') return 'Narón';
  if (venueId === 'venue-coruna') return 'A Coruña';
  if (venueId === 'venue-santiago') return 'Santiago';
  if (venueId === 'venue-vigo') return 'Vigo';
  if (!name) return 'Narón';
  let clean = name.replace(/\s*\((?:Central|Centro)\)/gi, '').replace(/\bCentral\b/gi, '').trim();
  clean = clean
    .replace(/^(?:Sede|Venue|Unidade|Anläggning)\s+/i, '')
    .replace(/·.*$/, '')
    .trim();
  if (!clean || clean.toLowerCase() === 'san mateo') return 'Narón';
  return clean;
}

export function cleanCourtDisplayName(courtName?: string, lang?: string | null): string {
  if (!courtName) return lang ? adminT(lang, 'dialog.court', undefined, 'Pista') : 'Pista';
  const short = courtName.split('—')[0].trim();
  return localizeCourtName(short, lang);
}

export function buildClubAdminPath(subRoute: string, tenantSlug: string = 'sanmateo'): string {
  const cleanSub = subRoute.startsWith('/') ? subRoute : `/${subRoute}`;
  if (typeof window !== 'undefined') {
    const pMatch = window.location.pathname.match(/^(\/(?:club|p)\/[^/]+)/);
    if (pMatch && pMatch[1]) {
      return `${pMatch[1]}${cleanSub}`;
    }
  }
  return `/club/${tenantSlug}${cleanSub}`;
}
