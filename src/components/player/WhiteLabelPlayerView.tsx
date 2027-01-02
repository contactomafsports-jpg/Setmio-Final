import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import {
  Home,
  Calendar,
  Users,
  GraduationCap,
  ShoppingBag,
  MoreHorizontal,
  Trophy,
  Shield,
  Activity,
  UserRound,
  User,
  Bell,
  FileText,
  ExternalLink,
  LogOut,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  X,
  CreditCard,
  Search,
  UserPlus,
  Swords,
  CheckCircle2,
  MapPin,
  CalendarCheck,
  Check,
  Plus,
  Building2,
  Info,
} from 'lucide-react';
import { BookingFlow } from '../public/BookingFlow';
import { PlayerPublicProfileView } from '../public/PlayerPublicProfileView';
import { PlayerHeader } from './PlayerHeader';
import { PlayerNotificationPreferences } from './PlayerNotificationPreferences';
import {
  BookingDetailView,
  CourtBookingFormView,
  CourtDetailView,
  MatchDetailView,
  NewFriendFormView,
  NewMatchFormView,
  ProductDetailView,
  SchoolGroupDetailView,
  SchoolSessionDetailView,
  TeamDetailView,
  TournamentRegisterFormView,
  WHITE_LABEL_SCHOOL_GROUP,
  WHITE_LABEL_SCHOOL_SESSIONS,
  getMatchPrices,
  type ClubTeamItem,
  type PaymentMethodChoice,
} from './WhiteLabelDetailViews';
import {
  WhiteLabelTournamentDetail,
  WhiteLabelTournamentMatchDetail,
  formatTournamentDateRangeEs,
  getFormatLabelEs,
  getTournamentFeeScopeText,
  getTournamentStatusMeta,
  resolveTournamentBannerUrl,
  slugifyPlayerName,
  type TournamentDetailTab,
} from './WhiteLabelTournamentDetail';
import { WhiteLabelProfilePage, type ProfileTabId } from './WhiteLabelProfilePage';
import {
  deriveUnifiedPlayerStats,
  readPlayerAccountOverrides,
  type PlayerAccountOverrides,
  type UnifiedMatchTarget,
} from '../../lib/playerProfileStats';
import { PlayerAvatar } from '../admin/modalShared';
import { getClubThemeCssVars } from '../../lib/clubTheme';
import { playerT } from '../../lib/playerI18n';
import { cleanCourtDisplayName, cleanVenueShortName } from '../../lib/bookingStatus';
import {
  formatEuro,
  formatDateDdMmYyyy,
  formatTime24h,
  formatDateTimeDdMmYyyy24h,
  formatUpcomingWeekdayTimeEs,
  getTodayIso,
} from '../../lib/format';
import {
  filterTournamentsForTenantAndVenue,
  getEffectiveTournamentStatus,
  getProductPublicPrice,
} from '../../lib/clubCoherence';
import { getAdminLocaleTag } from '../../lib/adminI18n';
import {
  ACADEMY_ELITE_MONITORS,
  ACADEMY_STATE_EVENT,
  ACADEMY_STORAGE_KEY,
  buildAcademyMonitorNameById,
  buildAcademyStudentViewData,
  loadPersistedAcademyState,
} from '../../data/academyEliteData';
import type { Booking, OpenMatch, Tournament } from '../../types/database';

type WhiteLabelPlayerTab =
  | 'overview'
  | 'booking'
  | 'my-bookings'
  | 'matches'
  | 'academy'
  | 'shop'
  | 'tournaments'
  | 'teams'
  | 'stats'
  | 'friends'
  | 'profile'
  | 'notifications';

type DetailOrigin =
  | 'inicio'
  | 'reservas'
  | 'mis-reservas'
  | 'partidos'
  | 'escuela'
  | 'grupo'
  | 'tienda'
  | 'torneos'
  | 'equipos'
  | 'amigos'
  | 'perfil';

type WhiteLabelDetailRoute =
  | { kind: 'booking'; id: string; origin: DetailOrigin }
  | { kind: 'court'; id: string; origin: DetailOrigin }
  | { kind: 'court-book'; id: string; origin: DetailOrigin }
  | { kind: 'match'; id: string; origin: DetailOrigin }
  | { kind: 'new-match'; id: string; origin: DetailOrigin }
  | { kind: 'school-group'; id: string; origin: DetailOrigin }
  | { kind: 'school-session'; id: string; origin: DetailOrigin }
  | { kind: 'product'; id: string; origin: DetailOrigin }
  | { kind: 'tournament'; id: string; origin: DetailOrigin; tab?: TournamentDetailTab }
  | { kind: 'tournament-match'; id: string; matchId: string; origin: DetailOrigin }
  | { kind: 'tournament-register'; id: string; origin: DetailOrigin }
  | {
      kind: 'player-profile';
      id: string;
      origin: DetailOrigin;
      openMatchId?: string;
      tournamentId?: string;
      tournamentTab?: TournamentDetailTab;
      profileTab?: ProfileTabId;
      matchId?: string;
      playerName?: string;
      playerLevel?: number;
    }
  | { kind: 'team'; id: string; origin: DetailOrigin }
  | { kind: 'new-friend'; id: string; origin: DetailOrigin };

const stripJugadorPrefix = (pathname: string): string => {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  const match = cleaned.match(/^(?:\/(?:club|p)\/[^/]+)?(\/(?:jugador|app)(?:\/.*)?)$/);
  return match ? match[1] : cleaned;
};

const parseProfileTabParam = (raw: string | null): ProfileTabId => {
  if (raw === 'actividad' || raw === 'stats') return 'actividad';
  if (raw === 'cuenta' || raw === 'account') return 'cuenta';
  return 'resumen';
};

const parseJugadorLocation = (
  pathname: string,
  search: string
): {
  tab: WhiteLabelPlayerTab;
  detail: WhiteLabelDetailRoute | null;
  profileTab?: ProfileTabId;
  redirectProfileTab?: ProfileTabId;
  isNotFound?: boolean;
  unknownPath?: string;
} => {
  const rel = stripJugadorPrefix(pathname);
  const params = new URLSearchParams(search || '');
  const rawFrom = params.get('from');
  const validOrigins: DetailOrigin[] = [
    'inicio',
    'reservas',
    'mis-reservas',
    'partidos',
    'escuela',
    'grupo',
    'tienda',
    'torneos',
    'equipos',
    'amigos',
    'perfil',
  ];
  const fromOrigin = validOrigins.includes(rawFrom as DetailOrigin)
    ? (rawFrom as DetailOrigin)
    : null;

  const bookingMatch = rel.match(/^\/(?:jugador|app)\/mis-reservas\/([^/]+)$/);
  if (bookingMatch) {
    return {
      tab: fromOrigin === 'inicio' ? 'overview' : 'my-bookings',
      detail: {
        kind: 'booking',
        id: decodeURIComponent(bookingMatch[1]),
        origin: fromOrigin || 'mis-reservas',
      },
    };
  }
  const courtBookMatch = rel.match(/^\/(?:jugador|app)\/reservas\/([^/]+)\/reservar$/);
  if (courtBookMatch) {
    return {
      tab: 'booking',
      detail: {
        kind: 'court-book',
        id: decodeURIComponent(courtBookMatch[1]),
        origin: fromOrigin || 'reservas',
      },
    };
  }
  const courtMatch = rel.match(/^\/(?:jugador|app)\/reservas\/([^/]+)$/);
  if (courtMatch) {
    return {
      tab: 'booking',
      detail: {
        kind: 'court',
        id: decodeURIComponent(courtMatch[1]),
        origin: fromOrigin || 'reservas',
      },
    };
  }
  if (rel === '/jugador/partidos/nueva' || rel === '/app/partidos/nueva') {
    return {
      tab: 'matches',
      detail: {
        kind: 'new-match',
        id: 'nueva',
        origin: fromOrigin || 'partidos',
      },
    };
  }
  const matchDetail = rel.match(/^\/(?:jugador|app)\/partidos\/([^/]+)$/);
  if (matchDetail) {
    return {
      tab:
        fromOrigin === 'inicio'
          ? 'overview'
          : fromOrigin === 'mis-reservas'
          ? 'my-bookings'
          : 'matches',
      detail: {
        kind: 'match',
        id: decodeURIComponent(matchDetail[1]),
        origin: fromOrigin || 'partidos',
      },
    };
  }
  const groupMatch = rel.match(/^\/(?:jugador|app)\/escuela\/grupo\/([^/]+)$/);
  if (groupMatch) {
    return {
      tab: 'academy',
      detail: {
        kind: 'school-group',
        id: decodeURIComponent(groupMatch[1]),
        origin: fromOrigin || 'escuela',
      },
    };
  }
  const sessionMatch = rel.match(/^\/(?:jugador|app)\/escuela\/sesion\/([^/]+)$/);
  if (sessionMatch) {
    return {
      tab: 'academy',
      detail: {
        kind: 'school-session',
        id: decodeURIComponent(sessionMatch[1]),
        origin: fromOrigin || 'escuela',
      },
    };
  }
  const productMatch = rel.match(/^\/(?:jugador|app)\/tienda\/([^/]+)$/);
  if (productMatch) {
    return {
      tab: 'shop',
      detail: {
        kind: 'product',
        id: decodeURIComponent(productMatch[1]),
        origin: fromOrigin || 'tienda',
      },
    };
  }
  const tournamentMatchDetail = rel.match(
    /^\/(?:jugador|app)\/torneos\/([^/]+)\/partidos\/([^/]+)$/
  );
  if (tournamentMatchDetail) {
    return {
      tab: 'tournaments',
      detail: {
        kind: 'tournament-match',
        id: decodeURIComponent(tournamentMatchDetail[1]),
        matchId: decodeURIComponent(tournamentMatchDetail[2]),
        origin: fromOrigin || 'torneos',
      },
    };
  }
  const tournamentRegMatch = rel.match(/^\/(?:jugador|app)\/torneos\/([^/]+)\/inscripcion$/);
  if (tournamentRegMatch) {
    return {
      tab: 'tournaments',
      detail: {
        kind: 'tournament-register',
        id: decodeURIComponent(tournamentRegMatch[1]),
        origin: fromOrigin || 'torneos',
      },
    };
  }
  const tournamentMatch = rel.match(/^\/(?:jugador|app)\/torneos\/([^/]+)$/);
  if (tournamentMatch) {
    const rawTab = params.get('tab');
    const validTabs: TournamentDetailTab[] = ['resumen', 'inscripciones', 'cuadros', 'partidos'];
    const parsedTab = validTabs.includes(rawTab as TournamentDetailTab)
      ? (rawTab as TournamentDetailTab)
      : undefined;
    return {
      tab: 'tournaments',
      detail: {
        kind: 'tournament',
        id: decodeURIComponent(tournamentMatch[1]),
        origin: fromOrigin || 'torneos',
        tab: parsedTab,
      },
    };
  }
  const publicProfileMatch = rel.match(/^\/(?:jugador|app)\/perfil\/([^/]+)$/);
  if (publicProfileMatch && publicProfileMatch[1] !== 'notificaciones') {
    const rawLevel = params.get('nivel');
    const parsedLevel = rawLevel ? Number(rawLevel) : undefined;
    const rawTab = params.get('tab');
    const validTabs: TournamentDetailTab[] = ['resumen', 'inscripciones', 'cuadros', 'partidos'];
    const parsedTournamentTab = validTabs.includes(rawTab as TournamentDetailTab)
      ? (rawTab as TournamentDetailTab)
      : undefined;
    const openMatchParam = params.get('partidaOpen') || undefined;
    const torneoParam = params.get('torneo') || undefined;
    const resolvedOrigin: DetailOrigin =
      fromOrigin || (torneoParam ? 'torneos' : openMatchParam ? 'partidos' : 'inicio');
    const activeTabForProfile: WhiteLabelPlayerTab =
      resolvedOrigin === 'inicio'
        ? 'overview'
        : resolvedOrigin === 'partidos'
        ? 'matches'
        : resolvedOrigin === 'mis-reservas'
        ? 'my-bookings'
        : torneoParam || resolvedOrigin === 'torneos'
        ? 'tournaments'
        : 'profile';
    const rawProfileTab = params.get('ptab');
    const parsedProfileTab = rawProfileTab ? parseProfileTabParam(rawProfileTab) : undefined;
    return {
      tab: activeTabForProfile,
      profileTab: parsedProfileTab,
      detail: {
        kind: 'player-profile',
        id: decodeURIComponent(publicProfileMatch[1]),
        origin: resolvedOrigin,
        openMatchId: openMatchParam,
        tournamentId: torneoParam,
        tournamentTab: parsedTournamentTab,
        profileTab: parsedProfileTab,
        matchId: params.get('partido') || undefined,
        playerName: params.get('nombre') || undefined,
        playerLevel: Number.isFinite(parsedLevel) ? parsedLevel : undefined,
      },
    };
  }
  const teamMatch = rel.match(/^\/(?:jugador|app)\/equipos\/([^/]+)$/);
  if (teamMatch) {
    return {
      tab: 'teams',
      detail: {
        kind: 'team',
        id: decodeURIComponent(teamMatch[1]),
        origin: fromOrigin || 'equipos',
      },
    };
  }
  if (rel === '/jugador/amigos/nuevo' || rel === '/app/amigos/nuevo') {
    return {
      tab: 'friends',
      detail: {
        kind: 'new-friend',
        id: 'nuevo',
        origin: fromOrigin || 'amigos',
      },
    };
  }

  if (rel === '/jugador/mis-reservas' || rel === '/app/mis-reservas') return { tab: 'my-bookings', detail: null };
  if (rel === '/jugador/reservas' || rel === '/app/reservas') return { tab: 'booking', detail: null };
  if (rel === '/jugador/partidos' || rel === '/app/partidos') return { tab: 'matches', detail: null };
  if (rel === '/jugador/escuela' || rel === '/app/escuela') return { tab: 'academy', detail: null };
  if (rel === '/jugador/tienda' || rel === '/app/tienda') return { tab: 'shop', detail: null };
  if (rel === '/jugador/torneos' || rel === '/app/torneos') return { tab: 'tournaments', detail: null };
  if (rel === '/jugador/equipos' || rel === '/app/equipos') return { tab: 'teams', detail: null };
  if (
    rel === '/jugador/estadisticas' ||
    rel === '/app/estadisticas' ||
    rel === '/jugador/mi-actividad' ||
    rel === '/app/mi-actividad' ||
    rel === '/jugador/actividad' ||
    rel === '/app/actividad'
  ) {
    return {
      tab: 'profile',
      detail: null,
      profileTab: 'actividad',
      redirectProfileTab: 'actividad',
    };
  }
  if (
    rel === '/jugador/mi-cuenta' ||
    rel === '/app/mi-cuenta' ||
    rel === '/jugador/cuenta' ||
    rel === '/app/cuenta'
  ) {
    return {
      tab: 'profile',
      detail: null,
      profileTab: 'cuenta',
      redirectProfileTab: 'cuenta',
    };
  }
  if (rel === '/jugador/amigos' || rel === '/app/amigos') return { tab: 'friends', detail: null };
  if (rel === '/jugador/perfil/notificaciones' || rel.endsWith('/notificaciones')) return { tab: 'notifications', detail: null };
  if (rel === '/jugador/perfil' || rel === '/app/perfil') {
    return { tab: 'profile', detail: null, profileTab: parseProfileTabParam(params.get('tab')) };
  }
  if (
    rel === '' ||
    rel === '/' ||
    rel === '/jugador' ||
    rel === '/jugador/inicio' ||
    rel === '/app' ||
    rel === '/app/inicio'
  ) {
    return { tab: 'overview', detail: null };
  }
  return { tab: 'overview', detail: null, isNotFound: true, unknownPath: rel };
};

interface ClubFriend {
  id: string;
  name: string;
  level: number;
  position: 'Drive' | 'Revés' | 'Ambas';
  matchesTogether: number;
  status: 'available' | 'in_match' | 'offline';
}

const INITIAL_CLUB_FRIENDS: ClubFriend[] = [
  { id: 'f-mateo', name: 'Mateo Varela', level: 4.1, position: 'Revés', matchesTogether: 14, status: 'available' },
  { id: 'f-lucas', name: 'Lucas Piñeiro', level: 3.85, position: 'Drive', matchesTogether: 9, status: 'available' },
  { id: 'f-david', name: 'David Castro', level: 3.75, position: 'Ambas', matchesTogether: 7, status: 'in_match' },
  { id: 'f-diego', name: 'Diego Soto', level: 3.9, position: 'Drive', matchesTogether: 6, status: 'offline' },
];

