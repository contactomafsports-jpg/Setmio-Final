import {
  Booking,
  Court,
  CustomerItem,
  Invoice,
  OpenMatch,
  PaymentChannel,
  POSTransactionItem,
} from '../types/database';
import { formatDateEsShort, getTodayIso } from './format';
import {
  cleanCourtDisplayName,
  cleanVenueShortName,
  resolveBookingStatus,
  resolvePaymentStatus,
} from './bookingStatus';
import { adminT } from './adminI18n';

export const parseTimeHmToMinutes = (hm?: string): number | null => {
  if (!hm) return null;
  const clean = hm.trim().slice(0, 5);
  const [hStr, mStr] = clean.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return h * 60 + m;
};

export const extractBookingDateIso = (isoStr?: string): string => {
  if (!isoStr) return '';
  return isoStr.includes('T') ? isoStr.split('T')[0] : isoStr.slice(0, 10);
};

export const extractBookingTimeHm = (isoStr?: string): string => {
  if (!isoStr || !isoStr.includes('T')) return '';
  return isoStr.replace('Z', '').split('T')[1]?.slice(0, 5) || '';
};

export const parseLocalIsoMs = (isoStr?: string, fallbackHm = '12:00'): number | null => {
  if (!isoStr) return null;
  const datePart = extractBookingDateIso(isoStr);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datePart)) return null;
  const [y, m, d] = datePart.split('-').map(Number);
  const hm = extractBookingTimeHm(isoStr) || fallbackHm;
  const [hh, mm] = hm.split(':').map(Number);
  const dt = new Date(
    y,
    (m || 1) - 1,
    d || 1,
    Number.isFinite(hh) ? hh : 12,
    Number.isFinite(mm) ? mm : 0,
    0,
    0
  );
  return Number.isNaN(dt.getTime()) ? null : dt.getTime();
};

