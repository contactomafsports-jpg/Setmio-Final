import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Shield,
  Plus,
  Users,
  Search,
  Filter,
  Calendar,
  MapPin,
  Award,
  ChevronRight,
  Navigation,
  Dumbbell,
  ExternalLink,
  Share2,
  Copy,
  Trophy,
  Target,
  UserCheck,
  Crown,
  Lock,
  X,
  Building2,
  Flag,
  Globe,
  ArrowLeft,
} from 'lucide-react';
import { cleanVenueShortName, localizeCourtName, localizeVenueName } from '../../lib/bookingStatus';
import { formatDateDdMmYyyy, getRelativeIsoDate, getTodayIso } from '../../lib/format';
import { adminT, formatAdminLevel, localizeSpanishDateText } from '../../lib/adminI18n';
import { isFemalePlayerName } from '../../lib/demoMetrics';
import { AdminSectionHeader } from './AdminSectionHeader';
import { getInitials } from './modalShared';
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_CHIP_ACTIVE,
  ADMIN_CHIP_BASE,
  ADMIN_CHIP_INACTIVE,
  ADMIN_FORM_CHOICE_SUB_CLASS,
  ADMIN_FORM_CHOICE_TITLE_CLASS,
  ADMIN_FORM_LABEL_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_SEARCH_INPUT_CLASS,
  AdminBannerDetailHeader,
  AdminCheckbox,
  AdminFilterOptionGrid,
  AdminFormSection,
  AdminFormSheet,
  AdminHorizontalScroll,
  AdminKPIStrip,
  AdminPlayerLevelSelector,
  AdminTaskSheet,
  useScrollResetOnOpen,
} from './AdminUI';

const TeamBannerImage: React.FC<{
  src?: string;
  alt: string;
  className?: string;
}> = ({ src, alt, className = '' }) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`w-full h-full bg-linear-to-br from-[#0B1A2D] via-[#0E2239] to-[#1A314D] flex items-center justify-center ${className}`}
      >
        <Shield className="w-10 h-10 text-[#B7F229]/40" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};

const formatCalloutShortDate = (rawDate: string, lang?: string | null): string => {
  return localizeSpanishDateText(rawDate, lang, 'weekdayShort');
};

const SPANISH_MONTH_INDEX: Record<string, number> = {
  enero: 0,
  ene: 0,
  febrero: 1,
  feb: 1,
  marzo: 2,
  mar: 2,
  abril: 3,
  abr: 3,
  mayo: 4,
  may: 4,
  junio: 5,
  jun: 5,
  julio: 6,
  jul: 6,
  agosto: 7,
  ago: 7,
  septiembre: 8,
  sep: 8,
  sept: 8,
  octubre: 9,
  oct: 9,
  noviembre: 10,
  nov: 10,
  diciembre: 11,
  dic: 11,
};

const parseCalloutDateTimeMs = (rawDate?: string, rawTime?: string): number | null => {
  if (!rawDate) return null;
  const trimmed = rawDate.trim();
  const hmMatch = (rawTime || '').match(/(\d{1,2}):(\d{2})/);
  const hh = hmMatch ? Number(hmMatch[1]) : 12;
  const mm = hmMatch ? Number(hmMatch[2]) : 0;

  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]), hh, mm, 0, 0).getTime();
  }
  const dmyMatch = trimmed.match(/(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
  if (dmyMatch) {
    return new Date(Number(dmyMatch[3]), Number(dmyMatch[2]) - 1, Number(dmyMatch[1]), hh, mm, 0, 0).getTime();
  }
  const normalized = trimmed
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\./g, ' ');
  const textMatch = normalized.match(/(\d{1,2})\s+(?:de\s+)?([a-z]+)\s+(?:de\s+)?(\d{4})/);
  if (textMatch) {
    const mon = SPANISH_MONTH_INDEX[textMatch[2]];
    if (mon !== undefined) {
      return new Date(Number(textMatch[3]), mon, Number(textMatch[1]), hh, mm, 0, 0).getTime();
    }
  }
  return null;
};

const resolveCalloutStatus = (
  call: Pick<MatchCallout, 'date' | 'time' | 'status'>,
  nowMs = Date.now()
): 'upcoming' | 'finished' => {
  const startMs = parseCalloutDateTimeMs(call.date, call.time);
  if (startMs !== null) {
    return startMs + 2 * 60 * 60 * 1000 <= nowMs ? 'finished' : 'upcoming';
  }
  return call.status;
};

const compareCalloutsAsc = (a: MatchCallout, b: MatchCallout): number => {
  const aMs = parseCalloutDateTimeMs(a.date, a.time) ?? Number.MAX_SAFE_INTEGER;
  const bMs = parseCalloutDateTimeMs(b.date, b.time) ?? Number.MAX_SAFE_INTEGER;
  return aMs - bMs;
};

const formatCountLabel = (count: number, singular: string, plural: string): string =>
  `${count} ${count === 1 ? singular : plural}`;

const TeamPlayerAvatar: React.FC<{
  player?: Pick<TeamPlayer, 'name' | 'avatar'>;
  name: string;
  sizeClass?: string;
  ringClass?: string;
}> = ({ player, name, sizeClass = 'w-7 h-7', ringClass = 'ring-2 ring-white dark:ring-[#0E2239]' }) => {
  const [hasError, setHasError] = useState(false);
  const displayName = player?.name || name;

  if (!player?.avatar || hasError) {
    return (
      <span
        title={displayName}
        className={`${sizeClass} ${ringClass} rounded-full bg-[#0B1A2D] dark:bg-[#1A314D] text-[#B7F229] dark:text-white text-[10px] font-bold inline-flex items-center justify-center shrink-0 select-none`}
      >
        {getInitials(displayName)}
      </span>
    );
  }

  return (
    <img
      src={player.avatar}
      alt={displayName}
      title={displayName}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`${sizeClass} ${ringClass} rounded-full object-cover object-top shrink-0 bg-slate-200 dark:bg-[#1A314D]`}
    />
  );
};

const resolvePlayerFromShortLabel = (
  shortLabel: string,
  players: TeamPlayer[]
): TeamPlayer | undefined => {
  const cleaned = shortLabel.trim().toLowerCase().replace(/\./g, '');
  if (!cleaned) return undefined;
  const parts = cleaned.split(/\s+/);
  if (parts.length < 2) {
    return players.find((p) => p.name.toLowerCase().includes(cleaned));
  }
  const initial = parts[0][0];
  const lastName = parts.slice(1).join(' ');
  const exactMatch = players.find((p) => {
    const pParts = p.name.toLowerCase().split(/\s+/);
    const pInitial = pParts[0]?.[0];
    const pLast = pParts.slice(1).join(' ');
    return pInitial === initial && pLast === lastName;
  });
  if (exactMatch) return exactMatch;
  return players.find((p) => p.name.toLowerCase().includes(lastName));
};

const getPairPlayers = (pairLabel: string, players: TeamPlayer[]): { name: string; player?: TeamPlayer }[] =>
  pairLabel
    .split('/')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((name) => ({
      name,
      player: resolvePlayerFromShortLabel(name, players),
    }));

