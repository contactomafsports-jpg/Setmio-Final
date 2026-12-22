import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import {
  RegisteredPair,
  Tournament,
  TournamentBracketMatch,
  TournamentFormat,
} from '../../types/database';
import {
  Activity,
  ArrowRight,
  Award,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  CreditCard,
  Download,
  Edit3,
  FileText,
  Gift,
  GitBranch,
  Image as ImageIcon,
  List,
  MapPin,
  Maximize2,
  Medal,
  MessageCircle,
  Minus,
  Plus,
  Radio,
  RotateCcw,
  Save,
  Search,
  Settings,
  Share2,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  TrendingDown,
  TrendingUp,
  Trophy,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AdminSectionHeader } from './AdminSectionHeader';
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_CHIP_ACTIVE,
  ADMIN_CHIP_BASE,
  ADMIN_CHIP_INACTIVE,
  ADMIN_DIVIDER_LIST_CLASS,
  ADMIN_FORM_LABEL_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_SEARCH_INPUT_CLASS,
  AdminBannerDetailHeader,
  AdminFormFooter,
  AdminFormHeader,
  AdminFormSheet,
  AdminHorizontalScroll,
  AdminKPIStrip,
  AdminTaskSheet,
  useAdminShell,
  useScrollResetOnOpen,
} from './AdminUI';
import { AdminDocumentPayload, AdminDocumentViewer } from './AdminDocumentViewer';
import { PlayerAvatar } from './modalShared';
import { getRelativeIsoDate } from '../../lib/format';
import {
  adminT,
  formatAdminCurrency,
  formatAdminLevel,
  formatAdminNumber,
  getAdminLocaleTag,
} from '../../lib/adminI18n';
import { buildClubAdminPath, cleanVenueShortName, localizeCourtName, localizeVenueName } from '../../lib/bookingStatus';
import { areAllFemaleNames, getAdminMemberRoleLabel, isFemalePlayerName } from '../../lib/demoMetrics';
import sanmateoTournamentImg from '../../assets/images/sanmateo_advantage_tournament_1796951140225.jpg';
import padelCompetitionBannerImg from '../../assets/images/padel_competition_banner_1797432147237.jpg';

type DetailTabId = 'resumen' | 'inscripciones' | 'cuadros' | 'partidos' | 'bases' | 'ajustes';

const FORMAT_KEYS: Record<TournamentFormat, string> = {
  elimination: 'tourn.fmt.elimination',
  consolation: 'tourn.fmt.consolation',
  league_and_elimination: 'tourn.fmt.league_and_elimination',
  league: 'tourn.fmt.league',
  americano: 'tourn.fmt.americano',
  mexicano: 'tourn.fmt.mexicano',
  club_ranking: 'tourn.fmt.club_ranking',
  teams: 'tourn.fmt.teams',
  pozo: 'tourn.fmt.pozo',
};

const getFormatLabel = (format: TournamentFormat, lang = 'es'): string =>
  adminT(lang, FORMAT_KEYS[format] || 'tourn.fmt.elimination');

const FORMAT_OPTION_VALUES: TournamentFormat[] = [
  'elimination',
  'consolation',
  'league_and_elimination',
  'league',
  'americano',
  'mexicano',
  'club_ranking',
  'teams',
  'pozo',
];

const getFormatOptions = (lang = 'es'): Array<{ value: TournamentFormat; label: string }> =>
  FORMAT_OPTION_VALUES.map((value) => ({
    value,
    label:
      value === 'league_and_elimination'
        ? adminT(lang, 'tourn.fmt.league_and_elimination_opt')
        : getFormatLabel(value, lang),
  }));

const getStatusLabel = (status: Tournament['status'], lang = 'es'): string =>
  adminT(lang, `tourn.status.${status}`, undefined, adminT(lang, 'tourn.status.completed'));

const getShortMonthLabel = (monthIdx: number, lang = 'es'): string => {
  if (monthIdx < 0 || monthIdx > 11) return '';
  return new Intl.DateTimeFormat(getAdminLocaleTag(lang), { month: 'short' })
    .format(new Date(2026, monthIdx, 15))
    .replace(/\.$/, '');
};

const getShortWeekdayLabel = (date: Date, lang = 'es'): string => {
  const wd = new Intl.DateTimeFormat(getAdminLocaleTag(lang), { weekday: 'short' })
    .format(date)
    .replace(/\.$/, '');
  return wd ? wd.charAt(0).toUpperCase() + wd.slice(1) : '';
};

function formatTournamentDateRangeEs(rawDates?: string, lang = 'es'): string {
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
    const startMonth = getShortMonthLabel(startMonthIdx, lang);
    const endMonth = getShortMonthLabel(endMonthIdx, lang);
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
    const month = getShortMonthLabel(monthIdx, lang);
    if (month) return `${day} ${month} ${year}`;
  }
  return trimmed;
}

const normalizeMatchStatus = (m: TournamentBracketMatch): 'live' | 'completed' | 'scheduled' => {
  if (m.status === 'live') return 'live';
  if (m.status === 'completed' || m.isCompleted || Boolean(m.winner)) return 'completed';
  return 'scheduled';
};