export const buildLocalEndHm = (startHm: string, durationMinutes = 90): string => {
  const startMins = parseTimeHmToMinutes(startHm);
  if (startMins === null) return startHm;
  const total = startMins + durationMinutes;
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

export const isBookingLiveAt = (
  booking: Booking,
  now: Date = new Date(),
  todayIso: string = getTodayIso()
): boolean => {
  if (booking.status === 'canceled' || booking.status === 'no_show') return false;
  if (extractBookingDateIso(booking.startTime) !== todayIso) return false;
  const startMins = parseTimeHmToMinutes(extractBookingTimeHm(booking.startTime));
  if (startMins === null) return false;
  const parsedEnd = parseTimeHmToMinutes(extractBookingTimeHm(booking.endTime));
  const endMins = parsedEnd !== null ? parsedEnd : startMins + 90;
  const nowMins = now.getHours() * 60 + now.getMinutes();
  return startMins <= nowMins && nowMins < endMins;
};

export const isOpenMatchLiveAt = (
  match: OpenMatch,
  now: Date = new Date(),
  todayIso: string = getTodayIso()
): boolean => {
  if (match.status === 'canceled') return false;
  if (extractBookingDateIso(match.startTime) !== todayIso) return false;
  const startMins = parseTimeHmToMinutes(extractBookingTimeHm(match.startTime));
  if (startMins === null) return false;
  const endMins = startMins + (match.durationMinutes || 90);
  const nowMins = now.getHours() * 60 + now.getMinutes();
  return startMins <= nowMins && nowMins < endMins;
};

export interface LiveClassSlot {
  id?: string;
  courtId?: string;
  courtName?: string;
  venueId?: string;
  startTime?: string;
  endTime?: string;
  date?: string;
  time?: string;
  durationMinutes?: number;
  status?: string;
}

export const isClassLiveAt = (
  cls: LiveClassSlot,
  now: Date = new Date(),
  todayIso: string = getTodayIso()
): boolean => {
  const st = (cls.status || '').toLowerCase();
  if (st === 'canceled' || st === 'cancelled' || st === 'completed' || st === 'finished') {
    return false;
  }
  if (cls.startTime) {
    if (extractBookingDateIso(cls.startTime) !== todayIso) return false;
    const startMins = parseTimeHmToMinutes(extractBookingTimeHm(cls.startTime));
    if (startMins === null) return false;
    const parsedEnd = parseTimeHmToMinutes(extractBookingTimeHm(cls.endTime));
    const endMins = parsedEnd !== null ? parsedEnd : startMins + (cls.durationMinutes || 60);
    const nowMins = now.getHours() * 60 + now.getMinutes();
    return startMins <= nowMins && nowMins < endMins;
  }
  if (cls.date && cls.time) {
    if (cls.date.slice(0, 10) !== todayIso) return false;
    const startMins = parseTimeHmToMinutes(cls.time);
    if (startMins === null) return false;
    const endMins = startMins + (cls.durationMinutes || 60);
    const nowMins = now.getHours() * 60 + now.getMinutes();
    return startMins <= nowMins && nowMins < endMins;
  }
  return false;
};

export interface LiveCourtOccupancyResult {
  totalCourts: number;
  occupiedCourts: number;
  occupancyPercent: number;
  occupiedCourtIds: Set<string>;
}

export const computeLiveCourtOccupancy = (
  courts: Court[],
  bookings: Booking[],
  venueId: string = 'all',
  now: Date = new Date(),
  openMatches: OpenMatch[] = [],
  liveClasses: LiveClassSlot[] = []
): LiveCourtOccupancyResult => {
  const todayIso = getTodayIso();
  const nowMs = now.getTime();
  const isAll = !venueId || venueId === 'all';
  const scopedCourts = isAll
    ? courts
    : courts.filter((c) => (c.venueId || 'venue-san-mateo') === venueId);
  const scopedCourtIds = new Set(scopedCourts.map((c) => c.id));
  const occupiedCourtIds = new Set<string>();

  for (const b of bookings) {
    if (resolveBookingStatus(b, nowMs).code !== 'in_progress') continue;
    const court = courts.find((c) => c.id === b.courtId);
    const resolvedVenue = b.venueId || court?.venueId || 'venue-san-mateo';
    if (!isAll && resolvedVenue !== venueId) continue;
    if (b.courtId && (scopedCourtIds.size === 0 || scopedCourtIds.has(b.courtId))) {
      occupiedCourtIds.add(b.courtId);
    }
  }

  for (const m of openMatches) {
    if (!isOpenMatchLiveAt(m, now, todayIso)) continue;
    const court = courts.find((c) => c.id === m.courtId || c.name === m.courtName);
    const resolvedVenue = m.venueId || court?.venueId || 'venue-san-mateo';
    if (!isAll && resolvedVenue !== venueId) continue;
    if (court?.id && (scopedCourtIds.size === 0 || scopedCourtIds.has(court.id))) {
      occupiedCourtIds.add(court.id);
    }
  }

  for (const cls of liveClasses) {
    if (!isClassLiveAt(cls, now, todayIso)) continue;
    const court = courts.find((c) => c.id === cls.courtId || (cls.courtName && c.name === cls.courtName));
    const resolvedVenue = cls.venueId || court?.venueId || 'venue-san-mateo';
    if (!isAll && resolvedVenue !== venueId) continue;
    const resolvedCourtId = court?.id || cls.courtId;
    if (resolvedCourtId && (scopedCourtIds.size === 0 || scopedCourtIds.has(resolvedCourtId))) {
      occupiedCourtIds.add(resolvedCourtId);
    }
  }

  const totalCourts = scopedCourts.length;
  const occupiedCourts = Math.min(totalCourts, occupiedCourtIds.size);
  const occupancyPercent =
    totalCourts > 0 ? Math.round((occupiedCourts / totalCourts) * 100) : 0;

  return {
    totalCourts,
    occupiedCourts,
    occupancyPercent,
    occupiedCourtIds,
  };
};

export type TemporalTournamentStatus =
  | 'draft'
  | 'registration_open'
  | 'upcoming'
  | 'in_progress'
  | 'completed';

export interface TournamentTemporalInput {
  status?: string;
  startDate?: string;
  endDate?: string;
  registrationDeadline?: string;
}

export const resolveTournamentTemporalStatus = (
  tournament: TournamentTemporalInput,
  nowMs: number = Date.now()
): TemporalTournamentStatus => {
  const raw = (tournament.status || '').toLowerCase();
  if (raw === 'draft' || raw === 'borrador') return 'draft';

  const startMs = parseLocalIsoMs(tournament.startDate, '09:00');
  const endMs = parseLocalIsoMs(tournament.endDate || tournament.startDate, '23:59');
  const regDeadlineMs = parseLocalIsoMs(tournament.registrationDeadline, '23:59');

  if (endMs !== null && endMs < nowMs) {
    return 'completed';
  }
  if (startMs !== null && endMs !== null && startMs <= nowMs && nowMs <= endMs) {
    return 'in_progress';
  }
  if (startMs !== null && startMs > nowMs) {
    if (regDeadlineMs !== null && regDeadlineMs < nowMs) {
      return 'upcoming';
    }
    if (raw === 'upcoming' || raw === 'closed' || raw === 'full') {
      return 'upcoming';
    }
    return 'registration_open';
  }

  if (raw === 'completed' || raw === 'finished' || raw === 'finalizado') return 'completed';
  if (raw === 'in_progress' || raw === 'live') return 'in_progress';
  if (raw === 'upcoming') return 'upcoming';
  return 'registration_open';
};

export interface TodayBookingMetricsResult {
  todayBookings: Booking[];
  bookingsCount: number;
  paidFullCount: number;
  paidTodaySum: number;
  pendingTodaySum: number;
  totalTodayAmount: number;
  pendingTodayCount: number;
}

export const computeTodayBookingMetrics = (
  bookings: Booking[],
  courts: Court[],
  venueId: string = 'all',
  todayIso: string = getTodayIso()
): TodayBookingMetricsResult => {
  const isAll = !venueId || venueId === 'all';
  const todayBookings = bookings.filter((b) => {
    if (b.status === 'canceled') return false;
    if (extractBookingDateIso(b.startTime) !== todayIso) return false;
    if (!isAll) {
      const court = courts.find((c) => c.id === b.courtId);
      const resolvedVenue = b.venueId || court?.venueId || 'venue-san-mateo';
      if (resolvedVenue !== venueId) return false;
    }
    return true;
  });

  let paid = 0;
  let pending = 0;
  let pendingTodayCount = 0;
  let paidFullCount = 0;
  for (const b of todayBookings) {
    const payment = resolvePaymentStatus(b);
    paid += payment.paidAmount;
    pending += payment.pendingAmount;
    if (payment.pendingAmount > 0) {
      pendingTodayCount += 1;
    } else if (payment.paidAmount > 0) {
      paidFullCount += 1;
    }
  }

  const paidTodaySum = Math.round(paid * 100) / 100;
  const pendingTodaySum = Math.round(pending * 100) / 100;

  return {
    todayBookings,
    bookingsCount: todayBookings.length,
    paidFullCount,
    paidTodaySum,
    pendingTodaySum,
    totalTodayAmount: Math.round((paidTodaySum + pendingTodaySum) * 100) / 100,
    pendingTodayCount,
  };
};

export type AgendaBookingBucket = 'confirmed' | 'pending' | 'completed';

export const classifyAgendaDayBooking = (
  booking: Booking,
  nowMs: number = Date.now()
): AgendaBookingBucket => {
  const bookingState = resolveBookingStatus(booking, nowMs);
  if (bookingState.code === 'completed' || bookingState.code === 'no_show') {
    return 'completed';
  }
  const paymentState = resolvePaymentStatus(booking);
  if (paymentState.pendingAmount > 0) {
    return 'pending';
  }
  return 'confirmed';
};

export const resolveTransactionChannel = (tx: POSTransactionItem): PaymentChannel => {
  if (tx.channel === 'counter' || tx.channel === 'online' || tx.channel === 'app') {
    return tx.channel;
  }
  const pm = (tx.paymentMethod || '').toLowerCase();
  if (pm.includes('app') || pm.includes('bizum app') || pm.includes('monedero app')) return 'app';
  if (pm.includes('online') || pm.includes('stripe online') || pm.includes('web')) return 'online';
  return 'counter';
};

export const PAYMENT_CHANNEL_LABELS: Record<PaymentChannel, string> = {
  counter: 'Mostrador',
  online: 'Online',
  app: 'App',
};

export interface BookingPaymentBreakdownResult {
  collectedBookingsTotal: number;
  counterAmount: number;
  onlineAmount: number;
  appAmount: number;
  ledgerBookingsTotal: number;
  untrackedDelta: number;
  isReconciled: boolean;
}

export const computeBookingPaymentBreakdown = (
  bookings: Booking[],
  courts: Court[],
  transactions: POSTransactionItem[],
  venueId: string = 'all',
  todayIso: string = getTodayIso()
): BookingPaymentBreakdownResult => {
  const isAll = !venueId || venueId === 'all';
  const metrics = computeTodayBookingMetrics(bookings, courts, venueId, todayIso);
  const todayBookingIds = new Set(metrics.todayBookings.map((b) => b.id));

  let counterAmount = 0;
  let onlineAmount = 0;
  let appAmount = 0;

  for (const tx of transactions) {
    const txDate = tx.dateIso || (tx.date === 'Hoy' ? todayIso : '');
    if (txDate !== todayIso) continue;
    const isBookingConcept =
      Boolean(tx.bookingId) ||
      tx.conceptType === 'booking_share' ||
      tx.conceptType === 'booking_full';
    if (!isBookingConcept) continue;
    if (tx.bookingId && !todayBookingIds.has(tx.bookingId)) continue;
    if (!isAll) {
      const txVenue = tx.venueId || 'venue-san-mateo';
      if (txVenue !== venueId) continue;
    }

    const ch = resolveTransactionChannel(tx);
    const amt = Number(tx.amount || 0);
    if (ch === 'counter') counterAmount += amt;
    else if (ch === 'online') onlineAmount += amt;
    else appAmount += amt;
  }

  counterAmount = Math.round(counterAmount * 100) / 100;
  onlineAmount = Math.round(onlineAmount * 100) / 100;
  appAmount = Math.round(appAmount * 100) / 100;
  const ledgerBookingsTotal = Math.round((counterAmount + onlineAmount + appAmount) * 100) / 100;
  const untrackedDelta = Math.round((metrics.paidTodaySum - ledgerBookingsTotal) * 100) / 100;

  return {
    collectedBookingsTotal: ledgerBookingsTotal,
    counterAmount,
    onlineAmount,
    appAmount,
    ledgerBookingsTotal,
    untrackedDelta,
    isReconciled: Math.abs(untrackedDelta) < 0.05,
  };
};

export interface TodayCollectionsByChannelResult {
  transactions: POSTransactionItem[];
  transactionsCount: number;
  totalAmount: number;
  counterAmount: number;
  onlineAmount: number;
  appAmount: number;
}

export const isTransactionFromToday = (
  tx: POSTransactionItem,
  todayIso: string = getTodayIso()
): boolean => {
  return tx.date === 'Hoy' || tx.dateIso === todayIso || (!tx.date && !tx.dateIso);
};

export const isTransactionNotFuture = (
  tx: POSTransactionItem,
  todayIso: string = getTodayIso(),
  nowMinutes?: number
): boolean => {
  if (!isTransactionFromToday(tx, todayIso)) return true;
  if (!tx.time) return true;
  const match = tx.time.match(/(\d{1,2}):(\d{2})/);
  if (!match) return true;
  const txMinutes = Number(match[1]) * 60 + Number(match[2]);
  if (!Number.isFinite(txMinutes)) return true;
  const cutoffMinutes =
    typeof nowMinutes === 'number'
      ? nowMinutes
      : new Date().getHours() * 60 + new Date().getMinutes();
  return txMinutes <= cutoffMinutes;
};

export const isTransactionCollected = (
  tx: POSTransactionItem,
  todayIso: string = getTodayIso(),
  nowMinutes?: number
): boolean => {
  const status = tx.status || 'completed';
  if (status !== 'completed') return false;
  return isTransactionNotFuture(tx, todayIso, nowMinutes);
};

export const computeTodayCollectionsByChannel = (
  transactions: POSTransactionItem[],
  venueId: string = 'all',
  todayIso: string = getTodayIso(),
  defaultVenueId: string = 'venue-san-mateo',
  nowMinutes?: number
): TodayCollectionsByChannelResult => {
  const isAll = !venueId || venueId === 'all';
  const todayTxs = transactions.filter((tx) => {
    if (!isTransactionFromToday(tx, todayIso)) return false;
    if (!isTransactionCollected(tx, todayIso, nowMinutes)) return false;
    if (isAll) return true;
    return (tx.venueId || defaultVenueId) === venueId;
  });

  let counterAmount = 0;
  let onlineAmount = 0;
  let appAmount = 0;

  for (const tx of todayTxs) {
    const ch = resolveTransactionChannel(tx);
    const amt = Number(tx.amount || 0);
    if (ch === 'counter') counterAmount += amt;
    else if (ch === 'online') onlineAmount += amt;
    else appAmount += amt;
  }

  counterAmount = Math.round(counterAmount * 100) / 100;
  onlineAmount = Math.round(onlineAmount * 100) / 100;
  appAmount = Math.round(appAmount * 100) / 100;
  const totalAmount = Math.round((counterAmount + onlineAmount + appAmount) * 100) / 100;

  return {
    transactions: todayTxs,
    transactionsCount: todayTxs.length,
    totalAmount,
    counterAmount,
    onlineAmount,
    appAmount,
  };
};

// ==========================================
// VALIDACIÓN DE SOLAPES (PISTA + JUGADORES)
// ==========================================

const IGNORED_CONFLICT_NAMES = new Set([
  'club',
  'administracion',
  'bloqueo de pista',
  'bloqueo',
  'escuela',
  'academia',
  'mantenimiento',
  'jugador titular',
  'organizador',
]);

const normalizePersonKey = (name?: string): string => {
  if (!name) return '';
  const cleaned = name
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s*\(oficial\)\s*/gi, '')
    .trim();
  if (!cleaned || IGNORED_CONFLICT_NAMES.has(cleaned)) return '';
  if (cleaned.includes('administracion') || cleaned.includes('club ')) return '';
  return cleaned;
};

