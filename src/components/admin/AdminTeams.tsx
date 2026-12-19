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
import { formatLevelEs, getRelativeIsoDate } from '../../lib/format';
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

const formatCalloutShortDate = (rawDate: string): string => {
  const trimmed = (rawDate || '').trim();
  if (!trimmed) return '';
  const parts = trimmed.split(/\s+/);
  if (parts.length >= 3) {
    const dayPrefix = parts[0].slice(0, 3);
    const dayNum = parts[1];
    const monthShort = parts[2].slice(0, 3);
    return `${dayPrefix} ${dayNum} ${monthShort}`;
  }
  return trimmed;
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
    updatedAt: '14/12/2026',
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
    updatedAt: '12/12/2026',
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
    updatedAt: '10/12/2026',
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
    updatedAt: '12/12/2026',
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
    updatedAt: '12/12/2026',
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

  const realVenues = (venues || []).filter((v) => v.id !== 'all');
  const isMultiVenueActive = Boolean(isMultiVenue) && realVenues.length > 1;
  const isAllVenues =
    !isMultiVenueActive || isConsolidatedView || !selectedVenueId || selectedVenueId === 'all';
  const effectiveVenueId =
    selectedVenueId && selectedVenueId !== 'all'
      ? selectedVenueId
      : realVenues[0]?.id || 'venue-san-mateo';

  const [teams, setTeams] = useState<ClubTeamFull[]>(() => {
    try {
      const saved = localStorage.getItem('setmio_demo_teams_v8');
      if (!saved) return INITIAL_TEAMS;
      const parsed = JSON.parse(saved) as ClubTeamFull[];
      if (!Array.isArray(parsed)) return INITIAL_TEAMS;
      return parsed.map((team) => {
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
      localStorage.setItem('setmio_demo_teams_v8', JSON.stringify(teams));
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
      'Equipo Creado',
      `"${created.name}" registrado con éxito.`,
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
      setExtCompError('Introduce el nombre de la competición.');
      return;
    }
    if (!safeUrl) {
      setExtCompError('Introduce un enlace válido que empiece por https:// o http://.');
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
      'Competición añadida',
      `"${cleanName}" se ha guardado como competición externa.`,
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
      'Sesión de Entrenamiento Programada',
      `Sesión para ${newTrainingForm.day} a las ${newTrainingForm.time} (${newTrainingForm.positionMode === 'fixed' ? 'Posiciones Fijas' : 'Posiciones Recomendadas'}).`,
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
      isFemaleCaptain ? 'Capitana actualizada' : 'Capitán actualizado',
      `${player.name} ha sido ${isFemaleCaptain ? 'designada capitana oficial' : 'designado capitán oficial'} de "${selectedTeam.name}".`,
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
      selectedTeam.gender === 'femenino' ? 'Jugadora fichada' : 'Jugador fichado',
      `${newP.name} ha sido ${selectedTeam.gender === 'femenino' ? 'añadida' : 'añadido'} a la plantilla oficial.`,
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
    triggerDemoToast('Convocatoria Abierta', `Se ha generado la convocatoria para el encuentro vs ${created.rivalTeam}.`, 'success');
  };

  // Generate WhatsApp text for callout
  const getWhatsAppMessage = (call: MatchCallout, team: ClubTeamFull) => {
    const confirmed = call.attendance.filter((a) => a.status === 'confirmed');
    const doubts = call.attendance.filter((a) => a.status === 'doubt');
    const declined = call.attendance.filter((a) => a.status === 'declined');
    const isFemaleTeam =
      team.gender === 'femenino' ||
      (team.players.length > 0 && team.players.every((p) => isFemalePlayerName(p.name)));

    return `🎾 *CONVOCATORIA OFICIAL — ${team.name.toUpperCase()}*
🏆 *Competición:* ${call.competition}
⚔️ *Rival:* ${call.rivalTeam} (${call.rivalClub})
📅 *Fecha:* ${call.date}
⏰ *Hora Citación:* ${call.time}
📍 *Lugar:* ${call.address}
🗺️ *Ruta Google Maps:* https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(call.address)}

👑 *${isFemaleTeam ? 'Capitana' : 'Capitán'}:* ${team.captainName}
📋 *${isFemalePlayerName(team.coachName) ? 'Entrenadora' : 'Entrenador'}:* ${team.coachName}

✅ *${isFemaleTeam ? 'JUGADORAS CONFIRMADAS' : 'JUGADORES CONFIRMADOS'} (${confirmed.length}):*
${confirmed.map((p, i) => `${i + 1}. ${p.playerName}`).join('\n')}

⏳ *PENDIENTES DE CONFIRMAR (${doubts.length}):*
${doubts.map((p) => `• ${p.playerName}`).join('\n')}

❌ *BAJAS NOTIFICADAS (${declined.length}):*
${declined.map((p) => `• ${p.playerName}`).join('\n')}

⚠️ *Por favor, confirmad asistencia antes del jueves a las 20:00h en la app del club.*`;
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

  const totalVenuePlayers = venueScopedTeams.reduce((sum, t) => sum + t.players.length, 0);
  const upcomingCalloutsCount = venueScopedTeams.reduce(
    (sum, t) => sum + t.callouts.filter((c) => c.status === 'upcoming').length,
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
    const upcomingCallout = selectedTeam.callouts.find((c) => c.status === 'upcoming');
    const currentPoints = selectedTeam.standings?.find((s) => s.isOurClub)?.points ?? 9;
    const currentPos = selectedTeam.standings?.find((s) => s.isOurClub)?.position ?? 1;
    const upcomingCalloutCount = upcomingCallout ? upcomingCallout.attendance.length : 0;
    const resolvedTeamVenueShort = cleanVenueShortName(
      selectedTeam.venueName || realVenues[0]?.name || 'Sede Narón',
      selectedTeam.venueId
    );
    const captainRoleLabel =
      isFemalePlayerName(selectedTeam.captainName) || selectedTeam.gender === 'femenino'
        ? 'Capitana'
        : 'Capitán';
    const hasLiveMatch = Boolean(selectedTeam.matches?.some((m) => m.status === 'live'));
    const teamStatusLabel = hasLiveMatch
      ? 'En juego'
      : upcomingCallout || (selectedTeam.matches?.length ?? 0) > 0
        ? 'En competición'
        : 'Activo';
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
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[11.5px] font-bold text-[#0B1A2D] dark:text-[#B7F229] capitalize shadow-2xs">
              <Shield className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
              <span>
                {selectedTeam.gender} · {selectedTeam.ageGroup}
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
              <span>Entr.: {selectedTeam.coachName}</span>
            </>
          }
          actions={[
            {
              id: 'team-callout',
              label: 'Convocar',
              icon: Navigation,
              variant: 'primary',
              onClick: () => setIsNewCalloutModalOpen(true),
            },
            {
              id: 'team-add-player',
              label: selectedTeam.gender === 'femenino' ? 'Añadir jugadora' : 'Añadir jugador',
              icon: Plus,
              variant: 'secondary',
              onClick: () => setIsAddPlayerModalOpen(true),
            },
          ]}
          menuItems={[
            {
              id: 'team-new-training',
              label: 'Programar entreno',
              icon: Dumbbell,
              onClick: () => setIsNewTrainingModalOpen(true),
            },
            ...(upcomingCallout
              ? [
                  {
                    id: 'team-share-callout',
                    label: 'Compartir convocatoria',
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
              label: 'Ver clasificación',
              icon: Trophy,
              dividerBefore: true,
              onClick: () => setActiveTeamTab('standings'),
            },
            {
              id: 'team-coaching',
              label: 'Cuerpo técnico',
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
              label: 'Plantilla',
              value: totalPlayers,
              hint: totalPlayers === 1 ? 'ficha activa' : 'fichas activas',
              icon: Users,
              onClick: () => setActiveTeamTab('players'),
            },
            {
              id: 'team-kpi-position',
              label: 'Puesto Liga',
              value: `#${currentPos}`,
              hint: `${currentPoints} pts clasif.`,
              icon: Trophy,
              accent: true,
              accentColor: 'lime',
              onClick: () => setActiveTeamTab('standings'),
            },
            {
              id: 'team-kpi-callouts',
              label: 'Convocados',
              value: upcomingCalloutCount,
              hint: 'próx. partido',
              icon: Navigation,
              onClick: () => setActiveTeamTab('callouts'),
            },
            {
              id: 'team-kpi-trainings',
              label: 'Entrenos',
              value: selectedTeam.trainings.length,
              hint: 'turnos/sem.',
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
            { id: 'players', label: `Plantilla (${totalPlayers})`, icon: Users },
            { id: 'standings', label: 'Clasificación', icon: Trophy },
            {
              id: 'competitions',
              label: `Competiciones (${(selectedTeam.competitions ?? []).length})`,
              icon: Flag,
            },
            { id: 'matches', label: 'Partidos', icon: Calendar },
            { id: 'callouts', label: `Convocatorias (${selectedTeam.callouts.length})`, icon: Navigation },
            { id: 'trainings', label: `Entrenamientos (${selectedTeam.trainings.length})`, icon: Dumbbell },
            { id: 'coaching', label: 'Cuerpo Técnico', icon: Award },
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
                  <span>{isFemaleTeam ? 'Jugadoras inscritas' : 'Jugadores inscritos'}</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isFemaleTeam
                    ? 'Haz clic en cualquier jugadora para abrir su perfil o asignarla como capitana.'
                    : 'Haz clic en cualquier jugador para abrir su perfil o asignarlo como capitán.'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsAddPlayerModalOpen(true)}
                className="min-h-[44px] px-4 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:hover:brightness-95 font-bold text-xs flex items-center gap-1.5 transition shadow-2xs self-start sm:self-auto cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{isFemaleTeam ? 'Añadir jugadora' : 'Añadir jugador'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className={`${ADMIN_CARD_CLASS} p-3.5 flex items-center justify-between gap-3`}>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    {isCaptainFemale ? 'Capitana' : 'Capitán'}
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
                  {captainIsPlayer ? 'Juega en el equipo' : 'No juega en el equipo'}
                </span>
              </div>

              <div className={`${ADMIN_CARD_CLASS} p-3.5 flex items-center justify-between gap-3`}>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    {isCoachFemale ? 'Entrenadora' : 'Entrenador'}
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
                  {coachIsPlayer ? 'Juega en el equipo' : 'No juega en el equipo'}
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
                                  title={isFemaleTeam ? 'Capitana oficial' : 'Capitán oficial'}
                                >
                                  <Crown className="w-3.5 h-3.5" />
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] tabular-nums text-slate-400">
                              Licencia: {p.federationLicense || 'FGP-Oficial'}
                            </div>
                          </div>
                        </div>

                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#071220] text-[#0B1A2D] dark:text-[#B7F229] border border-slate-200/70 dark:border-[#1A314D] text-[10px] font-bold tabular-nums">
                          Nivel {formatLevelEs(p.level)}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100 dark:border-[#1A314D]">
                        <div className="p-2.5 rounded-[14px] bg-slate-50 dark:bg-[#071220] border border-slate-200/60 dark:border-[#1A314D]">
                          <span className="text-[10px] text-slate-400 block font-bold">Lado de Pista</span>
                          <span className="font-bold text-[#0B1A2D] dark:text-slate-200">{p.position}</span>
                        </div>
                        <div className="p-2.5 rounded-[14px] bg-slate-50 dark:bg-[#071220] border border-slate-200/60 dark:border-[#1A314D]">
                          <span className="text-[10px] text-slate-400 block font-bold">Teléfono</span>
                          <span className="font-bold text-[#0B1A2D] dark:text-slate-200 truncate block tabular-nums">
                            {p.phone || 'Sin registrar'}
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
                        <span>Ver Perfil</span>
                      </button>

                      {!isCap && (
                        <button
                          type="button"
                          onClick={() => handleSetCaptain(p)}
                          className="min-h-[40px] py-2 px-3.5 rounded-full border border-[#0B1A2D]/25 dark:border-[#1A314D] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 text-xs font-bold transition cursor-pointer inline-flex items-center justify-center gap-1"
                          title={isFemaleTeam ? 'Nombrar como capitana del equipo' : 'Nombrar como capitán del equipo'}
                        >
                          <Crown className="w-3.5 h-3.5 shrink-0" />
                          <span>{isFemaleTeam ? 'Capitana' : 'Capitán'}</span>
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
                  <span>Clasificación Oficial — {selectedTeam.category}</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Puntos, sets disputados y balance de partidos en la Federación Gallega de Pádel.
                </p>
              </div>

              <span className="px-3.5 py-1.5 rounded-full bg-slate-100 dark:bg-[#0E2239] text-[#0B1A2D] dark:text-[#B7F229] font-bold text-xs border border-slate-200 dark:border-[#1A314D] self-start sm:self-auto">
                Fase Regular · 1ª Vuelta
              </span>
            </div>

            <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-[#071220] border-b border-slate-200 dark:border-[#1A314D] text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="py-3 px-4 text-center w-12">Pos</th>
                      <th className="py-3 px-4">Equipo</th>
                      <th className="py-3 px-3 text-center">PJ</th>
                      <th className="py-3 px-3 text-center">PG</th>
                      <th className="py-3 px-3 text-center">PP</th>
                      <th className="py-3 px-3 text-center">Sets +</th>
                      <th className="py-3 px-3 text-center">Sets -</th>
                      <th className="py-3 px-3 text-center">Dif Sets</th>
                      <th className="py-3 px-4 text-right">Puntos</th>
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
                                Nuestro Club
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
                            {row.points} pts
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
                    <span>Calendario de partidos y resultados</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Enfrentamientos, pistas asignadas, parejas y jugadores del equipo.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsNewCalloutModalOpen(true)}
                  className="min-h-[44px] px-4 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:hover:brightness-95 font-bold text-xs flex items-center gap-1.5 transition shadow-2xs self-start sm:self-auto cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Programar partido</span>
                </button>
              </div>

              <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
                {teamMatches.length === 0 ? (
                  <div className="p-10 text-center space-y-2">
                    <Calendar className="w-9 h-9 mx-auto text-slate-300 dark:text-slate-600" />
                    <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                      No hay partidos registrados
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Programa un encuentro para verlo en el calendario del equipo.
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
                                  {match.date} · {match.time} h
                                </span>
                                <span aria-hidden="true">·</span>
                                <span
                                  className={
                                    match.isHome
                                      ? 'text-[#0B1A2D] dark:text-[#B7F229] font-bold'
                                      : 'text-slate-500 dark:text-slate-400'
                                  }
                                >
                                  {match.isHome ? 'Local' : 'Visitante'}
                                </span>
                              </div>

                              <h3 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug">
                                {match.homeTeam} <span className="font-semibold text-slate-400">vs</span> {match.awayTeam}
                              </h3>
                            </div>

                            <div className="shrink-0 text-right">
                              {isPlayed ? (
                                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] font-extrabold text-xs tabular-nums whitespace-nowrap">
                                  {computeMatchAggregateResult(match) || 'Finalizado'}
                                </span>
                              ) : isLive ? (
                                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#8B5CF6] text-white font-bold text-xs whitespace-nowrap">
                                  En juego
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-slate-100 dark:bg-[#132A45] text-slate-700 dark:text-slate-200 font-bold text-xs whitespace-nowrap">
                                  Programado
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <div className="flex items-start gap-1.5 min-w-0">
                              <MapPin className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0 mt-0.5" />
                              <span className="leading-snug">
                                {match.location} · {match.court}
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
                                <span>Cómo llegar</span>
                              </a>
                            )}
                          </div>

                          {hasPairs ? (
                            <div className="pt-2 space-y-2 border-t border-slate-100/80 dark:border-[#1A314D]/70">
                              <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                                Parejas y resultados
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
                                    ? `${formatCountLabel(
                                        fallbackPlayers.length,
                                        isFemaleTeam ? 'confirmada' : 'confirmado',
                                        isFemaleTeam ? 'confirmadas' : 'confirmados'
                                      )} en convocatoria`
                                    : `${formatCountLabel(
                                        fallbackPlayers.length,
                                        isFemaleTeam ? 'jugadora' : 'jugador',
                                        isFemaleTeam ? 'jugadoras' : 'jugadores'
                                      )} en plantilla`}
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
                    <span>Volver a convocatorias</span>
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
                    <span>Compartir</span>
                  </button>
                </div>

                <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
                  <div className="p-4 sm:p-5 space-y-2.5 border-b border-slate-100 dark:border-[#1A314D]">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                        {selectedCallout.status === 'finished' ? 'Finalizada' : 'Próxima'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {selectedCallout.date} · {selectedCallout.time} h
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
                        <span>Abrir en Maps</span>
                      </a>
                    </div>
                  </div>

                  <div className="px-4 py-3 sm:px-5 border-b border-slate-100 dark:border-[#1A314D] flex flex-col gap-1.5">
                    <div className="text-xs font-bold text-[#0B1A2D] dark:text-white tabular-nums">
                      {formatCountLabel(
                        counts.total,
                        isFemaleTeam ? 'convocada' : 'convocado',
                        isFemaleTeam ? 'convocadas' : 'convocados'
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold tabular-nums">
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-[#B7F229]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16] dark:bg-[#B7F229] shrink-0" />
                        <span>
                          {formatCountLabel(
                            counts.confirmed,
                            isFemaleTeam ? 'confirmada' : 'confirmado',
                            isFemaleTeam ? 'confirmadas' : 'confirmados'
                          )}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 shrink-0" />
                        <span>
                          {formatCountLabel(counts.declined, 'ausencia', 'ausencias')}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#6D28D9] dark:text-[#C4B5FD]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6] shrink-0" />
                        <span>
                          {formatCountLabel(counts.pending, 'pendiente', 'pendientes')}
                        </span>
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {isFemaleTeam
                        ? 'Toca sobre una jugadora para cambiar su estado.'
                        : 'Toca sobre un jugador para cambiar su estado.'}
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                    {selectedCallout.attendance.map((att) => {
                      const player = selectedTeam.players.find((p) => p.id === att.playerId);
                      const isConfirmed = att.status === 'confirmed';
                      const isPending = att.status === 'doubt';
                      const statusLabel = isConfirmed
                        ? isFemaleTeam
                          ? 'Confirmada'
                          : 'Confirmado'
                        : isPending
                          ? 'Pendiente'
                          : 'Ausencia notificada';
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
                                  Nivel {formatLevelEs(player.level)} · {player.position}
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
                    <span>Convocatorias y asistencia</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isFemaleTeam
                      ? 'Abre una convocatoria para revisar y actualizar la asistencia de las jugadoras.'
                      : 'Abre una convocatoria para revisar y actualizar la asistencia de los jugadores.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsNewCalloutModalOpen(true)}
                  className="min-h-[44px] px-4 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:hover:brightness-95 font-bold text-xs flex items-center gap-1.5 transition shadow-2xs self-start sm:self-auto cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Convocar encuentro</span>
                </button>
              </div>

              <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
                {selectedTeam.callouts.length === 0 ? (
                  <div className="p-10 text-center space-y-2">
                    <Navigation className="w-9 h-9 mx-auto text-slate-300 dark:text-slate-600" />
                    <div className="font-bold text-sm text-[#0B1A2D] dark:text-white">
                      No hay convocatorias activas para este equipo
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                      {isFemaleTeam
                        ? 'Crea una nueva convocatoria para citar a las jugadoras y confirmar su asistencia.'
                        : 'Crea una nueva convocatoria para citar a los jugadores y confirmar su asistencia.'}
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                    {selectedTeam.callouts.map((call) => {
                      const counts = getAttendanceCounts(call);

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
                                {formatCalloutShortDate(call.date)} · {call.time} h
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#0B1A2D] dark:text-[#B7F229] font-bold">
                                {call.status === 'finished' ? 'Finalizada' : 'Próxima'}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                {formatCountLabel(
                                  counts.total,
                                  isFemaleTeam ? 'convocada' : 'convocado',
                                  isFemaleTeam ? 'convocadas' : 'convocados'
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
                                  {formatCountLabel(
                                    counts.confirmed,
                                    isFemaleTeam ? 'confirmada' : 'confirmado',
                                    isFemaleTeam ? 'confirmadas' : 'confirmados'
                                  )}
                                </span>
                              </span>
                              <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 shrink-0" />
                                <span>
                                  {formatCountLabel(counts.declined, 'ausencia', 'ausencias')}
                                </span>
                              </span>
                              <span className="inline-flex items-center gap-1.5 text-[#6D28D9] dark:text-[#C4B5FD]">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6] shrink-0" />
                                <span>
                                  {formatCountLabel(counts.pending, 'pendiente', 'pendientes')}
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
                  <span>Sesiones Semanales de Equipo & Táctica</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Pistas bloqueadas de forma recurrente, objetivos de preparación y ejercicios recomendados.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsNewTrainingModalOpen(true)}
                className="min-h-[44px] px-4 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:hover:brightness-95 font-bold text-xs flex items-center gap-1.5 transition shadow-2xs self-start sm:self-auto cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Añadir Sesión</span>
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
                        {tr.day} · {tr.time}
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
                        {tr.positionMode === 'fixed' ? 'Posiciones Fijas' : 'Modo Recomendado'}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#B7F229]/20 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] font-bold text-xs border border-[#B7F229]/30">
                        {localizeCourtName(tr.courtName, adminLanguage)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1 text-xs">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">
                      Enfoque Técnico y Táctico:
                    </span>
                    <p className="text-slate-700 dark:text-slate-300 font-medium">
                      {tr.focus}
                    </p>
                  </div>

                  <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{isFemalePlayerName(selectedTeam.coachName) ? 'Entrenadora' : 'Entrenador'}: {selectedTeam.coachName}</span>
                    <span className="text-[#0B1A2D] dark:text-[#B7F229] font-bold">Pista reservada en cuadrante</span>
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
                    <span>Competiciones del equipo</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Torneos y ligas gestionados en Setmio y enlaces a competiciones externas.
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
                    <span>Añadir competición externa</span>
                  </button>
                )}
              </div>

              {teamCompetitions.length === 0 ? (
                <div className={`${ADMIN_CARD_CLASS} p-8 text-center space-y-2`}>
                  <Flag className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
                  <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                    Sin competiciones vinculadas
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Añade un enlace a una liga o torneo externo para tenerlo siempre a mano.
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
                      ? (
                          {
                            registration_open: 'Inscripción abierta',
                            in_progress: 'En juego',
                            completed: 'Finalizada',
                            upcoming: 'Próximo',
                          } as Record<string, string>
                        )[linkedTournament.status]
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
                                  Externa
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
                              <span>Ver competición</span>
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
                              <span>Abrir enlace externo</span>
                            </a>
                          ) : (
                            <span className="text-xs text-slate-400">Enlace no disponible</span>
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
                title="Añadir competición externa"
                eyebrow={selectedTeam.name}
                formId="team-add-ext-comp-form"
                summaryLeft={extCompForm.name.trim() || 'Competición externa'}
                summaryRight="Enlace externo"
                submitLabel="Guardar"
                maxWidthClass="sm:max-w-md"
              >
                <form id="team-add-ext-comp-form" onSubmit={handleAddExternalCompetition} className="space-y-4">
                  <div>
                    <label className={ADMIN_FORM_LABEL_CLASS}>
                      Nombre de la competición *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej: Liga Interclubes Noroeste"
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
                      Enlace (URL) *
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
                      Se abrirá en una pestaña nueva del navegador.
                    </p>
                  </div>

                  {extCompError && (
                    <p className="text-xs font-semibold text-rose-600 dark:text-rose-400" role="alert">
                      {extCompError}
                    </p>
                  )}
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
                <span>Cuerpo Técnico y Liderazgo Deportivo</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Dirección técnica, capitanía y si forman parte de la plantilla de juego.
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
                      {isCoachFemale ? 'Entrenadora jefe' : 'Entrenador jefe'}
                    </span>
                    <h3 className="text-lg font-extrabold text-[#0B1A2D] dark:text-white">
                      {selectedTeam.coachName}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {selectedTeam.coachSpecialty || 'Alta Competición FIP & FGP'}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 text-xs pt-3 border-t border-slate-100 dark:border-[#1A314D]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">En plantilla:</span>{' '}
                    <span
                      className={`font-bold ${
                        coachIsPlayer
                          ? 'text-emerald-700 dark:text-[#B7F229]'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {coachIsPlayer ? 'También juega en el equipo' : 'No juega en el equipo'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">Contacto directo:</span>{' '}
                    <span className="font-bold tabular-nums text-[#0B1A2D] dark:text-slate-200">
                      {selectedTeam.coachPhone || '+34 600 11 22 33'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">Certificación:</span>{' '}
                    <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                      Nivel 2 Federación Española
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-[16px] bg-slate-50 dark:bg-[#071220] border border-slate-200/60 dark:border-[#1A314D] text-xs space-y-1">
                  <span className="font-bold text-[#0B1A2D] dark:text-white block">Filosofía de Juego:</span>
                  <p className="text-slate-600 dark:text-slate-400 text-[11px]">
                    {selectedTeam.tacticalStyle || 'Presión en la red y control de ritmos en puntos largos.'}
                  </p>
                </div>

                {coachIsPlayer && (
                  <button
                    type="button"
                    onClick={() => navigateToPlayerProfile(selectedTeam.coachName, 'teams')}
                    className="w-full min-h-[44px] py-2.5 px-4 rounded-full bg-slate-100 hover:bg-[#0B1A2D] hover:text-white dark:bg-[#071220] dark:hover:bg-[#B7F229] dark:hover:text-[#0B1A2D] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>{isCoachFemale ? 'Ver ficha de la entrenadora' : 'Ver ficha del entrenador'}</span>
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
                      {isCaptainFemale ? 'Capitana oficial' : 'Capitán oficial'}
                    </span>
                    <h3 className="text-lg font-extrabold text-[#0B1A2D] dark:text-white">
                      {selectedTeam.captainName}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Voz del equipo en acta arbitral y sorteos de pista.
                    </p>
                  </div>
                </div>

                <div className="space-y-2 text-xs pt-3 border-t border-slate-100 dark:border-[#1A314D]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">En plantilla:</span>{' '}
                    <span
                      className={`font-bold ${
                        captainIsPlayer
                          ? 'text-emerald-700 dark:text-[#B7F229]'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {captainIsPlayer ? 'También juega en el equipo' : 'No juega en el equipo'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">Funciones:</span>{' '}
                    <span className="font-bold text-[#0B1A2D] dark:text-slate-200">Alineación, actas y pista</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">Federación:</span>{' '}
                    <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                      {isCaptainFemale ? 'Habilitada para firma digital' : 'Habilitado para firma digital'}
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
                    <span>{isCaptainFemale ? 'Ver ficha de la capitana' : 'Ver ficha del capitán'}</span>
                  </button>
                ) : (
                  <div className="p-3 rounded-[14px] bg-slate-50 dark:bg-[#071220] border border-slate-200/60 dark:border-[#1A314D] text-[11px] text-slate-500 dark:text-slate-400">
                    {isCaptainFemale
                      ? 'Capitana externa: no figura como jugadora inscrita en la plantilla actual.'
                      : 'Capitán externo: no figura como jugador inscrito en la plantilla actual.'}
                  </div>
                )}
              </div>
            </div>
          </div>
          );
        })()}

        {/* SHEET: AÑADIR JUGADOR A LA PLANTILLA */}
        <AdminTaskSheet
          isOpen={isAddPlayerModalOpen}
          onClose={() => setIsAddPlayerModalOpen(false)}
          title={selectedTeam.gender === 'femenino' ? 'Añadir jugadora' : 'Añadir jugador'}
          subtitle={selectedTeam.name}
          maxWidthClass="sm:max-w-md"
          footer={
            <div className="grid grid-cols-2 gap-3 w-full">
              <button
                type="button"
                onClick={() => setIsAddPlayerModalOpen(false)}
                className={`${ADMIN_BTN_SECONDARY} w-full`}
              >
                Cancelar
              </button>
              <button
                type="submit"
                form="team-add-player-form"
                className={`${ADMIN_BTN_PRIMARY} w-full`}
              >
                {selectedTeam.gender === 'femenino' ? 'Añadir jugadora' : 'Añadir jugador'}
              </button>
            </div>
          }
        >
          <form id="team-add-player-form" onSubmit={handleAddPlayer} className="space-y-4">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {selectedTeam.gender === 'femenino'
                  ? 'Nombre completo de la jugadora *'
                  : 'Nombre completo del jugador *'}
              </label>
              <input
                type="text"
                required
                placeholder={selectedTeam.gender === 'femenino' ? 'Ej: Paula Loureiro' : 'Ej: Rodrigo Valenzuela'}
                value={newPlayerForm.name}
                onChange={(e) => setNewPlayerForm({ ...newPlayerForm, name: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="space-y-3.5">
              <AdminPlayerLevelSelector
                id="team-new-player-level"
                label="Nivel de juego (1,00 - 7,00)"
                value={newPlayerForm.level}
                onChange={(next) => setNewPlayerForm({ ...newPlayerForm, level: next })}
              />

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  Lado habitual
                </label>
                <select
                  value={newPlayerForm.position}
                  onChange={(e) => setNewPlayerForm({ ...newPlayerForm, position: e.target.value as 'Drive' | 'Revés' | 'Ambas' })}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="Revés">Revés</option>
                  <option value="Drive">Drive</option>
                  <option value="Ambas">Ambas</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  Teléfono móvil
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
                  Nº licencia FGP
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
                {selectedTeam.gender === 'femenino'
                  ? 'Designar directamente como capitana del equipo'
                  : 'Designar directamente como capitán del equipo'}
              </span>
            </label>
          </form>
        </AdminTaskSheet>

        {/* SHEET: NUEVA CONVOCATORIA DE PARTIDO */}
        <AdminTaskSheet
          isOpen={isNewCalloutModalOpen}
          onClose={() => setIsNewCalloutModalOpen(false)}
          title="Abrir convocatoria oficial"
          maxWidthClass="sm:max-w-lg"
          footer={
            <div className="grid grid-cols-2 gap-3 w-full">
              <button
                type="button"
                onClick={() => setIsNewCalloutModalOpen(false)}
                className={`${ADMIN_BTN_SECONDARY} w-full`}
              >
                Cancelar
              </button>
              <button
                type="submit"
                form="team-new-callout-form"
                className={`${ADMIN_BTN_PRIMARY} w-full`}
              >
                Lanzar convocatoria
              </button>
            </div>
          }
        >
          <form id="team-new-callout-form" onSubmit={handleCreateCallout} className="space-y-4">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Competición oficial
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
                  Club rival
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Club Pádel Coruña"
                  value={newCalloutForm.rivalClub}
                  onChange={(e) => setNewCalloutForm({ ...newCalloutForm, rivalClub: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  Equipo específico
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Coruña Pro A"
                  value={newCalloutForm.rivalTeam}
                  onChange={(e) => setNewCalloutForm({ ...newCalloutForm, rivalTeam: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  Fecha del encuentro
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Domingo 20 diciembre 2026"
                  value={newCalloutForm.date}
                  onChange={(e) => setNewCalloutForm({ ...newCalloutForm, date: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  Hora de citación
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
                Dirección / ubicación de la instalación
              </label>
              <input
                type="text"
                required
                placeholder="Calle, número, código postal y ciudad..."
                value={newCalloutForm.address}
                onChange={(e) => setNewCalloutForm({ ...newCalloutForm, address: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </form>
        </AdminTaskSheet>

        {/* SHEET: COMPARTIR CONVOCATORIA WHATSAPP */}
        <AdminTaskSheet
          isOpen={Boolean(isWhatsAppModalOpen && whatsAppCallout)}
          onClose={() => setIsWhatsAppModalOpen(false)}
          title="Difusión por WhatsApp"
          maxWidthClass="sm:max-w-lg"
          footer={
            whatsAppCallout ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(getWhatsAppMessage(whatsAppCallout, selectedTeam));
                    triggerDemoToast('Mensaje Copiado', 'Texto de la convocatoria copiado al portapapeles.', 'success');
                  }}
                  className={`${ADMIN_BTN_SECONDARY} w-full`}
                >
                  <Copy className="w-4 h-4" />
                  <span>Copiar texto</span>
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(getWhatsAppMessage(whatsAppCallout, selectedTeam))}`}
                  target="_blank"
                  rel="noreferrer"
                  className={`${ADMIN_BTN_PRIMARY} w-full text-center`}
                >
                  <Share2 className="w-4 h-4" />
                  <span>Abrir WhatsApp Web</span>
                </a>
              </div>
            ) : undefined
          }
        >
          {whatsAppCallout && (
            <div className="space-y-3 text-xs">
              <p className="text-slate-600 dark:text-slate-400">
                Mensaje formateado listo para enviar al grupo de WhatsApp del equipo con las confirmaciones actuales y el enlace de Google Maps:
              </p>

              <div className="p-4 rounded-[18px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] font-mono text-[11px] leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto text-[#0B1A2D] dark:text-slate-200">
                {getWhatsAppMessage(whatsAppCallout, selectedTeam)}
              </div>
            </div>
          )}
        </AdminTaskSheet>

        {/* SHEET: PROGRAMAR ENTRENAMIENTO */}
        <AdminTaskSheet
          isOpen={isNewTrainingModalOpen}
          onClose={() => setIsNewTrainingModalOpen(false)}
          title="Programar entrenamiento"
          maxWidthClass="sm:max-w-lg"
          footer={
            <div className="grid grid-cols-2 gap-3 w-full">
              <button
                type="button"
                onClick={() => setIsNewTrainingModalOpen(false)}
                className={`${ADMIN_BTN_SECONDARY} w-full`}
              >
                Cancelar
              </button>
              <button
                type="submit"
                form="team-new-training-form"
                className={`${ADMIN_BTN_PRIMARY} w-full`}
              >
                Guardar sesión
              </button>
            </div>
          }
        >
          <form id="team-new-training-form" onSubmit={handleCreateTraining} className="space-y-4">
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  Día de la semana
                </label>
                <select
                  value={newTrainingForm.day}
                  onChange={(e) => setNewTrainingForm({ ...newTrainingForm, day: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                >
                  {['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'].map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  Horario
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
                Pista asignada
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
                Enfoque técnico / táctico
              </label>
              <textarea
                rows={3}
                required
                value={newTrainingForm.focus}
                onChange={(e) => setNewTrainingForm({ ...newTrainingForm, focus: e.target.value })}
                className={`${ADMIN_INPUT_CLASS} min-h-[84px]`}
              />
            </div>

            <div className="p-3.5 rounded-[18px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="font-bold text-[#0B1A2D] dark:text-slate-200 text-[12px] flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <span>Sistema de posiciones y parejas</span>
                </label>
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                    newTrainingForm.positionMode === 'fixed'
                      ? 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 text-[#0B1A2D] dark:text-white'
                      : 'bg-[#B7F229]/25 text-[#0B1A2D] dark:bg-[#B7F229]/15 dark:text-[#B7F229]'
                  }`}
                >
                  {newTrainingForm.positionMode === 'fixed' ? 'Posiciones Fijas' : 'Recomendadas'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setNewTrainingForm({ ...newTrainingForm, positionMode: 'recommended' })}
                  className={`p-3 rounded-[18px] border text-left transition cursor-pointer ${
                    newTrainingForm.positionMode === 'recommended'
                      ? 'bg-white dark:bg-[#0E2239] border-[#0B1A2D] dark:border-[#B7F229] text-[#0B1A2D] dark:text-white font-bold shadow-2xs'
                      : 'bg-slate-100 dark:bg-[#0E2239]/50 border-slate-200 dark:border-[#1A314D] text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <div className={ADMIN_FORM_CHOICE_TITLE_CLASS}>Modo Recomendado</div>
                  <div className={`${ADMIN_FORM_CHOICE_SUB_CLASS} text-slate-500 dark:text-slate-400 font-normal mt-0.5`}>
                    Los jugadores rotan lado (Drive/Revés) y pareja de entrenamiento.
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setNewTrainingForm({ ...newTrainingForm, positionMode: 'fixed' })}
                  className={`p-3 rounded-[18px] border text-left transition cursor-pointer ${
                    newTrainingForm.positionMode === 'fixed'
                      ? 'bg-white dark:bg-[#0E2239] border-[#0B1A2D] dark:border-[#B7F229] text-[#0B1A2D] dark:text-white font-bold shadow-2xs'
                      : 'bg-slate-100 dark:bg-[#0E2239]/50 border-slate-200 dark:border-[#1A314D] text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <div className={`${ADMIN_FORM_CHOICE_TITLE_CLASS} flex items-center gap-1`}>
                    <Lock className="w-3 h-3 text-[#0B1A2D] dark:text-[#B7F229]" />
                    <span>Posiciones Fijas</span>
                  </div>
                  <div className={`${ADMIN_FORM_CHOICE_SUB_CLASS} text-slate-500 dark:text-slate-400 font-normal mt-0.5`}>
                    Posición estricta asignada por el entrenador sin cambio.
                  </div>
                </button>
              </div>
            </div>
          </form>
        </AdminTaskSheet>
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
        title="Equipos"
        allowAllVenues={true}
        rightSlot={
          <button
            type="button"
            onClick={openNewTeamForm}
            className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
            title="Crear nuevo equipo"
            aria-label="Crear nuevo equipo"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </button>
        }
      />

      <AdminKPIStrip
        mobileColumns={3}
        items={[
          {
            label: 'Equipos',
            value: venueScopedTeams.length,
            hint: isAllVenues ? 'Todas las sedes' : 'Sede actual',
            icon: Shield,
          },
          {
            label:
              venueScopedTeams.length > 0 && venueScopedTeams.every((t) => t.gender === 'femenino')
                ? 'Jugadoras'
                : 'Jugadores',
            value: totalVenuePlayers,
            hint:
              venueScopedTeams.length > 0 && venueScopedTeams.every((t) => t.gender === 'femenino')
                ? 'Federadas'
                : 'Federados',
            icon: Users,
          },
          {
            label: 'Próximos',
            value: upcomingCalloutsCount,
            hint: 'Convocatorias',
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
              placeholder="Buscar equipo o categoría"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={ADMIN_SEARCH_INPUT_CLASS}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsFilterModalOpen(true)}
            aria-label="Filtros de equipos"
            title="Filtros"
            className={`shrink-0 min-h-[44px] px-4 rounded-full text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer border shadow-2xs active:scale-95 ${
              activeFiltersCount > 0
                ? 'bg-[#0B1A2D] text-[#B7F229] border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                : 'bg-white dark:bg-[#0E2239] border-slate-200/90 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#132A45]'
            }`}
          >
            <Filter className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Filtros</span>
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
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-semibold capitalize">
                <span>Género: {filterGender}</span>
                <button type="button" onClick={() => setFilterGender('all')} className="text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {filterAge !== 'all' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-semibold capitalize">
                <span>Edad: {filterAge}</span>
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
              Limpiar
            </button>
          </div>
        )}
      </div>

      {/* 3. Grid de Tarjetas de Equipos */}
      {filteredTeams.length === 0 ? (
        <div className={`${ADMIN_CARD_CLASS} p-12 mb-8 text-center space-y-3`}>
          <Shield className="w-10 h-10 text-slate-400 mx-auto opacity-50" />
          <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">
            No hay equipos que coincidan con la búsqueda
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Prueba a modificar los filtros de género o edad para ver más equipos registrados.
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
            Restablecer filtros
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
                  <span className="px-2.5 py-1 rounded-full bg-[#071220]/85 backdrop-blur-xs text-white text-[10px] font-bold border border-white/15 capitalize shrink-0">
                    {team.gender} · {team.ageGroup}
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
                            ? 'Capitana'
                            : 'Capitán'}
                        </span>
                      </span>
                      <strong className="text-[#0B1A2D] dark:text-slate-100 font-bold truncate">
                        {team.captainName}
                      </strong>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span>{isFemalePlayerName(team.coachName) ? 'Entrenadora' : 'Entrenador'}</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300 truncate">
                        {team.coachName}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span>
                        {team.gender === 'femenino' ||
                        (team.players.length > 0 && team.players.every((p) => isFemalePlayerName(p.name)))
                          ? 'Jugadoras'
                          : 'Jugadores'}
                      </span>
                      <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
                        {team.players.length} fichas
                      </span>
                    </div>
                  </div>

                  {team.callouts.length > 0 && (
                    <div className="p-2.5 rounded-[14px] bg-slate-50 dark:bg-[#071220] border border-slate-200/70 dark:border-[#1A314D] text-[11px] text-slate-600 dark:text-slate-400 flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 truncate">
                        <Navigation className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                        <span className="truncate">Próximo encuentro</span>
                      </span>
                      <span className="font-bold text-[#0B1A2D] dark:text-white shrink-0 whitespace-nowrap tabular-nums">
                        {formatCalloutShortDate(team.callouts[0].date)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-[#1A314D]">
                  <button
                    type="button"
                    onClick={() => openTeamDetail(team)}
                    className={`${ADMIN_BTN_PRIMARY} w-full text-xs`}
                  >
                    <span>Ver equipo</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SHEET: FILTROS (GÉNERO Y EDAD) */}
      <AdminTaskSheet
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        title="Filtros de equipos"
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="grid grid-cols-2 gap-3 w-full">
            <button
              type="button"
              onClick={() => {
                setFilterGender('all');
                setFilterAge('all');
              }}
              className={`${ADMIN_BTN_SECONDARY} w-full`}
            >
              Limpiar todo
            </button>
            <button
              type="button"
              onClick={() => setIsFilterModalOpen(false)}
              className={`${ADMIN_BTN_PRIMARY} w-full`}
            >
              Aplicar filtros
            </button>
          </div>
        }
      >
        <div className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Modalidad / género
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['all', 'masculino', 'femenino', 'mixto'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setFilterGender(g)}
                  className={`${ADMIN_CHIP_BASE} justify-center capitalize ${
                    filterGender === g ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  {g === 'all' ? 'Todos' : g}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Categoría de edad
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['all', 'absoluto', 'veteranos', 'menores'] as const).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setFilterAge(a)}
                  className={`${ADMIN_CHIP_BASE} justify-center capitalize ${
                    filterAge === a ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  {a === 'all' ? 'Todos' : a}
                </button>
              ))}
            </div>
          </div>
        </div>
      </AdminTaskSheet>

      {/* SHEET: NUEVO EQUIPO */}
      <AdminFormSheet
        isOpen={isNewTeamModalOpen}
        onClose={() => setIsNewTeamModalOpen(false)}
        title="Crear nuevo equipo"
        eyebrow="Equipos"
        formId="team-new-team-form"
        summaryLeft={newTeamForm.name.trim() || 'Nuevo equipo'}
        summaryRight={newTeamForm.category.trim() || newTeamForm.gender}
        submitLabel="Crear equipo"
        maxWidthClass="sm:max-w-lg"
      >
        <form id="team-new-team-form" onSubmit={handleCreateTeam} className="space-y-4">
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              Nombre del equipo *
            </label>
            <input
              type="text"
              required
              placeholder="Ej: 2ª División Absoluta B"
              value={newTeamForm.name}
              onChange={(e) => setNewTeamForm({ ...newTeamForm, name: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              Categoría o liga oficial
            </label>
            <input
              type="text"
              required
              placeholder="Ej: Liga Gallega FGP · 1ª Categoría"
              value={newTeamForm.category}
              onChange={(e) => setNewTeamForm({ ...newTeamForm, category: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Género / modalidad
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
                <option value="masculino">Masculino</option>
                <option value="femenino">Femenino</option>
                <option value="mixto">Mixto</option>
              </select>
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Grupo de edad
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
                <option value="absoluto">Absoluto</option>
                <option value="veteranos">Veteranos (+35/+40/+45)</option>
                <option value="menores">Menores / Junior</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-2">
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Capitán designado
              </label>
              <input
                type="text"
                placeholder="Nombre del capitán"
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
                  También juega en el equipo
                </span>
              </label>
            </div>

            <div className="space-y-2">
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Entrenador
              </label>
              <input
                type="text"
                placeholder="Nombre del entrenador"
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
                  También juega en el equipo
                </span>
              </label>
            </div>
          </div>

          {realVenues.length > 0 && (
            <div>
              <label className={`${ADMIN_FORM_LABEL_CLASS} flex items-center gap-1.5`}>
                <MapPin className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>Sede del equipo *</span>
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
              URL de imagen representativa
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
              Jugadores iniciales (uno por línea)
            </label>
            <textarea
              rows={3}
              placeholder={'Carlos Méndez\nDiego Soto\nMateo Varela'}
              value={newTeamForm.initialPlayersText}
              onChange={(e) => setNewTeamForm({ ...newTeamForm, initialPlayersText: e.target.value })}
              className={`${ADMIN_INPUT_CLASS} min-h-[84px]`}
            />
          </div>
        </form>
      </AdminFormSheet>
    </div>
  );
};

export default AdminTeams;
