import React, { useMemo, useState, useEffect } from 'react';
import { resolveTournamentTemporalStatus } from '../../lib/demoMetrics';
import {
  ArrowLeft,
  Award,
  Building2,
  Calendar,
  ChevronRight,
  Clock,
  CreditCard,
  FileText,
  Gift,
  GitBranch,
  List,
  MapPin,
  Medal,
  Search,
  Share2,
  Trophy,
  Users,
} from 'lucide-react';
import type {
  CustomerItem,
  RegisteredPair,
  Tenant,
  Tournament,
  TournamentBracketMatch,
  TournamentFormat,
} from '../../types/database';
import type { ClubVenue } from '../../context/AppContext';
import { PlayerAvatar } from '../admin/modalShared';
import { formatEuro, formatIntegerEs, formatLevelEs } from '../../lib/format';
import { cleanVenueShortName, localizeCourtName, localizeVenueName } from '../../lib/bookingStatus';
import { areAllFemaleNames } from '../../lib/demoMetrics';
import sanmateoTournamentImg from '../../assets/images/sanmateo_advantage_tournament_1796951140225.jpg';
import padelCompetitionBannerImg from '../../assets/images/padel_competition_banner_1797432147237.jpg';

export type TournamentDetailTab = 'resumen' | 'inscripciones' | 'cuadros' | 'partidos';

export function resolveTournamentBannerUrl(bannerUrl?: string): string {
  if (bannerUrl && bannerUrl !== sanmateoTournamentImg) {
    return bannerUrl;
  }
  return padelCompetitionBannerImg;
}

export function slugifyPlayerName(name: string): string {
  return (name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'jugador';
}

const FORMAT_LABELS_ES: Record<TournamentFormat, string> = {
  elimination: 'Eliminación directa',
  consolation: 'Eliminación + consolación',
  league_and_elimination: 'Grupos + eliminatorias',
  league: 'Liga',
  americano: 'Americano',
  mexicano: 'Mexicano',
  club_ranking: 'Ranking club',
  teams: 'Por equipos',
  pozo: 'Pozo',
};

export function getFormatLabelEs(format?: TournamentFormat): string {
  return FORMAT_LABELS_ES[format || 'elimination'] || 'Eliminación directa';
}

export function getTournamentStatusMeta(status: Tournament['status']): {
  label: string;
  badgeClass: string;
} {
  switch (status) {
    case 'registration_open':
      return {
        label: 'Inscripción abierta',
        badgeClass: 'bg-[var(--club-accent)] text-[var(--club-accent-ink)] border border-black/10',
      };
    case 'in_progress':
      return {
        label: 'En juego',
        badgeClass: 'bg-[#8B5CF6] text-white border border-white/15',
      };
    case 'upcoming':
      return {
        label: 'Próximamente',
        badgeClass: 'bg-[#0B1A2D]/90 text-white border border-white/20',
      };
    default:
      return {
        label: 'Finalizada',
        badgeClass:
          'bg-[#0B1A2D]/90 text-white border border-white/20 dark:bg-[#0E2239] dark:text-slate-100 dark:border-[#1A314D]',
      };
  }
}

export function getTournamentFeeScopeText(scope?: Tournament['entryFeeScope']): string {
  if (scope === 'team') return 'por equipo';
  if (scope === 'pair') return 'por pareja';
  return 'por jugador';
}

const getShortMonthLabelEs = (monthIdx: number): string => {
  if (monthIdx < 0 || monthIdx > 11) return '';
  return new Intl.DateTimeFormat('es-ES', { month: 'short' })
    .format(new Date(2026, monthIdx, 15))
    .replace(/\.$/, '');
};

const getShortWeekdayLabelEs = (date: Date): string => {
  const wd = new Intl.DateTimeFormat('es-ES', { weekday: 'short' })
    .format(date)
    .replace(/\.$/, '');
  return wd ? wd.charAt(0).toUpperCase() + wd.slice(1) : '';
};

export function formatTournamentDateRangeEs(rawDates?: string): string {
  if (!rawDates) return '';
  const trimmed = rawDates.trim();
  const rangeMatch = trimmed.match(
    /^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\s*[-–]\s*(\d{1,2})\/(\d{1,2})\/(\d{4})$/
  );
  if (rangeMatch) {
    const startDay = parseInt(rangeMatch[1], 10);
    const startMonthIdx = parseInt(rangeMatch[2], 10) - 1;
    const endYear = parseInt(rangeMatch[6], 10);
    const startYear = rangeMatch[3] ? parseInt(rangeMatch[3], 10) : endYear;
    const endDay = parseInt(rangeMatch[4], 10);
    const endMonthIdx = parseInt(rangeMatch[5], 10) - 1;
    const startMonth = getShortMonthLabelEs(startMonthIdx);
    const endMonth = getShortMonthLabelEs(endMonthIdx);
    if (startMonth && endMonth) {
      if (startYear === endYear && startMonthIdx === endMonthIdx) {
        if (startDay === endDay) return `${startDay} ${endMonth} ${endYear}`;
        return `${startDay}–${endDay} ${endMonth} ${endYear}`;
      }
      if (startYear === endYear) {
        return `${startDay} ${startMonth} – ${endDay} ${endMonth} ${endYear}`;
      }
      return `${startDay} ${startMonth} ${startYear} – ${endDay} ${endMonth} ${endYear}`;
    }
  }
  const singleMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (singleMatch) {
    const day = parseInt(singleMatch[1], 10);
    const monthIdx = parseInt(singleMatch[2], 10) - 1;
    const year = parseInt(singleMatch[3], 10);
    const month = getShortMonthLabelEs(monthIdx);
    if (month) return `${day} ${month} ${year}`;
  }
  const isoRangeMatch = trimmed.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:T[^\s]+)?$/
  );
  if (isoRangeMatch) {
    const d = new Date(
      parseInt(isoRangeMatch[1], 10),
      parseInt(isoRangeMatch[2], 10) - 1,
      parseInt(isoRangeMatch[3], 10)
    );
    if (!Number.isNaN(d.getTime())) {
      return `${d.getDate()} ${getShortMonthLabelEs(d.getMonth())} ${d.getFullYear()}`;
    }
  }
  return trimmed;
}

const parseIsoLocalTimestamp = (iso?: string): Date | null => {
  if (!iso) return null;
  const m = iso.trim().match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/);
  if (!m) return null;
  const d = new Date(
    parseInt(m[1], 10),
    parseInt(m[2], 10) - 1,
    parseInt(m[3], 10),
    m[4] ? parseInt(m[4], 10) : 12,
    m[5] ? parseInt(m[5], 10) : 0,
    0,
    0
  );
  return Number.isNaN(d.getTime()) ? null : d;
};

export function formatRegistrationDeadlineEs(raw?: string): string {
  if (!raw || !raw.trim()) return 'Por confirmar';
  const trimmed = raw.trim();
  const iso = parseIsoLocalTimestamp(trimmed);
  if (iso) {
    const dayNum = iso.getDate();
    const month = getShortMonthLabelEs(iso.getMonth());
    const year = iso.getFullYear();
    const hasTime = /T(\d{2}):(\d{2})/.test(trimmed);
    if (hasTime) {
      const hh = String(iso.getHours()).padStart(2, '0');
      const mm = String(iso.getMinutes()).padStart(2, '0');
      return `${dayNum} ${month} ${year} · ${hh}:${mm}`;
    }
    return `${dayNum} ${month} ${year}`;
  }
  return formatTournamentDateRangeEs(trimmed);
}

const WEEKDAY_NAMES_INDEX: Record<string, number> = {
  domingo: 0,
  lunes: 1,
  martes: 2,
  miercoles: 3,
  miércoles: 3,
  jueves: 4,
  viernes: 5,
  sabado: 6,
  sábado: 6,
};

const parseTournamentDateWindow = (
  rawDates?: string
): { start: Date; end: Date } | null => {
  if (!rawDates) return null;
  const trimmed = rawDates.trim();
  const rangeMatch = trimmed.match(
    /^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\s*[-–]\s*(\d{1,2})\/(\d{1,2})\/(\d{4})$/
  );
  if (rangeMatch) {
    const endYear = parseInt(rangeMatch[6], 10);
    const startYear = rangeMatch[3] ? parseInt(rangeMatch[3], 10) : endYear;
    const start = new Date(startYear, parseInt(rangeMatch[2], 10) - 1, parseInt(rangeMatch[1], 10));
    const end = new Date(endYear, parseInt(rangeMatch[5], 10) - 1, parseInt(rangeMatch[4], 10));
    if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())) {
      return { start, end };
    }
  }
  const singleMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (singleMatch) {
    const d = new Date(
      parseInt(singleMatch[3], 10),
      parseInt(singleMatch[2], 10) - 1,
      parseInt(singleMatch[1], 10)
    );
    if (!Number.isNaN(d.getTime())) {
      return { start: d, end: d };
    }
  }
  return null;
};

const resolveDateForWeekdayInWindow = (
  targetWeekday: number,
  windowDates: { start: Date; end: Date }
): Date => {
  const candidate = new Date(windowDates.start);
  const startDay = windowDates.start.getDay();
  const forwardOffset = (targetWeekday - startDay + 7) % 7;
  candidate.setDate(windowDates.start.getDate() + forwardOffset);
  if (candidate <= new Date(windowDates.end.getTime() + 4 * 86400000)) {
    return candidate;
  }
  return windowDates.start;
};

function formatMatchDateTimeEs(
  scheduledTime?: string,
  tournamentDates?: string,
  includeYear = false,
  scheduledAt?: string
): string {
  const isoDate = parseIsoLocalTimestamp(scheduledAt);
  if (isoDate) {
    const dayLabel = getShortWeekdayLabelEs(isoDate);
    const dayNum = isoDate.getDate();
    const monthLabel = getShortMonthLabelEs(isoDate.getMonth());
    const yearPart = includeYear ? ` ${isoDate.getFullYear()}` : '';
    const hh = String(isoDate.getHours()).padStart(2, '0');
    const mm = String(isoDate.getMinutes()).padStart(2, '0');
    return `${dayLabel} ${dayNum} ${monthLabel}${yearPart} · ${hh}:${mm}`;
  }

  const raw = (scheduledTime || '').trim();
  if (!raw || /^por\s+(programar|definir)$/i.test(raw)) {
    return 'Fecha por confirmar';
  }
  const windowDates = parseTournamentDateWindow(tournamentDates);
  const weekdayMatch = raw.match(/(domingo|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado)/i);
  const timeMatch = raw.match(/(\d{1,2}:\d{2})/);

  if (weekdayMatch && windowDates) {
    const weekdayIdx = WEEKDAY_NAMES_INDEX[weekdayMatch[1].toLowerCase()];
    if (typeof weekdayIdx === 'number') {
      const resolvedDate = resolveDateForWeekdayInWindow(weekdayIdx, windowDates);
      const dayLabel = getShortWeekdayLabelEs(resolvedDate);
      const monthLabel = getShortMonthLabelEs(resolvedDate.getMonth());
      const yearPart = includeYear ? ` ${resolvedDate.getFullYear()}` : '';
      const timePart = timeMatch ? ` · ${timeMatch[1]}` : '';
      return `${dayLabel} ${resolvedDate.getDate()} ${monthLabel}${yearPart}${timePart}`;
    }
  }

  if (timeMatch && windowDates && !weekdayMatch) {
    const d = windowDates.start;
    const dayLabel = getShortWeekdayLabelEs(d);
    const monthLabel = getShortMonthLabelEs(d.getMonth());
    const yearPart = includeYear ? ` ${d.getFullYear()}` : '';
    return `${dayLabel} ${d.getDate()} ${monthLabel}${yearPart} · ${timeMatch[1]}`;
  }

  return raw;
}

