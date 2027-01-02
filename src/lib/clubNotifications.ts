import type {
  Booking,
  Court,
  NotificationItem,
  OpenMatch,
  POSTransactionItem,
  Tournament,
} from '../types/database';
import {
  cleanVenueShortName,
  resolveBookingStatus,
  resolvePaymentStatus,
} from './bookingStatus';
import {
  formatTournamentDateRangeEs,
  getEffectiveTournamentStatus,
  getTournamentFeeScopeTextEs,
  getTournamentStatusLabelEs,
} from './clubCoherence';
import {
  formatDateEsShort,
  formatEuro,
  formatLevelEs,
  formatTime24h,
  getTodayIso,
  isSameIsoDate,
} from './format';

const LEGACY_STATIC_NOTIF_IDS = new Set([
  'notif-1',
  'notif-2',
  'notif-3',
  'notif-5',
]);

interface VenueRef {
  id: string;
  name: string;
  shortName?: string;
}

export interface LiveClubNotificationsInput {
  tenantId: string;
  bookings: Booking[];
  openMatches: OpenMatch[];
  posTransactions: POSTransactionItem[];
  tournaments: Tournament[];
  courts: Court[];
  venues: VenueRef[];
  scopedVenueKey: string; // 'all' or specific venueId
  todayIso?: string;
  nowMs?: number;
}

const getDatePart = (iso?: string): string => {
  if (!iso) return '';
  return iso.includes('T') ? iso.split('T')[0] : iso.slice(0, 10);
};

const getTimePart = (iso?: string): string => {
  if (!iso) return '';
  return formatTime24h(iso);
};

const computeDurationMinutes = (startIso: string, endIso: string): number => {
  const s = getTimePart(startIso);
  const e = getTimePart(endIso);
  const sm = /^(\d{2}):(\d{2})$/.exec(s);
  const em = /^(\d{2}):(\d{2})$/.exec(e);
  if (!sm || !em) return 90;
  const startMin = Number(sm[1]) * 60 + Number(sm[2]);
  const endMin = Number(em[1]) * 60 + Number(em[2]);
  const diff = endMin - startMin;
  return diff > 0 ? diff : 90;
};

const resolveVenueInfo = (
  venueId: string | undefined,
  fallbackName: string | undefined,
  venues: VenueRef[]
): { id: string; label: string } => {
  const resolvedId = venueId || venues.find((v) => v.id !== 'all')?.id || '';
  const match = venues.find((v) => v.id === resolvedId);
  const raw = match?.shortName || match?.name || fallbackName || resolvedId;
  const label = cleanVenueShortName(raw, resolvedId);
  return { id: resolvedId, label: label || raw || 'Sede principal' };
};

const matchesVenueScope = (
  itemVenueId: string | undefined,
  scopedVenueKey: string
): boolean => {
  if (!scopedVenueKey || scopedVenueKey === 'all') return true;
  if (!itemVenueId) return false;
  return itemVenueId === scopedVenueKey;
};