const formatRoundInstanceLabel = (
  round?: string,
  bracketGroup?: TournamentBracketMatch['bracketGroup'],
  lang = 'es'
): string => {
  const clean = (round || '').trim();
  const suffix = bracketGroup === 'consolation' ? adminT(lang, 'tourn.round.consolationSuffix') : '';
  if (!clean) return adminT(lang, 'tourn.round.match');
  if (clean.toLowerCase() === 'cuartos') return `${adminT(lang, 'tourn.round.quarters')}${suffix}`;
  if (clean.toLowerCase() === 'semifinal') return `${adminT(lang, 'tourn.round.semi')}${suffix}`;
  if (clean.toLowerCase() === 'final') return `${adminT(lang, 'tourn.round.final')}${suffix}`;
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

const getDefaultTournamentDatesRange = (): string => {
  const s = getRelativeIsoDate(14);
  const e = getRelativeIsoDate(17);
  const [sy, sm, sd] = s.split('-');
  const [ey, em, ed] = e.split('-');
  return sy !== ey
    ? `${sd}/${sm}/${sy} - ${ed}/${em}/${ey}`
    : `${sd}/${sm} - ${ed}/${em}/${ey}`;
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

const localizeTournamentDemoField = (
  tournament: Pick<Tournament, 'id' | 'description' | 'prizes' | 'welcomePack'>,
  field: 'desc' | 'prizes' | 'welcome',
  lang: string
): string => {
  const raw =
    field === 'desc'
      ? tournament.description || ''
      : field === 'prizes'
        ? tournament.prizes || ''
        : tournament.welcomePack || '';
  if (!/^t-2027-(0[1-9]|1[01])$/.test(tournament.id)) return raw;
  const key = `tourn.demo.${tournament.id}.${field}`;
  const esValue = adminT('es', key);
  const translated = adminT(lang, key);
  if (translated !== key && raw.trim() === esValue.trim()) {
    return translated;
  }
  return raw;
};

const splitPairPlayers = (
  teamName?: string
): { isPlaceholder: boolean; players: string[] } => {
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
    const start = new Date(
      startYear,
      parseInt(rangeMatch[2], 10) - 1,
      parseInt(rangeMatch[1], 10)
    );
    const end = new Date(
      endYear,
      parseInt(rangeMatch[5], 10) - 1,
      parseInt(rangeMatch[4], 10)
    );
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
  // Search within start - 2 days through end + 4 days for the matching weekday
  const candidate = new Date(windowDates.start);
  const startDay = windowDates.start.getDay();
  const forwardOffset = (targetWeekday - startDay + 7) % 7;
  candidate.setDate(windowDates.start.getDate() + forwardOffset);
  if (candidate <= new Date(windowDates.end.getTime() + 4 * 86400000)) {
    return candidate;
  }
  return windowDates.start;
};

const parseIsoLocalTimestamp = (iso?: string): Date | null => {
  if (!iso) return null;
  const m = iso.trim().match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!m) return null;
  const d = new Date(
    parseInt(m[1], 10),
    parseInt(m[2], 10) - 1,
    parseInt(m[3], 10),
    parseInt(m[4], 10),
    parseInt(m[5], 10),
    0,
    0
  );
  return Number.isNaN(d.getTime()) ? null : d;
};

const formatMatchDateTimeEs = (
  scheduledTime?: string,
  tournamentDates?: string,
  includeYear = false,
  scheduledAt?: string,
  lang = 'es'
): string => {
  const isoDate = parseIsoLocalTimestamp(scheduledAt);
  if (isoDate) {
    const dayLabel = getShortWeekdayLabel(isoDate, lang);
    const dayNum = isoDate.getDate();
    const monthLabel = getShortMonthLabel(isoDate.getMonth(), lang);
    const yearPart = includeYear ? ` ${isoDate.getFullYear()}` : '';
    const hh = String(isoDate.getHours()).padStart(2, '0');
    const mm = String(isoDate.getMinutes()).padStart(2, '0');
    return `${dayLabel} ${dayNum} ${monthLabel}${yearPart} · ${hh}:${mm}`;
  }

  const raw = (scheduledTime || '').trim();
  if (!raw || /^por\s+(programar|definir)$/i.test(raw)) {
    return adminT(lang, 'tourn.round.dateTbd');
  }
  const windowDates = parseTournamentDateWindow(tournamentDates);
  const weekdayMatch = raw.match(
    /(domingo|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado)/i
  );
  const timeMatch = raw.match(/(\d{1,2}:\d{2})/);

  if (weekdayMatch && windowDates) {
    const weekdayKey = weekdayMatch[1].toLowerCase();
    const weekdayIdx = WEEKDAY_NAMES_INDEX[weekdayKey];
    if (typeof weekdayIdx === 'number') {
      const resolvedDate = resolveDateForWeekdayInWindow(weekdayIdx, windowDates);
      const dayLabel = getShortWeekdayLabel(resolvedDate, lang);
      const dayNum = resolvedDate.getDate();
      const monthLabel = getShortMonthLabel(resolvedDate.getMonth(), lang);
      const yearPart = includeYear ? ` ${resolvedDate.getFullYear()}` : '';
      const timePart = timeMatch ? ` · ${timeMatch[1]}` : '';
      return `${dayLabel} ${dayNum} ${monthLabel}${yearPart}${timePart}`;
    }
  }

  if (timeMatch && windowDates && !weekdayMatch) {
    const d = windowDates.start;
    const dayLabel = getShortWeekdayLabel(d, lang);
    const monthLabel = getShortMonthLabel(d.getMonth(), lang);
    const yearPart = includeYear ? ` ${d.getFullYear()}` : '';
    return `${dayLabel} ${d.getDate()} ${monthLabel}${yearPart} · ${timeMatch[1]}`;
  }

  return raw;
};

const getMatchScheduleSortKey = (
  match: TournamentBracketMatch,
  tournamentDates?: string
): number => {
  const isoDate = parseIsoLocalTimestamp(match.scheduledAt);
  if (isoDate) {
    return isoDate.getTime() + match.matchIndex;
  }
  const raw = (match.scheduledTime || '').trim();
  const windowDates = parseTournamentDateWindow(tournamentDates);
  const weekdayMatch = raw.match(
    /(domingo|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado)/i
  );
  const timeMatch = raw.match(/(\d{1,2}):(\d{2})/);
  const minutes = timeMatch
    ? parseInt(timeMatch[1], 10) * 60 + parseInt(timeMatch[2], 10)
    : 23 * 60 + 59;

  if (weekdayMatch && windowDates) {
    const weekdayIdx = WEEKDAY_NAMES_INDEX[weekdayMatch[1].toLowerCase()];
    if (typeof weekdayIdx === 'number') {
      const resolved = resolveDateForWeekdayInWindow(weekdayIdx, windowDates);
      return resolved.getTime() + minutes * 60000;
    }
  }
  return (windowDates?.start.getTime() ?? 0) + minutes * 60000 + match.matchIndex;
};

const formatMatchScoreSummary = (match: TournamentBracketMatch): string | null => {
  const hasSet1 =
    typeof match.set1Team1 === 'number' && typeof match.set1Team2 === 'number';
  const hasSet2 =
    typeof match.set2Team1 === 'number' && typeof match.set2Team2 === 'number';
  const hasSet3 =
    typeof match.set3Team1 === 'number' &&
    typeof match.set3Team2 === 'number' &&
    (match.set3Team1 > 0 || match.set3Team2 > 0);
  if (!hasSet1 && !hasSet2 && !hasSet3) return null;
  const parts: string[] = [];
  if (hasSet1) parts.push(`${match.set1Team1}-${match.set1Team2}`);
  if (hasSet2) parts.push(`${match.set2Team1}-${match.set2Team2}`);
  if (hasSet3) parts.push(`${match.set3Team1}-${match.set3Team2}`);
  return parts.join(' · ');
};

const PairAvatarStack: React.FC<{
  teamName?: string;
  customers: ReturnType<typeof useApp>['customers'];
  size?: 'xs' | 'sm' | 'md';
  ringClass?: string;
}> = ({ teamName, customers, size = 'sm', ringClass = 'ring-white dark:ring-[#0E2239]' }) => {
  const { isPlaceholder, players } = splitPairPlayers(teamName);
  const circleDims =
    size === 'xs'
      ? '!w-6 !h-6 text-[9px]'
      : size === 'md'
        ? '!w-8 !h-8 text-[10px]'
        : '!w-7 !h-7 text-[10px]';

  if (isPlaceholder) {
    return (
      <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
        <span
          className={`${circleDims.replace(/!/g, '')} rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-dashed border-[#64748B]/45 dark:border-slate-500/50 text-[#64748B] dark:text-slate-400 font-bold inline-flex items-center justify-center`}
        >
          ?
        </span>
        <span
          className={`${circleDims.replace(/!/g, '')} rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-dashed border-[#64748B]/45 dark:border-slate-500/50 text-[#64748B] dark:text-slate-400 font-bold inline-flex items-center justify-center`}
        >
          ?
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1 shrink-0">
      {players.map((playerName, idx) => (
        <PlayerAvatar
          key={`${playerName}-${idx}`}
          name={playerName}
          customers={customers}
          className={`${circleDims} !rounded-full !border-[#E5E7EB] dark:!border-[#1A314D]`}
        />
      ))}
    </div>
  );
};

type TournamentCategoryInput = {
  name: string;
  gender?: 'masculino' | 'femenino' | 'mixto';
  divisionLabel?: string;
  ageGroup?: string;
};

function formatTournamentCategoryDisplay(
  cat: TournamentCategoryInput,
  lang = 'es'
): {
  genderLabel: string | null;
  divisionLabel: string;
  ageLabel: string | null;
  fullLabel: string;
} {
  const rawName = (cat.name || '').trim();
  const normalized = rawName.toLowerCase();

  let genderLabel: string | null =
    cat.gender === 'masculino'
      ? adminT(lang, 'tourn.cat.gender.male')
      : cat.gender === 'femenino'
        ? adminT(lang, 'tourn.cat.gender.female')
        : cat.gender === 'mixto'
          ? adminT(lang, 'tourn.cat.gender.mixed')
          : null;

  if (!genderLabel) {
    if (/\b(masculin[oa]s?|masc\.?|chicos)\b/i.test(rawName)) {
      genderLabel = adminT(lang, 'tourn.cat.gender.male');
    } else if (/\b(femenin[oa]s?|fem\.?|chicas)\b/i.test(rawName)) {
      genderLabel = adminT(lang, 'tourn.cat.gender.female');
    } else if (/\b(mixt[oa]s?)\b/i.test(rawName)) {
      genderLabel = adminT(lang, 'tourn.cat.gender.mixed');
    }
  }

  let ageLabel: string | null = cat.ageGroup ? cat.ageGroup.trim() : null;
  if (!ageLabel) {
    if (/\b(veteran[oa]s?|vet\.?)\b/i.test(rawName) || /\+\s?(35|40|45|50|55)\b/.test(normalized)) {
      ageLabel = adminT(lang, 'tourn.cat.age.veterans');
    } else if (/\b(menores|sub[-\s]?\d{2}|cadete|infantil|alev[ií]n|benjam[ií]n|j[uú]nior)\b/i.test(rawName)) {
      ageLabel = adminT(lang, 'tourn.cat.age.juniors');
    } else if (genderLabel || /\babsolut[oa]\b/i.test(rawName)) {
      ageLabel = adminT(lang, 'tourn.cat.age.absolute');
    }
  }

  let divisionLabel = (cat.divisionLabel || '').trim();
  if (!divisionLabel) {
    divisionLabel = rawName
      .replace(/\b(categor[ií]a|cat\.?)\b/gi, '')
      .replace(/\b(masculin[oa]s?|femenin[oa]s?|mixt[oa]s?|masc\.?|fem\.?)\b/gi, '')
      .replace(/\b(absolut[oa]s?|veteran[oa]s?|menores)\b/gi, '')
      .replace(/[·\-–]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!divisionLabel) {
      divisionLabel = rawName;
    }
  }

  const parts = [genderLabel, divisionLabel, ageLabel].filter(Boolean) as string[];
  return {
    genderLabel,
    divisionLabel,
    ageLabel,
    fullLabel: parts.join(' · '),
  };
}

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

function formatTournamentWithDe(title?: string, lang = 'es'): string {
  const clean = (title || '').trim();
  if (!clean) return adminT(lang, 'tourn.toast.ofComp');
  if (lang === 'es') {
    if (/^(copa|liga)\b/i.test(clean)) return `de la ${clean}`;
    if (/^(i|ii|iii|iv|v|open|torneo|master|ranking|pozo|americano|mexicano|circuito|campeonato|el)\b/i.test(clean)) {
      return `del ${clean}`;
    }
    return `de ${clean}`;
  }
  return adminT(lang, 'tourn.toast.ofTitle', { title: clean });
}

function getTournamentFeeScopeText(scope?: Tournament['entryFeeScope'], lang = 'es'): string {
  if (scope === 'team') return adminT(lang, 'tourn.fee.team');
  if (scope === 'pair') return adminT(lang, 'tourn.fee.pair');
  return adminT(lang, 'tourn.fee.player');
}

function getTournamentFeeScopeShort(scope?: Tournament['entryFeeScope'], lang = 'es'): string {
  if (scope === 'team') return adminT(lang, 'tourn.feeShort.team');
  if (scope === 'pair') return adminT(lang, 'tourn.feeShort.pair');
  return adminT(lang, 'tourn.feeShort.player');
}

function getFormatBasesSpec(tournament: Tournament, lang = 'es'): {
  ballPolicySubtitle: string;
  scoringTitle: string;
  scoringRows: Array<{ label: string; value: string }>;
  scoringSummary: string;
} {
  const fmt = tournament.format || 'elimination';
  const rp = tournament.rankingPoints;
  const champ = rp?.champion ?? 500;
  const fin = rp?.finalist ?? 320;
  const semi = rp?.semifinalist ?? 200;
  const qf = rp?.quarterfinalist ?? 110;
  const tr = (k: string, p?: Record<string, string | number>) => adminT(lang, k, p);

  switch (fmt) {
    case 'league':
      return {
        ballPolicySubtitle: tr('tourn.bases.ball.league'),
        scoringTitle: tr('tourn.bases.scoringTitleClass'),
        scoringRows: [
          { label: tr('tourn.bases.row.winRound'), value: '3 pts' },
          { label: tr('tourn.bases.row.lossRound'), value: '1 pt' },
          { label: tr('tourn.bases.row.tiebreak'), value: tr('tourn.bases.row.tiebreakGames') },
          { label: tr('tourn.bases.row.leagueChamp'), value: `${champ} pts` },
        ],
        scoringSummary: tr('tourn.bases.sum.league', { champ }),
      };
    case 'league_and_elimination':
      return {
        ballPolicySubtitle: tr('tourn.bases.ball.league_and_elimination'),
        scoringTitle: tr('tourn.bases.scoringTitleClass'),
        scoringRows: [
          { label: tr('tourn.bases.row.winGroup'), value: '3 pts' },
          { label: tr('tourn.bases.row.lossGroup'), value: '1 pt' },
          { label: tr('tourn.bases.row.semiAdvance'), value: tr('tourn.bases.row.semiAdvanceVal') },
          { label: tr('tourn.bases.row.champFin'), value: `${champ} / ${fin} pts` },
        ],
        scoringSummary: tr('tourn.bases.sum.league_and_elimination', { champ, fin }),
      };
    case 'americano':
      return {
        ballPolicySubtitle: tr('tourn.bases.ball.americano'),
        scoringTitle: tr('tourn.bases.scoringTitleClass'),
        scoringRows: [
          { label: tr('tourn.bases.row.matchScore'), value: tr('tourn.bases.row.pts21') },
          { label: tr('tourn.bases.row.indivScore'), value: tr('tourn.bases.row.indivScoreAm') },
          { label: tr('tourn.bases.row.rotation'), value: tr('tourn.bases.row.rotationVal') },
          { label: tr('tourn.bases.row.tiebreak'), value: tr('tourn.bases.row.tiebreakPts') },
        ],
        scoringSummary: tr('tourn.bases.sum.americano'),
      };
    case 'mexicano':
      return {
        ballPolicySubtitle: tr('tourn.bases.ball.mexicano'),
        scoringTitle: tr('tourn.bases.scoringTitleClass'),
        scoringRows: [
          { label: tr('tourn.bases.row.matchScore'), value: tr('tourn.bases.row.pts21') },
          { label: tr('tourn.bases.row.pairing'), value: tr('tourn.bases.row.pairingVal') },
          { label: tr('tourn.bases.row.indivScore'), value: tr('tourn.bases.row.indivScoreMx') },
          { label: tr('tourn.bases.row.tiebreak'), value: tr('tourn.bases.row.tiebreakPts') },
        ],
        scoringSummary: tr('tourn.bases.sum.mexicano'),
      };
    case 'pozo':
      return {
        ballPolicySubtitle: tr('tourn.bases.ball.pozo'),
        scoringTitle: tr('tourn.bases.scoringTitleClass'),
        scoringRows: [
          { label: tr('tourn.bases.row.turnFmt'), value: tr('tourn.bases.row.turnFmtVal') },
          { label: tr('tourn.bases.row.winLoss'), value: tr('tourn.bases.row.winLossVal') },
          { label: tr('tourn.bases.row.mobility'), value: tr('tourn.bases.row.mobilityVal') },
          { label: tr('tourn.bases.row.headPozo'), value: tr('tourn.bases.row.headPozoVal') },
        ],
        scoringSummary: tr('tourn.bases.sum.pozo'),
      };
    case 'club_ranking':
      return {
        ballPolicySubtitle: tr('tourn.bases.ball.club_ranking'),
        scoringTitle: tr('tourn.bases.scoringTitleClass'),
        scoringRows: [
          { label: tr('tourn.bases.row.winMatch'), value: '3 pts' },
          { label: tr('tourn.bases.row.lossMatch'), value: '1 pt' },
          { label: tr('tourn.bases.row.units'), value: tr('tourn.bases.row.unitsVal') },
          { label: tr('tourn.bases.row.tiebreak'), value: tr('tourn.bases.row.tiebreakClub') },
        ],
        scoringSummary: tr('tourn.bases.sum.club_ranking'),
      };
    case 'teams':
      return {
        ballPolicySubtitle: tr('tourn.bases.ball.teams'),
        scoringTitle: tr('tourn.bases.scoringTitleClass'),
        scoringRows: [
          { label: tr('tourn.bases.row.seriesFmt'), value: tr('tourn.bases.row.seriesFmtVal') },
          { label: tr('tourn.bases.row.winSeries'), value: '3 pts' },
          { label: tr('tourn.bases.row.lossSeries'), value: '1 pt' },
          { label: tr('tourn.bases.row.tiebreak'), value: tr('tourn.bases.row.tiebreakTeam') },
        ],
        scoringSummary: tr('tourn.bases.sum.teams'),
      };
    case 'consolation':
      return {
        ballPolicySubtitle: tr('tourn.bases.ball.consolation'),
        scoringTitle: tr('tourn.bases.scoringTitleRank'),
        scoringRows: [
          { label: tr('tourn.bases.row.champMain'), value: `${champ} pts` },
          { label: tr('tourn.bases.row.finMain'), value: `${fin} pts` },
          { label: tr('tourn.bases.row.semi'), value: `${semi} pts` },
          { label: tr('tourn.bases.row.champCons'), value: `${Math.round(champ * 0.3)} pts` },
        ],
        scoringSummary: tr('tourn.bases.sum.consolation', { champ, fin, cons: Math.round(champ * 0.3) }),
      };
    case 'elimination':
    default:
      return {
        ballPolicySubtitle: tr('tourn.bases.ball.elimination'),
        scoringTitle: tr('tourn.bases.scoringTitleRank'),
        scoringRows: [
          { label: tr('tourn.bases.row.champ'), value: `${champ} pts` },
          { label: tr('tourn.bases.row.finalist'), value: `${fin} pts` },
          { label: tr('tourn.bases.row.semi'), value: `${semi} pts` },
          { label: tr('tourn.bases.row.qf'), value: `${qf} pts` },
        ],
        scoringSummary: tr('tourn.bases.sum.elimination', { champ, fin, semi }),
      };
  }
}

type ParticipantUnitMode = 'pairs' | 'players' | 'teams' | 'mixed';

function getParticipantUnitInfo(
  format: Tournament['format'] | undefined,
  pairs: RegisteredPair[],
  categoryName?: string,
  lang = 'es'
): {
  mode: ParticipantUnitMode;
  singular: string;
  plural: string;
  registeredSingular: string;
  registeredPlural: string;
  tableHeader: string;
} {
  if (format === 'teams') {
    return {
      mode: 'teams',
      singular: adminT(lang, 'tourn.unit.team.one'),
      plural: adminT(lang, 'tourn.unit.team.many'),
      registeredSingular: adminT(lang, 'tourn.unit.team.regOne'),
      registeredPlural: adminT(lang, 'tourn.unit.team.regMany'),
      tableHeader: adminT(lang, 'tourn.unit.team.header'),
    };
  }
  const scoped = categoryName
    ? pairs.filter((p) => p.category === categoryName)
    : pairs;
  const hasPlayerEntries = scoped.some((p) => p.participantType === 'player');
  const hasPairEntries = scoped.some((p) => !p.participantType || p.participantType === 'pair');
  const clubRankingFallbackPlayers =
    format === 'club_ranking' &&
    Boolean(categoryName) &&
    scoped.length === 0 &&
    !/mixt/i.test(categoryName || '');
  if (
    format === 'americano' ||
    format === 'mexicano' ||
    clubRankingFallbackPlayers ||
    (hasPlayerEntries && !hasPairEntries)
  ) {
    return {
      mode: 'players',
      singular: adminT(lang, 'tourn.unit.player.one'),
      plural: adminT(lang, 'tourn.unit.player.many'),
      registeredSingular: adminT(lang, 'tourn.unit.player.regOne'),
      registeredPlural: adminT(lang, 'tourn.unit.player.regMany'),
      tableHeader: adminT(lang, 'tourn.unit.player.header'),
    };
  }
  if (hasPlayerEntries && hasPairEntries) {
    return {
      mode: 'mixed',
      singular: adminT(lang, 'tourn.unit.mixed.one'),
      plural: adminT(lang, 'tourn.unit.mixed.many'),
      registeredSingular: adminT(lang, 'tourn.unit.mixed.regOne'),
      registeredPlural: adminT(lang, 'tourn.unit.mixed.regMany'),
      tableHeader: adminT(lang, 'tourn.unit.mixed.header'),
    };
  }
  return {
    mode: 'pairs',
    singular: adminT(lang, 'tourn.unit.pair.one'),
    plural: adminT(lang, 'tourn.unit.pair.many'),
    registeredSingular: adminT(lang, 'tourn.unit.pair.regOne'),
    registeredPlural: adminT(lang, 'tourn.unit.pair.regMany'),
    tableHeader: adminT(lang, 'tourn.unit.pair.header'),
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

const buildProvisionalBracketForCategory = (
  category: string,
  pairs: RegisteredPair[],
  format: Tournament['format'] = 'elimination'
): TournamentBracketMatch[] => {
  const catPairs = pairs.filter((p) => p.category === category);
  const labelFor = (idx: number) => {
    const p = catPairs[idx];
    if (!p) return format === 'teams' ? `Equipo por confirmar ${idx + 1}` : `Pareja por confirmar ${idx + 1}`;
    if (p.participantType === 'team') return p.teamName || p.player1.name;
    if (p.participantType === 'player') return p.player1.name;
    return `${p.player1.name} / ${p.player2.name}`;
  };

  if (format === 'americano' || format === 'mexicano') {
    const playerLabel = (idx: number) => catPairs[idx]?.player1.name || `Jugador ${idx + 1}`;
    const roundTag = format === 'mexicano' ? 'Ronda 1 · Nivelación' : 'Ronda 1 · Rotación';
    const roundTag2 = format === 'mexicano' ? 'Ronda 2 · Por nivel' : 'Ronda 2 · Rotación';
    return [
      {
        id: `prov-${category}-am1`,
        category,
        round: roundTag,
        matchIndex: 1,
        seed1: 'Pista 1',
        team1: `${playerLabel(0)} / ${playerLabel(1)}`,
        team2: `${playerLabel(2)} / ${playerLabel(3)}`,
        courtName: 'Pista 1 — Panorámica',
        scheduledTime: 'Por programar',
        status: 'scheduled',
        isCompleted: false,
      },
      {
        id: `prov-${category}-am2`,
        category,
        round: roundTag2,
        matchIndex: 2,
        seed1: 'Pista 1',
        team1: `${playerLabel(0)} / ${playerLabel(2)}`,
        team2: `${playerLabel(1)} / ${playerLabel(3)}`,
        courtName: 'Pista 1 — Panorámica',
        scheduledTime: 'Por programar',
        status: 'scheduled',
        isCompleted: false,
      },
    ];
  }

  if (format === 'league' || format === 'club_ranking' || format === 'teams') {
    const seedPrefix = format === 'teams' ? 'EQ' : 'P';
    return [
      {
        id: `prov-${category}-l1`,
        category,
        round: 'Jornada 1',
        matchIndex: 1,
        seed1: `${seedPrefix}1`,
        seed2: `${seedPrefix}2`,
        team1: labelFor(0),
        team2: labelFor(1),
        courtName: 'Pista 1 — Panorámica WPT',
        scheduledTime: 'Por programar',
        status: 'scheduled',
        isCompleted: false,
      },
      {
        id: `prov-${category}-l2`,
        category,
        round: 'Jornada 1',
        matchIndex: 2,
        seed1: `${seedPrefix}3`,
        seed2: `${seedPrefix}4`,
        team1: labelFor(2),
        team2: labelFor(3),
        courtName: 'Pista 2 Panorámica',
        scheduledTime: 'Por programar',
        status: 'scheduled',
        isCompleted: false,
      },
      {
        id: `prov-${category}-l3`,
        category,
        round: 'Jornada 2',
        matchIndex: 3,
        seed1: `${seedPrefix}1`,
        seed2: `${seedPrefix}3`,
        team1: labelFor(0),
        team2: labelFor(2),
        courtName: 'Pista 1 — Panorámica WPT',
        scheduledTime: 'Por programar',
        status: 'scheduled',
        isCompleted: false,
      },
      {
        id: `prov-${category}-l4`,
        category,
        round: 'Jornada 2',
        matchIndex: 4,
        seed1: `${seedPrefix}2`,
        seed2: `${seedPrefix}4`,
        team1: labelFor(1),
        team2: labelFor(3),
        courtName: 'Pista 2 Panorámica',
        scheduledTime: 'Por programar',
        status: 'scheduled',
        isCompleted: false,
      },
    ];
  }

  if (format === 'pozo') {
    return [
      {
        id: `prov-${category}-pz1`,
        category,
        round: 'Ronda 1 · Pozo',
        matchIndex: 1,
        seed1: 'Pista 1',
        team1: labelFor(0),
        team2: labelFor(1),
        courtName: 'Pista 1 · Cabeza de Pozo',
        scheduledTime: 'Por programar',
        status: 'scheduled',
        isCompleted: false,
      },
      {
        id: `prov-${category}-pz2`,
        category,
        round: 'Ronda 1 · Pozo',
        matchIndex: 2,
        seed1: 'Pista 2',
        team1: labelFor(2),
        team2: labelFor(3),
        courtName: 'Pista 2 · Subida/Bajada',
        scheduledTime: 'Por programar',
        status: 'scheduled',
        isCompleted: false,
      },
      {
        id: `prov-${category}-pz3`,
        category,
        round: 'Ronda 2 · Pozo',
        matchIndex: 3,
        seed1: 'Pista 1',
        team1: 'Ganador Pista 1 (R1)',
        team2: 'Ganador Pista 2 (Sube)',
        courtName: 'Pista 1 · Cabeza de Pozo',
        scheduledTime: 'Por programar',
        status: 'scheduled',
        isCompleted: false,
      },
      {
        id: `prov-${category}-pz4`,
        category,
        round: 'Ronda 2 · Pozo',
        matchIndex: 4,
        seed1: 'Pista 2',
        team1: '2º Pista 1 (Baja)',
        team2: '2º Pista 2 (Mantiene)',
        courtName: 'Pista 2 · Subida/Bajada',
        scheduledTime: 'Por programar',
        status: 'scheduled',
        isCompleted: false,
      },
    ];
  }

  if (format === 'league_and_elimination') {
    return [
      {
        id: `prov-${category}-g1`,
        category,
        round: 'Grupo A',
        matchIndex: 1,
        seed1: 'G-A',
        team1: labelFor(0),
        team2: labelFor(3),
        courtName: 'Pista 1 — Panorámica WPT',
        scheduledTime: 'Por programar',
        status: 'scheduled',
        isCompleted: false,
      },
      {
        id: `prov-${category}-g2`,
        category,
        round: 'Grupo B',
        matchIndex: 2,
        seed1: 'G-B',
        team1: labelFor(1),
        team2: labelFor(2),
        courtName: 'Pista 2 Panorámica',
        scheduledTime: 'Por programar',
        status: 'scheduled',
        isCompleted: false,
      },
      {
        id: `prov-${category}-sf1`,
        category,
        round: 'Semifinal',
        matchIndex: 1,
        team1: '1º Grupo A',
        team2: '2º Grupo B',
        courtName: 'Pista 1 — Panorámica WPT',
        scheduledTime: 'Por programar',
        status: 'scheduled',
        isCompleted: false,
      },
      {
        id: `prov-${category}-sf2`,
        category,
        round: 'Semifinal',
        matchIndex: 2,
        team1: '1º Grupo B',
        team2: '2º Grupo A',
        courtName: 'Pista 2 Panorámica',
        scheduledTime: 'Por programar',
        status: 'scheduled',
        isCompleted: false,
      },
      {
        id: `prov-${category}-f1`,
        category,
        round: 'Final',
        matchIndex: 1,
        team1: 'Ganador Semifinal 1',
        team2: 'Ganador Semifinal 2',
        courtName: 'Pista 1 — Panorámica WPT',
        scheduledTime: 'Por programar',
        status: 'scheduled',
        isCompleted: false,
      },
    ];
  }

  if (catPairs.length >= 5) {
    const baseMain: TournamentBracketMatch[] = [
      {
        id: `prov-${category}-q1`,
        category,
        bracketGroup: 'main',
        round: 'Cuartos',
        matchIndex: 1,
        seed1: 'CS1',
        team1: labelFor(0),
        team2: labelFor(7),
        courtName: 'Pista 1 — Panorámica WPT',
        scheduledTime: 'Por programar',
        status: 'scheduled',
        isCompleted: false,
      },
      {
        id: `prov-${category}-q2`,
        category,
        bracketGroup: 'main',
        round: 'Cuartos',
        matchIndex: 2,
        seed1: 'CS4',
        team1: labelFor(3),
        team2: labelFor(4),
        courtName: 'Pista 2 Panorámica',
        scheduledTime: 'Por programar',
        status: 'scheduled',
        isCompleted: false,
      },
      {
        id: `prov-${category}-q3`,
        category,
        bracketGroup: 'main',
        round: 'Cuartos',
        matchIndex: 3,
        seed1: 'CS2',
        team1: labelFor(1),
        team2: labelFor(6),
        courtName: 'Pista 1 — Panorámica WPT',
        scheduledTime: 'Por programar',
        status: 'scheduled',
        isCompleted: false,
      },
      {
        id: `prov-${category}-q4`,
        category,
        bracketGroup: 'main',
        round: 'Cuartos',
        matchIndex: 4,
        seed1: 'CS3',
        team1: labelFor(2),
        team2: labelFor(5),
        courtName: 'Pista 3 Indoor',
        scheduledTime: 'Por programar',
        status: 'scheduled',
        isCompleted: false,
      },
      {
        id: `prov-${category}-sf1`,
        category,
        bracketGroup: 'main',
        round: 'Semifinal',
        matchIndex: 1,
        team1: 'Ganador Cuartos 1',
        team2: 'Ganador Cuartos 2',
        courtName: 'Pista 1 — Panorámica WPT',
        scheduledTime: 'Por programar',
        status: 'scheduled',
        isCompleted: false,
      },
      {
        id: `prov-${category}-sf2`,
        category,
        bracketGroup: 'main',
        round: 'Semifinal',
        matchIndex: 2,
        team1: 'Ganador Cuartos 3',
        team2: 'Ganador Cuartos 4',
        courtName: 'Pista 2 Panorámica',
        scheduledTime: 'Por programar',
        status: 'scheduled',
        isCompleted: false,
      },
      {
        id: `prov-${category}-f1`,
        category,
        bracketGroup: 'main',
        round: 'Final',
        matchIndex: 1,
        team1: 'Ganador Semifinal 1',
        team2: 'Ganador Semifinal 2',
        courtName: 'Pista 1 — Panorámica WPT',
        scheduledTime: 'Por programar',
        status: 'scheduled',
        isCompleted: false,
      },
    ];
    if (format === 'consolation') {
      return [
        ...baseMain,
        {
          id: `prov-${category}-csf1`,
          category,
          bracketGroup: 'consolation',
          round: 'Semifinal',
          matchIndex: 1,
          team1: 'Perdedor Cuartos 1',
          team2: 'Perdedor Cuartos 2',
          courtName: 'Pista 2 Panorámica',
          scheduledTime: 'Por programar',
          status: 'scheduled',
          isCompleted: false,
        },
        {
          id: `prov-${category}-csf2`,
          category,
          bracketGroup: 'consolation',
          round: 'Semifinal',
          matchIndex: 2,
          team1: 'Perdedor Cuartos 3',
          team2: 'Perdedor Cuartos 4',
          courtName: 'Pista 3 Indoor',
          scheduledTime: 'Por programar',
          status: 'scheduled',
          isCompleted: false,
        },
        {
          id: `prov-${category}-cf1`,
          category,
          bracketGroup: 'consolation',
          round: 'Final',
          matchIndex: 1,
          team1: 'Ganador Semi Consolación 1',
          team2: 'Ganador Semi Consolación 2',
          courtName: 'Pista 2 Panorámica',
          scheduledTime: 'Por programar',
          status: 'scheduled',
          isCompleted: false,
        },
      ];
    }
    return baseMain;
  }

  return [
    {
      id: `prov-${category}-sf1`,
      category,
      bracketGroup: 'main',
      round: 'Semifinal',
      matchIndex: 1,
      seed1: 'CS1',
      team1: labelFor(0),
      team2: labelFor(3),
      courtName: 'Pista 1 — Panorámica WPT',
      scheduledTime: 'Por programar',
      status: 'scheduled',
      isCompleted: false,
    },
    {
      id: `prov-${category}-sf2`,
      category,
      bracketGroup: 'main',
      round: 'Semifinal',
      matchIndex: 2,
      seed1: 'CS2',
      team1: labelFor(1),
      team2: labelFor(2),
      courtName: 'Pista 2 Panorámica',
      scheduledTime: 'Por programar',
      status: 'scheduled',
      isCompleted: false,
    },
    {
      id: `prov-${category}-f1`,
      category,
      bracketGroup: 'main',
      round: 'Final',
      matchIndex: 1,
      team1: 'Ganador Semifinal 1',
      team2: 'Ganador Semifinal 2',
      courtName: 'Pista 1 — Panorámica WPT',
      scheduledTime: 'Por programar',
      status: 'scheduled',
      isCompleted: false,
    },
  ];
};

const propagateWinnerInCategory = (
  allBrackets: TournamentBracketMatch[],
  updatedMatch: TournamentBracketMatch
): TournamentBracketMatch[] => {
  const status = normalizeMatchStatus(updatedMatch);
  if (status !== 'completed' || !updatedMatch.winner) {
    return allBrackets;
  }

  const winningTeam = updatedMatch.winner === 1 ? updatedMatch.team1 : updatedMatch.team2;
  const winningSeed = updatedMatch.winner === 1 ? updatedMatch.seed1 : updatedMatch.seed2;
  const cat = updatedMatch.category;
  const group = updatedMatch.bracketGroup || 'main';

  let nextRound: string | null = null;
  let nextMatchIndex = 1;
  let targetSlot: 'team1' | 'team2' = 'team1';

  if (updatedMatch.round === 'Cuartos') {
    const hasSemis = allBrackets.some(
      (b) =>
        (b.category || cat) === cat &&
        (b.bracketGroup || 'main') === group &&
        b.round === 'Semifinal'
    );
    nextRound = hasSemis ? 'Semifinal' : 'Final';
    nextMatchIndex = Math.ceil(updatedMatch.matchIndex / 2);
    targetSlot = updatedMatch.matchIndex % 2 === 1 ? 'team1' : 'team2';
  } else if (updatedMatch.round === 'Semifinal') {
    nextRound = 'Final';
    nextMatchIndex = 1;
    targetSlot = updatedMatch.matchIndex % 2 === 1 ? 'team1' : 'team2';
  }

  if (!nextRound) return allBrackets;

  return allBrackets.map((b) => {
    if ((b.category || cat) !== cat) return b;
    if ((b.bracketGroup || 'main') !== group) return b;
    if (b.round !== nextRound || b.matchIndex !== nextMatchIndex) return b;
    if (targetSlot === 'team1') {
      return {
        ...b,
        team1: winningTeam,
        seed1: winningSeed || b.seed1,
      };
    }
    return {
      ...b,
      team2: winningTeam,
      seed2: winningSeed || b.seed2,
    };
  });
};

export const AdminTournaments: React.FC = () => {
  const {
    tournaments,
    createTournament,
    updateTournament,
    courts,
    createBooking,
    triggerDemoToast,
    rankings,
    createRanking,
    customers,
    venues,
    isMultiVenue,
    selectedVenueId,
    isConsolidatedView,
    currentTenant,
    saveScrollSnapshot,
    consumeScrollSnapshot,
    pendingTournamentDetailId,
    clearPendingTournamentDetail,
    clearTournamentDetailReturn,
    returnToTeamFromTournament,
    adminLanguage,
  } = useApp();

  const tt = (key: string, params?: Record<string, string | number>) =>
    adminT(adminLanguage, key, params);
  const fmtCurrency = (v: number) => formatAdminCurrency(adminLanguage, v);
  const fmtInt = (v: number) => formatAdminNumber(adminLanguage, v, 0);
  const fmtLevel = (v: number) => formatAdminLevel(adminLanguage, v);

  const realVenues = (venues || []).filter((v) => v.id !== 'all');
  const isMultiVenueActive = Boolean(isMultiVenue) && realVenues.length > 1;
  const isAllVenues =
    !isMultiVenueActive || isConsolidatedView || !selectedVenueId || selectedVenueId === 'all';
  const effectiveVenueId = isAllVenues ? 'all' : selectedVenueId;

  const venueCourts = courts.filter(
    (c) => isAllVenues || !c.venueId || c.venueId === effectiveVenueId
  );

  // Navigation tab: Competiciones vs Rankings
  const [activeTab, setActiveTab] = useState<'tournaments' | 'rankings'>('tournaments');
  const [selectedRankingCategoryFilter, setSelectedRankingCategoryFilter] = useState<string>('all');
  const [rankingSearch, setRankingSearch] = useState('');
  const [isCreateRankingModalOpen, setIsCreateRankingModalOpen] = useState(false);
  const [newRankingForm, setNewRankingForm] = useState({
    name: '',
    category: 'Absoluto',
    season: 'Temporada 2026',
    description: '',
  });

  // Selected tournament ID for detailed view
  const [selectedTournamentId, setSelectedTournamentId] = useState<string | null>(null);

  // Fixed 6 detail tabs
  const [detailSubTab, setDetailSubTab] = useState<DetailTabId>('resumen');
  const [selectedDrawCategory, setSelectedDrawCategory] = useState<string>('');
  const [consolationTab, setConsolationTab] = useState<'main' | 'consolation'>('main');
  const [scheduleStatusFilter, setScheduleStatusFilter] = useState<'all' | 'live' | 'scheduled' | 'completed'>('all');
  const [inscriptionCategoryFilter, setInscriptionCategoryFilter] = useState<string>('all');
  const [inscriptionSearch, setInscriptionSearch] = useState<string>('');

  // Bracket display mode & snap scroll ref
  const [bracketViewMode, setBracketViewMode] = useState<'horizontal' | 'list'>('horizontal');
  const bracketScrollRef = useRef<HTMLDivElement>(null);
  const nonElimScrollRef = useRef<HTMLDivElement>(null);
  const cuartosBodyRef = useRef<HTMLDivElement>(null);
  const semiHeaderRef = useRef<HTMLDivElement>(null);
  const semiBodyRef = useRef<HTMLDivElement>(null);
  const finalHeaderRef = useRef<HTMLDivElement>(null);
  const finalBodyRef = useRef<HTMLDivElement>(null);
  const [bracketOffsets, setBracketOffsets] = useState<{
    finalTop: number;
    qCenters: number[];
    sCenters: number[];
    qConnSvgHeight: number;
  }>({
    finalTop: 12,
    qCenters: [],
    sCenters: [],
    qConnSvgHeight: 0,
  });
  const [activeRoundIndex, setActiveRoundIndex] = useState<number>(0);
  const programmaticScrollUntilRef = useRef<number>(0);
  const { isSidebarCollapsed } = useAdminShell();

  // Match detail sheet + Acta document viewer
  const [selectedBracketMatchForDetail, setSelectedBracketMatchForDetail] = useState<TournamentBracketMatch | null>(null);
  const [actaViewerDoc, setActaViewerDoc] = useState<AdminDocumentPayload | null>(null);

  // Fullscreen poster lightbox state (NOT a form)
  const [posterModalUrl, setPosterModalUrl] = useState<string | null>(null);
  const [posterZoom, setPosterZoom] = useState<number>(1);
  const [posterFeedback, setPosterFeedback] = useState<string | null>(null);
  const [posterShareOpen, setPosterShareOpen] = useState<boolean>(false);

  // Search and filters on list
  const [tournamentSearch, setTournamentSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'registration_open' | 'in_progress' | 'completed'>('all');

  // Score editor state
  const [editingScoreMatch, setEditingScoreMatch] = useState<TournamentBracketMatch | null>(null);
  const [scoreForm, setScoreForm] = useState({
    set1Team1: 6,
    set1Team2: 4,
    set2Team1: 6,
    set2Team2: 3,
    set3Team1: 0,
    set3Team2: 0,
    status: 'completed' as 'live' | 'completed' | 'scheduled',
    winner: 1 as 1 | 2,
  });

  // Inscription sheet state
  const [isInscriptionModalOpen, setIsInscriptionModalOpen] = useState(false);
  const [selectedTournamentForInscription, setSelectedTournamentForInscription] = useState<string>(
    tournaments[0]?.id || ''
  );
  const [pairCategory, setPairCategory] = useState<string>('');
  const [player1Name, setPlayer1Name] = useState('Carlos Méndez');
  const [player2Name, setPlayer2Name] = useState('Diego Soto');
  const [teamNameInput, setTeamNameInput] = useState('');
  const [pairPaymentMethod, setPairPaymentMethod] = useState<'online' | 'club' | 'wallet'>('club');

  // Create tournament sheet state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDates, setNewDates] = useState(getDefaultTournamentDatesRange);
  const [newFormat, setNewFormat] = useState<TournamentFormat>('elimination');
  const [newEntryFee, setNewEntryFee] = useState(25.0);
  const [newPrizes, setNewPrizes] = useState(() =>
    adminT(adminLanguage, 'tourn.create.defaultPrizes')
  );
  const [newCategoryName, setNewCategoryName] = useState(() =>
    adminT(adminLanguage, 'tourn.create.defaultCategory')
  );

  // Keep untouched pre-filled create defaults synced when switching admin language
  useEffect(() => {
    const langs = ['es', 'es-AR', 'gl', 'en', 'it', 'pt', 'sv'];
    setNewPrizes((prev) => {
      const defaults = langs.map((l) => adminT(l, 'tourn.create.defaultPrizes'));
      return defaults.includes(prev)
        ? adminT(adminLanguage, 'tourn.create.defaultPrizes')
        : prev;
    });
    setNewCategoryName((prev) => {
      const defaults = langs.map((l) => adminT(l, 'tourn.create.defaultCategory'));
      return defaults.includes(prev)
        ? adminT(adminLanguage, 'tourn.create.defaultCategory')
        : prev;
    });
  }, [adminLanguage]);

  // Settings form state (Ajustes tab + dedicated edit form page)
  const [isEditingSettings, setIsEditingSettings] = useState(false);
  const [settingsForm, setSettingsForm] = useState({
    title: '',
    dates: '',
    status: 'registration_open' as Tournament['status'],
    format: 'elimination' as TournamentFormat,
    entryFee: 25,
    prizes: '',
    officialBall: 'Bullpadel Next Pro',
    welcomePack: adminT(adminLanguage, 'tourn.set.defaultWelcome'),
    description: '',
    rankingCategory: '',
  });

  const clubMembers = useMemo(
    () =>
      customers && customers.length > 0
        ? customers.slice(0, 24).map((c) => ({
            id: c.id,
            name: c.name,
            email: c.email,
            phone: c.phone,
            level: Number(c.level || 3.8),
            avatarUrl: c.avatarUrl,
          }))
        : [
            { id: 'c-1', name: 'Carlos Méndez', email: 'carlos.mendez@galiciapadel.com', phone: '+34 611 22 33 44', level: 3.85, avatarUrl: undefined },
            { id: 'c-2', name: 'Diego Soto', email: 'diego.soto@email.es', phone: '+34 622 33 44 55', level: 3.9, avatarUrl: undefined },
            { id: 'c-3', name: 'Mateo Varela', email: 'mateo@tuclubdepadel.es', phone: '+34 600 11 22 33', level: 4.15, avatarUrl: undefined },
            { id: 'c-4', name: 'Rosa Carballo', email: 'rosa.carballo@email.es', phone: '+34 633 11 44 22', level: 3.9, avatarUrl: undefined },
            { id: 'c-5', name: 'Laura Senra', email: 'laura.senra@tuclubdepadel.es', phone: '+34 655 44 33 22', level: 5.0, avatarUrl: undefined },
            { id: 'c-6', name: 'Javier Fraga', email: 'javi.fraga@email.es', phone: '+34 644 55 66 77', level: 4.1, avatarUrl: undefined },
            { id: 'c-7', name: 'Rubén Loureiro', email: 'ruben.loureiro@email.es', phone: '+34 666 77 88 99', level: 4.5, avatarUrl: undefined },
            { id: 'c-8', name: 'Elena Permuy', email: 'elena.permuy@email.es', phone: '+34 655 66 77 88', level: 2.75, avatarUrl: undefined },
            { id: 'c-9', name: 'Ana Belén Vázquez', email: 'ana.vazquez@email.es', phone: '+34 633 44 55 66', level: 3.2, avatarUrl: undefined },
          ],
    [customers]
  );

  // URL Sync (soporta rutas con prefijo /club/:slug o /p/:slug al recargar)
  useEffect(() => {
    const handleUrlTournament = () => {
      const rawPath = typeof window !== 'undefined' ? window.location.pathname : '';
      const pathname = rawPath.replace(/^\/(?:club|p)\/[^/]+/, '') || '/';
      if (
        pathname.startsWith('/admin/competiciones/') ||
        pathname.startsWith('/gestion/competiciones/') ||
        pathname.startsWith('/gestion/torneos/') ||
        pathname.startsWith('/admin/torneos/')
      ) {
        const idOrSlug = pathname
          .replace('/admin/competiciones/', '')
          .replace('/gestion/competiciones/', '')
          .replace('/gestion/torneos/', '')
          .replace('/admin/torneos/', '')
          .replace(/\/+$/, '')
          .trim()
          .toLowerCase();

        if (idOrSlug) {
          const found = tournaments.find(
            (item) =>
              item.id.toLowerCase() === idOrSlug ||
              item.title
                .toLowerCase()
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/[^a-z0-9]+/g, '-') === idOrSlug ||
              item.title.toLowerCase().includes(idOrSlug.replace(/-/g, ' '))
          );
          if (found) {
            setSelectedTournamentId(found.id);
            return;
          }
        }
      }

      if (
        pathname === '/admin/competiciones' ||
        pathname === '/gestion/competiciones' ||
        pathname === '/admin/torneos' ||
        pathname === '/gestion/torneos'
      ) {
        setSelectedTournamentId(null);
      }
    };

    handleUrlTournament();
    window.addEventListener('popstate', handleUrlTournament);
    return () => window.removeEventListener('popstate', handleUrlTournament);
  }, [tournaments]);

  useEffect(() => {
    if (!pendingTournamentDetailId) return;
    const found = tournaments.find((item) => item.id === pendingTournamentDetailId);
    if (found) {
      setIsEditingSettings(false);
      setActiveTab('tournaments');
      setSelectedTournamentId(found.id);
      setDetailSubTab('resumen');
    }
    clearPendingTournamentDetail();
  }, [pendingTournamentDetailId, tournaments, clearPendingTournamentDetail]);

  useEffect(() => {
    return () => {
      clearTournamentDetailReturn();
    };
  }, [clearTournamentDetailReturn]);

  const selectedTournament = useMemo(
    () => tournaments.find((item) => item.id === selectedTournamentId) || tournaments[0],
    [tournaments, selectedTournamentId]
  );
  const isDetailView = Boolean(selectedTournamentId && selectedTournament);

  useScrollResetOnOpen(isDetailView);
  useScrollResetOnOpen(isEditingSettings);

  const syncSettingsFormFromTournament = (item: Tournament) => {
    setSettingsForm({
      title: item.title,
      dates: item.dates,
      status: item.status,
      format: item.format || 'elimination',
      entryFee: item.entryFee,
      prizes: localizeTournamentDemoField(item, 'prizes', adminLanguage),
      officialBall: item.officialBall || 'Bullpadel Next Pro',
      welcomePack: item.welcomePack
        ? localizeTournamentDemoField(item, 'welcome', adminLanguage)
        : tt('tourn.set.noWelcome'),
      description: localizeTournamentDemoField(item, 'desc', adminLanguage),
      rankingCategory: item.rankingCategory || '',
    });
  };

  // Keep selectedDrawCategory & settingsForm synchronized with selectedTournament
  useEffect(() => {
    setConsolationTab('main');
    setIsEditingSettings(false);
    if (!selectedTournament) return;
    const catNames = selectedTournament.categories.map((c) => c.name);
    if (!selectedDrawCategory || !catNames.includes(selectedDrawCategory)) {
      setSelectedDrawCategory(catNames[0] || '');
    }
    setInscriptionCategoryFilter('all');
    syncSettingsFormFromTournament(selectedTournament);
  }, [selectedTournament?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Real pairs scoped strictly to the selected tournament
  const tournamentPairs = useMemo<RegisteredPair[]>(() => {
    if (!selectedTournament) return [];
    return selectedTournament.registeredPairs || [];
  }, [selectedTournament]);

  // Real brackets scoped strictly to the selected tournament
  const tournamentBrackets = useMemo<TournamentBracketMatch[]>(() => {
    if (!selectedTournament) return [];
    return selectedTournament.brackets || [];
  }, [selectedTournament]);

  const activeCategoryName =
    selectedDrawCategory || selectedTournament?.categories[0]?.name || '';

  const filteredCategoryBrackets = useMemo(
    () =>
      tournamentBrackets.filter(
        (b) => (b.category || activeCategoryName) === activeCategoryName
      ),
    [tournamentBrackets, activeCategoryName]
  );

  // Sync inscription modal category when switching target tournament
  const inscriptionTournament =
    tournaments.find((item) => item.id === selectedTournamentForInscription) || tournaments[0];
  const inscriptionAvailableCategories = useMemo(
    () =>
      inscriptionTournament?.categories?.map((c) => c.name) || ['1ª Categoría Masculina'],
    [inscriptionTournament]
  );

  const inscriptionCategoryGender = getCategoryGenderRestriction(
    pairCategory || inscriptionAvailableCategories[0]
  );

  const player1Candidates = useMemo(() => {
    if (inscriptionCategoryGender === 'female') {
      const fems = clubMembers.filter((m) => isFemalePlayerName(m.name));
      return fems.length >= 2 ? fems : clubMembers;
    }
    if (inscriptionCategoryGender === 'male') {
      const males = clubMembers.filter((m) => !isFemalePlayerName(m.name));
      return males.length >= 2 ? males : clubMembers;
    }
    return clubMembers;
  }, [clubMembers, inscriptionCategoryGender]);

  const player2Candidates = useMemo(() => {
    if (inscriptionCategoryGender === 'mixed') {
      const p1IsFemale = isFemalePlayerName(player1Name);
      const opposite = clubMembers.filter(
        (m) => isFemalePlayerName(m.name) !== p1IsFemale && m.name !== player1Name
      );
      return opposite.length > 0
        ? opposite
        : clubMembers.filter((m) => m.name !== player1Name);
    }
    const rest = player1Candidates.filter((m) => m.name !== player1Name);
    return rest.length > 0 ? rest : player1Candidates;
  }, [clubMembers, player1Candidates, inscriptionCategoryGender, player1Name]);

  useEffect(() => {
    if (!isInscriptionModalOpen) return;
    if (
      player1Candidates.length > 0 &&
      !player1Candidates.some((m) => m.name === player1Name)
    ) {
      setPlayer1Name(player1Candidates[0].name);
      return;
    }
    if (
      player2Candidates.length > 0 &&
      !player2Candidates.some((m) => m.name === player2Name)
    ) {
      setPlayer2Name(player2Candidates[0].name);
    }
  }, [
    isInscriptionModalOpen,
    pairCategory,
    player1Candidates,
    player2Candidates,
    player1Name,
    player2Name,
  ]);

  useEffect(() => {
    if (
      inscriptionAvailableCategories.length > 0 &&
      !inscriptionAvailableCategories.includes(pairCategory)
    ) {
      setPairCategory(inscriptionAvailableCategories[0]);
    }
  }, [inscriptionAvailableCategories, pairCategory]);

  // Lightbox Escape key handler
  useEffect(() => {
    if (!posterModalUrl) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPosterModalUrl(null);
        setPosterZoom(1);
        setPosterFeedback(null);
        setPosterShareOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [posterModalUrl]);

  const handleOpenPoster = (url: string) => {
    setPosterZoom(1);
    setPosterFeedback(null);
    setPosterShareOpen(false);
    setPosterModalUrl(url);
  };

  const handleDownloadPoster = async () => {
    if (!posterModalUrl || !selectedTournament) return;
    const safeSlug = selectedTournament.slug || selectedTournament.id;
    const filename = `cartel-${safeSlug}.jpg`;
    try {
      const link = document.createElement('a');
      link.href = posterModalUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      // ignore fallback
    }
    setPosterFeedback(tt('tourn.poster.downloadedMsg', { filename }));
    triggerDemoToast(tt('tourn.poster.downloadedTitle'), tt('tourn.poster.downloadedDesc', { filename }), 'success');
  };

  const handleSharePoster = async (channel: 'whatsapp' | 'copy') => {
    if (!selectedTournament) return;
    const matchedVenue = realVenues.find(
      (v) => v.id === (selectedTournament as { venueId?: string }).venueId
    );
    const venueLabel = localizeVenueName(matchedVenue?.shortName || selectedTournament.venueName || currentTenant.name, adminLanguage);
    const text = `${selectedTournament.title} (${selectedTournament.dates}) · ${venueLabel}`;
    if (channel === 'copy' && typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // ignore
      }
    }
    setPosterShareOpen(false);
    const msg =
      channel === 'whatsapp'
        ? tt('tourn.poster.sharedWa', { title: selectedTournament.title })
        : tt('tourn.poster.sharedCopy');
    setPosterFeedback(msg);
    triggerDemoToast(tt('tourn.poster.sharedTitle'), msg, 'success');
  };

  const handleOpenDetail = (tournament: Tournament) => {
    saveScrollSnapshot('origin:tournaments_detail');
    setIsEditingSettings(false);
    setSelectedTournamentId(tournament.id);
    setDetailSubTab('resumen');
    if (typeof window !== 'undefined') {
      window.history.pushState(
        {},
        '',
        buildClubAdminPath(`/gestion/competiciones/${tournament.id}`, currentTenant.slug)
      );
    }
  };

  const handleBackToList = () => {
    setIsEditingSettings(false);
    setSelectedTournamentId(null);
    if (returnToTeamFromTournament()) {
      return;
    }
    if (typeof window !== 'undefined') {
      window.history.pushState(
        {},
        '',
        buildClubAdminPath('/gestion/competiciones', currentTenant.slug)
      );
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const y = consumeScrollSnapshot('origin:tournaments_detail');
          window.scrollTo({ top: y ?? 0, left: 0, behavior: 'instant' as ScrollBehavior });
        });
      });
    }
  };

  const handleBlockCourtsInAgenda = () => {
    if (!selectedTournament) return;
    const pool = venueCourts.length > 0 ? venueCourts : courts;
    const matchesToBlock =
      filteredCategoryBrackets.length > 0 ? filteredCategoryBrackets : tournamentBrackets;

    if (matchesToBlock.length === 0) {
      triggerDemoToast(
        tt('tourn.toast.noDrawsTitle'),
        tt('tourn.toast.noDrawsDesc'),
        'info'
      );
      return;
    }

    const blockDateIso = getRelativeIsoDate(2);
    matchesToBlock.forEach((match, index) => {
      const targetCourt =
        pool.find((c) => c.name === match.courtName) || pool[index % pool.length];
      createBooking({
        courtId: targetCourt.id,
        courtName: targetCourt.name,
        creatorId: 'sys-tournament-block',
        creatorName: `Competición: ${selectedTournament.title} (${match.round})`,
        startTime: `${blockDateIso}T18:00:00`,
        endTime: `${blockDateIso}T19:30:00`,
        status: 'confirmed',
        totalPrice: 0,
        paymentStatus: 'paid',
        isSplitPayment: false,
        participants: [
          { name: match.team1, paid: true, amount: 0 },
          { name: match.team2, paid: true, amount: 0 },
        ],
        accessPin: 'TORNEO',
        notes: `Bloqueo para ${match.round}: ${match.team1} vs ${match.team2}`,
      });
    });

    triggerDemoToast(
      tt('tourn.toast.courtsBlockedTitle'),
      tt('tourn.toast.courtsBlockedDesc', {
        count: matchesToBlock.length,
        name: activeCategoryName || selectedTournament.title,
      }),
      'success'
    );
  };

  const handleGenerateProvisionalDraw = () => {
    if (!selectedTournament || !activeCategoryName) return;
    const generated = buildProvisionalBracketForCategory(
      activeCategoryName,
      tournamentPairs,
      selectedTournament.format || 'elimination'
    );
    const otherCategories = tournamentBrackets.filter(
      (b) => (b.category || activeCategoryName) !== activeCategoryName
    );
    updateTournament(selectedTournament.id, {
      brackets: [...otherCategories, ...generated],
    });
    triggerDemoToast(
      tt('tourn.toast.drawGenTitle'),
      tt('tourn.toast.drawGenDesc', { count: generated.length, cat: activeCategoryName }),
      'success'
    );
  };

  const handleRegisterPair = (e: React.FormEvent) => {
    e.preventDefault();
    const targetTournament = inscriptionTournament;
    if (!targetTournament) return;

    const p1 = clubMembers.find((m) => m.name === player1Name) || clubMembers[0];
    const p2 =
      clubMembers.find((m) => m.name === player2Name) || clubMembers[1] || clubMembers[0];
    const targetCategory = pairCategory || targetTournament.categories[0]?.name || 'General';
    const unitInfo = getParticipantUnitInfo(
      targetTournament.format,
      targetTournament.registeredPairs || [],
      targetCategory
    );

    const newPair: RegisteredPair =
      unitInfo.mode === 'teams'
        ? {
            id: `pair-${Date.now()}`,
            tournamentId: targetTournament.id,
            participantType: 'team',
            teamName: teamNameInput.trim() || `Equipo ${p1.name.split(' ')[0]}`,
            captainName: p1.name,
            rosterNames: [p1.name, p2.name],
            player1: {
              id: `u-${Date.now()}-1`,
              name: p1.name,
              email: p1.email,
              phone: p1.phone,
              level: p1.level,
              avatarUrl: p1.avatarUrl,
            },
            player2: {
              id: `u-${Date.now()}-2`,
              name: p2.name,
              email: p2.email,
              phone: p2.phone,
              level: p2.level,
              avatarUrl: p2.avatarUrl,
            },
            category: targetCategory,
            paymentStatus: pairPaymentMethod === 'online' ? 'paid' : 'pending',
            paymentMethod: pairPaymentMethod,
            status: pairPaymentMethod === 'online' ? 'confirmed' : 'pending_partner',
            createdAt: getRelativeIsoDate(0),
          }
        : unitInfo.mode === 'players'
          ? {
              id: `pair-${Date.now()}`,
              tournamentId: targetTournament.id,
              participantType: 'player',
              player1: {
                id: `u-${Date.now()}-1`,
                name: p1.name,
                email: p1.email,
                phone: p1.phone,
                level: p1.level,
                avatarUrl: p1.avatarUrl,
              },
              player2: {
                id: `u-${Date.now()}-2`,
                name: 'Individual',
                email: '',
                phone: '',
                level: p1.level,
              },
              category: targetCategory,
              paymentStatus: pairPaymentMethod === 'online' ? 'paid' : 'pending',
              paymentMethod: pairPaymentMethod,
              status: pairPaymentMethod === 'online' ? 'confirmed' : 'pending_partner',
              createdAt: getRelativeIsoDate(0),
            }
          : {
              id: `pair-${Date.now()}`,
              tournamentId: targetTournament.id,
              participantType: 'pair',
              player1: {
                id: `u-${Date.now()}-1`,
                name: p1.name,
                email: p1.email,
                phone: p1.phone,
                level: p1.level,
                avatarUrl: p1.avatarUrl,
              },
              player2: {
                id: `u-${Date.now()}-2`,
                name: p2.name,
                email: p2.email,
                phone: p2.phone,
                level: p2.level,
                avatarUrl: p2.avatarUrl,
              },
              category: targetCategory,
              paymentStatus: pairPaymentMethod === 'online' ? 'paid' : 'pending',
              paymentMethod: pairPaymentMethod,
              status: pairPaymentMethod === 'online' ? 'confirmed' : 'pending_partner',
              createdAt: getRelativeIsoDate(0),
            };

    const nextPairs = [newPair, ...(targetTournament.registeredPairs || [])];
    const nextCategories = targetTournament.categories.map((cat) =>
      cat.name === targetCategory
        ? {
            ...cat,
            teamsCount: Math.min(
              cat.maxTeams,
              nextPairs.filter((p) => p.category === cat.name).length
            ),
          }
        : cat
    );

    updateTournament(targetTournament.id, {
      registeredPairs: nextPairs,
      categories: nextCategories,
    });

    setTeamNameInput('');
    setIsInscriptionModalOpen(false);
    const toastEntity =
      newPair.participantType === 'team'
        ? `${tt('tourn.unit.team.header')} ${newPair.teamName}`
        : newPair.participantType === 'player'
          ? `${tt('tourn.unit.player.header')} ${p1.name}`
          : `${tt('tourn.unit.pair.header')} ${p1.name} / ${p2.name}`;
    triggerDemoToast(
      tt('tourn.toast.regSavedTitle'),
      tt('tourn.toast.regSavedDesc', {
        entity: toastEntity,
        cat: targetCategory,
        title: targetTournament.title,
      }),
      'success'
    );
  };

  const handleTogglePairPayment = (pairId: string) => {
    if (!selectedTournament) return;
    const nextPairs = tournamentPairs.map((pair) =>
      pair.id === pairId
        ? {
            ...pair,
            paymentStatus: pair.paymentStatus === 'paid' ? ('pending' as const) : ('paid' as const),
            status: pair.paymentStatus === 'paid' ? ('pending_partner' as const) : ('confirmed' as const),
          }
        : pair
    );
    updateTournament(selectedTournament.id, { registeredPairs: nextPairs });
  };

  const handleRemovePair = (pairId: string) => {
    if (!selectedTournament) return;
    const nextPairs = tournamentPairs.filter((p) => p.id !== pairId);
    const nextCategories = selectedTournament.categories.map((cat) => ({
      ...cat,
      teamsCount: nextPairs.filter((p) => p.category === cat.name).length,
    }));
    updateTournament(selectedTournament.id, {
      registeredPairs: nextPairs,
      categories: nextCategories,
    });
    triggerDemoToast(tt('tourn.toast.regRemovedTitle'), tt('tourn.toast.regRemovedDesc'), 'info');
  };

  const handleOpenScoreEditor = (match: TournamentBracketMatch) => {
    setEditingScoreMatch(match);
    setScoreForm({
      set1Team1: match.set1Team1 ?? 6,
      set1Team2: match.set1Team2 ?? 4,
      set2Team1: match.set2Team1 ?? 6,
      set2Team2: match.set2Team2 ?? 3,
      set3Team1: match.set3Team1 ?? 0,
      set3Team2: match.set3Team2 ?? 0,
      status: normalizeMatchStatus(match),
      winner: match.winner ?? 1,
    });
  };

  const handleSaveScore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingScoreMatch || !selectedTournament) return;

    const updatedMatch: TournamentBracketMatch = {
      ...editingScoreMatch,
      status: scoreForm.status,
      isCompleted: scoreForm.status === 'completed',
      winner: scoreForm.status === 'completed' ? scoreForm.winner : undefined,
      set1Team1: Number(scoreForm.set1Team1),
      set1Team2: Number(scoreForm.set1Team2),
      set2Team1: Number(scoreForm.set2Team1),
      set2Team2: Number(scoreForm.set2Team2),
      set3Team1: Number(scoreForm.set3Team1) || undefined,
      set3Team2: Number(scoreForm.set3Team2) || undefined,
    };

    const replaced = tournamentBrackets.map((m) =>
      m.id === updatedMatch.id ? updatedMatch : m
    );
    const propagated = propagateWinnerInCategory(replaced, updatedMatch);

    const allFinalsCompleted = propagated
      .filter((b) => b.round === 'Final')
      .every((b) => normalizeMatchStatus(b) === 'completed' && Boolean(b.winner));

    updateTournament(selectedTournament.id, {
      brackets: propagated,
      status:
        selectedTournament.status === 'in_progress' &&
        propagated.some((b) => b.round === 'Final') &&
        allFinalsCompleted
          ? 'completed'
          : selectedTournament.status,
    });

    triggerDemoToast(
      tt('tourn.toast.scoreSavedTitle'),
      scoreForm.status === 'completed'
        ? tt('tourn.toast.scoreSavedCompleted')
        : tt('tourn.toast.scoreSavedLive'),
      'success'
    );
    setEditingScoreMatch(null);
  };

  const handleOpenBasesViewer = () => {
    if (!selectedTournament) return;
    const basesSpec = getFormatBasesSpec(selectedTournament, adminLanguage);
    const matchedVenue = realVenues.find(
      (v) => v.id === (selectedTournament as { venueId?: string }).venueId
    );
    const resolvedVenueName =
      localizeVenueName(matchedVenue?.name || selectedTournament.venueName || currentTenant.name, adminLanguage);
    const feeScope = getTournamentFeeScopeText(selectedTournament.entryFeeScope, adminLanguage);
    const welcomeText = hasTournamentWelcomePack(selectedTournament.welcomePack)
      ? localizeTournamentDemoField(selectedTournament, 'welcome', adminLanguage).trim()
      : tt('tourn.set.noWelcome');
    const prizesText = hasTournamentPrizes(selectedTournament.prizes)
      ? localizeTournamentDemoField(selectedTournament, 'prizes', adminLanguage).trim()
      : tt('tourn.sum.noPrizes');
    setActaViewerDoc({
      kind: 'recibo',
      id: `bases-${selectedTournament.id}`,
      number: `REG-${selectedTournament.id.toUpperCase()}`,
      title: tt('tourn.doc.title', { title: selectedTournament.title }),
      subtitle: `${resolvedVenueName} · ${formatTournamentDateRangeEs(selectedTournament.dates, adminLanguage)}`,
      issueDate: formatTournamentDateRangeEs(selectedTournament.dates, adminLanguage),
      statusLabel: getStatusLabel(selectedTournament.status, adminLanguage),
      statusTone:
        selectedTournament.status === 'registration_open' || selectedTournament.status === 'completed'
          ? 'paid'
          : 'pending',
      venueName: resolvedVenueName,
      paymentMethodLabel: getFormatLabel(selectedTournament.format || 'elimination', adminLanguage),
      issuer: {
        label: tt('tourn.doc.issuerLabel'),
        name: resolvedVenueName,
        address: matchedVenue?.address || currentTenant.branding?.heroSubtitle || tt('tourn.doc.issuerFallback'),
      },
      recipient: {
        label: tt('tourn.doc.recipientLabel'),
        name: selectedTournament.rankingCategory || tt('tourn.doc.recipientFallback'),
        email: currentTenant.slug ? `competicion@${currentTenant.slug}.es` : undefined,
      },
      items: [
        {
          id: 'reg-fee',
          description: tt('tourn.doc.feeDesc', { scope: feeScope }),
          subtitle: tt(
            selectedTournament.categories.length === 1
              ? 'tourn.doc.feeSubOne'
              : 'tourn.doc.feeSubMany',
            { count: selectedTournament.categories.length }
          ),
          quantity: 1,
          unitPrice: selectedTournament.entryFee,
          total: selectedTournament.entryFee,
          badge: tt('tourn.doc.badgeEntry'),
        },
        {
          id: 'reg-ball',
          description: tt('tourn.doc.ballDesc', { ball: selectedTournament.officialBall || 'Bullpadel Next Pro' }),
          subtitle: basesSpec.ballPolicySubtitle,
          total: 0,
          badge: tt('tourn.doc.badgeMaterial'),
        },
        {
          id: 'reg-pack',
          description: tt('tourn.doc.packDesc', { pack: welcomeText }),
          subtitle: hasTournamentWelcomePack(selectedTournament.welcomePack)
            ? tt('tourn.doc.packSubYes')
            : tt('tourn.doc.packSubNo'),
          total: 0,
          badge: tt('tourn.doc.badgePack'),
        },
        {
          id: 'reg-prizes',
          description: tt('tourn.doc.prizesDesc', { prizes: prizesText }),
          subtitle: basesSpec.scoringSummary,
          total: 0,
          badge: tt('tourn.doc.badgePrizes'),
        },
      ],
      total: selectedTournament.entryFee,
      notes:
        selectedTournament.rulesSummary ||
        basesSpec.scoringSummary,
      shareRecipientHint: `${selectedTournament.title}`,
    });
  };

  const openSettingsEditor = () => {
    if (!selectedTournament) return;
    saveScrollSnapshot('origin:tournament_settings_edit');
    syncSettingsFormFromTournament(selectedTournament);
    setDetailSubTab('ajustes');
    setIsEditingSettings(true);
  };

  const closeSettingsEditor = () => {
    if (selectedTournament) {
      syncSettingsFormFromTournament(selectedTournament);
    }
    setDetailSubTab('ajustes');
    setIsEditingSettings(false);
    if (typeof window !== 'undefined') {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const y = consumeScrollSnapshot('origin:tournament_settings_edit');
          if (typeof y === 'number') {
            window.scrollTo({ top: y, left: 0, behavior: 'instant' as ScrollBehavior });
          }
        });
      });
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTournament) return;
    const savedTitle = settingsForm.title.trim() || selectedTournament.title;
    updateTournament(selectedTournament.id, {
      title: savedTitle,
      dates: settingsForm.dates.trim() || selectedTournament.dates,
      status: settingsForm.status,
      format: settingsForm.format,
      entryFee: Number(settingsForm.entryFee) || 0,
      prizes: settingsForm.prizes.trim() || selectedTournament.prizes,
      officialBall: settingsForm.officialBall.trim(),
      welcomePack: settingsForm.welcomePack.trim(),
      description: settingsForm.description.trim() || selectedTournament.description,
      rankingCategory: settingsForm.rankingCategory.trim(),
    });
    triggerDemoToast(
      tt('tourn.toast.settingsSavedTitle'),
      tt('tourn.toast.settingsSavedDesc', { title: savedTitle }),
      'success'
    );
    setDetailSubTab('ajustes');
    setIsEditingSettings(false);
    if (typeof window !== 'undefined') {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const y = consumeScrollSnapshot('origin:tournament_settings_edit');
          if (typeof y === 'number') {
            window.scrollTo({ top: y, left: 0, behavior: 'instant' as ScrollBehavior });
          }
        });
      });
    }
  };

  const handleCreateTournamentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const catName = newCategoryName.trim() || '1ª Categoría Masculina';
    const created = createTournament({
      title: newTitle.trim(),
      slug: newTitle
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-'),
      dates: newDates.trim() || tt('tourn.create.fallbackDates'),
      registrationDeadline: new Date().toISOString(),
      entryFee: Number(newEntryFee) || 0,
      entryFeeScope: newFormat === 'teams' ? 'team' : newFormat === 'league' ? 'pair' : 'player',
      bannerUrl: sanmateoTournamentImg,
      venueId: !isAllVenues ? effectiveVenueId : realVenues[0]?.id,
      venueName: !isAllVenues
        ? realVenues.find((v) => v.id === effectiveVenueId)?.shortName ||
          realVenues.find((v) => v.id === effectiveVenueId)?.name
        : realVenues[0]?.shortName || realVenues[0]?.name || currentTenant.name,
      format: newFormat,
      status: 'registration_open',
      categories: [{ name: catName, teamsCount: 0, maxTeams: 16 }],
      registeredPairs: [],
      brackets: [],
      officialBall: 'Bullpadel Next Pro',
      welcomePack: tt('tourn.create.fallbackWelcome'),
      prizes: newPrizes.trim() || tt('tourn.create.fallbackPrizes'),
      description: tt('tourn.create.fallbackDesc'),
    });
    setNewTitle('');
    setIsCreateModalOpen(false);
    handleOpenDetail(created);
  };

  const handleCreateRankingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRankingForm.name.trim()) return;
    createRanking({
      name: newRankingForm.name.trim(),
      category: newRankingForm.category,
      season: newRankingForm.season,
      description:
        newRankingForm.description.trim() ||
        tt('tourn.create.fallbackRankingDesc'),
      active: true,
      linkedTournamentIds: [],
      leaderboard: [
        {
          id: `rkp-${Date.now()}-1`,
          rank: 1,
          playerId: 'p-1',
          playerName: 'Carlos Méndez',
          isMember: true,
          level: 3.85,
          points: 1250,
          matchesWon: 14,
          matchesPlayed: 16,
          streak: '5V',
        },
        {
          id: `rkp-${Date.now()}-2`,
          rank: 2,
          playerId: 'p-2',
          playerName: 'Pablo Vello',
          isMember: true,
          level: 4.8,
          points: 1080,
          matchesWon: 12,
          matchesPlayed: 15,
          streak: '3V',
        },
        {
          id: `rkp-${Date.now()}-3`,
          rank: 3,
          playerId: 'p-3',
          playerName: 'Laura Senra',
          isMember: true,
          level: 5.0,
          points: 950,
          matchesWon: 11,
          matchesPlayed: 13,
          streak: '2V',
        },
        {
          id: `rkp-${Date.now()}-4`,
          rank: 4,
          playerId: 'p-4',
          playerName: 'Mateo Varela',
          isMember: true,
          level: 4.15,
          points: 780,
          matchesWon: 8,
          matchesPlayed: 12,
          streak: '1D',
        },
      ],
    });
    setSelectedRankingCategoryFilter(newRankingForm.category);
    setNewRankingForm({
      name: '',
      category: 'Absoluto',
      season: 'Temporada 2026',
      description: '',
    });
    setIsCreateRankingModalOpen(false);
  };

  // List filters + counters
  const venueScopedTournaments = useMemo(
    () => {
      const defaultVenueId = realVenues[0]?.id || 'venue-san-mateo';
      return tournaments.filter((item) => {
        const itemVenueId = (item as { venueId?: string }).venueId || defaultVenueId;
        return isAllVenues || itemVenueId === effectiveVenueId;
      });
    },
    [tournaments, isAllVenues, effectiveVenueId, realVenues]
  );

  const statusCounts = useMemo(
    () => ({
      all: venueScopedTournaments.length,
      registration_open: venueScopedTournaments.filter((x) => x.status === 'registration_open').length,
      in_progress: venueScopedTournaments.filter((x) => x.status === 'in_progress').length,
      completed: venueScopedTournaments.filter((x) => x.status === 'completed').length,
    }),
    [venueScopedTournaments]
  );

  const filteredTournaments = useMemo(
    () =>
      venueScopedTournaments.filter((item) => {
        const q = tournamentSearch.trim().toLowerCase();
        const matchSearch =
          !q ||
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          (item.rankingCategory && item.rankingCategory.toLowerCase().includes(q)) ||
          (item.format && getFormatLabel(item.format, adminLanguage).toLowerCase().includes(q)) ||
          item.categories.some((cat) => cat.name.toLowerCase().includes(q));
        const matchStatus = statusFilter === 'all' || item.status === statusFilter;
        return matchSearch && matchStatus;
      }),
    [venueScopedTournaments, tournamentSearch, statusFilter, adminLanguage]
  );

  // Rankings category list & active filtered ranking(s)
  const rankingCategoryOptions = useMemo(() => {
    const cats = Array.from(new Set(rankings.map((r) => r.category).filter(Boolean)));
    return [{ id: 'all', label: tt('tourn.rank.allFilter', { count: rankings.length }) }].concat(
      cats.map((c) => ({
        id: c,
        label: `${c} (${rankings.filter((r) => r.category === c).length})`,
      }))
    );
  }, [rankings, adminLanguage]); // eslint-disable-line react-hooks/exhaustive-deps

  const filteredRankings = useMemo(() => {
    const q = rankingSearch.trim().toLowerCase();
    return rankings
      .filter((r) => selectedRankingCategoryFilter === 'all' || r.category === selectedRankingCategoryFilter)
      .map((r) => ({
        ...r,
        leaderboard: q
          ? r.leaderboard.filter((row) => row.playerName.toLowerCase().includes(q))
          : r.leaderboard,
      }))
      .filter((r) => !q || r.leaderboard.length > 0 || r.name.toLowerCase().includes(q));
  }, [rankings, selectedRankingCategoryFilter, rankingSearch]);

  // Filtered inscriptions for selected tournament
  const filteredPairs = useMemo(() => {
    const q = inscriptionSearch.trim().toLowerCase();
    return tournamentPairs.filter((p) => {
      const catMatch = inscriptionCategoryFilter === 'all' || p.category === inscriptionCategoryFilter;
      const qMatch =
        !q ||
        p.player1.name.toLowerCase().includes(q) ||
        p.player2.name.toLowerCase().includes(q) ||
        (p.teamName && p.teamName.toLowerCase().includes(q)) ||
        (p.rosterNames && p.rosterNames.some((n) => n.toLowerCase().includes(q))) ||
        p.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [tournamentPairs, inscriptionCategoryFilter, inscriptionSearch]);

  const matchCounts = useMemo(
    () => ({
      all: tournamentBrackets.length,
      live: tournamentBrackets.filter((m) => normalizeMatchStatus(m) === 'live').length,
      scheduled: tournamentBrackets.filter((m) => normalizeMatchStatus(m) === 'scheduled').length,
      completed: tournamentBrackets.filter((m) => normalizeMatchStatus(m) === 'completed').length,
    }),
    [tournamentBrackets]
  );

  // Bracket round collections & champion detection (NEVER show champion when registration_open!)
  const activeTournamentFormat: TournamentFormat =
    selectedTournament?.format || 'elimination';
  const hasConsolationBracket = filteredCategoryBrackets.some(
    (b) => b.bracketGroup === 'consolation'
  );
  const effectiveBracketGroup: 'main' | 'consolation' =
    activeTournamentFormat === 'consolation' || hasConsolationBracket ? consolationTab : 'main';

  const eliminationScopedBrackets = filteredCategoryBrackets.filter(
    (b) =>
      (b.round === 'Cuartos' || b.round === 'Semifinal' || b.round === 'Final') &&
      (activeTournamentFormat === 'consolation' || hasConsolationBracket
        ? (b.bracketGroup || 'main') === effectiveBracketGroup
        : true)
  );
  const cuartosMatches = eliminationScopedBrackets.filter((b) => b.round === 'Cuartos');
  const semiMatches = eliminationScopedBrackets.filter((b) => b.round === 'Semifinal');
  const finalMatches = eliminationScopedBrackets.filter((b) => b.round === 'Final');
  const nonEliminationMatches = filteredCategoryBrackets.filter(
    (b) => b.round !== 'Cuartos' && b.round !== 'Semifinal' && b.round !== 'Final'
  );
  const groupedNonEliminationRounds = useMemo(() => {
    const map = new Map<string, TournamentBracketMatch[]>();
    nonEliminationMatches.forEach((m) => {
      const key = m.round || 'Fase Regular';
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(m);
    });
    return Array.from(map.entries()).map(([roundName, matches]) => ({ roundName, matches }));
  }, [nonEliminationMatches]);

  const groupStandingsSections = useMemo(() => {
    if (activeTournamentFormat !== 'league_and_elimination') return [];
    const groupNames = Array.from(
      new Set(
        nonEliminationMatches
          .map((m) => (m.round || '').trim())
          .filter((r) => /^grupo\s+/i.test(r))
      )
    );
    if (groupNames.length <= 1) return [];
    return groupNames.map((groupName) => {
      const groupMatches = nonEliminationMatches.filter((m) => (m.round || '').trim() === groupName);
      return {
        groupName,
        rows: computeStandingsForMatches(
          activeTournamentFormat,
          tournamentPairs,
          activeCategoryName,
          groupMatches,
          false
        ),
      };
    });
  }, [activeTournamentFormat, nonEliminationMatches, tournamentPairs, activeCategoryName]);

  const categoryStandings = useMemo(() => {
    const sourceMatches =
      activeTournamentFormat === 'league_and_elimination'
        ? nonEliminationMatches
        : filteredCategoryBrackets;
    return computeStandingsForMatches(
      activeTournamentFormat,
      tournamentPairs,
      activeCategoryName,
      sourceMatches,
      true
    );
  }, [activeTournamentFormat, tournamentPairs, activeCategoryName, filteredCategoryBrackets, nonEliminationMatches]);

  const primaryFinal = finalMatches[0];
  const isRegistrationOpen =
    selectedTournament?.status === 'registration_open' || selectedTournament?.status === 'upcoming';
  const finalCompletedWinner =
    !isRegistrationOpen &&
    primaryFinal &&
    normalizeMatchStatus(primaryFinal) === 'completed' &&
    primaryFinal.winner
      ? primaryFinal.winner === 1
        ? primaryFinal.team1
        : primaryFinal.team2
      : null;

  const realTotalPairs = tournamentPairs.length;

  useLayoutEffect(() => {
    setActiveRoundIndex(0);
    programmaticScrollUntilRef.current = 0;
    const resetInstant = (el: HTMLDivElement | null) => {
      if (!el) return;
      const prev = el.style.scrollBehavior;
      el.style.scrollBehavior = 'auto';
      el.scrollLeft = 0;
      el.style.scrollBehavior = prev;
    };
    resetInstant(bracketScrollRef.current);
    resetInstant(nonElimScrollRef.current);
  }, [selectedTournament?.id, activeCategoryName, bracketViewMode, detailSubTab, effectiveBracketGroup]);

  useLayoutEffect(() => {
    const computeOffsets = () => {
      if (!isDetailView || detailSubTab !== 'cuadros' || bracketViewMode !== 'horizontal') return;
      const fHeader = finalHeaderRef.current;
      const fBody = finalBodyRef.current;
      if (!fHeader || !fBody) return;

      const sHeader = semiHeaderRef.current;
      const cBody = cuartosBodyRef.current;
      const sBody = semiBodyRef.current;

      const cuartosCards = cBody
        ? Array.from(cBody.querySelectorAll<HTMLElement>('[data-cuartos-card]'))
        : [];
      const semiCards = sBody
        ? Array.from(sBody.querySelectorAll<HTMLElement>('[data-semi-card]'))
        : [];
      const finalCard =
        fBody.querySelector<HTMLElement>('[data-final-card]') ||
        (fBody.firstElementChild as HTMLElement | null);

      const fHeaderRect = fHeader.getBoundingClientRect();
      const sHeaderRect = sHeader?.getBoundingClientRect();
      const colTopY = sHeaderRect ? sHeaderRect.top : fHeaderRect.top;

      // Semifinales compactas con separación normal: medimos sus centros reales
      const semiCentersY: number[] = semiCards.map((card) => {
        const r = card.getBoundingClientRect();
        return r.top + r.height / 2;
      });

      // Centrar la Final en el punto medio exacto entre los centros de las Semifinales
      const fH = finalCard ? finalCard.getBoundingClientRect().height : 0;
      let finalTop = 12;
      if (semiCentersY.length >= 2) {
        const semiMidY = (semiCentersY[0] + semiCentersY[semiCentersY.length - 1]) / 2;
        finalTop = Math.max(12, Math.round(semiMidY - fHeaderRect.bottom - fH / 2));
      } else if (semiCentersY.length === 1) {
        finalTop = Math.max(12, Math.round(semiCentersY[0] - fHeaderRect.bottom - fH / 2));
      }

      // Coordenadas relativas para conectores de escritorio (sm+)
      const qCenters = cuartosCards.map((card) => {
        const r = card.getBoundingClientRect();
        return Math.max(0, Math.round(r.top + r.height / 2 - colTopY));
      });
      const sCenters = semiCentersY.map((y) => Math.max(0, Math.round(y - colTopY)));
      const qConnSvgHeight =
        qCenters.length > 0 || sCenters.length > 0
          ? Math.max(...qCenters, ...sCenters, 0) + 16
          : 0;

      setBracketOffsets((prev) => {
        const sameQ =
          prev.qCenters.length === qCenters.length &&
          prev.qCenters.every((v, i) => v === qCenters[i]);
        const sameS =
          prev.sCenters.length === sCenters.length &&
          prev.sCenters.every((v, i) => v === sCenters[i]);
        if (
          sameQ &&
          sameS &&
          prev.finalTop === finalTop &&
          prev.qConnSvgHeight === qConnSvgHeight
        ) {
          return prev;
        }
        return {
          finalTop,
          qCenters,
          sCenters,
          qConnSvgHeight,
        };
      });
    };

    computeOffsets();
    const scrollEl = bracketScrollRef.current;
    let ro: ResizeObserver | null = null;
    if (scrollEl && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(computeOffsets);
      ro.observe(scrollEl);
    }
    window.addEventListener('resize', computeOffsets);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', computeOffsets);
    };
  }, [
    isDetailView,
    detailSubTab,
    bracketViewMode,
    activeCategoryName,
    selectedTournament?.id,
    filteredCategoryBrackets,
    effectiveBracketGroup,
    isSidebarCollapsed,
  ]);

  const scrollBracketToRound = (roundIndex: number) => {
    setActiveRoundIndex(roundIndex);
    const container = bracketScrollRef.current;
    if (!container) return;
    const cols = Array.from(container.querySelectorAll<HTMLElement>('[data-round-col]'));
    const target = cols[roundIndex];
    if (!target) return;

    programmaticScrollUntilRef.current = Date.now() + 550;
    const containerRect = container.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
    const targetLeft = Math.min(
      maxScroll,
      Math.max(0, Math.round(targetRect.left - containerRect.left + container.scrollLeft))
    );
    container.scrollTo({ left: targetLeft, behavior: 'smooth' });
  };

  const handleBracketScroll = () => {
    if (Date.now() < programmaticScrollUntilRef.current) return;
    const container = bracketScrollRef.current;
    if (!container) return;
    const cols = Array.from(container.querySelectorAll<HTMLElement>('[data-round-col]'));
    if (cols.length === 0) return;

    const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
    if (maxScroll <= 4) return;

    if (container.scrollLeft <= 12) {
      setActiveRoundIndex((prev) => (prev === 0 ? prev : 0));
      return;
    }
    if (maxScroll - container.scrollLeft <= 12) {
      const lastIdx = cols.length - 1;
      setActiveRoundIndex((prev) => (prev === lastIdx ? prev : lastIdx));
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const containerCenter = containerRect.left + containerRect.width / 2;
    let closestIdx = 0;
    let minDist = Number.POSITIVE_INFINITY;
    cols.forEach((col, idx) => {
      const rect = col.getBoundingClientRect();
      const colCenter = rect.left + rect.width / 2;
      const dist = Math.abs(colCenter - containerCenter);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = idx;
      }
    });
    setActiveRoundIndex((prev) => (prev === closestIdx ? prev : closestIdx));
  };

  return (
    <div className="max-w-7xl mx-auto pb-24 sm:pb-16 space-y-7 sm:space-y-8 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased">
      {!selectedTournamentId ? (
        /* ======================================================================
           VISTA 1: LISTADO PRINCIPAL DE COMPETICIONES / RANKINGS
           ====================================================================== */
        <div className="space-y-6 animate-in fade-in duration-150 motion-reduce:animate-none">
          <AdminSectionHeader
            title={tt('tourn.title')}
            allowAllVenues={true}
            rightSlot={
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(true)}
                className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
                title={tt('tourn.newBtn')}
                aria-label={tt('tourn.newBtn')}
              >
                <Plus className="w-5 h-5 stroke-2" />
              </button>
            }
          />

          {(() => {
            let totalPlayers = 0;
            let totalPairs = 0;
            let totalSolos = 0;
            let totalTeams = 0;
            venueScopedTournaments.forEach((item) => {
              (item.registeredPairs || []).forEach((p) => {
                if (p.participantType === 'team') {
                  totalTeams += 1;
                  totalPlayers += p.rosterNames?.length || 4;
                } else if (p.participantType === 'player') {
                  totalSolos += 1;
                  totalPlayers += 1;
                } else {
                  totalPairs += 1;
                  totalPlayers += 2;
                }
              });
            });
            const breakdownParts = [
              totalPairs > 0 ? tt('tourn.kpi.breakdownPairs', { count: totalPairs }) : null,
              totalSolos > 0 ? tt('tourn.kpi.breakdownSolos', { count: totalSolos }) : null,
              totalTeams > 0 ? tt('tourn.kpi.breakdownTeams', { count: totalTeams }) : null,
            ].filter(Boolean);
            const registeredParticipantNames = venueScopedTournaments.flatMap((item) =>
              (item.registeredPairs || []).flatMap((p) => [
                p.player1?.name,
                p.player2?.name,
                ...(p.rosterNames || []),
              ]).filter((n): n is string => Boolean(n))
            );
            const allFemalePlayers =
              registeredParticipantNames.length > 0 && areAllFemaleNames(registeredParticipantNames);
            return (
              <AdminKPIStrip
                mobileColumns={3}
                items={[
                  {
                    label: tt('tourn.kpi.total'),
                    value: venueScopedTournaments.length,
                    hint: isAllVenues
                      ? tt('tourn.kpi.allVenues')
                      : realVenues.find((v) => v.id === effectiveVenueId)?.shortName || tt('tourn.kpi.activeVenue'),
                    icon: Trophy,
                  },
                  {
                    label: tt('tourn.kpi.open'),
                    value: statusCounts.registration_open,
                    hint: tt('tourn.kpi.openHint'),
                    icon: Activity,
                    accent: true,
                  },
                  {
                    label: allFemalePlayers ? tt('tourn.kpi.playersFemale') : tt('tourn.kpi.playersMale'),
                    value: totalPlayers,
                    hint: breakdownParts.length > 0 ? breakdownParts.join(' · ') : tt('tourn.kpi.noEntries'),
                    icon: Users,
                  },
                ]}
              />
            );
          })()}

          {/* Pestañas principales estilo global sin contenedor exterior */}
          <AdminHorizontalScroll
            fadeSurface="page"
            bleedOnMobile
            activeKey={activeTab}
            trackClassName="flex items-center gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'tournaments'}
              onClick={() => setActiveTab('tournaments')}
              className={`${ADMIN_CHIP_BASE} ${
                activeTab === 'tournaments' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
              }`}
            >
              {tt('tourn.tabTournaments', { count: filteredTournaments.length })}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'rankings'}
              onClick={() => setActiveTab('rankings')}
              className={`${ADMIN_CHIP_BASE} ${
                activeTab === 'rankings' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
              }`}
            >
              {tt('tourn.tabRankings', { count: rankings.length })}
            </button>
          </AdminHorizontalScroll>

          {activeTab === 'tournaments' && (
            <div className="space-y-5">
              {/* Buscador + Filtros con contadores */}
              <div className="flex flex-col gap-3">
                <div className="relative w-full">
                  <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder={tt('tourn.searchPlaceholder')}
                    value={tournamentSearch}
                    onChange={(e) => setTournamentSearch(e.target.value)}
                    className={ADMIN_SEARCH_INPUT_CLASS}
                  />
                </div>

                <AdminHorizontalScroll
                  fadeSurface="page"
                  bleedOnMobile
                  activeKey={statusFilter}
                  trackClassName="flex items-center gap-2"
                >
                  {[
                    { id: 'all', label: tt('tourn.filterAll', { count: statusCounts.all }) },
                    { id: 'registration_open', label: tt('tourn.filterOpen', { count: statusCounts.registration_open }) },
                    { id: 'in_progress', label: tt('tourn.filterLive', { count: statusCounts.in_progress }) },
                    { id: 'completed', label: tt('tourn.filterCompleted', { count: statusCounts.completed }) },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={statusFilter === f.id}
                      onClick={() => setStatusFilter(f.id as typeof statusFilter)}
                      className={`${ADMIN_CHIP_BASE} tabular-nums ${
                        statusFilter === f.id ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </AdminHorizontalScroll>
              </div>

              {filteredTournaments.length === 0 ? (
                <div className={`${ADMIN_CARD_CLASS} mb-8 p-12 text-center space-y-3`}>
                  <Trophy className="w-8 h-8 text-[#64748B] dark:text-slate-400 mx-auto" />
                  <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                    {tt('tourn.emptyTitle')}
                  </h3>
                  <p className="text-xs text-[#64748B] dark:text-slate-400 max-w-sm mx-auto">
                    {tt('tourn.emptyDesc')}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 mb-8">
                  {filteredTournaments.map((tournament) => {
                    const pairsList = tournament.registeredPairs || [];
                    const totalPairs = tournament.registeredPairs
                      ? tournament.registeredPairs.length
                      : tournament.categories.reduce((acc, cat) => acc + cat.teamsCount, 0);
                    const maxPairs = tournament.categories.reduce((acc, cat) => acc + cat.maxTeams, 0);
                    const statusLabel = getStatusLabel(tournament.status, adminLanguage);
                    const unitInfo = getParticipantUnitInfo(tournament.format, pairsList, undefined, adminLanguage);
                    const playersCount = pairsList.filter((p) => p.participantType === 'player').length;
                    const pairsCount = pairsList.filter((p) => !p.participantType || p.participantType === 'pair').length;
                    const mixedMaxPlayers =
                      unitInfo.mode === 'mixed'
                        ? tournament.categories
                            .filter((c) => !/mixt/i.test(c.name))
                            .reduce((acc, c) => acc + c.maxTeams, 0)
                        : 0;
                    const mixedMaxPairs =
                      unitInfo.mode === 'mixed'
                        ? tournament.categories
                            .filter((c) => /mixt/i.test(c.name))
                            .reduce((acc, c) => acc + c.maxTeams, 0)
                        : 0;
                    const cardFeeLabel =
                      tournament.entryFee > 0
                        ? `${fmtCurrency(tournament.entryFee)}${getTournamentFeeScopeShort(tournament.entryFeeScope, adminLanguage)}`
                        : tt('tourn.free');

                    return (
                      <article
                        key={tournament.id}
                        className={`${ADMIN_CARD_CLASS} hover:border-[#0B1A2D]/30 dark:hover:border-white/25 transition-all duration-200 shadow-2xs hover:shadow-md overflow-hidden flex flex-col justify-between group`}
                      >
                        <div
                          onClick={() => handleOpenDetail(tournament)}
                          className="relative w-full h-44 sm:h-48 overflow-hidden bg-[#0B1A2D] cursor-pointer"
                        >
                          <img
                            src={tournament.bannerUrl}
                            alt={tournament.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 motion-reduce:transform-none opacity-90"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1A2D]/85 via-[#0B1A2D]/20 to-transparent" />

                          <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold tracking-wide shadow-xs ${
                                tournament.status === 'registration_open'
                                  ? 'bg-[#B7F229] text-[#0B1A2D]'
                                  : tournament.status === 'in_progress'
                                  ? 'bg-[#8B5CF6] text-white'
                                  : 'bg-[#0B1A2D]/90 text-slate-200'
                              }`}
                            >
                              {statusLabel}
                            </span>
                          </div>
                        </div>

                        <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-5">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                              {isMultiVenueActive ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap shrink-0">
                                  <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                                  <span>
                                    {cleanVenueShortName(
                                      tournament.venueName,
                                      (tournament as { venueId?: string }).venueId
                                    )}
                                  </span>
                                </span>
                              ) : (
                                <span>{localizeVenueName(tournament.venueName || currentTenant.name, adminLanguage)}</span>
                              )}
                              <span>
                                {tt(
                                  tournament.categories.length === 1
                                    ? 'tourn.catCountOne'
                                    : 'tourn.catCountMany',
                                  { count: tournament.categories.length }
                                )}
                              </span>
                            </div>
                            <h2
                              onClick={() => handleOpenDetail(tournament)}
                              className="text-lg sm:text-xl font-bold text-[#0B1A2D] dark:text-white tracking-tight leading-snug hover:text-[#64748B] dark:hover:text-[#B7F229] transition cursor-pointer"
                            >
                              {tournament.title}
                            </h2>
                            <p className="text-xs sm:text-[13px] text-[#64748B] dark:text-slate-300 line-clamp-2 leading-relaxed">
                              {localizeTournamentDemoField(tournament, 'desc', adminLanguage)}
                            </p>
                          </div>

                          <div className="pt-3.5 border-t border-[#E5E7EB] dark:border-[#1A314D] flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-[#64748B] dark:text-slate-300">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B1A2D] dark:text-slate-100 whitespace-nowrap tabular-nums">
                              <Calendar className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                              <span>{formatTournamentDateRangeEs(tournament.dates, adminLanguage)}</span>
                            </span>
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                            <span className="whitespace-nowrap font-semibold text-[#0B1A2D] dark:text-slate-200">
                              {getFormatLabel(tournament.format || 'elimination', adminLanguage)}
                            </span>
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                            <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
                              {unitInfo.mode === 'mixed'
                                ? `${playersCount}/${mixedMaxPlayers} ${tt('tourn.kpi.breakdownSolos', { count: '' }).replace(/\s+/, '')} · ${pairsCount}/${mixedMaxPairs} ${tt('tourn.kpi.breakdownPairs', { count: '' }).replace(/\s+/, '')}`
                                : `${totalPairs}/${maxPairs} ${unitInfo.plural}`}{' '}
                              ({cardFeeLabel})
                            </span>
                          </div>

                          <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center gap-2.5">
                            {tournament.status === 'registration_open' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedTournamentForInscription(tournament.id);
                                  setPairCategory(tournament.categories[0]?.name || '');
                                  setIsInscriptionModalOpen(true);
                                }}
                                className="min-h-[44px] px-4 py-2.5 rounded-full bg-white dark:bg-[#071220] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D] font-bold text-xs sm:text-sm transition cursor-pointer whitespace-nowrap"
                              >
                                {tt('tourn.registerBtn')}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleOpenDetail(tournament)}
                              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:brightness-95 text-white dark:text-[#0B1A2D] font-bold text-xs sm:text-sm transition shadow-2xs flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] whitespace-nowrap"
                            >
                              <span>{tt('tourn.viewBtn')}</span>
                              <ArrowRight className="w-4 h-4 shrink-0" />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'rankings' && (
            <div className="space-y-5 mb-8 animate-in fade-in duration-150 motion-reduce:animate-none">
              <div className={`${ADMIN_CARD_CLASS} p-5 sm:p-6 shadow-2xs space-y-5`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                      <Medal className="w-5 h-5 text-[#0B1A2D] dark:text-[#B7F229]" />
                      <span>{tt('tourn.rank.title')}</span>
                    </h2>
                    <p className="text-xs sm:text-[13px] text-[#64748B] dark:text-slate-400 mt-1">
                      {tt('tourn.rank.subtitle')}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsCreateRankingModalOpen(true)}
                    className="min-h-[44px] px-4 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs flex items-center gap-1.5 cursor-pointer transition shadow-2xs self-start sm:self-auto whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{tt('tourn.rank.createBtn')}</span>
                  </button>
                </div>

                {/* Buscador y filtros por categoría funcionales */}
                <div className="flex flex-col gap-3 pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                  <div className="relative w-full sm:max-w-sm">
                    <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={rankingSearch}
                      onChange={(e) => setRankingSearch(e.target.value)}
                      placeholder={tt('tourn.rank.searchPlaceholder')}
                      className={ADMIN_SEARCH_INPUT_CLASS}
                    />
                  </div>

                  <AdminHorizontalScroll
                    fadeSurface="card"
                    activeKey={selectedRankingCategoryFilter}
                    trackClassName="flex items-center gap-2"
                  >
                    {rankingCategoryOptions.map((rFilter) => (
                      <button
                        key={rFilter.id}
                        type="button"
                        aria-pressed={selectedRankingCategoryFilter === rFilter.id}
                        onClick={() => setSelectedRankingCategoryFilter(rFilter.id)}
                        className={`${ADMIN_CHIP_BASE} tabular-nums ${
                          selectedRankingCategoryFilter === rFilter.id
                            ? ADMIN_CHIP_ACTIVE
                            : ADMIN_CHIP_INACTIVE
                        }`}
                      >
                        {rFilter.label}
                      </button>
                    ))}
                  </AdminHorizontalScroll>
                </div>
              </div>

              {filteredRankings.length === 0 ? (
                <div className={`${ADMIN_CARD_CLASS} p-10 text-center space-y-3`}>
                  <Medal className="w-8 h-8 text-[#64748B] dark:text-slate-400 mx-auto" />
                  <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                    {tt('tourn.rank.emptyTitle')}
                  </h3>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    {tt('tourn.rank.emptyDesc')}
                  </p>
                </div>
              ) : (
                filteredRankings.map((ranking) => (
                  <div key={ranking.id} className={`${ADMIN_CARD_CLASS} p-5 sm:p-6 shadow-2xs space-y-4`}>
                    <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                          <span>{ranking.category}</span>
                          <span>·</span>
                          <span className="text-[#64748B] dark:text-slate-400">{ranking.season}</span>
                          <span>·</span>
                          <span className="tabular-nums text-[#64748B] dark:text-slate-400">
                            {ranking.leaderboard.length}{' '}
                            {areAllFemaleNames(ranking.leaderboard.map((r) => r.playerName))
                              ? ranking.leaderboard.length === 1
                                ? tt('tourn.rank.playerOneF')
                                : tt('tourn.rank.playerManyF')
                              : ranking.leaderboard.length === 1
                                ? tt('tourn.rank.playerOneM')
                                : tt('tourn.rank.playerManyM')}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                          {ranking.name}
                        </h3>
                        <p className="text-xs text-[#64748B] dark:text-slate-400">
                          {ranking.description}
                        </p>
                      </div>
                      {ranking.linkedTournamentIds.length > 0 && (
                        <span className="text-[11px] font-semibold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                          {tt(
                            ranking.linkedTournamentIds.length === 1
                              ? 'tourn.rank.linkedOne'
                              : 'tourn.rank.linkedMany',
                            { count: ranking.linkedTournamentIds.length }
                          )}
                        </span>
                      )}
                    </div>

                    {/* Móvil: Tarjetas */}
                    <div className="md:hidden space-y-2.5">
                      {ranking.leaderboard.map((row) => {
                        const trend = row.streak.endsWith('V') ? 'up' : 'down';
                        return (
                          <div
                            key={row.id}
                            className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-9 h-9 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center font-extrabold tabular-nums shrink-0 text-[#0B1A2D] dark:text-white">
                                #{row.rank}
                              </div>
                              <div className="min-w-0">
                                <div className="font-bold text-[#0B1A2D] dark:text-white truncate">
                                  {row.playerName}
                                </div>
                                <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums mt-0.5">
                                  {tt('tourn.rank.levelMeta', {
                                    level: fmtLevel(row.level),
                                    won: row.matchesWon,
                                    played: row.matchesPlayed,
                                    streak: row.streak,
                                  })}
                                </div>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="font-extrabold tabular-nums text-sm text-[#0B1A2D] dark:text-[#B7F229]">
                                {tt('tourn.rank.pts', { pts: fmtInt(row.points) })}
                              </div>
                              <div className="inline-flex items-center gap-1 text-[10px] font-bold text-[#64748B] dark:text-slate-400">
                                {trend === 'up' ? (
                                  <TrendingUp className="w-3 h-3 text-[#0B1A2D] dark:text-[#B7F229]" />
                                ) : (
                                  <TrendingDown className="w-3 h-3 text-[#64748B] dark:text-slate-400" />
                                )}
                                <span>
                                  {row.isMember
                                    ? getAdminMemberRoleLabel(row.playerName, adminLanguage)
                                    : isFemalePlayerName(row.playerName)
                                      ? tt('tourn.rank.externalF')
                                      : tt('tourn.rank.externalM')}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Escritorio: Tabla */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left text-xs sm:text-[13px] text-[#0B1A2D] dark:text-slate-200">
                        <thead className="bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-400 font-semibold border-b border-[#E5E7EB] dark:border-[#1A314D]">
                          <tr>
                            <th className="py-3.5 px-4 w-16 whitespace-nowrap">{tt('tourn.rank.colPos')}</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">{tt('tourn.rank.colPlayer')}</th>
                            <th className="py-3.5 px-4 text-center whitespace-nowrap">{tt('tourn.rank.colLevel')}</th>
                            <th className="py-3.5 px-4 text-center whitespace-nowrap">{tt('tourn.rank.colMatches')}</th>
                            <th className="py-3.5 px-4 text-center whitespace-nowrap">{tt('tourn.rank.colStreak')}</th>
                            <th className="py-3.5 px-4 text-right whitespace-nowrap">{tt('tourn.rank.colPoints')}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] font-medium">
                          {ranking.leaderboard.map((row) => {
                            const isUp = row.streak.endsWith('V');
                            return (
                              <tr key={row.id} className="hover:bg-[#F5F7F8] dark:hover:bg-white/[0.03] transition">
                                <td className="py-4 px-4">
                                  <div className="flex items-center gap-1.5 font-bold tabular-nums">
                                    <span className="text-[#0B1A2D] dark:text-white">#{row.rank}</span>
                                    {isUp ? (
                                      <TrendingUp className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                                    ) : (
                                      <TrendingDown className="w-3.5 h-3.5 text-[#64748B] dark:text-slate-400" />
                                    )}
                                  </div>
                                </td>
                                <td className="py-4 px-4">
                                  <div className="flex items-center gap-3">
                                    <PlayerAvatar
                                      name={row.playerName}
                                      customers={customers}
                                      size="sm"
                                      className="!rounded-full"
                                    />
                                    <div>
                                      <span className="font-bold text-[#0B1A2D] dark:text-white">{row.playerName}</span>
                                      <span className="ml-2 text-[10px] font-bold text-[#0B1A2D] dark:text-[#B7F229] bg-[#B7F229]/25 dark:bg-[#B7F229]/15 px-1.5 py-0.5 rounded">
                                        {row.isMember
                                          ? getAdminMemberRoleLabel(row.playerName, adminLanguage)
                                          : isFemalePlayerName(row.playerName)
                                            ? tt('tourn.rank.externalF')
                                            : tt('tourn.rank.externalM')}
                                      </span>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-4 px-4 text-center tabular-nums font-bold text-[#0B1A2D] dark:text-slate-300">
                                  {fmtLevel(row.level)}
                                </td>
                                <td className="py-4 px-4 text-center tabular-nums text-[#64748B] dark:text-slate-400">
                                  {row.matchesWon} / {row.matchesPlayed}
                                </td>
                                <td className="py-4 px-4 text-center tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                                  {row.streak}
                                </td>
                                <td className="py-4 px-4 text-right tabular-nums font-bold text-sm text-[#0B1A2D] dark:text-white">
                                  {tt('tourn.rank.pts', { pts: fmtInt(row.points) })}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      ) : isEditingSettings && selectedTournament ? (
        /* ======================================================================
           VISTA 3: FORMULARIO DE EDICIÓN DE AJUSTES DE LA COMPETICIÓN
           ====================================================================== */
        <div className="pb-36 sm:pb-32 space-y-6 animate-in fade-in duration-150 motion-reduce:animate-none">
          <AdminFormHeader
            eyebrow={selectedTournament.title}
            title={tt('tourn.set.editTitle')}
            onBack={closeSettingsEditor}
          />

          <form
            id="tournament-settings-edit-form"
            onSubmit={handleSaveSettings}
            className="max-w-3xl mx-auto space-y-5"
          >
            <section className={`${ADMIN_CARD_CLASS} p-5 sm:p-6 space-y-4 shadow-xs`}>
              <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white pb-2.5 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                {tt('tourn.set.generalData')}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="settings-title" className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('tourn.set.fieldTitle')}
                  </label>
                  <input
                    id="settings-title"
                    type="text"
                    required
                    value={settingsForm.title}
                    onChange={(e) => setSettingsForm({ ...settingsForm, title: e.target.value })}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="settings-dates" className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('tourn.set.fieldDates')}
                  </label>
                  <input
                    id="settings-dates"
                    type="text"
                    required
                    value={settingsForm.dates}
                    onChange={(e) => setSettingsForm({ ...settingsForm, dates: e.target.value })}
                    className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                  />
                </div>
                <div>
                  <label htmlFor="settings-status" className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('tourn.set.fieldStatus')}
                  </label>
                  <select
                    id="settings-status"
                    value={settingsForm.status}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        status: e.target.value as Tournament['status'],
                      })
                    }
                    className={ADMIN_INPUT_CLASS}
                  >
                    <option value="registration_open">{tt('tourn.status.registration_open')}</option>
                    <option value="in_progress">{tt('tourn.status.in_progress')}</option>
                    <option value="completed">{tt('tourn.status.completed')}</option>
                    <option value="upcoming">{tt('tourn.status.upcoming')}</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="settings-format" className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('tourn.set.fieldFormat')}
                  </label>
                  <select
                    id="settings-format"
                    value={settingsForm.format}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        format: e.target.value as TournamentFormat,
                      })
                    }
                    className={ADMIN_INPUT_CLASS}
                  >
                    {getFormatOptions(adminLanguage).map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="settings-entry-fee" className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('tourn.set.fieldEntry')} (€ {getTournamentFeeScopeShort(selectedTournament.entryFeeScope, adminLanguage)})
                  </label>
                  <input
                    id="settings-entry-fee"
                    type="number"
                    min="0"
                    step="0.5"
                    value={settingsForm.entryFee}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        entryFee: parseFloat(e.target.value) || 0,
                      })
                    }
                    className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
                  />
                </div>
                <div>
                  <label htmlFor="settings-ranking" className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('tourn.set.fieldRanking')}
                  </label>
                  <input
                    id="settings-ranking"
                    type="text"
                    value={settingsForm.rankingCategory}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, rankingCategory: e.target.value })
                    }
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>
            </section>

            <section className={`${ADMIN_CARD_CLASS} p-5 sm:p-6 space-y-4 shadow-xs`}>
              <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white pb-2.5 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                {tt('tourn.set.equipSection')}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="settings-ball" className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('tourn.set.fieldBall')}
                  </label>
                  <input
                    id="settings-ball"
                    type="text"
                    value={settingsForm.officialBall}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, officialBall: e.target.value })
                    }
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="settings-welcome" className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('tourn.set.fieldWelcome')}
                  </label>
                  <input
                    id="settings-welcome"
                    type="text"
                    value={settingsForm.welcomePack}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, welcomePack: e.target.value })
                    }
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="settings-prizes" className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('tourn.set.fieldPrizes')}
                </label>
                <input
                  id="settings-prizes"
                  type="text"
                  value={settingsForm.prizes}
                  onChange={(e) => setSettingsForm({ ...settingsForm, prizes: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="settings-description" className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('tourn.set.fieldDesc')}
                </label>
                <textarea
                  id="settings-description"
                  rows={4}
                  value={settingsForm.description}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, description: e.target.value })
                  }
                  className="w-full p-3.5 rounded-[15px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[14px] font-medium text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229] transition-colors"
                />
              </div>
            </section>
          </form>

          <AdminFormFooter
            formId="tournament-settings-edit-form"
            summaryLeft={settingsForm.title.trim() || selectedTournament.title}
            summaryRight={fmtCurrency(Number(settingsForm.entryFee) || 0)}
            onCancel={closeSettingsEditor}
            cancelLabel={tt('tourn.set.cancel')}
            submitLabel={tt('tourn.set.save')}
          />
        </div>
      ) : (
        /* ======================================================================
           VISTA 2: PÁGINA DETALLE DEL TORNEO
           ====================================================================== */
        <div className="pb-20 sm:pb-16 space-y-5 animate-in fade-in duration-150 motion-reduce:animate-none">
          {(() => {
            const matchedDetailVenue = realVenues.find(
              (v) => v.id === (selectedTournament as { venueId?: string }).venueId
            );
            const resolvedDetailVenueShort = cleanVenueShortName(
              matchedDetailVenue?.shortName || selectedTournament.venueName || currentTenant.name,
              (selectedTournament as { venueId?: string }).venueId
            );
            const formatBadgeLabel = getFormatLabel(selectedTournament.format || 'elimination', adminLanguage);
            const categoryCountLabel =
              selectedTournament.categories.length === 1
                ? selectedTournament.categories[0].name
                : tt('tourn.catCountMany', { count: selectedTournament.categories.length });
            const resolvedBannerUrl =
              selectedTournament.bannerUrl &&
              selectedTournament.bannerUrl !== sanmateoTournamentImg
                ? selectedTournament.bannerUrl
                : padelCompetitionBannerImg;

            const statusBadgeClass =
              selectedTournament.status === 'registration_open'
                ? 'bg-[#B7F229] text-[#0B1A2D] border border-[#0B1A2D]/10'
                : selectedTournament.status === 'in_progress'
                  ? 'bg-[#8B5CF6] text-white border border-white/15'
                  : 'bg-[#0B1A2D]/90 text-white border border-white/20 dark:bg-[#0E2239] dark:text-slate-100 dark:border-[#1A314D]';

            const hdrUnit = getParticipantUnitInfo(selectedTournament.format, tournamentPairs, undefined, adminLanguage);
            const isFemaleCompHdr =
              selectedTournament.categories.length > 0 &&
              selectedTournament.categories.every(
                (c) => getCategoryGenderRestriction(c.name) === 'female'
              );
            const ctaText =
              hdrUnit.mode === 'teams'
                ? tt('tourn.detail.ctaTeam')
                : hdrUnit.mode === 'players'
                  ? isFemaleCompHdr
                    ? tt('tourn.detail.ctaPlayerF')
                    : tt('tourn.detail.ctaPlayerM')
                  : tt('tourn.detail.ctaPair');

            const headerActions = [
              ...(selectedTournament.status === 'registration_open'
                ? [
                    {
                      id: 'comp-register',
                      label: ctaText,
                      icon: Users,
                      variant: 'primary' as const,
                      onClick: () => {
                        setSelectedTournamentForInscription(selectedTournament.id);
                        setPairCategory(selectedTournament.categories[0]?.name || '');
                        setIsInscriptionModalOpen(true);
                      },
                    },
                  ]
                : []),
              {
                id: 'comp-poster',
                label: tt('tourn.detail.viewPoster'),
                icon: ImageIcon,
                variant: 'secondary' as const,
                onClick: () => handleOpenPoster(selectedTournament.bannerUrl),
              },
              {
                id: 'comp-bases',
                label: tt('tourn.detail.tabRules'),
                icon: FileText,
                variant: 'secondary' as const,
                onClick: handleOpenBasesViewer,
              },
            ];

            return (
              <AdminBannerDetailHeader
                syncKey={selectedTournament.id}
                bannerUrl={resolvedBannerUrl}
                bannerAlt={selectedTournament.title}
                bannerFallbackIcon={Trophy}
                bannerObjectPositionClass="object-[center_56%]"
                title={selectedTournament.title}
                onBack={handleBackToList}
                statusBadge={
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide shrink-0 whitespace-nowrap shadow-xs ${statusBadgeClass}`}
                  >
                    {getStatusLabel(selectedTournament.status, adminLanguage)}
                  </span>
                }
                categoryBadge={
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F7F8] dark:bg-[#0B1A2D] border border-[#E5E7EB] dark:border-[#1E3A5A] text-[11.5px] font-bold text-[#0B1A2D] dark:text-[#B7F229] shadow-2xs">
                    <Trophy className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                    <span>
                      {formatBadgeLabel} · {categoryCountLabel}
                    </span>
                  </span>
                }
                metaLine={
                  <>
                    <span className="tabular-nums">
                      {formatTournamentDateRangeEs(selectedTournament.dates, adminLanguage)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{resolvedDetailVenueShort}</span>
                  </>
                }
                actions={headerActions}
                menuItems={[
                  {
                    id: 'comp-share',
                    label: tt('tourn.detail.shareComp'),
                    icon: Share2,
                    onClick: () => {
                      const shareText = `${selectedTournament.title} (${formatTournamentDateRangeEs(
                        selectedTournament.dates,
                        adminLanguage
                      )}) · ${resolvedDetailVenueShort}`;
                      if (typeof navigator !== 'undefined' && navigator.clipboard) {
                        navigator.clipboard.writeText(shareText).catch(() => {});
                      }
                      triggerDemoToast(
                        tt('tourn.toast.sharedTitle'),
                        tt('tourn.toast.sharedDesc'),
                        'success'
                      );
                    },
                  },
                  {
                    id: 'comp-block-courts',
                    label: tt('tourn.detail.blockCourts'),
                    icon: Calendar,
                    onClick: handleBlockCourtsInAgenda,
                  },
                  {
                    id: 'comp-settings',
                    label: tt('tourn.detail.editSettings'),
                    icon: Settings,
                    dividerBefore: true,
                    onClick: openSettingsEditor,
                  },
                ]}
              />
            );
          })()}

          {/* Pestañas píldora globales fuera de la primera sección, sin contenedor envolvente, desplazables con activa visible */}
          <nav aria-label={tt('tourn.detail.navAria')}>
            <AdminHorizontalScroll
              fadeSurface="page"
              bleedOnMobile
              activeKey={`${detailSubTab}:${Boolean(selectedBracketMatchForDetail)}:${selectedTournament.id}`}
              trackClassName="flex items-center gap-2"
            >
              {[
                { id: 'resumen' as const, label: tt('tourn.detail.tabSummary'), icon: Award },
                { id: 'inscripciones' as const, label: tt('tourn.detail.tabEntries', { count: realTotalPairs }), icon: Users },
                { id: 'cuadros' as const, label: tt('tourn.detail.tabDraws'), icon: GitBranch },
                { id: 'partidos' as const, label: tt('tourn.detail.tabMatches', { count: tournamentBrackets.length }), icon: Clock },
                { id: 'bases' as const, label: tt('tourn.detail.tabRules'), icon: FileText },
                { id: 'ajustes' as const, label: tt('tourn.detail.tabSettings'), icon: Settings },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = detailSubTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setDetailSubTab(tab.id)}
                    className={`${ADMIN_CHIP_BASE} ${
                      isActive
                        ? 'bg-[#B7F229] text-[#0B1A2D] border-[#B7F229] shadow-2xs'
                        : ADMIN_CHIP_INACTIVE
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </AdminHorizontalScroll>
          </nav>

          {/* 1. RESUMEN */}
          {detailSubTab === 'resumen' && (() => {
            const resumenUnit = getParticipantUnitInfo(selectedTournament.format, tournamentPairs, undefined, adminLanguage);
            const resumenPlayersCount = tournamentPairs.filter((p) => p.participantType === 'player').length;
            const resumenPairsCount = tournamentPairs.filter((p) => !p.participantType || p.participantType === 'pair').length;
            const feeScopeText = getTournamentFeeScopeText(selectedTournament.entryFeeScope, adminLanguage);
            const totalMaxTeams = selectedTournament.categories.reduce(
              (acc, c) => acc + c.maxTeams,
              0
            );
            const mixedMaxPlayers =
              resumenUnit.mode === 'mixed'
                ? selectedTournament.categories
                    .filter((c) => !/mixt/i.test(c.name))
                    .reduce((acc, c) => acc + c.maxTeams, 0)
                : 0;
            const mixedMaxPairs =
              resumenUnit.mode === 'mixed'
                ? selectedTournament.categories
                    .filter((c) => /mixt/i.test(c.name))
                    .reduce((acc, c) => acc + c.maxTeams, 0)
                : 0;
            const matchedVenue = realVenues.find(
              (v) => v.id === (selectedTournament as { venueId?: string }).venueId
            );
            const resolvedVenueFullName =
              localizeVenueName(matchedVenue?.name || selectedTournament.venueName || currentTenant.name, adminLanguage);
            const isFemaleCompResumen =
              selectedTournament.categories.length > 0 &&
              selectedTournament.categories.every((c) => getCategoryGenderRestriction(c.name) === 'female');
            const resumenRegisteredTitle =
              resumenUnit.mode === 'teams'
                ? tt('tourn.sum.teamsReg')
                : resumenUnit.mode === 'players'
                  ? isFemaleCompResumen
                    ? tt('tourn.sum.playersRegF')
                    : tt('tourn.sum.playersRegM')
                  : resumenUnit.mode === 'mixed'
                    ? tt('tourn.sum.participation')
                    : tt('tourn.sum.pairsReg');
            const resumenRegisteredValue =
              resumenUnit.mode === 'mixed'
                ? tt('tourn.sum.mixedVal', { players: resumenPlayersCount, pairs: resumenPairsCount })
                : `${realTotalPairs}`;
            const resumenRegisteredHint =
              resumenUnit.mode === 'mixed'
                ? tt('tourn.sum.mixedCap', { players: mixedMaxPlayers, pairs: mixedMaxPairs })
                : tt('tourn.sum.maxCap', { max: totalMaxTeams, unit: resumenUnit.plural });
            const prizesPresent = hasTournamentPrizes(selectedTournament.prizes);
            const welcomePackPresent = hasTournamentWelcomePack(selectedTournament.welcomePack);
            const formatLabel = getFormatLabel(selectedTournament.format || 'elimination', adminLanguage);
            const paymentChannelSummary =
              selectedTournament.paymentMethod === 'online'
                ? tt('tourn.sum.payOnline')
                : selectedTournament.paymentMethod === 'club'
                  ? tt('tourn.sum.payClub')
                  : tt('tourn.sum.payBoth');

            return (
              <div className="space-y-6 animate-in fade-in duration-150 motion-reduce:animate-none">
                <AdminKPIStrip
                  density="compact"
                  items={[
                    {
                      label: tt('tourn.sum.entry'),
                      value:
                        selectedTournament.entryFee > 0
                          ? fmtCurrency(selectedTournament.entryFee)
                          : tt('tourn.free'),
                      hint: selectedTournament.entryFee > 0 ? feeScopeText : tt('tourn.freeAccess'),
                      tone: 'neutral',
                    },
                    {
                      label: resumenRegisteredTitle,
                      value: resumenRegisteredValue,
                      hint: resumenRegisteredHint,
                      tone: 'delta',
                    },
                    {
                      label: tt('tourn.sum.categories'),
                      value: `${selectedTournament.categories.length}`,
                      hint: tt(
                        selectedTournament.categories.length === 1
                          ? 'tourn.catActiveOne'
                          : 'tourn.catActiveMany'
                      ),
                      tone: 'neutral',
                    },
                    {
                      label: tt('tourn.sum.format'),
                      value: formatLabel,
                      hint: selectedTournament.officialBall || tt('tourn.sum.officialBall'),
                      tone: 'accent',
                    },
                  ]}
                />

                {/* Ficha de la competición: datos clave escaneables en tarjetas del sistema global */}
                <div className="space-y-2.5">
                  <h3 className="font-bold text-sm text-[#0B1A2D] dark:text-white">
                    {tt('tourn.sum.cardTitle')}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] px-4 py-3.5 shadow-2xs flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-[#B7F229] flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                          {tt('tourn.sum.venue')}
                        </div>
                        <div className="font-bold text-[13.5px] sm:text-sm text-[#0B1A2D] dark:text-white mt-0.5 break-words">
                          {resolvedVenueFullName}
                        </div>
                        {matchedVenue?.address && (
                          <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400 mt-0.5 truncate">
                            {matchedVenue.address}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] px-4 py-3.5 shadow-2xs flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-[#B7F229] flex items-center justify-center shrink-0">
                        <GitBranch className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                          {tt('tourn.sum.compFormat')}
                        </div>
                        <div className="font-bold text-[13.5px] sm:text-sm text-[#0B1A2D] dark:text-white mt-0.5 break-words">
                          {formatLabel}
                        </div>
                        {selectedTournament.officialBall && (
                          <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400 mt-0.5 truncate">
                            {tt('tourn.sum.officialBallColon', { ball: selectedTournament.officialBall })}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] px-4 py-3.5 shadow-2xs flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-[#B7F229] flex items-center justify-center shrink-0">
                        <CreditCard className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                          {tt('tourn.sum.entryPrice')}
                        </div>
                        <div className="font-bold text-[13.5px] sm:text-sm text-[#0B1A2D] dark:text-white mt-0.5 tabular-nums break-words">
                          {selectedTournament.entryFee > 0
                            ? `${fmtCurrency(selectedTournament.entryFee)} ${feeScopeText}`
                            : tt('tourn.freeEntry')}
                        </div>
                        <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400 mt-0.5 truncate">
                          {paymentChannelSummary}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] px-4 py-3.5 shadow-2xs flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-[#B7F229] flex items-center justify-center shrink-0">
                        <Medal className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                          {tt('tourn.sum.linkedRanking')}
                        </div>
                        <div className="font-bold text-[13.5px] sm:text-sm text-[#0B1A2D] dark:text-white mt-0.5 break-words">
                          {selectedTournament.rankingCategory || tt('tourn.sum.clubCircuit')}
                        </div>
                        <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400 mt-0.5 truncate">
                          {getStatusLabel(selectedTournament.status, adminLanguage)}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] px-4 py-3.5 shadow-2xs flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-[#B7F229] flex items-center justify-center shrink-0">
                        <Trophy className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                          {tt('tourn.sum.prizes')}
                        </div>
                        <div
                          className={`text-[13.5px] sm:text-sm mt-0.5 break-words ${
                            prizesPresent
                              ? 'font-bold text-[#0B1A2D] dark:text-white'
                              : 'font-semibold text-[#64748B] dark:text-slate-300'
                          }`}
                        >
                          {prizesPresent
                            ? localizeTournamentDemoField(selectedTournament, 'prizes', adminLanguage).trim()
                            : tt('tourn.sum.noPrizes')}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] px-4 py-3.5 shadow-2xs flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-[#B7F229] flex items-center justify-center shrink-0">
                        <Gift className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                          {tt('tourn.sum.welcomePack')}
                        </div>
                        <div
                          className={`text-[13.5px] sm:text-sm mt-0.5 break-words ${
                            welcomePackPresent
                              ? 'font-bold text-[#0B1A2D] dark:text-white'
                              : 'font-semibold text-[#64748B] dark:text-slate-300'
                          }`}
                        >
                          {welcomePackPresent
                            ? localizeTournamentDemoField(selectedTournament, 'welcome', adminLanguage).trim()
                            : tt('tourn.sum.noWelcomePack')}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Categorías y Cuadro de honor: tarjetas individuales sin contenedor envolvente */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-2.5">
                    <h3 className="font-bold text-sm text-[#0B1A2D] dark:text-white">
                      {tt('tourn.sum.categories')}
                    </h3>
                    <div className="space-y-2.5">
                      {selectedTournament.categories.map((c) => {
                        const countInCat = tournamentPairs.filter((p) => p.category === c.name).length;
                        const catDisplay = formatTournamentCategoryDisplay(c, adminLanguage);
                        const catUnit = getParticipantUnitInfo(
                          selectedTournament.format,
                          tournamentPairs,
                          c.name,
                          adminLanguage
                        );
                        const occupancyPct =
                          c.maxTeams > 0 ? Math.min(100, Math.round((countInCat / c.maxTeams) * 100)) : 0;
                        const freeSlots = Math.max(0, c.maxTeams - countInCat);

                        return (
                          <div
                            key={c.name}
                            className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] px-4 py-3.5 shadow-2xs space-y-2.5"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div className="min-w-0 flex-1">
                                <div className="font-bold text-[13.5px] sm:text-sm text-[#0B1A2D] dark:text-white break-words">
                                  {catDisplay.fullLabel}
                                </div>
                                <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums">
                                  {countInCat}{' '}
                                  {countInCat === 1
                                    ? catUnit.registeredSingular
                                    : catUnit.registeredPlural}{' '}
                                  ·{' '}
                                  {freeSlots === 0
                                    ? tt('tourn.sum.full')
                                    : tt(
                                        freeSlots === 1
                                          ? 'tourn.sum.freeSlotOne'
                                          : 'tourn.sum.freeSlotMany',
                                        { count: freeSlots }
                                      )}
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <span className="text-sm font-extrabold tabular-nums text-[#0B1A2D] dark:text-[#B7F229]">
                                  {countInCat} / {c.maxTeams}
                                </span>
                                <span className="block text-[10.5px] font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                                  {catUnit.plural}
                                </span>
                              </div>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB]/80 dark:border-[#1A314D] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#B7F229] transition-all duration-300 motion-reduce:transition-none"
                                style={{ width: `${occupancyPct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="font-bold text-sm text-[#0B1A2D] dark:text-white flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                      <span>{tt('tourn.sum.honorTitle')}</span>
                    </h3>

                    {isRegistrationOpen ? (
                      <div className={`${ADMIN_CARD_CLASS} p-4 space-y-1.5 text-xs shadow-2xs`}>
                        <div className="font-bold text-[#0B1A2D] dark:text-white">
                          {tt('tourn.sum.noChampsTitle')}
                        </div>
                        <p className="text-[#64748B] dark:text-slate-400 leading-relaxed">
                          {tt('tourn.sum.noChampsDesc')}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {selectedTournament.categories.map((cat) => {
                          const catDisplay = formatTournamentCategoryDisplay(cat, adminLanguage);
                          const catMatches = tournamentBrackets.filter(
                            (b) => (b.category || cat.name) === cat.name
                          );
                          const mainFinalMatch = catMatches.find(
                            (b) => b.round === 'Final' && (!b.bracketGroup || b.bracketGroup === 'main')
                          );
                          const consolationFinalMatch = catMatches.find(
                            (b) => b.round === 'Final' && b.bracketGroup === 'consolation'
                          );
                          const mainFinalWinner =
                            mainFinalMatch &&
                            normalizeMatchStatus(mainFinalMatch) === 'completed' &&
                            mainFinalMatch.winner
                              ? mainFinalMatch.winner === 1
                                ? mainFinalMatch.team1
                                : mainFinalMatch.team2
                              : null;
                          const consolationWinner =
                            consolationFinalMatch &&
                            normalizeMatchStatus(consolationFinalMatch) === 'completed' &&
                            consolationFinalMatch.winner
                              ? consolationFinalMatch.winner === 1
                                ? consolationFinalMatch.team1
                                : consolationFinalMatch.team2
                              : null;

                          const standingsForCat =
                            !mainFinalWinner &&
                            !mainFinalMatch &&
                            catMatches.some((m) => normalizeMatchStatus(m) === 'completed')
                              ? computeStandingsForMatches(
                                  selectedTournament.format,
                                  tournamentPairs,
                                  cat.name,
                                  catMatches,
                                  false
                                )
                              : [];
                          const standingsTop = standingsForCat[0];
                          const isStandingsChampion =
                            selectedTournament.status === 'completed' && Boolean(standingsTop);
                          const displayHeadline = mainFinalWinner
                            ? mainFinalWinner
                            : isStandingsChampion && standingsTop
                              ? `${standingsTop.name} (${standingsTop.points} pts)`
                              : standingsTop
                                ? tt('tourn.sum.leader', { name: standingsTop.name, pts: standingsTop.points })
                                : tt('tourn.sum.tbdPlaying');
                          const hasChampion = Boolean(mainFinalWinner || isStandingsChampion);
                          const isFemaleCatHonor = getCategoryGenderRestriction(cat.name) === 'female';

                          return (
                            <div
                              key={cat.name}
                              className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] px-4 py-3.5 shadow-2xs flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <div className="text-[11px] font-bold text-[#64748B] dark:text-slate-400">
                                  {catDisplay.fullLabel}
                                </div>
                                <div className="font-extrabold text-[13.5px] sm:text-sm text-[#0B1A2D] dark:text-white break-words mt-0.5">
                                  {displayHeadline}
                                </div>
                                {consolationWinner && (
                                  <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-300 mt-0.5 break-words">
                                    {tt('tourn.sum.consolationWinner', { name: consolationWinner })}
                                  </div>
                                )}
                              </div>
                              <span
                                className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                                  hasChampion
                                    ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                                    : 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#0B1A2D] dark:text-white border border-[#8B5CF6]/30'
                                }`}
                              >
                                {hasChampion
                                  ? isFemaleCatHonor ||
                                    (mainFinalWinner ? areAllFemaleNames(splitPairPlayers(mainFinalWinner).players) : false)
                                    ? mainFinalWinner && splitPairPlayers(mainFinalWinner).players.length === 1
                                      ? tt('tourn.round.champF')
                                      : tt('tourn.round.champsF')
                                    : tt('tourn.round.champM')
                                  : tt('tourn.matchStatus.live')}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* 2. INSCRIPCIONES REALES (Tarjetas-fila uniformes del sistema global sin contenedor envolvente) */}
          {detailSubTab === 'inscripciones' && (() => {
            const activeInscrCategory =
              inscriptionCategoryFilter !== 'all' ? inscriptionCategoryFilter : undefined;
            const inscrUnit = getParticipantUnitInfo(
              selectedTournament.format,
              tournamentPairs,
              activeInscrCategory,
              adminLanguage
            );
            const catTotal = activeInscrCategory
              ? tournamentPairs.filter((p) => p.category === activeInscrCategory).length
              : realTotalPairs;
            const filteredPlayersCount = filteredPairs.filter((p) => p.participantType === 'player').length;
            const filteredPairsCount = filteredPairs.filter((p) => !p.participantType || p.participantType === 'pair').length;
            const isFemaleInscrCat = activeInscrCategory
              ? getCategoryGenderRestriction(activeInscrCategory) === 'female'
              : selectedTournament.categories.length > 0 &&
                selectedTournament.categories.every((c) => getCategoryGenderRestriction(c.name) === 'female');
            const sectionTitle =
              inscrUnit.mode === 'teams'
                ? tt('tourn.inscr.titleTeams', { shown: filteredPairs.length, total: catTotal })
                : inscrUnit.mode === 'players'
                  ? tt(isFemaleInscrCat ? 'tourn.inscr.titlePlayersF' : 'tourn.inscr.titlePlayersM', {
                      shown: filteredPairs.length,
                      total: catTotal,
                    })
                  : inscrUnit.mode === 'mixed'
                    ? tt('tourn.inscr.titleMixed', { players: filteredPlayersCount, pairs: filteredPairsCount })
                    : tt('tourn.inscr.titlePairs', { shown: filteredPairs.length, total: catTotal });
            const addBtnLabel =
              inscrUnit.mode === 'teams'
                ? tt('tourn.inscr.addTeam')
                : inscrUnit.mode === 'players'
                  ? isFemaleInscrCat
                    ? tt('tourn.inscr.addPlayerF')
                    : tt('tourn.inscr.addPlayerM')
                  : inscrUnit.mode === 'mixed'
                    ? tt('tourn.inscr.addEntry')
                    : tt('tourn.inscr.addPair');

            return (
            <div className="space-y-4 animate-in fade-in duration-150 motion-reduce:animate-none">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-sm text-[#0B1A2D] dark:text-white tabular-nums">
                    {sectionTitle}
                  </h3>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    {tt('tourn.inscr.subtitle', { title: formatTournamentWithDe(selectedTournament.title, adminLanguage) })}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedTournamentForInscription(selectedTournament.id);
                    setPairCategory(activeInscrCategory || selectedTournament.categories[0]?.name || '');
                    setIsInscriptionModalOpen(true);
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs transition flex items-center gap-1.5 cursor-pointer shadow-xs self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>{addBtnLabel}</span>
                </button>
              </div>

              {/* Buscador y filtro por categoría real del torneo */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={inscriptionSearch}
                    onChange={(e) => setInscriptionSearch(e.target.value)}
                    placeholder={tt('tourn.inscr.searchPlaceholder')}
                    className={ADMIN_SEARCH_INPUT_CLASS}
                  />
                </div>
                <AdminHorizontalScroll
                  fadeSurface="page"
                  bleedOnMobile
                  activeKey={inscriptionCategoryFilter}
                  className="sm:min-w-0 sm:flex-1"
                  trackClassName="flex items-center gap-2"
                >
                  <button
                    type="button"
                    aria-pressed={inscriptionCategoryFilter === 'all'}
                    onClick={() => setInscriptionCategoryFilter('all')}
                    className={`${ADMIN_CHIP_BASE} tabular-nums ${
                      inscriptionCategoryFilter === 'all' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                    }`}
                  >
                    {(() => {
                      const allUnit = getParticipantUnitInfo(selectedTournament.format, tournamentPairs, undefined, adminLanguage);
                      if (allUnit.mode === 'mixed') {
                        const pCnt = tournamentPairs.filter((p) => p.participantType === 'player').length;
                        const prCnt = tournamentPairs.filter((p) => !p.participantType || p.participantType === 'pair').length;
                        return tt('tourn.inscr.allMixed', { players: pCnt, pairs: prCnt });
                      }
                      return tt('tourn.inscr.allCount', { count: realTotalPairs });
                    })()}
                  </button>
                  {selectedTournament.categories.map((cat) => {
                    const count = tournamentPairs.filter((p) => p.category === cat.name).length;
                    const catDisplay = formatTournamentCategoryDisplay(cat, adminLanguage);
                    return (
                      <button
                        key={cat.name}
                        type="button"
                        aria-pressed={inscriptionCategoryFilter === cat.name}
                        onClick={() => setInscriptionCategoryFilter(cat.name)}
                        className={`${ADMIN_CHIP_BASE} tabular-nums ${
                          inscriptionCategoryFilter === cat.name ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                        }`}
                      >
                        {catDisplay.fullLabel} ({count})
                      </button>
                    );
                  })}
                </AdminHorizontalScroll>
              </div>

              {filteredPairs.length === 0 ? (
                <div className={`${ADMIN_CARD_CLASS} p-10 text-center space-y-2 shadow-2xs`}>
                  <Users className="w-7 h-7 text-[#64748B] dark:text-slate-400 mx-auto" />
                  <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                    {tt('tourn.inscr.emptyTitle')}
                  </div>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    {tt('tourn.inscr.emptyDesc')}
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredPairs.map((p) => {
                    const matchedCat = selectedTournament.categories.find(
                      (c) => c.name === p.category
                    );
                    const categoryLabel = matchedCat
                      ? formatTournamentCategoryDisplay(matchedCat, adminLanguage).fullLabel
                      : formatTournamentCategoryDisplay({ name: p.category }, adminLanguage).fullLabel;
                    const channelLabel =
                      p.paymentMethod === 'online'
                        ? tt('tourn.inscr.chOnline')
                        : p.paymentMethod === 'wallet'
                          ? tt('tourn.inscr.chWallet')
                          : tt('tourn.inscr.chClub');
                    const isPaid = p.paymentStatus === 'paid';
                    const isTeamEntry = p.participantType === 'team';
                    const isPlayerEntry = p.participantType === 'player';

                    return (
                      <div
                        key={p.id}
                        className="w-full rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] px-3.5 py-3 sm:px-4 sm:py-3.5 shadow-2xs space-y-3 sm:space-y-0 sm:flex sm:items-center sm:justify-between sm:gap-4"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 shrink-0">
                            {isTeamEntry ? (
                              <PlayerAvatar
                                name={p.teamName || p.player1.name}
                                customers={customers}
                                className="!w-10 !h-10 !rounded-full !border-[#E5E7EB] dark:!border-[#1A314D]"
                              />
                            ) : isPlayerEntry ? (
                              <PlayerAvatar
                                name={p.player1.name}
                                avatar={p.player1.avatarUrl}
                                customers={customers}
                                className="!w-10 !h-10 !rounded-full !border-[#E5E7EB] dark:!border-[#1A314D]"
                              />
                            ) : (
                              <>
                                <PlayerAvatar
                                  name={p.player1.name}
                                  avatar={p.player1.avatarUrl}
                                  customers={customers}
                                  className="!w-10 !h-10 !rounded-full !border-[#E5E7EB] dark:!border-[#1A314D]"
                                />
                                <PlayerAvatar
                                  name={p.player2.name}
                                  avatar={p.player2.avatarUrl}
                                  customers={customers}
                                  className="!w-10 !h-10 !rounded-full !border-[#E5E7EB] dark:!border-[#1A314D]"
                                />
                              </>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 truncate">
                              {categoryLabel}
                            </div>
                            <div className="font-bold text-[14px] sm:text-[15px] leading-snug text-[#0B1A2D] dark:text-white mt-0.5 break-words">
                              {isTeamEntry
                                ? p.teamName || p.player1.name
                                : isPlayerEntry
                                  ? p.player1.name
                                  : `${p.player1.name} / ${p.player2.name}`}
                            </div>
                            <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400 mt-0.5 break-words">
                              {isTeamEntry
                                ? `${tt('tourn.inscr.capShort', { name: p.captainName || p.player1.name })}${
                                    p.rosterNames?.length ? ` · ${tt('tourn.inscr.rosterShort', { count: p.rosterNames.length, names: p.rosterNames.join(', ') })}` : ''
                                  } · ${channelLabel}`
                                : isPlayerEntry
                                  ? `${tt('tourn.inscr.levelPrefix', { level: fmtLevel(p.player1.level) })} · ${channelLabel} · ${
                                      p.status === 'confirmed' ? tt('tourn.inscr.confirmedM') : tt('tourn.inscr.pending')
                                    }`
                                  : `${channelLabel} · ${
                                      p.status === 'confirmed' ? tt('tourn.inscr.confirmedF') : tt('tourn.inscr.pendingConfirm')
                                    }`}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-2 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-[#E5E7EB] dark:border-[#1A314D] shrink-0">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${
                              isPaid
                                ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229]'
                                : 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/22 text-[#0B1A2D] dark:text-white border border-[#8B5CF6]/30'
                            }`}
                          >
                            {isPaid ? tt('tourn.inscr.paid') : tt('tourn.inscr.pending')}
                          </span>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleTogglePairPayment(p.id)}
                              className="min-h-[36px] sm:min-h-[38px] px-3 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/70 dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] text-[11.5px] font-bold text-[#0B1A2D] dark:text-white cursor-pointer whitespace-nowrap transition"
                            >
                              {isPaid ? tt('tourn.inscr.markPending') : tt('tourn.inscr.markPaid')}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemovePair(p.id)}
                              className="w-9 h-9 min-w-[36px] min-h-[36px] rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:border-[#0B1A2D]/30 dark:hover:border-white/30 cursor-pointer transition"
                              title={tt('tourn.inscr.removeAria')}
                              aria-label={tt('tourn.inscr.removeAria')}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            );
          })()}

          {/* 3. CUADROS (Claro/Oscuro, snap rondas, Final y Campeón en misma columna centrados, Formato Lista) */}
          {detailSubTab === 'cuadros' && (
            <div className="space-y-5 animate-in fade-in duration-150 motion-reduce:animate-none">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <AdminHorizontalScroll
                  fadeSurface="page"
                  bleedOnMobile
                  activeKey={activeCategoryName}
                  className="lg:min-w-0 lg:flex-1"
                  trackClassName="flex items-center gap-2"
                >
                  {selectedTournament.categories.map((cat) => (
                    <button
                      key={cat.name}
                      type="button"
                      aria-pressed={activeCategoryName === cat.name}
                      onClick={() => setSelectedDrawCategory(cat.name)}
                      className={`${ADMIN_CHIP_BASE} ${
                        activeCategoryName === cat.name ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </AdminHorizontalScroll>

                <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                  <div
                    role="group"
                    aria-label={tt('tourn.draw.viewAria')}
                    className="inline-flex items-center p-1 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs shrink-0"
                  >
                    <button
                      type="button"
                      aria-label={tt('tourn.draw.horizontalAria')}
                      title={tt('tourn.draw.horizontalAria')}
                      aria-pressed={bracketViewMode === 'horizontal'}
                      onClick={() => setBracketViewMode('horizontal')}
                      className={`w-10 h-10 min-w-[40px] min-h-[40px] rounded-full inline-flex items-center justify-center transition cursor-pointer ${
                        bracketViewMode === 'horizontal'
                          ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] shadow-2xs'
                          : 'text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
                      }`}
                    >
                      <GitBranch className="w-4 h-4 stroke-[2.2]" />
                    </button>
                    <button
                      type="button"
                      aria-label={tt('tourn.draw.listAria')}
                      title={tt('tourn.draw.listAria')}
                      aria-pressed={bracketViewMode === 'list'}
                      onClick={() => setBracketViewMode('list')}
                      className={`w-10 h-10 min-w-[40px] min-h-[40px] rounded-full inline-flex items-center justify-center transition cursor-pointer ${
                        bracketViewMode === 'list'
                          ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] shadow-2xs'
                          : 'text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
                      }`}
                    >
                      <List className="w-4 h-4 stroke-[2.2]" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleBlockCourtsInAgenda}
                    className="min-h-[40px] px-4 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs transition flex items-center gap-1.5 shadow-xs cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>{tt('tourn.draw.blockAgenda')}</span>
                  </button>
                </div>
              </div>

              {filteredCategoryBrackets.length === 0 ? (
                <div className={`${ADMIN_CARD_CLASS} p-8 sm:p-10 text-center space-y-4`}>
                  <div className="w-14 h-14 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center mx-auto">
                    <GitBranch className="w-7 h-7 text-[#0B1A2D] dark:text-[#B7F229]" />
                  </div>
                  <div className="space-y-1.5 max-w-md mx-auto">
                    <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                      {isRegistrationOpen
                        ? tt('tourn.draw.emptyOpenTitle', {
                            format: getFormatLabel(activeTournamentFormat, adminLanguage),
                            cat: activeCategoryName,
                          })
                        : tt('tourn.draw.emptyTitle', { cat: activeCategoryName })}
                    </h3>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
                      {isRegistrationOpen
                        ? tt('tourn.draw.emptyOpenDesc')
                        : tt('tourn.draw.emptyDesc')}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleGenerateProvisionalDraw}
                      className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs cursor-pointer transition"
                    >
                      {tt('tourn.draw.generateBtn')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDetailSubTab('inscripciones')}
                      className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white font-bold text-xs cursor-pointer transition"
                    >
                      {tt('tourn.draw.viewEntriesBtn', {
                        count: tournamentPairs.filter((p) => p.category === activeCategoryName).length,
                      })}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Bloque de Clasificación & Fase Regular para formatos con tabla */}
                  {(activeTournamentFormat === 'league' ||
                    activeTournamentFormat === 'pozo' ||
                    activeTournamentFormat === 'league_and_elimination' ||
                    activeTournamentFormat === 'americano' ||
                    activeTournamentFormat === 'mexicano' ||
                    activeTournamentFormat === 'club_ranking' ||
                    activeTournamentFormat === 'teams') && (() => {
                    const catUnit = getParticipantUnitInfo(
                      activeTournamentFormat,
                      tournamentPairs,
                      activeCategoryName,
                      adminLanguage
                    );
                    const standingsTitle =
                      activeTournamentFormat === 'pozo'
                        ? tt('tourn.draw.stTitlePozo', { cat: activeCategoryName })
                        : activeTournamentFormat === 'league_and_elimination'
                          ? tt('tourn.draw.stTitleGroups', { cat: activeCategoryName })
                          : activeTournamentFormat === 'americano'
                            ? tt('tourn.draw.stTitleAmericano', { cat: activeCategoryName })
                            : activeTournamentFormat === 'mexicano'
                              ? tt('tourn.draw.stTitleMexicano', { cat: activeCategoryName })
                              : activeTournamentFormat === 'club_ranking'
                                ? tt('tourn.draw.stTitleClubRank', { cat: activeCategoryName })
                                : activeTournamentFormat === 'teams'
                                  ? tt('tourn.draw.stTitleTeams', { cat: activeCategoryName })
                                  : tt('tourn.draw.stTitleLeague', { cat: activeCategoryName });
                    const standingsSubtitle =
                      activeTournamentFormat === 'pozo'
                        ? tt('tourn.draw.stSubPozo')
                        : activeTournamentFormat === 'league_and_elimination'
                          ? groupStandingsSections.length > 0
                            ? tt('tourn.draw.stSubGroupsMulti')
                            : tt('tourn.draw.stSubGroupsSingle')
                          : activeTournamentFormat === 'americano'
                            ? tt('tourn.draw.stSubAmericano')
                            : activeTournamentFormat === 'mexicano'
                              ? tt('tourn.draw.stSubMexicano')
                              : activeTournamentFormat === 'teams'
                                ? tt('tourn.draw.stSubTeams')
                                : tt('tourn.draw.stSubLeague');
                    const colDifLabel = tt('tourn.draw.colDif');
                    const colPJLabel = tt('tourn.draw.colPJ');
                    const colPGLabel = tt('tourn.draw.colPG');
                    const colPtsLabel = tt('tourn.draw.colPts');

                    const renderStandingsRows = (rowsToRender: StandingRow[], tableLabel?: string) => (
                      <div className="space-y-2">
                        {tableLabel && (
                          <div className="text-xs font-extrabold uppercase tracking-wider text-[#0B1A2D] dark:text-[#B7F229] pt-1">
                            {tableLabel}
                          </div>
                        )}
                        <div className="md:hidden space-y-2">
                          {rowsToRender.map((row, idx) => (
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
                                    {row.name}
                                  </div>
                                  <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums mt-0.5">
                                    {fmtInt(row.pj)} {colPJLabel} · {fmtInt(row.pg)} {colPGLabel} · {colDifLabel}{' '}
                                    {row.diffGames > 0 ? `+${fmtInt(row.diffGames)}` : fmtInt(row.diffGames)}
                                  </div>
                                </div>
                              </div>
                              <div className="text-right shrink-0 font-extrabold tabular-nums text-sm text-[#0B1A2D] dark:text-[#B7F229]">
                                {tt('tourn.rank.pts', { pts: fmtInt(row.points) })}
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="hidden md:block overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="border-b border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                                <th className="py-2.5 pr-3">{tt('tourn.draw.colPos')}</th>
                                <th className="py-2.5 px-3">{catUnit.tableHeader}</th>
                                <th className="py-2.5 px-2 text-center">{colPJLabel}</th>
                                <th className="py-2.5 px-2 text-center">{colPGLabel}</th>
                                <th className="py-2.5 px-2 text-center">{colDifLabel}</th>
                                <th className="py-2.5 pl-3 text-right">{colPtsLabel}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
                              {rowsToRender.map((row, idx) => (
                                <tr key={row.name} className="hover:bg-[#F5F7F8] dark:hover:bg-white/[0.02]">
                                  <td className="py-3 pr-3 font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                                    #{idx + 1}
                                  </td>
                                  <td className="py-3 px-3 font-bold text-[#0B1A2D] dark:text-white break-words">
                                    {row.name}
                                  </td>
                                  <td className="py-3 px-2 text-center tabular-nums text-[#64748B] dark:text-slate-300">
                                    {fmtInt(row.pj)}
                                  </td>
                                  <td className="py-3 px-2 text-center tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                                    {fmtInt(row.pg)}
                                  </td>
                                  <td className="py-3 px-2 text-center tabular-nums text-[#64748B] dark:text-slate-300">
                                    {row.diffGames > 0 ? `+${fmtInt(row.diffGames)}` : fmtInt(row.diffGames)}
                                  </td>
                                  <td className="py-3 pl-3 text-right tabular-nums font-extrabold text-[#0B1A2D] dark:text-[#B7F229]">
                                    {fmtInt(row.points)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );

                    return (
                    <div className="space-y-4">
                      {(groupStandingsSections.length > 0 || categoryStandings.length > 0) && (
                        <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 shadow-2xs space-y-3`}>
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E5E7EB] dark:border-[#1A314D] pb-3 text-xs">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-xl bg-[#B7F229]/25 dark:bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229] flex items-center justify-center shrink-0">
                                <Award className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="font-bold text-[#0B1A2D] dark:text-white block">
                                  {standingsTitle}
                                </span>
                                <span className="text-[11px] text-[#64748B] dark:text-slate-400">
                                  {standingsSubtitle}
                                </span>
                              </div>
                            </div>
                            <span className="px-2.5 py-1 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] font-bold text-[11px] text-[#0B1A2D] dark:text-[#B7F229] self-start sm:self-auto">
                              {getFormatLabel(activeTournamentFormat, adminLanguage)}
                            </span>
                          </div>

                          {groupStandingsSections.length > 0 ? (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                              {groupStandingsSections.map((sec) => (
                                <div key={sec.groupName}>
                                  {renderStandingsRows(sec.rows, sec.groupName)}
                                </div>
                              ))}
                            </div>
                          ) : (
                            renderStandingsRows(categoryStandings)
                          )}
                        </div>
                      )}

                      {groupedNonEliminationRounds.length > 0 && (
                        <div
                          ref={nonElimScrollRef}
                          className={
                            bracketViewMode === 'horizontal'
                              ? 'w-full overflow-x-auto hide-scrollbar snap-x snap-mandatory scroll-smooth pb-2'
                              : ''
                          }
                        >
                          <div
                            className={
                              bracketViewMode === 'horizontal'
                                ? 'flex flex-row flex-nowrap items-start gap-4 sm:gap-5 w-full sm:w-max sm:min-w-full'
                                : 'grid grid-cols-1 md:grid-cols-2 gap-4'
                            }
                          >
                            {groupedNonEliminationRounds.map(({ roundName, matches }) => (
                              <div
                                key={roundName}
                                className={`${bracketViewMode === 'horizontal' ? 'w-full sm:w-[310px] shrink-0 snap-start snap-always self-start' : ''} space-y-2.5`}
                              >
                              <div className="pb-2 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between text-xs px-1">
                                <span className="font-extrabold uppercase tracking-wider text-[#0B1A2D] dark:text-[#B7F229]">
                                  {formatRoundInstanceLabel(roundName, undefined, adminLanguage)}
                                </span>
                                <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                                  {tt('tourn.round.tiesCount', { count: matches.length })}
                                </span>
                              </div>

                              <div className="space-y-2.5">
                                {matches.map((m) => {
                                  const st = normalizeMatchStatus(m);
                                  const matchDateLabel = formatMatchDateTimeEs(
                                    m.scheduledTime,
                                    selectedTournament.dates,
                                    false,
                                    m.scheduledAt,
                                    adminLanguage
                                  );
                                  const hasScore =
                                    typeof m.set1Team1 === 'number' || typeof m.set1Team2 === 'number';
                                  return (
                                    <div
                                      key={m.id}
                                      onClick={() => setSelectedBracketMatchForDetail(m)}
                                      className={`p-3.5 rounded-[20px] bg-white dark:bg-[#0E2239] border transition cursor-pointer space-y-2.5 text-xs shadow-2xs ${
                                        st === 'live'
                                          ? 'border-[#8B5CF6] ring-2 ring-[#8B5CF6]/20'
                                          : 'border-[#E5E7EB] dark:border-[#1A314D] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60'
                                      }`}
                                    >
                                      <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums border-b border-[#E5E7EB] dark:border-[#1A314D] pb-2">
                                        <span className="text-[#64748B] dark:text-slate-400 font-medium truncate">
                                          {matchDateLabel} · {m.courtName ? localizeCourtName(m.courtName, adminLanguage) : tt('tourn.draw.courtFallback')}
                                        </span>
                                        <span
                                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                            st === 'live'
                                              ? 'bg-[#8B5CF6] text-white'
                                              : st === 'completed'
                                                ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                                                : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                                          }`}
                                        >
                                          {st === 'live'
                                            ? tt('tourn.matchStatus.live')
                                            : st === 'completed'
                                              ? tt('tourn.matchStatus.completed')
                                              : tt('tourn.matchStatus.scheduled')}
                                        </span>
                                      </div>

                                      <div className="space-y-1.5">
                                        <div
                                          className={`flex items-center justify-between gap-2 p-1.5 rounded-xl ${
                                            m.winner === 1
                                              ? 'bg-[#B7F229]/22 dark:bg-[#B7F229]/15 font-bold text-[#0B1A2D] dark:text-[#B7F229]'
                                              : 'text-[#0B1A2D] dark:text-white'
                                          }`}
                                        >
                                          <div className="flex items-center gap-2 min-w-0">
                                            <PairAvatarStack
                                              teamName={m.team1}
                                              customers={customers}
                                              size="xs"
                                            />
                                            <span className="break-words leading-snug font-semibold">
                                              {m.team1}
                                            </span>
                                          </div>
                                          {hasScore && (
                                            <div className="flex items-center gap-1.5 tabular-nums font-extrabold shrink-0">
                                              <span className="w-3.5 text-center">{m.set1Team1 ?? '-'}</span>
                                              <span className="w-3.5 text-center">{m.set2Team1 ?? '-'}</span>
                                              {m.set3Team1 ? <span className="w-3.5 text-center">{m.set3Team1}</span> : null}
                                            </div>
                                          )}
                                        </div>
                                        <div
                                          className={`flex items-center justify-between gap-2 p-1.5 rounded-xl ${
                                            m.winner === 2
                                              ? 'bg-[#B7F229]/22 dark:bg-[#B7F229]/15 font-bold text-[#0B1A2D] dark:text-[#B7F229]'
                                              : 'text-[#64748B] dark:text-slate-300'
                                          }`}
                                        >
                                          <div className="flex items-center gap-2 min-w-0">
                                            <PairAvatarStack
                                              teamName={m.team2}
                                              customers={customers}
                                              size="xs"
                                            />
                                            <span className="break-words leading-snug font-medium">
                                              {m.team2}
                                            </span>
                                          </div>
                                          {hasScore && (
                                            <div className="flex items-center gap-1.5 tabular-nums font-bold shrink-0">
                                              <span className="w-3.5 text-center">{m.set1Team2 ?? '-'}</span>
                                              <span className="w-3.5 text-center">{m.set2Team2 ?? '-'}</span>
                                              {m.set3Team2 ? <span className="w-3.5 text-center">{m.set3Team2}</span> : null}
                                            </div>
                                          )}
                                        </div>
                                      </div>

                                      <div className="pt-1.5 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between text-[11px]">
                                        <span className="text-[#64748B] dark:text-slate-400 font-semibold flex items-center gap-1">
                                          <span>{tt('tourn.draw.viewDetailActa')}</span>
                                          <ChevronRight className="w-3.5 h-3.5" />
                                        </span>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleOpenScoreEditor(m);
                                          }}
                                          className="text-[#0B1A2D] dark:text-[#B7F229] font-bold flex items-center gap-1 cursor-pointer hover:underline"
                                        >
                                          <Edit3 className="w-3 h-3" />
                                          <span>{tt('tourn.draw.scoreBtn')}</span>
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                          </div>
                        </div>
                      )}
                    </div>
                    );
                  })()}

                  {/* Selector Principal / Consolación cuando aplica cuadro de consolación */}
                  {(activeTournamentFormat === 'consolation' || hasConsolationBracket) && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        aria-pressed={effectiveBracketGroup === 'main'}
                        onClick={() => setConsolationTab('main')}
                        className={`${ADMIN_CHIP_BASE} ${
                          effectiveBracketGroup === 'main' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                        }`}
                      >
                        <Trophy className="w-3.5 h-3.5" />
                        <span>{tt('tourn.round.mainBracket')}</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={effectiveBracketGroup === 'consolation'}
                        onClick={() => setConsolationTab('consolation')}
                        className={`${ADMIN_CHIP_BASE} ${
                          effectiveBracketGroup === 'consolation' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                        }`}
                      >
                        <Medal className="w-3.5 h-3.5" />
                        <span>{tt('tourn.round.consolationBracket')}</span>
                      </button>
                    </div>
                  )}

                  {/* Bloque Eliminatorio (para Eliminación directa, Consolación, Grupos + Eliminatoria, o cuando existan rondas de cuadro final) */}
                  {(activeTournamentFormat === 'elimination' ||
                    activeTournamentFormat === 'consolation' ||
                    activeTournamentFormat === 'league_and_elimination' ||
                    cuartosMatches.length > 0 ||
                    semiMatches.length > 0 ||
                    finalMatches.length > 0) &&
                    (bracketViewMode === 'horizontal' ? (
                      /* MODO 1: CUADRO HORIZONTAL (Columnas horizontales alineadas arriba, semifinales compactas y Final centrada entre semifinales) */
                      <div className="space-y-3.5">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <Trophy className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                            <span className="font-bold text-sm text-[#0B1A2D] dark:text-white truncate">
                              {effectiveBracketGroup === 'consolation'
                                ? tt('tourn.round.consolationTitle', { cat: activeCategoryName })
                                : tt('tourn.round.knockoutTitle', { cat: activeCategoryName })}
                            </span>
                          </div>

                          <AdminHorizontalScroll
                            fadeSurface="page"
                            activeKey={activeRoundIndex}
                            className="w-full lg:w-auto lg:min-w-0"
                            trackClassName="flex items-center gap-2"
                          >
                            {[
                              ...(cuartosMatches.length > 0 ? [tt('tourn.round.quarters')] : []),
                              ...(semiMatches.length > 0 ? [tt('tourn.round.semis')] : []),
                              /femenin|fem\b|chicas|damas|veteranas/i.test(activeCategoryName)
                                ? tt('tourn.round.finalAndChampF')
                                : tt('tourn.round.finalAndChampM'),
                            ].map((label, idx) => (
                              <button
                                key={label}
                                type="button"
                                aria-pressed={activeRoundIndex === idx}
                                onClick={() => scrollBracketToRound(idx)}
                                className={`${ADMIN_CHIP_BASE} ${
                                  activeRoundIndex === idx ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                                }`}
                              >
                                {label}
                              </button>
                            ))}
                          </AdminHorizontalScroll>
                        </div>

                        {/* Contenedor horizontal con snap por ronda y columnas alineadas arriba */}
                        <div
                          ref={bracketScrollRef}
                          onScroll={handleBracketScroll}
                          className="w-full overflow-x-auto hide-scrollbar snap-x snap-mandatory scroll-smooth pb-2"
                        >
                          <div className="flex flex-row flex-nowrap items-start gap-4 sm:gap-5 w-full sm:w-max sm:min-w-full py-1">
                            {/* 1. CUARTOS DE FINAL */}
                            {cuartosMatches.length > 0 && (
                              <>
                                <div
                                  data-round-col
                                  className="w-full sm:w-[310px] shrink-0 snap-start snap-always flex flex-col self-start"
                                >
                                  <div className="min-h-[28px] pb-2 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between text-xs px-1">
                                    <span className="font-extrabold uppercase tracking-wider text-[#0B1A2D] dark:text-[#B7F229]">
                                      {tt('tourn.round.quarters')}
                                    </span>
                                    <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                                      {tt('tourn.round.matchesCount', { count: cuartosMatches.length })}
                                    </span>
                                  </div>

                                  <div ref={cuartosBodyRef} className="mt-3 space-y-3 flex flex-col">
                                    {cuartosMatches.map((m) => {
                                      const st = normalizeMatchStatus(m);
                                      const matchDateLabel = formatMatchDateTimeEs(
                                        m.scheduledTime,
                                        selectedTournament.dates,
                                        false,
                                        m.scheduledAt,
                                        adminLanguage
                                      );
                                      const hasScore =
                                        typeof m.set1Team1 === 'number' || typeof m.set1Team2 === 'number';
                                      return (
                                        <div
                                          key={m.id}
                                          data-cuartos-card
                                          onClick={() => setSelectedBracketMatchForDetail(m)}
                                          className={`p-3.5 rounded-[20px] bg-white dark:bg-[#0E2239] border transition-all cursor-pointer group shadow-2xs space-y-2.5 ${
                                            st === 'live'
                                              ? 'border-[#8B5CF6] ring-2 ring-[#8B5CF6]/20'
                                              : 'border-[#E5E7EB] dark:border-[#1A314D] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60'
                                          }`}
                                        >
                                          <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10.5px] tabular-nums border-b border-[#E5E7EB] dark:border-[#1A314D] pb-2">
                                            <span className="text-[#64748B] dark:text-slate-400 flex items-center gap-1 font-medium whitespace-nowrap">
                                              <Clock className="w-3 h-3 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                                              <span>{matchDateLabel}</span>
                                            </span>
                                            <span
                                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                                st === 'live'
                                                  ? 'bg-[#8B5CF6] text-white'
                                                  : st === 'completed'
                                                    ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                                                    : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                                              }`}
                                            >
                                              {st === 'live'
                                                ? tt('tourn.matchStatus.live')
                                                : st === 'completed'
                                                  ? tt('tourn.matchStatus.completed')
                                                  : tt('tourn.matchStatus.scheduled')}
                                            </span>
                                          </div>

                                          <div className="space-y-1.5 text-xs">
                                            <div
                                              className={`flex items-center justify-between gap-2 p-1.5 rounded-xl transition ${
                                                m.winner === 1
                                                  ? 'bg-[#B7F229]/22 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] font-bold'
                                                  : 'text-[#0B1A2D] dark:text-slate-100 font-semibold'
                                              }`}
                                            >
                                              <div className="flex items-center gap-2 min-w-0">
                                                <PairAvatarStack
                                                  teamName={m.team1}
                                                  customers={customers}
                                                  size="xs"
                                                />
                                                <div className="min-w-0 flex items-center gap-1.5">
                                                  {m.seed1 && (
                                                    <span className="text-[9px] tabular-nums px-1 py-0.5 rounded bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D] shrink-0">
                                                      {m.seed1}
                                                    </span>
                                                  )}
                                                  <span className="break-words leading-snug">{m.team1}</span>
                                                </div>
                                              </div>
                                              {hasScore && (
                                                <div className="flex items-center gap-1.5 tabular-nums font-extrabold ml-1 shrink-0">
                                                  <span className="w-3.5 text-center">{m.set1Team1 ?? '-'}</span>
                                                  <span className="w-3.5 text-center">{m.set2Team1 ?? '-'}</span>
                                                  {m.set3Team1 ? <span className="w-3.5 text-center">{m.set3Team1}</span> : null}
                                                </div>
                                              )}
                                            </div>

                                            <div
                                              className={`flex items-center justify-between gap-2 p-1.5 rounded-xl transition ${
                                                m.winner === 2
                                                  ? 'bg-[#B7F229]/22 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] font-bold'
                                                  : 'text-[#64748B] dark:text-slate-300 font-medium'
                                              }`}
                                            >
                                              <div className="flex items-center gap-2 min-w-0">
                                                <PairAvatarStack
                                                  teamName={m.team2}
                                                  customers={customers}
                                                  size="xs"
                                                />
                                                <div className="min-w-0 flex items-center gap-1.5">
                                                  {m.seed2 && (
                                                    <span className="text-[9px] tabular-nums px-1 py-0.5 rounded bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D] shrink-0">
                                                      {m.seed2}
                                                    </span>
                                                  )}
                                                  <span className="break-words leading-snug">{m.team2}</span>
                                                </div>
                                              </div>
                                              {hasScore && (
                                                <div className="flex items-center gap-1.5 tabular-nums font-bold ml-1 shrink-0">
                                                  <span className="w-3.5 text-center">{m.set1Team2 ?? '-'}</span>
                                                  <span className="w-3.5 text-center">{m.set2Team2 ?? '-'}</span>
                                                  {m.set3Team2 ? <span className="w-3.5 text-center">{m.set3Team2}</span> : null}
                                                </div>
                                              )}
                                            </div>
                                          </div>

                                          <div className="pt-1.5 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between text-[11px]">
                                            <span className="text-[#64748B] dark:text-slate-400 group-hover:text-[#0B1A2D] dark:group-hover:text-[#B7F229] transition flex items-center gap-1 font-semibold truncate">
                                              <span className="truncate">{m.courtName ? localizeCourtName(m.courtName, adminLanguage) : tt('tourn.draw.viewDetail')}</span>
                                              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                                            </span>
                                            <button
                                              type="button"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                handleOpenScoreEditor(m);
                                              }}
                                              className="text-[#0B1A2D] dark:text-[#B7F229] font-bold flex items-center gap-1 cursor-pointer shrink-0 hover:underline"
                                            >
                                              <Edit3 className="w-3 h-3" />
                                              <span>{tt('tourn.draw.scoreBtn')}</span>
                                            </button>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>

                                <div className="w-5 shrink-0 hidden sm:block self-start text-[#0B1A2D]/25 dark:text-[#B7F229]/45" aria-hidden="true">
                                  {bracketOffsets.qConnSvgHeight > 0 && bracketOffsets.qCenters.length >= 2 && bracketOffsets.sCenters.length >= 1 && (
                                    <svg
                                      width="20"
                                      height={bracketOffsets.qConnSvgHeight}
                                      viewBox={`0 0 20 ${bracketOffsets.qConnSvgHeight}`}
                                      fill="none"
                                      className="block overflow-visible"
                                    >
                                      {(() => {
                                        const q = bracketOffsets.qCenters;
                                        const s = bracketOffsets.sCenters;
                                        const paths: string[] = [];
                                        if (q.length >= 2 && s.length >= 1) {
                                          const mid0 = (q[0] + q[1]) / 2;
                                          paths.push(`M 0 ${q[0]} H 8 V ${q[1]} H 0`);
                                          paths.push(`M 8 ${mid0} C 14 ${mid0}, 14 ${s[0]}, 20 ${s[0]}`);
                                        }
                                        if (q.length >= 4 && s.length >= 2) {
                                          const mid1 = (q[2] + q[3]) / 2;
                                          paths.push(`M 0 ${q[2]} H 8 V ${q[3]} H 0`);
                                          paths.push(`M 8 ${mid1} C 14 ${mid1}, 14 ${s[1]}, 20 ${s[1]}`);
                                        }
                                        return paths.map((d, idx) => (
                                          <path
                                            key={idx}
                                            d={d}
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                          />
                                        ));
                                      })()}
                                    </svg>
                                  )}
                                </div>
                              </>
                            )}

                            {/* 2. SEMIFINALES (compactas, con separación normal de tarjeta del sistema) */}
                            {semiMatches.length > 0 && (
                              <>
                                <div
                                  data-round-col
                                  className="w-full sm:w-[310px] shrink-0 snap-start snap-always flex flex-col self-start"
                                >
                                  <div
                                    ref={semiHeaderRef}
                                    className="min-h-[28px] pb-2 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between text-xs px-1"
                                  >
                                    <span className="font-extrabold uppercase tracking-wider text-[#0B1A2D] dark:text-[#B7F229]">
                                      {tt('tourn.round.semis')}
                                    </span>
                                    <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                                      {tt('tourn.round.matchesCount', { count: semiMatches.length })}
                                    </span>
                                  </div>

                                  <div ref={semiBodyRef} className="mt-3 space-y-3 flex flex-col">
                                    {semiMatches.map((m) => {
                                      const st = normalizeMatchStatus(m);
                                      const matchDateLabel = formatMatchDateTimeEs(
                                        m.scheduledTime,
                                        selectedTournament.dates,
                                        false,
                                        m.scheduledAt,
                                        adminLanguage
                                      );
                                      const hasScore =
                                        typeof m.set1Team1 === 'number' || typeof m.set1Team2 === 'number';
                                      return (
                                        <div
                                          key={m.id}
                                          data-semi-card
                                          onClick={() => setSelectedBracketMatchForDetail(m)}
                                          className={`p-3.5 rounded-[20px] bg-white dark:bg-[#0E2239] border transition-all cursor-pointer group shadow-2xs space-y-2.5 ${
                                            st === 'live'
                                              ? 'border-[#8B5CF6] ring-2 ring-[#8B5CF6]/20'
                                              : 'border-[#E5E7EB] dark:border-[#1A314D] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60'
                                          }`}
                                        >
                                          <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10.5px] tabular-nums border-b border-[#E5E7EB] dark:border-[#1A314D] pb-2">
                                            <span className="text-[#64748B] dark:text-slate-400 flex items-center gap-1 font-medium whitespace-nowrap">
                                              <Clock className="w-3 h-3 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                                              <span>{matchDateLabel}</span>
                                            </span>
                                            <span
                                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                                st === 'live'
                                                  ? 'bg-[#8B5CF6] text-white'
                                                  : st === 'completed'
                                                    ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                                                    : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                                              }`}
                                            >
                                              {st === 'live'
                                                ? tt('tourn.matchStatus.live')
                                                : st === 'completed'
                                                  ? tt('tourn.matchStatus.completed')
                                                  : tt('tourn.matchStatus.scheduled')}
                                            </span>
                                          </div>

                                          <div className="space-y-1.5 text-xs">
                                            <div
                                              className={`flex items-center justify-between gap-2 p-1.5 rounded-xl transition ${
                                                m.winner === 1
                                                  ? 'bg-[#B7F229]/22 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] font-bold'
                                                  : 'text-[#0B1A2D] dark:text-slate-100 font-semibold'
                                              }`}
                                            >
                                              <div className="flex items-center gap-2 min-w-0">
                                                <PairAvatarStack
                                                  teamName={m.team1}
                                                  customers={customers}
                                                  size="xs"
                                                />
                                                <div className="min-w-0 flex items-center gap-1.5">
                                                  {m.seed1 && (
                                                    <span className="text-[9px] tabular-nums px-1 py-0.5 rounded bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D] shrink-0">
                                                      {m.seed1}
                                                    </span>
                                                  )}
                                                  <span className="break-words leading-snug">{m.team1}</span>
                                                </div>
                                              </div>
                                              {hasScore && (
                                                <div className="flex items-center gap-1.5 tabular-nums font-extrabold ml-1 shrink-0">
                                                  <span className="w-3.5 text-center">{m.set1Team1 ?? '-'}</span>
                                                  <span className="w-3.5 text-center">{m.set2Team1 ?? '-'}</span>
                                                  {m.set3Team1 ? <span className="w-3.5 text-center">{m.set3Team1}</span> : null}
                                                </div>
                                              )}
                                            </div>
                                            <div
                                              className={`flex items-center justify-between gap-2 p-1.5 rounded-xl transition ${
                                                m.winner === 2
                                                  ? 'bg-[#B7F229]/22 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] font-bold'
                                                  : 'text-[#64748B] dark:text-slate-300 font-medium'
                                              }`}
                                            >
                                              <div className="flex items-center gap-2 min-w-0">
                                                <PairAvatarStack
                                                  teamName={m.team2}
                                                  customers={customers}
                                                  size="xs"
                                                />
                                                <div className="min-w-0 flex items-center gap-1.5">
                                                  {m.seed2 && (
                                                    <span className="text-[9px] tabular-nums px-1 py-0.5 rounded bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D] shrink-0">
                                                      {m.seed2}
                                                    </span>
                                                  )}
                                                  <span className="break-words leading-snug">{m.team2}</span>
                                                </div>
                                              </div>
                                              {hasScore && (
                                                <div className="flex items-center gap-1.5 tabular-nums font-bold ml-1 shrink-0">
                                                  <span className="w-3.5 text-center">{m.set1Team2 ?? '-'}</span>
                                                  <span className="w-3.5 text-center">{m.set2Team2 ?? '-'}</span>
                                                  {m.set3Team2 ? <span className="w-3.5 text-center">{m.set3Team2}</span> : null}
                                                </div>
                                              )}
                                            </div>
                                          </div>

                                          <div className="pt-1.5 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between text-[11px]">
                                            <span className="text-[#64748B] dark:text-slate-400 group-hover:text-[#0B1A2D] dark:group-hover:text-[#B7F229] transition flex items-center gap-1 font-semibold truncate">
                                              <span className="truncate">{m.courtName ? localizeCourtName(m.courtName, adminLanguage) : tt('tourn.draw.viewDetail')}</span>
                                              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                                            </span>
                                            <button
                                              type="button"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                handleOpenScoreEditor(m);
                                              }}
                                              className="text-[#0B1A2D] dark:text-[#B7F229] font-bold flex items-center gap-1 cursor-pointer shrink-0 hover:underline"
                                            >
                                              <Edit3 className="w-3 h-3" />
                                              <span>{tt('tourn.draw.scoreBtn')}</span>
                                            </button>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>

                                <div className="w-5 shrink-0 hidden sm:block self-start text-[#0B1A2D]/25 dark:text-[#B7F229]/45" aria-hidden="true">
                                  {bracketOffsets.sCenters.length > 0 && (
                                    <svg
                                      width="20"
                                      height={Math.max(...bracketOffsets.sCenters, 0) + 16}
                                      viewBox={`0 0 20 ${Math.max(...bracketOffsets.sCenters, 0) + 16}`}
                                      fill="none"
                                      className="block overflow-visible"
                                    >
                                      {(() => {
                                        const s = bracketOffsets.sCenters;
                                        if (s.length >= 2) {
                                          const first = s[0];
                                          const last = s[s.length - 1];
                                          const mid = (first + last) / 2;
                                          return (
                                            <>
                                              <path
                                                d={`M 0 ${first} H 8 V ${last} H 0`}
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                              />
                                              <path
                                                d={`M 8 ${mid} H 20`}
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                              />
                                            </>
                                          );
                                        }
                                        return (
                                          <path
                                            d={`M 0 ${s[0]} H 20`}
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                          />
                                        );
                                      })()}
                                    </svg>
                                  )}
                                </div>
                              </>
                            )}

                            {/* 3. FINAL + CAMPEÓN: cabecera arriba a la misma altura, tarjeta Final centrada entre las Semifinales y Campeón debajo */}
                            <div
                              data-round-col
                              className="w-full sm:w-[330px] shrink-0 snap-start snap-always flex flex-col self-start"
                            >
                              <div
                                ref={finalHeaderRef}
                                className="min-h-[28px] pb-2 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between text-xs px-1"
                              >
                                <span className="font-extrabold uppercase tracking-wider text-[#0B1A2D] dark:text-[#B7F229] flex items-center gap-1.5">
                                  <Trophy className="w-3.5 h-3.5" />
                                  <span>
                                    {/femenin|fem\b|chicas|damas|veteranas/i.test(activeCategoryName)
                                      ? tt('tourn.round.finalAndChampF')
                                      : tt('tourn.round.finalAndChampM')}
                                  </span>
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    finalCompletedWinner
                                      ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                                      : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                                  }`}
                                >
                                  {finalCompletedWinner ? tt('tourn.round.resolved') : tt('tourn.round.official')}
                                </span>
                              </div>

                              <div
                                ref={finalBodyRef}
                                style={{ marginTop: `${bracketOffsets.finalTop}px` }}
                                className="space-y-3"
                              >
                                {finalMatches.map((m) => {
                                  const st = normalizeMatchStatus(m);
                                  const matchDateLabel = formatMatchDateTimeEs(
                                    m.scheduledTime,
                                    selectedTournament.dates,
                                    false,
                                    m.scheduledAt,
                                    adminLanguage
                                  );
                                  const hasScore =
                                    typeof m.set1Team1 === 'number' || typeof m.set1Team2 === 'number';
                                  return (
                                    <div
                                      key={m.id}
                                      data-final-card
                                      onClick={() => setSelectedBracketMatchForDetail(m)}
                                      className={`w-full p-4 rounded-[20px] bg-white dark:bg-[#0E2239] border shadow-xs space-y-3 cursor-pointer group transition-all ${
                                        st === 'live'
                                          ? 'border-[#8B5CF6] ring-2 ring-[#8B5CF6]/20'
                                          : 'border-[#0B1A2D]/30 dark:border-[#B7F229]/45 hover:border-[#0B1A2D] dark:hover:border-[#B7F229]'
                                      }`}
                                    >
                                      <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] tabular-nums border-b border-[#E5E7EB] dark:border-[#1A314D] pb-2">
                                        <span className="text-[#0B1A2D] dark:text-[#B7F229] font-bold flex items-center gap-1 whitespace-nowrap">
                                          <Clock className="w-3.5 h-3.5 shrink-0" />
                                          <span>{matchDateLabel}</span>
                                        </span>
                                        <span
                                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                            st === 'live'
                                              ? 'bg-[#8B5CF6] text-white'
                                              : st === 'completed'
                                                ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                                                : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                                          }`}
                                        >
                                          {st === 'live'
                                            ? tt('tourn.matchStatus.live')
                                            : st === 'completed'
                                              ? tt('tourn.matchStatus.completed')
                                              : tt('tourn.matchStatus.scheduled')}
                                        </span>
                                      </div>

                                      <div className="space-y-2 text-xs">
                                        <div
                                          className={`flex items-center justify-between gap-2 p-2 rounded-xl ${
                                            m.winner === 1
                                              ? 'bg-[#B7F229]/22 dark:bg-[#B7F229]/15 font-extrabold text-[#0B1A2D] dark:text-[#B7F229]'
                                              : 'bg-[#F5F7F8] dark:bg-[#071220]/70 font-bold text-[#0B1A2D] dark:text-white'
                                          }`}
                                        >
                                          <div className="flex items-center gap-2 min-w-0">
                                            <PairAvatarStack
                                              teamName={m.team1}
                                              customers={customers}
                                              size="xs"
                                            />
                                            <span className="break-words leading-snug">{m.team1}</span>
                                          </div>
                                          {hasScore && (
                                            <div className="flex items-center gap-1.5 tabular-nums ml-1 shrink-0 font-extrabold">
                                              <span>{m.set1Team1 ?? '-'}</span>
                                              <span>{m.set2Team1 ?? '-'}</span>
                                              {m.set3Team1 ? <span>{m.set3Team1}</span> : null}
                                            </div>
                                          )}
                                        </div>
                                        <div
                                          className={`flex items-center justify-between gap-2 p-2 rounded-xl ${
                                            m.winner === 2
                                              ? 'bg-[#B7F229]/22 dark:bg-[#B7F229]/15 font-extrabold text-[#0B1A2D] dark:text-[#B7F229]'
                                              : 'bg-[#F5F7F8] dark:bg-[#071220]/70 text-[#64748B] dark:text-slate-300 font-semibold'
                                          }`}
                                        >
                                          <div className="flex items-center gap-2 min-w-0">
                                            <PairAvatarStack
                                              teamName={m.team2}
                                              customers={customers}
                                              size="xs"
                                            />
                                            <span className="break-words leading-snug">{m.team2}</span>
                                          </div>
                                          {hasScore && (
                                            <div className="flex items-center gap-1.5 tabular-nums ml-1 shrink-0 font-bold">
                                              <span>{m.set1Team2 ?? '-'}</span>
                                              <span>{m.set2Team2 ?? '-'}</span>
                                              {m.set3Team2 ? <span>{m.set3Team2}</span> : null}
                                            </div>
                                          )}
                                        </div>
                                      </div>

                                      <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between text-[11px]">
                                        <span className="text-[#64748B] dark:text-slate-400 group-hover:text-[#0B1A2D] dark:group-hover:text-[#B7F229] font-semibold flex items-center gap-1 truncate">
                                          <span className="truncate">{m.courtName ? localizeCourtName(m.courtName, adminLanguage) : tt('tourn.draw.viewDetailActa')}</span>
                                          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                                        </span>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleOpenScoreEditor(m);
                                          }}
                                          className="px-3 py-1 rounded-full bg-[#B7F229] text-[#0B1A2D] font-bold text-[11px] hover:brightness-95 transition cursor-pointer flex items-center gap-1 shrink-0"
                                        >
                                          <Edit3 className="w-3 h-3" />
                                          <span>{tt('tourn.draw.scoreBtn')}</span>
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}

                                {/* Tarjeta de Campeón centrada directamente debajo de la Final */}
                                <div
                                  className={`w-full p-4 rounded-[20px] border text-center space-y-2 shadow-2xs ${
                                    finalCompletedWinner
                                      ? 'bg-[#B7F229]/15 dark:bg-[#B7F229]/12 border-[#B7F229]/65'
                                      : 'bg-white dark:bg-[#0E2239] border-[#E5E7EB] dark:border-[#1A314D]'
                                  }`}
                                >
                                  <div className="flex items-center justify-center gap-2.5">
                                    <div
                                      className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                                        finalCompletedWinner
                                          ? 'bg-[#B7F229] text-[#0B1A2D]'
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
                                      <span className="text-[10px] uppercase font-extrabold tracking-wider text-[#0B1A2D] dark:text-[#B7F229] block">
                                        {/femenin|fem\b|chicas|damas|veteranas/i.test(activeCategoryName)
                                          ? tt('tourn.round.champsOfficialF')
                                          : tt('tourn.round.champsOfficialM')}
                                      </span>
                                      <div className="font-extrabold text-sm text-[#0B1A2D] dark:text-white leading-snug">
                                        {finalCompletedWinner}
                                      </div>
                                      <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                                        {activeCategoryName}
                                      </div>
                                    </>
                                  ) : (
                                    <>
                                      <span className="text-[10px] uppercase font-bold tracking-wider text-[#64748B] dark:text-slate-400 block">
                                        {/femenin|fem\b|chicas|damas|veteranas/i.test(activeCategoryName)
                                          ? tt('tourn.round.champTbdF')
                                          : tt('tourn.round.champTbdM')}
                                      </span>
                                      <div className="text-xs font-semibold text-[#0B1A2D] dark:text-slate-200">
                                        {isRegistrationOpen
                                          ? /femenin|fem\b|chicas|damas|veteranas/i.test(activeCategoryName)
                                            ? tt('tourn.round.noChampRegF')
                                            : tt('tourn.round.noChampRegM')
                                          : tt('tourn.round.assignedOnFinal')}
                                      </div>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* MODO 2: FORMATO LISTA / COLUMNAS */
                      <div className="space-y-5">
                        <div className={`grid grid-cols-1 ${cuartosMatches.length > 0 ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-5`}>
                          {cuartosMatches.length > 0 && (
                            <div className="space-y-3">
                              <div className="text-xs font-extrabold text-[#64748B] dark:text-slate-400 px-1 flex items-center justify-between uppercase tracking-wider">
                                <span>{tt('tourn.round.quarters')}</span>
                                <span className="text-[10px] tabular-nums">{tt('tourn.round.matchesCount', { count: cuartosMatches.length })}</span>
                              </div>
                              {cuartosMatches.map((m) => {
                                const st = normalizeMatchStatus(m);
                                const matchDateLabel = formatMatchDateTimeEs(
                                  m.scheduledTime,
                                  selectedTournament.dates,
                                  false,
                                  m.scheduledAt,
                                  adminLanguage
                                );
                                const hasScore =
                                  typeof m.set1Team1 === 'number' || typeof m.set1Team2 === 'number';
                                return (
                                  <div
                                    key={m.id}
                                    onClick={() => setSelectedBracketMatchForDetail(m)}
                                    className={`${ADMIN_CARD_CLASS} p-3.5 shadow-2xs space-y-2.5 text-xs transition cursor-pointer hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 ${
                                      st === 'live' ? 'border-[#8B5CF6] ring-2 ring-[#8B5CF6]/20' : ''
                                    }`}
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] border-b border-[#E5E7EB] dark:border-[#1A314D] pb-2">
                                      <span className="text-[#64748B] dark:text-slate-400 tabular-nums whitespace-nowrap">
                                        {matchDateLabel}
                                      </span>
                                      <span
                                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                          st === 'live'
                                            ? 'bg-[#8B5CF6] text-white'
                                            : st === 'completed'
                                              ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                                              : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                                        }`}
                                      >
                                        {st === 'live'
                                          ? tt('tourn.matchStatus.live')
                                          : st === 'completed'
                                            ? tt('tourn.matchStatus.completed')
                                            : tt('tourn.matchStatus.scheduled')}
                                      </span>
                                    </div>
                                    <div className="space-y-1.5">
                                      <div className={`flex items-center justify-between gap-2 p-1.5 rounded-xl ${m.winner === 1 ? 'bg-[#B7F229]/20 dark:bg-[#B7F229]/15 font-bold' : ''}`}>
                                        <div className="flex items-center gap-2 min-w-0">
                                          <PairAvatarStack teamName={m.team1} customers={customers} size="xs" />
                                          <span className="break-words leading-snug text-[#0B1A2D] dark:text-white">{m.team1}</span>
                                        </div>
                                        {hasScore && (
                                          <div className="flex items-center gap-1.5 tabular-nums font-bold shrink-0">
                                            <span>{m.set1Team1 ?? '-'}</span>
                                            <span>{m.set2Team1 ?? '-'}</span>
                                            {m.set3Team1 ? <span>{m.set3Team1}</span> : null}
                                          </div>
                                        )}
                                      </div>
                                      <div className={`flex items-center justify-between gap-2 p-1.5 rounded-xl ${m.winner === 2 ? 'bg-[#B7F229]/20 dark:bg-[#B7F229]/15 font-bold' : ''}`}>
                                        <div className="flex items-center gap-2 min-w-0">
                                          <PairAvatarStack teamName={m.team2} customers={customers} size="xs" />
                                          <span className="break-words leading-snug text-[#64748B] dark:text-slate-300">{m.team2}</span>
                                        </div>
                                        {hasScore && (
                                          <div className="flex items-center gap-1.5 tabular-nums font-bold text-[#64748B] dark:text-slate-300 shrink-0">
                                            <span>{m.set1Team2 ?? '-'}</span>
                                            <span>{m.set2Team2 ?? '-'}</span>
                                            {m.set3Team2 ? <span>{m.set3Team2}</span> : null}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                    <div className="pt-1.5 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between text-[11px]">
                                      <span className="text-[#64748B] dark:text-slate-400 font-semibold truncate">{localizeCourtName(m.courtName, adminLanguage)}</span>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleOpenScoreEditor(m);
                                        }}
                                        className="font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline flex items-center gap-1 cursor-pointer shrink-0"
                                      >
                                        <Edit3 className="w-3 h-3" />
                                        <span>{tt('tourn.draw.scoreBtn')}</span>
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {semiMatches.length > 0 && (
                            <div className="space-y-3">
                              <div className="text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400 px-1 flex items-center justify-between">
                                <span>{tt('tourn.round.semis')}</span>
                                <span className="text-[10px] tabular-nums">{tt('tourn.round.matchesCount', { count: semiMatches.length })}</span>
                              </div>
                              {semiMatches.map((m) => {
                                const st = normalizeMatchStatus(m);
                                const matchDateLabel = formatMatchDateTimeEs(
                                  m.scheduledTime,
                                  selectedTournament.dates,
                                  false,
                                  m.scheduledAt,
                                  adminLanguage
                                );
                                const hasScore =
                                  typeof m.set1Team1 === 'number' || typeof m.set1Team2 === 'number';
                                return (
                                  <div
                                    key={m.id}
                                    onClick={() => setSelectedBracketMatchForDetail(m)}
                                    className={`${ADMIN_CARD_CLASS} p-3.5 shadow-2xs space-y-2.5 text-xs transition cursor-pointer hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 ${
                                      st === 'live' ? 'border-[#8B5CF6] ring-2 ring-[#8B5CF6]/20' : ''
                                    }`}
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] border-b border-[#E5E7EB] dark:border-[#1A314D] pb-2">
                                      <span className="text-[#64748B] dark:text-slate-400 tabular-nums whitespace-nowrap">
                                        {matchDateLabel}
                                      </span>
                                      <span
                                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                          st === 'live'
                                            ? 'bg-[#8B5CF6] text-white'
                                            : st === 'completed'
                                              ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                                              : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                                        }`}
                                      >
                                        {st === 'live'
                                          ? tt('tourn.matchStatus.live')
                                          : st === 'completed'
                                            ? tt('tourn.matchStatus.completed')
                                            : tt('tourn.matchStatus.scheduled')}
                                      </span>
                                    </div>
                                    <div className="space-y-1.5">
                                      <div className={`flex items-center justify-between gap-2 p-1.5 rounded-xl ${m.winner === 1 ? 'bg-[#B7F229]/20 dark:bg-[#B7F229]/15 font-bold' : ''}`}>
                                        <div className="flex items-center gap-2 min-w-0">
                                          <PairAvatarStack teamName={m.team1} customers={customers} size="xs" />
                                          <span className="font-bold text-[#0B1A2D] dark:text-white break-words leading-snug">{m.team1}</span>
                                        </div>
                                        {hasScore && (
                                          <div className="flex items-center gap-1.5 tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229] shrink-0">
                                            <span>{m.set1Team1 ?? '-'}</span>
                                            <span>{m.set2Team1 ?? '-'}</span>
                                            {m.set3Team1 ? <span>{m.set3Team1}</span> : null}
                                          </div>
                                        )}
                                      </div>
                                      <div className={`flex items-center justify-between gap-2 p-1.5 rounded-xl ${m.winner === 2 ? 'bg-[#B7F229]/20 dark:bg-[#B7F229]/15 font-bold' : ''}`}>
                                        <div className="flex items-center gap-2 min-w-0">
                                          <PairAvatarStack teamName={m.team2} customers={customers} size="xs" />
                                          <span className="text-[#64748B] dark:text-slate-300 break-words leading-snug">{m.team2}</span>
                                        </div>
                                        {hasScore && (
                                          <div className="flex items-center gap-1.5 tabular-nums text-[#64748B] dark:text-slate-300 shrink-0">
                                            <span>{m.set1Team2 ?? '-'}</span>
                                            <span>{m.set2Team2 ?? '-'}</span>
                                            {m.set3Team2 ? <span>{m.set3Team2}</span> : null}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                    <div className="pt-1.5 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between text-[11px]">
                                      <span className="text-[#64748B] dark:text-slate-400 font-semibold truncate">{localizeCourtName(m.courtName, adminLanguage)}</span>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleOpenScoreEditor(m);
                                        }}
                                        className="font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline flex items-center gap-1 cursor-pointer shrink-0"
                                      >
                                        <Edit3 className="w-3 h-3" />
                                        <span>{tt('tourn.draw.scoreBtn')}</span>
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {/* Final y Campeón agrupados en columna en vista lista */}
                          <div className="space-y-3">
                            <div className="text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400 px-1 flex items-center justify-between">
                              <span>
                                {/femenin|fem\b|chicas|damas|veteranas/i.test(activeCategoryName)
                                  ? tt('tourn.round.finalAndChampF')
                                  : tt('tourn.round.finalAndChampM')}
                              </span>
                              <span className="text-[10px] text-[#0B1A2D] dark:text-[#B7F229] font-bold">{tt('tourn.round.officialTrophy')}</span>
                            </div>

                            {finalMatches.map((m) => {
                              const st = normalizeMatchStatus(m);
                              const matchDateLabel = formatMatchDateTimeEs(
                                m.scheduledTime,
                                selectedTournament.dates,
                                false,
                                m.scheduledAt,
                                adminLanguage
                              );
                              const hasScore =
                                typeof m.set1Team1 === 'number' || typeof m.set1Team2 === 'number';
                              return (
                                <div
                                  key={m.id}
                                  onClick={() => setSelectedBracketMatchForDetail(m)}
                                  className="p-4 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#0B1A2D]/30 dark:border-[#B7F229]/45 shadow-xs space-y-3 text-xs cursor-pointer hover:border-[#0B1A2D] dark:hover:border-[#B7F229] transition"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-bold border-b border-[#E5E7EB] dark:border-[#1A314D] pb-2 tabular-nums">
                                    <span className="text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">{matchDateLabel}</span>
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                        st === 'live'
                                          ? 'bg-[#8B5CF6] text-white'
                                          : st === 'completed'
                                            ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                                            : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                                      }`}
                                    >
                                      {st === 'live'
                                        ? tt('tourn.matchStatus.live')
                                        : st === 'completed'
                                          ? tt('tourn.matchStatus.completed')
                                          : tt('tourn.matchStatus.scheduled')}
                                    </span>
                                  </div>
                                  <div className="space-y-1.5">
                                    <div className={`flex items-center justify-between gap-2 p-1.5 rounded-xl ${m.winner === 1 ? 'bg-[#B7F229]/22 dark:bg-[#B7F229]/15 font-extrabold' : 'font-bold'}`}>
                                      <div className="flex items-center gap-2 min-w-0">
                                        <PairAvatarStack teamName={m.team1} customers={customers} size="xs" />
                                        <span className="break-words leading-snug text-[#0B1A2D] dark:text-white">{m.team1}</span>
                                      </div>
                                      {hasScore && (
                                        <div className="flex items-center gap-1.5 tabular-nums shrink-0">
                                          <span>{m.set1Team1 ?? '-'}</span>
                                          <span>{m.set2Team1 ?? '-'}</span>
                                          {m.set3Team1 ? <span>{m.set3Team1}</span> : null}
                                        </div>
                                      )}
                                    </div>
                                    <div className={`flex items-center justify-between gap-2 p-1.5 rounded-xl ${m.winner === 2 ? 'bg-[#B7F229]/22 dark:bg-[#B7F229]/15 font-extrabold' : ''}`}>
                                      <div className="flex items-center gap-2 min-w-0">
                                        <PairAvatarStack teamName={m.team2} customers={customers} size="xs" />
                                        <span className="break-words leading-snug text-[#64748B] dark:text-slate-300">{m.team2}</span>
                                      </div>
                                      {hasScore && (
                                        <div className="flex items-center gap-1.5 tabular-nums text-[#64748B] dark:text-slate-300 shrink-0">
                                          <span>{m.set1Team2 ?? '-'}</span>
                                          <span>{m.set2Team2 ?? '-'}</span>
                                          {m.set3Team2 ? <span>{m.set3Team2}</span> : null}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                  <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between text-[11px]">
                                    <span className="text-[#64748B] dark:text-slate-400 font-semibold truncate">{localizeCourtName(m.courtName, adminLanguage)}</span>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleOpenScoreEditor(m);
                                      }}
                                      className="font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline flex items-center gap-1 cursor-pointer shrink-0"
                                    >
                                      <Edit3 className="w-3 h-3" />
                                      <span>{tt('tourn.draw.scoreBtn')}</span>
                                    </button>
                                  </div>
                                </div>
                              );
                            })}

                            <div className={`${ADMIN_CARD_CLASS} p-4 text-center space-y-2 shadow-2xs`}>
                              {finalCompletedWinner && (
                                <div className="flex justify-center">
                                  <PairAvatarStack
                                    teamName={finalCompletedWinner}
                                    customers={customers}
                                    size="md"
                                  />
                                </div>
                              )}
                              <div className="text-[10px] uppercase font-bold tracking-wider text-[#64748B] dark:text-slate-400">
                                {finalCompletedWinner
                                  ? /femenin|fem\b|chicas|damas|veteranas/i.test(activeCategoryName)
                                    ? tt('tourn.round.champsOfficialF')
                                    : tt('tourn.round.champsOfficialM')
                                  : /femenin|fem\b|chicas|damas|veteranas/i.test(activeCategoryName)
                                    ? tt('tourn.round.champTbdF')
                                    : tt('tourn.round.champTbdM')}
                              </div>
                              <div className="font-extrabold text-sm text-[#0B1A2D] dark:text-[#B7F229]">
                                {finalCompletedWinner ||
                                  (isRegistrationOpen
                                    ? /femenin|fem\b|chicas|damas|veteranas/i.test(activeCategoryName)
                                      ? tt('tourn.round.noChampRegShortF')
                                      : tt('tourn.round.noChampRegShortM')
                                    : tt('tourn.round.pendingRes'))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* 4. PARTIDOS (Tarjetas-fila individuales sin contenedor envolvente, 4 avatares, agrupados por ronda y fecha) */}
          {detailSubTab === 'partidos' && (
            <div className="space-y-4 animate-in fade-in duration-150 motion-reduce:animate-none">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <AdminHorizontalScroll
                  fadeSurface="page"
                  bleedOnMobile
                  activeKey={scheduleStatusFilter}
                  className="sm:min-w-0 sm:flex-1"
                  trackClassName="flex items-center gap-2"
                >
                  {[
                    { id: 'all', label: tt('tourn.match.filterAll', { count: matchCounts.all }) },
                    { id: 'live', label: tt('tourn.match.filterLive', { count: matchCounts.live }) },
                    { id: 'scheduled', label: tt('tourn.match.filterScheduled', { count: matchCounts.scheduled }) },
                    { id: 'completed', label: tt('tourn.match.filterCompleted', { count: matchCounts.completed }) },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={scheduleStatusFilter === f.id}
                      onClick={() => setScheduleStatusFilter(f.id as typeof scheduleStatusFilter)}
                      className={`${ADMIN_CHIP_BASE} tabular-nums ${
                        scheduleStatusFilter === f.id ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </AdminHorizontalScroll>

                <button
                  type="button"
                  onClick={handleBlockCourtsInAgenda}
                  className="min-h-[40px] px-4 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs transition cursor-pointer shrink-0 self-start sm:self-auto"
                >
                  {tt('tourn.match.syncAgenda')}
                </button>
              </div>

              {(() => {
                const filteredMatches = tournamentBrackets
                  .filter(
                    (m) =>
                      scheduleStatusFilter === 'all' ||
                      normalizeMatchStatus(m) === scheduleStatusFilter
                  )
                  .slice()
                  .sort((a, b) => {
                    const rw = getRoundSortWeight(a.round) - getRoundSortWeight(b.round);
                    if (rw !== 0) return rw;
                    const dt =
                      getMatchScheduleSortKey(a, selectedTournament.dates) -
                      getMatchScheduleSortKey(b, selectedTournament.dates);
                    if (dt !== 0) return dt;
                    return a.matchIndex - b.matchIndex;
                  });

                if (filteredMatches.length === 0) {
                  return (
                    <div className={`${ADMIN_CARD_CLASS} p-10 text-center space-y-2 shadow-2xs`}>
                      <Clock className="w-7 h-7 text-[#64748B] dark:text-slate-400 mx-auto" />
                      <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                        {tournamentBrackets.length === 0
                          ? tt('tourn.match.emptyNoneTitle')
                          : tt('tourn.match.emptyFilterTitle')}
                      </div>
                      <p className="text-xs text-[#64748B] dark:text-slate-400">
                        {tournamentBrackets.length === 0
                          ? tt('tourn.match.emptyNoneDesc')
                          : tt('tourn.match.emptyFilterDesc')}
                      </p>
                    </div>
                  );
                }

                const groupedByRound: Array<{ roundLabel: string; matches: TournamentBracketMatch[] }> = [];
                filteredMatches.forEach((m) => {
                  const label = formatRoundInstanceLabel(m.round, m.bracketGroup, adminLanguage);
                  const existing = groupedByRound.find((g) => g.roundLabel === label);
                  if (existing) {
                    existing.matches.push(m);
                  } else {
                    groupedByRound.push({ roundLabel: label, matches: [m] });
                  }
                });

                return (
                  <div className="space-y-5">
                    {groupedByRound.map((group) => (
                      <section key={group.roundLabel} className="space-y-2.5">
                        <div className="flex items-center justify-between px-1">
                          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                            {group.roundLabel}
                          </h3>
                          <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                            {tt(
                              group.matches.length === 1
                                ? 'tourn.round.matchCountOne'
                                : 'tourn.round.matchesCount',
                              { count: group.matches.length }
                            )}
                          </span>
                        </div>

                        <div className="space-y-2.5">
                          {group.matches.map((m) => {
                            const st = normalizeMatchStatus(m);
                            const matchDateLabel = formatMatchDateTimeEs(
                              m.scheduledTime,
                              selectedTournament.dates,
                              false,
                              m.scheduledAt,
                              adminLanguage
                            );
                            const roundLabel = formatRoundInstanceLabel(m.round, m.bracketGroup, adminLanguage);
                            const hasSet1 =
                              typeof m.set1Team1 === 'number' && typeof m.set1Team2 === 'number';
                            const hasSet2 =
                              typeof m.set2Team1 === 'number' && typeof m.set2Team2 === 'number';
                            const hasSet3 =
                              typeof m.set3Team1 === 'number' &&
                              typeof m.set3Team2 === 'number' &&
                              (m.set3Team1 > 0 || m.set3Team2 > 0);
                            const sets = [
                              hasSet1 ? { t1: m.set1Team1 as number, t2: m.set1Team2 as number } : null,
                              hasSet2 ? { t1: m.set2Team1 as number, t2: m.set2Team2 as number } : null,
                              hasSet3 ? { t1: m.set3Team1 as number, t2: m.set3Team2 as number } : null,
                            ].filter((s): s is { t1: number; t2: number } => Boolean(s));
                            const isWinner1 = m.winner === 1;
                            const isWinner2 = m.winner === 2;
                            const isCompleted = st === 'completed';

                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => setSelectedBracketMatchForDetail(m)}
                                className={`w-full text-left rounded-[20px] bg-white dark:bg-[#0E2239] border p-4 shadow-2xs transition cursor-pointer flex flex-col gap-3 ${
                                  st === 'live'
                                    ? 'border-[#8B5CF6] ring-2 ring-[#8B5CF6]/15'
                                    : 'border-[#E5E7EB] dark:border-[#1A314D] hover:border-[#0B1A2D]/35 dark:hover:border-[#B7F229]/50'
                                }`}
                              >
                                {/* Cabecera: ronda/categoría + estado */}
                                <div className="flex items-center justify-between gap-2 min-w-0">
                                  <div className="min-w-0 text-[11.5px] font-semibold text-[#64748B] dark:text-slate-400 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 leading-snug">
                                    <span className="text-[#0B1A2D] dark:text-[#B7F229] font-bold">
                                      {roundLabel}
                                    </span>
                                    {m.category && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span>{m.category}</span>
                                      </>
                                    )}
                                  </div>

                                  <span
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 ${
                                      st === 'completed'
                                        ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229]'
                                        : st === 'live'
                                          ? 'bg-[#8B5CF6] text-white'
                                          : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                                    }`}
                                  >
                                    {st === 'live' && (
                                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" aria-hidden="true" />
                                    )}
                                    <span>
                                      {st === 'completed'
                                        ? tt('tourn.matchStatus.completed')
                                        : st === 'live'
                                          ? tt('tourn.matchStatus.live')
                                          : tt('tourn.matchStatus.scheduled')}
                                    </span>
                                  </span>
                                </div>

                                {/* Enfrentamiento tipo marcador: una fila completa por pareja */}
                                <div className="space-y-2.5">
                                  {[
                                    {
                                      team: m.team1,
                                      isWinner: isWinner1,
                                      isLoser: isCompleted && isWinner2,
                                      side: 1 as const,
                                    },
                                    {
                                      team: m.team2,
                                      isWinner: isWinner2,
                                      isLoser: isCompleted && isWinner1,
                                      side: 2 as const,
                                    },
                                  ].map((row) => (
                                    <div
                                      key={row.side}
                                      className="flex items-center justify-between gap-3 min-w-0"
                                    >
                                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                        <PairAvatarStack
                                          teamName={row.team}
                                          customers={customers}
                                          size="sm"
                                        />
                                        <span
                                          className={`text-[14px] leading-snug break-words min-w-0 ${
                                            row.isWinner
                                              ? 'font-extrabold text-[#0B1A2D] dark:text-white'
                                              : row.isLoser
                                                ? 'font-medium text-[#64748B] dark:text-slate-400'
                                                : 'font-bold text-[#0B1A2D] dark:text-slate-100'
                                          }`}
                                        >
                                          {row.team}
                                        </span>
                                      </div>

                                      {sets.length > 0 && (
                                        <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
                                          {sets.map((s, idx) => {
                                            const value = row.side === 1 ? s.t1 : s.t2;
                                            const opponent = row.side === 1 ? s.t2 : s.t1;
                                            const wonSet = value > opponent;
                                            return (
                                              <span
                                                key={idx}
                                                className={`w-7 h-7 rounded-lg inline-flex items-center justify-center text-[13.5px] ${
                                                  wonSet
                                                    ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] font-extrabold'
                                                    : 'bg-[#F5F7F8] text-[#64748B] dark:bg-[#071220] dark:text-slate-400 font-semibold'
                                                }`}
                                              >
                                                {value}
                                              </span>
                                            );
                                          })}
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>

                                {/* Pie: fecha/hora, pista y chevron */}
                                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#E5E7EB]/80 dark:border-[#1A314D]">
                                  <div className="min-w-0 text-[12px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums flex flex-wrap items-center gap-x-2.5 gap-y-1">
                                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                                      <Clock className="w-3.5 h-3.5 shrink-0" />
                                      <span>{matchDateLabel}</span>
                                    </span>
                                    <span className="inline-flex items-center gap-1 min-w-0">
                                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                                      <span className="break-words">{m.courtName ? localizeCourtName(m.courtName, adminLanguage) : tt('tourn.match.courtTbd')}</span>
                                    </span>
                                  </div>
                                  <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </section>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}

          {/* 5. BASES (Listado limpio sin cajas anidadas) */}
          {detailSubTab === 'bases' && (() => {
            const basesSpec = getFormatBasesSpec(selectedTournament, adminLanguage);
            const feeScopeText = getTournamentFeeScopeText(selectedTournament.entryFeeScope, adminLanguage);
            const matchedVenue = realVenues.find(
              (v) => v.id === (selectedTournament as { venueId?: string }).venueId
            );
            const resolvedVenueName =
              localizeVenueName(matchedVenue?.name || selectedTournament.venueName || currentTenant.name, adminLanguage);
            const paymentChannelSummary =
              selectedTournament.paymentMethod === 'online'
                ? tt('tourn.sum.payOnline')
                : selectedTournament.paymentMethod === 'club'
                  ? tt('tourn.sum.payClub')
                  : tt('tourn.sum.payBoth');
            return (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-150 motion-reduce:animate-none">
              <div className="md:col-span-2 space-y-5">
                <div className={`${ADMIN_CARD_CLASS} p-5 sm:p-6 shadow-xs space-y-4`}>
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                    <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                      <Award className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                      <span>{tt('tourn.bases.title')}</span>
                    </h3>
                    <button
                      type="button"
                      onClick={handleOpenBasesViewer}
                      className="min-h-[38px] px-4 py-1.5 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{tt('tourn.bases.openFull')}</span>
                    </button>
                  </div>
                  <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] text-xs">
                    <div className="py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-1.5">
                      <span className="text-[#64748B] dark:text-slate-400 text-[11px] uppercase font-bold sm:w-40 shrink-0">
                        {tt('tourn.sum.venue')}
                      </span>
                      <div className="min-w-0 flex-1 sm:text-right font-bold text-[#0B1A2D] dark:text-white">
                        {resolvedVenueName}
                      </div>
                    </div>

                    <div className="py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-1.5">
                      <span className="text-[#64748B] dark:text-slate-400 text-[11px] uppercase font-bold sm:w-40 shrink-0">
                        {tt('tourn.sum.entry')}
                      </span>
                      <div className="min-w-0 flex-1 sm:text-right space-y-0.5">
                        <div className="font-bold tabular-nums text-[#0B1A2D] dark:text-white">
                          {selectedTournament.entryFee > 0
                            ? `${fmtCurrency(selectedTournament.entryFee)} ${feeScopeText}`
                            : tt('tourn.freeEntry')}
                        </div>
                        <span className="text-[11px] text-[#64748B] dark:text-slate-400 block">
                          {paymentChannelSummary}
                        </span>
                      </div>
                    </div>

                    <div className="py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-1.5">
                      <span className="text-[#64748B] dark:text-slate-400 text-[11px] uppercase font-bold sm:w-40 shrink-0">
                        {tt('tourn.bases.officialFormat')}
                      </span>
                      <div className="min-w-0 flex-1 sm:text-right space-y-0.5">
                        <div className="font-bold text-[#0B1A2D] dark:text-white">
                          {getFormatLabel(selectedTournament.format || 'elimination', adminLanguage)}
                        </div>
                        <span className="text-[11px] text-[#64748B] dark:text-slate-400 block">
                          {selectedTournament.rulesSummary || basesSpec.scoringSummary}
                        </span>
                      </div>
                    </div>

                    <div className="py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-1.5">
                      <span className="text-[#64748B] dark:text-slate-400 text-[11px] uppercase font-bold sm:w-40 shrink-0">
                        {tt('tourn.sum.officialBall')}
                      </span>
                      <div className="min-w-0 flex-1 sm:text-right space-y-0.5">
                        <div className="font-bold text-[#0B1A2D] dark:text-white">
                          {selectedTournament.officialBall || 'Bullpadel Next Pro'}
                        </div>
                        <span className="text-[11px] text-[#64748B] dark:text-slate-400 block">
                          {basesSpec.ballPolicySubtitle}
                        </span>
                      </div>
                    </div>

                    <div className="py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-1.5">
                      <span className="text-[#64748B] dark:text-slate-400 text-[11px] uppercase font-bold sm:w-40 shrink-0">
                        {tt('tourn.set.fieldWelcome')}
                      </span>
                      <div className="min-w-0 flex-1 sm:text-right space-y-0.5">
                        <div
                          className={`font-bold ${
                            hasTournamentWelcomePack(selectedTournament.welcomePack)
                              ? 'text-[#0B1A2D] dark:text-white'
                              : 'text-[#64748B] dark:text-slate-300'
                          }`}
                        >
                          {hasTournamentWelcomePack(selectedTournament.welcomePack)
                            ? selectedTournament.welcomePack!.trim()
                            : tt('tourn.sum.noWelcomePack')}
                        </div>
                        <span className="text-[11px] text-[#64748B] dark:text-slate-400 block">
                          {hasTournamentWelcomePack(selectedTournament.welcomePack)
                            ? tt('tourn.bases.welcomeDelivered')
                            : tt('tourn.bases.welcomeNoneDesc')}
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                      <span className="text-[#64748B] dark:text-slate-400 text-[11px] uppercase font-bold sm:w-40 shrink-0">
                        {tt('tourn.sum.prizes')}
                      </span>
                      <div
                        className={`font-bold sm:text-right ${
                          hasTournamentPrizes(selectedTournament.prizes)
                            ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                            : 'text-[#64748B] dark:text-slate-300'
                        }`}
                      >
                        {hasTournamentPrizes(selectedTournament.prizes)
                          ? selectedTournament.prizes.trim()
                          : tt('tourn.sum.noPrizes')}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className={`${ADMIN_CARD_CLASS} p-5 shadow-xs space-y-3 text-xs`}>
                  <h3 className="font-bold text-sm text-[#0B1A2D] dark:text-white pb-2 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                    {basesSpec.scoringTitle}
                  </h3>
                  <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] tabular-nums">
                    {basesSpec.scoringRows.map((row) => (
                      <div
                        key={row.label}
                        className="py-2.5 flex items-center justify-between gap-2"
                      >
                        <span className="font-semibold text-[#0B1A2D] dark:text-slate-200">{row.label}</span>
                        <span className="font-extrabold text-[#0B1A2D] dark:text-[#B7F229] text-right">{row.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            );
          })()}

          {/* 6. AJUSTES (Solo lectura; el botón Editar abre la página de formulario) */}
          {detailSubTab === 'ajustes' && (
            <div className={`${ADMIN_CARD_CLASS} p-5 sm:p-6 space-y-5 shadow-xs`}>
              <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                <div className="flex items-center gap-2 min-w-0">
                  <SlidersHorizontal className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                  <h3 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white truncate">
                    {tt('tourn.set.title')}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={openSettingsEditor}
                  className="min-h-[40px] px-4 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#B7F229] dark:hover:brightness-95 dark:text-[#0B1A2D] text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{tt('tourn.set.editBtn')}</span>
                </button>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                <div className="pb-3 border-b border-[#E5E7EB]/80 dark:border-[#1A314D]">
                  <dt className="text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B] dark:text-slate-400">
                    {tt('tourn.set.fieldTitle')}
                  </dt>
                  <dd className="mt-1 font-bold text-[#0B1A2D] dark:text-white break-words">
                    {selectedTournament.title}
                  </dd>
                </div>

                <div className="pb-3 border-b border-[#E5E7EB]/80 dark:border-[#1A314D]">
                  <dt className="text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B] dark:text-slate-400">
                    {tt('tourn.set.fieldDates')}
                  </dt>
                  <dd className="mt-1 font-bold text-[#0B1A2D] dark:text-white tabular-nums">
                    {formatTournamentDateRangeEs(selectedTournament.dates, adminLanguage)}
                  </dd>
                </div>

                <div className="pb-3 border-b border-[#E5E7EB]/80 dark:border-[#1A314D]">
                  <dt className="text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B] dark:text-slate-400">
                    {tt('tourn.set.fieldStatus')}
                  </dt>
                  <dd className="mt-1 font-bold text-[#0B1A2D] dark:text-white">
                    {getStatusLabel(selectedTournament.status, adminLanguage)}
                  </dd>
                </div>

                <div className="pb-3 border-b border-[#E5E7EB]/80 dark:border-[#1A314D]">
                  <dt className="text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B] dark:text-slate-400">
                    {tt('tourn.set.fieldFormat')}
                  </dt>
                  <dd className="mt-1 font-bold text-[#0B1A2D] dark:text-white">
                    {getFormatLabel(selectedTournament.format || 'elimination', adminLanguage)}
                  </dd>
                </div>

                <div className="pb-3 border-b border-[#E5E7EB]/80 dark:border-[#1A314D]">
                  <dt className="text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B] dark:text-slate-400">
                    {tt('tourn.set.fieldEntry')}
                  </dt>
                  <dd className="mt-1 font-extrabold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                    {fmtCurrency(selectedTournament.entryFee)}{' '}
                    <span className="font-semibold text-[#64748B] dark:text-slate-400 text-xs">
                      {getTournamentFeeScopeShort(selectedTournament.entryFeeScope, adminLanguage)}
                    </span>
                  </dd>
                </div>

                <div className="pb-3 border-b border-[#E5E7EB]/80 dark:border-[#1A314D]">
                  <dt className="text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B] dark:text-slate-400">
                    {tt('tourn.set.fieldRanking')}
                  </dt>
                  <dd className="mt-1 font-semibold text-[#0B1A2D] dark:text-slate-100 break-words">
                    {selectedTournament.rankingCategory || tt('tourn.set.noRanking')}
                  </dd>
                </div>

                <div className="pb-3 border-b border-[#E5E7EB]/80 dark:border-[#1A314D]">
                  <dt className="text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B] dark:text-slate-400">
                    {tt('tourn.set.fieldBall')}
                  </dt>
                  <dd className="mt-1 font-semibold text-[#0B1A2D] dark:text-slate-100">
                    {selectedTournament.officialBall || tt('tourn.set.ballTbd')}
                  </dd>
                </div>

                <div className="pb-3 border-b border-[#E5E7EB]/80 dark:border-[#1A314D]">
                  <dt className="text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B] dark:text-slate-400">
                    {tt('tourn.set.fieldWelcome')}
                  </dt>
                  <dd className="mt-1 font-semibold text-[#0B1A2D] dark:text-slate-100 break-words">
                    {selectedTournament.welcomePack
                      ? localizeTournamentDemoField(selectedTournament, 'welcome', adminLanguage)
                      : tt('tourn.set.noWelcome')}
                  </dd>
                </div>

                <div className="pb-3 border-b border-[#E5E7EB]/80 dark:border-[#1A314D] sm:col-span-2">
                  <dt className="text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B] dark:text-slate-400">
                    {tt('tourn.set.fieldPrizes')}
                  </dt>
                  <dd className="mt-1 font-semibold text-[#0B1A2D] dark:text-slate-100 break-words leading-relaxed">
                    {selectedTournament.prizes
                      ? localizeTournamentDemoField(selectedTournament, 'prizes', adminLanguage)
                      : tt('tourn.set.noPrizes')}
                  </dd>
                </div>

                <div className="sm:col-span-2">
                  <dt className="text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B] dark:text-slate-400">
                    {tt('tourn.set.fieldDesc')}
                  </dt>
                  <dd className="mt-1 font-medium text-[#0B1A2D] dark:text-slate-200 break-words leading-relaxed">
                    {selectedTournament.description
                      ? localizeTournamentDemoField(selectedTournament, 'desc', adminLanguage)
                      : tt('tourn.set.noDesc')}
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      )}

      {/* ======================================================================
          SHEET: ANOTAR / EDITAR MARCADOR (PROPAGA GANADOR A SIGUIENTE RONDA)
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(editingScoreMatch)}
        onClose={() => setEditingScoreMatch(null)}
        title={tt('tourn.score.title')}
        subtitle={
          editingScoreMatch
            ? `${formatRoundInstanceLabel(editingScoreMatch.round, editingScoreMatch.bracketGroup, adminLanguage)} · ${editingScoreMatch.category || activeCategoryName}`
            : undefined
        }
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setEditingScoreMatch(null)} className={ADMIN_BTN_SECONDARY}>
              {tt('tourn.set.cancel')}
            </button>
            <button type="submit" form="tournament-score-form" className={`${ADMIN_BTN_PRIMARY} gap-1.5`}>
              <Save className="w-3.5 h-3.5" />
              <span>{tt('tourn.score.saveBtn')}</span>
            </button>
          </div>
        }
      >
        {editingScoreMatch && (
          <form id="tournament-score-form" onSubmit={handleSaveScore} className="space-y-4">
            {(() => {
              const scoreUnit = getParticipantUnitInfo(
                selectedTournament?.format,
                selectedTournament?.registeredPairs || [],
                editingScoreMatch.category || activeCategoryName,
                adminLanguage
              );
              const scoreCat = editingScoreMatch.category || activeCategoryName;
              const isFemaleScoreCat =
                getCategoryGenderRestriction(scoreCat) === 'female' ||
                areAllFemaleNames([
                  ...splitPairPlayers(editingScoreMatch.team1).players,
                  ...splitPairPlayers(editingScoreMatch.team2).players,
                ]);
              const unitPrefix =
                scoreUnit.mode === 'teams'
                  ? tt('tourn.unit.team.header')
                  : scoreUnit.mode === 'players'
                    ? isFemaleScoreCat
                      ? tt('tourn.unit.player.header')
                      : tt('tourn.unit.player.header')
                    : tt('tourn.unit.pair.header');
              return (
                <div className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-2.5">
                  <div className="text-[13px] font-medium text-[#64748B] dark:text-slate-400">
                    {tt('tourn.score.side1', { unit: unitPrefix })}{' '}
                    <strong className="text-[#0B1A2D] dark:text-white">{editingScoreMatch.team1}</strong>
                  </div>
                  <div className="text-[13px] font-medium text-[#64748B] dark:text-slate-400">
                    {tt('tourn.score.side2', { unit: unitPrefix })}{' '}
                    <strong className="text-[#0B1A2D] dark:text-white">{editingScoreMatch.team2}</strong>
                  </div>
                </div>
              );
            })()}

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-[#64748B] dark:text-slate-400 block uppercase">Set 1</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    max="7"
                    value={scoreForm.set1Team1}
                    onChange={(e) => setScoreForm({ ...scoreForm, set1Team1: Number(e.target.value) })}
                    className={`${ADMIN_INPUT_CLASS} px-1.5 text-center tabular-nums font-bold`}
                  />
                  <span className="text-[#64748B]">-</span>
                  <input
                    type="number"
                    min="0"
                    max="7"
                    value={scoreForm.set1Team2}
                    onChange={(e) => setScoreForm({ ...scoreForm, set1Team2: Number(e.target.value) })}
                    className={`${ADMIN_INPUT_CLASS} px-1.5 text-center tabular-nums font-bold`}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-[#64748B] dark:text-slate-400 block uppercase">Set 2</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    max="7"
                    value={scoreForm.set2Team1}
                    onChange={(e) => setScoreForm({ ...scoreForm, set2Team1: Number(e.target.value) })}
                    className={`${ADMIN_INPUT_CLASS} px-1.5 text-center tabular-nums font-bold`}
                  />
                  <span className="text-[#64748B]">-</span>
                  <input
                    type="number"
                    min="0"
                    max="7"
                    value={scoreForm.set2Team2}
                    onChange={(e) => setScoreForm({ ...scoreForm, set2Team2: Number(e.target.value) })}
                    className={`${ADMIN_INPUT_CLASS} px-1.5 text-center tabular-nums font-bold`}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-[#64748B] dark:text-slate-400 block uppercase">Set 3 / STB</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    max="15"
                    value={scoreForm.set3Team1}
                    onChange={(e) => setScoreForm({ ...scoreForm, set3Team1: Number(e.target.value) })}
                    className={`${ADMIN_INPUT_CLASS} px-1.5 text-center tabular-nums font-bold`}
                  />
                  <span className="text-[#64748B]">-</span>
                  <input
                    type="number"
                    min="0"
                    max="15"
                    value={scoreForm.set3Team2}
                    onChange={(e) => setScoreForm({ ...scoreForm, set3Team2: Number(e.target.value) })}
                    className={`${ADMIN_INPUT_CLASS} px-1.5 text-center tabular-nums font-bold`}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('tourn.score.statusLabel')}</label>
                <select
                  value={scoreForm.status}
                  onChange={(e) => setScoreForm({ ...scoreForm, status: e.target.value as 'live' | 'completed' | 'scheduled' })}
                  className={`${ADMIN_INPUT_CLASS} font-semibold`}
                >
                  <option value="completed">{tt('tourn.matchStatus.completed')}</option>
                  <option value="live">{tt('tourn.score.statusLive')}</option>
                  <option value="scheduled">{tt('tourn.matchStatus.scheduled')}</option>
                </select>
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {(() => {
                    const scoreUnit = getParticipantUnitInfo(
                      selectedTournament?.format,
                      selectedTournament?.registeredPairs || [],
                      editingScoreMatch.category || activeCategoryName,
                      adminLanguage
                    );
                    const scoreCat = editingScoreMatch.category || activeCategoryName;
                    const isFemaleScoreCat =
                      getCategoryGenderRestriction(scoreCat) === 'female' ||
                      areAllFemaleNames([
                        ...splitPairPlayers(editingScoreMatch.team1).players,
                        ...splitPairPlayers(editingScoreMatch.team2).players,
                      ]);
                    return scoreUnit.mode === 'teams'
                      ? tt('tourn.score.winnerTeam')
                      : scoreUnit.mode === 'players'
                        ? isFemaleScoreCat
                          ? tt('tourn.score.winnerPlayerF')
                          : tt('tourn.score.winnerPlayerM')
                        : tt('tourn.score.winnerPair');
                  })()}
                </label>
                <select
                  value={scoreForm.winner}
                  onChange={(e) => setScoreForm({ ...scoreForm, winner: Number(e.target.value) as 1 | 2 })}
                  className={`${ADMIN_INPUT_CLASS} font-semibold`}
                >
                  <option value={1}>{tt('tourn.score.adv1')}</option>
                  <option value={2}>{tt('tourn.score.adv2')}</option>
                </select>
              </div>
            </div>
          </form>
        )}
      </AdminTaskSheet>

      {/* ======================================================================
          SHEET: INSCRIBIR PAREJA EN COMPETICIÓN
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={isInscriptionModalOpen}
        onClose={() => setIsInscriptionModalOpen(false)}
        title={(() => {
          const modalUnit = getParticipantUnitInfo(
            inscriptionTournament?.format,
            inscriptionTournament?.registeredPairs || [],
            pairCategory,
            adminLanguage
          );
          if (modalUnit.mode === 'teams') return tt('tourn.modalInscr.titleTeam');
          if (modalUnit.mode === 'players') {
            return inscriptionCategoryGender === 'female'
              ? tt('tourn.modalInscr.titlePlayerF')
              : tt('tourn.modalInscr.titlePlayerM');
          }
          return tt('tourn.modalInscr.titlePair');
        })()}
        subtitle={tt('tourn.modalInscr.subtitle')}
        maxWidthClass="sm:max-w-lg"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setIsInscriptionModalOpen(false)} className={ADMIN_BTN_SECONDARY}>
              {tt('tourn.set.cancel')}
            </button>
            <button type="submit" form="tournament-inscription-form" className={ADMIN_BTN_PRIMARY}>
              {tt('tourn.modalInscr.confirmBtn')}
            </button>
          </div>
        }
      >
        <form id="tournament-inscription-form" onSubmit={handleRegisterPair} className="space-y-4">
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              {tt('tourn.modalInscr.compLabel')}
            </label>
            <select
              value={selectedTournamentForInscription}
              onChange={(e) => {
                setSelectedTournamentForInscription(e.target.value);
                const targetT = tournaments.find((item) => item.id === e.target.value);
                if (targetT && targetT.categories.length > 0) {
                  setPairCategory(targetT.categories[0].name);
                }
              }}
              className={`${ADMIN_INPUT_CLASS} font-semibold`}
            >
              {tournaments.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title} ({formatTournamentDateRangeEs(item.dates, adminLanguage)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>{tt('tourn.modalInscr.catLabel')}</label>
            <select
              value={pairCategory}
              onChange={(e) => setPairCategory(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} font-semibold`}
            >
              {inscriptionAvailableCategories.map((cName) => (
                <option key={cName} value={cName}>
                  {cName}
                </option>
              ))}
            </select>
          </div>

          {(() => {
            const modalUnit = getParticipantUnitInfo(
              inscriptionTournament?.format,
              inscriptionTournament?.registeredPairs || [],
              pairCategory,
              adminLanguage
            );
            return (
              <>
                {modalUnit.mode === 'teams' && (
                  <div>
                    <label className={ADMIN_FORM_LABEL_CLASS}>{tt('tourn.modalInscr.teamNameLabel')}</label>
                    <input
                      type="text"
                      value={teamNameInput}
                      onChange={(e) => setTeamNameInput(e.target.value)}
                      placeholder={tt('tourn.modalInscr.teamNamePh')}
                      className={`${ADMIN_INPUT_CLASS} font-semibold`}
                    />
                  </div>
                )}

                <div>
                  <label className={ADMIN_FORM_LABEL_CLASS}>
                    {modalUnit.mode === 'teams'
                      ? inscriptionCategoryGender === 'female'
                        ? tt('tourn.modalInscr.capTeamF')
                        : tt('tourn.modalInscr.capTeamM')
                      : modalUnit.mode === 'players'
                        ? tt('tourn.unit.player.header')
                        : inscriptionCategoryGender === 'female' ||
                            (inscriptionCategoryGender !== 'male' && isFemalePlayerName(player1Name))
                          ? tt('tourn.modalInscr.p1F')
                          : tt('tourn.modalInscr.p1M')}
                  </label>
                  <select
                    value={player1Name}
                    onChange={(e) => setPlayer1Name(e.target.value)}
                    className={`${ADMIN_INPUT_CLASS} font-semibold`}
                  >
                    {player1Candidates.map((m) => (
                      <option key={m.id} value={m.name}>
                        {tt('tourn.modalInscr.playerOption', { name: m.name, level: fmtLevel(m.level) })}
                      </option>
                    ))}
                  </select>
                </div>

                {modalUnit.mode !== 'players' && (
                  <div>
                    <label className={ADMIN_FORM_LABEL_CLASS}>
                      {modalUnit.mode === 'teams'
                        ? inscriptionCategoryGender === 'female'
                          ? tt('tourn.modalInscr.p2TeamF')
                          : tt('tourn.modalInscr.p2TeamM')
                        : inscriptionCategoryGender === 'female' ||
                            (inscriptionCategoryGender !== 'male' && isFemalePlayerName(player2Name))
                          ? tt('tourn.modalInscr.p2F')
                          : tt('tourn.modalInscr.p2M')}
                    </label>
                    <select
                      value={player2Name}
                      onChange={(e) => setPlayer2Name(e.target.value)}
                      className={`${ADMIN_INPUT_CLASS} font-semibold`}
                    >
                      {player2Candidates.map((m) => (
                        <option key={m.id} value={m.name}>
                          {tt('tourn.modalInscr.playerOption', { name: m.name, level: fmtLevel(m.level) })}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </>
            );
          })()}

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>{tt('tourn.modalInscr.payMethod')}</label>
            <select
              value={pairPaymentMethod}
              onChange={(e) => setPairPaymentMethod(e.target.value as 'online' | 'club' | 'wallet')}
              className={ADMIN_INPUT_CLASS}
            >
              <option value="club">{tt('tourn.modalInscr.payClub')}</option>
              <option value="online">{tt('tourn.modalInscr.payOnline')}</option>
              <option value="wallet">{tt('tourn.modalInscr.payWallet')}</option>
            </select>
          </div>
        </form>
      </AdminTaskSheet>

      {/* ======================================================================
          SHEET: CREAR NUEVA COMPETICIÓN
          ====================================================================== */}
      <AdminFormSheet
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title={tt('tourn.create.title')}
        eyebrow={tt('tourn.title')}
        formId="tournament-create-form"
        summaryLeft={newTitle.trim() || tt('tourn.create.defaultName')}
        summaryRight={fmtCurrency(newEntryFee)}
        submitLabel={tt('tourn.create.submitBtn')}
        maxWidthClass="sm:max-w-xl"
      >
        <form id="tournament-create-form" onSubmit={handleCreateTournamentSubmit} className="space-y-4">
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>{tt('tourn.create.titleLabel')}</label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={tt('tourn.create.titlePh')}
              className={`${ADMIN_INPUT_CLASS} font-semibold`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>{tt('tourn.set.fieldDates')}</label>
              <input
                type="text"
                value={newDates}
                onChange={(e) => setNewDates(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              />
            </div>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>{tt('tourn.create.initCatLabel')}</label>
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>{tt('tourn.set.fieldFormat')}</label>
              <select
                value={newFormat}
                onChange={(e) => setNewFormat(e.target.value as TournamentFormat)}
                className={ADMIN_INPUT_CLASS}
              >
                {getFormatOptions(adminLanguage).map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>{tt('tourn.create.feeLabel')}</label>
              <input
                type="number"
                value={newEntryFee}
                onChange={(e) => setNewEntryFee(parseFloat(e.target.value) || 0)}
                className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
              />
            </div>
          </div>

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>{tt('tourn.create.prizesLabel')}</label>
            <input
              type="text"
              value={newPrizes}
              onChange={(e) => setNewPrizes(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </form>
      </AdminFormSheet>

      {/* ======================================================================
          SHEET: CREAR NUEVO RANKING DEL CLUB
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={isCreateRankingModalOpen}
        onClose={() => setIsCreateRankingModalOpen(false)}
        title={tt('tourn.rank.modalTitle')}
        subtitle={tt('tourn.rank.modalSubtitle')}
        maxWidthClass="sm:max-w-lg"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setIsCreateRankingModalOpen(false)} className={ADMIN_BTN_SECONDARY}>
              {tt('tourn.set.cancel')}
            </button>
            <button type="submit" form="tournament-create-ranking-form" className={ADMIN_BTN_PRIMARY}>
              {tt('tourn.rank.createBtn')}
            </button>
          </div>
        }
      >
        <form id="tournament-create-ranking-form" onSubmit={handleCreateRankingSubmit} className="space-y-4">
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              {tt('tourn.rank.nameLabel')} *
            </label>
            <input
              type="text"
              required
              placeholder={tt('tourn.rank.namePlaceholder')}
              value={newRankingForm.name}
              onChange={(e) => setNewRankingForm({ ...newRankingForm, name: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('tourn.rank.catLabel')}
              </label>
              <select
                value={newRankingForm.category}
                onChange={(e) => setNewRankingForm({ ...newRankingForm, category: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="Absoluto">{tt('tourn.cat.age.absolute')}</option>
                <option value="Masculino Pro">{`${tt('tourn.cat.gender.male')} Pro`}</option>
                <option value="Masculino 2ª">{`${tt('tourn.cat.gender.male')} 2ª`}</option>
                <option value="Femenino">{tt('tourn.cat.gender.female')}</option>
                <option value="Mixto">{tt('tourn.cat.gender.mixed')}</option>
              </select>
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('tourn.rank.seasonLabel')}
              </label>
              <input
                type="text"
                required
                placeholder={tt('tourn.rank.seasonPlaceholder')}
                value={newRankingForm.season}
                onChange={(e) => setNewRankingForm({ ...newRankingForm, season: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>
        </form>
      </AdminTaskSheet>

      {/* ======================================================================
          SHEET UNIFICADA: DETALLE DE PARTIDO Y ACTA OFICIAL (SIN VISTAS GEMELAS)
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(selectedBracketMatchForDetail)}
        onClose={() => setSelectedBracketMatchForDetail(null)}
        title={tt('tourn.acta.title')}
        subtitle={selectedBracketMatchForDetail ? selectedTournament.title : undefined}
        maxWidthClass="sm:max-w-xl"
        footer={
          selectedBracketMatchForDetail ? (
            normalizeMatchStatus(selectedBracketMatchForDetail) === 'completed' ? (
              <button
                type="button"
                onClick={() => setSelectedBracketMatchForDetail(null)}
                className="w-full min-h-[46px] px-4 py-2 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs cursor-pointer"
              >
                {tt('tourn.acta.close')}
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-3 w-full">
                <button
                  type="button"
                  onClick={() => setSelectedBracketMatchForDetail(null)}
                  className="w-full min-h-[46px] px-4 py-2 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs cursor-pointer"
                >
                  {tt('tourn.acta.close')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const matchToEdit = selectedBracketMatchForDetail;
                    setSelectedBracketMatchForDetail(null);
                    handleOpenScoreEditor(matchToEdit);
                  }}
                  className="w-full min-h-[46px] px-4 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-extrabold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{tt('tourn.acta.editScore')}</span>
                </button>
              </div>
            )
          ) : undefined
        }
      >
        {selectedBracketMatchForDetail && (() => {
          const m = selectedBracketMatchForDetail;
          const st = normalizeMatchStatus(m);
          const roundLabel = formatRoundInstanceLabel(m.round, m.bracketGroup, adminLanguage);
          const detailUnit = getParticipantUnitInfo(
            selectedTournament.format,
            selectedTournament.registeredPairs || [],
            m.category || activeCategoryName,
            adminLanguage
          );
          const detailIsFemale = getCategoryGenderRestriction(m.category || activeCategoryName) === 'female';
          const detailSideLabel =
            detailUnit.mode === 'teams'
              ? tt('tourn.unit.team.header')
              : detailUnit.mode === 'players'
                ? tt('tourn.unit.player.header')
                : tt('tourn.unit.pair.header');
          const fullDateLabel = formatMatchDateTimeEs(
            m.scheduledTime,
            selectedTournament.dates,
            true,
            m.scheduledAt,
            adminLanguage
          );
          const team1Info = splitPairPlayers(m.team1);
          const team2Info = splitPairPlayers(m.team2);
          const hasSet3 =
            typeof m.set3Team1 === 'number' &&
            typeof m.set3Team2 === 'number' &&
            (m.set3Team1 > 0 || m.set3Team2 > 0);
          const actaCode = `ACT-${selectedTournament.id.toUpperCase()}-${m.id.toUpperCase()}`;

          return (
            <div className="space-y-4 text-xs">
              {/* Cabecera contextual: ronda, estado, fecha/hora y pista */}
              <div className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="px-2.5 py-1 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] font-extrabold text-[11px] text-[#0B1A2D] dark:text-white">
                      {roundLabel}
                    </span>
                    <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 truncate">
                      {m.category || activeCategoryName}
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                      st === 'completed'
                        ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229]'
                        : st === 'live'
                          ? 'bg-[#8B5CF6] text-white'
                          : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                    }`}
                  >
                    {st === 'completed'
                      ? tt('tourn.matchStatus.completed')
                      : st === 'live'
                        ? tt('tourn.matchStatus.live')
                        : tt('tourn.matchStatus.scheduled')}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                  <div className="flex items-center gap-2 text-[#0B1A2D] dark:text-slate-200 font-semibold tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                    <span>{fullDateLabel}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#0B1A2D] dark:text-slate-200 font-semibold">
                    <MapPin className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                    <span>{m.courtName ? localizeCourtName(m.courtName, adminLanguage) : tt('tourn.match.courtConfirm')}</span>
                  </div>
                </div>
              </div>

              {/* Parejas del encuentro con fotos/iniciales pequeñas de cada jugador */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    key: 'team1',
                    label: team1Info.isPlaceholder ? `${detailSideLabel} 1` : m.team1,
                    seed: m.seed1,
                    isWinner: m.winner === 1,
                    info: team1Info,
                    raw: m.team1,
                  },
                  {
                    key: 'team2',
                    label: team2Info.isPlaceholder ? `${detailSideLabel} 2` : m.team2,
                    seed: m.seed2,
                    isWinner: m.winner === 2,
                    info: team2Info,
                    raw: m.team2,
                  },
                ].map((pair) => (
                  <div
                    key={pair.key}
                    className={`p-3.5 rounded-2xl border space-y-2.5 ${
                      pair.isWinner
                        ? 'bg-[#B7F229]/15 dark:bg-[#B7F229]/10 border-[#B7F229]'
                        : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 truncate">
                        {pair.label}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {pair.seed && (
                          <span className="px-1.5 py-0.5 rounded bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[10px] font-bold tabular-nums text-[#64748B] dark:text-slate-300">
                            {pair.seed}
                          </span>
                        )}
                        {pair.isWinner && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#B7F229] text-[#0B1A2D] text-[10px] font-extrabold">
                            <Trophy className="w-3 h-3" />
                            <span>
                              {pair.info.players.length === 1
                                ? detailIsFemale || areAllFemaleNames(pair.info.players)
                                  ? tt('tourn.round.winnerF')
                                  : tt('tourn.round.winnerM')
                                : detailIsFemale || areAllFemaleNames(pair.info.players)
                                  ? tt('tourn.round.winnersF')
                                  : tt('tourn.round.winnersM')}
                            </span>
                          </span>
                        )}
                      </div>
                    </div>

                    {pair.info.isPlaceholder ? (
                      <div className="font-semibold text-sm text-[#64748B] dark:text-slate-300 py-1">
                        {pair.raw}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {pair.info.players.map((playerName, idx) => (
                          <div key={`${playerName}-${idx}`} className="flex items-center gap-2.5 min-w-0">
                            <PlayerAvatar
                              name={playerName}
                              customers={customers}
                              className="!w-8 !h-8 !rounded-full !border-[#E5E7EB] dark:!border-[#1A314D] shrink-0"
                            />
                            <span className="font-bold text-[13px] text-[#0B1A2D] dark:text-white leading-snug break-words">
                              {playerName}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Marcador por sets */}
              <div className="rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] p-3.5 space-y-2">
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  {tt('tourn.acta.setScores')}
                </div>
                <div
                  className={`grid ${
                    hasSet3
                      ? 'grid-cols-[minmax(0,1.7fr)_repeat(3,minmax(36px,auto))]'
                      : 'grid-cols-[minmax(0,1.7fr)_repeat(2,minmax(40px,auto))]'
                  } gap-2 text-center items-center text-xs`}
                >
                  <div className="text-left font-semibold text-[#64748B] dark:text-slate-400">{detailSideLabel}</div>
                  <div className="text-[11px] font-bold text-[#64748B] dark:text-slate-400 uppercase">Set 1</div>
                  <div className="text-[11px] font-bold text-[#64748B] dark:text-slate-400 uppercase">Set 2</div>
                  {hasSet3 && (
                    <div className="text-[11px] font-bold text-[#64748B] dark:text-slate-400 uppercase">Set 3</div>
                  )}

                  <div className={`text-left truncate ${m.winner === 1 ? 'font-extrabold text-[#0B1A2D] dark:text-[#B7F229]' : 'font-bold text-[#0B1A2D] dark:text-white'}`}>
                    {m.team1 || tt('tourn.round.tbd')}
                  </div>
                  <div className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                    {m.set1Team1 ?? '–'}
                  </div>
                  <div className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                    {m.set2Team1 ?? '–'}
                  </div>
                  {hasSet3 && (
                    <div className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                      {m.set3Team1 ?? '–'}
                    </div>
                  )}

                  <div className={`text-left truncate ${m.winner === 2 ? 'font-extrabold text-[#0B1A2D] dark:text-[#B7F229]' : 'font-bold text-[#0B1A2D] dark:text-white'}`}>
                    {m.team2 || tt('tourn.round.tbd')}
                  </div>
                  <div className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                    {m.set1Team2 ?? '–'}
                  </div>
                  <div className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                    {m.set2Team2 ?? '–'}
                  </div>
                  {hasSet3 && (
                    <div className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                      {m.set3Team2 ?? '–'}
                    </div>
                  )}
                </div>
              </div>

              {/* Acta y validación arbitral integrada en la misma ficha */}
              <div className="rounded-2xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                  <span className="font-bold text-[#0B1A2D] dark:text-white inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                    <span>{tt('tourn.acta.officialRecord')}</span>
                  </span>
                  <span className="font-mono text-[11px] font-bold text-[#64748B] dark:text-slate-400 tabular-nums">
                    {actaCode}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11.5px]">
                  <div>
                    <span className="text-[#64748B] dark:text-slate-400 block">{tt('tourn.acta.statusLabel')}</span>
                    <span className="font-bold text-[#0B1A2D] dark:text-white">
                      {st === 'completed'
                        ? tt('tourn.acta.stCompleted')
                        : st === 'live'
                          ? tt('tourn.acta.stLive')
                          : tt('tourn.acta.stScheduled')}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#64748B] dark:text-slate-400 block">{tt('tourn.acta.referee')}</span>
                    <span className="font-bold text-[#0B1A2D] dark:text-white">
                      {tt('tourn.acta.refereeName')}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#64748B] dark:text-slate-400 block">{tt('tourn.sum.officialBall')}</span>
                    <span className="font-bold text-[#0B1A2D] dark:text-white">
                      {selectedTournament.officialBall || 'Bullpadel Next Pro'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#64748B] dark:text-slate-400 block">{tt('tourn.sum.venue')}</span>
                    <span className="font-bold text-[#0B1A2D] dark:text-white">
                      {localizeVenueName(selectedTournament.venueName || currentTenant.name, adminLanguage)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </AdminTaskSheet>

      {/* VISOR INTERNO DE ACTA OFICIAL */}
      <AdminDocumentViewer
        isOpen={Boolean(actaViewerDoc)}
        onClose={() => setActaViewerDoc(null)}
        documentData={actaViewerDoc}
      />

      {/* ======================================================================
          VISOR PANTALLA COMPLETA DE CARTEL (IMAGEN, ZOOM, DESCARGAR, COMPARTIR — NO FORMULARIO)
          ====================================================================== */}
      {posterModalUrl &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={tt('tourn.poster.aria')}
            className="fixed inset-0 z-[150] bg-[#071220]/95 backdrop-blur-md flex flex-col text-white"
            onClick={() => setPosterModalUrl(null)}
          >
            {/* Barra superior de herramientas del cartel */}
            <div
              className="px-4 sm:px-6 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] border-b border-white/10 bg-[#0B1A2D]/90 flex flex-wrap items-center justify-between gap-3 shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#B7F229]">
                  {tt('tourn.poster.label')}
                </div>
                <div className="text-sm sm:text-base font-bold truncate">
                  {selectedTournament?.title}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Controles de zoom */}
                <div className="inline-flex items-center gap-1 rounded-full bg-[#071220] border border-white/15 p-1">
                  <button
                    type="button"
                    onClick={() => setPosterZoom((z) => Math.max(1, Number((z - 0.5).toFixed(2))))}
                    disabled={posterZoom <= 1}
                    className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 disabled:opacity-40 cursor-pointer"
                    aria-label={tt('tourn.poster.zoomOut')}
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPosterZoom(1)}
                    className="px-2 text-xs font-bold tabular-nums min-w-[46px] text-center cursor-pointer"
                    title={tt('tourn.poster.zoomReset')}
                  >
                    {Math.round(posterZoom * 100)}%
                  </button>
                  <button
                    type="button"
                    onClick={() => setPosterZoom((z) => Math.min(2.5, Number((z + 0.5).toFixed(2))))}
                    disabled={posterZoom >= 2.5}
                    className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 disabled:opacity-40 cursor-pointer"
                    aria-label={tt('tourn.poster.zoomIn')}
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  {posterZoom > 1 && (
                    <button
                      type="button"
                      onClick={() => setPosterZoom(1)}
                      className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 cursor-pointer"
                      aria-label={tt('tourn.poster.zoomResetSize')}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleDownloadPoster}
                  className="min-h-[40px] px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition"
                >
                  <Download className="w-4 h-4 text-[#B7F229]" />
                  <span>{tt('tourn.poster.download')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPosterShareOpen((v) => !v)}
                  className="min-h-[40px] px-4 py-1.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{tt('tourn.poster.share')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPosterModalUrl(null)}
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                  aria-label={tt('tourn.poster.close')}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Confirmación o selector rápido de compartir */}
            {(posterFeedback || posterShareOpen) && (
              <div
                className="px-4 sm:px-6 py-2.5 bg-[#0E2239] border-b border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                {posterShareOpen ? (
                  <div className="flex flex-wrap items-center gap-2 w-full justify-between">
                    <span className="font-semibold text-slate-200">
                      {tt('tourn.poster.shareTitle', {
                        title: formatTournamentWithDe(selectedTournament?.title, adminLanguage),
                      })}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSharePoster('whatsapp')}
                        className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#B7F229] text-[#0B1A2D] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSharePoster('copy')}
                        className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{tt('tourn.poster.copyLink')}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-[#B7F229] font-bold">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{posterFeedback}</span>
                  </div>
                )}
              </div>
            )}

            {/* Lienzo de imagen a pantalla completa con zoom */}
            <div
              className="flex-1 overflow-auto flex items-center justify-center p-4 sm:p-8"
              onClick={(e) => {
                e.stopPropagation();
                setPosterZoom((z) => (z === 1 ? 1.75 : 1));
              }}
            >
              <img
                src={posterModalUrl}
                alt={`${tt('tourn.poster.label')} ${
                  selectedTournament?.title
                    ? formatTournamentWithDe(selectedTournament.title, adminLanguage)
                    : tt('tourn.toast.ofComp')
                }`}
                style={{
                  transform: `scale(${posterZoom})`,
                  transformOrigin: 'center center',
                }}
                className="max-h-[82dvh] max-w-full w-auto h-auto object-contain rounded-2xl shadow-2xl transition-transform duration-200 cursor-zoom-in select-none"
              />
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