const getMatchScheduleSortKey = (
  match: TournamentBracketMatch,
  tournamentDates?: string
): number => {
  const iso = parseIsoLocalTimestamp(match.scheduledAt);
  if (iso) return iso.getTime();
  const raw = (match.scheduledTime || '').trim();
  if (!raw || /^por\s+(programar|definir)$/i.test(raw)) return Number.MAX_SAFE_INTEGER;
  const windowDates = parseTournamentDateWindow(tournamentDates);
  const weekdayMatch = raw.match(/(domingo|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado)/i);
  const timeMatch = raw.match(/(\d{1,2}):(\d{2})/);
  if (weekdayMatch && windowDates) {
    const weekdayIdx = WEEKDAY_NAMES_INDEX[weekdayMatch[1].toLowerCase()];
    if (typeof weekdayIdx === 'number') {
      const d = resolveDateForWeekdayInWindow(weekdayIdx, windowDates);
      if (timeMatch) {
        d.setHours(parseInt(timeMatch[1], 10), parseInt(timeMatch[2], 10), 0, 0);
      }
      return d.getTime();
    }
  }
  return Number.MAX_SAFE_INTEGER - 1;
};

const normalizeMatchStatus = (m: TournamentBracketMatch): 'live' | 'completed' | 'scheduled' => {
  if (m.status === 'live') return 'live';
  if (m.status === 'completed' || m.isCompleted || Boolean(m.winner)) return 'completed';
  return 'scheduled';
};

const formatRoundInstanceLabel = (
  round?: string,
  bracketGroup?: TournamentBracketMatch['bracketGroup']
): string => {
  const clean = (round || '').trim();
  const suffix = bracketGroup === 'consolation' ? ' · Consolación' : '';
  if (!clean) return 'Partido';
  if (clean.toLowerCase() === 'cuartos') return `Cuartos de final${suffix}`;
  if (clean.toLowerCase() === 'semifinal') return `Semifinales${suffix}`;
  if (clean.toLowerCase() === 'final') return `Final${suffix}`;
  return `${clean}${suffix}`;
};

const getRoundSortWeight = (round?: string): number => {
  const clean = (round || '').trim().toLowerCase();
  const jornadaMatch = clean.match(/^jornada\s*(\d+)/i);
  if (jornadaMatch) return 10 + parseInt(jornadaMatch[1], 10);
  const rondaMatch = clean.match(/^ronda\s*(\d+)/i);
  if (rondaMatch) return 10 + parseInt(rondaMatch[1], 10);
  if (/^grupo\s+[úu]nico/i.test(clean)) return 25;
  const grupoMatch = clean.match(/^grupo\s*([a-z])/i);
  if (grupoMatch) return 20 + grupoMatch[1].charCodeAt(0) - 97;
  if (clean === 'cuartos' || clean === 'cuartos de final') return 100;
  if (clean === 'semifinal' || clean === 'semifinales') return 200;
  if (clean === 'final') return 300;
  return 50;
};

const splitPairPlayers = (teamName?: string): { isPlaceholder: boolean; players: string[] } => {
  const trimmed = (teamName || '').trim();
  if (
    !trimmed ||
    /^(ganador|pareja por confirmar|equipo por confirmar|1º|2º|por definir|pendiente)/i.test(trimmed)
  ) {
    return { isPlaceholder: true, players: [trimmed || 'Por definir'] };
  }
  if (!trimmed.includes('/')) {
    return { isPlaceholder: false, players: [trimmed] };
  }
  const parts = trimmed
    .split('/')
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) {
    return { isPlaceholder: true, players: ['Por definir'] };
  }
  return { isPlaceholder: false, players: parts.slice(0, 2) };
};

const getCategoryGenderRestriction = (
  categoryName?: string
): 'male' | 'female' | 'mixed' | 'open' => {
  const lower = (categoryName || '').toLowerCase();
  if (lower.includes('femenin') || /\bfem\b/.test(lower)) return 'female';
  if (lower.includes('mixt')) return 'mixed';
  if (lower.includes('masculin') || /\bmasc\b/.test(lower)) return 'male';
  return 'open';
};

function hasTournamentPrizes(raw?: string): boolean {
  const clean = (raw || '').trim().toLowerCase();
  if (!clean) return false;
  return !/^(sin\s+premios|no\s+hay\s+premios|ninguno|ninguna|no|-)$/.test(clean);
}

function hasTournamentWelcomePack(raw?: string): boolean {
  const clean = (raw || '').trim().toLowerCase();
  if (!clean) return false;
  return !/^(sin\s+welcome\s*pack|no\s+hay\s+welcome\s*pack|no\s+incluye\s+welcome\s*pack|sin\s+regalo|ninguno|ninguna|no|-)$/.test(clean);
}

function getParticipantUnitInfo(
  format: Tournament['format'] | undefined,
  pairs: RegisteredPair[],
  categoryName?: string
): {
  mode: 'players' | 'teams' | 'pairs' | 'mixed';
  plural: string;
  registeredSingular: string;
  registeredPlural: string;
  tableHeader: string;
} {
  const relevantPairs = categoryName ? pairs.filter((p) => p.category === categoryName) : pairs;
  const hasTeams =
    format === 'teams' ||
    (relevantPairs.length > 0 && relevantPairs.every((p) => p.participantType === 'team'));
  if (hasTeams) {
    return {
      mode: 'teams',
      plural: 'equipos',
      registeredSingular: 'equipo inscrito',
      registeredPlural: 'equipos inscritos',
      tableHeader: 'Equipo',
    };
  }
  const hasPlayers = relevantPairs.some((p) => p.participantType === 'player');
  const hasPairs = relevantPairs.some((p) => !p.participantType || p.participantType === 'pair');
  if (hasPlayers && hasPairs && !categoryName) {
    return {
      mode: 'mixed',
      plural: 'inscritos',
      registeredSingular: 'inscrito',
      registeredPlural: 'inscritos',
      tableHeader: 'Participante',
    };
  }
  if (
    format === 'americano' ||
    format === 'mexicano' ||
    (relevantPairs.length > 0 && relevantPairs.every((p) => p.participantType === 'player'))
  ) {
    return {
      mode: 'players',
      plural: 'jugadores',
      registeredSingular: 'jugador inscrito',
      registeredPlural: 'jugadores inscritos',
      tableHeader: 'Jugador',
    };
  }
  return {
    mode: 'pairs',
    plural: 'parejas',
    registeredSingular: 'pareja inscrita',
    registeredPlural: 'parejas inscritas',
    tableHeader: 'Pareja',
  };
}

interface StandingRow {
  name: string;
  pj: number;
  pg: number;
  pp: number;
  points: number;
  diffGames: number;
}

function computeStandingsForMatches(
  format: Tournament['format'] | undefined,
  pairs: RegisteredPair[],
  categoryName: string,
  matches: TournamentBracketMatch[],
  seedFromPairs = true
): StandingRow[] {
  const rows = new Map<string, StandingRow>();
  const catPairs = pairs.filter((p) => p.category === categoryName);
  const usesIndividualPlayers =
    format === 'americano' ||
    format === 'mexicano' ||
    (catPairs.length > 0 && catPairs.every((p) => p.participantType === 'player'));
  const usesTeams =
    format === 'teams' ||
    (catPairs.length > 0 && catPairs.every((p) => p.participantType === 'team'));
  const isPointsMode = format === 'americano' || format === 'mexicano';

  const ensureEntity = (rawName: string) => {
    const trimmed = (rawName || '').trim();
    if (
      !trimmed ||
      /^(ganador|pareja por confirmar|equipo por confirmar|1º|2º|por definir|individual)/i.test(trimmed)
    ) {
      return null;
    }
    if (!rows.has(trimmed)) {
      rows.set(trimmed, { name: trimmed, pj: 0, pg: 0, pp: 0, points: 0, diffGames: 0 });
    }
    return rows.get(trimmed)!;
  };

  if (seedFromPairs) {
    catPairs.forEach((p) => {
      if (p.participantType === 'team') {
        ensureEntity(p.teamName || p.player1.name);
      } else if (usesIndividualPlayers || p.participantType === 'player') {
        ensureEntity(p.player1.name);
        if (!usesIndividualPlayers && p.player2?.name && p.player2.name !== 'Individual') {
          ensureEntity(p.player2.name);
        }
      } else {
        ensureEntity(`${p.player1.name} / ${p.player2.name}`);
      }
    });
  }

  matches.forEach((m) => {
    if (normalizeMatchStatus(m) !== 'completed') return;
    const g1 = (m.set1Team1 ?? 0) + (m.set2Team1 ?? 0) + (m.set3Team1 ?? 0);
    const g2 = (m.set1Team2 ?? 0) + (m.set2Team2 ?? 0) + (m.set3Team2 ?? 0);

    if (usesIndividualPlayers) {
      const side1 = splitPairPlayers(m.team1);
      const side2 = splitPairPlayers(m.team2);
      if (side1.isPlaceholder || side2.isPlaceholder) return;
      const team1Won = m.winner ? m.winner === 1 : g1 >= g2;
      side1.players.forEach((playerName) => {
        const row = ensureEntity(playerName);
        if (!row) return;
        row.pj += 1;
        row.diffGames += g1 - g2;
        if (team1Won) {
          row.pg += 1;
          row.points += isPointsMode ? g1 : 3;
        } else {
          row.pp += 1;
          row.points += isPointsMode ? g1 : 1;
        }
      });
      side2.players.forEach((playerName) => {
        const row = ensureEntity(playerName);
        if (!row) return;
        row.pj += 1;
        row.diffGames += g2 - g1;
        if (!team1Won) {
          row.pg += 1;
          row.points += isPointsMode ? g2 : 3;
        } else {
          row.pp += 1;
          row.points += isPointsMode ? g2 : 1;
        }
      });
      return;
    }

    if (!m.winner && !usesTeams) return;
    const t1 = ensureEntity(m.team1);
    const t2 = ensureEntity(m.team2);
    if (!t1 || !t2) return;
    const team1Won = m.winner ? m.winner === 1 : g1 >= g2;
    t1.pj += 1;
    t2.pj += 1;
    t1.diffGames += g1 - g2;
    t2.diffGames += g2 - g1;
    if (team1Won) {
      t1.pg += 1;
      t1.points += 3;
      t2.pp += 1;
      t2.points += 1;
    } else {
      t2.pg += 1;
      t2.points += 3;
      t1.pp += 1;
      t1.points += 1;
    }
  });

  return Array.from(rows.values()).sort(
    (a, b) => b.points - a.points || b.diffGames - a.diffGames || b.pg - a.pg
  );
}