export interface ScheduleConflictItem {
  kind: 'court' | 'person';
  sourceType: 'booking' | 'match';
  sourceId: string;
  courtId: string;
  courtName: string;
  startHm: string;
  endHm: string;
  personName?: string;
}

export interface ScheduleOverlapCheckResult {
  hasOverlap: boolean;
  courtConflicts: ScheduleConflictItem[];
  personConflicts: ScheduleConflictItem[];
  message: string;
}

export const findScheduleOverlaps = (params: {
  date: string;
  startHm: string;
  durationMinutes?: number;
  endHm?: string;
  courtId: string;
  participantNames?: string[];
  excludeBookingId?: string;
  excludeMatchId?: string;
  bookings: Booking[];
  openMatches: OpenMatch[];
  courts: Court[];
  lang?: string;
}): ScheduleOverlapCheckResult => {
  const {
    date,
    startHm,
    durationMinutes = 90,
    endHm,
    courtId,
    participantNames = [],
    excludeBookingId,
    excludeMatchId,
    bookings,
    openMatches,
    courts,
    lang = 'es',
  } = params;

  const targetStart = parseTimeHmToMinutes(startHm);
  const targetEnd = endHm
    ? parseTimeHmToMinutes(endHm)
    : targetStart !== null
    ? targetStart + durationMinutes
    : null;

  if (!date || targetStart === null || targetEnd === null || targetEnd <= targetStart) {
    return { hasOverlap: false, courtConflicts: [], personConflicts: [], message: '' };
  }

  const normalizedTargets = new Map<string, string>();
  for (const rawName of participantNames) {
    const key = normalizePersonKey(rawName);
    if (key && !normalizedTargets.has(key)) {
      normalizedTargets.set(key, rawName.trim());
    }
  }

  const courtConflicts: ScheduleConflictItem[] = [];
  const personConflicts: ScheduleConflictItem[] = [];

  const intervalsOverlap = (s1: number, e1: number, s2: number, e2: number) =>
    s1 < e2 && s2 < e1;

  for (const b of bookings) {
    if (b.id === excludeBookingId) continue;
    if (b.status === 'canceled' || b.status === 'no_show') continue;
    if (extractBookingDateIso(b.startTime) !== date) continue;

    const bStartHm = extractBookingTimeHm(b.startTime);
    const bEndHm = extractBookingTimeHm(b.endTime) || buildLocalEndHm(bStartHm, 90);
    const bStart = parseTimeHmToMinutes(bStartHm);
    const bEnd = parseTimeHmToMinutes(bEndHm);
    if (bStart === null || bEnd === null) continue;
    if (!intervalsOverlap(targetStart, targetEnd, bStart, bEnd)) continue;

    const courtLabel = cleanCourtDisplayName(
      courts.find((c) => c.id === b.courtId)?.name || b.courtName
    );

    if (courtId && b.courtId === courtId) {
      courtConflicts.push({
        kind: 'court',
        sourceType: 'booking',
        sourceId: b.id,
        courtId: b.courtId,
        courtName: courtLabel,
        startHm: bStartHm,
        endHm: bEndHm,
      });
    }

    if (normalizedTargets.size > 0) {
      const bookingNames = new Set<string>();
      const partNames = (b.participants || []).map((p) => p.name);
      for (const candidate of partNames) {
        const key = normalizePersonKey(candidate);
        if (key) bookingNames.add(key);
      }
      const creatorKey = normalizePersonKey(b.creatorName);
      if (creatorKey && (b.participants || []).length === 0) {
        bookingNames.add(creatorKey);
      }

      for (const [key, displayName] of normalizedTargets.entries()) {
        if (bookingNames.has(key)) {
          personConflicts.push({
            kind: 'person',
            sourceType: 'booking',
            sourceId: b.id,
            courtId: b.courtId,
            courtName: courtLabel,
            startHm: bStartHm,
            endHm: bEndHm,
            personName: displayName,
          });
        }
      }
    }
  }

  for (const m of openMatches) {
    if (m.id === excludeMatchId) continue;
    if (m.status === 'canceled') continue;
    if (extractBookingDateIso(m.startTime) !== date) continue;

    const mStartHm = extractBookingTimeHm(m.startTime);
    const mEndHm = buildLocalEndHm(mStartHm, m.durationMinutes || 90);
    const mStart = parseTimeHmToMinutes(mStartHm);
    const mEnd = parseTimeHmToMinutes(mEndHm);
    if (mStart === null || mEnd === null) continue;
    if (!intervalsOverlap(targetStart, targetEnd, mStart, mEnd)) continue;

    const courtLabel = cleanCourtDisplayName(
      courts.find((c) => c.id === m.courtId)?.name || m.courtName
    );

    if (courtId && m.courtId === courtId) {
      courtConflicts.push({
        kind: 'court',
        sourceType: 'match',
        sourceId: m.id,
        courtId: m.courtId,
        courtName: courtLabel,
        startHm: mStartHm,
        endHm: mEndHm,
      });
    }

    if (normalizedTargets.size > 0) {
      const matchNames = new Set<string>();
      for (const p of m.players || []) {
        const key = normalizePersonKey(p.name);
        if (key) matchNames.add(key);
      }
      if (!m.isClubCreated) {
        const creatorKey = normalizePersonKey(m.creatorName);
        if (creatorKey) matchNames.add(creatorKey);
      }

      for (const [key, displayName] of normalizedTargets.entries()) {
        if (matchNames.has(key)) {
          personConflicts.push({
            kind: 'person',
            sourceType: 'match',
            sourceId: m.id,
            courtId: m.courtId,
            courtName: courtLabel,
            startHm: mStartHm,
            endHm: mEndHm,
            personName: displayName,
          });
        }
      }
    }
  }

  const messages: string[] = [];
  if (courtConflicts.length > 0) {
    const first = courtConflicts[0];
    messages.push(
      adminT(lang, 'overlap.court', {
        court: first.courtName,
        source: adminT(
          lang,
          first.sourceType === 'match' ? 'overlap.source.match' : 'overlap.source.booking'
        ),
        start: first.startHm,
        end: first.endHm,
      })
    );
  }
  if (personConflicts.length > 0) {
    const first = personConflicts[0];
    messages.push(
      adminT(lang, 'overlap.person', {
        person: first.personName || '',
        source: adminT(
          lang,
          first.sourceType === 'match'
            ? 'overlap.source.otherMatch'
            : 'overlap.source.otherBooking'
        ),
        court: first.courtName,
        start: first.startHm,
        end: first.endHm,
      })
    );
  }

  return {
    hasOverlap: courtConflicts.length > 0 || personConflicts.length > 0,
    courtConflicts,
    personConflicts,
    message: messages.join(' '),
  };
};

