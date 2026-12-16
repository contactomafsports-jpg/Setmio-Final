import { Booking, Court, OpenMatch } from '../types/database';
import { getTodayIso } from './format';
import { resolvePaymentStatus } from './bookingStatus';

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
  openMatches: OpenMatch[] = []
): LiveCourtOccupancyResult => {
  const todayIso = getTodayIso();
  const isAll = !venueId || venueId === 'all';
  const scopedCourts = isAll
    ? courts
    : courts.filter((c) => (c.venueId || 'venue-san-mateo') === venueId);
  const scopedCourtIds = new Set(scopedCourts.map((c) => c.id));
  const occupiedCourtIds = new Set<string>();

  for (const b of bookings) {
    if (!isBookingLiveAt(b, now, todayIso)) continue;
    const court = courts.find((c) => c.id === b.courtId);
    const resolvedVenue = b.venueId || court?.venueId || 'venue-san-mateo';
    if (!isAll && resolvedVenue !== venueId) continue;
    if (b.courtId && (scopedCourtIds.size === 0 || scopedCourtIds.has(b.courtId))) {
      occupiedCourtIds.add(b.courtId);
    }
  }

  const nowMins = now.getHours() * 60 + now.getMinutes();
  for (const m of openMatches) {
    if (m.status === 'canceled') continue;
    if (extractBookingDateIso(m.startTime) !== todayIso) continue;
    const startMins = parseTimeHmToMinutes(extractBookingTimeHm(m.startTime));
    if (startMins === null) continue;
    const endMins = startMins + (m.durationMinutes || 90);
    if (startMins <= nowMins && nowMins < endMins) {
      const court = courts.find((c) => c.id === m.courtId || c.name === m.courtName);
      const resolvedVenue = m.venueId || court?.venueId || 'venue-san-mateo';
      if (!isAll && resolvedVenue !== venueId) continue;
      if (court?.id) occupiedCourtIds.add(court.id);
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

export interface TodayBookingMetricsResult {
  todayBookings: Booking[];
  bookingsCount: number;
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
  for (const b of todayBookings) {
    const payment = resolvePaymentStatus(b);
    paid += payment.paidAmount;
    pending += payment.pendingAmount;
    if (payment.pendingAmount > 0) pendingTodayCount += 1;
  }

  const paidTodaySum = Math.round(paid * 100) / 100;
  const pendingTodaySum = Math.round(pending * 100) / 100;

  return {
    todayBookings,
    bookingsCount: todayBookings.length,
    paidTodaySum,
    pendingTodaySum,
    totalTodayAmount: Math.round((paidTodaySum + pendingTodaySum) * 100) / 100,
    pendingTodayCount,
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
  'alba',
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

export const formatHandLabelByGender = (hand?: string, name?: string): string => {
  const raw = (hand || 'Diestro').trim();
  const isLeft = raw.toLowerCase().startsWith('zurd');
  const isFemale = inferSpanishGenderByName(name) === 'f';
  if (isLeft) return isFemale ? 'Zurda' : 'Zurdo';
  return isFemale ? 'Diestra' : 'Diestro';
};