const computeMatchAggregateResult = (match: CompetitionMatch): string | undefined => {
  if (!match.pairs || match.pairs.length === 0) return match.result;
  let ourWins = 0;
  let rivalWins = 0;
  for (const pair of match.pairs) {
    if (typeof pair.isWon === 'boolean') {
      if (pair.isWon) ourWins += 1;
      else rivalWins += 1;
      continue;
    }
    const sets = (pair.result || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    let ourSets = 0;
    let rivalSets = 0;
    for (const setScore of sets) {
      const parsed = setScore.match(/^(\d+)\s*-\s*(\d+)/);
      if (!parsed) continue;
      const g1 = Number(parsed[1]);
      const g2 = Number(parsed[2]);
      if (g1 > g2) ourSets += 1;
      else if (g2 > g1) rivalSets += 1;
    }
    if (ourSets > rivalSets) ourWins += 1;
    else if (rivalSets > ourSets) rivalWins += 1;
  }
  return match.isHome ? `${ourWins} - ${rivalWins}` : `${rivalWins} - ${ourWins}`;
};

export interface TeamPlayer {
  id: string;
  name: string;
  level: number;
  position: 'Drive' | 'Revés' | 'Ambas';
  isCaptain?: boolean;
  phone?: string;
  avatar?: string;
  federationLicense?: string;
}

export interface MatchCallout {
  id: string;
  rivalClub: string;
  rivalTeam: string;
  date: string;
  time: string;
  address: string;
  mapCoordinates: string;
  competition: string;
  status: 'upcoming' | 'finished';
  attendance: {
    playerId: string;
    playerName: string;
    status: 'confirmed' | 'doubt' | 'declined';
  }[];
}

export interface TeamTraining {
  id: string;
  day: string;
  time: string;
  courtName: string;
  focus: string;
  positionMode?: 'fixed' | 'recommended';
}

export interface TeamStanding {
  position: number;
  teamName: string;
  isOurClub?: boolean;
  played: number;
  won: number;
  lost: number;
  points: number;
  setsWon: number;
  setsLost: number;
  setsDiff: string;
}

export interface CompetitionMatch {
  id: string;
  round: string;
  date: string;
  time: string;
  homeTeam: string;
  awayTeam: string;
  isHome: boolean;
  court: string;
  location: string;
  mapCoordinates?: string;
  status: 'played' | 'scheduled' | 'live';
  result?: string;
  pairs?: {
    pairNumber: number;
    ourPair: string;
    rivalPair: string;
    result: string;
    isWon?: boolean;
  }[];
}

export interface TeamCompetition {
  id: string;
  type: 'native' | 'external';
  name: string;
  tournamentId?: string;
  url?: string;
  organizer?: string;
  season?: string;
  statusLabel?: string;
}

const normalizePersonName = (name?: string): string => (name || '').trim().toLowerCase();

const isPersonInRoster = (team: ClubTeamFull, personName?: string): boolean => {
  const target = normalizePersonName(personName);
  if (!target || target === 'sin asignar') return false;
  return team.players.some((p) => normalizePersonName(p.name) === target);
};

const sanitizeExternalUrl = (raw: string): string | null => {
  const trimmed = (raw || '').trim();
  if (!trimmed) return null;
  const candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
};

const getDomainLabel = (rawUrl?: string): string => {
  const safe = rawUrl ? sanitizeExternalUrl(rawUrl) : null;
  if (!safe) return '';
  try {
    return new URL(safe).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
};

const openExternalCompetitionUrl = (
  event: React.MouseEvent<HTMLAnchorElement>,
  url: string
) => {
  event.stopPropagation();
  if (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  ) {
    return;
  }
  event.preventDefault();
  if (typeof window !== 'undefined') {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
};

export interface ClubTeamFull {
  id: string;
  name: string;
  category: string;
  gender: 'masculino' | 'femenino' | 'mixto';
  ageGroup: 'absoluto' | 'veteranos' | 'menores';
  venueId?: string;
  venueName?: string;
  photoUrl?: string;
  captainName: string;
  coachName: string;
  coachSpecialty?: string;
  coachPhone?: string;
  tacticalStyle?: string;
  players: TeamPlayer[];
  callouts: MatchCallout[];
  trainings: TeamTraining[];
  standings?: TeamStanding[];
  matches?: CompetitionMatch[];
  competitions?: TeamCompetition[];
  updatedAt: string;
}

const INITIAL_TEAMS: ClubTeamFull[] = [
  {
    id: 'team-1',
    name: 'Pádel San Mateo — 1ª Categoría Masculina A',
    category: '1ª Categoría FGP',
    gender: 'masculino',
    ageGroup: 'absoluto',
    venueId: 'venue-san-mateo',
    venueName: 'Sede Narón · San Mateo',
    photoUrl: 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=800&q=80',
    captainName: 'Carlos Méndez',
    coachName: 'Mateo Varela',
    coachSpecialty: 'Alta Competición FIP & FGP',
    coachPhone: '+34 600 11 22 33',
    tacticalStyle: 'Presión alta en red, transición rápida desde fondo y juego agresivo por el centro.',
    updatedAt: formatDateDdMmYyyy(getRelativeIsoDate(-2)),
    players: [
      { id: 'p1', name: 'Carlos Méndez', level: 3.85, position: 'Revés', isCaptain: true, phone: '+34 611 22 33 44', avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&q=80', federationLicense: 'GA-9924-M' },
      { id: 'p2', name: 'Diego Soto', level: 3.9, position: 'Drive', phone: '+34 622 33 44 55', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80', federationLicense: 'GA-8831-M' },
      { id: 'p4', name: 'Javier Fraga', level: 4.1, position: 'Ambas', phone: '+34 644 55 66 77', avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&q=80', federationLicense: 'GA-7712-M' },
      { id: 'p5', name: 'Rubén Loureiro', level: 4.5, position: 'Revés', phone: '+34 666 77 88 99', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80', federationLicense: 'GA-6540-M' },
      { id: 'p6', name: 'David Castro', level: 4.1, position: 'Drive', phone: '+34 677 88 99 00', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&q=80', federationLicense: 'GA-5421-M' },
      { id: 'p7', name: 'Marcos Varela', level: 4.25, position: 'Drive', phone: '+34 655 88 99 11', avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=150&q=80', federationLicense: 'GA-4310-M' },
      { id: 'p8', name: 'Alejandro Ramos', level: 4.0, position: 'Revés', phone: '+34 644 33 22 11', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80', federationLicense: 'GA-3290-M' },
    ],
    callouts: [
      {
        id: 'cal-1',
        rivalClub: 'Club Pádel Coruña Indoor',
        rivalTeam: 'Pádel Coruña Pro A',
        date: (() => {
          const iso = getRelativeIsoDate(4);
          const [y, m, d] = iso.split('-').map(Number);
          const dt = new Date(y, m - 1, d);
          const wd = dt.toLocaleDateString('es-ES', { weekday: 'long' });
          const mon = dt.toLocaleDateString('es-ES', { month: 'long' }).toLowerCase();
          return `${wd.charAt(0).toUpperCase() + wd.slice(1)} ${d} ${mon} ${y}`;
        })(),
        time: '11:00',
        address: 'Rúa Severo Ochoa 24, Polígono A Grela, 15008 A Coruña',
        mapCoordinates: '43.3551,-8.4239',
        competition: 'Liga Gallega FGP — 1ª Categoría (Jornada 4)',
        status: 'upcoming',
        attendance: [
          { playerId: 'p1', playerName: 'Carlos Méndez', status: 'confirmed' },
          { playerId: 'p2', playerName: 'Diego Soto', status: 'confirmed' },
          { playerId: 'p4', playerName: 'Javier Fraga', status: 'doubt' },
          { playerId: 'p5', playerName: 'Rubén Loureiro', status: 'confirmed' },
          { playerId: 'p6', playerName: 'David Castro', status: 'declined' },
          { playerId: 'p7', playerName: 'Marcos Varela', status: 'confirmed' },
          { playerId: 'p8', playerName: 'Alejandro Ramos', status: 'confirmed' },
        ],
      },
    ],
    trainings: [
      { id: 'tr-1', day: 'Martes', time: '20:30 - 22:00', courtName: 'Pista 1 Panorámica Pro', focus: 'Transición defensa-ataque y salidas de pared con bola rápida' },
      { id: 'tr-2', day: 'Jueves', time: '20:30 - 22:00', courtName: 'Pista 2 Panorámica', focus: 'Defensa de dobles, bloqueo de remate rival y puntos bajo presión (Tie-Break)' },
    ],
    standings: [
      { position: 1, teamName: 'Pádel San Mateo A', isOurClub: true, played: 3, won: 3, lost: 0, points: 9, setsWon: 14, setsLost: 2, setsDiff: '+12' },
      { position: 2, teamName: 'Pádel Coruña Pro A', isOurClub: false, played: 3, won: 2, lost: 1, points: 6, setsWon: 10, setsLost: 5, setsDiff: '+5' },
      { position: 3, teamName: 'Squash Santiago Pádel', isOurClub: false, played: 3, won: 2, lost: 1, points: 6, setsWon: 9, setsLost: 6, setsDiff: '+3' },
      { position: 4, teamName: 'Ferrol Pádel Club 1ª', isOurClub: false, played: 3, won: 1, lost: 2, points: 3, setsWon: 6, setsLost: 10, setsDiff: '-4' },
      { position: 5, teamName: 'Club Tenis Coruña Pádel', isOurClub: false, played: 3, won: 1, lost: 2, points: 3, setsWon: 5, setsLost: 11, setsDiff: '-6' },
      { position: 6, teamName: 'Indoor Vigo Pádel Team', isOurClub: false, played: 3, won: 0, lost: 3, points: 0, setsWon: 2, setsLost: 12, setsDiff: '-10' },
    ],
    matches: [
      {
        id: 'mat-1',
        round: 'Jornada 1',
        date: (() => {
          const iso = getRelativeIsoDate(-21);
          const [y, m, d] = iso.split('-').map(Number);
          const dt = new Date(y, m - 1, d);
          const mon = dt.toLocaleDateString('es-ES', { month: 'short' }).toLowerCase().replace('.', '');
          return `${String(d).padStart(2, '0')} ${mon} ${y}`;
        })(),
        time: '11:00',
        homeTeam: 'Pádel San Mateo A',
        awayTeam: 'Club Tenis Coruña Pádel',
        isHome: true,
        court: 'Pistas 1 & Panorámica',
        location: 'Sede Narón · Pádel San Mateo',
        status: 'played',
        result: '3 - 0',
        pairs: [
          { pairNumber: 1, ourPair: 'M. Varela / C. Méndez', rivalPair: 'A. Rey / P. Piñeiro', result: '6-2, 6-4', isWon: true },
          { pairNumber: 2, ourPair: 'D. Soto / R. Loureiro', rivalPair: 'J. Seoane / B. Caride', result: '6-3, 7-5', isWon: true },
          { pairNumber: 3, ourPair: 'J. Fraga / D. Castro', rivalPair: 'G. Nogueira / M. Díaz', result: '6-1, 6-2', isWon: true },
        ],
      },
      {
        id: 'mat-2',
        round: 'Jornada 2',
        date: (() => {
          const iso = getRelativeIsoDate(-14);
          const [y, m, d] = iso.split('-').map(Number);
          const dt = new Date(y, m - 1, d);
          const mon = dt.toLocaleDateString('es-ES', { month: 'short' }).toLowerCase().replace('.', '');
          return `${String(d).padStart(2, '0')} ${mon} ${y}`;
        })(),
        time: '12:00',
        homeTeam: 'Squash Santiago Pádel',
        awayTeam: 'Pádel San Mateo A',
        isHome: false,
        court: 'Pista 3 Cubierta',
        location: 'Rúa do Restollal 48, Santiago de Compostela',
        status: 'played',
        result: '1 - 2',
        pairs: [
          { pairNumber: 1, ourPair: 'M. Varela / D. Soto', rivalPair: 'T. Conde / X. Ramos', result: '6-4, 6-3', isWon: true },
          { pairNumber: 2, ourPair: 'C. Méndez / J. Fraga', rivalPair: 'E. Vidal / L. Bouza', result: '4-6, 5-7', isWon: false },
          { pairNumber: 3, ourPair: 'R. Loureiro / M. Varela', rivalPair: 'C. Lema / A. Pose', result: '6-3, 6-2', isWon: true },
        ],
      },
      {
        id: 'mat-3',
        round: 'Jornada 3',
        date: (() => {
          const iso = getRelativeIsoDate(-7);
          const [y, m, d] = iso.split('-').map(Number);
          const dt = new Date(y, m - 1, d);
          const mon = dt.toLocaleDateString('es-ES', { month: 'short' }).toLowerCase().replace('.', '');
          return `${String(d).padStart(2, '0')} ${mon} ${y}`;
        })(),
        time: '18:00',
        homeTeam: 'Pádel San Mateo A',
        awayTeam: 'Ferrol Pádel Club 1ª',
        isHome: true,
        court: 'Pistas 1 y 2',
        location: 'Sede Narón · Pádel San Mateo',
        status: 'played',
        result: '3 - 0',
        pairs: [
          { pairNumber: 1, ourPair: 'M. Varela / C. Méndez', rivalPair: 'O. Bello / R. Pena', result: '6-1, 6-3', isWon: true },
          { pairNumber: 2, ourPair: 'D. Soto / M. Varela', rivalPair: 'I. Lago / S. Barbeito', result: '6-2, 6-4', isWon: true },
          { pairNumber: 3, ourPair: 'R. Loureiro / J. Fraga', rivalPair: 'P. Sueiras / F. Dopico', result: '7-6, 6-3', isWon: true },
        ],
      },
      {
        id: 'mat-4',
        round: 'Jornada 4',
        date: (() => {
          const iso = getRelativeIsoDate(4);
          const [y, m, d] = iso.split('-').map(Number);
          const dt = new Date(y, m - 1, d);
          const mon = dt.toLocaleDateString('es-ES', { month: 'short' }).toLowerCase().replace('.', '');
          return `${String(d).padStart(2, '0')} ${mon} ${y}`;
        })(),
        time: '11:00',
        homeTeam: 'Pádel Coruña Pro A',
        awayTeam: 'Pádel San Mateo A',
        isHome: false,
        court: 'Pista 1 A Grela',
        location: 'Rúa Severo Ochoa 24, Polígono A Grela, 15008 A Coruña',
        mapCoordinates: '43.3551,-8.4239',
        status: 'scheduled',
      },
      {
        id: 'mat-5',
        round: 'Jornada 5',
        date: (() => {
          const iso = getRelativeIsoDate(11);
          const [y, m, d] = iso.split('-').map(Number);
          const dt = new Date(y, m - 1, d);
          const mon = dt.toLocaleDateString('es-ES', { month: 'short' }).toLowerCase().replace('.', '');
          return `${String(d).padStart(2, '0')} ${mon} ${y}`;
        })(),
        time: '17:30',
        homeTeam: 'Pádel San Mateo A',
        awayTeam: 'Indoor Vigo Pádel Team',
        isHome: true,
        court: 'Pista 1 Panorámica Pro',
        location: 'Sede Narón · Pádel San Mateo',
        status: 'scheduled',
      },
    ],
    competitions: [
      {
        id: 'comp-t1-nat-1',
        type: 'native',
        name: 'Liga Interclubes por Equipos Galicia',
        tournamentId: 't-2027-09',
        organizer: 'Setmio · Club San Mateo',
        season: '2026/27',
        statusLabel: 'En curso',
      },
      {
        id: 'comp-t1-ext-1',
        type: 'external',
        name: 'Liga Gallega de Pádel · 1ª Categoría',
        url: 'https://www.fgpadel.com/',
        organizer: 'Federación Galega de Pádel',
        season: '2026/27',
        statusLabel: 'Oficial FGP',
      },
    ],
  },
  {
    id: 'team-2',
    name: 'Pádel San Mateo — 2ª División Femenina',
    category: '2ª División FGP',
    gender: 'femenino',
    ageGroup: 'absoluto',
    venueId: 'venue-san-mateo',
    venueName: 'Sede Narón · San Mateo',
    photoUrl: 'https://images.unsplash.com/photo-1599586120429-48281b6f0ece?auto=format&fit=crop&w=800&q=80',
    captainName: 'Ana Belén Vázquez',
    coachName: 'Laura Senra',
    coachSpecialty: 'Técnica de Defensa & Dobles Femeninos',
    coachPhone: '+34 655 44 33 22',
    tacticalStyle: 'Juego de fondo paciente, bolas globadas profundas a la esquina y definición en red.',
    updatedAt: formatDateDdMmYyyy(getRelativeIsoDate(-4)),
    players: [
      { id: 'p201', name: 'Ana Belén Vázquez', level: 3.2, position: 'Drive', isCaptain: true, phone: '+34 633 44 55 66', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80', federationLicense: 'GA-7819-F' },
      { id: 'p202', name: 'Elena Permuy', level: 2.75, position: 'Drive', phone: '+34 655 66 77 88', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80', federationLicense: 'GA-6512-F' },
      { id: 'p203', name: 'Laura Senra', level: 5.0, position: 'Revés', phone: '+34 655 44 33 22', avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80', federationLicense: 'GA-2190-F' },
      { id: 'p204', name: 'Rosa Carballo', level: 4.5, position: 'Revés', phone: '+34 633 11 44 22', avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80', federationLicense: 'GA-4309-F' },
      { id: 'p205', name: 'Patricia Romero', level: 3.5, position: 'Ambas', phone: '+34 622 11 88 44', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80', federationLicense: 'GA-5429-F' },
    ],
    callouts: [
      {
        id: 'cal-2',
        rivalClub: 'Ferrol Pádel Club',
        rivalTeam: 'Ferrol Pádel Femenino',
        date: (() => {
          const iso = getRelativeIsoDate(3);
          const [y, m, d] = iso.split('-').map(Number);
          const dt = new Date(y, m - 1, d);
          const wd = dt.toLocaleDateString('es-ES', { weekday: 'long' });
          const mon = dt.toLocaleDateString('es-ES', { month: 'long' }).toLowerCase();
          return `${wd.charAt(0).toUpperCase() + wd.slice(1)} ${d} ${mon} ${y}`;
        })(),
        time: '17:00',
        address: 'Camiño da Malata s/n, 15405 Ferrol',
        mapCoordinates: '43.4900,-8.2400',
        competition: 'Liga Interclubes Ferrolterra',
        status: 'upcoming',
        attendance: [
          { playerId: 'p201', playerName: 'Ana Belén Vázquez', status: 'confirmed' },
          { playerId: 'p202', playerName: 'Elena Permuy', status: 'confirmed' },
          { playerId: 'p203', playerName: 'Laura Senra', status: 'confirmed' },
          { playerId: 'p204', playerName: 'Rosa Carballo', status: 'confirmed' },
          { playerId: 'p205', playerName: 'Patricia Romero', status: 'doubt' },
        ],
      },
    ],
    trainings: [
      { id: 'tr-201', day: 'Miércoles', time: '19:30 - 21:00', courtName: 'Pista 3 Indoor Pro', focus: 'Bandejas profundas y posicionamiento táctico en pared' },
    ],
    standings: [
      { position: 1, teamName: 'Ferrol Pádel Femenino', isOurClub: false, played: 2, won: 2, lost: 0, points: 6, setsWon: 8, setsLost: 2, setsDiff: '+6' },
      { position: 2, teamName: 'Pádel San Mateo Fem', isOurClub: true, played: 2, won: 2, lost: 0, points: 6, setsWon: 7, setsLost: 3, setsDiff: '+4' },
      { position: 3, teamName: 'Club Marítimo Oza', isOurClub: false, played: 2, won: 1, lost: 1, points: 3, setsWon: 5, setsLost: 5, setsDiff: '0' },
      { position: 4, teamName: 'Pádel Narón Fem B', isOurClub: false, played: 2, won: 0, lost: 2, points: 0, setsWon: 1, setsLost: 8, setsDiff: '-7' },
    ],
    matches: [
      {
        id: 'mat-f1',
        round: 'Jornada 1',
        date: (() => {
          const iso = getRelativeIsoDate(-14);
          const [y, m, d] = iso.split('-').map(Number);
          const dt = new Date(y, m - 1, d);
          const mon = dt.toLocaleDateString('es-ES', { month: 'short' }).toLowerCase().replace('.', '');
          return `${String(d).padStart(2, '0')} ${mon} ${y}`;
        })(),
        time: '10:00',
        homeTeam: 'Pádel San Mateo Fem',
        awayTeam: 'Pádel Narón Fem B',
        isHome: true,
        court: 'Pista 3',
        location: 'Sede Narón · Pádel San Mateo',
        status: 'played',
        result: '4 - 1',
      },
      {
        id: 'mat-f2',
        round: 'Jornada 2',
        date: (() => {
          const iso = getRelativeIsoDate(-7);
          const [y, m, d] = iso.split('-').map(Number);
          const dt = new Date(y, m - 1, d);
          const mon = dt.toLocaleDateString('es-ES', { month: 'short' }).toLowerCase().replace('.', '');
          return `${String(d).padStart(2, '0')} ${mon} ${y}`;
        })(),
        time: '12:00',
        homeTeam: 'Club Marítimo Oza',
        awayTeam: 'Pádel San Mateo Fem',
        isHome: false,
        court: 'Pista 1 Oza',
        location: 'Paseo Marítimo Oza, A Coruña',
        status: 'played',
        result: '2 - 3',
      },
    ],
    competitions: [
      {
        id: 'comp-t2-nat-1',
        type: 'native',
        name: 'I Open Invierno Pádel San Mateo',
        tournamentId: 't-2027-01',
        organizer: 'Setmio · Club San Mateo',
        season: '2026/27',
        statusLabel: 'Inscripciones',
      },
      {
        id: 'comp-t2-ext-1',
        type: 'external',
        name: 'Liga Interclubes Ferrolterra Femenina',
        url: 'https://www.padelfederacion.es/',
        organizer: 'FEP · Delegación Ferrol',
        season: '2026/27',
        statusLabel: 'En curso',
      },
    ],
  },
  {
    id: 'team-3',
    name: 'Pádel San Mateo — Veteranos +40 Masculino',
    category: 'Liga Veteranos +40',
    gender: 'masculino',
    ageGroup: 'veteranos',
    venueId: 'venue-coruna',
    venueName: 'Sede A Coruña · Matogrande',
    photoUrl: 'https://images.unsplash.com/photo-1526676037777-05a232554f77?auto=format&fit=crop&w=800&q=80',
    captainName: 'Marcos Blanco',
    coachName: 'Mateo Varela',
    coachSpecialty: 'Estrategia Veteranos & Control de Juego',
    coachPhone: '+34 600 11 22 33',
    tacticalStyle: 'Puntos largos con mínimo error no forzado, juego al cuerpo y voleas anguladas.',
    updatedAt: formatDateDdMmYyyy(getRelativeIsoDate(-6)),
    players: [
      { id: 'p301', name: 'Marcos Blanco', level: 4.3, position: 'Revés', isCaptain: true, phone: '+34 688 99 00 11', federationLicense: 'GA-1102-V' },
      { id: 'p302', name: 'Sergio Ramos', level: 4.5, position: 'Drive', phone: '+34 699 00 11 22', federationLicense: 'GA-2204-V' },
      { id: 'p303', name: 'Alberto Morales', level: 4.0, position: 'Ambas', phone: '+34 600 22 33 44', federationLicense: 'GA-3305-V' },
      { id: 'p304', name: 'Joaquín Paz', level: 3.9, position: 'Drive', phone: '+34 611 77 88 99', federationLicense: 'GA-4406-V' },
    ],
    callouts: [],
    trainings: [
      { id: 'tr-301', day: 'Viernes', time: '19:00 - 20:30', courtName: 'Pista 4 Cubierta', focus: 'Estrategia de desgaste, colocación de volea y defensa de pared lateral' },
    ],
    standings: [
      { position: 1, teamName: 'Pádel San Mateo +40', isOurClub: true, played: 1, won: 1, lost: 0, points: 3, setsWon: 4, setsLost: 1, setsDiff: '+3' },
      { position: 2, teamName: 'Veteranos Ferrolterra', isOurClub: false, played: 1, won: 1, lost: 0, points: 3, setsWon: 3, setsLost: 2, setsDiff: '+1' },
      { position: 3, teamName: 'Betanzos Padel Master', isOurClub: false, played: 1, won: 0, lost: 1, points: 0, setsWon: 2, setsLost: 3, setsDiff: '-1' },
    ],
    matches: [
      {
        id: 'mat-v1',
        round: 'Jornada 1',
        date: (() => {
          const iso = getRelativeIsoDate(-8);
          const [y, m, d] = iso.split('-').map(Number);
          const dt = new Date(y, m - 1, d);
          const mon = dt.toLocaleDateString('es-ES', { month: 'short' }).toLowerCase().replace('.', '');
          return `${String(d).padStart(2, '0')} ${mon} ${y}`;
        })(),
        time: '19:00',
        homeTeam: 'Pádel San Mateo +40',
        awayTeam: 'Betanzos Padel Master',
        isHome: true,
        court: 'Pista 4',
        location: 'Sede Narón · Pádel San Mateo',
        status: 'played',
        result: '4 - 1',
      },
    ],
    competitions: [
      {
        id: 'comp-t3-nat-1',
        type: 'native',
        name: 'Liga Regular Veteranos +40 Tambre',
        tournamentId: 't-2027-05',
        organizer: 'Setmio · Sede Santiago',
        season: '2026/27',
        statusLabel: 'En curso',
      },
      {
        id: 'comp-t3-ext-1',
        type: 'external',
        name: 'Circuito Gallego Veteranos +40',
        url: 'https://www.fgpadel.com/',
        organizer: 'Federación Galega de Pádel',
        season: '2026',
        statusLabel: 'Oficial FGP',
      },
    ],
  },
  {
    id: 'team-4',
    name: 'Pádel San Mateo Santiago',
    category: '2ª Categoría FGP',
    gender: 'mixto',
    ageGroup: 'absoluto',
    venueId: 'venue-santiago',
    venueName: 'Sede Santiago',
    photoUrl: 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=800&q=80',
    captainName: 'Brais Quintana',
    coachName: 'Carmen Lago',
    coachSpecialty: 'Táctica de Parejas Mixtas & Transición',
    coachPhone: '+34 655 88 99 00',
    tacticalStyle: 'Juego dinámico en cruzado con cobertura rápida del centro y globos profundos.',
    updatedAt: formatDateDdMmYyyy(getRelativeIsoDate(-4)),
    players: [
      { id: 'p401', name: 'Brais Quintana', level: 4.2, position: 'Revés', isCaptain: true, phone: '+34 611 33 44 55', federationLicense: 'GA-5101-M' },
      { id: 'p402', name: 'Carla Noche', level: 3.6, position: 'Drive', phone: '+34 622 44 55 66', federationLicense: 'GA-5102-M' },
      { id: 'p403', name: 'Iván Gómez', level: 3.45, position: 'Drive', phone: '+34 633 55 66 77', federationLicense: 'GA-5103-M' },
      { id: 'p404', name: 'Nuria Blanco', level: 3.7, position: 'Ambas', phone: '+34 644 66 77 88', federationLicense: 'GA-5104-M' },
    ],
    callouts: [
      {
        id: 'cal-4',
        rivalClub: 'Compostela Pádel Indoor',
        rivalTeam: 'Compostela Mixto A',
        date: (() => {
          const iso = getRelativeIsoDate(5);
          const [y, m, d] = iso.split('-').map(Number);
          const dt = new Date(y, m - 1, d);
          const wd = dt.toLocaleDateString('es-ES', { weekday: 'long' });
          const mon = dt.toLocaleDateString('es-ES', { month: 'long' }).toLowerCase();
          return `${wd.charAt(0).toUpperCase() + wd.slice(1)} ${d} ${mon} ${y}`;
        })(),
        time: '18:30',
        address: 'Polígono do Tambre, Santiago de Compostela',
        mapCoordinates: '42.9056,-8.5284',
        competition: 'Liga Interclubes Santiago',
        status: 'upcoming',
        attendance: [
          { playerId: 'p401', playerName: 'Brais Quintana', status: 'confirmed' },
          { playerId: 'p402', playerName: 'Carla Noche', status: 'confirmed' },
          { playerId: 'p403', playerName: 'Iván Gómez', status: 'doubt' },
        ],
      },
    ],
    trainings: [
      { id: 'tr-401', day: 'Martes', time: '19:30 - 21:00', courtName: 'Pista 1 — Compostela Pro', focus: 'Sincronización de subida a red en parejas mixtas' },
    ],
    standings: [
      { position: 1, teamName: 'Pádel San Mateo Santiago', isOurClub: true, played: 2, won: 2, lost: 0, points: 6, setsWon: 7, setsLost: 2, setsDiff: '+5' },
      { position: 2, teamName: 'Compostela Pádel Indoor', isOurClub: false, played: 2, won: 1, lost: 1, points: 3, setsWon: 4, setsLost: 4, setsDiff: '0' },
    ],
    matches: [],
    competitions: [
      {
        id: 'comp-t4-nat-1',
        type: 'native',
        name: 'Open Santiago con Consolación',
        tournamentId: 't-2027-10',
        organizer: 'Setmio · Sede Santiago',
        season: '2026/27',
        statusLabel: 'Programada',
      },
      {
        id: 'comp-t4-ext-1',
        type: 'external',
        name: 'Liga Interclubes Santiago Mixto',
        url: 'https://www.fgpadel.com/',
        organizer: 'FGP · Zona Compostela',
        season: '2026/27',
        statusLabel: 'En curso',
      },
    ],
  },
  {
    id: 'team-5',
    name: 'Pádel San Mateo Vigo',
    category: '1ª Categoría Sur FGP',
    gender: 'masculino',
    ageGroup: 'absoluto',
    venueId: 'venue-vigo',
    venueName: 'Sede Vigo',
    photoUrl: 'https://images.unsplash.com/photo-1612534847738-b3af9bc31f0c?auto=format&fit=crop&w=800&q=80',
    captainName: 'Gonzalo Barreiro',
    coachName: 'Gonzalo Barreiro',
    coachSpecialty: 'Potencia en Red & Presión en Saque',
    coachPhone: '+34 666 99 00 11',
    tacticalStyle: 'Presión constante sobre la volea rival y definición agresiva por tres metros.',
    updatedAt: formatDateDdMmYyyy(getRelativeIsoDate(-4)),
    players: [
      { id: 'p501', name: 'Gonzalo Barreiro', level: 4.4, position: 'Revés', isCaptain: true, phone: '+34 666 99 00 11', federationLicense: 'GA-6101-V' },
      { id: 'p502', name: 'Lucas Piñeiro', level: 3.85, position: 'Ambas', phone: '+34 677 88 99 12', federationLicense: 'GA-6102-V' },
      { id: 'p503', name: 'Diego Soto', level: 3.9, position: 'Drive', phone: '+34 622 33 44 55', federationLicense: 'GA-6103-V' },
      { id: 'p504', name: 'Óscar Díaz', level: 4.1, position: 'Revés', phone: '+34 688 11 22 33', federationLicense: 'GA-6104-V' },
    ],
    callouts: [
      {
        id: 'cal-5',
        rivalClub: 'Rías Baixas Pádel Club',
        rivalTeam: 'Rías Baixas Pro A',
        date: (() => {
          const iso = getRelativeIsoDate(6);
          const [y, m, d] = iso.split('-').map(Number);
          const dt = new Date(y, m - 1, d);
          const wd = dt.toLocaleDateString('es-ES', { weekday: 'long' });
          const mon = dt.toLocaleDateString('es-ES', { month: 'long' }).toLowerCase();
          return `${wd.charAt(0).toUpperCase() + wd.slice(1)} ${d} ${mon} ${y}`;
        })(),
        time: '19:00',
        address: 'Av. de Samil 74, Vigo',
        mapCoordinates: '42.2096,-8.7745',
        competition: 'Liga Sur Galicia FGP',
        status: 'upcoming',
        attendance: [
          { playerId: 'p501', playerName: 'Gonzalo Barreiro', status: 'confirmed' },
          { playerId: 'p502', playerName: 'Lucas Piñeiro', status: 'confirmed' },
        ],
      },
    ],
    trainings: [
      { id: 'tr-501', day: 'Jueves', time: '20:00 - 21:30', courtName: 'Pista 1 — Rías Baixas Pro', focus: 'Juego aéreo y bloqueo rápido en red' },
    ],
    standings: [
      { position: 1, teamName: 'Pádel San Mateo Vigo', isOurClub: true, played: 2, won: 2, lost: 0, points: 6, setsWon: 8, setsLost: 2, setsDiff: '+6' },
      { position: 2, teamName: 'Rías Baixas Pádel Club', isOurClub: false, played: 2, won: 1, lost: 1, points: 3, setsWon: 5, setsLost: 4, setsDiff: '+1' },
    ],
    matches: [],
    competitions: [
      {
        id: 'comp-t5-nat-1',
        type: 'native',
        name: 'Copa Rías Baixas Grupos + Final',
        tournamentId: 't-2027-03',
        organizer: 'Setmio · Sede Vigo',
        season: '2026/27',
        statusLabel: 'En curso',
      },
      {
        id: 'comp-t5-ext-1',
        type: 'external',
        name: 'Liga Sur Galicia FGP',
        url: 'https://www.fgpadel.com/',
        organizer: 'Federación Galega de Pádel',
        season: '2026/27',
        statusLabel: 'Oficial FGP',
      },
    ],
  },
];

export const AdminTeams: React.FC = () => {
  const {
    currentUser,
    tournaments,
    triggerDemoToast,
    navigateToPlayerProfile,
    openTournamentDetail,
    pendingTeamDetail,
    clearPendingTeamDetail,
    venues,
    isMultiVenue,
    selectedVenueId,
    isConsolidatedView,
    courts,
    saveScrollSnapshot,
    consumeScrollSnapshot,
    adminLanguage,
  } = useApp();
  const tt = (key: string, params?: Record<string, string | number>) =>
    adminT(adminLanguage, key, params);

  const realVenues = (venues || []).filter((v) => v.id !== 'all');
  const isMultiVenueActive = Boolean(isMultiVenue) && realVenues.length > 1;
  const isAllVenues =
    !isMultiVenueActive || isConsolidatedView || !selectedVenueId || selectedVenueId === 'all';
  const effectiveVenueId =
    selectedVenueId && selectedVenueId !== 'all'
      ? selectedVenueId
      : realVenues[0]?.id || 'venue-san-mateo';

  const TEAMS_STORAGE_KEY = 'setmio_demo_teams_v9';

  const [teams, setTeams] = useState<ClubTeamFull[]>(() => {
    try {
      const todayKey = getTodayIso();
      const saved = localStorage.getItem(TEAMS_STORAGE_KEY);
      if (!saved) return INITIAL_TEAMS;
      const parsed = JSON.parse(saved) as { seedDate?: string; teams?: ClubTeamFull[] } | ClubTeamFull[];
      const isFreshEnvelope =
        parsed && !Array.isArray(parsed) && parsed.seedDate === todayKey && Array.isArray(parsed.teams);
      if (!isFreshEnvelope) return INITIAL_TEAMS;
      return parsed.teams!.map((team) => {
        const fallback = INITIAL_TEAMS.find((t) => t.id === team.id);
        const normalizedMatches = Array.isArray(team.matches)
          ? team.matches.map((m) => ({
              ...m,
              result: computeMatchAggregateResult(m),
            }))
          : team.matches;
        return {
          ...team,
          matches: normalizedMatches,
          competitions: Array.isArray(team.competitions)
            ? team.competitions
            : (fallback?.competitions ?? []),
        };
      });
    } catch {
      return INITIAL_TEAMS;
    }
  });

  type TeamDetailTab =
    | 'players'
    | 'standings'
    | 'competitions'
    | 'matches'
    | 'callouts'
    | 'trainings'
    | 'coaching';

  const validTeamTabs: TeamDetailTab[] = [
    'players',
    'standings',
    'competitions',
    'matches',
    'callouts',
    'trainings',
    'coaching',
  ];

  const [selectedTeam, setSelectedTeam] = useState<ClubTeamFull | null>(() => {
    if (typeof window === 'undefined') return null;
    const savedTeamId = window.history.state?.teamDetailId;
    if (typeof savedTeamId !== 'string' || !savedTeamId) return null;
    return teams.find((t) => t.id === savedTeamId) ?? null;
  });
  useScrollResetOnOpen(Boolean(selectedTeam));
  const [activeTeamTab, setActiveTeamTab] = useState<TeamDetailTab>(() => {
    if (typeof window === 'undefined') return 'players';
    const savedTab = window.history.state?.teamDetailTab;
    return validTeamTabs.includes(savedTab) ? savedTab : 'players';
  });
  const [search, setSearch] = useState('');
  const [filterGender, setFilterGender] = useState<'all' | 'masculino' | 'femenino' | 'mixto'>('all');
  const [filterAge, setFilterAge] = useState<'all' | 'absoluto' | 'veteranos' | 'menores'>('all');
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  // Modals
  const [isNewTeamModalOpen, setIsNewTeamModalOpen] = useState(false);
  const [isAddPlayerModalOpen, setIsAddPlayerModalOpen] = useState(false);
  const [isNewCalloutModalOpen, setIsNewCalloutModalOpen] = useState(false);
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);
  const [whatsAppCallout, setWhatsAppCallout] = useState<MatchCallout | null>(null);
  const [isNewTrainingModalOpen, setIsNewTrainingModalOpen] = useState(false);
  const [isAddExtCompModalOpen, setIsAddExtCompModalOpen] = useState(false);
  const [extCompForm, setExtCompForm] = useState({ name: '', url: '' });
  const [extCompError, setExtCompError] = useState<string | null>(null);
  const [selectedCalloutId, setSelectedCalloutId] = useState<string | null>(null);

  // Forms
  const createDefaultNewTeamForm = (venueId: string) => ({
    name: '',
    category: '1ª Categoría FGP',
    gender: 'masculino' as 'masculino' | 'femenino' | 'mixto',
    ageGroup: 'absoluto' as 'absoluto' | 'veteranos' | 'menores',
    venueId,
    captainName: '',
    captainPlays: false,
    coachName: 'Mateo Varela',
    coachPlays: false,
    initialPlayersText: '',
    photoUrl: 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=800&q=80',
  });

  const [newTeamForm, setNewTeamForm] = useState(() => createDefaultNewTeamForm(effectiveVenueId));

  const openNewTeamForm = () => {
    setNewTeamForm(createDefaultNewTeamForm(effectiveVenueId));
    setIsNewTeamModalOpen(true);
  };

  const [newPlayerForm, setNewPlayerForm] = useState({
    name: '',
    level: 3.5,
    position: 'Revés' as 'Drive' | 'Revés' | 'Ambas',
    phone: '',
    federationLicense: '',
    isCaptain: false,
  });

  const [newCalloutForm, setNewCalloutForm] = useState({
    rivalClub: 'Club Pádel Dársena',
    rivalTeam: 'Dársena Máster A',
    date: (() => {
      const iso = getRelativeIsoDate(7);
      const [y, m, d] = iso.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      const wd = dt.toLocaleDateString('es-ES', { weekday: 'long' });
      const mon = dt.toLocaleDateString('es-ES', { month: 'long' }).toLowerCase();
      return `${wd.charAt(0).toUpperCase() + wd.slice(1)} ${d} ${mon} ${y}`;
    })(),
    time: '11:30',
    address: 'Paseo Marítimo s/n, A Coruña',
    mapCoordinates: '43.3680,-8.4010',
    competition: 'Liga Gallega FGP — 1ª Categoría',
  });

  const [newTrainingForm, setNewTrainingForm] = useState({
    day: 'Miércoles',
    time: '20:00 - 21:30',
    courtName: 'Pista 1 Panorámica Pro',
    focus: 'Estrategia de ataque con remate x3 y salida de pared',
    positionMode: 'recommended' as 'fixed' | 'recommended',
  });

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(
        TEAMS_STORAGE_KEY,
        JSON.stringify({ seedDate: getTodayIso(), teams })
      );
    } catch {
      // Ignore local storage error
    }
  }, [teams]);

  // Sync active team detail & tab into history.state so reload/Back never loses them
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const currentState =
      window.history.state && typeof window.history.state === 'object'
        ? window.history.state
        : {};
    if (selectedTeam) {
      if (
        currentState.teamDetailId !== selectedTeam.id ||
        currentState.teamDetailTab !== activeTeamTab
      ) {
        window.history.replaceState(
          {
            ...currentState,
            teamDetailId: selectedTeam.id,
            teamDetailTab: activeTeamTab,
          },
          '',
          window.location.href
        );
      }
    } else if (currentState.teamDetailId || currentState.teamDetailTab) {
      const { teamDetailId: _ignoredId, teamDetailTab: _ignoredTab, ...rest } = currentState;
      window.history.replaceState(rest, '', window.location.href);
    }
  }, [selectedTeam?.id, activeTeamTab]);

  // Restore selected team when returning from a native competition detail
  useEffect(() => {
    if (!pendingTeamDetail) return;
    const found = teams.find((t) => t.id === pendingTeamDetail.teamId);
    if (found) {
      setSelectedTeam(found);
      if (pendingTeamDetail.tab === 'competitions') {
        setActiveTeamTab('competitions');
      }
    }
    clearPendingTeamDetail();
  }, [pendingTeamDetail, teams, clearPendingTeamDetail]);

  // Keep selectedTeam synced with teams state
  useEffect(() => {
    if (selectedTeam) {
      const refreshed = teams.find((t) => t.id === selectedTeam.id);
      if (refreshed) {
        setSelectedTeam(refreshed);
      }
    }
  }, [teams]);

  // Handle Create Team
  const handleCreateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamForm.name.trim()) return;

    const trimmedCaptain = newTeamForm.captainName.trim();
    const trimmedCoach = newTeamForm.coachName.trim();
    const captainNorm = normalizePersonName(trimmedCaptain);
    const coachNorm = normalizePersonName(trimmedCoach);

    const parsedPlayers: TeamPlayer[] = newTeamForm.initialPlayersText
      .split('\n')
      .map((p) => p.trim())
      .filter(Boolean)
      .map((name, idx) => ({
        id: `pl-${Date.now()}-${idx}`,
        name,
        level: 3.5,
        position: 'Ambas',
        isCaptain: Boolean(captainNorm) && normalizePersonName(name) === captainNorm,
      }));

    if (
      newTeamForm.captainPlays &&
      trimmedCaptain &&
      !parsedPlayers.some((p) => normalizePersonName(p.name) === captainNorm)
    ) {
      parsedPlayers.unshift({
        id: `pl-${Date.now()}-cap`,
        name: trimmedCaptain,
        level: 4.0,
        position: 'Revés',
        isCaptain: true,
      });
    }

    if (
      newTeamForm.coachPlays &&
      trimmedCoach &&
      !parsedPlayers.some((p) => normalizePersonName(p.name) === coachNorm)
    ) {
      parsedPlayers.push({
        id: `pl-${Date.now()}-coach`,
        name: trimmedCoach,
        level: 4.5,
        position: 'Ambas',
        isCaptain: Boolean(captainNorm) && coachNorm === captainNorm,
      });
    }

    const created: ClubTeamFull = {
      id: `team-${Date.now()}`,
      name: newTeamForm.name.trim(),
      category: newTeamForm.category.trim() || 'Liga Local',
      gender: newTeamForm.gender,
      ageGroup: newTeamForm.ageGroup,
      venueId: newTeamForm.venueId,
      venueName: venues?.find((v) => v.id === newTeamForm.venueId)?.name || realVenues[0]?.name || 'Sede Narón',
      photoUrl: newTeamForm.photoUrl || 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=800&q=80',
      captainName: trimmedCaptain || 'Sin asignar',
      coachName: trimmedCoach || 'Sin asignar',
      coachSpecialty: 'Entrenador de Equipo Federado',
      coachPhone: '+34 600 11 22 33',
      tacticalStyle: 'Juego equilibrado con enfoque en regularidad y transición rápida a la red.',
      players: parsedPlayers,
      callouts: [],
      trainings: [
        {
          id: `tr-${Date.now()}`,
          day: 'Miércoles',
          time: '20:00 - 21:30',
          courtName: 'Pista 1 Panorámica Pro',
          focus: 'Preparación táctica de competición',
        },
      ],
      standings: [
        { position: 1, teamName: newTeamForm.name.trim(), isOurClub: true, played: 0, won: 0, lost: 0, points: 0, setsWon: 0, setsLost: 0, setsDiff: '0' },
      ],
      matches: [],
      competitions: [],
      updatedAt: new Date().toLocaleDateString('es-ES'),
    };

    setTeams((prev) => [created, ...prev]);
    setIsNewTeamModalOpen(false);
    triggerDemoToast(
      tt('teams.toast.teamCreatedTitle'),
      tt('teams.toast.teamCreatedDesc', { name: created.name }),
      'success'
    );
  };

  // Handle Add External Competition
  const handleAddExternalCompetition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeam) return;

    const cleanName = extCompForm.name.trim();
    const safeUrl = sanitizeExternalUrl(extCompForm.url);

    if (!cleanName) {
      setExtCompError(tt('teams.cp.errName'));
      return;
    }
    if (!safeUrl) {
      setExtCompError(tt('teams.cp.errUrl'));
      return;
    }

    const newComp: TeamCompetition = {
      id: `comp-ext-${Date.now()}`,
      type: 'external',
      name: cleanName,
      url: safeUrl,
    };

    setTeams((prev) =>
      prev.map((team) =>
        team.id === selectedTeam.id
          ? { ...team, competitions: [...(team.competitions ?? []), newComp] }
          : team
      )
    );
    setExtCompForm({ name: '', url: '' });
    setExtCompError(null);
    setIsAddExtCompModalOpen(false);
    triggerDemoToast(
      tt('teams.toast.extCompTitle'),
      tt('teams.toast.extCompDesc', { name: cleanName }),
      'success'
    );
  };

  // Handle Create Training Session
  const handleCreateTraining = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeam) return;

    const newTr: TeamTraining = {
      id: `tr-${Date.now()}`,
      day: newTrainingForm.day,
      time: newTrainingForm.time,
      courtName: newTrainingForm.courtName,
      focus: newTrainingForm.focus.trim() || 'Sesión técnico-táctica de equipo',
      positionMode: newTrainingForm.positionMode,
    };

    const updated = teams.map((team) => {
      if (team.id !== selectedTeam.id) return team;
      return {
        ...team,
        trainings: [newTr, ...team.trainings],
      };
    });

    setTeams(updated);
    setIsNewTrainingModalOpen(false);
    triggerDemoToast(
      tt('teams.toast.trCreatedTitle'),
      tt('teams.toast.trCreatedDesc', {
        day: tt(`teams.day.${newTrainingForm.day}`),
        time: newTrainingForm.time,
        mode: newTrainingForm.positionMode === 'fixed' ? tt('teams.tr.fixed') : tt('teams.tr.recommended'),
      }),
      'success'
    );
  };

  // Toggle Attendance
  const handleToggleAttendance = (calloutId: string, playerId: string, currentStatus: string) => {
    if (!selectedTeam) return;

    const nextStatus = currentStatus === 'confirmed' ? 'doubt' : currentStatus === 'doubt' ? 'declined' : 'confirmed';

    const updatedTeams = teams.map((team) => {
      if (team.id !== selectedTeam.id) return team;

      const updatedCallouts = team.callouts.map((c) => {
        if (c.id !== calloutId) return c;
        return {
          ...c,
          attendance: c.attendance.map((att) =>
            att.playerId === playerId ? { ...att, status: nextStatus as 'confirmed' | 'doubt' | 'declined' } : att
          ),
        };
      });

      return { ...team, callouts: updatedCallouts };
    });

    setTeams(updatedTeams);
  };

  // Set Captain
  const handleSetCaptain = (player: TeamPlayer) => {
    if (!selectedTeam) return;

    const updatedTeams = teams.map((team) => {
      if (team.id !== selectedTeam.id) return team;

      const updatedPlayers = team.players.map((p) => ({
        ...p,
        isCaptain: p.id === player.id,
      }));

      return {
        ...team,
        captainName: player.name,
        players: updatedPlayers,
      };
    });

    const isFemaleCaptain = isFemalePlayerName(player.name) || selectedTeam.gender === 'femenino';
    setTeams(updatedTeams);
    triggerDemoToast(
      isFemaleCaptain ? tt('teams.toast.capUpdatedF') : tt('teams.toast.capUpdatedM'),
      tt(isFemaleCaptain ? 'teams.toast.capUpdatedDescF' : 'teams.toast.capUpdatedDescM', {
        name: player.name,
        team: selectedTeam.name,
      }),
      'success'
    );
  };

  // Add Player to Team
  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeam || !newPlayerForm.name.trim()) return;

    const newP: TeamPlayer = {
      id: `pl-${Date.now()}`,
      name: newPlayerForm.name.trim(),
      level: Number(newPlayerForm.level) || 3.5,
      position: newPlayerForm.position,
      phone: newPlayerForm.phone || '+34 600 00 00 00',
      federationLicense: newPlayerForm.federationLicense || `GA-${Math.floor(1000 + Math.random() * 9000)}-M`,
      isCaptain: newPlayerForm.isCaptain,
    };

    const updatedTeams = teams.map((t) => {
      if (t.id !== selectedTeam.id) return t;

      let players = [...t.players];
      if (newPlayerForm.isCaptain) {
        players = players.map((p) => ({ ...p, isCaptain: false }));
      }
      players.push(newP);

      // Also add to active callouts as doubt
      const callouts = t.callouts.map((c) => ({
        ...c,
        attendance: [...c.attendance, { playerId: newP.id, playerName: newP.name, status: 'doubt' as const }],
      }));

      return {
        ...t,
        players,
        callouts,
        captainName: newPlayerForm.isCaptain ? newP.name : t.captainName,
      };
    });

    setTeams(updatedTeams);
    setIsAddPlayerModalOpen(false);
    setNewPlayerForm({
      name: '',
      level: 3.5,
      position: 'Revés',
      phone: '',
      federationLicense: '',
      isCaptain: false,
    });
    triggerDemoToast(
      selectedTeam.gender === 'femenino' ? tt('teams.toast.plAddedF') : tt('teams.toast.plAddedM'),
      tt(selectedTeam.gender === 'femenino' ? 'teams.toast.plAddedDescF' : 'teams.toast.plAddedDescM', {
        name: newP.name,
      }),
      'success'
    );
  };

  // Create Callout
  const handleCreateCallout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeam) return;

    const created: MatchCallout = {
      id: `cal-${Date.now()}`,
      rivalClub: newCalloutForm.rivalClub,
      rivalTeam: newCalloutForm.rivalTeam,
      date: newCalloutForm.date,
      time: newCalloutForm.time,
      address: newCalloutForm.address,
      mapCoordinates: newCalloutForm.mapCoordinates,
      competition: newCalloutForm.competition,
      status: 'upcoming',
      attendance: selectedTeam.players.map((p) => ({
        playerId: p.id,
        playerName: p.name,
        status: 'doubt',
      })),
    };

    const updatedTeams = teams.map((t) => {
      if (t.id !== selectedTeam.id) return t;
      return {
        ...t,
        callouts: [created, ...t.callouts],
      };
    });

    setTeams(updatedTeams);
    setIsNewCalloutModalOpen(false);
    triggerDemoToast(
      tt('teams.toast.calloutCreatedTitle'),
      tt('teams.toast.calloutCreatedDesc', { rival: created.rivalTeam }),
      'success'
    );
  };

  // Generate WhatsApp text for callout
  const getWhatsAppMessage = (call: MatchCallout, team: ClubTeamFull) => {
    const confirmed = call.attendance.filter((a) => a.status === 'confirmed');
    const doubts = call.attendance.filter((a) => a.status === 'doubt');
    const declined = call.attendance.filter((a) => a.status === 'declined');
    const isFemaleTeam =
      team.gender === 'femenino' ||
      (team.players.length > 0 && team.players.every((p) => isFemalePlayerName(p.name)));

    return `🎾 *${tt('teams.wa.msgHeader', { team: team.name.toUpperCase() })}*
🏆 *${tt('teams.wa.msgComp')}* ${call.competition}
⚔️ *${tt('teams.wa.msgRival')}* ${call.rivalTeam} (${call.rivalClub})
📅 *${tt('teams.wa.msgDate')}* ${localizeSpanishDateText(call.date, adminLanguage, 'full')}
⏰ *${tt('teams.wa.msgTime')}* ${call.time}
📍 *${tt('teams.wa.msgPlace')}* ${call.address}
🗺️ *${tt('teams.wa.msgRoute')}* https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(call.address)}

👑 *${isFemaleTeam ? tt('teams.card.captainF') : tt('teams.card.captainM')}:* ${team.captainName}
📋 *${isFemalePlayerName(team.coachName) ? tt('teams.card.coachF') : tt('teams.card.coachM')}:* ${team.coachName}

✅ *${isFemaleTeam ? tt('teams.wa.msgConfF') : tt('teams.wa.msgConfM')} (${confirmed.length}):*
${confirmed.map((p, i) => `${i + 1}. ${p.playerName}`).join('\n')}

⏳ *${tt('teams.wa.msgPend')} (${doubts.length}):*
${doubts.map((p) => `• ${p.playerName}`).join('\n')}

❌ *${tt('teams.wa.msgDecl')} (${declined.length}):*
${declined.map((p) => `• ${p.playerName}`).join('\n')}

⚠️ *${tt('teams.wa.msgFooter')}*`;
  };

  // Filtered Teams (venue-scoped with Todas support)
  const defaultVenueId = realVenues[0]?.id || 'venue-san-mateo';
  const venueScopedTeams = teams.filter(
    (t) => isAllVenues || (t.venueId || defaultVenueId) === selectedVenueId
  );

  const filteredTeams = venueScopedTeams.filter((t) => {
    const matchSearch =
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase()) ||
      t.captainName.toLowerCase().includes(search.toLowerCase()) ||
      t.coachName.toLowerCase().includes(search.toLowerCase());

    const matchGender = filterGender === 'all' || t.gender === filterGender;
    const matchAge = filterAge === 'all' || t.ageGroup === filterAge;

    return matchSearch && matchGender && matchAge;
  });

  const nowMsForCallouts = Date.now();
  const totalVenuePlayers = venueScopedTeams.reduce((sum, t) => sum + t.players.length, 0);
  const upcomingCalloutsCount = venueScopedTeams.reduce(
    (sum, t) =>
      sum + t.callouts.filter((c) => resolveCalloutStatus(c, nowMsForCallouts) === 'upcoming').length,
    0
  );

  const openTeamDetail = (team: ClubTeamFull) => {
    saveScrollSnapshot('origin:teams_detail');
    setSelectedTeam(team);
    setSelectedCalloutId(null);
    setActiveTeamTab('players');
  };

  const closeTeamDetail = () => {
    setSelectedCalloutId(null);
    setSelectedTeam(null);
    requestAnimationFrame(() => consumeScrollSnapshot('origin:teams_detail'));
  };

  const activeFiltersCount =
    (filterGender !== 'all' ? 1 : 0) +
    (filterAge !== 'all' ? 1 : 0);

  // =========================================================================
  // VISTA DE DETALLES DEL EQUIPO SELECCIONADO
  // =========================================================================
  if (selectedTeam) {
    const totalPlayers = selectedTeam.players.length;
    const upcomingCallout = [...selectedTeam.callouts]
      .filter((c) => resolveCalloutStatus(c, nowMsForCallouts) === 'upcoming')
      .sort(compareCalloutsAsc)[0];
    const currentPoints = selectedTeam.standings?.find((s) => s.isOurClub)?.points ?? 9;
    const currentPos = selectedTeam.standings?.find((s) => s.isOurClub)?.position ?? 1;
    const upcomingCalloutCount = upcomingCallout ? upcomingCallout.attendance.length : 0;
    const resolvedTeamVenueShort = cleanVenueShortName(
      selectedTeam.venueName || realVenues[0]?.name || 'Sede Narón',
      selectedTeam.venueId
    );
    const captainRoleLabel =
      isFemalePlayerName(selectedTeam.captainName) || selectedTeam.gender === 'femenino'
        ? tt('teams.card.captainF')
        : tt('teams.card.captainM');
    const hasLiveMatch = Boolean(selectedTeam.matches?.some((m) => m.status === 'live'));
    const teamStatusLabel = hasLiveMatch
      ? tt('teams.status.live')
      : upcomingCallout || (selectedTeam.matches?.length ?? 0) > 0
        ? tt('teams.status.comp')
        : tt('teams.status.active');
    const teamStatusBadgeClass = hasLiveMatch
      ? 'bg-[#8B5CF6] text-white border border-white/15'
      : 'bg-[#B7F229] text-[#0B1A2D] border border-[#0B1A2D]/10';

    return (
      <div className="max-w-7xl mx-auto pb-16 space-y-5 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased animate-in fade-in duration-150 motion-reduce:animate-none">
        <AdminBannerDetailHeader
          syncKey={selectedTeam.id}
          bannerUrl={selectedTeam.photoUrl}
          bannerAlt={selectedTeam.name}
          bannerFallbackIcon={Shield}
          title={selectedTeam.name}
          onBack={closeTeamDetail}
          statusBadge={
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide shrink-0 whitespace-nowrap shadow-xs ${teamStatusBadgeClass}`}
            >
              {teamStatusLabel}
            </span>
          }
          categoryBadge={
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[11.5px] font-bold text-[#0B1A2D] dark:text-[#B7F229] shadow-2xs">
              <Shield className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
              <span>
                {tt(`teams.gender.${selectedTeam.gender}`)} · {tt(`teams.age.${selectedTeam.ageGroup}`)}
              </span>
            </span>
          }
          metaLine={
            <>
              <span>{selectedTeam.category}</span>
              <span aria-hidden="true">·</span>
              <span>{resolvedTeamVenueShort}</span>
            </>
          }
          secondaryMetaLine={
            <>
              <span>
                {captainRoleLabel}: {selectedTeam.captainName}
              </span>
              <span aria-hidden="true">·</span>
              <span>{tt('teams.card.coachShort')} {selectedTeam.coachName}</span>
            </>
          }
          actions={[
            {
              id: 'team-callout',
              label: tt('teams.act.callout'),
              icon: Navigation,
              variant: 'primary',
              onClick: () => setIsNewCalloutModalOpen(true),
            },
            {
              id: 'team-add-player',
              label: selectedTeam.gender === 'femenino' ? tt('teams.act.addPlayerF') : tt('teams.act.addPlayerM'),
              icon: Plus,
              variant: 'secondary',
              onClick: () => setIsAddPlayerModalOpen(true),
            },
          ]}
          menuItems={[
            {
              id: 'team-new-training',
              label: tt('teams.menu.newTraining'),
              icon: Dumbbell,
              onClick: () => setIsNewTrainingModalOpen(true),
            },
            ...(upcomingCallout
              ? [
                  {
                    id: 'team-share-callout',
                    label: tt('teams.menu.shareCallout'),
                    icon: Share2,
                    onClick: () => {
                      setWhatsAppCallout(upcomingCallout);
                      setIsWhatsAppModalOpen(true);
                    },
                  },
                ]
              : []),
            {
              id: 'team-standings',
              label: tt('teams.menu.standings'),
              icon: Trophy,
              dividerBefore: true,
              onClick: () => setActiveTeamTab('standings'),
            },
            {
              id: 'team-coaching',
              label: tt('teams.menu.coaching'),
              icon: Award,
              onClick: () => setActiveTeamTab('coaching'),
            },
          ]}
        />

        {/* Estadísticas de equipo como tarjetas blancas en una fila ordenada */}
        <AdminKPIStrip
          className="sm:grid-cols-4"
          items={[
            {
              id: 'team-kpi-roster',
              label: tt('teams.dkpi.roster'),
              value: totalPlayers,
              hint: totalPlayers === 1 ? tt('teams.dkpi.activeOne') : tt('teams.dkpi.activeMany'),
              icon: Users,
              onClick: () => setActiveTeamTab('players'),
            },
            {
              id: 'team-kpi-position',
              label: tt('teams.dkpi.position'),
              value: `#${currentPos}`,
              hint: tt('teams.dkpi.ptsHint', { pts: currentPoints }),
              icon: Trophy,
              accent: true,
              accentColor: 'lime',
              onClick: () => setActiveTeamTab('standings'),
            },
            {
              id: 'team-kpi-callouts',
              label: tt('teams.dkpi.called'),
              value: upcomingCalloutCount,
              hint: tt('teams.dkpi.nextMatch'),
              icon: Navigation,
              onClick: () => setActiveTeamTab('callouts'),
            },
            {
              id: 'team-kpi-trainings',
              label: tt('teams.dkpi.trainings'),
              value: selectedTeam.trainings.length,
              hint: tt('teams.dkpi.perWeek'),
              icon: Dumbbell,
              accent: true,
              accentColor: 'violet',
              onClick: () => setActiveTeamTab('trainings'),
            },
          ]}
        />

        {/* NAVEGACIÓN POR SUBPESTAÑAS DE LA FICHA DEL EQUIPO */}
        <AdminHorizontalScroll
          fadeSurface="page"
          bleedOnMobile
          activeKey={activeTeamTab}
          trackClassName="flex items-center gap-2"
        >
          {[
            { id: 'players', label: tt('teams.tab.players', { count: totalPlayers }), icon: Users },
            { id: 'standings', label: tt('teams.tab.standings'), icon: Trophy },
            {
              id: 'competitions',
              label: tt('teams.tab.competitions', { count: (selectedTeam.competitions ?? []).length }),
              icon: Flag,
            },
            { id: 'matches', label: tt('teams.tab.matches'), icon: Calendar },
            { id: 'callouts', label: tt('teams.tab.callouts', { count: selectedTeam.callouts.length }), icon: Navigation },
            { id: 'trainings', label: tt('teams.tab.trainings', { count: selectedTeam.trainings.length }), icon: Dumbbell },
            { id: 'coaching', label: tt('teams.tab.coaching'), icon: Award },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTeamTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveTeamTab(tab.id as any);
                  if (tab.id !== 'callouts') {
                    setSelectedCalloutId(null);
                  } else if (activeTeamTab === 'callouts') {
                    setSelectedCalloutId(null);
                  }
                }}
                className={`${ADMIN_CHIP_BASE} ${
                  isActive ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </AdminHorizontalScroll>

        {/* ===================================================================
            SUBPESTAÑA 1: PLANTILLA OFICIAL DE JUGADORES
            =================================================================== */}
        {activeTeamTab === 'players' && (() => {
          const isFemaleTeam =
            selectedTeam.gender === 'femenino' ||
            (selectedTeam.players.length > 0 && selectedTeam.players.every((p) => isFemalePlayerName(p.name)));
          const captainIsPlayer = isPersonInRoster(selectedTeam, selectedTeam.captainName);
          const coachIsPlayer = isPersonInRoster(selectedTeam, selectedTeam.coachName);
          const isCoachFemale = isFemalePlayerName(selectedTeam.coachName);
          const isCaptainFemale =
            selectedTeam.gender === 'femenino' || isFemalePlayerName(selectedTeam.captainName);

          return (
          <div className="space-y-6 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <span>{isFemaleTeam ? tt('teams.pl.titleF') : tt('teams.pl.titleM')}</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isFemaleTeam ? tt('teams.pl.descF') : tt('teams.pl.descM')}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsAddPlayerModalOpen(true)}
                className="min-h-[44px] px-4 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:hover:brightness-95 font-bold text-xs flex items-center gap-1.5 transition shadow-2xs self-start sm:self-auto cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{isFemaleTeam ? tt('teams.act.addPlayerF') : tt('teams.act.addPlayerM')}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className={`${ADMIN_CARD_CLASS} p-3.5 flex items-center justify-between gap-3`}>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    {isCaptainFemale ? tt('teams.card.captainF') : tt('teams.card.captainM')}
                  </span>
                  <span className="text-sm font-extrabold text-[#0B1A2D] dark:text-white truncate block">
                    {selectedTeam.captainName}
                  </span>
                </div>
                <span
                  className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap ${
                    captainIsPlayer
                      ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                      : 'bg-slate-100 dark:bg-[#071220] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-[#1A314D]'
                  }`}
                >
                  {captainIsPlayer ? tt('teams.pl.playsYes') : tt('teams.pl.playsNo')}
                </span>
              </div>

              <div className={`${ADMIN_CARD_CLASS} p-3.5 flex items-center justify-between gap-3`}>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    {isCoachFemale ? tt('teams.card.coachF') : tt('teams.card.coachM')}
                  </span>
                  <span className="text-sm font-extrabold text-[#0B1A2D] dark:text-white truncate block">
                    {selectedTeam.coachName}
                  </span>
                </div>
                <span
                  className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap ${
                    coachIsPlayer
                      ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                      : 'bg-slate-100 dark:bg-[#071220] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-[#1A314D]'
                  }`}
                >
                  {coachIsPlayer ? tt('teams.pl.playsYes') : tt('teams.pl.playsNo')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {selectedTeam.players.map((p) => {
                const isCap = p.isCaptain || p.name === selectedTeam.captainName;

                return (
                  <div
                    key={p.id}
                    className={`p-4 rounded-[22px] border transition shadow-2xs flex flex-col justify-between group ${
                      isCap
                        ? 'bg-[#B7F229]/10 dark:bg-[#B7F229]/12 border-[#0B1A2D]/25 dark:border-[#B7F229]/45'
                        : 'bg-white dark:bg-[#0E2239] border-slate-200/80 dark:border-[#1A314D] hover:border-[#0B1A2D]/30 dark:hover:border-[#B7F229]/40'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          {p.avatar ? (
                            <img
                              src={p.avatar}
                              alt={p.name}
                              referrerPolicy="no-referrer"
                              className="w-12 h-12 rounded-2xl object-cover shrink-0 border border-slate-200 dark:border-[#1A314D]"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-2xl bg-[#0B1A2D] text-[#B7F229] dark:bg-[#B7F229] dark:text-[#0B1A2D] font-extrabold text-sm flex items-center justify-center shrink-0">
                              {getInitials(p.name)}
                            </div>
                          )}

                          <div>
                            <div className="font-bold text-sm text-[#0B1A2D] dark:text-white flex items-center gap-1.5">
                              <span>{p.name}</span>
                              {isCap && (
                                <span
                                  className="p-0.5 rounded-full bg-[#0B1A2D] text-[#B7F229] dark:bg-[#B7F229] dark:text-[#0B1A2D]"
                                  title={isFemaleTeam ? tt('teams.pl.capOfficialF') : tt('teams.pl.capOfficialM')}
                                >
                                  <Crown className="w-3.5 h-3.5" />
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] tabular-nums text-slate-400">
                              {tt('teams.pl.license', { lic: p.federationLicense || 'FGP-Oficial' })}
                            </div>
                          </div>
                        </div>

                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#071220] text-[#0B1A2D] dark:text-[#B7F229] border border-slate-200/70 dark:border-[#1A314D] text-[10px] font-bold tabular-nums">
                          {tt('teams.pl.level', { level: formatAdminLevel(adminLanguage, p.level) })}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100 dark:border-[#1A314D]">
                        <div className="p-2.5 rounded-[14px] bg-slate-50 dark:bg-[#071220] border border-slate-200/60 dark:border-[#1A314D]">
                          <span className="text-[10px] text-slate-400 block font-bold">{tt('teams.pl.side')}</span>
                          <span className="font-bold text-[#0B1A2D] dark:text-slate-200">{tt(`teams.pos.${p.position}`)}</span>
                        </div>
                        <div className="p-2.5 rounded-[14px] bg-slate-50 dark:bg-[#071220] border border-slate-200/60 dark:border-[#1A314D]">
                          <span className="text-[10px] text-slate-400 block font-bold">{tt('teams.pl.phone')}</span>
                          <span className="font-bold text-[#0B1A2D] dark:text-slate-200 truncate block tabular-nums">
                            {p.phone || tt('teams.pl.noPhone')}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 mt-3 border-t border-slate-100 dark:border-[#1A314D] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => navigateToPlayerProfile(p.name, 'teams')}
                        className="flex-1 min-h-[40px] py-2 px-3 rounded-full bg-slate-100 hover:bg-[#0B1A2D] hover:text-white dark:bg-[#071220] dark:hover:bg-[#B7F229] dark:hover:text-[#0B1A2D] text-[#0B1A2D] dark:text-slate-200 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>{tt('teams.pl.viewProfile')}</span>
                      </button>

                      {!isCap && (
                        <button
                          type="button"
                          onClick={() => handleSetCaptain(p)}
                          className="min-h-[40px] py-2 px-3.5 rounded-full border border-[#0B1A2D]/25 dark:border-[#1A314D] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 text-xs font-bold transition cursor-pointer inline-flex items-center justify-center gap-1"
                          title={isFemaleTeam ? tt('teams.pl.makeCapTitleF') : tt('teams.pl.makeCapTitleM')}
                        >
                          <Crown className="w-3.5 h-3.5 shrink-0" />
                          <span>{isFemaleTeam ? tt('teams.card.captainF') : tt('teams.card.captainM')}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          );
        })()}

        {/* ===================================================================
            SUBPESTAÑA 2: COMPETICIÓN & CLASIFICACIÓN
            =================================================================== */}
        {activeTeamTab === 'standings' && (
          <div className="space-y-6 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <span>{tt('teams.st.title', { cat: selectedTeam.category })}</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {tt('teams.st.desc')}
                </p>
              </div>

              <span className="px-3.5 py-1.5 rounded-full bg-slate-100 dark:bg-[#0E2239] text-[#0B1A2D] dark:text-[#B7F229] font-bold text-xs border border-slate-200 dark:border-[#1A314D] self-start sm:self-auto">
                {tt('teams.st.phase')}
              </span>
            </div>

            <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-[#071220] border-b border-slate-200 dark:border-[#1A314D] text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="py-3 px-4 text-center w-12">{tt('teams.st.colPos')}</th>
                      <th className="py-3 px-4">{tt('teams.st.colTeam')}</th>
                      <th className="py-3 px-3 text-center">{tt('teams.st.colPlayed')}</th>
                      <th className="py-3 px-3 text-center">{tt('teams.st.colWon')}</th>
                      <th className="py-3 px-3 text-center">{tt('teams.st.colLost')}</th>
                      <th className="py-3 px-3 text-center">{tt('teams.st.colSetsW')}</th>
                      <th className="py-3 px-3 text-center">{tt('teams.st.colSetsL')}</th>
                      <th className="py-3 px-3 text-center">{tt('teams.st.colSetsDiff')}</th>
                      <th className="py-3 px-4 text-right">{tt('teams.st.colPoints')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                    {(selectedTeam.standings || []).map((row) => (
                      <tr
                        key={row.position}
                        className={`transition ${
                          row.isOurClub
                            ? 'bg-[#B7F229]/15 dark:bg-[#B7F229]/10 font-bold'
                            : 'hover:bg-slate-50 dark:hover:bg-[#132A45]/60'
                        }`}
                      >
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`w-6 h-6 rounded-full inline-flex items-center justify-center font-extrabold text-xs tabular-nums ${
                              row.position === 1
                                ? 'bg-[#B7F229] text-[#0B1A2D]'
                                : row.position <= 2
                                ? 'bg-slate-200 dark:bg-[#1A314D] text-[#0B1A2D] dark:text-slate-200'
                                : 'text-slate-400'
                            }`}
                          >
                            {row.position}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#0B1A2D] dark:text-white">
                              {row.teamName}
                            </span>
                            {row.isOurClub && (
                              <span className="px-2 py-0.5 rounded-md bg-[#0B1A2D] text-[#B7F229] dark:bg-[#B7F229] dark:text-[#0B1A2D] text-[9px] font-extrabold uppercase">
                                {tt('teams.st.ourClub')}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-center tabular-nums text-slate-700 dark:text-slate-300">
                          {row.played}
                        </td>
                        <td className="py-3.5 px-3 text-center tabular-nums text-[#0B1A2D] dark:text-[#B7F229] font-bold">
                          {row.won}
                        </td>
                        <td className="py-3.5 px-3 text-center tabular-nums text-[#64748B] dark:text-slate-400 font-bold">
                          {row.lost}
                        </td>
                        <td className="py-3.5 px-3 text-center tabular-nums text-slate-600 dark:text-slate-400">
                          {row.setsWon}
                        </td>
                        <td className="py-3.5 px-3 text-center tabular-nums text-slate-600 dark:text-slate-400">
                          {row.setsLost}
                        </td>
                        <td className="py-3.5 px-3 text-center tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                          {row.setsDiff}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <span className="text-sm font-extrabold tabular-nums text-[#0B1A2D] dark:text-[#B7F229]">
                            {tt('teams.st.pts', { pts: row.points })}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            SUBPESTAÑA 3: PARTIDOS & CALENDARIO
            =================================================================== */}
        {activeTeamTab === 'matches' && (() => {
          const teamMatches = selectedTeam.matches || [];
          const isFemaleTeam =
            selectedTeam.gender === 'femenino' ||
            (selectedTeam.players.length > 0 && selectedTeam.players.every((p) => isFemalePlayerName(p.name)));

          return (
            <div className="space-y-4 mb-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-[#0B1A2D] dark:text-[#B7F229]" />
                    <span>{tt('teams.mt.title')}</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {tt('teams.mt.desc')}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsNewCalloutModalOpen(true)}
                  className="min-h-[44px] px-4 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:hover:brightness-95 font-bold text-xs flex items-center gap-1.5 transition shadow-2xs self-start sm:self-auto cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{tt('teams.mt.scheduleBtn')}</span>
                </button>
              </div>

              <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
                {teamMatches.length === 0 ? (
                  <div className="p-10 text-center space-y-2">
                    <Calendar className="w-9 h-9 mx-auto text-slate-300 dark:text-slate-600" />
                    <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                      {tt('teams.mt.emptyTitle')}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {tt('teams.mt.emptyDesc')}
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                    {teamMatches.map((match) => {
                      const isPlayed = match.status === 'played';
                      const isLive = match.status === 'live';
                      const hasPairs = Boolean(match.pairs && match.pairs.length > 0);
                      const matchingCallout = !hasPairs
                        ? selectedTeam.callouts.find((c) => {
                            const rivalName = c.rivalTeam.trim().toLowerCase();
                            const matchText = `${match.homeTeam} ${match.awayTeam}`.toLowerCase();
                            const roundText = match.round.trim().toLowerCase();
                            const compText = c.competition.toLowerCase();
                            return (
                              (rivalName.length > 0 && matchText.includes(rivalName)) ||
                              (roundText.length > 0 && compText.includes(roundText))
                            );
                          })
                        : undefined;
                      const fallbackPlayers = matchingCallout
                        ? matchingCallout.attendance
                            .filter((a) => a.status === 'confirmed')
                            .map((a) => {
                              const found = selectedTeam.players.find((p) => p.id === a.playerId);
                              return found || { id: a.playerId, name: a.playerName };
                            })
                        : selectedTeam.players;
                      const visibleFallback = fallbackPlayers.slice(0, 5);
                      const extraFallbackCount = Math.max(0, fallbackPlayers.length - visibleFallback.length);

                      return (
                        <div key={match.id} className="px-4 py-4 sm:px-5 space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                <span className="font-bold text-[#0B1A2D] dark:text-slate-200">
                                  {match.round}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">
                                  {localizeSpanishDateText(match.date, adminLanguage, 'short')} · {match.time} h
                                </span>
                                <span aria-hidden="true">·</span>
                                <span
                                  className={
                                    match.isHome
                                      ? 'text-[#0B1A2D] dark:text-[#B7F229] font-bold'
                                      : 'text-slate-500 dark:text-slate-400'
                                  }
                                >
                                  {match.isHome ? tt('teams.mt.home') : tt('teams.mt.away')}
                                </span>
                              </div>

                              <h3 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug">
                                {match.homeTeam} <span className="font-semibold text-slate-400">vs</span> {match.awayTeam}
                              </h3>
                            </div>

                            <div className="shrink-0 text-right">
                              {isPlayed ? (
                                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] font-extrabold text-xs tabular-nums whitespace-nowrap">
                                  {computeMatchAggregateResult(match) || tt('teams.mt.finished')}
                                </span>
                              ) : isLive ? (
                                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#8B5CF6] text-white font-bold text-xs whitespace-nowrap">
                                  {tt('teams.mt.live')}
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-slate-100 dark:bg-[#132A45] text-slate-700 dark:text-slate-200 font-bold text-xs whitespace-nowrap">
                                  {tt('teams.mt.scheduled')}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <div className="flex items-start gap-1.5 min-w-0">
                              <MapPin className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0 mt-0.5" />
                              <span className="leading-snug">
                                {localizeVenueName(match.location, adminLanguage)} · {localizeCourtName(match.court, adminLanguage)}
                              </span>
                            </div>

                            {!match.isHome && match.location && (
                              <a
                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(match.location)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[#0B1A2D] dark:text-[#B7F229] font-bold hover:underline shrink-0"
                              >
                                <Navigation className="w-3 h-3" />
                                <span>{tt('teams.mt.directions')}</span>
                              </a>
                            )}
                          </div>

                          {hasPairs ? (
                            <div className="pt-2 space-y-2 border-t border-slate-100/80 dark:border-[#1A314D]/70">
                              <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                                {tt('teams.mt.pairsTitle')}
                              </div>
                              <div className="divide-y divide-slate-100/70 dark:divide-[#1A314D]/60">
                                {match.pairs!.map((p) => {
                                  const pairMembers = getPairPlayers(p.ourPair, selectedTeam.players);

                                  return (
                                    <div
                                      key={p.pairNumber}
                                      className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                                    >
                                      <div className="flex items-center gap-2.5 min-w-0">
                                        <div className="flex -space-x-2 shrink-0">
                                          {pairMembers.map((member, idx) => (
                                            <TeamPlayerAvatar
                                              key={`${p.pairNumber}-${member.name}-${idx}`}
                                              player={member.player}
                                              name={member.name}
                                              sizeClass="w-7 h-7"
                                            />
                                          ))}
                                        </div>
                                        <div className="min-w-0 text-xs leading-snug">
                                          <div className="font-bold text-[#0B1A2D] dark:text-white">
                                            <span className="text-slate-400 font-semibold mr-1">
                                              P{p.pairNumber}
                                            </span>
                                            {p.ourPair}
                                          </div>
                                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                            vs {p.rivalPair}
                                          </div>
                                        </div>
                                      </div>

                                      <span
                                        className={`text-xs font-extrabold tabular-nums whitespace-nowrap shrink-0 ${
                                          p.isWon
                                            ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                                            : 'text-slate-500 dark:text-slate-400'
                                        }`}
                                      >
                                        {p.result}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          ) : (
                            <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-100/80 dark:border-[#1A314D]/70">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="flex -space-x-2 shrink-0">
                                  {visibleFallback.map((pl) => (
                                    <TeamPlayerAvatar
                                      key={pl.id}
                                      player={pl}
                                      name={pl.name}
                                      sizeClass="w-7 h-7"
                                    />
                                  ))}
                                  {extraFallbackCount > 0 && (
                                    <span className="w-7 h-7 rounded-full ring-2 ring-white dark:ring-[#0E2239] bg-slate-100 dark:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 text-[10px] font-bold inline-flex items-center justify-center shrink-0 tabular-nums">
                                      +{extraFallbackCount}
                                    </span>
                                  )}
                                </div>
                                <span className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                                  {matchingCallout
                                    ? tt('teams.mt.confirmedInCallout', {
                                        count: tt(
                                          fallbackPlayers.length === 1
                                            ? isFemaleTeam ? 'teams.mt.confOneF' : 'teams.mt.confOneM'
                                            : isFemaleTeam ? 'teams.mt.confManyF' : 'teams.mt.confManyM',
                                          { count: fallbackPlayers.length }
                                        ),
                                      })
                                    : tt('teams.mt.playersInRoster', {
                                        count: tt(
                                          fallbackPlayers.length === 1
                                            ? isFemaleTeam ? 'teams.mt.plOneF' : 'teams.mt.plOneM'
                                            : isFemaleTeam ? 'teams.mt.plManyF' : 'teams.mt.plManyM',
                                          { count: fallbackPlayers.length }
                                        ),
                                      })}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* ===================================================================
            SUBPESTAÑA 4: CONVOCATORIAS ACTIVAS & DESPLAZAMIENTOS
            =================================================================== */}
        {activeTeamTab === 'callouts' && (() => {
          const isFemaleTeam =
            selectedTeam.gender === 'femenino' ||
            (selectedTeam.players.length > 0 && selectedTeam.players.every((p) => isFemalePlayerName(p.name)));
          const selectedCallout = selectedCalloutId
            ? selectedTeam.callouts.find((c) => c.id === selectedCalloutId) || null
            : null;

          const getAttendanceCounts = (call: MatchCallout) => {
            const confirmed = call.attendance.filter((a) => a.status === 'confirmed').length;
            const declined = call.attendance.filter((a) => a.status === 'declined').length;
            const pending = call.attendance.filter((a) => a.status === 'doubt').length;
            const total = confirmed + declined + pending;
            return { confirmed, declined, pending, total };
          };

          if (selectedCallout) {
            const counts = getAttendanceCounts(selectedCallout);

            return (
              <div className="space-y-4 mb-8">
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedCalloutId(null)}
                    className="inline-flex items-center gap-1.5 min-h-[40px] pr-3 text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:opacity-80 transition cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4 shrink-0" />
                    <span>{tt('teams.co.back')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setWhatsAppCallout(selectedCallout);
                      setIsWhatsAppModalOpen(true);
                    }}
                    className="min-h-[40px] px-3.5 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:hover:brightness-95 font-bold text-xs inline-flex items-center gap-1.5 transition cursor-pointer shrink-0"
                  >
                    <Share2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{tt('teams.co.share')}</span>
                  </button>
                </div>

                <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
                  <div className="p-4 sm:p-5 space-y-2.5 border-b border-slate-100 dark:border-[#1A314D]">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                        {selectedCallout.status === 'finished' ? tt('teams.co.finished') : tt('teams.co.upcoming')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {localizeSpanishDateText(selectedCallout.date, adminLanguage, 'full')} · {selectedCallout.time} h
                      </span>
                    </div>

                    <div className="space-y-0.5">
                      <h3 className="text-base font-extrabold text-[#0B1A2D] dark:text-white leading-snug">
                        {selectedCallout.rivalTeam} ({selectedCallout.rivalClub})
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {selectedCallout.competition}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-start justify-between gap-2 pt-1 text-xs text-slate-600 dark:text-slate-300">
                      <div className="flex items-start gap-1.5 min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0 mt-0.5" />
                        <span className="leading-snug">{selectedCallout.address}</span>
                      </div>

                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedCallout.address)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline shrink-0"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{tt('teams.co.openMaps')}</span>
                      </a>
                    </div>
                  </div>

                  <div className="px-4 py-3 sm:px-5 border-b border-slate-100 dark:border-[#1A314D] flex flex-col gap-1.5">
                    <div className="text-xs font-bold text-[#0B1A2D] dark:text-white tabular-nums">
                      {tt(
                        counts.total === 1
                          ? isFemaleTeam ? 'teams.co.calledOneF' : 'teams.co.calledOneM'
                          : isFemaleTeam ? 'teams.co.calledManyF' : 'teams.co.calledManyM',
                        { count: counts.total }
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold tabular-nums">
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-[#B7F229]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16] dark:bg-[#B7F229] shrink-0" />
                        <span>
                          {tt(
                            counts.confirmed === 1
                              ? isFemaleTeam ? 'teams.mt.confOneF' : 'teams.mt.confOneM'
                              : isFemaleTeam ? 'teams.mt.confManyF' : 'teams.mt.confManyM',
                            { count: counts.confirmed }
                          )}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 shrink-0" />
                        <span>
                          {tt(counts.declined === 1 ? 'teams.co.declOne' : 'teams.co.declMany', { count: counts.declined })}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#6D28D9] dark:text-[#C4B5FD]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6] shrink-0" />
                        <span>
                          {tt(counts.pending === 1 ? 'teams.co.pendOne' : 'teams.co.pendMany', { count: counts.pending })}
                        </span>
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {isFemaleTeam ? tt('teams.co.tapHintF') : tt('teams.co.tapHintM')}
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                    {selectedCallout.attendance.map((att) => {
                      const player = selectedTeam.players.find((p) => p.id === att.playerId);
                      const isConfirmed = att.status === 'confirmed';
                      const isPending = att.status === 'doubt';
                      const statusLabel = isConfirmed
                        ? isFemaleTeam
                          ? tt('teams.co.statusConfF')
                          : tt('teams.co.statusConfM')
                        : isPending
                          ? tt('teams.co.statusPend')
                          : tt('teams.co.statusDecl');
                      const statusColorClass = isConfirmed
                        ? 'text-emerald-700 dark:text-[#B7F229]'
                        : isPending
                          ? 'text-[#6D28D9] dark:text-[#C4B5FD]'
                          : 'text-slate-500 dark:text-slate-400';
                      const dotColorClass = isConfirmed
                        ? 'bg-[#84CC16] dark:bg-[#B7F229]'
                        : isPending
                          ? 'bg-[#8B5CF6]'
                          : 'bg-slate-400 dark:bg-slate-500';

                      return (
                        <button
                          key={att.playerId}
                          type="button"
                          onClick={() => handleToggleAttendance(selectedCallout.id, att.playerId, att.status)}
                          className="w-full min-h-[56px] px-4 py-3 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/80 dark:hover:bg-[#132A45]/40 transition cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <TeamPlayerAvatar
                              player={player}
                              name={att.playerName}
                              sizeClass="w-9 h-9"
                              ringClass=""
                            />
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-[#0B1A2D] dark:text-white leading-snug">
                                {att.playerName}
                              </div>
                              {player && (
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                                  {tt('teams.pl.level', { level: formatAdminLevel(adminLanguage, player.level) })} · {tt(`teams.pos.${player.position}`)}
                                </div>
                              )}
                            </div>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-bold shrink-0 text-right ${statusColorClass}`}
                          >
                            <span className={`w-2 h-2 rounded-full shrink-0 ${dotColorClass}`} />
                            <span>{statusLabel}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div className="space-y-4 mb-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                    <Navigation className="w-5 h-5 text-[#0B1A2D] dark:text-[#B7F229]" />
                    <span>{tt('teams.co.title')}</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isFemaleTeam ? tt('teams.co.descF') : tt('teams.co.descM')}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsNewCalloutModalOpen(true)}
                  className="min-h-[44px] px-4 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:hover:brightness-95 font-bold text-xs flex items-center gap-1.5 transition shadow-2xs self-start sm:self-auto cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{tt('teams.co.createBtn')}</span>
                </button>
              </div>

              <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
                {selectedTeam.callouts.length === 0 ? (
                  <div className="p-10 text-center space-y-2">
                    <Navigation className="w-9 h-9 mx-auto text-slate-300 dark:text-slate-600" />
                    <div className="font-bold text-sm text-[#0B1A2D] dark:text-white">
                      {tt('teams.co.emptyTitle')}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                      {isFemaleTeam ? tt('teams.co.emptyDescF') : tt('teams.co.emptyDescM')}
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                    {[...selectedTeam.callouts]
                      .sort((a, b) => {
                        const aUp = resolveCalloutStatus(a, nowMsForCallouts) === 'upcoming';
                        const bUp = resolveCalloutStatus(b, nowMsForCallouts) === 'upcoming';
                        if (aUp !== bUp) return aUp ? -1 : 1;
                        return aUp ? compareCalloutsAsc(a, b) : compareCalloutsAsc(b, a);
                      })
                      .map((call) => {
                      const counts = getAttendanceCounts(call);
                      const effCalloutStatus = resolveCalloutStatus(call, nowMsForCallouts);

                      return (
                        <button
                          key={call.id}
                          type="button"
                          onClick={() => setSelectedCalloutId(call.id)}
                          className="w-full px-4 py-4 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/80 dark:hover:bg-[#132A45]/40 transition cursor-pointer"
                        >
                          <div className="min-w-0 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                              <span className="tabular-nums">
                                {formatCalloutShortDate(call.date, adminLanguage)} · {call.time} h
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#0B1A2D] dark:text-[#B7F229] font-bold">
                                {effCalloutStatus === 'finished' ? tt('teams.co.finished') : tt('teams.co.upcoming')}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                {tt(
                                  counts.total === 1
                                    ? isFemaleTeam ? 'teams.co.calledOneF' : 'teams.co.calledOneM'
                                    : isFemaleTeam ? 'teams.co.calledManyF' : 'teams.co.calledManyM',
                                  { count: counts.total }
                                )}
                              </span>
                            </div>

                            <div className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug">
                              {call.rivalTeam}
                            </div>

                            <div className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                              {call.competition}
                            </div>

                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-0.5 text-xs font-semibold tabular-nums">
                              <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-[#B7F229]">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16] dark:bg-[#B7F229] shrink-0" />
                                <span>
                                  {tt(
                                    counts.confirmed === 1
                                      ? isFemaleTeam ? 'teams.mt.confOneF' : 'teams.mt.confOneM'
                                      : isFemaleTeam ? 'teams.mt.confManyF' : 'teams.mt.confManyM',
                                    { count: counts.confirmed }
                                  )}
                                </span>
                              </span>
                              <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 shrink-0" />
                                <span>
                                  {tt(counts.declined === 1 ? 'teams.co.declOne' : 'teams.co.declMany', { count: counts.declined })}
                                </span>
                              </span>
                              <span className="inline-flex items-center gap-1.5 text-[#6D28D9] dark:text-[#C4B5FD]">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6] shrink-0" />
                                <span>
                                  {tt(counts.pending === 1 ? 'teams.co.pendOne' : 'teams.co.pendMany', { count: counts.pending })}
                                </span>
                              </span>
                            </div>
                          </div>

                          <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* ===================================================================
            SUBPESTAÑA 5: ENTRENAMIENTOS & TÁCTICA
            =================================================================== */}
        {activeTeamTab === 'trainings' && (
          <div className="space-y-6 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                  <Dumbbell className="w-5 h-5 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <span>{tt('teams.tr.title')}</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {tt('teams.tr.desc')}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsNewTrainingModalOpen(true)}
                className="min-h-[44px] px-4 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:hover:brightness-95 font-bold text-xs flex items-center gap-1.5 transition shadow-2xs self-start sm:self-auto cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{tt('teams.tr.addBtn')}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {selectedTeam.trainings.map((tr) => (
                <div
                  key={tr.id}
                  className="p-5 rounded-[22px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] space-y-3 shadow-2xs"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1A314D] pb-2.5 gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                      <span className="font-bold text-[#0B1A2D] dark:text-white text-sm">
                        {tt(`teams.day.${tr.day}`)} · {tr.time}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          tr.positionMode === 'fixed'
                            ? 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#0B1A2D] dark:text-white border border-[#8B5CF6]/30'
                            : 'bg-slate-100 dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-300 border border-slate-200 dark:border-[#1A314D]'
                        }`}
                      >
                        {tr.positionMode === 'fixed' ? tt('teams.tr.fixed') : tt('teams.tr.recommended')}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#B7F229]/20 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] font-bold text-xs border border-[#B7F229]/30">
                        {localizeCourtName(tr.courtName, adminLanguage)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1 text-xs">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">
                      {tt('teams.tr.focusLabel')}
                    </span>
                    <p className="text-slate-700 dark:text-slate-300 font-medium">
                      {tr.focus}
                    </p>
                  </div>

                  <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{isFemalePlayerName(selectedTeam.coachName) ? tt('teams.card.coachF') : tt('teams.card.coachM')}: {selectedTeam.coachName}</span>
                    <span className="text-[#0B1A2D] dark:text-[#B7F229] font-bold">{tt('teams.tr.courtBooked')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================================================================
            SUBPESTAÑA: COMPETICIONES DEL EQUIPO (NATIVAS SETMIO Y EXTERNAS)
            =================================================================== */}
        {activeTeamTab === 'competitions' && (() => {
          const teamCompetitions = selectedTeam.competitions ?? [];
          const userRole = currentUser?.role;
          const isAdminRole =
            userRole === 'SUPERADMIN' ||
            userRole === 'TENANT_OWNER' ||
            userRole === 'TENANT_ADMIN' ||
            userRole === 'ACADEMY_MANAGER';
          const isCurrentUserCaptain =
            normalizePersonName(currentUser?.name) !== '' &&
            normalizePersonName(currentUser?.name) === normalizePersonName(selectedTeam.captainName);
          const canAddExternalCompetition = isAdminRole || isCurrentUserCaptain;

          return (
            <div className="space-y-5 mb-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                    <Flag className="w-5 h-5 text-[#0B1A2D] dark:text-[#B7F229]" />
                    <span>{tt('teams.cp.title')}</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {tt('teams.cp.desc')}
                  </p>
                </div>

                {canAddExternalCompetition && (
                  <button
                    type="button"
                    onClick={() => {
                      setExtCompForm({ name: '', url: '' });
                      setExtCompError(null);
                      setIsAddExtCompModalOpen(true);
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:hover:brightness-95 font-bold text-xs flex items-center gap-1.5 transition shadow-2xs self-start sm:self-auto cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{tt('teams.cp.addExtBtn')}</span>
                  </button>
                )}
              </div>

              {teamCompetitions.length === 0 ? (
                <div className={`${ADMIN_CARD_CLASS} p-8 text-center space-y-2`}>
                  <Flag className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
                  <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                    {tt('teams.cp.emptyTitle')}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {tt('teams.cp.emptyDesc')}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {teamCompetitions.map((comp) => {
                    const isNative = comp.type === 'native' && Boolean(comp.tournamentId);
                    const linkedTournament = isNative
                      ? tournaments.find((item) => item.id === comp.tournamentId)
                      : undefined;
                    const nativeStatusLabel = linkedTournament
                      ? tt(`teams.cp.status.${linkedTournament.status}`)
                      : undefined;
                    const resolvedStatusLabel = isNative
                      ? nativeStatusLabel || comp.statusLabel
                      : comp.statusLabel;
                    const safeUrl = comp.type === 'external' ? sanitizeExternalUrl(comp.url || '') : null;
                    const domainLabel = getDomainLabel(comp.url);

                    return (
                      <div
                        key={comp.id}
                        className={`${ADMIN_CARD_CLASS} p-5 flex flex-col justify-between gap-4`}
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2 flex-wrap">
                              {isNative ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#B7F229]/30 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] font-bold text-[10px] uppercase tracking-wider">
                                  <Trophy className="w-3 h-3" />
                                  Setmio
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-[#071220] text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-[#1A314D] font-bold text-[10px] uppercase tracking-wider">
                                  <Globe className="w-3 h-3" />
                                  {tt('teams.cp.externalBadge')}
                                </span>
                              )}

                              {resolvedStatusLabel && (
                                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                  {resolvedStatusLabel}
                                </span>
                              )}
                            </div>

                            {comp.season && (
                              <span className="text-[11px] font-semibold text-slate-400 tabular-nums shrink-0">
                                {comp.season}
                              </span>
                            )}
                          </div>

                          <h3 className="text-base font-extrabold text-[#0B1A2D] dark:text-white leading-snug">
                            {comp.name}
                          </h3>

                          {(comp.organizer || domainLabel) && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 break-all">
                              {comp.organizer || domainLabel}
                              {comp.organizer && domainLabel ? ` · ${domainLabel}` : ''}
                            </p>
                          )}
                        </div>

                        <div className="pt-3 border-t border-slate-100 dark:border-[#1A314D]">
                          {isNative ? (
                            <button
                              type="button"
                              onClick={() =>
                                openTournamentDetail(comp.tournamentId!, {
                                  returnTab: 'teams',
                                  returnTeamId: selectedTeam.id,
                                })
                              }
                              className="w-full min-h-[44px] py-2.5 px-4 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:hover:brightness-95 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2"
                            >
                              <Trophy className="w-4 h-4 shrink-0" />
                              <span>{tt('teams.cp.viewComp')}</span>
                              <ChevronRight className="w-4 h-4 shrink-0" />
                            </button>
                          ) : safeUrl ? (
                            <a
                              href={safeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => openExternalCompetitionUrl(e, safeUrl)}
                              className="w-full min-h-[44px] py-2.5 px-4 rounded-full bg-slate-100 hover:bg-[#0B1A2D] hover:text-white dark:bg-[#071220] dark:hover:bg-[#B7F229] dark:hover:text-[#0B1A2D] text-[#0B1A2D] dark:text-slate-200 border border-slate-200/80 dark:border-[#1A314D] font-bold text-xs transition flex items-center justify-center gap-2"
                            >
                              <ExternalLink className="w-4 h-4 shrink-0" />
                              <span>{tt('teams.cp.openExt')}</span>
                            </a>
                          ) : (
                            <span className="text-xs text-slate-400">{tt('teams.cp.noLink')}</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* SHEET: AÑADIR COMPETICIÓN EXTERNA */}
              <AdminFormSheet
                isOpen={isAddExtCompModalOpen}
                onClose={() => {
                  setIsAddExtCompModalOpen(false);
                  setExtCompError(null);
                }}
                title={tt('teams.cp.sheetTitle')}
                eyebrow={selectedTeam.name}
                formId="team-add-ext-comp-form"
                summaryLeft={extCompForm.name.trim() || tt('teams.cp.sheetDefault')}
                summaryRight={tt('teams.cp.sheetRight')}
                submitLabel={tt('teams.cp.save')}
                maxWidthClass="sm:max-w-md"
              >
                <form id="team-add-ext-comp-form" onSubmit={handleAddExternalCompetition} className="space-y-4">
                  <AdminFormSection>
                    <div>
                      <label className={ADMIN_FORM_LABEL_CLASS}>
                        {tt('teams.cp.nameLabel')}
                      </label>
                      <input
                        type="text"
                        required
                        placeholder={tt('teams.cp.namePh')}
                        value={extCompForm.name}
                        onChange={(e) => {
                          setExtCompForm((prev) => ({ ...prev, name: e.target.value }));
                          if (extCompError) setExtCompError(null);
                        }}
                        className={ADMIN_INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label className={ADMIN_FORM_LABEL_CLASS}>
                        {tt('teams.cp.urlLabel')}
                      </label>
                      <input
                        type="text"
                        inputMode="url"
                        required
                        placeholder="https://www.fgpadel.com/..."
                        value={extCompForm.url}
                        onChange={(e) => {
                          setExtCompForm((prev) => ({ ...prev, url: e.target.value }));
                          if (extCompError) setExtCompError(null);
                        }}
                        className={ADMIN_INPUT_CLASS}
                      />
                      <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {tt('teams.cp.urlHint')}
                      </p>
                    </div>

                    {extCompError && (
                      <p className="text-xs font-semibold text-rose-600 dark:text-rose-400" role="alert">
                        {extCompError}
                      </p>
                    )}
                  </AdminFormSection>
                </form>
              </AdminFormSheet>
            </div>
          );
        })()}

        {/* ===================================================================
            SUBPESTAÑA 6: CUERPO TÉCNICO & STAFF
            =================================================================== */}
        {activeTeamTab === 'coaching' && (() => {
          const coachIsPlayer = isPersonInRoster(selectedTeam, selectedTeam.coachName);
          const captainIsPlayer = isPersonInRoster(selectedTeam, selectedTeam.captainName);
          const isCoachFemale = isFemalePlayerName(selectedTeam.coachName);
          const isCaptainFemale =
            selectedTeam.gender === 'femenino' || isFemalePlayerName(selectedTeam.captainName);

          return (
          <div className="space-y-6 mb-8">
            <div>
              <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>{tt('teams.ch.title')}</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tt('teams.ch.desc')}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* Entrenador Principal */}
              <div className={`${ADMIN_CARD_CLASS} p-6 space-y-4`}>
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-[#0B1A2D] text-[#B7F229] dark:bg-[#B7F229] dark:text-[#0B1A2D] font-extrabold text-xl flex items-center justify-center shrink-0">
                    {getInitials(selectedTeam.coachName)}
                  </div>

                  <div className="space-y-1 min-w-0">
                    <span className="inline-block px-2 py-0.5 rounded-full bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] font-bold text-[10px] uppercase tracking-wider">
                      {isCoachFemale ? tt('teams.ch.headCoachF') : tt('teams.ch.headCoachM')}
                    </span>
                    <h3 className="text-lg font-extrabold text-[#0B1A2D] dark:text-white">
                      {selectedTeam.coachName}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {selectedTeam.coachSpecialty || tt('teams.ch.defaultSpec')}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 text-xs pt-3 border-t border-slate-100 dark:border-[#1A314D]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">{tt('teams.ch.inRoster')}</span>{' '}
                    <span
                      className={`font-bold ${
                        coachIsPlayer
                          ? 'text-emerald-700 dark:text-[#B7F229]'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {coachIsPlayer ? tt('teams.ch.alsoPlays') : tt('teams.pl.playsNo')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">{tt('teams.ch.directContact')}</span>{' '}
                    <span className="font-bold tabular-nums text-[#0B1A2D] dark:text-slate-200">
                      {selectedTeam.coachPhone || '+34 600 11 22 33'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">{tt('teams.ch.cert')}</span>{' '}
                    <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                      {tt('teams.ch.certVal')}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-[16px] bg-slate-50 dark:bg-[#071220] border border-slate-200/60 dark:border-[#1A314D] text-xs space-y-1">
                  <span className="font-bold text-[#0B1A2D] dark:text-white block">{tt('teams.ch.philosophy')}</span>
                  <p className="text-slate-600 dark:text-slate-400 text-[11px]">
                    {selectedTeam.tacticalStyle || tt('teams.ch.defaultStyle')}
                  </p>
                </div>

                {coachIsPlayer && (
                  <button
                    type="button"
                    onClick={() => navigateToPlayerProfile(selectedTeam.coachName, 'teams')}
                    className="w-full min-h-[44px] py-2.5 px-4 rounded-full bg-slate-100 hover:bg-[#0B1A2D] hover:text-white dark:bg-[#071220] dark:hover:bg-[#B7F229] dark:hover:text-[#0B1A2D] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>{isCoachFemale ? tt('teams.ch.viewCoachF') : tt('teams.ch.viewCoachM')}</span>
                  </button>
                )}
              </div>

              {/* Capitán Designado */}
              <div className={`${ADMIN_CARD_CLASS} p-6 space-y-4`}>
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-[#0B1A2D] text-[#B7F229] font-extrabold text-xl flex items-center justify-center shrink-0">
                    <Crown className="w-8 h-8" />
                  </div>

                  <div className="space-y-1 min-w-0">
                    <span className="inline-block px-2 py-0.5 rounded-full bg-[#B7F229]/22 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] font-bold text-[10px] uppercase tracking-wider">
                      {isCaptainFemale ? tt('teams.pl.capOfficialF') : tt('teams.pl.capOfficialM')}
                    </span>
                    <h3 className="text-lg font-extrabold text-[#0B1A2D] dark:text-white">
                      {selectedTeam.captainName}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {tt('teams.ch.capRoleDesc')}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 text-xs pt-3 border-t border-slate-100 dark:border-[#1A314D]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">{tt('teams.ch.inRoster')}</span>{' '}
                    <span
                      className={`font-bold ${
                        captainIsPlayer
                          ? 'text-emerald-700 dark:text-[#B7F229]'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {captainIsPlayer ? tt('teams.ch.alsoPlays') : tt('teams.pl.playsNo')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">{tt('teams.ch.functions')}</span>{' '}
                    <span className="font-bold text-[#0B1A2D] dark:text-slate-200">{tt('teams.ch.functionsVal')}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">{tt('teams.ch.federation')}</span>{' '}
                    <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                      {isCaptainFemale ? tt('teams.ch.digSignF') : tt('teams.ch.digSignM')}
                    </span>
                  </div>
                </div>

                {captainIsPlayer ? (
                  <button
                    type="button"
                    onClick={() => navigateToPlayerProfile(selectedTeam.captainName, 'teams')}
                    className="w-full min-h-[44px] py-2.5 px-4 rounded-full bg-slate-100 hover:bg-[#0B1A2D] hover:text-white dark:bg-[#071220] dark:hover:bg-[#B7F229] dark:hover:text-[#0B1A2D] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>{isCaptainFemale ? tt('teams.ch.viewCapF') : tt('teams.ch.viewCapM')}</span>
                  </button>
                ) : (
                  <div className="p-3 rounded-[14px] bg-slate-50 dark:bg-[#071220] border border-slate-200/60 dark:border-[#1A314D] text-[11px] text-slate-500 dark:text-slate-400">
                    {isCaptainFemale ? tt('teams.ch.extCapF') : tt('teams.ch.extCapM')}
                  </div>
                )}
              </div>
            </div>
          </div>
          );
        })()}

        {/* SHEET: AÑADIR JUGADOR A LA PLANTILLA */}
        <AdminFormSheet
          isOpen={isAddPlayerModalOpen}
          onClose={() => setIsAddPlayerModalOpen(false)}
          title={selectedTeam.gender === 'femenino' ? tt('teams.act.addPlayerF') : tt('teams.act.addPlayerM')}
          eyebrow={selectedTeam.name}
          formId="team-add-player-form"
          cancelLabel={tt('common.cancel')}
          submitLabel={selectedTeam.gender === 'femenino' ? tt('teams.act.addPlayerF') : tt('teams.act.addPlayerM')}
          maxWidthClass="sm:max-w-lg"
        >
          <form id="team-add-player-form" onSubmit={handleAddPlayer} className="space-y-4">
            <AdminFormSection>
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {selectedTeam.gender === 'femenino' ? tt('teams.addPl.nameF') : tt('teams.addPl.nameM')}
                </label>
                <input
                  type="text"
                  required
                  placeholder={selectedTeam.gender === 'femenino' ? tt('teams.addPl.namePhF') : tt('teams.addPl.namePhM')}
                  value={newPlayerForm.name}
                  onChange={(e) => setNewPlayerForm({ ...newPlayerForm, name: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="space-y-3.5">
                <AdminPlayerLevelSelector
                  id="team-new-player-level"
                  label={tt('teams.addPl.level')}
                  value={newPlayerForm.level}
                  onChange={(next) => setNewPlayerForm({ ...newPlayerForm, level: next })}
                />

                <div>
                  <label className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('teams.addPl.side')}
                  </label>
                  <select
                    value={newPlayerForm.position}
                    onChange={(e) => setNewPlayerForm({ ...newPlayerForm, position: e.target.value as 'Drive' | 'Revés' | 'Ambas' })}
                    className={ADMIN_INPUT_CLASS}
                  >
                    <option value="Revés">{tt('teams.pos.Revés')}</option>
                    <option value="Drive">{tt('teams.pos.Drive')}</option>
                    <option value="Ambas">{tt('teams.pos.Ambas')}</option>
                  </select>
                </div>
              </div>
            </AdminFormSection>

            <AdminFormSection>
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('teams.addPl.phone')}
                  </label>
                  <input
                    type="tel"
                    placeholder="+34 600..."
                    value={newPlayerForm.phone}
                    onChange={(e) => setNewPlayerForm({ ...newPlayerForm, phone: e.target.value })}
                    className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                  />
                </div>

                <div>
                  <label className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('teams.addPl.license')}
                  </label>
                  <input
                    type="text"
                    placeholder="GA-9912-M"
                    value={newPlayerForm.federationLicense}
                    onChange={(e) => setNewPlayerForm({ ...newPlayerForm, federationLicense: e.target.value })}
                    className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 pt-1 cursor-pointer">
                <AdminCheckbox
                  checked={newPlayerForm.isCaptain}
                  onChange={(e) => setNewPlayerForm({ ...newPlayerForm, isCaptain: e.target.checked })}
                  size="sm"
                />
                <span className="text-[13px] font-semibold text-[#0B1A2D] dark:text-slate-200">
                  {selectedTeam.gender === 'femenino' ? tt('teams.addPl.makeCapF') : tt('teams.addPl.makeCapM')}
                </span>
              </label>
            </AdminFormSection>
          </form>
        </AdminFormSheet>

        {/* SHEET: NUEVA CONVOCATORIA DE PARTIDO */}
        <AdminFormSheet
          isOpen={isNewCalloutModalOpen}
          onClose={() => setIsNewCalloutModalOpen(false)}
          title={tt('teams.newCo.title')}
          eyebrow={selectedTeam.name}
          formId="team-new-callout-form"
          cancelLabel={tt('common.cancel')}
          submitLabel={tt('teams.newCo.submit')}
          maxWidthClass="sm:max-w-lg"
        >
          <form id="team-new-callout-form" onSubmit={handleCreateCallout} className="space-y-4">
            <AdminFormSection>
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('teams.newCo.comp')}
                </label>
                <input
                  type="text"
                  required
                  value={newCalloutForm.competition}
                  onChange={(e) => setNewCalloutForm({ ...newCalloutForm, competition: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('teams.newCo.rivalClub')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={tt('teams.newCo.rivalClubPh')}
                    value={newCalloutForm.rivalClub}
                    onChange={(e) => setNewCalloutForm({ ...newCalloutForm, rivalClub: e.target.value })}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('teams.newCo.rivalTeam')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={tt('teams.newCo.rivalTeamPh')}
                    value={newCalloutForm.rivalTeam}
                    onChange={(e) => setNewCalloutForm({ ...newCalloutForm, rivalTeam: e.target.value })}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>
            </AdminFormSection>

            <AdminFormSection>
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('teams.newCo.date')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={tt('teams.newCo.datePh')}
                    value={newCalloutForm.date}
                    onChange={(e) => setNewCalloutForm({ ...newCalloutForm, date: e.target.value })}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('teams.newCo.time')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="11:00"
                    value={newCalloutForm.time}
                    onChange={(e) => setNewCalloutForm({ ...newCalloutForm, time: e.target.value })}
                    className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                  />
                </div>
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('teams.newCo.address')}
                </label>
                <input
                  type="text"
                  required
                  placeholder={tt('teams.newCo.addressPh')}
                  value={newCalloutForm.address}
                  onChange={(e) => setNewCalloutForm({ ...newCalloutForm, address: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </AdminFormSection>
          </form>
        </AdminFormSheet>

        {/* SHEET: COMPARTIR CONVOCATORIA WHATSAPP */}
        <AdminTaskSheet
          isOpen={Boolean(isWhatsAppModalOpen && whatsAppCallout)}
          onClose={() => setIsWhatsAppModalOpen(false)}
          title={tt('teams.wa.title')}
          maxWidthClass="sm:max-w-lg"
          footer={
            whatsAppCallout ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(getWhatsAppMessage(whatsAppCallout, selectedTeam));
                    triggerDemoToast(tt('teams.wa.copiedTitle'), tt('teams.wa.copiedDesc'), 'success');
                  }}
                  className={`${ADMIN_BTN_SECONDARY} w-full`}
                >
                  <Copy className="w-4 h-4" />
                  <span>{tt('teams.wa.copy')}</span>
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(getWhatsAppMessage(whatsAppCallout, selectedTeam))}`}
                  target="_blank"
                  rel="noreferrer"
                  className={`${ADMIN_BTN_PRIMARY} w-full text-center`}
                >
                  <Share2 className="w-4 h-4" />
                  <span>{tt('teams.wa.open')}</span>
                </a>
              </div>
            ) : undefined
          }
        >
          {whatsAppCallout && (
            <div className="space-y-3 text-xs">
              <p className="text-slate-600 dark:text-slate-400">
                {tt('teams.wa.desc')}
              </p>

              <div className="p-4 rounded-[18px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] font-mono text-[11px] leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto text-[#0B1A2D] dark:text-slate-200">
                {getWhatsAppMessage(whatsAppCallout, selectedTeam)}
              </div>
            </div>
          )}
        </AdminTaskSheet>

        {/* SHEET: PROGRAMAR ENTRENAMIENTO */}
        <AdminFormSheet
          isOpen={isNewTrainingModalOpen}
          onClose={() => setIsNewTrainingModalOpen(false)}
          title={tt('teams.newTr.title')}
          eyebrow={selectedTeam.name}
          formId="team-new-training-form"
          cancelLabel={tt('common.cancel')}
          submitLabel={tt('teams.newTr.submit')}
          maxWidthClass="sm:max-w-lg"
        >
          <form id="team-new-training-form" onSubmit={handleCreateTraining} className="space-y-4">
            <AdminFormSection>
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('teams.newTr.day')}
                  </label>
                  <select
                    value={newTrainingForm.day}
                    onChange={(e) => setNewTrainingForm({ ...newTrainingForm, day: e.target.value })}
                    className={ADMIN_INPUT_CLASS}
                  >
                    {['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'].map((d) => (
                      <option key={d} value={d}>
                        {tt(`teams.day.${d}`)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('teams.newTr.time')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="20:00 - 21:30"
                    value={newTrainingForm.time}
                    onChange={(e) => setNewTrainingForm({ ...newTrainingForm, time: e.target.value })}
                    className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                  />
                </div>
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('teams.newTr.court')}
                </label>
                <select
                  value={newTrainingForm.courtName}
                  onChange={(e) => setNewTrainingForm({ ...newTrainingForm, courtName: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                >
                  {(courts || []).map((c: { id: string; name: string; surface?: string }) => (
                    <option key={c.id} value={c.name}>
                      {localizeCourtName(c.name, adminLanguage)} {c.surface ? `(${c.surface})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('teams.newTr.focus')}
                </label>
                <textarea
                  rows={3}
                  required
                  value={newTrainingForm.focus}
                  onChange={(e) => setNewTrainingForm({ ...newTrainingForm, focus: e.target.value })}
                  className={`${ADMIN_INPUT_CLASS} min-h-[84px]`}
                />
              </div>
            </AdminFormSection>

            <AdminFormSection
              title={
                <span className="inline-flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <span>{tt('teams.newTr.posSystem')}</span>
                </span>
              }
              rightSlot={
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                    newTrainingForm.positionMode === 'fixed'
                      ? 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 text-[#0B1A2D] dark:text-white'
                      : 'bg-[#B7F229]/25 text-[#0B1A2D] dark:bg-[#B7F229]/15 dark:text-[#B7F229]'
                  }`}
                >
                  {newTrainingForm.positionMode === 'fixed' ? tt('teams.tr.fixed') : tt('teams.tr.recommendedShort')}
                </span>
              }
            >
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setNewTrainingForm({ ...newTrainingForm, positionMode: 'recommended' })}
                  className={`p-3 rounded-[15px] border text-left transition cursor-pointer ${
                    newTrainingForm.positionMode === 'recommended'
                      ? 'bg-[#0B1A2D] border-[#0B1A2D] text-white dark:bg-[#B7F229] dark:border-[#B7F229] dark:text-[#0B1A2D] font-bold shadow-2xs'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:border-[#64748B]'
                  }`}
                >
                  <div className={ADMIN_FORM_CHOICE_TITLE_CLASS}>{tt('teams.tr.recommended')}</div>
                  <div
                    className={`${ADMIN_FORM_CHOICE_SUB_CLASS} font-normal mt-0.5 ${
                      newTrainingForm.positionMode === 'recommended'
                        ? 'text-white/80 dark:text-[#0B1A2D]/80'
                        : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    {tt('teams.newTr.recDesc')}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setNewTrainingForm({ ...newTrainingForm, positionMode: 'fixed' })}
                  className={`p-3 rounded-[15px] border text-left transition cursor-pointer ${
                    newTrainingForm.positionMode === 'fixed'
                      ? 'bg-[#0B1A2D] border-[#0B1A2D] text-white dark:bg-[#B7F229] dark:border-[#B7F229] dark:text-[#0B1A2D] font-bold shadow-2xs'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:border-[#64748B]'
                  }`}
                >
                  <div className={`${ADMIN_FORM_CHOICE_TITLE_CLASS} flex items-center gap-1`}>
                    <Lock
                      className={`w-3 h-3 ${
                        newTrainingForm.positionMode === 'fixed'
                          ? 'text-[#B7F229] dark:text-[#0B1A2D]'
                          : 'text-[#0B1A2D] dark:text-[#B7F229]'
                      }`}
                    />
                    <span>{tt('teams.tr.fixed')}</span>
                  </div>
                  <div
                    className={`${ADMIN_FORM_CHOICE_SUB_CLASS} font-normal mt-0.5 ${
                      newTrainingForm.positionMode === 'fixed'
                        ? 'text-white/80 dark:text-[#0B1A2D]/80'
                        : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    {tt('teams.newTr.fixDesc')}
                  </div>
                </button>
              </div>
            </AdminFormSection>
          </form>
        </AdminFormSheet>
      </div>
    );
  }

  // =========================================================================
  // VISTA PRINCIPAL: EQUIPOS (DISEÑO MINIMALISTA SETMIO)
  // =========================================================================
  return (
    <div className="max-w-7xl mx-auto pb-24 sm:pb-16 space-y-7 sm:space-y-8 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased animate-in fade-in duration-150 motion-reduce:animate-none">
      {/* 1. Cabecera Limpia con Título "Equipos" + Botón "+" directo + Selector de Sede Unificado */}
      <AdminSectionHeader
        title={tt('teams.title')}
        allowAllVenues={true}
        rightSlot={
          <button
            type="button"
            onClick={openNewTeamForm}
            className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
            title={tt('teams.createBtn')}
            aria-label={tt('teams.createBtn')}
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </button>
        }
      />

      <AdminKPIStrip
        mobileColumns={3}
        items={[
          {
            label: tt('teams.kpi.teams'),
            value: venueScopedTeams.length,
            hint: isAllVenues ? tt('teams.kpi.allVenues') : tt('teams.kpi.currentVenue'),
            icon: Shield,
          },
          {
            label:
              venueScopedTeams.length > 0 && venueScopedTeams.every((t) => t.gender === 'femenino')
                ? tt('teams.kpi.playersF')
                : tt('teams.kpi.playersM'),
            value: totalVenuePlayers,
            hint:
              venueScopedTeams.length > 0 && venueScopedTeams.every((t) => t.gender === 'femenino')
                ? tt('teams.kpi.fedF')
                : tt('teams.kpi.fedM'),
            icon: Users,
          },
          {
            label: tt('teams.kpi.upcoming'),
            value: upcomingCalloutsCount,
            hint: tt('teams.kpi.callouts'),
            icon: Calendar,
            accent: upcomingCalloutsCount > 0,
          },
        ]}
      />

      {/* 2. Barra de Búsqueda + Filtro Flotando Directamente en Una Única Línea */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 w-full">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder={tt('teams.searchPh')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={ADMIN_SEARCH_INPUT_CLASS}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label={tt('teams.clearSearch')}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsFilterModalOpen(true)}
            aria-label={tt('teams.filtersAria')}
            title={tt('teams.filters')}
            className={`shrink-0 min-h-[44px] px-4 rounded-full text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer border shadow-2xs active:scale-95 ${
              activeFiltersCount > 0
                ? 'bg-[#0B1A2D] text-[#B7F229] border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                : 'bg-white dark:bg-[#0E2239] border-slate-200/90 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#132A45]'
            }`}
          >
            <Filter className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">{tt('teams.filters')}</span>
            {activeFiltersCount > 0 && (
              <span className="w-4 h-4 rounded-full tabular-nums text-[10px] flex items-center justify-center font-extrabold bg-[#B7F229] text-[#0B1A2D] dark:bg-[#0B1A2D] dark:text-[#B7F229]">
                {activeFiltersCount}
              </span>
            )}
          </button>
        </div>

        {/* Chips activos directamente sobre el fondo si hay filtros */}
        {activeFiltersCount > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {filterGender !== 'all' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-semibold">
                <span>{tt('teams.chip.gender', { val: tt(`teams.gender.${filterGender}`) })}</span>
                <button type="button" onClick={() => setFilterGender('all')} className="text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {filterAge !== 'all' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-semibold">
                <span>{tt('teams.chip.age', { val: tt(`teams.age.${filterAge}`) })}</span>
                <button type="button" onClick={() => setFilterAge('all')} className="text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setFilterGender('all');
                setFilterAge('all');
              }}
              className="text-xs text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white font-semibold transition cursor-pointer px-2 py-1"
            >
              {tt('teams.clear')}
            </button>
          </div>
        )}
      </div>

      {/* 3. Grid de Tarjetas de Equipos */}
      {filteredTeams.length === 0 ? (
        <div className={`${ADMIN_CARD_CLASS} p-12 mb-8 text-center space-y-3`}>
          <Shield className="w-10 h-10 text-slate-400 mx-auto opacity-50" />
          <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">
            {tt('teams.empty.title')}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            {tt('teams.empty.desc')}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setFilterGender('all');
              setFilterAge('all');
            }}
            className={ADMIN_BTN_SECONDARY}
          >
            {tt('teams.empty.reset')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 mb-8">
          {filteredTeams.map((team) => (
            <div
              key={team.id}
              className="rounded-3xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] hover:border-[#0B1A2D]/30 dark:hover:border-[#B7F229]/50 shadow-2xs overflow-hidden flex flex-col justify-between transition group hover:shadow-md"
            >
              {/* Imagen representativa del equipo */}
              <div className="relative h-44 w-full bg-[#071220] overflow-hidden">
                <TeamBannerImage
                  src={team.photoUrl}
                  alt={team.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-linear-to-t from-[#071220] via-[#071220]/30 to-transparent" />

                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-[#B7F229] text-[#0B1A2D] font-extrabold text-[10px] uppercase shadow-sm truncate max-w-[60%]">
                    {team.category}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#071220]/85 backdrop-blur-xs text-white text-[10px] font-bold border border-white/15 shrink-0">
                    {tt(`teams.gender.${team.gender}`)} · {tt(`teams.age.${team.ageGroup}`)}
                  </span>
                </div>

                {(isMultiVenueActive || team.venueName) && (
                  <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/95 dark:bg-[#071220]/95 border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-100 text-[10.5px] font-bold shadow-sm">
                    <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                    <span className="truncate max-w-[200px]">
                      {cleanVenueShortName(team.venueName, team.venueId)}
                    </span>
                  </div>
                )}
              </div>

              {/* Contenido del equipo */}
              <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white leading-tight">
                    {team.name}
                  </h2>

                  <div className="space-y-2 text-xs text-slate-500 dark:text-slate-400 pt-2.5 border-t border-slate-100 dark:border-[#1A314D]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                        <Crown className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
                        <span>
                          {isFemalePlayerName(team.captainName) || team.gender === 'femenino'
                            ? tt('teams.card.captainF')
                            : tt('teams.card.captainM')}
                        </span>
                      </span>
                      <strong className="text-[#0B1A2D] dark:text-slate-100 font-bold truncate">
                        {team.captainName}
                      </strong>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span>{isFemalePlayerName(team.coachName) ? tt('teams.card.coachF') : tt('teams.card.coachM')}</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300 truncate">
                        {team.coachName}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span>
                        {team.gender === 'femenino' ||
                        (team.players.length > 0 && team.players.every((p) => isFemalePlayerName(p.name)))
                          ? tt('teams.kpi.playersF')
                          : tt('teams.kpi.playersM')}
                      </span>
                      <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
                        {tt(team.players.length === 1 ? 'teams.card.licenseOne' : 'teams.card.licenses', { count: team.players.length })}
                      </span>
                    </div>
                  </div>

                  {(() => {
                    const nextUpcoming = [...team.callouts]
                      .filter((c) => resolveCalloutStatus(c, nowMsForCallouts) === 'upcoming')
                      .sort(compareCalloutsAsc)[0];
                    if (!nextUpcoming) return null;
                    return (
                      <div className="p-2.5 rounded-[14px] bg-slate-50 dark:bg-[#071220] border border-slate-200/70 dark:border-[#1A314D] text-[11px] text-slate-600 dark:text-slate-400 flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 truncate">
                          <Navigation className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                          <span className="truncate">{tt('teams.card.nextMatch')}</span>
                        </span>
                        <span className="font-bold text-[#0B1A2D] dark:text-white shrink-0 whitespace-nowrap tabular-nums">
                          {formatCalloutShortDate(nextUpcoming.date, adminLanguage)}
                        </span>
                      </div>
                    );
                  })()}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-[#1A314D]">
                  <button
                    type="button"
                    onClick={() => openTeamDetail(team)}
                    className={`${ADMIN_BTN_PRIMARY} w-full text-xs`}
                  >
                    <span>{tt('teams.card.viewTeam')}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SHEET: FILTROS (GÉNERO Y EDAD) */}
      <AdminFormSheet
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        title={tt('teams.flt.title')}
        eyebrow={tt('teams.title')}
        cancelLabel={tt('teams.flt.clearAll')}
        onCancelClick={() => {
          setFilterGender('all');
          setFilterAge('all');
        }}
        submitLabel={tt('teams.flt.apply')}
        onSubmitClick={() => setIsFilterModalOpen(false)}
        maxWidthClass="sm:max-w-lg"
      >
        <div className="space-y-4">
          <AdminFormSection>
            <AdminFilterOptionGrid<'all' | 'masculino' | 'femenino' | 'mixto'>
              label={tt('teams.flt.gender')}
              value={filterGender}
              onChange={setFilterGender}
              columnsClass="grid-cols-2 sm:grid-cols-4"
              options={(['all', 'masculino', 'femenino', 'mixto'] as const).map((g) => ({
                value: g,
                label: tt(`teams.gender.${g}`),
              }))}
            />
          </AdminFormSection>

          <AdminFormSection>
            <AdminFilterOptionGrid<'all' | 'absoluto' | 'veteranos' | 'menores'>
              label={tt('teams.flt.age')}
              value={filterAge}
              onChange={setFilterAge}
              columnsClass="grid-cols-2 sm:grid-cols-4"
              options={(['all', 'absoluto', 'veteranos', 'menores'] as const).map((a) => ({
                value: a,
                label: tt(`teams.age.${a}`),
              }))}
            />
          </AdminFormSection>
        </div>
      </AdminFormSheet>

      {/* SHEET: NUEVO EQUIPO */}
      <AdminFormSheet
        isOpen={isNewTeamModalOpen}
        onClose={() => setIsNewTeamModalOpen(false)}
        title={tt('teams.createBtn')}
        eyebrow={tt('teams.newTeam.eyebrow')}
        formId="team-new-team-form"
        summaryLeft={newTeamForm.name.trim() || tt('teams.newTeam.defaultName')}
        summaryRight={newTeamForm.category.trim() || tt(`teams.gender.${newTeamForm.gender}`)}
        submitLabel={tt('teams.newTeam.submit')}
        maxWidthClass="sm:max-w-lg"
      >
        <form id="team-new-team-form" onSubmit={handleCreateTeam} className="space-y-4">
          <AdminFormSection>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('teams.newTeam.name')}
              </label>
              <input
                type="text"
                required
                placeholder={tt('teams.newTeam.namePh')}
                value={newTeamForm.name}
                onChange={(e) => setNewTeamForm({ ...newTeamForm, name: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('teams.newTeam.category')}
              </label>
              <input
                type="text"
                required
                placeholder={tt('teams.newTeam.catPh')}
                value={newTeamForm.category}
                onChange={(e) => setNewTeamForm({ ...newTeamForm, category: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('teams.newTeam.gender')}
                </label>
                <select
                  value={newTeamForm.gender}
                  onChange={(e) =>
                    setNewTeamForm({
                      ...newTeamForm,
                      gender: e.target.value as 'masculino' | 'femenino' | 'mixto',
                    })
                  }
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="masculino">{tt('teams.gender.masculino')}</option>
                  <option value="femenino">{tt('teams.gender.femenino')}</option>
                  <option value="mixto">{tt('teams.gender.mixto')}</option>
                </select>
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('teams.newTeam.age')}
                </label>
                <select
                  value={newTeamForm.ageGroup}
                  onChange={(e) =>
                    setNewTeamForm({
                      ...newTeamForm,
                      ageGroup: e.target.value as 'absoluto' | 'veteranos' | 'menores',
                    })
                  }
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="absoluto">{tt('teams.age.absoluto')}</option>
                  <option value="veteranos">{tt('teams.age.veteranosOpt')}</option>
                  <option value="menores">{tt('teams.age.menoresOpt')}</option>
                </select>
              </div>
            </div>
          </AdminFormSection>

          <AdminFormSection>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-2">
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('teams.newTeam.captain')}
                </label>
                <input
                  type="text"
                  placeholder={tt('teams.newTeam.captainPh')}
                  value={newTeamForm.captainName}
                  onChange={(e) => setNewTeamForm({ ...newTeamForm, captainName: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
                <label className="flex items-center gap-2 cursor-pointer select-none pt-0.5">
                  <AdminCheckbox
                    checked={newTeamForm.captainPlays}
                    onChange={(e) => setNewTeamForm({ ...newTeamForm, captainPlays: e.target.checked })}
                    size="sm"
                  />
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {tt('teams.ch.alsoPlays')}
                  </span>
                </label>
              </div>

              <div className="space-y-2">
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('teams.newTeam.coach')}
                </label>
                <input
                  type="text"
                  placeholder={tt('teams.newTeam.coachPh')}
                  value={newTeamForm.coachName}
                  onChange={(e) => setNewTeamForm({ ...newTeamForm, coachName: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
                <label className="flex items-center gap-2 cursor-pointer select-none pt-0.5">
                  <AdminCheckbox
                    checked={newTeamForm.coachPlays}
                    onChange={(e) => setNewTeamForm({ ...newTeamForm, coachPlays: e.target.checked })}
                    size="sm"
                  />
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {tt('teams.ch.alsoPlays')}
                  </span>
                </label>
              </div>
            </div>
          </AdminFormSection>

          <AdminFormSection>
            {realVenues.length > 0 && (
              <div>
                <label className={`${ADMIN_FORM_LABEL_CLASS} flex items-center gap-1.5`}>
                  <MapPin className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <span>{tt('teams.newTeam.venue')}</span>
                </label>
                <select
                  value={newTeamForm.venueId}
                  onChange={(e) => setNewTeamForm({ ...newTeamForm, venueId: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                >
                  {realVenues.map((v) => (
                    <option key={v.id} value={v.id}>
                      {localizeVenueName(v.name, adminLanguage)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('teams.newTeam.photo')}
              </label>
              <input
                type="url"
                placeholder="https://images.unsplash.com/photo-..."
                value={newTeamForm.photoUrl}
                onChange={(e) => setNewTeamForm({ ...newTeamForm, photoUrl: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('teams.newTeam.initPlayers')}
              </label>
              <textarea
                rows={3}
                placeholder={'Carlos Méndez\nDiego Soto\nMateo Varela'}
                value={newTeamForm.initialPlayersText}
                onChange={(e) => setNewTeamForm({ ...newTeamForm, initialPlayersText: e.target.value })}
                className={`${ADMIN_INPUT_CLASS} min-h-[84px]`}
              />
            </div>
          </AdminFormSection>
        </form>
      </AdminFormSheet>
    </div>
  );
};

export default AdminTeams;