// ==========================================
// LIBRO ÚNICO POR CLIENTE (DEDUPLICADO)
// ==========================================

export interface SharedCustomerMovementRow {
  id: string;
  kind: 'booking' | 'invoice' | 'topup' | 'pos';
  concept: string;
  dateIso: string;
  dateLabel: string;
  sortKey: string;
  isFuture: boolean;
  paymentMethodLabel: string;
  signedDirection: 'charge' | 'credit' | 'neutral';
  amountAbs: number;
  status: 'paid' | 'pending' | 'canceled' | 'rectified' | 'topup';
  statusLabel: string;
  organizerPendingAmount?: number;
  organizerPaidSharesLabel?: string;
  booking?: Booking;
  invoice?: Invoice;
  posTx?: POSTransactionItem;
}

export interface CustomerLedgerStatsResult {
  playerBookings: Booking[];
  movements: SharedCustomerMovementRow[];
  paidTotal: number;
  pendingTotal: number;
  bookingsThisMonth: number;
  lastVisitLabel: string;
  lastVisitIso: string | null;
}

const CUSTOMER_PAYMENT_METHOD_LABELS: Record<Invoice['paymentMethod'], string> = {
  online: 'Pago online',
  pos_terminal: 'TPV mostrador',
  cash: 'Efectivo en club',
  wallet: 'Monedero club',
  bank_transfer: 'Transferencia bancaria',
  sepa: 'Domiciliación SEPA',
};