const PlayerHorizontalScroll: React.FC<{
  children: React.ReactNode;
  className?: string;
  trackClassName?: string;
  ariaLabel?: string;
  role?: string;
  surfaceClass?: 'bar' | 'page';
}> = ({
  children,
  className = '',
  trackClassName = '',
  ariaLabel,
  role,
  surfaceClass = 'bar',
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const updateFades = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateFades();
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => updateFades();
    el.addEventListener('scroll', onScroll, { passive: true });
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateFades);
      ro.observe(el);
    }
    window.addEventListener('resize', updateFades);
    return () => {
      el.removeEventListener('scroll', onScroll);
      ro?.disconnect();
      window.removeEventListener('resize', updateFades);
    };
  }, [children]);

  const fadeLeft =
    surfaceClass === 'page'
      ? 'from-[#F5F7F8] via-[#F5F7F8]/95 via-40% to-transparent dark:from-[#0B1A2D] dark:via-[#0B1A2D]/95'
      : 'from-white via-white/95 via-40% to-transparent dark:from-[#0B1A2D] dark:via-[#0B1A2D]/95';
  const fadeRight =
    surfaceClass === 'page'
      ? 'from-[#F5F7F8] via-[#F5F7F8]/95 via-40% to-transparent dark:from-[#0B1A2D] dark:via-[#0B1A2D]/95'
      : 'from-white via-white/95 via-40% to-transparent dark:from-[#0B1A2D] dark:via-[#0B1A2D]/95';

  return (
    <div className={`relative min-w-0 flex-1 ${className}`}>
      <div
        ref={scrollRef}
        role={role}
        aria-label={ariaLabel}
        className={`overflow-x-auto hide-scrollbar overscroll-x-contain ${trackClassName}`}
      >
        {children}
      </div>
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r ${fadeLeft} transition-opacity duration-150 ${
          canLeft ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        className={`pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l ${fadeRight} flex items-center justify-end pr-0.5 transition-opacity duration-150 ${
          canRight ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <button
          type="button"
          tabIndex={canRight ? 0 : -1}
          aria-hidden={!canRight}
          aria-label="Ver más sedes"
          onClick={() => {
            const el = scrollRef.current;
            if (!el) return;
            el.scrollBy({ left: Math.max(160, Math.round(el.clientWidth * 0.65)), behavior: 'smooth' });
          }}
          className={`w-6 h-6 rounded-full flex items-center justify-center bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 shadow-xs transition active:scale-95 cursor-pointer ${
            canRight ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <ChevronRight className="w-3.5 h-3.5 stroke-[2.3]" />
        </button>
      </div>
    </div>
  );
};

export const WhiteLabelPlayerView: React.FC = () => {
  const {
    currentTenant,
    currentUser,
    bookings,
    openMatches,
    products,
    tournaments,
    courts,
    venues,
    customers,
    updateCustomer,
    isMultiVenue,
    setIsMultiVenueMode,
    triggerDemoToast,
    setCurrentView,
    logoutOrExitDemo,
    cancelBooking,
    createBooking,
    createOpenMatch,
    updateOpenMatch,
    leaveOpenMatch,
    switchDemoAccount,
    activeDemoAccount,
    adminLanguage,
    addToCart,
  } = useApp();

  const initialParsed =
    typeof window !== 'undefined'
      ? parseJugadorLocation(window.location.pathname, window.location.search)
      : {
          tab: 'overview' as WhiteLabelPlayerTab,
          detail: null as WhiteLabelDetailRoute | null,
          profileTab: 'resumen' as ProfileTabId,
        };

  const [activeTab, setActiveTab] = useState<WhiteLabelPlayerTab>(initialParsed.tab);
  const [profileTab, setProfileTab] = useState<ProfileTabId>(
    initialParsed.profileTab || 'resumen'
  );
  const [accountOverrides, setAccountOverrides] = useState<PlayerAccountOverrides>(() =>
    readPlayerAccountOverrides(currentUser.id)
  );
  const [detailRoute, setDetailRoute] = useState<WhiteLabelDetailRoute | null>(initialParsed.detail);
  const [unknownRoutePath, setUnknownRoutePath] = useState<string | null>(
    initialParsed.isNotFound ? initialParsed.unknownPath || '' : null
  );
  const [showUpcomingPin, setShowUpcomingPin] = useState(false);
  const [moreSheetOpen, setMoreSheetOpen] = useState(false);
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [myBookingsFilter, setMyBookingsFilter] = useState<'upcoming' | 'past'>('upcoming');
  const [tournamentFilter, setTournamentFilter] = useState<
    'all' | 'inscribed' | 'in_progress' | 'upcoming' | 'completed'
  >('all');
  const [enrolledTournamentIds, setEnrolledTournamentIds] = useState<string[]>([]);
  const [confirmedTeamIds, setConfirmedTeamIds] = useState<string[]>(['team-2']);
  const [matchLevelFilter, setMatchLevelFilter] = useState<'all' | 'iniciacion' | 'intermedio' | 'avanzado'>('all');

  const [friends, setFriends] = useState<ClubFriend[]>(INITIAL_CLUB_FRIENDS);
  const [friendSearch, setFriendSearch] = useState('');
  const [friendPos, setFriendPos] = useState<'all' | 'Drive' | 'Revés' | 'Ambas'>('all');

  // Player multi-venue filter (persisted per club in localStorage; empty array = "Todas las sedes")
  const concreteVenues = useMemo(
    () => venues.filter((v) => v.id !== 'all'),
    [venues]
  );
  const showVenueSelector = isMultiVenue && concreteVenues.length > 1;
  const venueStorageKey = `wl_player_venues_${currentTenant.id}`;

  const readStoredVenueIds = (key: string, validIds: Set<string>): string[] => {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      const filtered = parsed.filter((id): id is string => typeof id === 'string' && validIds.has(id));
      return filtered.length >= validIds.size ? [] : filtered;
    } catch {
      return [];
    }
  };

  const [selectedVenueIds, setSelectedVenueIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    return readStoredVenueIds(venueStorageKey, new Set(concreteVenues.map((v) => v.id)));
  });

  // Sync valid stored venue selection when switching clubs or venue list changes
  const prevVenueKeyRef = useRef(venueStorageKey);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const validIds = new Set(concreteVenues.map((v) => v.id));
    if (prevVenueKeyRef.current !== venueStorageKey) {
      prevVenueKeyRef.current = venueStorageKey;
      setSelectedVenueIds(readStoredVenueIds(venueStorageKey, validIds));
      return;
    }
    setSelectedVenueIds((prev) => {
      if (prev.length === 0) return prev;
      const pruned = prev.filter((id) => validIds.has(id));
      if (pruned.length >= validIds.size) return [];
      return pruned.length === prev.length ? prev : pruned;
    });
  }, [venueStorageKey, concreteVenues]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(venueStorageKey, JSON.stringify(selectedVenueIds));
    } catch {
      // ignore quota/storage errors
    }
  }, [venueStorageKey, selectedVenueIds]);

  const primaryVenueId = concreteVenues[0]?.id || 'venue-san-mateo';
  const effectiveVenueFilter = useMemo(
    () => (showVenueSelector ? selectedVenueIds : []),
    [showVenueSelector, selectedVenueIds]
  );
  const matchesSelectedVenue = (venueId?: string) => {
    if (!showVenueSelector) {
      return !venueId || venueId === primaryVenueId;
    }
    return effectiveVenueFilter.length === 0 || (venueId ? effectiveVenueFilter.includes(venueId) : true);
  };

  const toggleVenueSelection = (venueId: string) => {
    if (venueId === 'all') {
      setSelectedVenueIds([]);
      return;
    }
    setSelectedVenueIds((prev) => {
      const exists = prev.includes(venueId);
      const next = exists ? prev.filter((id) => id !== venueId) : [...prev, venueId];
      if (next.length === 0 || next.length >= concreteVenues.length) {
        return [];
      }
      return next;
    });
  };

  const shortVenueChipLabel = (shortName?: string, name?: string) => {
    const raw = (shortName || name || '').split('·')[0].trim();
    return raw.replace(/^sede\s+/i, '').trim() || raw;
  };

  const prevScopeRef = useRef(`${activeDemoAccount}:${currentUser.id}:${currentTenant.id}`);
  useEffect(() => {
    const next = `${activeDemoAccount}:${currentUser.id}:${currentTenant.id}`;
    if (prevScopeRef.current !== next) {
      prevScopeRef.current = next;
      setActiveTab('overview');
      setDetailRoute(null);
      setMoreSheetOpen(false);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      }
    }
  }, [activeDemoAccount, currentUser.id, currentTenant.id]);

  useEffect(() => {
    if (!showUpcomingPin) return;
    const t = window.setTimeout(() => setShowUpcomingPin(false), 8000);
    return () => window.clearTimeout(t);
  }, [showUpcomingPin]);

  const getJugadorBasePath = () => {
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/p/')) {
      return `/p/${currentTenant.slug}/jugador`;
    }
    return `/club/${currentTenant.slug}/jugador`;
  };

  const getTabPath = (tab: WhiteLabelPlayerTab) => {
    const base = getJugadorBasePath();
    const suffixes: Record<WhiteLabelPlayerTab, string> = {
      overview: '',
      booking: '/reservas',
      'my-bookings': '/mis-reservas',
      matches: '/partidos',
      academy: '/escuela',
      shop: '/tienda',
      tournaments: '/torneos',
      teams: '/equipos',
      stats: '/perfil?tab=actividad',
      friends: '/amigos',
      profile: `/perfil${profileTab !== 'resumen' ? `?tab=${profileTab}` : ''}`,
      notifications: '/perfil/notificaciones',
    };
    return `${base}${suffixes[tab] || ''}`;
  };

  const navigateToProfileTab = (nextTab: ProfileTabId, replace = false) => {
    setDetailRoute(null);
    setUnknownRoutePath(null);
    setActiveTab('profile');
    setProfileTab(nextTab);
    setMoreSheetOpen(false);
    const base = getJugadorBasePath();
    const target = `${base}/perfil${nextTab !== 'resumen' ? `?tab=${nextTab}` : ''}`;
    if (typeof window !== 'undefined') {
      if (`${window.location.pathname}${window.location.search}` !== target) {
        if (replace) window.history.replaceState({}, '', target);
        else window.history.pushState({}, '', target);
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const getDetailPath = (route: WhiteLabelDetailRoute) => {
    const base = getJugadorBasePath();
    const enc = encodeURIComponent(route.id);
    const q = `?from=${encodeURIComponent(route.origin)}`;
    switch (route.kind) {
      case 'booking':
        return `${base}/mis-reservas/${enc}${q}`;
      case 'court':
        return `${base}/reservas/${enc}${q}`;
      case 'court-book':
        return `${base}/reservas/${enc}/reservar${q}`;
      case 'match':
        return `${base}/partidos/${enc}${q}`;
      case 'new-match':
        return `${base}/partidos/nueva${q}`;
      case 'school-group':
        return `${base}/escuela/grupo/${enc}${q}`;
      case 'school-session':
        return `${base}/escuela/sesion/${enc}${q}`;
      case 'product':
        return `${base}/tienda/${enc}${q}`;
      case 'tournament': {
        const tabParam = route.tab ? `&tab=${encodeURIComponent(route.tab)}` : '';
        return `${base}/torneos/${enc}${q}${tabParam}`;
      }
      case 'tournament-match':
        return `${base}/torneos/${enc}/partidos/${encodeURIComponent(route.matchId)}${q}`;
      case 'tournament-register':
        return `${base}/torneos/${enc}/inscripcion${q}`;
      case 'player-profile': {
        const sp = new URLSearchParams({ from: route.origin });
        if (route.openMatchId) sp.set('partidaOpen', route.openMatchId);
        if (route.tournamentId) sp.set('torneo', route.tournamentId);
        if (route.tournamentTab) sp.set('tab', route.tournamentTab);
        if (route.profileTab) sp.set('ptab', route.profileTab);
        if (route.matchId) sp.set('partido', route.matchId);
        if (route.playerName) sp.set('nombre', route.playerName);
        if (typeof route.playerLevel === 'number' && Number.isFinite(route.playerLevel)) {
          sp.set('nivel', String(route.playerLevel));
        }
        return `${base}/perfil/${enc}?${sp.toString()}`;
      }
      case 'team':
        return `${base}/equipos/${enc}${q}`;
      case 'new-friend':
        return `${base}/amigos/nuevo${q}`;
    }
  };

  const navigateTab = (tab: WhiteLabelPlayerTab) => {
    setDetailRoute(null);
    setUnknownRoutePath(null);
    setActiveTab(tab);
    setMoreSheetOpen(false);
    const target = getTabPath(tab);
    if (
      typeof window !== 'undefined' &&
      `${window.location.pathname}${window.location.search}` !== target
    ) {
      window.history.pushState({}, '', target);
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const openDetail = (route: WhiteLabelDetailRoute) => {
    setMoreSheetOpen(false);
    setUnknownRoutePath(null);
    setDetailRoute(route);
    if (route.origin === 'inicio') setActiveTab('overview');
    else if (route.origin === 'reservas') setActiveTab('booking');
    else if (route.origin === 'mis-reservas') setActiveTab('my-bookings');
    else if (route.origin === 'partidos') setActiveTab('matches');
    else if (route.origin === 'escuela' || route.origin === 'grupo') setActiveTab('academy');
    else if (route.origin === 'tienda') setActiveTab('shop');
    else if (route.origin === 'torneos') setActiveTab('tournaments');
    else if (route.origin === 'equipos') setActiveTab('teams');
    else if (route.origin === 'amigos') setActiveTab('friends');
    else if (route.origin === 'perfil') setActiveTab('profile');
    const target = getDetailPath(route);
    if (
      typeof window !== 'undefined' &&
      `${window.location.pathname}${window.location.search}` !== target
    ) {
      window.history.pushState({ wlDetail: true, wlOrigin: route.origin }, '', target);
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const navigateBackFromDetail = () => {
    if (!detailRoute) {
      navigateTab(activeTab);
      return;
    }
    if (detailRoute.kind === 'tournament-match') {
      openDetail({
        kind: 'tournament',
        id: detailRoute.id,
        origin: detailRoute.origin,
        tab: 'partidos',
      });
      return;
    }
    if (detailRoute.kind === 'player-profile') {
      if (detailRoute.openMatchId) {
        openDetail({
          kind: 'match',
          id: detailRoute.openMatchId,
          origin: detailRoute.origin,
        });
        return;
      }
      if (detailRoute.tournamentId && detailRoute.matchId) {
        openDetail({
          kind: 'tournament-match',
          id: detailRoute.tournamentId,
          matchId: detailRoute.matchId,
          origin: detailRoute.origin,
        });
        return;
      }
      if (detailRoute.tournamentId) {
        openDetail({
          kind: 'tournament',
          id: detailRoute.tournamentId,
          origin: detailRoute.origin,
          tab: detailRoute.tournamentTab || 'inscripciones',
        });
        return;
      }
    }
    const origin = detailRoute.origin;
    if (origin === 'grupo') {
      openDetail({ kind: 'school-group', id: activeSchoolGroup.id, origin: 'escuela' });
      return;
    }
    if (origin === 'perfil') {
      const targetTab =
        (detailRoute.kind === 'player-profile' && detailRoute.profileTab) || profileTab || 'resumen';
      navigateToProfileTab(targetTab);
      return;
    }
    const originTabMap: Record<Exclude<DetailOrigin, 'grupo' | 'perfil'>, WhiteLabelPlayerTab> = {
      inicio: 'overview',
      reservas: 'booking',
      'mis-reservas': 'my-bookings',
      partidos: 'matches',
      escuela: 'academy',
      tienda: 'shop',
      torneos: 'tournaments',
      equipos: 'teams',
      amigos: 'friends',
    };
    navigateTab(originTabMap[origin] || 'overview');
  };

  useEffect(() => {
    const syncFromPath = () => {
      if (typeof window === 'undefined') return;
      const parsed = parseJugadorLocation(window.location.pathname, window.location.search);
      if (parsed.redirectProfileTab) {
        const base = getJugadorBasePath();
        const canonical = `${base}/perfil?tab=${parsed.redirectProfileTab}`;
        window.history.replaceState({}, '', canonical);
        setUnknownRoutePath(null);
        setActiveTab('profile');
        setProfileTab(parsed.redirectProfileTab);
        setDetailRoute(null);
        return;
      }
      if (parsed.isNotFound) {
        setUnknownRoutePath(parsed.unknownPath || window.location.pathname);
        setDetailRoute(null);
        return;
      }
      setUnknownRoutePath(null);
      setActiveTab(parsed.tab);
      if (parsed.profileTab) setProfileTab(parsed.profileTab);
      setDetailRoute(parsed.detail);
    };
    syncFromPath();
    window.addEventListener('popstate', syncFromPath);
    return () => window.removeEventListener('popstate', syncFromPath);
  }, []);

  useEffect(() => {
    setAccountOverrides(readPlayerAccountOverrides(currentUser.id));
  }, [currentUser.id]);

  // Single source of truth for current player stats across Perfil (Resumen, Actividad, Cuenta)
  const selfProfileStats = useMemo(
    () =>
      deriveUnifiedPlayerStats({
        targetId: currentUser.id,
        targetName: currentUser.name,
        targetEmail: currentUser.email,
        targetAvatarUrl: currentUser.avatarUrl,
        fallbackLevel: currentUser.playLevel,
        tenantId: currentTenant.id,
        bookings,
        openMatches,
        tournaments,
        customers,
        lang: adminLanguage,
        overrides: accountOverrides,
      }),
    [
      currentUser.id,
      currentUser.name,
      currentUser.email,
      currentUser.avatarUrl,
      currentUser.playLevel,
      currentTenant.id,
      bookings,
      openMatches,
      tournaments,
      customers,
      adminLanguage,
      accountOverrides,
    ]
  );

  const [failedProductIds, setFailedProductIds] = useState<Record<string, boolean>>({});
  const isRtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl';

  const pt = (key: string, params?: Record<string, string | number>, fallback?: string) =>
    playerT(adminLanguage, key, params, fallback);

  const localeTag = getAdminLocaleTag(adminLanguage);
  const formatMoney = (value: number) => formatEuro(value);

  const getBookingCourtTotal = (booking: Booking): number => {
    if (typeof booking.totalPrice === 'number' && booking.totalPrice > 0) {
      return booking.totalPrice;
    }
    const court = courts.find((c) => c.id === booking.courtId);
    if (court?.hourlyRate) {
      const startMs = new Date(booking.startTime).getTime();
      const endMs = booking.endTime ? new Date(booking.endTime).getTime() : NaN;
      const hours =
        !Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs > startMs
          ? (endMs - startMs) / (1000 * 60 * 60)
          : 1.5;
      return court.hourlyRate * hours;
    }
    return 36;
  };

  const getBookingPerPlayerPrice = (booking: Booking): number =>
    getBookingCourtTotal(booking) / 4;

  const isCurrentUserMember = useMemo(() => {
    const clean = (s?: string) => (s || '').split(' (')[0].trim().toLocaleLowerCase();
    const matched = customers.find(
      (c) => c.id === currentUser.id || clean(c.name) === clean(currentUser.name)
    );
    if (matched) return Boolean(matched.isMember);
    return currentUser.name.toLowerCase().includes('socio');
  }, [customers, currentUser.id, currentUser.name]);

  const getMatchPerPlayerPrice = (match: OpenMatch): number => {
    const { memberPrice, nonMemberPrice } = getMatchPrices(match);
    return isCurrentUserMember ? memberPrice : nonMemberPrice;
  };

  const formatLevel = (value: number) => {
    try {
      return new Intl.NumberFormat(localeTag, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(value);
    } catch {
      return value.toFixed(2).replace('.', ',');
    }
  };

  const resolveVenueLabel = (
    venueId?: string,
    venueShortName?: string,
    venueName?: string
  ): string => {
    const matched = venueId ? venues.find((v) => v.id === venueId) : null;
    if (matched?.shortName) return matched.shortName;
    if (venueShortName) return venueShortName;
    if (venueName) return venueName.split('·')[0].trim();
    if (matched?.name) return matched.name.split('·')[0].trim();
    return currentTenant.shortName || currentTenant.name;
  };

  const isStudentTenant = currentTenant.type === 'ACADEMY' || currentTenant.type === 'COACH';
  const [academyState, setAcademyState] = useState(() => loadPersistedAcademyState());

  useEffect(() => {
    if (currentTenant.type !== 'ACADEMY') return;
    const sync = () => setAcademyState(loadPersistedAcademyState());
    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key === ACADEMY_STORAGE_KEY) sync();
    };
    window.addEventListener(ACADEMY_STATE_EVENT, sync);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(ACADEMY_STATE_EVENT, sync);
      window.removeEventListener('storage', handleStorage);
    };
  }, [currentTenant.type]);

  const academyStudentData = useMemo(
    () =>
      currentTenant.type === 'ACADEMY'
        ? buildAcademyStudentViewData(academyState, 'ag-4')
        : null,
    [currentTenant.type, academyState]
  );

  const activeSchoolGroup = academyStudentData?.group || WHITE_LABEL_SCHOOL_GROUP;
  const activeSchoolSessions = academyStudentData?.sessions || WHITE_LABEL_SCHOOL_SESSIONS;

  const clubName = currentTenant.type === 'COACH' ? currentTenant.shortName : currentTenant.name;
  const firstName = currentUser.name.split(' ')[0] || currentUser.name;

  const normalizedName = currentUser.name.split(' (')[0].trim().toLocaleLowerCase();
  const cleanPerson = (name?: string) => (name || '').split(' (')[0].trim().toLocaleLowerCase();

  type PlayerActivityItem =
    | { kind: 'booking'; id: string; startMs: number; booking: Booking; venueLabel: string }
    | { kind: 'match'; id: string; startMs: number; match: OpenMatch; venueLabel: string };

  const { upcomingItems, pastItems } = useMemo(() => {
    const nowMs = Date.now();
    const myBookings = bookings
      .filter((b) => !b.tenantId || b.tenantId === currentTenant.id)
      .filter((b) => matchesSelectedVenue(b.venueId))
      .filter(
        (b) =>
          b.creatorId === currentUser.id ||
          cleanPerson(b.creatorName) === normalizedName ||
          (b.participants || []).some((p) => cleanPerson(p.name) === normalizedName)
      );

    const myMatches = openMatches
      .filter((m) => !m.tenantId || m.tenantId === currentTenant.id)
      .filter((m) => matchesSelectedVenue(m.venueId))
      .filter(
        (m) =>
          cleanPerson(m.creatorName) === normalizedName ||
          m.players.some((p) => cleanPerson(p.name) === normalizedName)
      );

    const upcoming: PlayerActivityItem[] = [];
    const past: PlayerActivityItem[] = [];

    for (const b of myBookings) {
      const startMs = new Date(b.startTime).getTime();
      const endMs = b.endTime ? new Date(b.endTime).getTime() : startMs + 90 * 60 * 1000;
      const item: PlayerActivityItem = {
        kind: 'booking',
        id: `b-${b.id}`,
        startMs: Number.isNaN(startMs) ? 0 : startMs,
        booking: b,
        venueLabel: resolveVenueLabel(b.venueId, b.venueShortName, b.venueName),
      };
      if ((b.status === 'confirmed' || b.status === 'pending') && endMs >= nowMs) {
        upcoming.push(item);
      } else {
        past.push(item);
      }
    }

    for (const m of myMatches) {
      const startMs = new Date(m.startTime).getTime();
      const endMs = startMs + (m.durationMinutes || 90) * 60 * 1000;
      const item: PlayerActivityItem = {
        kind: 'match',
        id: `m-${m.id}`,
        startMs: Number.isNaN(startMs) ? 0 : startMs,
        match: m,
        venueLabel: resolveVenueLabel(m.venueId, m.venueShortName, m.venueName),
      };
      if ((m.status === 'open' || m.status === 'full') && endMs >= nowMs) {
        upcoming.push(item);
      } else {
        past.push(item);
      }
    }

    upcoming.sort((a, b) => a.startMs - b.startMs);
    past.sort((a, b) => b.startMs - a.startMs);
    return { upcomingItems: upcoming, pastItems: past };
  }, [bookings, openMatches, currentTenant.id, currentUser.id, normalizedName, venues, effectiveVenueFilter, showVenueSelector, primaryVenueId]);

  const nextActivity = upcomingItems[0] || null;

  const userPendingMatch = useMemo(
    () =>
      openMatches
        .filter((m) => !m.tenantId || m.tenantId === currentTenant.id)
        .filter((m) => matchesSelectedVenue(m.venueId))
        .find((m) => m.players.some((p) => cleanPerson(p.name) === normalizedName && !p.paid)),
    [openMatches, currentTenant.id, normalizedName, effectiveVenueFilter, showVenueSelector, primaryVenueId]
  );

  // Strictly future open matches with available spots for this club & selected venues
  const availableFutureOpenMatches = useMemo(() => {
    const nowMs = Date.now();
    return openMatches
      .filter((m) => !m.tenantId || m.tenantId === currentTenant.id)
      .filter((m) => matchesSelectedVenue(m.venueId))
      .filter((m) => {
        const startMs = new Date(m.startTime).getTime();
        return (
          m.status === 'open' &&
          m.players.length < 4 &&
          !Number.isNaN(startMs) &&
          startMs > nowMs
        );
      })
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }, [openMatches, currentTenant.id, effectiveVenueFilter, showVenueSelector, primaryVenueId]);

  const clubOpenMatches = useMemo(
    () => availableFutureOpenMatches.slice(0, 3),
    [availableFutureOpenMatches]
  );

  const filteredOpenMatches = useMemo(() => {
    return availableFutureOpenMatches.filter((m) => {
      if (matchLevelFilter === 'iniciacion' && m.maxLevel > 3.25) return false;
      if (matchLevelFilter === 'intermedio' && (m.minLevel < 3.0 || m.maxLevel > 4.5)) return false;
      if (matchLevelFilter === 'avanzado' && m.minLevel < 4.0) return false;
      return true;
    });
  }, [availableFutureOpenMatches, matchLevelFilter]);

  const clubProducts = useMemo(
    () => products.filter((p) => !p.tenantId || p.tenantId === currentTenant.id),
    [products, currentTenant.id]
  );

  const scopedTournaments = useMemo(
    () =>
      filterTournamentsForTenantAndVenue(
        tournaments,
        currentTenant.id,
        showVenueSelector,
        effectiveVenueFilter,
        primaryVenueId
      ),
    [tournaments, currentTenant.id, showVenueSelector, effectiveVenueFilter, primaryVenueId]
  );

  const enrolledTournaments = useMemo(
    () =>
      scopedTournaments.filter(
        (tr) => tr.id === 't-2027-01' || enrolledTournamentIds.includes(tr.id)
      ),
    [scopedTournaments, enrolledTournamentIds]
  );
  const inProgressTournaments = scopedTournaments.filter(
    (tr) => getEffectiveTournamentStatus(tr) === 'in_progress'
  );
  const upcomingTournaments = scopedTournaments.filter((tr) => {
    const st = getEffectiveTournamentStatus(tr);
    return st === 'registration_open' || st === 'upcoming';
  });
  const completedTournaments = scopedTournaments.filter(
    (tr) => getEffectiveTournamentStatus(tr) === 'completed'
  );

  const myTeams: ClubTeamItem[] = useMemo(
    () => [
      {
        id: 'team-1',
        name: 'Absoluto Masculino A',
        category: '1ª Categoría · División de Honor',
        role: 'Titular',
        nextMatch: `vs Club de Campo Ferrol · ${formatUpcomingWeekdayTimeEs(0, '11:00')}`,
        status: 'Convocado',
        coach: 'Laura Senra',
        captain: 'Pablo Vello',
        venueLabel: currentTenant.shortName || currentTenant.name,
        record: '8 victorias · 2 derrotas',
        description:
          'Equipo principal del club en competición autonómica. Entrenamiento táctico conjunto todos los miércoles a las 20:30 h.',
        roster: [
          { name: 'Pablo Vello', position: 'Revés', level: 4.8, role: 'Capitán' },
          { name: currentUser.name.split(' (')[0], position: 'Revés', level: currentUser.playLevel, role: 'Titular' },
          { name: 'Mateo Varela', position: 'Drive', level: 4.15 },
          { name: 'David Castro', position: 'Drive', level: 4.1 },
        ],
      },
      {
        id: 'team-2',
        name: `Liga Social ${currentTenant.shortName}`,
        category: 'Nivel 3,50 – 4,50',
        role: 'Capitán de pareja',
        nextMatch: `vs Pareja Gómez / Permuy · ${formatUpcomingWeekdayTimeEs(4, '19:30')}`,
        status: 'Confirmado',
        coach: 'Iago Fernández',
        captain: currentUser.name.split(' (')[0],
        venueLabel: currentTenant.shortName || currentTenant.name,
        record: '5 victorias · 1 derrota',
        description:
          'Liga interna del club con formato round-robin de primavera y fase final en fin de semana.',
        roster: [
          { name: currentUser.name.split(' (')[0], position: 'Revés', level: currentUser.playLevel, role: 'Capitán' },
          { name: 'Lucas Piñeiro', position: 'Drive', level: 3.85 },
        ],
      },
    ],
    [currentTenant.shortName, currentTenant.name, currentUser.name, currentUser.playLevel]
  );

  const handleExitPreview = () => {
    if (currentTenant.type === 'ACADEMY') {
      switchDemoAccount('academy', 'admin');
    } else if (currentTenant.type === 'COACH') {
      switchDemoAccount('coach', 'coach');
    } else {
      switchDemoAccount('club', 'admin');
    }
  };

  const exitLabel =
    currentTenant.type === 'ACADEMY'
      ? pt('banner.backAcademy')
      : currentTenant.type === 'COACH'
      ? pt('banner.backCoach')
      : pt('banner.backAdmin');

  const roleSubtitle = isStudentTenant ? pt('banner.studentRole') : pt('banner.playerRole');

  // Admin-aligned button hierarchy: primary lime stays IDENTICAL in light & dark modes;
  // chips/filters stay strictly neutral in dark mode so only ONE lime primary appears per screen.
  const primaryActionBtnClass =
    'bg-[var(--club-accent)] text-[var(--club-accent-ink)] border border-[var(--club-accent)] hover:brightness-95 transition active:scale-[0.98] cursor-pointer';
  const secondaryNavyBtnClass =
    'bg-[var(--club-brand-dark)] hover:brightness-110 dark:bg-[#0E2239] dark:hover:bg-[#132A45] text-white border border-[var(--club-brand-dark)] dark:border-[#1A314D] transition active:scale-[0.98] cursor-pointer';
  const secondaryOutlineBtnClass =
    'bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] transition active:scale-[0.98] cursor-pointer';
  const activeTabChipClass =
    'bg-[var(--club-brand-dark)] text-white border-[var(--club-brand-dark)] dark:bg-white dark:text-[#0B1A2D] dark:border-white transition cursor-pointer';
  const primaryBtnClass = primaryActionBtnClass;
  const emphasisTextClass =
    'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]';
  const iconTintClass =
    'bg-[var(--club-tint)] dark:bg-[var(--club-accent-tint)] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]';

  const formatMatchCardDateTime = (startTimeStr: string): string => {
    const todayIso = getTodayIso();
    const matchDateIso = startTimeStr.includes('T')
      ? startTimeStr.split('T')[0]
      : startTimeStr.slice(0, 10);
    const timePart = formatTime24h(startTimeStr, true);
    if (matchDateIso === todayIso || !startTimeStr.includes('T')) {
      return `Hoy · ${timePart}`;
    }
    const parsed = new Date(startTimeStr);
    if (Number.isNaN(parsed.getTime())) {
      return `${formatDateDdMmYyyy(startTimeStr)} · ${timePart}`;
    }
    try {
      const weekday = new Intl.DateTimeFormat(localeTag, { weekday: 'short' })
        .format(parsed)
        .replace(/\.$/, '');
      const capWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1);
      const month = new Intl.DateTimeFormat(localeTag, { month: 'short' })
        .format(parsed)
        .replace(/\.$/, '');
      return `${capWeekday}, ${parsed.getDate()} ${month} · ${timePart}`;
    } catch {
      return `${formatDateDdMmYyyy(startTimeStr)} · ${timePart}`;
    }
  };

  const renderWhiteLabelMatchCard = (m: OpenMatch, origin: 'inicio' | 'partidos') => {
    const freeSpots = Math.max(0, 4 - m.players.length);
    const joined = m.players.some((p) => cleanPerson(p.name) === normalizedName);
    const { memberPrice, nonMemberPrice } = getMatchPrices(m);
    const courtDisplay = cleanCourtDisplayName(m.courtName, adminLanguage);
    const venueLabel = shortVenueChipLabel(
      resolveVenueLabel(m.venueId, m.venueShortName, m.venueName)
    );
    const genderLabel =
      m.gender === 'female' ? 'Femenina' : m.gender === 'mixed' ? 'Mixta' : 'Masculina';
    const durationMin = m.durationMinutes || 90;

    return (
      <article
        key={`${origin}-${m.id}`}
        className="rounded-[22px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] hover:border-[#0B1A2D]/30 dark:hover:border-white/30 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between text-left group min-w-0 overflow-hidden"
      >
        <button
          type="button"
          onClick={() => openDetail({ kind: 'match', id: m.id, origin })}
          className="w-full p-4 sm:p-5 pb-3 space-y-3.5 text-left cursor-pointer min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--club-emphasis-light)] dark:focus-visible:ring-[var(--club-emphasis-dark)]"
        >
          {/* 1. Fecha/hora + Badge plazas libres */}
          <div className="space-y-2 min-w-0">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#0B1A2D] dark:text-white min-w-0">
                <Clock className="w-3.5 h-3.5 text-[#64748B] dark:text-slate-400 shrink-0" />
                <span className="truncate tabular-nums">
                  {formatMatchCardDateTime(m.startTime)}
                </span>
              </div>

              <span
                className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-extrabold whitespace-nowrap shrink-0 tabular-nums border ${
                  freeSpots > 0
                    ? 'bg-[var(--club-accent)] text-[var(--club-accent-ink)] border-[var(--club-accent)]'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
                }`}
              >
                {freeSpots === 0
                  ? 'Completa'
                  : freeSpots === 1
                  ? '1 plaza libre'
                  : `${freeSpots} plazas libres`}
              </span>
            </div>

            {/* 2. Pista + Sede (si multisede) + Género y duración */}
            <div className="space-y-1 min-w-0">
              <h3
                className="text-[16px] leading-[22px] font-bold text-[#0B1A2D] dark:text-white tracking-tight line-clamp-2 break-words"
                title={courtDisplay}
              >
                {courtDisplay}
              </h3>

              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B] dark:text-slate-300 font-medium min-w-0">
                {showVenueSelector && venueLabel && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap shrink-0">
                    <Building2 className={`w-3 h-3 shrink-0 ${emphasisTextClass}`} />
                    <span>{venueLabel}</span>
                  </span>
                )}
                <span className="whitespace-nowrap">
                  {genderLabel} · {durationMin} min
                </span>
                {m.creatorName && (
                  <>
                    <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
                    <span className="truncate">Org. {m.creatorName.split(' (')[0]}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* 3. Bloque Nivel + Precio Socio / No socio */}
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#F5F7F8] dark:bg-[#071220] rounded-xl text-xs border border-[#E5E7EB] dark:border-[#1A314D] min-w-0">
            <div className="font-medium text-[#64748B] dark:text-slate-300 flex flex-wrap items-center gap-1.5 min-w-0">
              <span className="text-[11px] uppercase tracking-wider text-[#64748B] dark:text-slate-400 font-bold whitespace-nowrap">
                Nivel:
              </span>
              <span className="text-[#0B1A2D] dark:text-white font-bold bg-white dark:bg-[#0E2239] px-2 py-0.5 rounded-md border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs text-[12px] whitespace-nowrap tabular-nums">
                {formatLevel(m.minLevel)} – {formatLevel(m.maxLevel)}
              </span>
            </div>

            <div className="text-right flex flex-col items-end leading-tight space-y-0.5 shrink-0">
              <div className="flex items-baseline gap-1 whitespace-nowrap">
                <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-300">
                  Socio:
                </span>
                <span className="text-[13.5px] font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                  {formatMoney(memberPrice)}
                </span>
              </div>
              <div className="flex items-baseline gap-1 text-[11px] text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                <span className="font-medium">No socio:</span>
                <span className="font-semibold text-[#0B1A2D] dark:text-slate-200 tabular-nums">
                  {formatMoney(nonMemberPrice)}
                </span>
              </div>
            </div>
          </div>
        </button>

        {/* 4. Avatares circulares tocables D/R/A + huecos libres + acción (hermano, sin botones anidados) */}
        <div className="flex items-center justify-between gap-2 px-4 sm:px-5 pb-4 sm:pb-5 pt-0.5 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            {m.players.map((p, idx) => {
              const posCode = p.position === 'drive' ? 'D' : p.position === 'reves' ? 'R' : 'A';
              const posLabel =
                p.position === 'drive' ? 'Drive' : p.position === 'reves' ? 'Revés' : 'Ambas';
              const pSlug = slugifyPlayerName(p.name);
              return (
                <button
                  key={`${m.id}-p-${idx}`}
                  type="button"
                  onClick={() =>
                    openDetail({
                      kind: 'player-profile',
                      id: pSlug,
                      origin,
                      playerName: p.name,
                      playerLevel: p.level,
                    })
                  }
                  title={`Ver perfil de ${p.name} · Nivel ${formatLevel(p.level)} (${posLabel})`}
                  aria-label={`Ver perfil de ${p.name}`}
                  className="relative shrink-0 rounded-full cursor-pointer transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--club-emphasis-light)] dark:focus-visible:ring-[var(--club-emphasis-dark)]"
                >
                  <PlayerAvatar
                    name={p.name}
                    customers={customers}
                    size="sm"
                    className="!w-9 !h-9 !rounded-full shadow-xs border border-slate-200/80 dark:border-white/20"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 bg-[var(--club-brand-dark)] dark:bg-[#071220] text-[9px] font-bold text-white w-4 h-4 rounded-full flex items-center justify-center border border-white dark:border-[#0E2239]">
                    {posCode}
                  </span>
                </button>
              );
            })}

            {Array.from({ length: freeSpots }).map((_, emptyIdx) => (
              <span
                key={`${m.id}-free-${emptyIdx}`}
                aria-hidden="true"
                className="w-9 h-9 rounded-full border border-dashed border-[#64748B]/50 dark:border-[#64748B]/60 flex items-center justify-center text-[#64748B] dark:text-slate-400 bg-[#F5F7F8] dark:bg-[#071220] shrink-0"
              >
                <Plus className="w-3.5 h-3.5 stroke-[1.75]" />
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => openDetail({ kind: 'match', id: m.id, origin })}
            className={`text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 group-hover:translate-x-0.5 transition-transform cursor-pointer ${emphasisTextClass}`}
          >
            <span>{joined ? 'Ver plaza' : 'Ver detalle'}</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </article>
    );
  };

  const desktopPrimaryNav: { id: WhiteLabelPlayerTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: pt('nav.home'), icon: Home },
    { id: 'booking', label: pt('nav.booking'), icon: Calendar },
    { id: 'matches', label: pt('nav.matches'), icon: Users },
    { id: 'academy', label: pt('nav.school'), icon: GraduationCap },
    { id: 'shop', label: pt('nav.shop'), icon: ShoppingBag },
  ];

  const desktopSecondaryNav: { id: WhiteLabelPlayerTab; label: string }[] = [
    { id: 'my-bookings', label: pt('nav.myBookings') },
    { id: 'tournaments', label: pt('nav.tournaments') },
    { id: 'teams', label: pt('nav.teams') },
    { id: 'friends', label: pt('nav.friends') },
  ];

  const mobileDockTabs: { id: WhiteLabelPlayerTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: pt('nav.home'), icon: Home },
    { id: 'booking', label: pt('nav.booking'), icon: Calendar },
    { id: 'matches', label: pt('nav.matches'), icon: Users },
    { id: 'academy', label: pt('nav.school'), icon: GraduationCap },
  ];

  const isSecondaryTabActive =
    activeTab === 'my-bookings' ||
    activeTab === 'shop' ||
    activeTab === 'tournaments' ||
    activeTab === 'teams' ||
    activeTab === 'stats' ||
    activeTab === 'friends' ||
    activeTab === 'profile' ||
    activeTab === 'notifications';

  const activeDockIndex = moreSheetOpen
    ? 4
    : isSecondaryTabActive
      ? 4
      : Math.max(
          0,
          mobileDockTabs.findIndex((t) => t.id === activeTab)
        );

  const filteredFriends = friends.filter((f) => {
    const matchesSearch = f.name.toLowerCase().includes(friendSearch.toLowerCase());
    const matchesPos = friendPos === 'all' || f.position === friendPos;
    return matchesSearch && matchesPos;
  });

  const handleQuickJoinMatch = (
    match: OpenMatch,
    position: 'drive' | 'reves' | 'both' = 'both',
    payNow = true,
    paymentMethod: PaymentMethodChoice = 'card',
    appliedPrice?: number
  ) => {
    const clean = (s?: string) => (s || '').split(' (')[0].trim().toLocaleLowerCase();
    if (match.players.some((p) => clean(p.name) === clean(currentUser.name))) {
      triggerDemoToast('Ya estás inscrito', 'Ya formas parte de esta partida.', 'info');
      return;
    }
    if (match.players.length >= 4) {
      triggerDemoToast('Partida completa', 'Esta partida ya no tiene plazas libres.', 'warning');
      return;
    }
    const price = appliedPrice ?? getMatchPerPlayerPrice(match);
    const updatedPlayers = [
      ...match.players,
      {
        id: `p-${Date.now()}`,
        name: currentUser.name,
        level: currentUser.playLevel,
        position,
        paid: payNow,
        customPrice: price,
      },
    ];
    updateOpenMatch(match.id, {
      players: updatedPlayers,
      status: updatedPlayers.length >= 4 ? 'full' : 'open',
    });
    const methodLabel =
      paymentMethod === 'wallet'
        ? 'monedero del club'
        : paymentMethod === 'club'
        ? 'pago en el club'
        : 'tarjeta o Bizum';
    triggerDemoToast(
      payNow ? 'Plaza reservada y pagada' : 'Plaza reservada',
      payNow
        ? `Te has apuntado a ${match.courtName} con ${methodLabel} (${formatMoney(price)}).`
        : `Plaza reservada en ${match.courtName} (${formatMoney(price)}). Abona en el club antes de jugar.`,
      'success'
    );
  };

  const handlePayMatchShare = (match: OpenMatch, appliedPrice?: number) => {
    const clean = (s?: string) => (s || '').split(' (')[0].trim().toLocaleLowerCase();
    const updatedPlayers = match.players.map((p) =>
      clean(p.name) === clean(currentUser.name) ? { ...p, paid: true } : p
    );
    updateOpenMatch(match.id, { players: updatedPlayers });
    const price = appliedPrice ?? getMatchPerPlayerPrice(match);
    triggerDemoToast(
      'Pago realizado',
      `Has abonado ${formatMoney(price)} en ${match.courtName}.`,
      'success'
    );
  };

  const handleLeaveMatch = (matchId: string) => {
    leaveOpenMatch(matchId, currentUser.name);
    triggerDemoToast('Plaza liberada', 'Te has desapuntado de la partida correctamente.', 'info');
  };

  const handleCopyMatchLink = (matchId: string) => {
    const host =
      currentTenant?.domains?.find((d) => d.isPrimary)?.hostname ||
      currentTenant?.domains?.[0]?.hostname ||
      `${currentTenant?.slug || 'club'}.es`;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(`https://${host}/partida/${matchId}`);
    }
    triggerDemoToast(
      'Enlace copiado',
      'El enlace directo a la partida ha sido copiado al portapapeles.',
      'success'
    );
  };

  const handleWaitingList = (match: OpenMatch) => {
    triggerDemoToast(
      'Añadido a lista de espera',
      `Te avisaremos si se libera una plaza en ${match.courtName}.`,
      'info'
    );
  };

  return (
    <div
      data-club-whitelabel="true"
      style={getClubThemeCssVars(currentTenant.branding)}
      className="min-h-screen bg-[#F5F7F8] dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-slate-100 pb-[calc(6.75rem+env(safe-area-inset-bottom))] lg:pb-12 transition-colors duration-200 w-full max-w-full overflow-x-hidden"
    >
      {/* Discreet preview chrome bar integrated with light/dark theme (club name lives only in PlayerHeader) */}
      <aside
        aria-label={roleSubtitle}
        className="sticky top-0 z-50 h-10 bg-white/95 dark:bg-[#0E2239]/95 backdrop-blur-md border-b border-[#E5E7EB] dark:border-[#1A314D] px-3 sm:px-6 text-[#0B1A2D] dark:text-slate-100 flex items-center justify-between gap-2 text-xs"
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className="font-semibold text-[#64748B] dark:text-slate-300 truncate">
            {roleSubtitle}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Modo de sedes en previsualización"
            className="inline-flex items-center rounded-full bg-[#F5F7F8] dark:bg-[#071220] p-0.5 border border-[#E5E7EB] dark:border-[#1A314D] shrink-0"
          >
            <button
              type="button"
              onClick={() => setIsMultiVenueMode(false)}
              aria-pressed={!isMultiVenue}
              className={`min-h-[26px] px-2 sm:px-2.5 rounded-full text-[11px] font-bold transition whitespace-nowrap cursor-pointer ${
                !isMultiVenue
                  ? 'bg-[#0B1A2D] text-white dark:bg-white dark:text-[#0B1A2D]'
                  : 'text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
              }`}
            >
              Una sede
            </button>
            <button
              type="button"
              onClick={() => setIsMultiVenueMode(true)}
              aria-pressed={isMultiVenue}
              className={`min-h-[26px] px-2 sm:px-2.5 rounded-full text-[11px] font-bold transition whitespace-nowrap cursor-pointer ${
                isMultiVenue
                  ? 'bg-[#0B1A2D] text-white dark:bg-white dark:text-[#0B1A2D]'
                  : 'text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
              }`}
            >
              Multisede
            </button>
          </div>

          <button
            type="button"
            onClick={handleExitPreview}
            className="shrink-0 min-h-[28px] px-2.5 sm:px-3 py-1 rounded-full bg-[#F5F7F8] dark:bg-white/10 hover:bg-[#E5E7EB]/80 dark:hover:bg-white/20 border border-[#E5E7EB] dark:border-white/15 text-[#0B1A2D] dark:text-white font-bold text-[11px] transition inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3 h-3 shrink-0" />
            <span className="sm:hidden">Volver</span>
            <span className="hidden sm:inline">{exitLabel}</span>
          </button>
        </div>
      </aside>

      {/* Club-branded App Header */}
      <PlayerHeader
        onOpenPublicProfile={() => navigateToProfileTab('cuenta')}
        onOpenMyBookings={() => navigateTab('my-bookings')}
        onOpenLegalModal={() => setLegalModalOpen(true)}
        onOpenShop={() => navigateTab('shop')}
      />

      {/* Desktop clean pill navigation */}
      <div className="hidden lg:block bg-white dark:bg-[#0E2239] border-b border-[#E5E7EB] dark:border-[#1A314D]">
        <div className="max-w-5xl mx-auto px-6">
          <nav className="flex items-center justify-between gap-4 py-2.5" aria-label="Navegación principal">
            <div className="flex items-center gap-1.5">
              {desktopPrimaryNav.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => navigateTab(tab.id)}
                    className={`min-h-[38px] px-4 rounded-full text-[13px] font-bold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[var(--club-brand-dark)] text-white dark:bg-white dark:text-[#0B1A2D]'
                        : 'text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-[#F5F7F8] dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1 border-l border-[#E5E7EB] dark:border-[#1A314D] pl-3">
              {desktopSecondaryNav.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTab(item.id)}
                    className={`min-h-[34px] px-3 rounded-full text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#F5F7F8] dark:bg-white/[0.1] text-[#0B1A2D] dark:text-white font-bold'
                        : 'text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      </div>

      {/* Persistent Multi-Venue Selector with scroll-edge fade gradients */}
      {!detailRoute &&
        unknownRoutePath === null &&
        showVenueSelector &&
        (activeTab === 'overview' ||
          activeTab === 'booking' ||
          activeTab === 'matches' ||
          activeTab === 'my-bookings') && (
          <div className="bg-white dark:bg-[#0B1A2D] border-b border-[#E5E7EB]/85 dark:border-[#1A314D]">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-2.5">
              <PlayerHorizontalScroll
                role="group"
                ariaLabel={pt('venues.ariaLabel')}
                surfaceClass="bar"
                trackClassName="flex items-center gap-1.5 pr-8"
              >
                <button
                  type="button"
                  onClick={() => toggleVenueSelection('all')}
                  aria-pressed={selectedVenueIds.length === 0}
                  className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 border transition cursor-pointer ${
                    selectedVenueIds.length === 0
                      ? activeTabChipClass
                      : 'bg-[#F5F7F8] dark:bg-[#0E2239] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D] hover:border-[#0B1A2D]/30 dark:hover:border-[var(--club-emphasis-dark)]/50'
                  }`}
                >
                  {selectedVenueIds.length === 0 && <Check className="w-3.5 h-3.5 shrink-0" />}
                  <span>{pt('venues.all')}</span>
                </button>

                {concreteVenues.map((venue) => {
                  const isSelected = selectedVenueIds.includes(venue.id);
                  return (
                    <button
                      key={venue.id}
                      type="button"
                      onClick={() => toggleVenueSelection(venue.id)}
                      aria-pressed={isSelected}
                      className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 border transition cursor-pointer ${
                        isSelected
                          ? activeTabChipClass
                          : 'bg-[#F5F7F8] dark:bg-[#0E2239] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D] hover:border-[#0B1A2D]/30 dark:hover:border-[var(--club-emphasis-dark)]/50'
                      }`}
                    >
                      {isSelected ? (
                        <Check className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <MapPin className="w-3.5 h-3.5 shrink-0 opacity-65" />
                      )}
                      <span>{shortVenueChipLabel(venue.shortName, venue.name)}</span>
                    </button>
                  );
                })}
              </PlayerHorizontalScroll>

              {selectedVenueIds.length > 0 && (
                <div className="hidden sm:flex items-center gap-2 shrink-0 text-[11.5px] font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                  <span>
                    {selectedVenueIds.length === 1
                      ? pt('venues.selectedOne')
                      : pt('venues.selectedMany', { count: selectedVenueIds.length })}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-6">
        {/* FULL-PAGE DETAIL ROUTES (Admin pattern, zero modal sheets) */}
        {detailRoute?.kind === 'booking' && (() => {
          const found = bookings.find((b) => b.id === detailRoute.id) || null;
          const foundCourt = found ? courts.find((c) => c.id === found.courtId) : undefined;
          const foundVenue = found?.venueId ? venues.find((v) => v.id === found.venueId) : undefined;
          return (
            <BookingDetailView
              booking={found}
              court={foundCourt}
              venue={foundVenue}
              tenant={currentTenant}
              showVenueSelector={showVenueSelector}
              onBack={navigateBackFromDetail}
              onCancelBooking={cancelBooking}
              onBookAgain={(courtId) =>
                openDetail({ kind: 'court', id: courtId, origin: 'reservas' })
              }
              pinLabel={pt('home.pin')}
              showPinLabel={pt('home.showPin')}
              hidePinLabel={pt('home.hidePin')}
              perPlayerLabel={pt('bookings.perPlayer')}
              lightsNote={pt('home.lightsNote')}
            />
          );
        })()}

        {detailRoute?.kind === 'court' && (() => {
          const foundCourt = courts.find((c) => c.id === detailRoute.id) || null;
          const foundVenue = foundCourt?.venueId
            ? venues.find((v) => v.id === foundCourt.venueId)
            : undefined;
          return (
            <CourtDetailView
              court={foundCourt}
              venue={foundVenue}
              tenant={currentTenant}
              showVenueSelector={showVenueSelector}
              onBack={navigateBackFromDetail}
              onOpenBookingForm={(courtId) =>
                openDetail({ kind: 'court-book', id: courtId, origin: 'reservas' })
              }
            />
          );
        })()}

        {detailRoute?.kind === 'court-book' && (() => {
          const foundCourt = courts.find((c) => c.id === detailRoute.id) || null;
          const foundVenue = foundCourt?.venueId
            ? venues.find((v) => v.id === foundCourt.venueId)
            : undefined;
          return (
            <CourtBookingFormView
              court={foundCourt}
              venue={foundVenue}
              tenant={currentTenant}
              bookings={bookings}
              currentUserId={currentUser.id}
              currentUserName={currentUser.name}
              onBack={() =>
                openDetail({ kind: 'court', id: detailRoute.id, origin: detailRoute.origin })
              }
              onCreateBooking={createBooking}
              onCreated={(bookingId) =>
                openDetail({ kind: 'booking', id: bookingId, origin: 'mis-reservas' })
              }
            />
          );
        })()}

        {detailRoute?.kind === 'match' && (() => {
          const foundMatch = openMatches.find((m) => m.id === detailRoute.id) || null;
          const foundCourt = foundMatch ? courts.find((c) => c.id === foundMatch.courtId) : undefined;
          const foundVenue = foundMatch?.venueId
            ? venues.find((v) => v.id === foundMatch.venueId)
            : undefined;
          return (
            <MatchDetailView
              match={foundMatch}
              court={foundCourt}
              venue={foundVenue}
              tenant={currentTenant}
              customers={customers}
              showVenueSelector={showVenueSelector}
              currentUserName={currentUser.name}
              currentUserLevel={currentUser.playLevel}
              isMember={isCurrentUserMember}
              onBack={navigateBackFromDetail}
              onJoinMatch={handleQuickJoinMatch}
              onPayShare={handlePayMatchShare}
              onLeaveMatch={handleLeaveMatch}
              onCopyLink={handleCopyMatchLink}
              onJoinWaitingList={handleWaitingList}
              onOpenPlayer={(playerSlug, playerName, playerLevel) =>
                openDetail({
                  kind: 'player-profile',
                  id: playerSlug,
                  origin: detailRoute.origin,
                  openMatchId: detailRoute.id,
                  playerName,
                  playerLevel,
                })
              }
            />
          );
        })()}

        {detailRoute?.kind === 'new-match' && (() => {
          const availableCourts = courts
            .filter((c) => !c.tenantId || c.tenantId === currentTenant.id)
            .filter((c) => matchesSelectedVenue(c.venueId));
          return (
            <NewMatchFormView
              courts={availableCourts.length > 0 ? availableCourts : courts}
              venues={venues}
              showVenueSelector={showVenueSelector}
              isMember={isCurrentUserMember}
              currentUserLevel={currentUser.playLevel}
              onBack={navigateBackFromDetail}
              onCreate={(data) => {
                const matchedVenue = data.court.venueId
                  ? venues.find((v) => v.id === data.court.venueId)
                  : undefined;
                const applied = isCurrentUserMember
                  ? data.memberPricePerPlayer
                  : data.pricePerPlayer;
                const payNow = data.paymentMethod !== 'club';
                createOpenMatch({
                  venueId: data.court.venueId,
                  venueName: matchedVenue?.name,
                  venueShortName: matchedVenue?.shortName || resolveVenueLabel(data.court.venueId),
                  courtId: data.court.id,
                  courtName: data.court.name,
                  creatorName: currentUser.name,
                  creatorLevel: currentUser.playLevel,
                  startTime: `${data.date}T${data.time}:00`,
                  durationMinutes: data.durationMinutes || 90,
                  minLevel: data.minLevel,
                  maxLevel: data.maxLevel,
                  pricePerPlayer: data.pricePerPlayer,
                  memberPricePerPlayer: data.memberPricePerPlayer,
                  status: 'open',
                  mode: data.mode || 'competitive',
                  visibility: 'public',
                  gender: data.gender,
                  paymentMode: 'split',
                  paymentPolicy: 'both',
                  players: [
                    {
                      id: `p-${Date.now()}`,
                      name: currentUser.name,
                      level: currentUser.playLevel,
                      position: data.position,
                      paid: payNow,
                      customPrice: applied,
                    },
                  ],
                });
                triggerDemoToast(
                  'Partida publicada',
                  `Tu partida en ${data.court.name} ya está abierta para otros jugadores.`,
                  'success'
                );
                navigateTab('matches');
              }}
            />
          );
        })()}

        {detailRoute?.kind === 'school-group' && (() => {
          const resolvedData =
            currentTenant.type === 'ACADEMY'
              ? buildAcademyStudentViewData(academyState, detailRoute.id)
              : { group: WHITE_LABEL_SCHOOL_GROUP, sessions: WHITE_LABEL_SCHOOL_SESSIONS };
          return (
            <SchoolGroupDetailView
              group={resolvedData.group}
              sessions={resolvedData.sessions}
              onBack={navigateBackFromDetail}
              onConfirmAttendance={() =>
                triggerDemoToast(
                  'Asistencia confirmada',
                  'Tu plaza para la próxima clase ha quedado confirmada.',
                  'success'
                )
              }
              onOpenSession={(sessionId) =>
                openDetail({ kind: 'school-session', id: sessionId, origin: 'grupo' })
              }
            />
          );
        })()}

        {detailRoute?.kind === 'school-session' && (() => {
          const foundInActive = activeSchoolSessions.find((s) => s.id === detailRoute.id);
          let foundSession = foundInActive || null;
          let resolvedGroupTitle = activeSchoolGroup.title;
          let resolvedGroupId = activeSchoolGroup.id;
          if (!foundSession && currentTenant.type === 'ACADEMY') {
            for (const g of academyState.groups) {
              const data = buildAcademyStudentViewData(academyState, g.id);
              const match = data.sessions.find((s) => s.id === detailRoute.id);
              if (match) {
                foundSession = match;
                resolvedGroupTitle = data.group.title;
                resolvedGroupId = data.group.id;
                break;
              }
            }
          }
          return (
            <SchoolSessionDetailView
              session={foundSession}
              groupTitle={resolvedGroupTitle}
              onBack={navigateBackFromDetail}
              onOpenGroup={() =>
                openDetail({
                  kind: 'school-group',
                  id: resolvedGroupId,
                  origin: 'escuela',
                })
              }
            />
          );
        })()}

        {detailRoute?.kind === 'product' && (() => {
          const foundProduct = clubProducts.find((p) => p.id === detailRoute.id) || null;
          return (
            <ProductDetailView
              product={foundProduct}
              categoryLabel={
                foundProduct
                  ? pt(`shop.cat.${foundProduct.category}`, undefined, foundProduct.category)
                  : ''
              }
              descriptionText={
                foundProduct
                  ? pt(
                      `shop.product.${foundProduct.id}.desc`,
                      undefined,
                      foundProduct.description
                    )
                  : ''
              }
              memberPriceBadge="Recogida gratis en club"
              addLabel={pt('shop.reserve')}
              clubName={currentTenant.shortName || clubName}
              onBack={navigateBackFromDetail}
              onAddToCart={(product, qty, unitPrice) => {
                addToCart({ ...product, price: unitPrice }, qty);
                triggerDemoToast(
                  pt('shop.addedTitle'),
                  pt('shop.addedDesc', { name: product.name }),
                  'success'
                );
              }}
            />
          );
        })()}

        {detailRoute?.kind === 'tournament' && (() => {
          const foundTournament = tournaments.find((tr) => tr.id === detailRoute.id) || null;
          const isEnrolled = foundTournament
            ? enrolledTournaments.some((e) => e.id === foundTournament.id)
            : false;
          return (
            <WhiteLabelTournamentDetail
              tournament={foundTournament}
              isEnrolled={isEnrolled}
              customers={customers}
              venues={venues}
              showVenueSelector={showVenueSelector}
              tenant={currentTenant}
              initialTab={detailRoute.tab || 'resumen'}
              onTabChange={(nextTab) => {
                const updated: WhiteLabelDetailRoute = {
                  kind: 'tournament',
                  id: detailRoute.id,
                  origin: detailRoute.origin,
                  tab: nextTab,
                };
                setDetailRoute(updated);
                if (typeof window !== 'undefined') {
                  window.history.replaceState(
                    { wlDetail: true, wlOrigin: detailRoute.origin },
                    '',
                    getDetailPath(updated)
                  );
                }
              }}
              onBack={navigateBackFromDetail}
              onOpenRegister={(id) =>
                openDetail({ kind: 'tournament-register', id, origin: detailRoute.origin })
              }
              onOpenMatch={(tournamentId, matchId) =>
                openDetail({
                  kind: 'tournament-match',
                  id: tournamentId,
                  matchId,
                  origin: detailRoute.origin,
                })
              }
              onOpenPlayer={(playerSlug, playerName, opts) =>
                openDetail({
                  kind: 'player-profile',
                  id: playerSlug,
                  origin: detailRoute.origin,
                  tournamentId: detailRoute.id,
                  tournamentTab: detailRoute.tab || 'resumen',
                  matchId: opts?.matchId,
                  playerName,
                  playerLevel: opts?.playerLevel,
                })
              }
              onShare={(tr) => {
                const shareText = `${tr.title} (${formatTournamentDateRangeEs(tr.dates)})`;
                if (typeof navigator !== 'undefined' && navigator.clipboard) {
                  navigator.clipboard.writeText(shareText).catch(() => {});
                }
                triggerDemoToast(
                  'Enlace copiado',
                  `Puedes compartir ${tr.title} con tu pareja.`,
                  'success'
                );
              }}
            />
          );
        })()}

        {detailRoute?.kind === 'tournament-match' && (() => {
          const foundTournament = tournaments.find((tr) => tr.id === detailRoute.id) || null;
          const foundMatch =
            foundTournament?.brackets?.find((m) => m.id === detailRoute.matchId) || null;
          return (
            <WhiteLabelTournamentMatchDetail
              tournament={foundTournament}
              match={foundMatch}
              customers={customers}
              onBack={navigateBackFromDetail}
              onOpenPlayer={(playerSlug, playerName, opts) =>
                openDetail({
                  kind: 'player-profile',
                  id: playerSlug,
                  origin: detailRoute.origin,
                  tournamentId: detailRoute.id,
                  matchId: opts?.matchId || detailRoute.matchId,
                  playerName,
                  playerLevel: opts?.playerLevel,
                })
              }
            />
          );
        })()}

        {detailRoute?.kind === 'player-profile' && (
          <PlayerPublicProfileView
            playerId={detailRoute.id}
            embedded
            preferOnBack
            customers={customers}
            bookings={bookings}
            openMatches={openMatches}
            tournaments={tournaments}
            playerHint={{
              name: detailRoute.playerName,
              level: detailRoute.playerLevel,
            }}
            onBack={navigateBackFromDetail}
          />
        )}

        {detailRoute?.kind === 'tournament-register' && (() => {
          const foundTournament = tournaments.find((tr) => tr.id === detailRoute.id) || null;
          return (
            <TournamentRegisterFormView
              tournament={foundTournament}
              onBack={() =>
                openDetail({
                  kind: 'tournament',
                  id: detailRoute.id,
                  origin: detailRoute.origin,
                })
              }
              onSubmit={({ tournament, categoryName, partnerName }) => {
                setEnrolledTournamentIds((prev) =>
                  prev.includes(tournament.id) ? prev : [...prev, tournament.id]
                );
                triggerDemoToast(
                  'Inscripción confirmada',
                  `Inscritos en ${tournament.title} (${categoryName}) con ${partnerName}.`,
                  'success'
                );
                openDetail({ kind: 'tournament', id: tournament.id, origin: 'torneos' });
              }}
            />
          );
        })()}

        {detailRoute?.kind === 'team' && (() => {
          const foundTeam = myTeams.find((t) => t.id === detailRoute.id) || null;
          const confirmed = foundTeam ? confirmedTeamIds.includes(foundTeam.id) : false;
          return (
            <TeamDetailView
              team={foundTeam}
              confirmed={confirmed}
              showVenueSelector={showVenueSelector}
              onBack={navigateBackFromDetail}
              onToggleConfirm={(team) => {
                setConfirmedTeamIds((prev) => {
                  const exists = prev.includes(team.id);
                  triggerDemoToast(
                    exists ? 'Confirmación retirada' : 'Asistencia confirmada',
                    exists
                      ? `Has retirado tu confirmación con ${team.name}.`
                      : `Confirmada tu participación con ${team.name}.`,
                    'success'
                  );
                  return exists ? prev.filter((id) => id !== team.id) : [...prev, team.id];
                });
              }}
              onShare={(team) =>
                triggerDemoToast(
                  'Enlace copiado',
                  `Puedes compartir la convocatoria de ${team.name}.`,
                  'success'
                )
              }
            />
          );
        })()}

        {detailRoute?.kind === 'new-friend' && (
          <NewFriendFormView
            onBack={navigateBackFromDetail}
            onSave={({ name, level, position }) => {
              setFriends((prev) => [
                {
                  id: `f-${Date.now()}`,
                  name,
                  level,
                  position,
                  matchesTogether: 0,
                  status: 'available',
                },
                ...prev,
              ]);
              triggerDemoToast('Compañero añadido', 'Ya puedes invitarle a tus partidas.', 'success');
              navigateTab('friends');
            }}
          />
        )}

        {/* RUTA NO ENCONTRADA — Aviso claro, nunca Inicio en silencio con URL falsa */}
        {!detailRoute && unknownRoutePath !== null && (
          <section className="max-w-lg mx-auto pt-6 animate-in fade-in duration-150">
            <div className="rounded-[22px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-6 sm:p-8 text-center space-y-4">
              <div className={`w-12 h-12 rounded-2xl mx-auto flex items-center justify-center ${iconTintClass}`}>
                <Info className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-[20px] sm:text-[22px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white">
                  Página no encontrada
                </h1>
                <p className="text-[13px] text-[#64748B] dark:text-slate-300 leading-relaxed">
                  La dirección solicitada no existe o ha cambiado.
                </p>
                {unknownRoutePath && (
                  <p className="text-[11.5px] font-mono text-[#64748B] dark:text-slate-400 break-all pt-0.5">
                    {unknownRoutePath}
                  </p>
                )}
              </div>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => navigateTab('overview')}
                  className={`min-h-[44px] px-6 rounded-full text-xs sm:text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 ${primaryActionBtnClass}`}
                >
                  <Home className="w-4 h-4 shrink-0" />
                  <span>Volver a inicio</span>
                </button>
              </div>
            </div>
          </section>
        )}

        {/* INICIO — Sin destinos duplicados ni nombre del club repetido */}
        {!detailRoute && unknownRoutePath === null && activeTab === 'overview' && (
          <div className="space-y-6 sm:space-y-7 animate-in fade-in duration-150">
            <header className="space-y-1 min-w-0">
              <h1 className="text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-tight">
                {pt('home.greeting', { name: firstName })}
              </h1>
              <p className="text-[13px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
                {pt('home.levelMeta', { level: formatLevel(currentUser.playLevel) })}
              </p>
            </header>

            {/* Acción directa única (sin repetir destinos del dock, Más, campana o avatar) */}
            <div>
              <button
                type="button"
                onClick={() => openDetail({ kind: 'new-match', id: 'nueva', origin: 'inicio' })}
                className={`w-full sm:w-auto min-h-[48px] flex items-center justify-center gap-2 py-2.5 px-6 rounded-full font-bold text-[14px] tracking-tight whitespace-nowrap ${primaryActionBtnClass}`}
              >
                <Plus className="w-4 h-4 stroke-2 shrink-0" />
                <span>Publicar partida</span>
              </button>
            </div>

            {/* Pending Split Payment Reminder */}
            {userPendingMatch && (
              <section className="rounded-[20px] bg-amber-50 dark:bg-amber-950/35 border border-amber-300/80 dark:border-amber-700/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="text-[13px] font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <span>{pt('home.pendingPaymentTitle')}</span>
                  </div>
                  <p className="text-xs text-amber-800/90 dark:text-amber-100/80 tabular-nums">
                    {pt('home.pendingPaymentDesc', {
                      court: userPendingMatch.courtName,
                      date: formatDateDdMmYyyy(userPendingMatch.startTime),
                      time: formatTime24h(userPendingMatch.startTime, true),
                    })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    openDetail({ kind: 'match', id: userPendingMatch.id, origin: 'inicio' })
                  }
                  className={`min-h-[40px] px-4 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 ${secondaryNavyBtnClass}`}
                >
                  <CreditCard className="w-3.5 h-3.5 shrink-0 text-[var(--club-emphasis-dark)]" />
                  <span className="tabular-nums">
                    {pt('home.payShare', { amount: formatMoney(getMatchPerPlayerPrice(userPendingMatch)) })}
                  </span>
                </button>
              </section>
            )}

            {/* Compact Dark Navy Next Booking / Next Match Card (no nested buttons, no duplicate nav links) */}
            {nextActivity ? (
              nextActivity.kind === 'booking' ? (
                <section className="rounded-[20px] bg-[var(--club-brand-dark)] border border-[var(--club-brand-border)] text-white p-4 sm:p-5 space-y-3.5 shadow-[0_8px_24px_rgba(11,26,45,0.14)]">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      openDetail({ kind: 'booking', id: nextActivity.booking.id, origin: 'inicio' })
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openDetail({ kind: 'booking', id: nextActivity.booking.id, origin: 'inicio' });
                      }
                    }}
                    className="space-y-3.5 cursor-pointer text-left"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--club-emphasis-dark)]">
                        <CalendarCheck className="w-4 h-4 shrink-0" />
                        <span>{pt('home.nextBooking')}</span>
                      </div>
                      <span className="text-[11px] font-semibold text-white/80">
                        {nextActivity.booking.status === 'pending'
                          ? pt('home.nextBookingPending')
                          : pt('home.nextBookingActive')}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="text-[17px] sm:text-[18px] font-extrabold text-white leading-snug">
                          {nextActivity.booking.courtName}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12.5px] text-white/80 tabular-nums">
                          <span className="font-semibold text-[var(--club-emphasis-dark)] tabular-nums">
                            {formatDateTimeDdMmYyyy24h(nextActivity.booking.startTime)}
                          </span>
                          {showVenueSelector && (
                            <>
                              <span aria-hidden="true" className="text-white/35">·</span>
                              <span className="inline-flex items-center gap-1 text-white/85">
                                <MapPin className="w-3 h-3 shrink-0 text-[var(--club-emphasis-dark)]" />
                                <span>{shortVenueChipLabel(nextActivity.venueLabel)}</span>
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[19px] sm:text-[20px] font-extrabold tabular-nums text-white leading-none whitespace-nowrap">
                          {formatMoney(getBookingPerPlayerPrice(nextActivity.booking))}
                        </div>
                        <div className="text-[11px] text-white/65 mt-1 whitespace-nowrap">{'/\u00A0jug.'}</div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/12 flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-white/65">{pt('home.pin')}:</span>
                      <span className="font-extrabold text-[13px] tabular-nums tracking-wider text-white">
                        {showUpcomingPin ? (nextActivity.booking.accessPin || '4829#') : '••••'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowUpcomingPin((prev) => !prev)}
                        className="min-h-[28px] px-2.5 rounded-full bg-white/12 hover:bg-white/20 text-[11px] font-semibold text-white inline-flex items-center gap-1 transition cursor-pointer"
                        aria-label={showUpcomingPin ? pt('home.hidePin') : pt('home.showPin')}
                      >
                        {showUpcomingPin ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        <span>{showUpcomingPin ? pt('home.hidePin') : pt('home.showPin')}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        openDetail({
                          kind: 'booking',
                          id: nextActivity.booking.id,
                          origin: 'inicio',
                        })
                      }
                      className="ml-auto min-h-[36px] px-4 rounded-full bg-white/14 hover:bg-white/22 text-white font-bold text-xs inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                    >
                      <span>{pt('home.viewBooking')}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>
                </section>
              ) : (
                <section className="rounded-[20px] bg-[var(--club-brand-dark)] border border-[var(--club-brand-border)] text-white p-4 sm:p-5 space-y-3.5 shadow-[0_8px_24px_rgba(11,26,45,0.14)]">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      openDetail({ kind: 'match', id: nextActivity.match.id, origin: 'inicio' })
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openDetail({ kind: 'match', id: nextActivity.match.id, origin: 'inicio' });
                      }
                    }}
                    className="space-y-3.5 cursor-pointer text-left"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--club-emphasis-dark)]">
                        <Users className="w-4 h-4 shrink-0" />
                        <span>{pt('home.nextMatch')}</span>
                      </div>
                      <span className="text-[11px] font-semibold text-white/80">
                        {pt('home.nextMatchJoined')}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="text-[17px] sm:text-[18px] font-extrabold text-white leading-snug">
                          {nextActivity.match.courtName}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12.5px] text-white/80 tabular-nums">
                          <span className="font-semibold text-[var(--club-emphasis-dark)] tabular-nums">
                            {formatDateTimeDdMmYyyy24h(nextActivity.match.startTime)}
                          </span>
                          {showVenueSelector && (
                            <>
                              <span aria-hidden="true" className="text-white/35">·</span>
                              <span className="inline-flex items-center gap-1 text-white/85">
                                <MapPin className="w-3 h-3 shrink-0 text-[var(--club-emphasis-dark)]" />
                                <span>{shortVenueChipLabel(nextActivity.venueLabel)}</span>
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[19px] sm:text-[20px] font-extrabold tabular-nums text-white leading-none whitespace-nowrap">
                          {formatMoney(getMatchPerPlayerPrice(nextActivity.match))}
                        </div>
                        <div className="text-[11px] text-white/65 mt-1 whitespace-nowrap">{'/\u00A0jug.'}</div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/12 flex items-center justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        openDetail({
                          kind: 'match',
                          id: nextActivity.match.id,
                          origin: 'inicio',
                        })
                      }
                      className="min-h-[36px] px-4 rounded-full bg-white/14 hover:bg-white/22 text-white font-bold text-xs inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                    >
                      <span>{pt('home.viewMatch')}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>
                </section>
              )
            ) : (
              <section className="rounded-[20px] bg-[var(--club-brand-dark)] border border-[var(--club-brand-border)] text-white p-4 sm:p-5 space-y-1">
                <h2 className="text-[17px] font-extrabold text-white tracking-tight">
                  {pt('home.noBookingTitle')}
                </h2>
                <p className="text-[12.5px] text-white/75">
                  {pt('home.noBookingDesc')}
                </p>
              </section>
            )}

            {/* Upcoming Open Matches list (admin hairline list density) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-3 px-0.5">
                <h2 className="text-[19px] leading-snug font-bold tracking-tight text-[#0B1A2D] dark:text-white">
                  {pt('home.upcomingMatchesTitle')}
                </h2>
              </div>

              {clubOpenMatches.length === 0 ? (
                <div className="bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[20px] p-6 text-center">
                  <p className="text-[13px] text-[#64748B] dark:text-slate-400">
                    {pt('home.noMatches')}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {clubOpenMatches.map((match) => renderWhiteLabelMatchCard(match, 'inicio'))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* RESERVAR */}
        {!detailRoute && unknownRoutePath === null && activeTab === 'booking' && (
          <div className="animate-in fade-in duration-150">
            <BookingFlow
              selectedVenueIds={effectiveVenueFilter}
              playerFriendly
              onSelectCourt={(courtId) =>
                openDetail({ kind: 'court', id: courtId, origin: 'reservas' })
              }
            />
          </div>
        )}

        {/* MIS RESERVAS */}
        {!detailRoute && unknownRoutePath === null && activeTab === 'my-bookings' && (() => {
          const displayedItems = myBookingsFilter === 'upcoming' ? upcomingItems : pastItems;
          return (
            <div className="space-y-5 animate-in fade-in duration-150">
              <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div className="space-y-1">
                  <h1 className="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white">
                    {pt('bookings.title')}
                  </h1>
                  <p className="text-[13px] text-[#64748B] dark:text-slate-400">
                    {pt('bookings.subtitle')}
                  </p>
                </div>

                <div className="p-1 bg-[#E5E7EB]/60 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-full flex items-center gap-1 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setMyBookingsFilter('upcoming')}
                    className={`min-h-[34px] px-3.5 rounded-full text-xs font-bold transition cursor-pointer whitespace-nowrap tabular-nums ${
                      myBookingsFilter === 'upcoming'
                        ? activeTabChipClass
                        : 'text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
                    }`}
                  >
                    {pt('bookings.upcomingTab')} ({upcomingItems.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setMyBookingsFilter('past')}
                    className={`min-h-[34px] px-3.5 rounded-full text-xs font-bold transition cursor-pointer whitespace-nowrap tabular-nums ${
                      myBookingsFilter === 'past'
                        ? activeTabChipClass
                        : 'text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
                    }`}
                  >
                    {pt('bookings.pastTab')} ({pastItems.length})
                  </button>
                </div>
              </header>

              {displayedItems.length === 0 ? (
                <div className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-8 text-center space-y-3">
                  <div className={`w-12 h-12 rounded-2xl mx-auto flex items-center justify-center ${iconTintClass}`}>
                    <CalendarCheck className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-[16px] font-extrabold text-[#0B1A2D] dark:text-white">
                      {myBookingsFilter === 'upcoming'
                        ? pt('bookings.emptyUpcomingTitle')
                        : pt('bookings.emptyPastTitle')}
                    </h2>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 max-w-sm mx-auto">
                      {myBookingsFilter === 'upcoming'
                        ? pt('bookings.emptyUpcomingDesc')
                        : pt('bookings.emptyPastDesc')}
                    </p>
                  </div>
                  {myBookingsFilter === 'upcoming' && (
                    <div className="pt-1 flex flex-wrap justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigateTab('booking')}
                        className={`min-h-[42px] px-5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 ${primaryBtnClass}`}
                      >
                        <Calendar className="w-4 h-4" />
                        <span>{pt('home.bookCourt')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateTab('matches')}
                        className="min-h-[42px] px-4 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white text-xs font-bold cursor-pointer"
                      >
                        {pt('home.openMatches')}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[20px] divide-y divide-[#E5E7EB] dark:divide-[#1A314D] overflow-hidden">
                  {displayedItems.map((item) => {
                    if (item.kind === 'booking') {
                      const b = item.booking;
                      const statusLabel =
                        b.status === 'canceled'
                          ? pt('bookings.statusCanceled')
                          : b.status === 'pending'
                          ? pt('bookings.statusPending')
                          : myBookingsFilter === 'past'
                          ? pt('bookings.statusCompleted')
                          : pt('bookings.statusConfirmed');
                      const statusTone =
                        b.status === 'canceled'
                          ? 'text-rose-600 dark:text-rose-400'
                          : b.status === 'pending'
                          ? 'text-amber-600 dark:text-amber-400'
                          : emphasisTextClass;
                      return (
                        <div
                          key={item.id}
                          role="button"
                          tabIndex={0}
                          onClick={() =>
                            openDetail({ kind: 'booking', id: b.id, origin: 'mis-reservas' })
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              openDetail({ kind: 'booking', id: b.id, origin: 'mis-reservas' });
                            }
                          }}
                          className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-[#F5F7F8]/70 dark:hover:bg-[#132A45]/60 transition"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                              <span className="font-semibold text-[#64748B] dark:text-slate-400">
                                {pt('bookings.typeBooking')}
                              </span>
                              <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
                              <span className={`font-bold ${statusTone}`}>{statusLabel}</span>
                            </div>
                            <div className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug">
                              {b.courtName}
                            </div>
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                              {showVenueSelector && (
                                <>
                                  <span className="inline-flex items-center gap-1">
                                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                                    <span>{shortVenueChipLabel(item.venueLabel)}</span>
                                  </span>
                                  <span aria-hidden="true">·</span>
                                </>
                              )}
                              <span className="tabular-nums">{formatDateTimeDdMmYyyy24h(b.startTime)}</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                            <div className="text-left sm:text-right leading-tight">
                              <span className="block font-extrabold text-[15px] tabular-nums text-[#0B1A2D] dark:text-white whitespace-nowrap">
                                {formatMoney(getBookingPerPlayerPrice(b))}
                              </span>
                              <span className="block text-[10.5px] font-medium text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                                {'/\u00A0jug.'}
                              </span>
                            </div>
                            <span
                              className={`min-h-[38px] px-4 rounded-full text-xs font-bold shrink-0 inline-flex items-center justify-center ${secondaryOutlineBtnClass}`}
                            >
                              {pt('bookings.viewDetail')}
                            </span>
                          </div>
                        </div>
                      );
                    }

                    const m = item.match;
                    const statusLabel =
                      m.status === 'canceled'
                        ? pt('bookings.statusCanceled')
                        : myBookingsFilter === 'past'
                        ? pt('bookings.statusCompleted')
                        : pt('home.nextMatchJoined');
                    return (
                      <div
                        key={item.id}
                        role="button"
                        tabIndex={0}
                        onClick={() =>
                          openDetail({ kind: 'match', id: m.id, origin: 'mis-reservas' })
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            openDetail({ kind: 'match', id: m.id, origin: 'mis-reservas' });
                          }
                        }}
                        className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-[#F5F7F8]/70 dark:hover:bg-[#132A45]/60 transition"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                            <span className="font-semibold text-[#64748B] dark:text-slate-400">
                              {pt('bookings.typeMatch')}
                            </span>
                            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
                            <span className={`font-bold ${m.status === 'canceled' ? 'text-rose-600 dark:text-rose-400' : emphasisTextClass}`}>
                              {statusLabel}
                            </span>
                          </div>
                          <div className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug">
                            {m.courtName}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                            {showVenueSelector && (
                              <>
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                                  <span>{shortVenueChipLabel(item.venueLabel)}</span>
                                </span>
                                <span aria-hidden="true">·</span>
                              </>
                            )}
                            <span className="tabular-nums">{formatDateTimeDdMmYyyy24h(m.startTime)}</span>
                            <span aria-hidden="true">·</span>
                            <span>{pt('bookings.playersCount', { count: m.players.length })}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                          <div className="text-left sm:text-right leading-tight">
                            <span className="block font-extrabold text-[15px] tabular-nums text-[#0B1A2D] dark:text-white whitespace-nowrap">
                              {formatMoney(getMatchPerPlayerPrice(m))}
                            </span>
                            <span className="block text-[10.5px] font-medium text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                              {'/\u00A0jug.'}
                            </span>
                          </div>
                          <span
                            className={`min-h-[38px] px-4 rounded-full text-xs font-bold shrink-0 inline-flex items-center justify-center ${secondaryOutlineBtnClass}`}
                          >
                            {pt('home.viewMatch')}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()}

        {/* PARTIDAS ABIERTAS — Strictly future matches with available spots, member rate highlighted */}
        {!detailRoute && unknownRoutePath === null && activeTab === 'matches' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-0.5">
                <h1 className="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white">
                  Partidas abiertas
                </h1>
                <p className="text-[13px] text-[#64748B] dark:text-slate-400">
                  {isCurrentUserMember
                    ? 'Solo partidas futuras con plazas libres · tarifa de socio aplicada.'
                    : 'Solo partidas futuras con plazas libres para unirte.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => openDetail({ kind: 'new-match', id: 'nueva', origin: 'partidos' })}
                className={`min-h-[42px] px-5 rounded-full text-xs font-extrabold inline-flex items-center justify-center gap-1.5 self-start sm:self-auto ${primaryBtnClass}`}
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Publicar partida</span>
              </button>
            </header>

            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
              {[
                { id: 'all' as const, label: 'Todos los niveles' },
                { id: 'iniciacion' as const, label: 'Iniciación' },
                { id: 'intermedio' as const, label: 'Intermedio' },
                { id: 'avanzado' as const, label: 'Avanzado' },
              ].map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setMatchLevelFilter(chip.id)}
                  className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 border transition cursor-pointer ${
                    matchLevelFilter === chip.id
                      ? activeTabChipClass
                      : 'bg-white dark:bg-[#0E2239] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {filteredOpenMatches.length === 0 ? (
              <div className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-8 text-center space-y-3">
                <div className={`w-12 h-12 rounded-2xl mx-auto flex items-center justify-center ${iconTintClass}`}>
                  <Users className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-[16px] font-extrabold text-[#0B1A2D] dark:text-white">
                    No hay partidas abiertas con plazas
                  </h2>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    Prueba otro filtro de nivel o publica tu propia partida.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredOpenMatches.map((m) => renderWhiteLabelMatchCard(m, 'partidos'))}
              </div>
            )}
          </div>
        )}

        {/* ESCUELA Y CLASES */}
        {!detailRoute && unknownRoutePath === null && activeTab === 'academy' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <header className="space-y-0.5">
              <h1 className="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white">
                {pt('school.title')}
              </h1>
              <p className="text-[13px] text-[#64748B] dark:text-slate-400">
                {pt('school.subtitle')}
              </p>
            </header>

            <section className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
              <button
                type="button"
                onClick={() =>
                  openDetail({
                    kind: 'school-group',
                    id: activeSchoolGroup.id,
                    origin: 'escuela',
                  })
                }
                className="w-full p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 text-left cursor-pointer hover:bg-[#F5F7F8]/60 dark:hover:bg-[#132A45]/40 transition"
              >
                <div className="space-y-0.5">
                  <div className={`text-xs font-bold ${emphasisTextClass}`}>
                    {activeSchoolGroup.badge}
                  </div>
                  <h2 className="text-[16px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                    {activeSchoolGroup.title}
                  </h2>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    {activeSchoolGroup.coach} · {activeSchoolGroup.schedule} · {formatEuro(activeSchoolGroup.monthlyFee)}/mes
                  </p>
                </div>
                <div className="sm:text-right shrink-0">
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400">Asistencia</div>
                  <div className={`text-[15px] font-extrabold tabular-nums mt-0.5 ${emphasisTextClass}`}>
                    {activeSchoolGroup.attended} / {activeSchoolGroup.totalSessions} sesiones
                  </div>
                </div>
              </button>

              <div className="px-4 py-3 bg-[#F5F7F8]/70 dark:bg-[#071220]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                <p className="text-[#0B1A2D] dark:text-slate-200 leading-snug">
                  <strong>Próxima clase:</strong> {activeSchoolGroup.nextClassWhen}. {activeSchoolGroup.nextClassTopic}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    triggerDemoToast(
                      'Asistencia confirmada',
                      'Tu plaza para la próxima clase ha quedado confirmada.',
                      'success'
                    )
                  }
                  className={`min-h-[38px] px-4 rounded-full font-bold text-xs shrink-0 inline-flex items-center justify-center gap-1.5 ${primaryBtnClass}`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Confirmar asistencia</span>
                </button>
              </div>
            </section>

            <section className="space-y-2">
              <h2 className="text-[14px] font-bold text-[#0B1A2D] dark:text-white px-0.5">
                Últimas sesiones
              </h2>
              <div className="bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[20px] divide-y divide-[#E5E7EB] dark:divide-[#1A314D] overflow-hidden">
                {activeSchoolSessions.map((cls) => (
                  <button
                    key={cls.id}
                    type="button"
                    onClick={() =>
                      openDetail({ kind: 'school-session', id: cls.id, origin: 'escuela' })
                    }
                    className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left text-xs hover:bg-[#F5F7F8]/70 dark:hover:bg-[#132A45]/60 transition cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-[14px] font-bold text-[#0B1A2D] dark:text-white leading-snug">
                        {cls.title}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                        {cls.dateLabel} · {cls.duration} · {cls.coach}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`font-semibold ${emphasisTextClass}`}>
                        {cls.status}
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#64748B]" />
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {currentTenant.type === 'ACADEMY' && (
              <section className="space-y-2">
                <div className="flex items-baseline justify-between gap-2 px-0.5">
                  <h2 className="text-[14px] font-bold text-[#0B1A2D] dark:text-white">
                    Todos los grupos de la academia
                  </h2>
                  <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                    {academyState.groups.length} grupos
                  </span>
                </div>
                <div className="bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[20px] divide-y divide-[#E5E7EB] dark:divide-[#1A314D] overflow-hidden">
                  {academyState.groups.map((grp) => {
                    const enrolled = grp.students.length;
                    const free = Math.max(0, grp.maxStudents - enrolled);
                    const monitorName = buildAcademyMonitorNameById(
                      grp.coachId,
                      ACADEMY_ELITE_MONITORS
                    );
                    return (
                      <button
                        key={grp.id}
                        type="button"
                        onClick={() =>
                          openDetail({ kind: 'school-group', id: grp.id, origin: 'escuela' })
                        }
                        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left text-xs hover:bg-[#F5F7F8]/70 dark:hover:bg-[#132A45]/60 transition cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-[14px] font-bold text-[#0B1A2D] dark:text-white leading-snug">
                            {grp.name}
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums">
                            {monitorName} · {grp.daysLabel} · {grp.hoursLabel} h
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0">
                          <div className="text-right tabular-nums">
                            <div className="font-extrabold text-[#0B1A2D] dark:text-white whitespace-nowrap">
                              {grp.monthlyFee} €/mes
                            </div>
                            <div
                              className={`text-[11px] font-semibold ${
                                free > 0 ? emphasisTextClass : 'text-[#64748B] dark:text-slate-400'
                              }`}
                            >
                              {free > 0
                                ? `${free} ${free === 1 ? 'libre' : 'libres'} (${enrolled}/${grp.maxStudents})`
                                : `Completo (${enrolled}/${grp.maxStudents})`}
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#64748B]" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}

        {/* TIENDA DEL CLUB */}
        {!detailRoute && unknownRoutePath === null && activeTab === 'shop' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-1.5">
              <div className="space-y-0.5">
                <h1 className="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white">
                  {pt('shop.title')}
                </h1>
                <p className="text-[13px] text-[#64748B] dark:text-slate-400">
                  {pt('shop.subtitle')}
                </p>
              </div>
              <span className={`text-xs font-bold shrink-0 ${emphasisTextClass}`}>
                Recogida gratis en club
              </span>
            </header>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5">
              {clubProducts.map((product) => {
                const publicPrice = getProductPublicPrice(product);
                const imgFailed = Boolean(failedProductIds[product.id]);
                return (
                  <article
                    key={product.id}
                    className="rounded-[18px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden flex flex-col justify-between hover:border-[#0B1A2D]/30 dark:hover:border-white/30 transition"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        openDetail({ kind: 'product', id: product.id, origin: 'tienda' })
                      }
                      className="w-full text-left block cursor-pointer active:scale-[0.99] transition"
                    >
                      <div className="aspect-[5/4] sm:aspect-[4/3] bg-[#F5F7F8] dark:bg-[#071220] overflow-hidden flex items-center justify-center">
                        {imgFailed ? (
                          <div className="w-full h-full flex flex-col items-center justify-center gap-1 text-[#64748B] dark:text-slate-400 px-3 text-center">
                            <ShoppingBag className="w-6 h-6 opacity-60" />
                            <span className="text-[11px] font-semibold line-clamp-1">{product.brand}</span>
                          </div>
                        ) : (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedProductIds((prev) => ({ ...prev, [product.id]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div className="p-2.5 sm:p-3.5 space-y-1">
                        <div className="text-[10.5px] sm:text-[11px] font-medium text-[#64748B] dark:text-slate-400 leading-tight">
                          {product.brand}
                        </div>
                        <h3 className="text-[13px] sm:text-[14px] font-bold text-[#0B1A2D] dark:text-white line-clamp-2 leading-snug">
                          {product.name}
                        </h3>
                        <p className="hidden sm:block text-xs text-[#64748B] dark:text-slate-400 line-clamp-2 leading-snug">
                          {pt(`shop.product.${product.id}.desc`, undefined, product.description)}
                        </p>
                      </div>
                    </button>

                    <div className="px-2.5 sm:px-3.5 py-2.5 border-t border-[#E5E7EB] dark:border-[#1A314D] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-baseline gap-1.5 sm:block leading-tight">
                        <div className={`font-extrabold text-[15px] sm:text-[16px] tabular-nums whitespace-nowrap ${emphasisTextClass}`}>
                          {formatMoney(publicPrice)}
                        </div>
                        {product.compareAtPrice && product.compareAtPrice > publicPrice && (
                          <div className="text-[10.5px] text-[#64748B] dark:text-slate-400 line-through tabular-nums whitespace-nowrap">
                            {formatMoney(product.compareAtPrice)}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          addToCart({ ...product, price: publicPrice }, 1);
                          triggerDemoToast(
                            pt('shop.addedTitle'),
                            pt('shop.addedDesc', { name: product.name }),
                            'success'
                          );
                        }}
                        className={`w-full sm:w-auto min-h-[34px] px-3 sm:px-3.5 rounded-full text-[11px] sm:text-xs font-bold shrink-0 ${secondaryNavyBtnClass}`}
                      >
                        {pt('shop.reserve')}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* COMPETICIONES — Admin card anatomy adapted to white-label player */}
        {!detailRoute && unknownRoutePath === null && activeTab === 'tournaments' && (() => {
          const displayedTournaments =
            tournamentFilter === 'all'
              ? scopedTournaments
              : tournamentFilter === 'inscribed'
                ? enrolledTournaments
                : tournamentFilter === 'in_progress'
                  ? inProgressTournaments
                  : tournamentFilter === 'completed'
                    ? completedTournaments
                    : upcomingTournaments;

          const filterTabs = [
            { id: 'all' as const, label: `Todas (${scopedTournaments.length})` },
            { id: 'inscribed' as const, label: `Inscrito (${enrolledTournaments.length})` },
            { id: 'in_progress' as const, label: `En juego (${inProgressTournaments.length})` },
            { id: 'upcoming' as const, label: `Próximas (${upcomingTournaments.length})` },
            ...(completedTournaments.length > 0
              ? [{ id: 'completed' as const, label: `Finalizadas (${completedTournaments.length})` }]
              : []),
          ];

          return (
            <div className="space-y-4 animate-in fade-in duration-150">
              <header className="flex flex-col gap-3">
                <div className="space-y-0.5">
                  <h1 className="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white">
                    {pt('tournaments.title')}
                  </h1>
                  <p className="text-[13px] text-[#64748B] dark:text-slate-400">
                    {pt('tournaments.subtitle')}
                  </p>
                </div>

                <PlayerHorizontalScroll
                  surfaceClass="page"
                  trackClassName="flex items-center gap-2 pr-6"
                  ariaLabel="Filtrar competiciones"
                >
                  {filterTabs.map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setTournamentFilter(sub.id)}
                      className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold border transition cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                        tournamentFilter === sub.id
                          ? activeTabChipClass
                          : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D] hover:text-[#0B1A2D] dark:hover:text-white'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </PlayerHorizontalScroll>
              </header>

              {displayedTournaments.length === 0 ? (
                <div className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-10 text-center space-y-2">
                  <Trophy className="w-7 h-7 text-[#64748B] dark:text-slate-400 mx-auto" />
                  <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                    No hay competiciones en este filtro
                  </div>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    Cambia de pestaña para ver el resto del calendario del club.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {displayedTournaments.map((tr) => {
                    const isEnrolled = enrolledTournaments.some((e) => e.id === tr.id);
                    const effectiveStatus = getEffectiveTournamentStatus(tr);
                    const statusMeta = getTournamentStatusMeta(
                      effectiveStatus === 'draft' ? 'upcoming' : effectiveStatus
                    );
                    const bannerSrc = resolveTournamentBannerUrl(tr.bannerUrl);
                    const totalEntries = tr.registeredPairs?.length || 0;
                    const maxEntries = tr.categories.reduce((acc, c) => acc + c.maxTeams, 0);
                    const unitWord =
                      tr.format === 'teams'
                        ? 'equipos'
                        : tr.format === 'americano' || tr.format === 'mexicano'
                          ? 'jugadores'
                          : 'parejas';
                    const canRegister = !isEnrolled && effectiveStatus === 'registration_open';
                    const venueLabel = cleanVenueShortName(
                      tr.venueName || currentTenant.name,
                      tr.venueId
                    );
                    const priceLabel =
                      tr.entryFee > 0
                        ? `${formatMoney(tr.entryFee)} ${getTournamentFeeScopeText(tr.entryFeeScope)}`
                        : 'Gratuita';

                    return (
                      <article
                        key={tr.id}
                        className="group rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden flex flex-col shadow-2xs hover:border-[#0B1A2D]/30 dark:hover:border-[var(--club-emphasis-dark)]/50 transition"
                      >
                        <div
                          onClick={() =>
                            openDetail({ kind: 'tournament', id: tr.id, origin: 'torneos' })
                          }
                          className="relative h-40 sm:h-44 overflow-hidden bg-[var(--club-brand-dark)] cursor-pointer"
                        >
                          <img
                            src={bannerSrc}
                            alt={tr.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1A2D]/85 via-[#0B1A2D]/20 to-transparent" />
                          <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold tracking-wide shadow-xs ${statusMeta.badgeClass}`}
                            >
                              {isEnrolled ? 'Inscrito' : statusMeta.label}
                            </span>
                          </div>
                        </div>

                        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                              {showVenueSelector ? (
                                <span className="truncate">{venueLabel}</span>
                              ) : (
                                <span className="truncate">{getFormatLabelEs(tr.format)}</span>
                              )}
                              <span className="whitespace-nowrap shrink-0 tabular-nums">
                                {tr.categories.length}{' '}
                                {tr.categories.length === 1 ? 'categoría' : 'categorías'}
                              </span>
                            </div>

                            <h2
                              onClick={() =>
                                openDetail({ kind: 'tournament', id: tr.id, origin: 'torneos' })
                              }
                              className="text-[17px] sm:text-lg font-extrabold text-[#0B1A2D] dark:text-white tracking-tight leading-snug hover:text-[var(--club-emphasis-light)] dark:hover:text-[var(--club-emphasis-dark)] transition cursor-pointer"
                            >
                              {tr.title}
                            </h2>

                            <p className="text-xs text-[#64748B] dark:text-slate-300 line-clamp-2 leading-relaxed">
                              {tr.description}
                            </p>
                          </div>

                          <div className="space-y-3.5">
                            <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B] dark:text-slate-300">
                              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B1A2D] dark:text-slate-100 whitespace-nowrap tabular-nums">
                                <Calendar className="w-3.5 h-3.5 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />
                                <span>{formatTournamentDateRangeEs(tr.dates)}</span>
                              </span>
                              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                              <span className="font-semibold text-[#0B1A2D] dark:text-slate-200 whitespace-nowrap">
                                {getFormatLabelEs(tr.format)}
                              </span>
                              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                              <span className="tabular-nums font-bold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] whitespace-nowrap">
                                {totalEntries}/{maxEntries} {unitWord} ({priceLabel})
                              </span>
                            </div>

                            <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center gap-2">
                              {canRegister && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    openDetail({
                                      kind: 'tournament-register',
                                      id: tr.id,
                                      origin: 'torneos',
                                    })
                                  }
                                  className="min-h-[42px] px-4 rounded-full bg-white dark:bg-[#071220] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D] font-bold text-xs transition cursor-pointer whitespace-nowrap"
                                >
                                  Inscribirme
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  openDetail({ kind: 'tournament', id: tr.id, origin: 'torneos' })
                                }
                                className={`flex-1 min-h-[42px] px-4 rounded-full font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap ${primaryBtnClass}`}
                              >
                                <span>Ver detalle</span>
                                <ArrowRight className="w-4 h-4 shrink-0" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()}

        {/* EQUIPOS */}
        {!detailRoute && unknownRoutePath === null && activeTab === 'teams' && (
          <div className="space-y-5 animate-in fade-in duration-150">
            <header className="space-y-1">
              <h1 className="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white">
                {pt('teams.title')}
              </h1>
              <p className="text-[13px] text-[#64748B] dark:text-slate-400">
                {pt('teams.subtitle')}
              </p>
            </header>

            <div className="bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[20px] divide-y divide-[#E5E7EB] dark:divide-[#1A314D] overflow-hidden">
              {myTeams.map((team) => {
                const confirmed = confirmedTeamIds.includes(team.id);
                return (
                  <div
                    key={team.id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F5F7F8]/70 dark:hover:bg-[#132A45]/60 transition"
                  >
                    <button
                      type="button"
                      onClick={() => openDetail({ kind: 'team', id: team.id, origin: 'equipos' })}
                      className="flex-1 space-y-1 min-w-0 text-left cursor-pointer"
                    >
                      <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                        {team.role} ·{' '}
                        <span className={emphasisTextClass}>
                          {confirmed ? 'Asistencia confirmada' : team.status}
                        </span>
                      </div>
                      <h3 className="text-[16px] font-extrabold text-[#0B1A2D] dark:text-white">
                        {team.name}
                      </h3>
                      <p className="text-xs text-[#64748B] dark:text-slate-400">
                        {team.category} · {team.nextMatch}
                      </p>
                    </button>
                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmedTeamIds((prev) =>
                            prev.includes(team.id)
                              ? prev.filter((id) => id !== team.id)
                              : [...prev, team.id]
                          );
                          triggerDemoToast(
                            confirmed ? 'Confirmación retirada' : 'Asistencia confirmada',
                            confirmed
                              ? `Has retirado tu confirmación con ${team.name}.`
                              : `Confirmada tu participación con ${team.name}.`,
                            'success'
                          );
                        }}
                        className={`min-h-[38px] px-4 rounded-full text-xs font-bold shrink-0 ${secondaryOutlineBtnClass}`}
                      >
                        {confirmed ? 'Confirmado' : 'Confirmar'}
                      </button>
                      <button
                        type="button"
                        aria-label={`Ver detalle de ${team.name}`}
                        onClick={() => openDetail({ kind: 'team', id: team.id, origin: 'equipos' })}
                        className="p-1 text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer shrink-0"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Mi actividad legacy tab redirects seamlessly into Perfil -> Actividad */}
        {!detailRoute && unknownRoutePath === null && activeTab === 'stats' && null}

        {/* COMPAÑEROS DE JUEGO */}
        {!detailRoute && unknownRoutePath === null && activeTab === 'friends' && (
          <div className="space-y-5 animate-in fade-in duration-150">
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <h1 className="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white">
                  {pt('friends.title')}
                </h1>
                <p className="text-[13px] text-[#64748B] dark:text-slate-400">
                  {pt('friends.subtitle')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => openDetail({ kind: 'new-friend', id: 'nuevo', origin: 'amigos' })}
                className={`min-h-[42px] px-5 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 self-start sm:self-auto ${primaryBtnClass}`}
              >
                <UserPlus className="w-4 h-4" />
                <span>Añadir compañero</span>
              </button>
            </header>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="text"
                  value={friendSearch}
                  onChange={(e) => setFriendSearch(e.target.value)}
                  placeholder="Buscar por nombre..."
                  className="w-full min-h-[44px] pl-10 pr-4 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[13.5px] text-[#0B1A2D] dark:text-white placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[var(--club-primary)] dark:focus:ring-[var(--club-accent)]"
                />
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {(['all', 'Drive', 'Revés', 'Ambas'] as const).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => setFriendPos(pos)}
                    className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 border transition cursor-pointer ${
                      friendPos === pos
                        ? activeTabChipClass
                        : 'bg-white dark:bg-[#0E2239] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                    }`}
                  >
                    {pos === 'all' ? 'Todos' : pos}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[20px] divide-y divide-[#E5E7EB] dark:divide-[#1A314D] overflow-hidden">
              {filteredFriends.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#64748B] dark:text-slate-400">
                  No se encontraron compañeros con ese filtro.
                </div>
              ) : (
                filteredFriends.map((f) => {
                  const initials = f.name
                    .split(' ')
                    .slice(0, 2)
                    .map((n) => n[0])
                    .join('')
                    .toUpperCase();
                  return (
                    <div key={f.id} className="p-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-[var(--club-primary)] text-[var(--club-primary-ink)] dark:bg-[#132A45] dark:text-white dark:border dark:border-[#1A314D] font-bold text-xs flex items-center justify-center shrink-0">
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[14px] font-bold text-[#0B1A2D] dark:text-white truncate">
                            {f.name}
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                            Nivel {formatLevel(f.level)} · {f.position} · {f.matchesTogether} partidos juntos
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            triggerDemoToast(
                              'Invitación enviada',
                              `Has invitado a ${f.name} a jugar.`,
                              'success'
                            );
                            navigateTab('matches');
                          }}
                          className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold ${secondaryOutlineBtnClass}`}
                        >
                          Invitar
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            triggerDemoToast(
                              'Reto enviado',
                              `${f.name} ha recibido tu propuesta de partido.`,
                              'info'
                            )
                          }
                          aria-label={`Proponer partido a ${f.name}`}
                          className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 flex items-center justify-center cursor-pointer"
                        >
                          <Swords className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* PERFIL UNIFICADO (Resumen · Actividad · Cuenta) */}
        {!detailRoute && unknownRoutePath === null && activeTab === 'profile' && (
          <WhiteLabelProfilePage
            stats={selfProfileStats}
            tenant={currentTenant}
            initialTab={profileTab}
            overrides={accountOverrides}
            onTabChange={(nextTab) => navigateToProfileTab(nextTab, true)}
            onSaveAccount={(next) => {
              setAccountOverrides(next);
              if (selfProfileStats.customerId) {
                updateCustomer(selfProfileStats.customerId, {
                  name: next.name,
                  email: next.email,
                  phone: next.phone,
                  position: next.position,
                  hand: next.hand,
                  rgpdEmailConsent: next.rgpdEmailConsent,
                  rgpdWhatsappConsent: next.rgpdWhatsappConsent,
                });
              }
              triggerDemoToast(
                'Cuenta actualizada',
                'Tus datos y preferencias se han guardado correctamente.',
                'success'
              );
            }}
            onOpenPlayer={(slug, name, level) =>
              openDetail({
                kind: 'player-profile',
                id: slug,
                origin: 'perfil',
                profileTab,
                playerName: name,
                playerLevel: level,
              })
            }
            onOpenMatchTarget={(target: UnifiedMatchTarget) => {
              if (target.kind === 'booking') {
                openDetail({ kind: 'booking', id: target.id, origin: 'perfil' });
              } else if (target.kind === 'match') {
                openDetail({ kind: 'match', id: target.id, origin: 'perfil' });
              } else if (target.kind === 'tournament-match') {
                openDetail({
                  kind: 'tournament-match',
                  id: target.id,
                  matchId: target.matchId,
                  origin: 'perfil',
                });
              } else {
                openDetail({ kind: 'tournament', id: target.id, origin: 'perfil' });
              }
            }}
            onOpenNotifications={() => navigateTab('notifications')}
            onShare={() => {
              const text = `${selfProfileStats.name} · Nivel ${formatLevel(selfProfileStats.level)} · ${currentTenant.name}`;
              if (typeof navigator !== 'undefined' && navigator.clipboard) {
                navigator.clipboard.writeText(text).catch(() => {});
              }
              triggerDemoToast(
                'Enlace copiado',
                'Tu ficha deportiva se ha copiado al portapapeles.',
                'info'
              );
            }}
          />
        )}

        {/* PREFERENCIAS DE AVISOS */}
        {!detailRoute && unknownRoutePath === null && activeTab === 'notifications' && (
          <PlayerNotificationPreferences onBack={() => navigateTab('profile')} />
        )}
      </main>

      {/* Floating Pill Mobile Dock (hidden on detail & form pages so their clean bottom bar stands alone) */}
      {!detailRoute && (
      <nav
        aria-label="Navegación inferior"
        className="fixed bottom-[max(0.625rem,env(safe-area-inset-bottom))] inset-x-3 z-40 mx-auto max-w-md lg:hidden pointer-events-none"
      >
        <div className="pointer-events-auto relative overflow-hidden rounded-full bg-white/95 dark:bg-[#0E2239]/95 backdrop-blur-md border border-[#E5E7EB] dark:border-[#1A314D] p-1.5 shadow-[0_10px_28px_rgba(11,26,45,0.12)] dark:shadow-[0_14px_34px_rgba(3,9,20,0.68)]">
          {/* Sliding active lime pill */}
          <div
            aria-hidden="true"
            className="absolute inset-1.5 pointer-events-none grid grid-cols-[repeat(5,minmax(0,1fr))]"
          >
            <div
              style={{
                transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                transform: `translateX(${(isRtl ? -1 : 1) * activeDockIndex * 100}%)`,
              }}
              className="h-full w-full rounded-full bg-[var(--club-accent)] transition-[transform,opacity] duration-[240ms] motion-reduce:transition-none"
            />
          </div>

          <div className="relative z-10 grid grid-cols-[repeat(5,minmax(0,1fr))] items-center">
            {mobileDockTabs.map((tab, idx) => {
              const Icon = tab.icon;
              const isActive = activeDockIndex === idx;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => navigateTab(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-[44px] px-1 py-1 rounded-full flex flex-col items-center justify-center gap-0.5 text-[10.5px] leading-none tracking-[-0.01em] transition-colors duration-[220ms] motion-reduce:transition-none cursor-pointer min-w-0 overflow-hidden ${
                    isActive
                      ? 'text-[var(--club-accent-ink)] font-bold'
                      : 'text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white font-medium'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="whitespace-nowrap truncate max-w-full">{tab.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setMoreSheetOpen(true)}
              aria-expanded={moreSheetOpen}
              aria-label={pt('nav.moreTitle')}
              className={`min-h-[44px] px-1 py-1 rounded-full flex flex-col items-center justify-center gap-0.5 text-[10.5px] leading-none tracking-[-0.01em] transition-colors duration-[220ms] motion-reduce:transition-none cursor-pointer min-w-0 overflow-hidden ${
                activeDockIndex === 4
                  ? 'text-[var(--club-accent-ink)] font-bold'
                  : 'text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white font-medium'
              }`}
            >
              <MoreHorizontal className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">{pt('nav.more')}</span>
            </button>
          </div>
        </div>
      </nav>
      )}

      {/* "Más" Bottom Sheet (Mobile) */}
      {moreSheetOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            style={getClubThemeCssVars(currentTenant.branding)}
            role="dialog"
            aria-modal="true"
            aria-label={pt('nav.moreTitle')}
            className="lg:hidden fixed inset-0 z-[110] flex items-end justify-center bg-[#071220]/70 backdrop-blur-xs animate-in fade-in duration-150"
            onClick={() => setMoreSheetOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-h-[82dvh] rounded-t-[24px] bg-white dark:bg-[#0E2239] border-t border-[#E5E7EB] dark:border-[#1A314D] flex flex-col overflow-hidden text-[#0B1A2D] dark:text-slate-100"
            >
              <div className="w-10 h-1 rounded-full bg-[#E5E7EB] dark:bg-[#1A314D] mx-auto mt-2.5 shrink-0" />
              <div className="px-5 py-3.5 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between">
                <h2 className="text-[16px] font-extrabold text-[#0B1A2D] dark:text-white">
                  {pt('nav.moreTitle')}
                </h2>
                <button
                  type="button"
                  onClick={() => setMoreSheetOpen(false)}
                  aria-label={pt('nav.close')}
                  className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="overflow-y-auto px-4 py-2 pb-[max(1.25rem,env(safe-area-inset-bottom))] divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
                {[
                  { id: 'my-bookings' as const, label: pt('nav.myBookings'), icon: CalendarCheck },
                  { id: 'shop' as const, label: pt('nav.shop'), icon: ShoppingBag },
                  { id: 'tournaments' as const, label: pt('nav.tournaments'), icon: Trophy },
                  { id: 'teams' as const, label: pt('nav.teams'), icon: Shield },
                  { id: 'friends' as const, label: pt('nav.friends'), icon: UserRound },
                ].map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateTab(item.id)}
                      className="w-full min-h-[52px] px-2 flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconTintClass}`}>
                          <Icon className="w-[18px] h-[18px]" />
                        </span>
                        <span className={`text-[14.5px] font-bold ${active ? emphasisTextClass : 'text-[#0B1A2D] dark:text-white'}`}>
                          {item.label}
                        </span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#64748B]" />
                    </button>
                  );
                })}

                <div className="pt-2 space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMoreSheetOpen(false);
                      setLegalModalOpen(true);
                    }}
                    className="w-full min-h-[46px] px-2 flex items-center gap-3 text-[13.5px] font-semibold text-[#64748B] dark:text-slate-300 cursor-pointer"
                  >
                    <FileText className="w-4 h-4 shrink-0" />
                    <span>{pt('nav.legal')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreSheetOpen(false);
                      setCurrentView('public');
                    }}
                    className={`w-full min-h-[46px] px-2 flex items-center gap-3 text-[13.5px] font-bold cursor-pointer ${emphasisTextClass}`}
                  >
                    <ExternalLink className="w-4 h-4 shrink-0" />
                    <span>{pt('nav.publicWeb')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreSheetOpen(false);
                      logoutOrExitDemo();
                    }}
                    className="w-full min-h-[46px] px-2 flex items-center gap-3 text-[13.5px] font-bold text-rose-600 dark:text-rose-400 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span>{pt('nav.exit')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}



      {/* Modal: Normativa */}
      {legalModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            style={getClubThemeCssVars(currentTenant.branding)}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-[#071220]/75 p-4 backdrop-blur-xs"
            onClick={() => setLegalModalOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[24px] p-6 space-y-4 max-h-[85dvh] overflow-y-auto text-[#0B1A2D] dark:text-slate-100"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-extrabold">{pt('nav.legal')}</h2>
                <button
                  type="button"
                  onClick={() => setLegalModalOpen(false)}
                  aria-label={pt('nav.close')}
                  className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#071220] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3 text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
                <p><strong className="text-[#0B1A2D] dark:text-white">Club:</strong> {currentTenant.name} · {currentTenant.address}</p>
                <p><strong className="text-[#0B1A2D] dark:text-white">Cancelaciones:</strong> Sin coste hasta {currentTenant.settings.cancellationWindowHours} horas antes del inicio.</p>
                <p><strong className="text-[#0B1A2D] dark:text-white">Uso de pistas:</strong> Calzado específico de pádel obligatorio. No se permite vidrio en pista.</p>
              </div>
              <button
                type="button"
                onClick={() => setLegalModalOpen(false)}
                className={`w-full min-h-[44px] rounded-full text-xs font-bold ${primaryBtnClass}`}
              >
                {pt('nav.close')}
              </button>
            </div>
          </div>,
          document.body
        )}

    </div>
  );
};

export default WhiteLabelPlayerView;