export function buildLiveClubNotifications({
  tenantId,
  bookings,
  openMatches,
  posTransactions,
  tournaments,
  courts,
  venues,
  scopedVenueKey,
  todayIso = getTodayIso(),
  nowMs = Date.now(),
}: LiveClubNotificationsInput): NotificationItem[] {
  const items: NotificationItem[] = [];
  const nowDate = new Date(nowMs);
  const nowHm = `${String(nowDate.getHours()).padStart(2, '0')}:${String(
    nowDate.getMinutes()
  ).padStart(2, '0')}`;

  // 1. REAL BOOKING (today, active/not canceled, scoped by venue)
  const todayBookings = bookings
    .filter((b) => {
      if (b.tenantId && b.tenantId !== tenantId) return false;
      if (b.status === 'canceled') return false;
      if (!isSameIsoDate(b.startTime, todayIso)) return false;
      const court = courts.find((c) => c.id === b.courtId || c.name === b.courtName);
      const vId = b.venueId || court?.venueId;
      return matchesVenueScope(vId, scopedVenueKey);
    })
    .sort((a, b) => {
      // Prefer upcoming/confirmed bookings sorted chronologically
      const aLive = a.id.startsWith('b-live-') ? 1 : 0;
      const bLive = b.id.startsWith('b-live-') ? 1 : 0;
      const aPhase = resolveBookingStatus(a, nowMs).code;
      const bPhase = resolveBookingStatus(b, nowMs).code;
      const phaseRank = (code: string) =>
        code === 'upcoming' || code === 'in_progress' ? 0 : code === 'completed' ? 1 : 2;
      if (phaseRank(aPhase) !== phaseRank(bPhase)) {
        return phaseRank(aPhase) - phaseRank(bPhase);
      }
      if (aLive !== bLive) return aLive - bLive;
      return a.startTime.localeCompare(b.startTime);
    });

  const featuredBooking = todayBookings[0];
  if (featuredBooking) {
    const court = courts.find(
      (c) => c.id === featuredBooking.courtId || c.name === featuredBooking.courtName
    );
    const venue = resolveVenueInfo(
      featuredBooking.venueId || court?.venueId,
      featuredBooking.venueShortName || featuredBooking.venueName || court?.venueName,
      venues
    );
    const startHm = getTimePart(featuredBooking.startTime);
    const endHm = getTimePart(featuredBooking.endTime);
    const durationMin = computeDurationMinutes(
      featuredBooking.startTime,
      featuredBooking.endTime
    );
    const bookingStatus = resolveBookingStatus(featuredBooking, nowMs);
    const paymentStatus = resolvePaymentStatus(featuredBooking);
    const courtShort = featuredBooking.courtName.split('—')[0]?.trim() || featuredBooking.courtName;

    items.push({
      id: `live-booking-${featuredBooking.id}`,
      targetId: featuredBooking.id,
      venueId: venue.id,
      title: `${bookingStatus.label}: ${courtShort} ${venue.label}`.trim(),
      message: `${featuredBooking.creatorName} · hoy ${startHm} - ${endHm} (${durationMin} min) en ${featuredBooking.courtName}.`,
      type: 'booking',
      timestamp: `Hoy, ${startHm}`,
      read: false,
      originSection: 'agenda',
      originLabel: 'Cuadrante de Reservas',
      metadata: {
        Pista: featuredBooking.courtName,
        Horario: `Hoy, ${startHm} - ${endHm} (${durationMin} min)`,
        Titular: featuredBooking.creatorName,
        Estado: bookingStatus.label,
        Tarifa: `${formatEuro(featuredBooking.totalPrice)} (${paymentStatus.label})`,
        Sede: venue.label,
      },
    });
  }

  // 2. REAL OPEN MATCH (future/today with free spots, not canceled, scoped by venue)
  const upcomingOpenMatches = openMatches
    .filter((m) => {
      if (m.tenantId && m.tenantId !== tenantId) return false;
      if (m.status === 'canceled' || m.status === 'full' || m.players.length >= 4) {
        return false;
      }
      const mDate = getDatePart(m.startTime);
      if (!mDate || mDate < todayIso) return false;
      if (mDate === todayIso) {
        const mHm = getTimePart(m.startTime);
        if (mHm && mHm < nowHm) return false;
      }
      const court = courts.find((c) => c.id === m.courtId || c.name === m.courtName);
      const vId = m.venueId || court?.venueId;
      return matchesVenueScope(vId, scopedVenueKey);
    })
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const featuredMatch = upcomingOpenMatches[0];
  if (featuredMatch) {
    const court = courts.find(
      (c) => c.id === featuredMatch.courtId || c.name === featuredMatch.courtName
    );
    const venue = resolveVenueInfo(
      featuredMatch.venueId || court?.venueId,
      featuredMatch.venueShortName || featuredMatch.venueName || court?.venueName,
      venues
    );
    const mDate = getDatePart(featuredMatch.startTime);
    const startHm = getTimePart(featuredMatch.startTime);
    const isToday = mDate === todayIso;
    const freeSpots = Math.max(0, 4 - featuredMatch.players.length);
    const courtShort = featuredMatch.courtName.split('—')[0]?.trim() || featuredMatch.courtName;
    const dateLabel = isToday ? 'Hoy' : formatDateEsShort(featuredMatch.startTime);

    items.push({
      id: `live-match-${featuredMatch.id}`,
      targetId: featuredMatch.id,
      venueId: venue.id,
      title: `Partida abierta · ${courtShort} ${venue.label}`.trim(),
      message: `${dateLabel} ${startHm} · nivel ${formatLevelEs(featuredMatch.minLevel)} - ${formatLevelEs(featuredMatch.maxLevel)}. Quedan ${freeSpots} ${freeSpots === 1 ? 'plaza libre' : 'plazas libres'}.`,
      type: 'match',
      timestamp: isToday ? `Hoy, ${startHm}` : `${dateLabel}, ${startHm}`,
      read: false,
      originSection: 'matches',
      originLabel: 'Partidas Abiertas',
      metadata: {
        Pista: featuredMatch.courtName,
        Horario: `${dateLabel}, ${startHm} (${featuredMatch.durationMinutes} min)`,
        Nivel: `${formatLevelEs(featuredMatch.minLevel)} — ${formatLevelEs(featuredMatch.maxLevel)}`,
        Plazas: `${featuredMatch.players.length} / 4 plazas`,
        'Precio Plaza': `${formatEuro(featuredMatch.pricePerPlayer)} / jugador`,
        Sede: venue.label,
      },
    });
  }

  // 3. REAL POS TRANSACTION (today, not refunded, scoped by venue)
  const todayTransactions = posTransactions
    .filter((tx) => {
      if (tx.status === 'refunded') return false;
      const isToday = tx.dateIso ? tx.dateIso === todayIso : (tx.date || '').toLowerCase() === 'hoy';
      if (!isToday) return false;
      return matchesVenueScope(tx.venueId, scopedVenueKey);
    })
    .sort((a, b) => (b.time || '').localeCompare(a.time || ''));

  const featuredTx = todayTransactions[0];
  if (featuredTx) {
    const venue = resolveVenueInfo(featuredTx.venueId, featuredTx.venueName, venues);
    const txTime = featuredTx.time || nowHm;

    items.push({
      id: `live-payment-${featuredTx.id}`,
      targetId: featuredTx.id,
      venueId: venue.id,
      title: `Cobro ${featuredTx.id} · ${formatEuro(featuredTx.amount)}`,
      message: `${featuredTx.concept} (${featuredTx.paymentMethod}) en ${venue.label}.`,
      type: 'payment',
      timestamp: `Hoy, ${txTime}`,
      read: false,
      originSection: 'pos_cafe',
      originLabel: 'TPV / Caja Mostrador',
      metadata: {
        Ticket: featuredTx.id,
        Importe: formatEuro(featuredTx.amount),
        Método: featuredTx.paymentMethod,
        Concepto: featuredTx.concept,
        Sede: venue.label,
        ...(featuredTx.cashierName ? { Operador: featuredTx.cashierName } : {}),
      },
    });
  }

  // 4. REAL TOURNAMENT (non-completed, non-draft, scoped by tenant & venue)
  const activeTournaments = tournaments
    .filter((tr) => {
      if (tr.tenantId && tr.tenantId !== tenantId) return false;
      if (!matchesVenueScope(tr.venueId, scopedVenueKey)) return false;
      const status = getEffectiveTournamentStatus(tr, nowMs);
      return status === 'registration_open' || status === 'in_progress' || status === 'upcoming';
    })
    .sort((a, b) => {
      const rank = (t: Tournament) => {
        const s = getEffectiveTournamentStatus(t, nowMs);
        if (s === 'in_progress') return 0;
        if (s === 'registration_open') return 1;
        return 2;
      };
      return rank(a) - rank(b);
    });

  const featuredTournament = activeTournaments[0];
  if (featuredTournament) {
    const venue = resolveVenueInfo(
      featuredTournament.venueId,
      featuredTournament.venueName,
      venues
    );
    const tStatus = getEffectiveTournamentStatus(featuredTournament, nowMs);
    const tStatusLabel = getTournamentStatusLabelEs(tStatus);
    const datesLabel = formatTournamentDateRangeEs(featuredTournament.dates);
    const categoriesLabel = (featuredTournament.categories || [])
      .map((c) => c.name)
      .filter(Boolean)
      .join(', ');

    items.push({
      id: `live-tournament-${featuredTournament.id}`,
      targetId: featuredTournament.id,
      venueId: venue.id,
      title: featuredTournament.title,
      message: `${tStatusLabel}${datesLabel ? ` · ${datesLabel}` : ''} en ${venue.label}.`,
      type: 'tournament',
      timestamp: datesLabel || tStatusLabel,
      read: true,
      originSection: 'tournaments',
      originLabel: 'Competiciones & Torneos',
      metadata: {
        Torneo: featuredTournament.title,
        Estado: tStatusLabel,
        ...(datesLabel ? { Fechas: datesLabel } : {}),
        ...(categoriesLabel ? { Categorías: categoriesLabel } : {}),
        ...(featuredTournament.prizes ? { 'Bolsa Premios': featuredTournament.prizes } : {}),
        Inscripción: `${formatEuro(featuredTournament.entryFee)} / ${getTournamentFeeScopeTextEs(featuredTournament.entryFeeScope)}`,
        Sede: venue.label,
      },
    });
  }

  return items;
}