export const computeCustomerLedgerStats = (params: {
  member: Pick<CustomerItem, 'id' | 'name'>;
  bookings: Booking[];
  openMatches?: OpenMatch[];
  transactions: POSTransactionItem[];
  invoices: Invoice[];
  courts: Court[];
  nowMs?: number;
  todayIso?: string;
}): CustomerLedgerStatsResult => {
  const {
    member,
    bookings,
    transactions,
    invoices,
    courts,
    nowMs = Date.now(),
    todayIso = getTodayIso(),
  } = params;

  const normalizedMemberName = member.name.trim().toLowerCase();
  const currentMonthPrefix = todayIso.slice(0, 7);

  const playerBookings = bookings
    .filter((b) => {
      const isCreator =
        b.creatorId === member.id ||
        b.creatorName.trim().toLowerCase() === normalizedMemberName;
      const isParticipant = (b.participants || []).some(
        (p) => p.name.trim().toLowerCase() === normalizedMemberName
      );
      return isCreator || isParticipant;
    })
    .sort((a, b) => b.startTime.localeCompare(a.startTime));

  const txIdsPresent = new Set(transactions.map((tx) => tx.id));
  const playerBookingIds = new Set(playerBookings.map((b) => b.id));

  const customerExtraInvoices = invoices.filter((inv) => {
    const belongsToCustomer =
      inv.customerId === member.id ||
      inv.customerName.trim().toLowerCase() === normalizedMemberName;
    if (!belongsToCustomer) return false;
    if (inv.category === 'courts' && inv.status !== 'rectified') return false;
    if (inv.linkedTransactionId && txIdsPresent.has(inv.linkedTransactionId)) return false;
    return inv.status !== 'canceled';
  });

  const rows: SharedCustomerMovementRow[] = [];

  for (const b of playerBookings) {
    const dateIso = extractBookingDateIso(b.startTime) || todayIso;
    const startHm = extractBookingTimeHm(b.startTime) || '18:00';
    const startMs = parseLocalIsoMs(b.startTime, startHm);
    const isFuture = startMs !== null && startMs > nowMs;

    const matchedCourt = courts.find((c) => c.id === b.courtId);
    const venueLabel = cleanVenueShortName(
      b.venueShortName || b.venueName || matchedCourt?.venueName,
      b.venueId || matchedCourt?.venueId
    );
    const participant = (b.participants || []).find(
      (p) => p.name.trim().toLowerCase() === normalizedMemberName
    );
    const isCreator =
      b.creatorId === member.id ||
      b.creatorName.trim().toLowerCase() === normalizedMemberName;

    const rawAmount = participant
      ? participant.amount
      : isCreator
      ? b.totalPrice
      : 0;

    const isCanceled = b.status === 'canceled';
    const isPaid = !isCanceled && (participant ? participant.paid : b.paymentStatus === 'paid');
    const resolvedBookingPayment = resolvePaymentStatus(b);
    const paidShares = (b.participants || []).filter((p) => p.paid).length;
    const totalShares = (b.participants || []).length;

    const organizerPendingAmount =
      isCreator && !isCanceled && resolvedBookingPayment.pendingAmount > 0
        ? resolvedBookingPayment.pendingAmount
        : undefined;
    const organizerPaidSharesLabel =
      organizerPendingAmount !== undefined && totalShares > 0
        ? `${paidShares}/${totalShares}`
        : undefined;

    rows.push({
      id: `mov-booking-${b.id}`,
      kind: 'booking',
      concept: `Reserva ${cleanCourtDisplayName(b.courtName)}`,
      dateIso,
      dateLabel: dateIso === todayIso ? 'Hoy' : formatDateEsShort(dateIso),
      sortKey: b.startTime,
      isFuture,
      paymentMethodLabel: isCanceled
        ? `Reserva anulada${venueLabel ? ` · ${venueLabel}` : ''}`
        : isPaid
        ? `Pago confirmado · ${startHm}${venueLabel ? ` · ${venueLabel}` : ''}`
        : `Pendiente de cobro · ${startHm}${venueLabel ? ` · ${venueLabel}` : ''}`,
      signedDirection: isCanceled ? 'neutral' : 'charge',
      amountAbs: isCanceled ? 0 : Number(rawAmount || 0),
      status: isCanceled ? 'canceled' : isPaid ? 'paid' : 'pending',
      statusLabel: isCanceled
        ? 'Cancelada'
        : isPaid
        ? 'Cobrado'
        : isFuture
        ? 'Programada · Pendiente'
        : 'Pendiente',
      organizerPendingAmount,
      organizerPaidSharesLabel,
      booking: b,
    });
  }

  for (const inv of customerExtraInvoices) {
    const dateIso = inv.issueDate || todayIso;
    const isRectified = inv.status === 'rectified' || inv.type === 'rectificative' || inv.total < 0;
    const isPending = inv.status === 'pending';
    const absAmount = Math.abs(Number(inv.total || 0));
    const sortKey = inv.paymentDate || `${dateIso}T12:00:00`;
    const invMs = parseLocalIsoMs(sortKey, '12:00');
    const isFuture = invMs !== null && invMs > nowMs;

    rows.push({
      id: `mov-inv-${inv.id}`,
      kind: 'invoice',
      concept: inv.concept,
      dateIso,
      dateLabel: dateIso === todayIso ? 'Hoy' : formatDateEsShort(dateIso),
      sortKey,
      isFuture,
      paymentMethodLabel: CUSTOMER_PAYMENT_METHOD_LABELS[inv.paymentMethod] || 'Pago en club',
      signedDirection: isRectified ? 'credit' : 'charge',
      amountAbs: absAmount,
      status: isRectified ? 'rectified' : isPending ? 'pending' : 'paid',
      statusLabel: isRectified ? 'Abonado' : isPending ? 'Pendiente' : 'Cobrado',
      invoice: inv,
    });
  }

  for (const tx of transactions) {
    const matchesCustomer =
      tx.customerId === member.id ||
      (tx.customerName || '').trim().toLowerCase() === normalizedMemberName;
    if (!matchesCustomer) continue;
    if (tx.bookingId && playerBookingIds.has(tx.bookingId)) continue;

    const isTopup =
      tx.conceptType === 'wallet_topup' ||
      tx.items?.some((it) => it.category === 'Monedero') ||
      tx.concept.toLowerCase().includes('recarga monedero');
    const txDateIso = tx.dateIso || todayIso;
    const venueLabel = cleanVenueShortName(tx.venueName, tx.venueId);
    const dateLabel =
      tx.date === 'Hoy' || txDateIso === todayIso
        ? 'Hoy'
        : tx.date || formatDateEsShort(txDateIso);
    const sortKey = `${txDateIso}T${tx.time || '12:00'}:00`;
    const txMs = parseLocalIsoMs(sortKey, tx.time || '12:00');
    const isFuture = txMs !== null && txMs > nowMs;

    rows.push({
      id: `mov-tx-${tx.id}`,
      kind: isTopup ? 'topup' : 'pos',
      concept: isTopup ? 'Recarga de monedero' : tx.concept,
      dateIso: txDateIso,
      dateLabel,
      sortKey,
      isFuture,
      paymentMethodLabel: `${tx.paymentMethod}${venueLabel ? ` · ${venueLabel}` : ''}`,
      signedDirection: isTopup ? 'credit' : 'charge',
      amountAbs: Math.abs(Number(tx.amount || 0)),
      status: isTopup ? 'topup' : 'paid',
      statusLabel: isTopup ? 'Recarga' : 'Cobrado',
      posTx: tx,
    });
  }

  rows.sort((a, b) => b.sortKey.localeCompare(a.sortKey));

  // Gasto total derivado de todos los movimientos ya cobrados (menos rectificaciones)
  const paidTotalRaw = rows.reduce((sum, mov) => {
    if (mov.status === 'paid') return sum + mov.amountAbs;
    if (mov.status === 'rectified') return sum - mov.amountAbs;
    return sum;
  }, 0);

  const pendingTotalRaw = rows.reduce((sum, mov) => {
    if (mov.status === 'pending') return sum + mov.amountAbs;
    return sum;
  }, 0);

  // Reservas del mes derivadas directamente de la lista visible de reservas no canceladas
  const bookingsThisMonth = playerBookings.filter((b) => {
    if (b.status === 'canceled') return false;
    return extractBookingDateIso(b.startTime).slice(0, 7) === currentMonthPrefix;
  }).length;

  // Última visita estrictamente <= nowMs (nunca reservas futuras de mañana/pasado)
  const visitedBookings = playerBookings.filter((b) => {
    if (b.status === 'canceled' || b.status === 'no_show') return false;
    const startMs = parseLocalIsoMs(b.startTime);
    return startMs !== null && startMs <= nowMs;
  });

  const lastVisitIso = visitedBookings[0]
    ? extractBookingDateIso(visitedBookings[0].startTime)
    : null;
  const lastVisitLabel = lastVisitIso
    ? lastVisitIso === todayIso
      ? 'Hoy'
      : formatDateEsShort(lastVisitIso)
    : 'Sin visitas previas';

  return {
    playerBookings,
    movements: rows,
    paidTotal: Math.max(0, Math.round(paidTotalRaw * 100) / 100),
    pendingTotal: Math.max(0, Math.round(pendingTotalRaw * 100) / 100),
    bookingsThisMonth,
    lastVisitLabel,
    lastVisitIso,
  };
};