const PairAvatarStack: React.FC<{
  teamName: string;
  customers: CustomerItem[];
  size?: 'xs' | 'sm' | 'md';
}> = ({ teamName, customers, size = 'xs' }) => {
  const { isPlaceholder, players } = splitPairPlayers(teamName);
  const avatarCls =
    size === 'md'
      ? '!w-8 !h-8 !rounded-full !border-white dark:!border-[#0E2239] !border-2'
      : size === 'sm'
        ? '!w-7 !h-7 !rounded-full !border-white dark:!border-[#0E2239] !border-2'
        : '!w-6 !h-6 !rounded-full !border-white dark:!border-[#0E2239] !border-[1.5px] !text-[9px]';

  if (isPlaceholder) {
    return (
      <div className="w-6 h-6 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[10px] font-bold text-[#64748B] dark:text-slate-400 shrink-0">
        ?
      </div>
    );
  }

  return (
    <div className="flex items-center -space-x-1.5 shrink-0">
      {players.map((pName, idx) => (
        <PlayerAvatar
          key={`${pName}-${idx}`}
          name={pName}
          customers={customers}
          size={size}
          className={avatarCls}
        />
      ))}
    </div>
  );
};

const CHIP_BASE =
  'min-h-[40px] px-4 py-2 rounded-full border text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition cursor-pointer';
const CHIP_ACTIVE =
  'bg-[var(--club-accent)] text-[var(--club-accent-ink)] border-[var(--club-accent)] shadow-2xs';
const CHIP_INACTIVE =
  'bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D] hover:border-[#0B1A2D]/30 dark:hover:border-[var(--club-emphasis-dark)]/50';
const CARD_CLASS =
  'rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D]';

export interface WhiteLabelTournamentDetailProps {
  tournament: Tournament | null;
  isEnrolled: boolean;
  customers: CustomerItem[];
  venues: ClubVenue[];
  showVenueSelector?: boolean;
  tenant: Tenant;
  initialTab?: TournamentDetailTab;
  onTabChange?: (tab: TournamentDetailTab) => void;
  onBack: () => void;
  onOpenRegister: (tournamentId: string) => void;
  onOpenMatch: (tournamentId: string, matchId: string) => void;
  onOpenPlayer: (
    playerSlug: string,
    playerName: string,
    options?: { playerLevel?: number; matchId?: string }
  ) => void;
  onShare: (tournament: Tournament) => void;
}