export function filterVerifiedDynamicNotifications(
  dynamicNotifications: NotificationItem[],
  {
    bookings,
    openMatches,
    posTransactions,
    tournaments,
    scopedVenueKey,
  }: Pick<
    LiveClubNotificationsInput,
    'bookings' | 'openMatches' | 'posTransactions' | 'tournaments' | 'scopedVenueKey'
  >
): NotificationItem[] {
  return dynamicNotifications.filter((n) => {
    if (LEGACY_STATIC_NOTIF_IDS.has(n.id)) return false;
    if (n.venueId && !matchesVenueScope(n.venueId, scopedVenueKey)) return false;

    if (n.targetId) {
      if (n.type === 'booking') {
        const b = bookings.find((item) => item.id === n.targetId && item.status !== 'canceled');
        if (!b) return false;
        if (!matchesVenueScope(b.venueId, scopedVenueKey)) return false;
      } else if (n.type === 'match') {
        const m = openMatches.find((item) => item.id === n.targetId && item.status !== 'canceled');
        if (!m) return false;
        if (!matchesVenueScope(m.venueId, scopedVenueKey)) return false;
      } else if (n.type === 'payment') {
        const tx = posTransactions.find(
          (item) => item.id === n.targetId && item.status !== 'refunded'
        );
        if (!tx) return false;
        if (!matchesVenueScope(tx.venueId, scopedVenueKey)) return false;
      } else if (n.type === 'tournament') {
        const tr = tournaments.find((item) => item.id === n.targetId);
        if (!tr) return false;
        if (!matchesVenueScope(tr.venueId, scopedVenueKey)) return false;
      }
    }

    return true;
  });
}