const FEMININE_FIRST_NAMES = new Set([
  'ana',
  'elena',
  'laura',
  'rosa',
  'paula',
  'lucia',
  'marta',
  'sara',
  'carmen',
  'beatriz',
  'nuria',
  'alba',
  'uxia',
  'carla',
  'noa',
  'claudia',
  'sofia',
  'valeria',
  'emma',
  'iria',
  'maria',
  'patricia',
  'cristina',
  'raquel',
  'silvia',
  'lorena',
  'eva',
  'irene',
  'sabela',
  'rocio',
  'blanca',
  'natalia',
  'miriam',
  'andrea',
  'clara',
  'sonia',
  'veronica',
  'olga',
  'ines',
  'susana',
  'julia',
  'alicia',
  'monica',
  'sandra',
  'noelia',
  'lidia',
  'nerea',
  'leire',
  'aina',
  'maite',
  'amaia',
  'estela',
  'clara',
  'carolina',
  'angela',
  'belen',
  'teresa',
  'pilar',
  'isabel',
  'marina',
  'celia',
  'bego',
  'begona',
  'paloma',
  'remedios',
  'lola',
  'martina',
  'daniela',
  'claire',
  'vanesa',
  'eva',
]);

export const inferSpanishGenderByName = (name?: string): 'f' | 'm' => {
  const clean = (name || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  if (!clean) return 'm';
  const firstToken = clean.split(/[\s/(]+/)[0] || '';
  if (FEMININE_FIRST_NAMES.has(firstToken)) return 'f';
  return 'm';
};

export const isFemalePlayerName = (name?: string): boolean =>
  inferSpanishGenderByName(name) === 'f';

export const areAllFemaleNames = (names: Array<string | undefined>): boolean => {
  const valid = names.filter((n): n is string => Boolean(n && n.trim()));
  return valid.length > 0 && valid.every((n) => isFemalePlayerName(n));
};

export const formatPlayersCountEs = (
  names: Array<string | undefined>,
  explicitCount?: number
): string => {
  const valid = names.filter((n): n is string => Boolean(n && n.trim()));
  const count = explicitCount ?? valid.length;
  const allFemale = areAllFemaleNames(valid);
  if (count === 1) {
    return allFemale ? '1 jugadora' : '1 jugador';
  }
  return allFemale ? `${count} jugadoras` : `${count} jugadores`;
};

export const formatHandLabelByGender = (hand?: string, name?: string): string => {
  const raw = (hand || 'Diestro').trim();
  const isLeft = raw.toLowerCase().startsWith('zurd');
  const isFemale = inferSpanishGenderByName(name) === 'f';
  if (isLeft) return isFemale ? 'Zurda' : 'Zurdo';
  return isFemale ? 'Diestra' : 'Diestro';
};

export const getMemberRoleLabel = (
  name?: string,
  options?: { isMember?: boolean; lowercase?: boolean }
): string => {
  const isFemale = inferSpanishGenderByName(name) === 'f';
  const isMember = options?.isMember !== false;
  if (!isMember) {
    const label = isFemale ? 'No socia' : 'No socio';
    return options?.lowercase ? label.toLowerCase() : label;
  }
  const label = isFemale ? 'Socia' : 'Socio';
  return options?.lowercase ? label.toLowerCase() : label;
};

export const formatAdminPlayersCount = (
  names: Array<string | undefined>,
  lang?: string | null,
  explicitCount?: number
): string => {
  const valid = names.filter((n): n is string => Boolean(n && n.trim()));
  const count = explicitCount ?? valid.length;
  const allFemale = areAllFemaleNames(valid);
  if (count === 1) {
    return adminT(lang, allFemale ? 'dialog.playerOneFem' : 'dialog.playerOne');
  }
  return adminT(
    lang,
    allFemale ? 'dialog.playerManyFem' : 'dialog.playerMany',
    { count }
  );
};

export const getAdminMemberRoleLabel = (
  name?: string,
  lang?: string | null,
  options?: { isMember?: boolean; lowercase?: boolean }
): string => {
  const isFemale = inferSpanishGenderByName(name) === 'f';
  const isMember = options?.isMember !== false;
  const label = isMember
    ? adminT(lang, isFemale ? 'dialog.memberFem' : 'dialog.member')
    : adminT(lang, 'dialog.nonMember');
  return options?.lowercase ? label.toLowerCase() : label;
};

export const buildProductVenueStockMap = (product: {
  stock?: number;
  venueId?: string;
  venueStock?: Record<string, number>;
}): Record<string, number> => {
  if (product.venueStock) {
    return { ...product.venueStock };
  }
  const total = Math.max(0, Number(product.stock) || 0);
  if (product.venueId) {
    return {
      'venue-san-mateo': product.venueId === 'venue-san-mateo' ? total : 0,
      'venue-coruna': product.venueId === 'venue-coruna' ? total : 0,
      'venue-santiago': product.venueId === 'venue-santiago' ? total : 0,
      'venue-vigo': product.venueId === 'venue-vigo' ? total : 0,
    };
  }
  const sanMateo = Math.ceil(total * 0.4);
  const coruna = Math.floor(total * 0.25);
  const santiago = Math.floor(total * 0.2);
  const vigo = Math.max(0, total - sanMateo - coruna - santiago);
  return {
    'venue-san-mateo': sanMateo,
    'venue-coruna': coruna,
    'venue-santiago': santiago,
    'venue-vigo': vigo,
  };
};

export const getShopProductVenueStock = (
  product: { stock?: number; venueId?: string; venueStock?: Record<string, number> },
  venueId?: string,
  isMultiVenue: boolean = true
): number => {
  const total = Math.max(0, Number(product.stock) || 0);
  if (!isMultiVenue || !venueId || venueId === 'all') {
    return total;
  }
  const venueMap = buildProductVenueStockMap(product);
  if (typeof venueMap[venueId] === 'number') {
    return Math.max(0, venueMap[venueId]);
  }
  if (product.venueId) {
    return product.venueId === venueId ? total : 0;
  }
  return total;
};