export const WhiteLabelTournamentDetail: React.FC<WhiteLabelTournamentDetailProps> = ({
  tournament,
  isEnrolled,
  customers,
  venues,
  showVenueSelector = false,
  tenant,
  initialTab = 'resumen',
  onTabChange,
  onBack,
  onOpenRegister,
  onOpenMatch,
  onOpenPlayer,
  onShare,
}) => {
  const [detailTab, setDetailTab] = useState<TournamentDetailTab>(initialTab);
  const [inscriptionSearch, setInscriptionSearch] = useState('');
  const [inscriptionCatFilter, setInscriptionCatFilter] = useState<string>('all');
  const [drawCategory, setDrawCategory] = useState<string>(tournament?.categories[0]?.name || '');
  const [bracketGroupFilter, setBracketGroupFilter] = useState<'main' | 'consolation'>('main');
  const [drawViewMode, setDrawViewMode] = useState<'bracket' | 'list'>('bracket');
  const [scheduleStatusFilter, setScheduleStatusFilter] = useState<
    'all' | 'live' | 'scheduled' | 'completed'
  >('all');

  useEffect(() => {
    setDetailTab(initialTab);
  }, [initialTab, tournament?.id]);

  useEffect(() => {
    setDrawCategory(tournament?.categories[0]?.name || '');
    setBracketGroupFilter('main');
    setInscriptionCatFilter('all');
    setInscriptionSearch('');
  }, [tournament?.id]);

  const selectTab = (next: TournamentDetailTab) => {
    setDetailTab(next);
    onTabChange?.(next);
  };

  const pairs = tournament?.registeredPairs || [];
  const matches = tournament?.brackets || [];
  const categories = tournament?.categories || [];
  const totalPairsCount = pairs.length;
  const playersOnlyCount = pairs.filter((p) => p.participantType === 'player').length;
  const pairsOnlyCount = pairs.filter((p) => !p.participantType || p.participantType === 'pair').length;
  const totalMaxTeams = categories.reduce((acc, c) => acc + c.maxTeams, 0);
  const unitInfo = getParticipantUnitInfo(tournament?.format, pairs);
  const feeScopeText = getTournamentFeeScopeText(tournament?.entryFeeScope);
  const formatLabel = getFormatLabelEs(tournament?.format);
  const scheduledDates = matches
    .map((m) => (m.scheduledAt || '').slice(0, 10))
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
    .sort();
  const effectiveStatus = (tournament
    ? resolveTournamentTemporalStatus({
        status: tournament.status,
        startDate: scheduledDates[0],
        endDate: scheduledDates[scheduledDates.length - 1],
        registrationDeadline: tournament.registrationDeadline,
      })
    : 'upcoming') as Tournament['status'];
  const statusMeta = getTournamentStatusMeta(effectiveStatus);
  const bannerUrl = resolveTournamentBannerUrl(tournament?.bannerUrl);
  const dateRangeLabel = formatTournamentDateRangeEs(tournament?.dates);
  const deadlineLabel = formatRegistrationDeadlineEs(tournament?.registrationDeadline);
  const matchedVenue = venues.find((v) => v.id === tournament?.venueId);
  const venueShort = cleanVenueShortName(
    matchedVenue?.shortName || tournament?.venueName || tenant.name,
    tournament?.venueId
  );
  const venueFullName = localizeVenueName(
    matchedVenue?.name || tournament?.venueName || tenant.name,
    'es'
  );
  const categoryCountLabel =
    categories.length === 1
      ? categories[0].name
      : `${categories.length} categorías`;
  const isRegistrationOpen =
    tournament?.status === 'registration_open' || tournament?.status === 'upcoming';
  const canRegister = !isEnrolled && tournament?.status === 'registration_open';

  const prizesPresent = hasTournamentPrizes(tournament?.prizes);
  const welcomePackPresent = hasTournamentWelcomePack(tournament?.welcomePack);
  const paymentChannelSummary =
    tournament?.paymentMethod === 'online'
      ? 'Pago online disponible'
      : tournament?.paymentMethod === 'club'
        ? 'Pago en recepción del club'
        : 'Pago online o en el club';

  const mixedMaxPlayers =
    unitInfo.mode === 'mixed'
      ? categories
          .filter((c) => !/mixt/i.test(c.name))
          .reduce((acc, c) => acc + c.maxTeams, 0)
      : 0;
  const mixedMaxPairs =
    unitInfo.mode === 'mixed'
      ? categories
          .filter((c) => /mixt/i.test(c.name))
          .reduce((acc, c) => acc + c.maxTeams, 0)
      : 0;
  const isFemaleComp =
    categories.length > 0 &&
    categories.every((c) => getCategoryGenderRestriction(c.name) === 'female');
  const registeredKpiLabel =
    unitInfo.mode === 'teams'
      ? 'Equipos inscritos'
      : unitInfo.mode === 'players'
        ? isFemaleComp
          ? 'Jugadoras inscritas'
          : 'Jugadores inscritos'
        : unitInfo.mode === 'mixed'
          ? 'Participación'
          : 'Parejas inscritas';
  const registeredKpiValue =
    unitInfo.mode === 'mixed'
      ? `${playersOnlyCount} jug. · ${pairsOnlyCount} par.`
      : formatIntegerEs(totalPairsCount);
  const registeredKpiHint =
    unitInfo.mode === 'mixed'
      ? `Máx. ${mixedMaxPlayers} jug. y ${mixedMaxPairs} par.`
      : `De ${formatIntegerEs(totalMaxTeams)} ${unitInfo.plural}`;

  const filteredPairs = useMemo(() => {
    const q = inscriptionSearch.trim().toLowerCase();
    return pairs.filter((p) => {
      if (inscriptionCatFilter !== 'all' && p.category !== inscriptionCatFilter) return false;
      if (!q) return true;
      const haystack = [
        p.player1?.name,
        p.player2?.name,
        p.teamName,
        p.captainName,
        p.category,
        ...(p.rosterNames || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [pairs, inscriptionCatFilter, inscriptionSearch]);

  const activeDrawCat =
    drawCategory && categories.some((c) => c.name === drawCategory)
      ? drawCategory
      : categories[0]?.name || '';

  const categoryMatchesAll = useMemo(
    () => matches.filter((m) => (m.category || activeDrawCat) === activeDrawCat),
    [matches, activeDrawCat]
  );

  const hasConsolationMatches = useMemo(
    () => categoryMatchesAll.some((m) => m.bracketGroup === 'consolation'),
    [categoryMatchesAll]
  );

  const activeGroup = hasConsolationMatches ? bracketGroupFilter : 'main';
  const groupMatches = useMemo(
    () =>
      categoryMatchesAll.filter((m) => (m.bracketGroup || 'main') === activeGroup),
    [categoryMatchesAll, activeGroup]
  );

  const cuartosMatches = groupMatches
    .filter((m) => m.round.toLowerCase() === 'cuartos')
    .sort((a, b) => a.matchIndex - b.matchIndex);
  const semisMatches = groupMatches
    .filter((m) => m.round.toLowerCase() === 'semifinal')
    .sort((a, b) => a.matchIndex - b.matchIndex);
  const finalMatches = groupMatches
    .filter((m) => m.round.toLowerCase() === 'final')
    .sort((a, b) => a.matchIndex - b.matchIndex);

  const finalCompletedWinner = useMemo(() => {
    const fm = finalMatches.find((m) => normalizeMatchStatus(m) === 'completed' && m.winner);
    if (!fm) return null;
    return fm.winner === 1 ? fm.team1 : fm.team2;
  }, [finalMatches]);

  const activeFormat = tournament?.format || 'elimination';
  const showStandings =
    activeFormat === 'league' ||
    activeFormat === 'pozo' ||
    activeFormat === 'league_and_elimination' ||
    activeFormat === 'americano' ||
    activeFormat === 'mexicano' ||
    activeFormat === 'club_ranking' ||
    activeFormat === 'teams';

  const groupStandingsSections = useMemo(() => {
    if (!showStandings) return [];
    const groups = new Map<string, TournamentBracketMatch[]>();
    categoryMatchesAll.forEach((m) => {
      if (/^grupo\s+/i.test(m.round.trim())) {
        const key = m.round.trim();
        const arr = groups.get(key) || [];
        arr.push(m);
        groups.set(key, arr);
      }
    });
    if (groups.size === 0) return [];
    return Array.from(groups.entries()).map(([label, grpMatches]) => ({
      label,
      rows: computeStandingsForMatches(activeFormat, pairs, activeDrawCat, grpMatches, false),
    }));
  }, [showStandings, categoryMatchesAll, activeFormat, pairs, activeDrawCat]);

  const overallStandings = useMemo(() => {
    if (!showStandings || groupStandingsSections.length > 0) return [];
    return computeStandingsForMatches(
      activeFormat,
      pairs,
      activeDrawCat,
      categoryMatchesAll,
      true
    );
  }, [showStandings, groupStandingsSections.length, activeFormat, pairs, activeDrawCat, categoryMatchesAll]);

  const nonKnockoutMatches = useMemo(
    () =>
      groupMatches
        .filter((m) => !['cuartos', 'semifinal', 'final'].includes(m.round.toLowerCase()))
        .sort((a, b) => {
          const rw = getRoundSortWeight(a.round) - getRoundSortWeight(b.round);
          if (rw !== 0) return rw;
          return a.matchIndex - b.matchIndex;
        }),
    [groupMatches]
  );

  const hasKnockoutRounds =
    cuartosMatches.length > 0 || semisMatches.length > 0 || finalMatches.length > 0;

  const filteredScheduleMatches = useMemo(() => {
    return matches
      .filter((m) => scheduleStatusFilter === 'all' || normalizeMatchStatus(m) === scheduleStatusFilter)
      .slice()
      .sort((a, b) => {
        const rw = getRoundSortWeight(a.round) - getRoundSortWeight(b.round);
        if (rw !== 0) return rw;
        const dt =
          getMatchScheduleSortKey(a, tournament?.dates) -
          getMatchScheduleSortKey(b, tournament?.dates);
        if (dt !== 0) return dt;
        return a.matchIndex - b.matchIndex;
      });
  }, [matches, scheduleStatusFilter, tournament?.dates]);

  const groupedSchedule = useMemo(() => {
    const groups: Array<{ roundLabel: string; matches: TournamentBracketMatch[] }> = [];
    filteredScheduleMatches.forEach((m) => {
      const label = formatRoundInstanceLabel(m.round, m.bracketGroup);
      const found = groups.find((g) => g.roundLabel === label);
      if (found) found.matches.push(m);
      else groups.push({ roundLabel: label, matches: [m] });
    });
    return groups;
  }, [filteredScheduleMatches]);

  if (!tournament) {
    return (
      <div className="space-y-4 animate-in fade-in duration-150">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] px-4 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold inline-flex items-center gap-2 text-[#0B1A2D] dark:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver</span>
        </button>
        <div className={`${CARD_CLASS} p-10 text-center space-y-2`}>
          <Trophy className="w-8 h-8 text-[#64748B] dark:text-slate-400 mx-auto" />
          <h1 className="text-lg font-extrabold text-[#0B1A2D] dark:text-white">
            Competición no encontrada
          </h1>
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            Puede que este torneo ya no esté disponible en el calendario del club.
          </p>
        </div>
      </div>
    );
  }

  const renderMatchCard = (m: TournamentBracketMatch, compact = false) => {
    const st = normalizeMatchStatus(m);
    const matchDateLabel = formatMatchDateTimeEs(
      m.scheduledTime,
      tournament.dates,
      false,
      m.scheduledAt
    );
    const hasSet1 = typeof m.set1Team1 === 'number' && typeof m.set1Team2 === 'number';
    const hasSet2 = typeof m.set2Team1 === 'number' && typeof m.set2Team2 === 'number';
    const hasSet3 =
      typeof m.set3Team1 === 'number' &&
      typeof m.set3Team2 === 'number' &&
      (m.set3Team1 > 0 || m.set3Team2 > 0);
    const sets = [
      hasSet1 ? { t1: m.set1Team1 as number, t2: m.set1Team2 as number } : null,
      hasSet2 ? { t1: m.set2Team1 as number, t2: m.set2Team2 as number } : null,
      hasSet3 ? { t1: m.set3Team1 as number, t2: m.set3Team2 as number } : null,
    ].filter((s): s is { t1: number; t2: number } => Boolean(s));

    return (
      <button
        key={m.id}
        type="button"
        onClick={() => onOpenMatch(tournament.id, m.id)}
        className={`w-full text-left rounded-[20px] bg-white dark:bg-[#0E2239] border ${
          compact ? 'p-3.5' : 'p-4'
        } shadow-2xs transition cursor-pointer flex flex-col gap-2.5 ${
          st === 'live'
            ? 'border-[#8B5CF6] ring-2 ring-[#8B5CF6]/15'
            : 'border-[#E5E7EB] dark:border-[#1A314D] hover:border-[#0B1A2D]/35 dark:hover:border-[var(--club-emphasis-dark)]/55'
        }`}
      >
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="min-w-0 text-[11px] font-semibold text-[#64748B] dark:text-slate-400 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            {compact ? (
              <span className="tabular-nums">{matchDateLabel}</span>
            ) : (
              <>
                <span className="text-[#0B1A2D] dark:text-[var(--club-emphasis-dark)] font-bold">
                  {formatRoundInstanceLabel(m.round, m.bracketGroup)}
                </span>
                {m.category && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{m.category}</span>
                  </>
                )}
              </>
            )}
          </div>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 whitespace-nowrap ${
              st === 'live'
                ? 'bg-[#8B5CF6] text-white'
                : st === 'completed'
                  ? 'bg-[var(--club-accent-tint)] dark:bg-[var(--club-accent)]/20 text-[#0B1A2D] dark:text-[var(--club-emphasis-dark)]'
                  : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
            }`}
          >
            {st === 'live' ? 'En juego' : st === 'completed' ? 'Finalizado' : 'Programado'}
          </span>
        </div>

        <div className="space-y-1.5 text-xs">
          {[
            { name: m.team1, seed: m.seed1, isWinner: m.winner === 1, side: 1 as const },
            { name: m.team2, seed: m.seed2, isWinner: m.winner === 2, side: 2 as const },
          ].map((row) => (
            <div
              key={row.side}
              className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-xl ${
                row.isWinner
                  ? 'bg-[var(--club-accent-tint)] dark:bg-[var(--club-accent)]/15 font-bold'
                  : ''
              }`}
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <PairAvatarStack teamName={row.name} customers={customers} size="xs" />
                <div className="min-w-0 flex-1 flex items-center gap-1.5">
                  {row.seed && (
                    <span className="text-[10px] font-bold text-[#64748B] dark:text-slate-400 tabular-nums shrink-0">
                      {row.seed}
                    </span>
                  )}
                  <span
                    className={`break-words leading-snug ${
                      row.isWinner
                        ? 'text-[#0B1A2D] dark:text-white font-extrabold'
                        : 'text-[#0B1A2D] dark:text-slate-200 font-semibold'
                    }`}
                  >
                    {row.name}
                  </span>
                </div>
              </div>
              {sets.length > 0 && (
                <div className="flex items-center gap-1.5 tabular-nums shrink-0">
                  {sets.map((s, idx) => {
                    const val = row.side === 1 ? s.t1 : s.t2;
                    const wonSet = row.side === 1 ? s.t1 > s.t2 : s.t2 > s.t1;
                    return (
                      <span
                        key={idx}
                        className={`w-5 text-center text-[12px] ${
                          wonSet
                            ? 'font-extrabold text-[#0B1A2D] dark:text-[var(--club-emphasis-dark)]'
                            : 'font-semibold text-[#64748B] dark:text-slate-400'
                        }`}
                      >
                        {val}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-[#E5E7EB]/80 dark:border-[#1A314D] flex items-center justify-between gap-2 text-[11px] text-[#64748B] dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
            {!compact && <span className="tabular-nums font-medium">{matchDateLabel}</span>}
            {m.courtName && (
              <>
                {!compact && <span aria-hidden="true">·</span>}
                <span className="truncate">{localizeCourtName(m.courtName, 'es')}</span>
              </>
            )}
          </div>
          <span className="inline-flex items-center gap-0.5 font-bold text-[#0B1A2D] dark:text-[var(--club-emphasis-dark)] shrink-0">
            <span>Ver partido</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </button>
    );
  };

  const renderStandingsTable = (rows: StandingRow[], tableLabel?: string) => {
    const catUnit = getParticipantUnitInfo(tournament.format, pairs, activeDrawCat);
    const renderEntityLinks = (rawName: string) => {
      const { isPlaceholder, players: sidePlayers } = splitPairPlayers(rawName);
      if (isPlaceholder) {
        return <span>{rawName}</span>;
      }
      return (
        <span className="inline-flex flex-wrap items-center gap-x-1 gap-y-0.5">
          {sidePlayers.map((plName, i) => (
            <React.Fragment key={`${plName}-${i}`}>
              {i > 0 && <span className="text-[#64748B] font-normal">/</span>}
              <button
                type="button"
                onClick={() => onOpenPlayer(slugifyPlayerName(plName), plName)}
                className="text-left hover:text-[var(--club-emphasis-light)] dark:hover:text-[var(--club-emphasis-dark)] hover:underline underline-offset-2 cursor-pointer transition"
              >
                {plName}
              </button>
            </React.Fragment>
          ))}
        </span>
      );
    };

    return (
      <div className="space-y-2">
        {tableLabel && (
          <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] pt-1">
            {tableLabel}
          </div>
        )}
        <div className="md:hidden space-y-2">
          {rows.map((row, idx) => (
            <div
              key={row.name}
              className="p-3 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-7 h-7 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center font-extrabold tabular-nums text-[11px] shrink-0 text-[#0B1A2D] dark:text-white">
                  #{idx + 1}
                </span>
                <div className="min-w-0">
                  <div className="font-bold text-[#0B1A2D] dark:text-white break-words leading-snug">
                    {renderEntityLinks(row.name)}
                  </div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums mt-0.5">
                    {formatIntegerEs(row.pj)} PJ · {formatIntegerEs(row.pg)} PG · Dif{' '}
                    {row.diffGames > 0 ? `+${formatIntegerEs(row.diffGames)}` : formatIntegerEs(row.diffGames)}
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0 font-extrabold tabular-nums text-sm text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                {formatIntegerEs(row.points)} pts
              </div>
            </div>
          ))}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                <th className="py-2.5 pr-3">Pos</th>
                <th className="py-2.5 px-3">{catUnit.tableHeader}</th>
                <th className="py-2.5 px-2 text-center">PJ</th>
                <th className="py-2.5 px-2 text-center">PG</th>
                <th className="py-2.5 px-2 text-center">Dif</th>
                <th className="py-2.5 pl-3 text-right">Pts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
              {rows.map((row, idx) => (
                <tr key={row.name} className="hover:bg-[#F5F7F8] dark:hover:bg-white/[0.02]">
                  <td className="py-3 pr-3 font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                    #{idx + 1}
                  </td>
                  <td className="py-3 px-3 font-bold text-[#0B1A2D] dark:text-white break-words">
                    {renderEntityLinks(row.name)}
                  </td>
                  <td className="py-3 px-2 text-center tabular-nums text-[#64748B] dark:text-slate-300">
                    {formatIntegerEs(row.pj)}
                  </td>
                  <td className="py-3 px-2 text-center tabular-nums font-bold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                    {formatIntegerEs(row.pg)}
                  </td>
                  <td className="py-3 px-2 text-center tabular-nums text-[#64748B] dark:text-slate-300">
                    {row.diffGames > 0 ? `+${formatIntegerEs(row.diffGames)}` : formatIntegerEs(row.diffGames)}
                  </td>
                  <td className="py-3 pl-3 text-right tabular-nums font-extrabold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                    {formatIntegerEs(row.points)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="pb-14 space-y-5 animate-in fade-in duration-150">
      {/* MASTER DETAIL BANNER HEADER — same structure as AdminBannerDetailHeader */}
      <section aria-label={tournament.title} className="w-full">
        <div className="relative -mx-4 sm:-mx-6 -mt-5 sm:-mt-7 lg:mx-0 lg:mt-0 lg:rounded-t-[28px] h-48 sm:h-52 md:h-56 overflow-hidden bg-[var(--club-brand-dark)]">
          <img
            src={bannerUrl}
            alt={tournament.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-[center_56%] block"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#071220]/70 via-[#071220]/20 to-[#071220]/50"
          />

          {/* Single Volver pill & Status badge overlaid over the banner */}
          <div className="absolute top-3.5 left-4 right-4 sm:top-4 sm:left-6 sm:right-6 flex items-center justify-between gap-2 z-20">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[40px] px-3.5 rounded-full bg-white/95 dark:bg-[#0B1A2D]/90 backdrop-blur-md border border-black/10 dark:border-white/15 text-[#0B1A2D] dark:text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm hover:bg-white dark:hover:bg-[#0E2239] transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver</span>
            </button>

            <span
              className={`inline-flex items-center px-3 py-1.5 rounded-full text-[11px] font-bold tracking-wide shrink-0 whitespace-nowrap shadow-xs ${statusMeta.badgeClass}`}
            >
              {statusMeta.label}
            </span>
          </div>
        </div>

        {/* Overlapping curved sheet matching AdminBannerDetailHeader */}
        <div className="relative z-10 -mx-4 sm:-mx-6 lg:mx-0 -mt-8 sm:-mt-9 rounded-t-[32px] sm:rounded-t-[36px] bg-[#F5F7F8] dark:bg-[#0B1A2D] px-4 sm:px-6 pt-6 sm:pt-7 pb-2">
          <div className="max-w-3xl mx-auto w-full flex flex-col items-center text-center">
            <div className="mb-2 flex items-center justify-center">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[11.5px] font-bold text-[#0B1A2D] dark:text-[var(--club-emphasis-dark)] shadow-2xs">
                <Trophy className="w-3.5 h-3.5 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />
                <span>
                  {formatLabel} · {categoryCountLabel}
                </span>
              </span>
            </div>

            <h1 className="text-[22px] sm:text-[26px] leading-[1.18] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white text-center text-balance max-w-2xl mx-auto">
              {tournament.title}
            </h1>

            <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[13px] sm:text-sm font-semibold text-[#0B1A2D]/85 dark:text-slate-200 leading-snug">
              <span className="tabular-nums">{dateRangeLabel}</span>
              {showVenueSelector && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{venueShort}</span>
                </>
              )}
            </div>

            {/* Centered pill actions — player-only, single Compartir */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 w-full">
              {canRegister && (
                <button
                  type="button"
                  onClick={() => onOpenRegister(tournament.id)}
                  className="min-h-[44px] px-5 py-2 rounded-full bg-[var(--club-accent)] hover:brightness-95 text-[var(--club-accent-ink)] text-xs sm:text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer shadow-2xs whitespace-nowrap"
                >
                  <Users className="w-4 h-4 shrink-0" />
                  <span>Inscribirme</span>
                </button>
              )}

              {isEnrolled && (
                <span className="min-h-[44px] px-4 py-2 rounded-full bg-[var(--club-accent-tint)] dark:bg-[var(--club-accent)]/20 border border-[var(--club-accent)]/40 text-[#0B1A2D] dark:text-[var(--club-emphasis-dark)] text-xs sm:text-[13px] font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Award className="w-4 h-4 shrink-0" />
                  <span>Pareja confirmada</span>
                </span>
              )}

              <button
                type="button"
                onClick={() => onShare(tournament)}
                className="min-h-[44px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer shadow-2xs whitespace-nowrap"
              >
                <Share2 className="w-4 h-4 shrink-0" />
                <span>Compartir</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Scrollable pill tabs matching AdminTournaments */}
      <nav aria-label="Secciones de la competición" className="-mx-4 sm:mx-0">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar px-4 sm:px-0 pb-1">
          {[
            { id: 'resumen' as const, label: 'Resumen', icon: Award },
            { id: 'inscripciones' as const, label: `Inscritos (${totalPairsCount})`, icon: Users },
            { id: 'cuadros' as const, label: 'Cuadros', icon: GitBranch },
            { id: 'partidos' as const, label: `Partidos (${matches.length})`, icon: Clock },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = detailTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectTab(tab.id)}
                className={`${CHIP_BASE} tabular-nums ${active ? CHIP_ACTIVE : CHIP_INACTIVE}`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* TAB 1: RESUMEN */}
      {detailTab === 'resumen' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {/* 4-card compact KPI strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
            {[
              {
                label: 'Inscripción',
                value: tournament.entryFee > 0 ? formatEuro(tournament.entryFee) : 'Gratuita',
                hint: tournament.entryFee > 0 ? feeScopeText : 'Acceso libre',
                highlight: false,
              },
              {
                label: registeredKpiLabel,
                value: registeredKpiValue,
                hint: registeredKpiHint,
                highlight: true,
              },
              {
                label: 'Categorías',
                value: formatIntegerEs(tournament.categories.length),
                hint:
                  tournament.categories.length === 1 ? 'Categoría activa' : 'Categorías activas',
                highlight: false,
              },
              {
                label: 'Formato',
                value: formatLabel,
                hint: tournament.officialBall || 'Bola oficial del club',
                highlight: false,
              },
            ].map((item) => (
              <div key={item.label} className={`${CARD_CLASS} p-3.5 sm:p-4 shadow-2xs`}>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  {item.label}
                </div>
                <div
                  className={`mt-1 text-base sm:text-lg font-extrabold tracking-tight tabular-nums leading-snug break-words ${
                    item.highlight
                      ? 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
                      : 'text-[#0B1A2D] dark:text-white'
                  }`}
                >
                  {item.value}
                </div>
                <div className="mt-0.5 text-[11px] font-medium text-[#64748B] dark:text-slate-400 truncate">
                  {item.hint}
                </div>
              </div>
            ))}
          </div>

          {/* Ficha de la competición */}
          <div className="space-y-2.5">
            <h2 className="font-bold text-sm text-[#0B1A2D] dark:text-white">
              Ficha de la competición
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {showVenueSelector && (
                <div className={`${CARD_CLASS} px-4 py-3.5 shadow-2xs flex items-start gap-3`}>
                  <div className="w-9 h-9 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Sede
                    </div>
                    <div className="font-bold text-[13.5px] sm:text-sm text-[#0B1A2D] dark:text-white mt-0.5 break-words">
                      {venueFullName}
                    </div>
                    {matchedVenue?.address && (
                      <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400 mt-0.5 truncate">
                        {matchedVenue.address}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className={`${CARD_CLASS} px-4 py-3.5 shadow-2xs flex items-start gap-3`}>
                <div className="w-9 h-9 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    Cierre de inscripción
                  </div>
                  <div className="font-bold text-[13.5px] sm:text-sm text-[#0B1A2D] dark:text-white mt-0.5 tabular-nums break-words">
                    {deadlineLabel}
                  </div>
                  <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400 mt-0.5">
                    Competición: {dateRangeLabel}
                  </div>
                </div>
              </div>

              <div className={`${CARD_CLASS} px-4 py-3.5 shadow-2xs flex items-start gap-3`}>
                <div className="w-9 h-9 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] flex items-center justify-center shrink-0">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    Precio de inscripción
                  </div>
                  <div className="font-bold text-[13.5px] sm:text-sm text-[#0B1A2D] dark:text-white mt-0.5 tabular-nums break-words">
                    {tournament.entryFee > 0
                      ? `${formatEuro(tournament.entryFee)} ${feeScopeText}`
                      : 'Inscripción gratuita'}
                  </div>
                  <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400 mt-0.5">
                    {paymentChannelSummary}
                  </div>
                </div>
              </div>

              <div className={`${CARD_CLASS} px-4 py-3.5 shadow-2xs flex items-start gap-3`}>
                <div className="w-9 h-9 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] flex items-center justify-center shrink-0">
                  <Medal className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    Circuito y ranking
                  </div>
                  <div className="font-bold text-[13.5px] sm:text-sm text-[#0B1A2D] dark:text-white mt-0.5 break-words">
                    {tournament.rankingCategory || 'Circuito oficial del club'}
                  </div>
                  <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400 mt-0.5">
                    {statusMeta.label}
                  </div>
                </div>
              </div>

              <div className={`${CARD_CLASS} px-4 py-3.5 shadow-2xs flex items-start gap-3`}>
                <div className="w-9 h-9 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] flex items-center justify-center shrink-0">
                  <Trophy className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    Premios
                  </div>
                  <div
                    className={`text-[13.5px] sm:text-sm mt-0.5 break-words ${
                      prizesPresent
                        ? 'font-bold text-[#0B1A2D] dark:text-white'
                        : 'font-semibold text-[#64748B] dark:text-slate-300'
                    }`}
                  >
                    {prizesPresent ? tournament.prizes.trim() : 'Sin premios económicos indicados'}
                  </div>
                </div>
              </div>

              <div className={`${CARD_CLASS} px-4 py-3.5 shadow-2xs flex items-start gap-3`}>
                <div className="w-9 h-9 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] flex items-center justify-center shrink-0">
                  <Gift className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    Welcome pack
                  </div>
                  <div
                    className={`text-[13.5px] sm:text-sm mt-0.5 break-words ${
                      welcomePackPresent
                        ? 'font-bold text-[#0B1A2D] dark:text-white'
                        : 'font-semibold text-[#64748B] dark:text-slate-300'
                    }`}
                  >
                    {welcomePackPresent
                      ? (tournament.welcomePack || '').trim()
                      : 'Sin welcome pack incluido'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Descripción y bases resumidas */}
          {(tournament.description || tournament.rulesSummary) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {tournament.description && (
                <div className={`${CARD_CLASS} p-4 sm:p-5 shadow-2xs space-y-1.5`}>
                  <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                    Información general
                  </h2>
                  <p className="text-xs sm:text-[13px] text-[#64748B] dark:text-slate-300 leading-relaxed">
                    {tournament.description}
                  </p>
                </div>
              )}
              {tournament.rulesSummary && (
                <div className={`${CARD_CLASS} p-4 sm:p-5 shadow-2xs space-y-1.5`}>
                  <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]" />
                    <span>Normativa básica</span>
                  </h2>
                  <p className="text-xs sm:text-[13px] text-[#64748B] dark:text-slate-300 leading-relaxed">
                    {tournament.rulesSummary}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Categorías y Cuadro de honor */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-2.5">
              <h2 className="font-bold text-sm text-[#0B1A2D] dark:text-white">Categorías</h2>
              <div className="space-y-2.5">
                {tournament.categories.map((c) => {
                  const countInCat = pairs.filter((p) => p.category === c.name).length;
                  const catUnit = getParticipantUnitInfo(tournament.format, pairs, c.name);
                  const occupancyPct =
                    c.maxTeams > 0 ? Math.min(100, Math.round((countInCat / c.maxTeams) * 100)) : 0;
                  const freeSlots = Math.max(0, c.maxTeams - countInCat);

                  return (
                    <div key={c.name} className={`${CARD_CLASS} px-4 py-3.5 shadow-2xs space-y-2.5`}>
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-[13.5px] sm:text-sm text-[#0B1A2D] dark:text-white break-words">
                            {c.name}
                          </div>
                          <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums">
                            {formatIntegerEs(countInCat)}{' '}
                            {countInCat === 1
                              ? catUnit.registeredSingular
                              : catUnit.registeredPlural}{' '}
                            ·{' '}
                            {freeSlots === 0
                              ? 'Completa'
                              : `${formatIntegerEs(freeSlots)} ${
                                  freeSlots === 1 ? 'plaza libre' : 'plazas libres'
                                }`}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-sm font-extrabold tabular-nums text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                            {formatIntegerEs(countInCat)} / {formatIntegerEs(c.maxTeams)}
                          </span>
                          <span className="block text-[10.5px] font-semibold text-[#64748B] dark:text-slate-400">
                            {catUnit.plural}
                          </span>
                        </div>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB]/80 dark:border-[#1A314D] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--club-accent)] transition-all duration-300"
                          style={{ width: `${occupancyPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <h2 className="font-bold text-sm text-[#0B1A2D] dark:text-white flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]" />
                <span>Cuadro de honor</span>
              </h2>
              {isRegistrationOpen ? (
                <div className={`${CARD_CLASS} p-4 space-y-1.5 text-xs shadow-2xs`}>
                  <div className="font-bold text-[#0B1A2D] dark:text-white">
                    Sin campeones todavía
                  </div>
                  <p className="text-[#64748B] dark:text-slate-400 leading-relaxed">
                    El cuadro de honor se actualizará automáticamente en cuanto se disputen las
                    finales de cada categoría.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {tournament.categories.map((cat) => {
                    const catMatches = matches.filter((b) => (b.category || cat.name) === cat.name);
                    const mainFinal = catMatches.find(
                      (b) => b.round === 'Final' && (!b.bracketGroup || b.bracketGroup === 'main')
                    );
                    const mainWinner =
                      mainFinal && normalizeMatchStatus(mainFinal) === 'completed' && mainFinal.winner
                        ? mainFinal.winner === 1
                          ? mainFinal.team1
                          : mainFinal.team2
                        : null;
                    const consFinal = catMatches.find(
                      (b) => b.round === 'Final' && b.bracketGroup === 'consolation'
                    );
                    const consWinner =
                      consFinal && normalizeMatchStatus(consFinal) === 'completed' && consFinal.winner
                        ? consFinal.winner === 1
                          ? consFinal.team1
                          : consFinal.team2
                        : null;
                    const standingsTop =
                      !mainWinner && !mainFinal && catMatches.some((m) => normalizeMatchStatus(m) === 'completed')
                        ? computeStandingsForMatches(tournament.format, pairs, cat.name, catMatches, false)[0]
                        : null;
                    const headline = mainWinner
                      ? mainWinner
                      : standingsTop
                        ? `${standingsTop.name} (${formatIntegerEs(standingsTop.points)} pts)`
                        : 'Por decidir';

                    return (
                      <div key={cat.name} className={`${CARD_CLASS} p-4 shadow-2xs space-y-1.5`}>
                        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                          <span>{cat.name}</span>
                          <span>
                            {mainWinner
                              ? 'Campeones'
                              : standingsTop
                                ? tournament.status === 'completed'
                                  ? 'Líder final'
                                  : 'Líder provisional'
                                : 'En curso'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <PairAvatarStack
                            teamName={mainWinner || standingsTop?.name || ''}
                            customers={customers}
                            size="sm"
                          />
                          <div className="font-extrabold text-sm text-[#0B1A2D] dark:text-white break-words">
                            {headline}
                          </div>
                        </div>
                        {consWinner && (
                          <div className="text-[11px] text-[#64748B] dark:text-slate-400 pt-1 border-t border-[#E5E7EB]/70 dark:border-[#1A314D]">
                            Consolación: <strong className="text-[#0B1A2D] dark:text-slate-200">{consWinner}</strong>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INSCRITOS */}
      {detailTab === 'inscripciones' && (
        <div className="space-y-4 animate-in fade-in duration-150">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={inscriptionSearch}
                onChange={(e) => setInscriptionSearch(e.target.value)}
                placeholder="Buscar jugador, pareja o equipo..."
                className="w-full min-h-[42px] pl-10 pr-4 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-medium text-[#0B1A2D] dark:text-white placeholder:text-[#64748B] focus:outline-none focus:border-[var(--club-emphasis-light)] dark:focus:border-[var(--club-emphasis-dark)] transition"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-0.5">
              <button
                type="button"
                aria-pressed={inscriptionCatFilter === 'all'}
                onClick={() => setInscriptionCatFilter('all')}
                className={`${CHIP_BASE} tabular-nums ${
                  inscriptionCatFilter === 'all' ? CHIP_ACTIVE : CHIP_INACTIVE
                }`}
              >
                Todas ({formatIntegerEs(totalPairsCount)})
              </button>
              {tournament.categories.map((cat) => {
                const count = pairs.filter((p) => p.category === cat.name).length;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    aria-pressed={inscriptionCatFilter === cat.name}
                    onClick={() => setInscriptionCatFilter(cat.name)}
                    className={`${CHIP_BASE} tabular-nums ${
                      inscriptionCatFilter === cat.name ? CHIP_ACTIVE : CHIP_INACTIVE
                    }`}
                  >
                    {cat.name} ({formatIntegerEs(count)})
                  </button>
                );
              })}
            </div>
          </div>

          {filteredPairs.length === 0 ? (
            <div className={`${CARD_CLASS} p-10 text-center space-y-2 shadow-2xs`}>
              <Users className="w-7 h-7 text-[#64748B] dark:text-slate-400 mx-auto" />
              <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                No hay inscritos que coincidan
              </div>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Prueba con otro filtro o búsqueda para ver las inscripciones registradas.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredPairs.map((p) => {
                const isTeamEntry = p.participantType === 'team';
                const isPlayerEntry = p.participantType === 'player';
                const isConfirmed = p.status === 'confirmed';
                const entryPlayers: Array<{ name: string; level?: number; avatarUrl?: string }> =
                  isTeamEntry
                    ? [
                        {
                          name: p.captainName || p.player1.name,
                          level: p.player1.level,
                          avatarUrl: p.player1.avatarUrl,
                        },
                      ]
                    : isPlayerEntry
                      ? [
                          {
                            name: p.player1.name,
                            level: p.player1.level,
                            avatarUrl: p.player1.avatarUrl,
                          },
                        ]
                      : [
                          {
                            name: p.player1.name,
                            level: p.player1.level,
                            avatarUrl: p.player1.avatarUrl,
                          },
                          {
                            name: p.player2.name,
                            level: p.player2.level,
                            avatarUrl: p.player2.avatarUrl,
                          },
                        ];

                return (
                  <div
                    key={p.id}
                    className={`${CARD_CLASS} px-3.5 py-3.5 sm:px-4 shadow-2xs space-y-3`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 truncate">
                          {p.category}
                        </div>
                        {isTeamEntry && (
                          <div className="font-bold text-[14px] sm:text-[15px] text-[#0B1A2D] dark:text-white mt-0.5 break-words">
                            {p.teamName || p.player1.name}
                          </div>
                        )}
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 ${
                          isConfirmed
                            ? 'bg-[var(--club-accent-tint)] dark:bg-[var(--club-accent)]/20 text-[#0B1A2D] dark:text-[var(--club-emphasis-dark)]'
                            : 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/22 text-[#0B1A2D] dark:text-white border border-[#8B5CF6]/30'
                        }`}
                      >
                        {isConfirmed ? 'Confirmada' : 'Pendiente'}
                      </span>
                    </div>

                    {/* Individually tappable players opening their public profile */}
                    <div
                      className={`grid gap-2 ${
                        entryPlayers.length === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
                      }`}
                    >
                      {entryPlayers.map((pl, idx) => (
                        <button
                          key={`${p.id}-pl-${idx}`}
                          type="button"
                          onClick={() =>
                            onOpenPlayer(slugifyPlayerName(pl.name), pl.name, {
                              playerLevel: pl.level,
                            })
                          }
                          className="w-full min-h-[52px] px-3 py-2 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB]/80 dark:border-[#1A314D] hover:border-[var(--club-emphasis-light)] dark:hover:border-[var(--club-emphasis-dark)] flex items-center justify-between gap-2.5 text-left transition cursor-pointer group"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <PlayerAvatar
                              name={pl.name}
                              avatar={pl.avatarUrl}
                              customers={customers}
                              className="!w-10 !h-10 !rounded-full !border-[#E5E7EB] dark:!border-[#1A314D]"
                            />
                            <div className="min-w-0">
                              <div className="font-bold text-[13px] text-[#0B1A2D] dark:text-white leading-snug break-words">
                                {pl.name}
                              </div>
                              <div className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
                                {isTeamEntry ? 'Capitán · ' : ''}
                                {typeof pl.level === 'number'
                                  ? `Nivel ${formatLevelEs(pl.level)}`
                                  : 'Ver perfil'}
                              </div>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#64748B] group-hover:text-[var(--club-emphasis-light)] dark:group-hover:text-[var(--club-emphasis-dark)] shrink-0 transition" />
                        </button>
                      ))}
                    </div>

                    {isTeamEntry && p.rosterNames && p.rosterNames.length > 0 && (
                      <div className="pt-2 border-t border-[#E5E7EB]/70 dark:border-[#1A314D] flex flex-wrap gap-1.5">
                        {p.rosterNames.map((memberName) => (
                          <button
                            key={memberName}
                            type="button"
                            onClick={() =>
                              onOpenPlayer(slugifyPlayerName(memberName), memberName)
                            }
                            className="px-2.5 py-1 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] hover:border-[var(--club-emphasis-light)] dark:hover:border-[var(--club-emphasis-dark)] text-[11px] font-semibold text-[#0B1A2D] dark:text-slate-200 cursor-pointer transition"
                          >
                            {memberName}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: CUADROS */}
      {detailTab === 'cuadros' && (
        <div className="space-y-4 animate-in fade-in duration-150">
          {/* Category chips + view toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-0.5">
              {tournament.categories.map((cat) => {
                const active = activeDrawCat === cat.name;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setDrawCategory(cat.name);
                      setBracketGroupFilter('main');
                    }}
                    className={`${CHIP_BASE} ${active ? CHIP_ACTIVE : CHIP_INACTIVE}`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>

            {hasKnockoutRounds && (
              <div className="inline-flex items-center p-1 rounded-full bg-[#E5E7EB]/60 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] self-start sm:self-auto shrink-0">
                <button
                  type="button"
                  onClick={() => setDrawViewMode('bracket')}
                  className={`min-h-[34px] px-3 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                    drawViewMode === 'bracket'
                      ? 'bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-white shadow-2xs'
                      : 'text-[#64748B] dark:text-slate-400'
                  }`}
                >
                  <GitBranch className="w-3.5 h-3.5" />
                  <span>Cuadro</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDrawViewMode('list')}
                  className={`min-h-[34px] px-3 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                    drawViewMode === 'list'
                      ? 'bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-white shadow-2xs'
                      : 'text-[#64748B] dark:text-slate-400'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  <span>Lista</span>
                </button>
              </div>
            )}
          </div>

          {/* Main / Consolación switcher */}
          {hasConsolationMatches && (
            <div className="inline-flex items-center p-1 rounded-full bg-[#E5E7EB]/60 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
              <button
                type="button"
                onClick={() => setBracketGroupFilter('main')}
                className={`min-h-[36px] px-4 rounded-full text-xs font-bold transition cursor-pointer ${
                  activeGroup === 'main'
                    ? 'bg-[var(--club-accent)] text-[var(--club-accent-ink)]'
                    : 'text-[#64748B] dark:text-slate-400'
                }`}
              >
                Cuadro principal
              </button>
              <button
                type="button"
                onClick={() => setBracketGroupFilter('consolation')}
                className={`min-h-[36px] px-4 rounded-full text-xs font-bold transition cursor-pointer ${
                  activeGroup === 'consolation'
                    ? 'bg-[var(--club-accent)] text-[var(--club-accent-ink)]'
                    : 'text-[#64748B] dark:text-slate-400'
                }`}
              >
                Consolación
              </button>
            </div>
          )}

          {/* Standings for non-elimination formats */}
          {(groupStandingsSections.length > 0 || overallStandings.length > 0) && (
            <div className={`${CARD_CLASS} p-4 sm:p-5 shadow-2xs space-y-4`}>
              <div className="flex items-center gap-2.5 border-b border-[#E5E7EB] dark:border-[#1A314D] pb-3">
                <div className="w-8 h-8 rounded-xl bg-[var(--club-accent-tint)] dark:bg-[var(--club-accent)]/20 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] flex items-center justify-center shrink-0">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                    Clasificación · {activeDrawCat}
                  </h3>
                  <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                    Actualizada según los partidos finalizados en el club
                  </p>
                </div>
              </div>

              {groupStandingsSections.length > 0
                ? groupStandingsSections.map((sec) => (
                    <div key={sec.label}>{renderStandingsTable(sec.rows, sec.label)}</div>
                  ))
                : renderStandingsTable(overallStandings)}
            </div>
          )}

          {/* Empty state when no matches yet */}
          {groupMatches.length === 0 && overallStandings.length === 0 && groupStandingsSections.length === 0 && (
            <div className={`${CARD_CLASS} p-10 text-center space-y-2 shadow-2xs`}>
              <GitBranch className="w-7 h-7 text-[#64748B] dark:text-slate-400 mx-auto" />
              <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                Cuadro pendiente de publicar
              </div>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                El club publicará los emparejamientos y horarios al cerrar las inscripciones de esta
                categoría.
              </p>
            </div>
          )}

          {/* Knockout Rounds: horizontal snap-scroll (Cuadro) or grid (Lista) */}
          {hasKnockoutRounds && (
            drawViewMode === 'bracket' ? (
              <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto snap-x snap-mandatory pb-2">
                <div className="flex items-start gap-4 min-w-max">
                  {cuartosMatches.length > 0 && (
                    <div className="w-[min(86vw,310px)] sm:w-[310px] shrink-0 snap-start space-y-2.5">
                      <div className="flex items-center justify-between px-1 text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                        <span>Cuartos de final</span>
                        <span className="text-[10px] tabular-nums">
                          {cuartosMatches.length}{' '}
                          {cuartosMatches.length === 1 ? 'partido' : 'partidos'}
                        </span>
                      </div>
                      <div className="space-y-2.5">
                        {cuartosMatches.map((m) => renderMatchCard(m, true))}
                      </div>
                    </div>
                  )}

                  {semisMatches.length > 0 && (
                    <div className="w-[min(86vw,310px)] sm:w-[310px] shrink-0 snap-start space-y-2.5">
                      <div className="flex items-center justify-between px-1 text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                        <span>Semifinales</span>
                        <span className="text-[10px] tabular-nums">
                          {semisMatches.length}{' '}
                          {semisMatches.length === 1 ? 'partido' : 'partidos'}
                        </span>
                      </div>
                      <div className="space-y-2.5">
                        {semisMatches.map((m) => renderMatchCard(m, true))}
                      </div>
                    </div>
                  )}

                  <div className="w-[min(86vw,310px)] sm:w-[310px] shrink-0 snap-start space-y-2.5">
                    <div className="flex items-center justify-between px-1 text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      <span>Final y campeón</span>
                      <span className="text-[10px] tabular-nums">
                        {finalMatches.length}{' '}
                        {finalMatches.length === 1 ? 'partido' : 'partidos'}
                      </span>
                    </div>
                    <div className="space-y-3">
                      {finalMatches.map((m) => renderMatchCard(m, true))}
                      <div
                        className={`w-full p-4 rounded-[20px] border text-center space-y-2 shadow-2xs ${
                          finalCompletedWinner
                            ? 'bg-[var(--club-accent-tint)] dark:bg-[var(--club-accent)]/12 border-[var(--club-accent)]/60'
                            : 'bg-white dark:bg-[#0E2239] border-[#E5E7EB] dark:border-[#1A314D]'
                        }`}
                      >
                        <div className="flex items-center justify-center gap-2.5">
                          <div
                            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                              finalCompletedWinner
                                ? 'bg-[var(--club-accent)] text-[var(--club-accent-ink)]'
                                : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-400 border border-[#E5E7EB] dark:border-[#1A314D]'
                            }`}
                          >
                            <Trophy className="w-5 h-5" />
                          </div>
                          {finalCompletedWinner && (
                            <PairAvatarStack
                              teamName={finalCompletedWinner}
                              customers={customers}
                              size="md"
                            />
                          )}
                        </div>
                        {finalCompletedWinner ? (
                          <>
                            <span className="text-[10px] uppercase font-extrabold tracking-wider text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] block">
                              {/femenin|fem\b|chicas|damas|veteranas/i.test(activeDrawCat)
                                ? 'Campeonas oficiales'
                                : 'Campeones oficiales'}
                            </span>
                            <div className="font-extrabold text-sm text-[#0B1A2D] dark:text-white leading-snug">
                              {finalCompletedWinner}
                            </div>
                          </>
                        ) : (
                          <>
                            <span className="text-[10px] uppercase font-bold tracking-wider text-[#64748B] dark:text-slate-400 block">
                              Campeón por definir
                            </span>
                            <div className="text-xs font-semibold text-[#0B1A2D] dark:text-slate-200">
                              Se asignará al completar la final
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div
                className={`grid grid-cols-1 ${
                  cuartosMatches.length > 0 ? 'md:grid-cols-3' : 'md:grid-cols-2'
                } gap-4`}
              >
                {cuartosMatches.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400 px-1 flex items-center justify-between">
                      <span>Cuartos de final</span>
                      <span className="text-[10px] tabular-nums">{cuartosMatches.length}</span>
                    </div>
                    {cuartosMatches.map((m) => renderMatchCard(m, true))}
                  </div>
                )}
                {semisMatches.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400 px-1 flex items-center justify-between">
                      <span>Semifinales</span>
                      <span className="text-[10px] tabular-nums">{semisMatches.length}</span>
                    </div>
                    {semisMatches.map((m) => renderMatchCard(m, true))}
                  </div>
                )}
                {finalMatches.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400 px-1 flex items-center justify-between">
                      <span>Final</span>
                      <span className="text-[10px] tabular-nums">{finalMatches.length}</span>
                    </div>
                    {finalMatches.map((m) => renderMatchCard(m, true))}
                  </div>
                )}
              </div>
            )
          )}

          {/* Group / Round Matches when not pure knockout */}
          {nonKnockoutMatches.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400 px-1">
                Rondas y jornadas
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {nonKnockoutMatches.map((m) => renderMatchCard(m, false))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: PARTIDOS Y RESULTADOS */}
      {detailTab === 'partidos' && (
        <div className="space-y-4 animate-in fade-in duration-150">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-0.5">
            {[
              { id: 'all' as const, label: `Todos (${formatIntegerEs(matches.length)})` },
              {
                id: 'live' as const,
                label: `En juego (${formatIntegerEs(
                  matches.filter((m) => normalizeMatchStatus(m) === 'live').length
                )})`,
              },
              {
                id: 'scheduled' as const,
                label: `Programados (${formatIntegerEs(
                  matches.filter((m) => normalizeMatchStatus(m) === 'scheduled').length
                )})`,
              },
              {
                id: 'completed' as const,
                label: `Finalizados (${formatIntegerEs(
                  matches.filter((m) => normalizeMatchStatus(m) === 'completed').length
                )})`,
              },
            ].map((f) => {
              const active = scheduleStatusFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setScheduleStatusFilter(f.id)}
                  className={`${CHIP_BASE} tabular-nums ${active ? CHIP_ACTIVE : CHIP_INACTIVE}`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {groupedSchedule.length === 0 ? (
            <div className={`${CARD_CLASS} p-10 text-center space-y-2 shadow-2xs`}>
              <Clock className="w-7 h-7 text-[#64748B] dark:text-slate-400 mx-auto" />
              <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                {matches.length === 0
                  ? 'Todavía no hay partidos publicados'
                  : 'No hay partidos en este filtro'}
              </div>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                {matches.length === 0
                  ? 'Los horarios y resultados aparecerán aquí en cuanto se genere el cuadro.'
                  : 'Cambia el filtro superior para ver el resto de encuentros.'}
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {groupedSchedule.map((group) => (
                <section key={group.roundLabel} className="space-y-2.5">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      {group.roundLabel}
                    </h3>
                    <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                      {group.matches.length}{' '}
                      {group.matches.length === 1 ? 'partido' : 'partidos'}
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {group.matches.map((m) => renderMatchCard(m, false))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* READ-ONLY MATCH ACTA PAGE WITH OWN URL */
export interface WhiteLabelTournamentMatchDetailProps {
  tournament: Tournament | null;
  match: TournamentBracketMatch | null;
  customers: CustomerItem[];
  onBack: () => void;
  onOpenPlayer: (
    playerSlug: string,
    playerName: string,
    options?: { playerLevel?: number; matchId?: string }
  ) => void;
}

export const WhiteLabelTournamentMatchDetail: React.FC<WhiteLabelTournamentMatchDetailProps> = ({
  tournament,
  match,
  customers,
  onBack,
  onOpenPlayer,
}) => {
  if (!tournament || !match) {
    return (
      <div className="space-y-4 animate-in fade-in duration-150">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] px-4 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold inline-flex items-center gap-2 text-[#0B1A2D] dark:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver</span>
        </button>
        <div className={`${CARD_CLASS} p-10 text-center space-y-2`}>
          <Clock className="w-8 h-8 text-[#64748B] dark:text-slate-400 mx-auto" />
          <h1 className="text-lg font-extrabold text-[#0B1A2D] dark:text-white">
            Partido no encontrado
          </h1>
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            Vuelve a la competición para consultar los cuadros y resultados actualizados.
          </p>
        </div>
      </div>
    );
  }

  const st = normalizeMatchStatus(match);
  const roundLabel = formatRoundInstanceLabel(match.round, match.bracketGroup);
  const fullDateLabel = formatMatchDateTimeEs(
    match.scheduledTime,
    tournament.dates,
    true,
    match.scheduledAt
  );
  const team1Info = splitPairPlayers(match.team1);
  const team2Info = splitPairPlayers(match.team2);
  const hasSet3 =
    typeof match.set3Team1 === 'number' &&
    typeof match.set3Team2 === 'number' &&
    (match.set3Team1 > 0 || match.set3Team2 > 0);
  const hasScores = typeof match.set1Team1 === 'number' || typeof match.set1Team2 === 'number';
  const isFemale = getCategoryGenderRestriction(match.category || tournament.categories[0]?.name) === 'female';

  return (
    <div className="space-y-4 max-w-3xl mx-auto pb-12 animate-in fade-in duration-150">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] px-4 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white text-xs font-bold inline-flex items-center gap-1.5 hover:border-[var(--club-emphasis-light)] dark:hover:border-[var(--club-emphasis-dark)] transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]" />
          <span>Volver</span>
        </button>

        <span
          className={`px-3 py-1 rounded-full text-[11px] font-bold shrink-0 ${
            st === 'completed'
              ? 'bg-[var(--club-accent-tint)] dark:bg-[var(--club-accent)]/20 text-[#0B1A2D] dark:text-[var(--club-emphasis-dark)]'
              : st === 'live'
                ? 'bg-[#8B5CF6] text-white'
                : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
          }`}
        >
          {st === 'completed' ? 'Finalizado' : st === 'live' ? 'En juego' : 'Programado'}
        </span>
      </div>

      {/* Match Header */}
      <div className={`${CARD_CLASS} p-4 sm:p-5 shadow-2xs space-y-3`}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] font-extrabold text-[11px] text-[#0B1A2D] dark:text-white">
            {roundLabel}
          </span>
          <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
            {match.category || tournament.categories[0]?.name || ''}
          </span>
        </div>

        <h1 className="text-lg sm:text-xl font-extrabold text-[#0B1A2D] dark:text-white leading-snug">
          {tournament.title}
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] text-xs">
          <div className="flex items-center gap-2 font-semibold text-[#0B1A2D] dark:text-slate-200 tabular-nums">
            <Calendar className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />
            <span>{fullDateLabel}</span>
          </div>
          <div className="flex items-center gap-2 font-semibold text-[#0B1A2D] dark:text-slate-200">
            <MapPin className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />
            <span>
              {match.courtName ? localizeCourtName(match.courtName, 'es') : 'Pista por confirmar'}
            </span>
          </div>
        </div>
      </div>

      {/* Pair Cards with individually tappable players */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[
          {
            key: 't1',
            label: team1Info.isPlaceholder ? 'Pareja 1' : match.team1,
            seed: match.seed1,
            isWinner: match.winner === 1,
            info: team1Info,
          },
          {
            key: 't2',
            label: team2Info.isPlaceholder ? 'Pareja 2' : match.team2,
            seed: match.seed2,
            isWinner: match.winner === 2,
            info: team2Info,
          },
        ].map((side) => (
          <div
            key={side.key}
            className={`rounded-[20px] p-4 border space-y-2.5 ${
              side.isWinner
                ? 'bg-[var(--club-accent-tint)] dark:bg-[var(--club-accent)]/12 border-[var(--club-accent)]'
                : 'bg-white dark:bg-[#0E2239] border-[#E5E7EB] dark:border-[#1A314D]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 min-w-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 truncate">
                {side.label}
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                {side.seed && (
                  <span className="px-1.5 py-0.5 rounded bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[10px] font-bold tabular-nums text-[#64748B] dark:text-slate-300">
                    {side.seed}
                  </span>
                )}
                {side.isWinner && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--club-accent)] text-[var(--club-accent-ink)] text-[10px] font-extrabold">
                    <Trophy className="w-3 h-3" />
                    <span>
                      {side.info.players.length === 1
                        ? isFemale || areAllFemaleNames(side.info.players)
                          ? 'Ganadora'
                          : 'Ganador'
                        : isFemale || areAllFemaleNames(side.info.players)
                          ? 'Ganadoras'
                          : 'Ganadores'}
                    </span>
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              {side.info.isPlaceholder ? (
                <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400 py-2">
                  {side.info.players[0]}
                </div>
              ) : (
                side.info.players.map((playerName, idx) => (
                  <button
                    key={`${side.key}-p-${idx}`}
                    type="button"
                    onClick={() =>
                      onOpenPlayer(slugifyPlayerName(playerName), playerName, {
                        matchId: match.id,
                      })
                    }
                    className="w-full min-h-[48px] px-3 py-2 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB]/80 dark:border-[#1A314D] hover:border-[var(--club-emphasis-light)] dark:hover:border-[var(--club-emphasis-dark)] flex items-center justify-between gap-2 text-left cursor-pointer transition group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PlayerAvatar
                        name={playerName}
                        customers={customers}
                        size="sm"
                        className="!w-9 !h-9 !rounded-full !border-[#E5E7EB] dark:!border-[#1A314D]"
                      />
                      <span className="font-bold text-xs text-[#0B1A2D] dark:text-white truncate">
                        {playerName}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#64748B] group-hover:text-[var(--club-emphasis-light)] dark:group-hover:text-[var(--club-emphasis-dark)] shrink-0" />
                  </button>
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Set-by-set scoreboard */}
      <div className={`${CARD_CLASS} p-4 sm:p-5 shadow-2xs space-y-3`}>
        <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
          Marcador por sets
        </h2>
        {hasScores ? (
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  <th className="py-2 pr-3 text-left">Pareja</th>
                  <th className="py-2 px-3 text-center">Set 1</th>
                  <th className="py-2 px-3 text-center">Set 2</th>
                  {hasSet3 && <th className="py-2 px-3 text-center">Set 3</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
                {[
                  {
                    name: match.team1,
                    s1: match.set1Team1,
                    s2: match.set2Team1,
                    s3: match.set3Team1,
                    won: match.winner === 1,
                  },
                  {
                    name: match.team2,
                    s1: match.set1Team2,
                    s2: match.set2Team2,
                    s3: match.set3Team2,
                    won: match.winner === 2,
                  },
                ].map((r) => (
                  <tr key={r.name}>
                    <td
                      className={`py-3 pr-3 font-bold ${
                        r.won
                          ? 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
                          : 'text-[#0B1A2D] dark:text-white'
                      }`}
                    >
                      {r.name}
                    </td>
                    <td className="py-3 px-3 text-center font-extrabold tabular-nums text-sm text-[#0B1A2D] dark:text-white">
                      {r.s1 ?? '—'}
                    </td>
                    <td className="py-3 px-3 text-center font-extrabold tabular-nums text-sm text-[#0B1A2D] dark:text-white">
                      {r.s2 ?? '—'}
                    </td>
                    {hasSet3 && (
                      <td className="py-3 px-3 text-center font-extrabold tabular-nums text-sm text-[#0B1A2D] dark:text-white">
                        {r.s3 ?? '—'}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            El marcador oficial todavía no se ha registrado.
          </p>
        )}
      </div>
    </div>
  );
};
