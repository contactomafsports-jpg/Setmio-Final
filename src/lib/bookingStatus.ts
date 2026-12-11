import { Booking } from '../types/database';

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
  { value: 'confirmed', label: 'Confirmada' },
  { value: 'in_progress', label: 'En curso' },
  { value: 'completed', label: 'Finalizada' },
  { value: 'canceled', label: 'Cancelada' },
  { value: 'no_show', label: 'No presentada' },
];

export const PAYMENT_STATUS_FILTER_OPTIONS: { value: 'all' | UnifiedPaymentStatusCode; label: string }[] = [
  { value: 'all', label: 'Todos los pagos' },
  { value: 'paid', label: 'Pagado' },
  { value: 'pending', label: 'Pendiente de cobro' },
  { value: 'partially_paid', label: 'Pago parcial' },
  { value: 'refunded', label: 'Reembolsado' },
];

export function resolveBookingStatus(
  booking: { status: Booking['status']; startTime: string; endTime?: string },
  nowMs: number = Date.now()
): ResolvedBookingStatus {
  if (booking.status === 'canceled') {
    return {
      code: 'canceled',
      label: 'Cancelada',
      badgeClass:
        'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
      dotClass: 'bg-rose-500',
    };
  }

  if (booking.status === 'no_show') {
    return {
      code: 'no_show',
      label: 'No presentada',
      badgeClass:
        'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
      dotClass: 'bg-amber-500',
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
      label: 'Finalizada',
      badgeClass:
        'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
      dotClass: 'bg-slate-400',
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
      label: 'En curso',
      badgeClass:
        'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
      dotClass: 'bg-sky-500',
    };
  }

  return {
    code: 'confirmed',
    label: 'Confirmada',
    badgeClass:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
    dotClass: 'bg-emerald-500',
  };
}

export function resolvePaymentStatus(
  booking: {
    status: Booking['status'];
    paymentStatus: Booking['paymentStatus'];
    totalPrice: number;
    participants?: Array<{ paid: boolean; amount?: number }>;
  }
): ResolvedPaymentStatus {
  const total = Math.max(0, Number(booking.totalPrice || 0));

  if (booking.paymentStatus === 'refunded') {
    return {
      code: 'refunded',
      label: 'Reembolsado',
      badgeClass:
        'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
      dotClass: 'bg-slate-400',
      paidAmount: 0,
      pendingAmount: 0,
    };
  }

  if (booking.status === 'canceled') {
    return {
      code: 'pending',
      label: 'Sin cobro',
      badgeClass:
        'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
      dotClass: 'bg-slate-400',
      paidAmount: 0,
      pendingAmount: 0,
    };
  }

  if (booking.paymentStatus === 'paid') {
    return {
      code: 'paid',
      label: 'Pagado',
      badgeClass:
        'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
      dotClass: 'bg-emerald-500',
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
      label: 'Pago parcial',
      badgeClass:
        'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
      dotClass: 'bg-amber-500',
      paidAmount,
      pendingAmount,
    };
  }

  return {
    code: 'pending',
    label: 'Pendiente de cobro',
    badgeClass:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    dotClass: 'bg-amber-500',
    paidAmount: 0,
    pendingAmount: total,
  };
}

export function cleanVenueShortName(name?: string, venueId?: string): string {
  if (venueId === 'venue-san-mateo') return 'Narón';
  if (venueId === 'venue-coruna') return 'A Coruña';
  if (venueId === 'venue-santiago') return 'Santiago';
  if (venueId === 'venue-vigo') return 'Vigo';
  if (!name) return 'Narón';
  let clean = name.replace(/\s*\((?:Central|Centro)\)/gi, '').replace(/\bCentral\b/gi, '').trim();
  clean = clean.replace(/^Sede\s+/i, '').replace(/·.*$/, '').trim();
  if (!clean || clean.toLowerCase() === 'san mateo') return 'Narón';
  return clean;
}

export function cleanCourtDisplayName(courtName?: string): string {
  if (!courtName) return 'Pista';
  return courtName.split('—')[0].trim();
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
