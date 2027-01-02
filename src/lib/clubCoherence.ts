import type { Court, Product, Tournament } from '../types/database';
import {
  resolveTournamentTemporalStatus,
  type TemporalTournamentStatus,
} from './demoMetrics';

const round2 = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;

const getShortMonthLabelEs = (monthIdx: number): string => {
  if (monthIdx < 0 || monthIdx > 11) return '';
  return new Intl.DateTimeFormat('es-ES', { month: 'short' })
    .format(new Date(2026, monthIdx, 15))
    .replace(/\.$/, '');
};

const pad2 = (n: number): string => String(n).padStart(2, '0');

export interface TournamentDateIsoWindow {
  startDate: string;
  endDate: string;
}

export const parseTournamentDateRangeIso = (
  rawDates?: string
): TournamentDateIsoWindow | null => {
  if (!rawDates) return null;
  const trimmed = rawDates.trim();

  // dd/mm[/yyyy] - dd/mm/yyyy
  const rangeMatch = trimmed.match(
    /^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\s*[-–]\s*(\d{1,2})\/(\d{1,2})\/(\d{4})$/
  );
  if (rangeMatch) {
    const startDay = parseInt(rangeMatch[1], 10);
    const startMonth = parseInt(rangeMatch[2], 10);
    const endYear = parseInt(rangeMatch[6], 10);
    const startYear = rangeMatch[3] ? parseInt(rangeMatch[3], 10) : endYear;
    const endDay = parseInt(rangeMatch[4], 10);
    const endMonth = parseInt(rangeMatch[5], 10);
    if (
      startMonth >= 1 && startMonth <= 12 &&
      endMonth >= 1 && endMonth <= 12 &&
      startDay >= 1 && startDay <= 31 &&
      endDay >= 1 && endDay <= 31
    ) {
      return {
        startDate: `${startYear}-${pad2(startMonth)}-${pad2(startDay)}`,
        endDate: `${endYear}-${pad2(endMonth)}-${pad2(endDay)}`,
      };
    }
  }

  // dd/mm/yyyy
  const singleMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (singleMatch) {
    const day = parseInt(singleMatch[1], 10);
    const month = parseInt(singleMatch[2], 10);
    const year = parseInt(singleMatch[3], 10);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      const iso = `${year}-${pad2(month)}-${pad2(day)}`;
      return { startDate: iso, endDate: iso };
    }
  }

  // yyyy-mm-dd [- yyyy-mm-dd]
  const isoRangeMatch = trimmed.match(
    /^(\d{4}-\d{2}-\d{2})(?:\s*[-–]\s*(\d{4}-\d{2}-\d{2}))?$/
  );
  if (isoRangeMatch) {
    return {
      startDate: isoRangeMatch[1],
      endDate: isoRangeMatch[2] || isoRangeMatch[1],
    };
  }

  return null;
};

export const formatTournamentDateRangeEs = (rawDates?: string): string => {
  if (!rawDates) return '';
  const window = parseTournamentDateRangeIso(rawDates);
  if (!window) return rawDates.trim();

  const [sYear, sMonth, sDay] = window.startDate.split('-').map(Number);
  const [eYear, eMonth, eDay] = window.endDate.split('-').map(Number);
  const startMonthLabel = getShortMonthLabelEs(sMonth - 1);
  const endMonthLabel = getShortMonthLabelEs(eMonth - 1);

  if (!startMonthLabel || !endMonthLabel) return rawDates.trim();

  if (sYear === eYear && sMonth === eMonth) {
    if (sDay === eDay) return `${sDay} ${endMonthLabel} ${eYear}`;
    return `${sDay}–${eDay} ${endMonthLabel} ${eYear}`;
  }
  if (sYear === eYear) {
    return `${sDay} ${startMonthLabel} – ${eDay} ${endMonthLabel} ${eYear}`;
  }
  return `${sDay} ${startMonthLabel} ${sYear} – ${eDay} ${endMonthLabel} ${eYear}`;
};

export const getEffectiveTournamentStatus = (
  tournament: Pick<Tournament, 'status' | 'dates' | 'registrationDeadline' | 'brackets'>,
  nowMs: number = Date.now()
): TemporalTournamentStatus => {
  const scheduledDates = (tournament.brackets || [])
    .map((m) => (m.scheduledAt || '').slice(0, 10))
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
    .sort();

  const parsedRange = parseTournamentDateRangeIso(tournament.dates);
  const startDate =
    scheduledDates.length > 0 && parsedRange
      ? scheduledDates[0] < parsedRange.startDate
        ? scheduledDates[0]
        : parsedRange.startDate
      : scheduledDates[0] || parsedRange?.startDate;
  const endDate =
    scheduledDates.length > 0 && parsedRange
      ? scheduledDates[scheduledDates.length - 1] > parsedRange.endDate
        ? scheduledDates[scheduledDates.length - 1]
        : parsedRange.endDate
      : scheduledDates[scheduledDates.length - 1] || parsedRange?.endDate;

  return resolveTournamentTemporalStatus(
    {
      status: tournament.status,
      startDate,
      endDate,
      registrationDeadline: tournament.registrationDeadline,
    },
    nowMs
  );
};

export const getTournamentStatusLabelEs = (status: TemporalTournamentStatus): string => {
  switch (status) {
    case 'registration_open':
      return 'Inscripción abierta';
    case 'in_progress':
      return 'En juego';
    case 'upcoming':
      return 'Próximamente';
    case 'completed':
      return 'Finalizada';
    case 'draft':
      return 'Borrador';
    default:
      return 'Inscripción abierta';
  }
};

export const getTournamentFeeScopeTextEs = (scope?: Tournament['entryFeeScope']): string => {
  if (scope === 'team') return 'por equipo';
  if (scope === 'pair') return 'por pareja';
  return 'por jugador';
};

export const filterTournamentsForTenantAndVenue = <
  T extends Pick<Tournament, 'tenantId' | 'venueId'>
>(
  tournaments: T[],
  tenantId: string,
  showVenueSelector: boolean,
  selectedVenueIds: string[],
  primaryVenueId: string
): T[] => {
  return tournaments.filter((tr) => {
    if (tr.tenantId && tr.tenantId !== tenantId) return false;
    if (!showVenueSelector) {
      return !tr.venueId || tr.venueId === primaryVenueId;
    }
    if (selectedVenueIds.length > 0) {
      return !tr.venueId || selectedVenueIds.includes(tr.venueId);
    }
    return true;
  });
};

export interface CourtPricingBreakdown {
  hourlyRate: number;
  divider: number;
  durationMinutes: 60 | 90 | 120;
  totalPrice: number;
  pricePerPlayer: number;
  pricePerHourPerPlayer: number;
}

export const computeCourtPricing = (
  court: Pick<Court, 'hourlyRate' | 'isSingle'>,
  durationMinutes: 60 | 90 | 120 = 90
): CourtPricingBreakdown => {
  const hourlyRate = round2(court.hourlyRate);
  const divider = court.isSingle ? 2 : 4;
  const multiplier = durationMinutes / 60;
  const totalPrice = round2(hourlyRate * multiplier);
  const pricePerPlayer = round2(totalPrice / divider);
  const pricePerHourPerPlayer = round2(hourlyRate / divider);

  return {
    hourlyRate,
    divider,
    durationMinutes,
    totalPrice,
    pricePerPlayer,
    pricePerHourPerPlayer,
  };
};

export const getProductPublicPrice = (product: Pick<Product, 'price'>): number => {
  return round2(product.price);
};
