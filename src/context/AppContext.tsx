import React, { createContext, useContext, useState, useEffect, useLayoutEffect, useCallback, useRef } from 'react';
import carlosPlayerAvatar from '../assets/images/carlos_mendez_avatar_1797932677208.jpg';
import {
  Tenant,
  UserRole,
  Court,
  Booking,
  OpenMatch,
  Coach,
  AcademyGroup,
  Tournament,
  Product,
  CartItem,
  BlogPost,
  SmartCourtDevice,
  CafeProduct,
  AuditLogItem,
  NotificationItem,
  PageBlock,
  Plan,
  ClubRanking,
  PlayerGroup,
  PlayerGroupConvocatoria,
  Invoice,
  InvoiceItem,
  PlatformSaaSInvoice,
  VerifactuStatus,
  CustomerItem,
  VenueSettingsOverride,
  POSTransactionItem,
  PaymentChannel,
} from '../types/database';
import { cleanCourtDisplayName, cleanVenueShortName, resolveBookingStatus } from '../lib/bookingStatus';
import { getCountryFiscalProfile, resolveClubTaxRate } from '../lib/countryFiscal';
import { buildProductVenueStockMap, resolveTransactionChannel } from '../lib/demoMetrics';
import {
  AdminLanguageCode,
  ADMIN_DEFAULT_ACTIVE_LANGUAGES,
  getClubActiveLanguages,
  getClubDefaultLanguage,
  normalizeAdminLanguage,
} from '../lib/adminI18n';
import {
  INITIAL_TENANT,
  ADDITIONAL_DEMO_TENANTS,
  INITIAL_PLANS,
  INITIAL_COURTS,
  INITIAL_BOOKINGS,
  INITIAL_OPEN_MATCHES,
  buildInitialOpenMatches,
  INITIAL_COACHES,
  INITIAL_ACADEMY_GROUPS,
  INITIAL_TOURNAMENTS,
  buildInitialTournaments,
  INITIAL_PRODUCTS,
  INITIAL_BLOG_POSTS,
  INITIAL_SMART_DEVICES,
  INITIAL_CAFE_PRODUCTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_PAGE_BLOCKS,
  INITIAL_RANKINGS,
  INITIAL_PLAYER_GROUPS,
  INITIAL_GROUP_CONVOCATORIAS,
  INITIAL_INVOICES,
  INITIAL_SAAS_INVOICES,
  INITIAL_CUSTOMERS,
  INITIAL_POS_TRANSACTIONS,
} from '../data/initialData';
import { fallbackLng, SupportedLanguage, TRANSLATIONS } from '../lib/i18n';
import { i18n } from '../i18n';
import { LOCALES } from '../locales';
import { checkPermission, PermissionAction, PermissionCheckResult } from '../lib/permissions';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { formatEuro, getTodayIso } from '../lib/format';
import {
  buildVerifactuHash,
  buildVerifactuQrUrl,
  VERIFACTU_DEFAULT_RECEPTOR_NIF,
  VERIFACTU_EMITTER_NIF,
} from '../lib/verifactu';
import {
  ACADEMY_COACH_USER_PROFILE,
  ACADEMY_DIRECTOR_USER_PROFILE,
  ACADEMY_STUDENT_USER_PROFILE,
} from '../data/academyEliteData';

export type MainView = 'public' | 'admin' | 'player' | 'coach' | 'hq';

export type { CustomerItem };

export interface ClubVenue {
  id: string; // 'all' or venue id
  name: string;
  shortName: string;
  city: string;
  address: string;
  phone?: string;
  email?: string;
  courtsCount: number;
  indoorCourts: number;
  outdoorCourts: number;
  occupiedCourtsNow: number;
  revenueToday: number;
  revenueMonth: number;
  isMain?: boolean;
  archived?: boolean;
  settingsOverride?: VenueSettingsOverride;
}

export const INITIAL_VENUES: ClubVenue[] = [
  {
    id: 'all',
    name: 'Todas las Sedes',
    shortName: 'Todas las Sedes',
    city: 'Red Multi-Sede Galicia',
    address: '4 Instalaciones Deportivas Vinculadas',
    courtsCount: 24,
    indoorCourts: 18,
    outdoorCourts: 6,
    occupiedCourtsNow: 17,
    revenueToday: 2480.0,
    revenueMonth: 58240.0,
  },
  {
    id: 'venue-san-mateo',
    name: 'Sede Narón · Centro de Pádel San Mateo',
    shortName: 'Sede Narón',
    city: 'Narón, A Coruña',
    address: 'Pol. Ind. Río do Pozo, Avda. dos Padelistas 14',
    courtsCount: 8,
    indoorCourts: 7,
    outdoorCourts: 1,
    occupiedCourtsNow: 6,
    revenueToday: 1275.5,
    revenueMonth: 19290.0,
    isMain: true,
  },
  {
    id: 'venue-coruna',
    name: 'Sede A Coruña · Matogrande Sport Club',
    shortName: 'Sede A Coruña',
    city: 'A Coruña',
    address: 'Rúa Enrique Mariñas 32, Matogrande',
    courtsCount: 6,
    indoorCourts: 5,
    outdoorCourts: 1,
    occupiedCourtsNow: 5,
    revenueToday: 590.0,
    revenueMonth: 15400.0,
  },
  {
    id: 'venue-santiago',
    name: 'Sede Santiago · Compostela Padel Indoor',
    shortName: 'Sede Santiago',
    city: 'Santiago de Compostela',
    address: 'Vía Edison 12, Polígono del Tambre',
    courtsCount: 4,
    indoorCourts: 4,
    outdoorCourts: 0,
    occupiedCourtsNow: 3,
    revenueToday: 340.0,
    revenueMonth: 11150.0,
  },
  {
    id: 'venue-vigo',
    name: 'Sede Vigo · Arena Rías Baixas',
    shortName: 'Sede Vigo',
    city: 'Vigo, Pontevedra',
    address: 'Avda. de Madrid 88, Vigo',
    courtsCount: 6,
    indoorCourts: 2,
    outdoorCourts: 4,
    occupiedCourtsNow: 3,
    revenueToday: 274.5,
    revenueMonth: 12400.0,
  },
];

export type PublicPage =
  | 'home'
  | 'features'
  | 'pricing'
  | 'solutions'
  | 'pro'
  | 'solution_clubs'
  | 'solution_schools'
  | 'solution_coaches'
  | 'solution_councils'
  | 'solution_federations'
  | 'solution_teams'
  | 'solution_players'
  | 'solution_pro_players'
  | 'solution_event_organizers'
  | 'players_app'
  | 'modules'
  | 'demo'
  | 'register_step_1'
  | 'register_step_2'
  | 'register_step_3'
  | 'register_step_4'
  | 'login'
  | 'forgot_password'
  | 'reset_password'
  | 'not_found'
  | 'player_profile'
  | 'club'
  | 'courts'
  | 'booking'
  | 'matches'
  | 'academy'
  | 'tournaments'
  | 'shop'
  | 'product_detail'
  | 'teams'
  | 'blog'
  | 'article'
  | 'contact'
  | 'legal';

const PUBLIC_ROUTES: Record<string, PublicPage> = {
  '/': 'home',
  '/pro': 'pro',
  '/setmio-pro': 'pro',
  '/funcionalidades': 'features',
  '/modulos': 'features',
  '/domotica': 'modules',
  '/modulos-domotica': 'modules',
  '/registro': 'register_step_1',
  '/registro/paso-1': 'register_step_1',
  '/registro/paso-2': 'register_step_2',
  '/registro/paso-3': 'register_step_3',
  '/registro/paso-4': 'register_step_4',
  '/login': 'login',
  '/recuperar-contrasena': 'forgot_password',
  '/nueva-contrasena': 'reset_password',
  '/restablecer-contrasena': 'reset_password',
  '/soluciones': 'solutions',
  '/soluciones/clubes': 'solution_clubs',
  '/soluciones/escuelas': 'solution_schools',
  '/soluciones/profesores': 'solution_coaches',
  '/soluciones/administraciones': 'solution_councils',
  '/soluciones/ayuntamientos': 'solution_councils',
  '/soluciones/federaciones': 'solution_federations',
  '/soluciones/equipos': 'solution_teams',
  '/soluciones/jugadores': 'players_app',
  '/soluciones/jugadores-profesionales': 'solution_pro_players',
  '/soluciones/organizador-eventos': 'solution_event_organizers',
  '/jugadores-app': 'players_app',
  '/para-jugadores': 'players_app',
  '/demo': 'demo',
  '/precios': 'pricing',
  '/perfil-jugador': 'player_profile',
  '/club': 'club',
  '/pistas': 'courts',
  '/reservar': 'booking',
  '/partidos': 'matches',
  '/escuela': 'academy',
  '/torneos': 'tournaments',
  '/tienda': 'shop',
  '/producto': 'product_detail',
  '/equipos': 'teams',
  '/blog': 'blog',
  '/contacto': 'contact',
  '/legal': 'legal',
};

const routeForPage: Record<PublicPage, string> = {
  home: '/',
  pro: '/pro',
  features: '/funcionalidades',
  solutions: '/soluciones',
  solution_clubs: '/soluciones/clubes',
  solution_schools: '/soluciones/escuelas',
  solution_coaches: '/soluciones/profesores',
  solution_councils: '/soluciones/administraciones',
  solution_federations: '/soluciones/federaciones',
  solution_teams: '/soluciones/equipos',
  solution_players: '/para-jugadores',
  solution_pro_players: '/soluciones/jugadores-profesionales',
  solution_event_organizers: '/soluciones/organizador-eventos',
  players_app: '/para-jugadores',
  modules: '/domotica',
  demo: '/demo',
  pricing: '/precios',
  player_profile: '/perfil-jugador',
  club: '/club',
  courts: '/pistas',
  booking: '/reservar',
  matches: '/partidos',
  academy: '/escuela',
  tournaments: '/torneos',
  shop: '/tienda',
  product_detail: '/tienda',
  teams: '/equipos',
  blog: '/blog',
  article: '/blog',
  contact: '/contacto',
  legal: '/legal',
  register_step_1: '/registro/paso-1',
  register_step_2: '/registro/paso-2',
  register_step_3: '/registro/paso-3',
  register_step_4: '/registro/paso-4',
  login: '/login',
  forgot_password: '/recuperar-contrasena',
  reset_password: '/nueva-contrasena',
  not_found: '/404',
};

const routeForAdminTab: Record<AdminTab, string> = {
  dashboard: '/gestion',
  agenda: '/gestion/reservas',
  courts_management: '/gestion/pistas',
  all_bookings: '/gestion/reservas/todas',
  bookings: '/gestion/reservas/todas',
  matches: '/gestion/partidas',
  customers: '/gestion/clientes',
  new_customer: '/gestion/clientes/nuevo',
  teams: '/gestion/equipos',
  academy: '/gestion/escuela',
  staff: '/gestion/personal',
  tournaments: '/gestion/competiciones',
  shop: '/gestion/tienda',
  new_product: '/gestion/tienda/productos/nuevo',
  smart_courts: '/gestion/pistas-inteligentes',
  pos_cafe: '/gestion/tpv',
  new_cafe_product: '/gestion/tpv/productos/nuevo',
  web_editor: '/gestion/editor-web',
  domains: '/gestion/dominios',
  subscription: '/gestion/suscripcion',
  settings: '/gestion/ajustes',
  ai_agent: '/gestion/agente-ia',
  invoicing: '/gestion/facturacion',
  new_match: '/gestion/partidas/nueva',
  new_booking: '/gestion/reservas/nueva',
  booking_detail: '/gestion/reservas/detalle',
  edit_booking: '/gestion/reservas/editar',
  new_staff: '/gestion/personal/nuevo',
};

const routeForPlayerTab: Record<PlayerTab, string> = {
  dashboard: '/app',
  my_bookings: '/app/reservas',
  my_matches: '/app/partidos',
  my_academy: '/app/escuela',
  statistics: '/app/estadisticas',
  favorites: '/app/favoritos',
  ai_coach: '/app/entrenador',
};

export const LAST_ACTIVE_ROUTE_KEY = 'setmio_last_active_route_v2';
export const ADMIN_SESSION_KEY = 'setmio_admin_active_session_v2';
export const DEMO_CLUB_ROLE_KEY = 'setmio_demo_club_role_v1';

type SavedDemoClubRole = 'admin' | 'reception' | 'director' | 'coach' | 'player';

const getSavedDemoClubRole = (): SavedDemoClubRole | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(DEMO_CLUB_ROLE_KEY);
    if (
      raw === 'admin' ||
      raw === 'reception' ||
      raw === 'director' ||
      raw === 'coach' ||
      raw === 'player'
    ) {
      return raw;
    }
    return null;
  } catch {
    return null;
  }
};

const saveDemoClubRole = (role: SavedDemoClubRole | null) => {
  if (typeof window === 'undefined') return;
  try {
    if (role) {
      localStorage.setItem(DEMO_CLUB_ROLE_KEY, role);
    } else {
      localStorage.removeItem(DEMO_CLUB_ROLE_KEY);
    }
  } catch {
    // ignore storage errors
  }
};

export interface AdminActiveSession {
  adminTab: AdminTab;
  tenantId: string;
  clubSlug: string;
  pathname?: string;
  timestamp: number;
}

export const getSavedAdminSession = (): AdminActiveSession | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const saveAdminSession = (data: { adminTab: AdminTab; tenantId: string; clubSlug: string; pathname?: string }) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify({
      ...data,
      timestamp: Date.now(),
    }));
  } catch {
    // ignore
  }
};

export const clearAdminSession = () => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    // ignore
  }
};

export interface PersistedRouteState {
  view: MainView;
  page: PublicPage;
  admin: AdminTab;
  player: PlayerTab;
  isCorporate: boolean;
  clubSlug?: string | null;
  tenantId?: string;
  pathname?: string;
  timestamp?: number;
}

export const saveLastActiveRoute = (data: PersistedRouteState) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LAST_ACTIVE_ROUTE_KEY, JSON.stringify({
      ...data,
      timestamp: Date.now(),
    }));
    if (data.view === 'admin') {
      saveAdminSession({
        adminTab: data.admin,
        tenantId: data.tenantId || 'tenant-san-mateo-01',
        clubSlug: data.clubSlug || 'sanmateo',
        pathname: data.pathname,
      });
    }
  } catch (e) {
    // ignore
  }
};

export const getLastActiveRoute = (): PersistedRouteState | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(LAST_ACTIVE_ROUTE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
};

const DEFAULT_RECOVERY_EXPIRED_MSG =
  'El enlace de recuperación ha caducado o ya se ha utilizado. Solicita un nuevo correo para restablecer tu contraseña.';

export interface RecoveryUrlInfo {
  isResetPath: boolean;
  hasRecoveryType: boolean;
  hasAuthCode: boolean;
  tokenHash: string | null;
  hasCallbackTokens: boolean;
  hasError: boolean;
  errorMessage: string | null;
  shouldOpenResetPage: boolean;
}

export function inspectRecoveryUrl(): RecoveryUrlInfo {
  if (typeof window === 'undefined') {
    return {
      isResetPath: false,
      hasRecoveryType: false,
      hasAuthCode: false,
      tokenHash: null,
      hasCallbackTokens: false,
      hasError: false,
      errorMessage: null,
      shouldOpenResetPage: false,
    };
  }

  const normalizedPath = window.location.pathname.replace(/\/+$/, '') || '/';
  const isResetPath =
    normalizedPath === '/nueva-contrasena' || normalizedPath === '/restablecer-contrasena';

  const searchParams = new URLSearchParams(window.location.search);
  const rawHash = window.location.hash.startsWith('#')
    ? window.location.hash.slice(1)
    : window.location.hash;
  const hashParams = new URLSearchParams(rawHash);

  const type = hashParams.get('type') || searchParams.get('type');
  const hasRecoveryType = type === 'recovery';
  const hasAuthCode = Boolean(searchParams.get('code'));
  const tokenHash = searchParams.get('token_hash') || hashParams.get('token_hash');
  const hasAccessToken = Boolean(
    hashParams.get('access_token') || searchParams.get('access_token')
  );
  const hasCallbackTokens = hasAuthCode || hasAccessToken || Boolean(tokenHash);

  const errorParam = hashParams.get('error') || searchParams.get('error');
  const errorCode = (
    hashParams.get('error_code') ||
    searchParams.get('error_code') ||
    ''
  ).toLowerCase();
  const errorDesc = (
    hashParams.get('error_description') ||
    searchParams.get('error_description') ||
    ''
  ).toLowerCase();

  const isAuthError =
    Boolean(errorParam) &&
    (isResetPath ||
      errorCode === 'otp_expired' ||
      errorCode === 'otp_disabled' ||
      errorCode === 'flow_state_expired' ||
      errorCode === 'flow_state_not_found' ||
      errorParam === 'access_denied' ||
      errorDesc.includes('expired') ||
      errorDesc.includes('invalid'));

  let errorMessage: string | null = null;
  if (isAuthError) {
    errorMessage = DEFAULT_RECOVERY_EXPIRED_MSG;
  }

  return {
    isResetPath,
    hasRecoveryType,
    hasAuthCode,
    tokenHash,
    hasCallbackTokens,
    hasError: isAuthError,
    errorMessage,
    shouldOpenResetPage: isResetPath || hasRecoveryType || isAuthError,
  };
}

export function hasRecoveryParamsInLocation(): boolean {
  const info = inspectRecoveryUrl();
  return info.hasRecoveryType || info.hasError;
}

const cleanRecoveryUrlPath = () => {
  if (typeof window === 'undefined') return;
  const currentLang = new URLSearchParams(window.location.search).get('lang');
  const target = currentLang
    ? `/nueva-contrasena?lang=${encodeURIComponent(currentLang)}`
    : '/nueva-contrasena';
  if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== target) {
    window.history.replaceState({}, '', target);
  }
};

const readRoute = () => {
  if (typeof window === 'undefined') {
    return {
      view: 'public' as MainView,
      page: 'home' as PublicPage,
      admin: 'dashboard' as AdminTab,
      player: 'dashboard' as PlayerTab,
      clubSlug: null as string | null,
      isCorporate: true,
    };
  }

  const recoveryInfo = inspectRecoveryUrl();
  if (recoveryInfo.shouldOpenResetPage) {
    return {
      view: 'public' as MainView,
      page: 'reset_password' as PublicPage,
      admin: 'dashboard' as AdminTab,
      player: 'dashboard' as PlayerTab,
      clubSlug: null as string | null,
      isCorporate: true,
    };
  }

  const hostname = window.location.hostname.toLowerCase();
  const path = window.location.pathname.replace(/\/+$/, '') || '/';

  const savedAdmin = getSavedAdminSession();
  const savedRoute = getLastActiveRoute();

  // Comprobar si la ruta actual es una página pública explícita (contacto, precios, blog, etc.)
  const isExplicitPublicLanding = [
    '/pro',
    '/setmio-pro',
    '/registro',
    '/login',
    '/recuperar-contrasena',
    '/nueva-contrasena',
    '/restablecer-contrasena',
    '/contacto',
    '/precios',
    '/blog',
    '/soluciones',
    '/funcionalidades',
    '/modulos',
    '/para-jugadores',
  ].some((p) => path === p || path.startsWith(`${p}/`));

  // Arranque predeterminado: La aplicación debe cargar por defecto en la página de inicio de la web pública de Setmio
  if (path === '/' || path === '') {
    return {
      view: 'public' as MainView,
      page: 'home' as PublicPage,
      admin: 'dashboard' as AdminTab,
      player: 'dashboard' as PlayerTab,
      clubSlug: null,
      isCorporate: true,
    };
  }

  if (path === '/hq' || path.startsWith('/hq/') || path === '/superadmin' || path.startsWith('/superadmin/')) {
    return {
      view: 'hq' as MainView,
      page: 'home' as PublicPage,
      admin: 'dashboard' as AdminTab,
      player: 'dashboard' as PlayerTab,
      clubSlug: null,
      isCorporate: false,
    };
  }

  // 1. Detect Subdomain (e.g. sanmateo.setmio.com, sanmateo.setmiofinal2.vercel.app or sanmateo.localhost)
  let detectedSubdomain: string | null = null;
  if (hostname.endsWith('.setmio.com')) {
    const sub = hostname.replace('.setmio.com', '');
    if (sub && sub !== 'www' && sub !== 'app') detectedSubdomain = sub;
  } else if (hostname.endsWith('.setmiofinal2.vercel.app')) {
    const sub = hostname.replace('.setmiofinal2.vercel.app', '');
    if (sub && sub !== 'www' && sub !== 'app') detectedSubdomain = sub;
  } else if (hostname.endsWith('.setmio-final.vercel.app')) {
    const sub = hostname.replace('.setmio-final.vercel.app', '');
    if (sub && sub !== 'www' && sub !== 'app') detectedSubdomain = sub;
  } else if (hostname.endsWith('.localhost')) {
    const sub = hostname.replace('.localhost', '');
    if (sub && sub !== 'www') detectedSubdomain = sub;
  }

  // 2. Detect Custom Domain (e.g. padelsanmateo.com, padelsanmateo.es)
  let detectedCustomDomainClub: string | null = null;
  if (
    hostname === 'padelsanmateo.com' ||
    hostname === 'www.padelsanmateo.com' ||
    hostname === 'padelsanmateo.es' ||
    hostname === 'www.padelsanmateo.es'
  ) {
    detectedCustomDomainClub = 'sanmateo';
  } else if (hostname === 'padelcoruna.es') {
    detectedCustomDomainClub = 'padelcoruna';
  } else if (hostname === 'martinsanchezpadel.com') {
    detectedCustomDomainClub = 'martinsanchez';
  }

  // 3. Detect Path /p/:slug or /club/:slug
  let pathClubSlug: string | null = null;
  let remainingPath = path;
  if (path.startsWith('/p/')) {
    const parts = path.split('/');
    pathClubSlug = parts[2] || null;
    remainingPath = '/' + parts.slice(3).join('/');
    if (remainingPath === '/') remainingPath = '/';
  } else if (path.startsWith('/club/')) {
    const parts = path.split('/');
    pathClubSlug = parts[2] || null;
    remainingPath = '/' + parts.slice(3).join('/');
    if (remainingPath === '/') remainingPath = '/';
    // Single canonical route for Academia Élite: /p/academiaelite/*
    if (pathClubSlug && pathClubSlug.toLowerCase() === 'academiaelite') {
      const canonicalPath =
        remainingPath === '/' ? '/p/academiaelite' : `/p/academiaelite${remainingPath}`;
      const fullCanonical = `${canonicalPath}${window.location.search || ''}${window.location.hash || ''}`;
      if (`${window.location.pathname}${window.location.search || ''}${window.location.hash || ''}` !== fullCanonical) {
        window.history.replaceState(window.history.state, '', fullCanonical);
      }
    }
  }

  const activeClubSlug = pathClubSlug || detectedSubdomain || detectedCustomDomainClub;

  // Every public corporate route uses the Setmio layout; only club subdomains, custom domains or /club/:slug use the club layout.
  const isCorporate = !activeClubSlug;

  if (remainingPath === '/hq' || remainingPath === '/superadmin') {
    return {
      view: 'hq' as MainView,
      page: 'home' as PublicPage,
      admin: 'dashboard' as AdminTab,
      player: 'dashboard' as PlayerTab,
      clubSlug: activeClubSlug,
      isCorporate: false,
    };
  }
  if (
    remainingPath === '/director' ||
    remainingPath.startsWith('/director/')
  ) {
    return {
      view: 'coach' as MainView,
      page: 'home' as PublicPage,
      admin: 'dashboard' as AdminTab,
      player: 'dashboard' as PlayerTab,
      clubSlug: activeClubSlug,
      isCorporate: false,
      coachRole: 'director' as const,
    };
  }
  if (
    remainingPath === '/profesor' ||
    remainingPath.startsWith('/profesor/') ||
    remainingPath === '/coach' ||
    remainingPath.startsWith('/coach/')
  ) {
    return {
      view: 'coach' as MainView,
      page: 'home' as PublicPage,
      admin: 'dashboard' as AdminTab,
      player: 'dashboard' as PlayerTab,
      clubSlug: activeClubSlug,
      isCorporate: false,
      coachRole: 'coach' as const,
    };
  }
  if (remainingPath === '/gestion' || remainingPath.startsWith('/gestion/')) {
    if (
      remainingPath === '/gestion/reservas/nueva' ||
      remainingPath === '/gestion/nueva-reserva' ||
      remainingPath === '/admin/reservas/nueva'
    ) {
      return {
        view: 'admin' as MainView,
        page: 'home' as PublicPage,
        admin: 'new_booking' as AdminTab,
        player: 'dashboard' as PlayerTab,
        clubSlug: activeClubSlug,
        isCorporate: false,
      };
    }
    if (
      remainingPath === '/gestion/reservas/todas' ||
      remainingPath === '/gestion/todas-las-reservas' ||
      remainingPath === '/admin/reservas/todas'
    ) {
      return {
        view: 'admin' as MainView,
        page: 'home' as PublicPage,
        admin: 'all_bookings' as AdminTab,
        player: 'dashboard' as PlayerTab,
        clubSlug: activeClubSlug,
        isCorporate: false,
      };
    }
    if (remainingPath === '/gestion/personal/nuevo') {
      return {
        view: 'admin' as MainView,
        page: 'home' as PublicPage,
        admin: 'new_staff' as AdminTab,
        player: 'dashboard' as PlayerTab,
        clubSlug: activeClubSlug,
        isCorporate: false,
      };
    }
    if (remainingPath === '/gestion/clientes/nuevo' || remainingPath === '/gestion/socios/nuevo') {
      return {
        view: 'admin' as MainView,
        page: 'home' as PublicPage,
        admin: 'new_customer' as AdminTab,
        player: 'dashboard' as PlayerTab,
        clubSlug: activeClubSlug,
        isCorporate: false,
      };
    }
    if (remainingPath === '/gestion/tienda/productos/nuevo') {
      return {
        view: 'admin' as MainView,
        page: 'home' as PublicPage,
        admin: 'new_product' as AdminTab,
        player: 'dashboard' as PlayerTab,
        clubSlug: activeClubSlug,
        isCorporate: false,
      };
    }
    if (remainingPath === '/gestion/tpv/productos/nuevo') {
      return {
        view: 'admin' as MainView,
        page: 'home' as PublicPage,
        admin: 'new_cafe_product' as AdminTab,
        player: 'dashboard' as PlayerTab,
        clubSlug: activeClubSlug,
        isCorporate: false,
      };
    }
    const editBookingMatch = remainingPath.match(/^\/gestion\/reservas\/([^/]+)\/editar$/);
    if (editBookingMatch && !['nueva', 'todas', 'detalle', 'editar'].includes(editBookingMatch[1])) {
      return {
        view: 'admin' as MainView,
        page: 'home' as PublicPage,
        admin: 'edit_booking' as AdminTab,
        player: 'dashboard' as PlayerTab,
        clubSlug: activeClubSlug,
        isCorporate: false,
        bookingId: editBookingMatch[1],
      };
    }
    const detailBookingMatch = remainingPath.match(/^\/gestion\/reservas\/([^/]+)$/);
    if (detailBookingMatch && !['nueva', 'todas', 'detalle', 'editar'].includes(detailBookingMatch[1])) {
      return {
        view: 'admin' as MainView,
        page: 'home' as PublicPage,
        admin: 'booking_detail' as AdminTab,
        player: 'dashboard' as PlayerTab,
        clubSlug: activeClubSlug,
        isCorporate: false,
        bookingId: detailBookingMatch[1],
      };
    }
    const sortedRoutes = Object.entries(routeForAdminTab).sort(([, a], [, b]) => b.length - a.length);
    let admin = (sortedRoutes.find(([, route]) => remainingPath === route || remainingPath.startsWith(`${route}/`))?.[0] || 'dashboard') as AdminTab;
    if (remainingPath === '/gestion/socios' || remainingPath.startsWith('/gestion/socios/')) {
      admin = 'customers';
    }
    if (remainingPath === '/gestion/torneos' || remainingPath.startsWith('/gestion/torneos/')) {
      admin = 'tournaments';
    }
    if (
      remainingPath === '/gestion/tpv' ||
      (remainingPath.startsWith('/gestion/tpv') && remainingPath !== '/gestion/tpv/productos/nuevo') ||
      remainingPath === '/gestion/pos' ||
      remainingPath.startsWith('/gestion/pos') ||
      remainingPath === '/gestion/caja'
    ) {
      admin = 'pos_cafe';
    }
    return {
      view: 'admin' as MainView,
      page: 'home' as PublicPage,
      admin,
      player: 'dashboard' as PlayerTab,
      clubSlug: activeClubSlug,
      isCorporate: false,
    };
  }
  if (remainingPath === '/admin' || remainingPath.startsWith('/admin/')) {
    let admin: AdminTab = 'dashboard';
    if (remainingPath === '/admin/reservas/nueva' || remainingPath === '/gestion/reservas/nueva' || remainingPath === '/gestion/nueva-reserva') {
      admin = 'new_booking';
    } else if (remainingPath === '/admin/pistas' || remainingPath.startsWith('/admin/pistas/')) {
      admin = 'courts_management';
    } else if (remainingPath === '/admin/domotica' || remainingPath.startsWith('/admin/domotica/')) {
      admin = 'smart_courts';
    } else if (remainingPath === '/admin/reservas/todas' || remainingPath.startsWith('/admin/reservas/todas') || remainingPath === '/gestion/todas-las-reservas') {
      admin = 'all_bookings';
    } else if (remainingPath === '/admin/reservas' || remainingPath.startsWith('/admin/reservas/')) {
      admin = 'agenda';
    } else if (remainingPath === '/admin/facturacion' || remainingPath.startsWith('/admin/facturacion/') || remainingPath === '/admin/invoicing') {
      admin = 'invoicing';
    } else if (remainingPath === '/admin/escuela' || remainingPath.startsWith('/admin/escuela/') || remainingPath === '/admin/academia') {
      admin = 'academy';
    } else if (remainingPath === '/admin/personal' || remainingPath.startsWith('/admin/personal/') || remainingPath === '/admin/profesores' || remainingPath.startsWith('/admin/profesores/') || remainingPath === '/gestion/personal') {
      admin = 'staff';
    } else if (remainingPath === '/admin/equipos' || remainingPath.startsWith('/admin/equipos/')) {
      admin = 'teams';
    } else if (
      remainingPath === '/admin/torneos' ||
      remainingPath.startsWith('/admin/torneos/') ||
      remainingPath === '/admin/competiciones' ||
      remainingPath.startsWith('/admin/competiciones/')
    ) {
      admin = 'tournaments';
    } else if (remainingPath === '/admin/clientes/nuevo' || remainingPath === '/admin/socios/nuevo') {
      admin = 'new_customer';
    } else if (remainingPath === '/admin/clientes' || remainingPath.startsWith('/admin/clientes/') || remainingPath === '/admin/socios' || remainingPath.startsWith('/admin/socios/')) {
      admin = 'customers';
    } else if (remainingPath === '/admin/partidas/nueva' || remainingPath === '/gestion/partidas/nueva' || remainingPath === '/gestion/nueva-partida') {
      admin = 'new_match';
    } else if (remainingPath === '/admin/partidas' || remainingPath.startsWith('/admin/partidas/')) {
      admin = 'matches';
    } else if (remainingPath === '/admin/tienda/productos/nuevo') {
      admin = 'new_product';
    } else if (remainingPath === '/admin/tienda' || remainingPath.startsWith('/admin/tienda/')) {
      admin = 'shop';
    } else if (remainingPath === '/admin/tpv/productos/nuevo') {
      admin = 'new_cafe_product';
    } else if (remainingPath === '/admin/tpv' || remainingPath.startsWith('/admin/tpv/')) {
      admin = 'pos_cafe';
    } else if (remainingPath === '/admin/ajustes' || remainingPath.startsWith('/admin/ajustes/')) {
      admin = 'settings';
    } else if (remainingPath === '/admin/agente-ia' || remainingPath.startsWith('/admin/agente-ia/') || remainingPath === '/gestion/agente-ia') {
      admin = 'ai_agent';
    }
    return {
      view: 'admin' as MainView,
      page: 'home' as PublicPage,
      admin,
      player: 'dashboard' as PlayerTab,
      clubSlug: activeClubSlug,
      isCorporate: false,
    };
  }
  if (
    remainingPath === '/jugadores' ||
    remainingPath.startsWith('/jugadores/') ||
    remainingPath === '/gestion/jugadores' ||
    remainingPath.startsWith('/gestion/jugadores/') ||
    remainingPath === '/socios' ||
    remainingPath.startsWith('/socios/') ||
    remainingPath === '/crm' ||
    remainingPath.startsWith('/crm/') ||
    remainingPath === '/gestion/clientes'
  ) {
    return {
      view: 'admin' as MainView,
      page: 'home' as PublicPage,
      admin: 'customers' as AdminTab,
      player: 'dashboard' as PlayerTab,
      clubSlug: activeClubSlug,
      isCorporate: false,
    };
  }
  if (
    remainingPath === '/personal' ||
    remainingPath.startsWith('/personal/') ||
    remainingPath === '/gestion/personal' ||
    remainingPath.startsWith('/gestion/personal/') ||
    remainingPath === '/profesores' ||
    remainingPath.startsWith('/profesores/') ||
    remainingPath === '/gestion/profesores'
  ) {
    return {
      view: 'admin' as MainView,
      page: 'home' as PublicPage,
      admin: 'staff' as AdminTab,
      player: 'dashboard' as PlayerTab,
      clubSlug: activeClubSlug,
      isCorporate: false,
    };
  }
  if (
    remainingPath === '/facturacion' ||
    remainingPath.startsWith('/facturacion/') ||
    remainingPath === '/gestion/facturacion' ||
    remainingPath.startsWith('/gestion/facturacion/')
  ) {
    return {
      view: 'admin' as MainView,
      page: 'home' as PublicPage,
      admin: 'invoicing' as AdminTab,
      player: 'dashboard' as PlayerTab,
      clubSlug: activeClubSlug,
      isCorporate: false,
    };
  }
  if (remainingPath === '/jugador' || remainingPath.startsWith('/jugador/')) {
    const effectiveClubSlug =
      activeClubSlug ||
      (savedRoute?.view === 'player' && savedRoute.clubSlug ? savedRoute.clubSlug : null);
    return {
      view: 'player' as MainView,
      page: 'home' as PublicPage,
      admin: 'dashboard' as AdminTab,
      player: 'dashboard' as PlayerTab,
      clubSlug: effectiveClubSlug,
      isCorporate: false,
      isWhiteLabelPlayer: true,
    };
  }
  if (remainingPath === '/app' || remainingPath.startsWith('/app/')) {
    const player = (Object.entries(routeForPlayerTab).find(([, route]) => route === remainingPath)?.[0] || 'dashboard') as PlayerTab;
    const isClubScopedApp = Boolean(activeClubSlug);
    return {
      view: 'player' as MainView,
      page: 'home' as PublicPage,
      admin: 'dashboard' as AdminTab,
      player,
      clubSlug: isClubScopedApp ? activeClubSlug : null,
      isCorporate: false,
      isWhiteLabelPlayer: isClubScopedApp,
    };
  }

  if (remainingPath === '/' || remainingPath === '') {
    return {
      view: 'public' as MainView,
      page: 'home' as PublicPage,
      admin: 'dashboard' as AdminTab,
      player: 'dashboard' as PlayerTab,
      clubSlug: activeClubSlug,
      isCorporate: !activeClubSlug,
    };
  }

  const page =
    remainingPath.startsWith('/blog/')
      ? 'blog'
      : remainingPath.startsWith('/modulos/') || remainingPath.startsWith('/funcionalidades/')
      ? 'features'
      : PUBLIC_ROUTES[remainingPath] || 'home';
  return {
    view: 'public' as MainView,
    page,
    admin: 'dashboard' as AdminTab,
    player: 'dashboard' as PlayerTab,
    clubSlug: activeClubSlug,
    isCorporate,
  };
};

export type AdminTab =
  | 'dashboard'
  | 'agenda'
  | 'courts_management'
  | 'all_bookings'
  | 'bookings'
  | 'matches'
  | 'customers'
  | 'new_customer'
  | 'teams'
  | 'academy'
  | 'staff'
  | 'tournaments'
  | 'shop'
  | 'new_product'
  | 'smart_courts'
  | 'pos_cafe'
  | 'new_cafe_product'
  | 'invoicing'
  | 'web_editor'
  | 'domains'
  | 'subscription'
  | 'settings'
  | 'ai_agent'
  | 'new_match'
  | 'new_booking'
  | 'booking_detail'
  | 'edit_booking'
  | 'new_staff';

export type AllBookingsDatePreset = 'all' | 'today' | 'tomorrow' | 'week' | 'custom';

export interface AllBookingsFilterState {
  searchTerm: string;
  courtFilter: string;
  statusFilter: string;
  paymentFilter: string;
  datePreset: AllBookingsDatePreset;
  customDate: string;
}

export interface BookingDraft {
  date?: string;
  time?: string;
  courtId?: string;
  venueId?: string;
  customerId?: string;
  customerName?: string;
  duration?: 60 | 90;
  playersCount?: number;
}

export type PlayerTab =
  | 'dashboard'
  | 'my_bookings'
  | 'my_matches'
  | 'my_academy'
  | 'statistics'
  | 'favorites'
  | 'ai_coach';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl: string;
  playLevel: number;
  assignedVenueIds?: string[]; // ['all'] or specific venue IDs
}

export interface PosPendingCharge {
  id: string;
  concept: string;
  amount: number;
  reservationId?: string;
  participantIndex?: number;
  playerName?: string;
  courtName?: string;
  type: 'reservation_full' | 'reservation_split' | 'wallet_topup';
}

export interface DemoNotificationToast {
  id: string;
  title: string;
  description: string;
  type: 'info' | 'success' | 'warning';
  isEntryNotice?: boolean;
}

export interface AIMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

interface AppContextType {
  // Theme & i18n (Tema global único compartido en toda Setmio)
  theme: ThemeMode;
  effectiveTheme: 'light' | 'dark';
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  corporateTheme: ThemeMode;
  setCorporateTheme: (theme: ThemeMode) => void;
  toggleCorporateTheme: () => void;
  clubTheme: ThemeMode;
  setClubTheme: (theme: ThemeMode) => void;
  toggleClubTheme: () => void;
  adminTheme: ThemeMode;
  setAdminTheme: (theme: ThemeMode) => void;
  toggleAdminTheme: () => void;
  language: SupportedLanguage;
  currentLanguage: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  adminLanguage: AdminLanguageCode;
  setAdminLanguage: (lang: AdminLanguageCode) => void;
  t: (key: string, fallback?: string) => string;
  i18n: typeof i18n;

  // Search & Onboarding modals
  searchModalOpen: boolean;
  setSearchModalOpen: (open: boolean) => void;
  onboardingOpen: boolean;
  setOnboardingOpen: (open: boolean) => void;

  // Navigation & Views
  isCorporateLanding: boolean;
  setIsCorporateLanding: (isCorporate: boolean) => void;
  navigateToClub: (slug: string) => void;
  navigateToEntityWeb: (slug: string) => void;
  viewEntityWeb: (targetSlugOrType?: string) => void;
  navigateToCorporate: () => void;
  currentView: MainView;
  setCurrentView: (view: MainView) => void;
  publicPage: PublicPage;
  setPublicPage: (page: PublicPage) => void;
  selectedArticleId: string | null;
  setSelectedArticleId: (id: string | null) => void;
  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;
  selectedTeamId: string | null;
  setSelectedTeamId: (id: string | null) => void;
  selectedCourtsForBooking: string[];
  setSelectedCourtsForBooking: (courts: string[]) => void;
  adminTab: AdminTab;
  setAdminTab: (tab: AdminTab) => void;
  playerTab: PlayerTab;
  setPlayerTab: (tab: PlayerTab) => void;

  // Multi-tenant & Plans
  tenants: Tenant[];
  currentTenant: Tenant;
  updateCurrentTenant: (updated: Partial<Tenant>) => void;
  switchTenant: (tenantId: string, options?: { silent?: boolean }) => void;
  plans: Plan[];
  updatePlan: (planId: string, updated: Partial<Plan>) => void;

  // Multi-Sede & Venues
  isMultiVenue: boolean;
  toggleMultiVenueMode: () => void;
  setIsMultiVenueMode: (isMulti: boolean) => void;
  venues: ClubVenue[];
  allVenues: ClubVenue[];
  addVenue: (venue: Omit<ClubVenue, 'id' | 'occupiedCourtsNow' | 'revenueToday' | 'revenueMonth'>) => ClubVenue;
  updateVenue: (venueId: string, updates: Partial<ClubVenue>) => void;
  archiveVenue: (venueId: string) => void;
  restoreVenue: (venueId: string) => void;
  updateVenueSettingsOverride: (venueId: string, override: VenueSettingsOverride) => void;
  resetVenueSettingsOverride: (venueId: string) => void;
  getEffectiveVenueSettings: (venueId?: string) => {
    isInherited: boolean;
    bookingAdvanceDays: number;
    cancellationWindowHours: number;
    splitPaymentAllowed: boolean;
    playerMatchCreationAllowed: boolean;
    globalPaymentOption: 'both' | 'online_only' | 'counter_only';
    openingHours: { days: string; hours: string }[];
    contactPhone: string;
    contactEmail: string;
  };
  getAccessibleVenues: () => ClubVenue[];
  setUserAssignedVenues: (venueIds: string[]) => void;
  selectedVenueId: string;
  selectedVenue: ClubVenue;
  setSelectedVenueId: (venueId: string) => void;
  operationalVenueId: string;
  setOperationalVenueId: (venueId: string) => void;
  isConsolidatedView: boolean;

  // Auth & Roles & Permissions
  currentUser: UserSession;
  authSessionChecked: boolean;
  hasSupabaseSession: boolean;
  authenticatedAdminEmail: string | null;
  isPasswordRecovery: boolean;
  passwordRecoveryError: string | null;
  clearPasswordRecoveryError: () => void;
  loginUser: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  requestPasswordReset: (email: string) => Promise<{ success: boolean; error?: string }>;
  updatePasswordAndEnter: (newPassword: string) => Promise<{ success: boolean; error?: string }>;
  switchUserRole: (role: UserRole) => void;
  logoutOrExitDemo: () => void;
  isSuperadmin: boolean;
  can: (action: PermissionAction, targetVenueId?: string) => PermissionCheckResult;

  // Domain Business Data
  isClubOpen: boolean;
  toggleClubOpenState: () => void;
  isWhiteLabelPlayerPreview: boolean;
  setIsWhiteLabelPlayerPreview: (val: boolean) => void;
  enterWhiteLabelPlayerPreview: () => void;
  exitWhiteLabelPlayerPreview: () => void;

  // Main Demo Accounts & Nested Roles
  activeDemoAccount: 'club' | 'academy' | 'coach' | 'pro_athlete' | 'organizer' | 'setmio_player';
  switchDemoAccount: (
    demoId: 'club' | 'academy' | 'coach' | 'pro_athlete' | 'organizer' | 'setmio_player',
    subRole?: string
  ) => void;

  courts: Court[];
  addCourt: (courtData: Omit<Court, 'id' | 'tenantId'>) => Court;
  updateCourt: (courtId: string, updates: Partial<Court>) => void;
  deleteCourt: (courtId: string) => void;
  toggleCourtLight: (courtId: string) => void;
  openCourtDoor: (courtId: string) => void;
  toggleDeviceOnline: (courtId: string) => void;
  updateCourtRate: (courtId: string, rate: number) => void;

  bookings: Booking[];
  createBooking: (newBooking: Omit<Booking, 'id' | 'tenantId'>) => Booking;
  updateBooking: (bookingId: string, updates: Partial<Booking>) => void;
  cancelBooking: (bookingId: string) => void;
  deleteBooking: (bookingId: string) => void;
  markBookingPaid: (
    bookingId: string,
    participantName?: string,
    options?: { paymentMethod?: string; channel?: PaymentChannel; recordLedger?: boolean }
  ) => void;
  posPendingCharge: PosPendingCharge | null;
  setPosPendingCharge: (charge: PosPendingCharge | null) => void;

  openMatches: OpenMatch[];
  createOpenMatch: (match: Omit<OpenMatch, 'id' | 'tenantId'>) => void;
  updateOpenMatch: (matchId: string, updates: Partial<OpenMatch>) => void;
  deleteOpenMatch: (matchId: string) => void;
  joinOpenMatch: (matchId: string, player: { name: string; level: number; position: 'drive' | 'reves' | 'both' }) => void;
  leaveOpenMatch: (matchId: string, playerName: string) => void;

  coaches: Coach[];
  academyGroups: AcademyGroup[];

  tournaments: Tournament[];
  createTournament: (tournament: Omit<Tournament, 'id' | 'tenantId'>) => Tournament;
  updateTournament: (tournamentId: string, updates: Partial<Tournament>) => void;
  registerTournamentTeam: (tournamentId: string, categoryName: string, teamName: string) => void;

  rankings: ClubRanking[];
  createRanking: (ranking: Omit<ClubRanking, 'id' | 'tenantId'>) => void;
  updateRanking: (id: string, updates: Partial<ClubRanking>) => void;
  linkTournamentToRanking: (rankingId: string, tournamentId: string) => void;

  playerGroups: PlayerGroup[];
  createPlayerGroup: (group: Omit<PlayerGroup, 'id' | 'tenantId' | 'createdAt'>) => void;
  updatePlayerGroup: (groupId: string, data: Partial<PlayerGroup>) => void;
  deletePlayerGroup: (groupId: string) => void;
  groupConvocatorias: PlayerGroupConvocatoria[];
  sendGroupConvocatoria: (convocatoria: Omit<PlayerGroupConvocatoria, 'id' | 'tenantId' | 'sentAt'>) => void;

  products: Product[];
  addProduct: (product: Omit<Product, 'id' | 'tenantId'>) => Product;
  updateProduct: (productId: string, updates: Partial<Product>) => void;
  decrementProductStock: (productId: string, qty: number, venueId?: string) => void;
  deleteProduct: (productId: string) => void;
  editingShopProductId: string | null;
  setEditingShopProductId: (id: string | null) => void;
  editingCafeProductId: string | null;
  setEditingCafeProductId: (id: string | null) => void;
  cart: CartItem[];
  addToCart: (product: Product, qty?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  couponCode: string;
  discountPercent: number;
  applyCoupon: (code: string) => boolean;

  favorites: string[];
  toggleFavorite: (itemId: string) => void;
  isFavorite: (itemId: string) => boolean;

  blogPosts: BlogPost[];
  pageBlocks: PageBlock[];
  updatePageBlocks: (blocks: PageBlock[]) => void;

  smartDevices: SmartCourtDevice[];
  toggleSmartRelay: (deviceId: string) => void;
  generateAccessPin: (deviceId: string) => string;

  cafeProducts: CafeProduct[];
  addCafeProduct: (product: Omit<CafeProduct, 'id'>) => void;
  updateCafeProduct: (id: string, updates: Partial<CafeProduct>) => void;
  deleteCafeProduct: (id: string) => void;
  recordCafeSale: (product: CafeProduct, qty: number, options?: { silent?: boolean }) => void;

  posTransactions: POSTransactionItem[];
  recordPosTransaction: (tx: Omit<POSTransactionItem, 'id'> & { id?: string }) => POSTransactionItem;

  auditLogs: AuditLogItem[];
  addAuditLog: (entry: { actor?: string; role?: string; action: string; target: string; details: string; timestamp?: string; venueId?: string; venueName?: string }) => void;
  notifications: NotificationItem[];
  unreadNotificationsCount: number;
  markNotificationsAsRead: () => void;
  markSingleNotificationAsRead: (id: string) => void;
  sendNotification: (notif: { title: string; message: string; type?: NotificationItem['type']; actionUrl?: string; originSection?: NotificationItem['originSection']; originLabel?: string; metadata?: Record<string, string> }) => void;

  // CRM Player Profile & Customers Database
  customers: CustomerItem[];
  addCustomer: (customer: Omit<CustomerItem, 'id' | 'memberNum' | 'matches' | 'balance' | 'level'> & { memberNum?: string; balance?: number; isMember?: boolean; level?: number }) => CustomerItem;
  updateCustomer: (id: string, updates: Partial<CustomerItem>) => void;
  deleteCustomer: (id: string) => void;
  topUpCustomerWallet: (customerId: string, amount: number, paymentMethodLabel?: string, venueId?: string) => number;
  selectedCustomerId: string | null;
  setSelectedCustomerId: (id: string | null) => void;
  playerOriginTab: AdminTab | null;
  setPlayerOriginTab: (tab: AdminTab | null) => void;
  navigateToPlayerProfile: (playerNameOrId: string, originTab?: AdminTab) => void;

  // Origin Scroll Snapshot helpers for detail/sub-form back navigation
  saveScrollSnapshot: (key: string, scrollY?: number) => void;
  consumeScrollSnapshot: (key: string) => number | null;

  // AI Assistant Chat
  aiMessages: AIMessage[];
  sendAIMessage: (text: string) => void;
  isAiThinking: boolean;

  // Facturación, Pagos y Veri*factu
  invoices: Invoice[];
  syncInvoiceVerifactu: (invoiceId: string) => void;
  syncAllVerifactu: () => void;
  createInvoice: (invoice: Partial<Invoice>) => Invoice;
  markInvoicePaid: (invoiceId: string) => void;
  createRectificativeInvoice: (originalInvoiceId: string, reason: string) => Invoice;
  saasInvoices: PlatformSaaSInvoice[];
  syncSaasInvoiceVerifactu: (invoiceId: string) => void;

  // Demo Toast helper
  demoToast: DemoNotificationToast | null;
  triggerDemoToast: (
    title: string,
    description: string,
    type?: 'info' | 'success' | 'warning',
    options?: { isEntryNotice?: boolean }
  ) => void;
  clearDemoToast: () => void;

  // Level 2 New Booking Draft State & Agenda persistence
  newBookingDraft: BookingDraft | null;
  setNewBookingDraft: (draft: BookingDraft | null) => void;
  agendaDate: string;
  setAgendaDate: (date: string) => void;
  agendaScrollY: number;
  setAgendaScrollY: (scrollY: number) => void;
  shouldRestoreAgendaScroll: boolean;
  setShouldRestoreAgendaScroll: (val: boolean) => void;
  allBookingsFilters: AllBookingsFilterState;
  setAllBookingsFilters: React.Dispatch<React.SetStateAction<AllBookingsFilterState>>;

  // Booking detail / edit / admin panel navigation & unified form sheets
  selectedBookingId: string | null;
  setSelectedBookingId: (id: string | null) => void;
  bookingReturnTab: AdminTab;
  setBookingReturnTab: (tab: AdminTab) => void;
  openBookingDetail: (bookingId: string, returnTab?: AdminTab) => void;
  openEditBooking: (bookingId: string, returnTab?: AdminTab) => void;
  bookingFormSheet: {
    open: boolean;
    mode: 'create' | 'edit';
    bookingId?: string | null;
    draft?: BookingDraft | null;
    syncAgendaDate?: boolean;
  } | null;
  openNewBookingSheet: (draft?: BookingDraft | null, opts?: { syncAgendaDate?: boolean }) => void;
  openEditBookingSheet: (bookingId: string) => void;
  closeBookingFormSheet: () => void;
  matchFormSheet: {
    open: boolean;
    mode: 'create' | 'edit';
    matchId?: string | null;
    defaultDate?: string;
    defaultCourtId?: string;
    defaultVenueId?: string;
  } | null;
  openNewMatchSheet: (opts?: { defaultDate?: string; defaultCourtId?: string; defaultVenueId?: string }) => void;
  openEditMatchSheet: (matchId: string) => void;
  closeMatchFormSheet: () => void;
  pendingMatchDetailId: string | null;
  matchDetailReturnTab: AdminTab;
  openMatchDetail: (matchId: string, returnTab?: AdminTab) => void;
  clearPendingMatchDetail: () => void;
  clearMatchDetailReturnTab: () => void;
  pendingTournamentDetailId: string | null;
  tournamentDetailReturnTab: AdminTab | null;
  tournamentDetailReturnTeamId: string | null;
  pendingTeamDetail: { teamId: string; tab?: string } | null;
  openTournamentDetail: (
    tournamentId: string,
    opts?: { returnTab?: AdminTab; returnTeamId?: string }
  ) => void;
  clearPendingTournamentDetail: () => void;
  clearTournamentDetailReturn: () => void;
  returnToTeamFromTournament: () => boolean;
  clearPendingTeamDetail: () => void;
  isAdminPanelOpen: boolean;
  setIsAdminPanelOpen: (open: boolean) => void;
  isAdminAiChatOpen: boolean;
  openAdminAiChat: () => void;
  closeAdminAiChat: () => void;
  aiAgentSubTabTarget: 'resumen' | 'conversaciones' | 'ajustes' | 'calidad' | 'privacidad' | null;
  clearAiAgentSubTabTarget: () => void;
  aiSettingsFromChat: boolean;
  openAdminAiSettingsFromChat: () => void;
  returnFromAdminAiSettingsToChat: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

function readDemoState<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
}

function saveDemoState<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Keep the in-memory demo usable if browser storage is unavailable.
  }
}

// Initial demo profiles for role switching
const ROLE_PROFILES: Record<UserRole, UserSession> = {
  SUPERADMIN: {
    id: 'user-superadmin-01',
    name: 'Superadministrador Setmio HQ',
    email: 'contactomafsports@gmail.com',
    role: 'SUPERADMIN',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    playLevel: 4.5,
  },
  TENANT_OWNER: {
    id: 'staff-1',
    name: 'Mateo Varela (Propietario)',
    email: 'mateo.varela@padelsanmateo.es',
    role: 'TENANT_OWNER',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    playLevel: 5.5,
  },
  TENANT_ADMIN: {
    id: 'staff-1',
    name: 'Mateo Varela (Administrador)',
    email: 'mateo.varela@padelsanmateo.es',
    role: 'TENANT_ADMIN',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    playLevel: 5.5,
  },
  RECEPTION: {
    id: 'staff-4',
    name: 'Marcos Soto (Recepción y Caja TPV)',
    email: 'recepcion@padelsanmateo.es',
    role: 'RECEPTION',
    assignedVenueIds: ['venue-san-mateo'],
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    playLevel: 3.0,
  },
  COACH: {
    id: 'staff-2',
    name: 'Laura Senra (Entrenadora)',
    email: 'laura.senra@padelsanmateo.es',
    role: 'COACH',
    assignedVenueIds: ['venue-san-mateo', 'venue-coruna'],
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    playLevel: 5.0,
  },
  PLAYER: {
    id: 'user-player-carlos',
    name: 'Carlos Méndez (Jugador Socio)',
    email: 'carlos.mendez@galiciapadel.com',
    role: 'PLAYER',
    avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=200&q=80',
    playLevel: 3.85,
  },
  STORE_MANAGER: {
    id: 'staff-5',
    name: 'Carmen Lago (Tienda Pro)',
    email: 'tienda@padelsanmateo.es',
    role: 'STORE_MANAGER',
    assignedVenueIds: ['venue-santiago'],
    avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
    playLevel: 3.2,
  },
  TOURNAMENT_ORGANIZER: {
    id: 'user-tourn-01',
    name: 'Nacho Castro (Torneos & Ligas)',
    email: 'torneos@circuitogalegopadel.com',
    role: 'TOURNAMENT_ORGANIZER',
    avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80',
    playLevel: 4.0,
  },
  ACADEMY_MANAGER: {
    id: 'staff-1',
    name: 'Mateo Varela (Director de escuela)',
    email: 'mateo.varela@padelsanmateo.es',
    role: 'ACADEMY_MANAGER',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    playLevel: 5.5,
  },
  TEAM_MANAGER: {
    id: 'user-team-01',
    name: 'Pablo Vello (Capitán Equipos)',
    email: 'equipos@padelsanmateo.es',
    role: 'TEAM_MANAGER',
    avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80',
    playLevel: 4.8,
  },
  PROFESSIONAL_PLAYER: {
    id: 'user-pro-01',
    name: 'Martín Sánchez (WPT Pro)',
    email: 'martin.pro@setmio.com',
    role: 'PROFESSIONAL_PLAYER',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    playLevel: 6.5,
  },
  PARENT_OR_GUARDIAN: {
    id: 'user-parent-01',
    name: 'Marta Calvo (Tutor Menor)',
    email: 'marta.calvo@email.es',
    role: 'PARENT_OR_GUARDIAN',
    avatarUrl: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=200&q=80',
    playLevel: 2.2,
  },
  STAFF: {
    id: 'user-staff-01',
    name: 'Marcos Rúa (Mantenimiento)',
    email: 'staff@padelsanmateo.es',
    role: 'STAFF',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    playLevel: 2.5,
  },
};

const INDEPENDENT_COACH_PROFILE: UserSession = {
  id: 'user-coach-carlos-varela',
  name: 'Carlos Varela (Entrenador Pro)',
  email: 'clases@varelacoach.com',
  role: 'COACH',
  avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80',
  playLevel: 5.5,
};

function resolveEffectiveTheme(mode: ThemeMode): 'light' | 'dark' {
  if (mode === 'dark') return 'dark';
  if (mode === 'light') return 'light';
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

function applyDomTheme(mode: ThemeMode): 'light' | 'dark' {
  const effective = resolveEffectiveTheme(mode);
  if (typeof document === 'undefined') return effective;
  const root = document.documentElement;
  root.classList.toggle('dark', effective === 'dark');
  root.classList.toggle('light', effective !== 'dark');
  root.style.colorScheme = effective;
  const bg = effective === 'dark' ? '#0B1A2D' : '#F5F7F8';
  root.style.backgroundColor = bg;
  if (document.body) {
    document.body.style.backgroundColor = bg;
  }
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    metaThemeColor.setAttribute('content', bg);
  }
  return effective;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Demo Toast (Declared early so all hooks/handlers can reference it)
  const [demoToast, setDemoToast] = useState<DemoNotificationToast | null>(null);

  const triggerDemoToast = useCallback((
    title: string,
    description: string,
    type: 'info' | 'success' | 'warning' = 'info',
    options?: { isEntryNotice?: boolean }
  ) => {
    setDemoToast({
      id: `toast-${Date.now()}`,
      title,
      description,
      type,
      isEntryNotice: options?.isEntryNotice,
    });
  }, []);

  const clearDemoToast = useCallback(() => setDemoToast(null), []);

  useEffect(() => {
    if (!demoToast || demoToast.isEntryNotice) return;
    const timer = setTimeout(() => {
      setDemoToast(null);
    }, 4500);
    return () => clearTimeout(timer);
  }, [demoToast]);

  // --- TEMA ÚNICO COMPARTIDO (Web pública, Demos y todas las demos) ---
  const UNIFIED_THEME_KEY = 'setmio_theme';
  const LEGACY_THEME_KEYS = [
    'setmio_corporate_theme',
    'setmio_club_theme',
    'setmio_admin_theme',
    'setmio_player_theme',
  ] as const;

  const isValidThemeMode = (value: string | null): value is ThemeMode =>
    value === 'light' || value === 'dark' || value === 'system';

  const persistUnifiedTheme = useCallback((mode: ThemeMode) => {
    try {
      localStorage.setItem(UNIFIED_THEME_KEY, mode);
      for (const key of LEGACY_THEME_KEYS) {
        localStorage.setItem(key, mode);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const [unifiedTheme, setUnifiedThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(UNIFIED_THEME_KEY);
      if (isValidThemeMode(saved)) return saved;
      for (const key of LEGACY_THEME_KEYS) {
        const legacy = localStorage.getItem(key);
        if (isValidThemeMode(legacy)) {
          localStorage.setItem(UNIFIED_THEME_KEY, legacy);
          return legacy;
        }
      }
      return 'system';
    } catch {
      return 'system';
    }
  });

  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const effectiveTheme: 'light' | 'dark' =
    unifiedTheme === 'dark' ? 'dark' : unifiedTheme === 'light' ? 'light' : systemPrefersDark ? 'dark' : 'light';

  const setUnifiedTheme = useCallback(
    (mode: ThemeMode) => {
      activeThemeRef.current = mode;
      applyDomTheme(mode);
      setUnifiedThemeState(mode);
      persistUnifiedTheme(mode);
    },
    [persistUnifiedTheme]
  );

  const toggleUnifiedTheme = useCallback(() => {
    const next: ThemeMode = resolveEffectiveTheme(activeThemeRef.current) === 'dark' ? 'light' : 'dark';
    activeThemeRef.current = next;
    applyDomTheme(next);
    setUnifiedThemeState(next);
    persistUnifiedTheme(next);
  }, [persistUnifiedTheme]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      setSystemPrefersDark(e.matches);
      if (activeThemeRef.current === 'system') {
        applyDomTheme('system');
      }
    };
    setSystemPrefersDark(mq.matches);
    if (mq.addEventListener) {
      mq.addEventListener('change', handleChange);
      return () => mq.removeEventListener('change', handleChange);
    }
    mq.addListener(handleChange);
    return () => mq.removeListener(handleChange);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleStorage = (e: StorageEvent) => {
      if (
        e.key === UNIFIED_THEME_KEY ||
        (e.key && (LEGACY_THEME_KEYS as readonly string[]).includes(e.key))
      ) {
        if (isValidThemeMode(e.newValue)) {
          activeThemeRef.current = e.newValue;
          applyDomTheme(e.newValue);
          setUnifiedThemeState(e.newValue);
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const corporateTheme = unifiedTheme;
  const clubTheme = unifiedTheme;
  const adminTheme = unifiedTheme;
  const playerTheme = unifiedTheme;

  const setCorporateTheme = setUnifiedTheme;
  const toggleCorporateTheme = toggleUnifiedTheme;
  const setClubTheme = setUnifiedTheme;
  const toggleClubTheme = toggleUnifiedTheme;
  const setAdminTheme = setUnifiedTheme;
  const toggleAdminTheme = toggleUnifiedTheme;
  const setPlayerTheme = setUnifiedTheme;

  // Language state synchronized with i18n
  const normalizeSupportedLanguage = (code?: string | null): SupportedLanguage | null => {
    if (!code) return null;
    const clean = code.split('-')[0].trim().toLowerCase() as SupportedLanguage;
    const valid: SupportedLanguage[] = ['es', 'en', 'gl', 'ca', 'va', 'eu', 'ar', 'pt', 'fr', 'de', 'it'];
    return valid.includes(clean) ? clean : null;
  };

  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    try {
      if (typeof window !== 'undefined') {
        const fromUrl = normalizeSupportedLanguage(new URLSearchParams(window.location.search).get('lang'));
        if (fromUrl) {
          localStorage.setItem('setmio_lang', fromUrl);
          return fromUrl;
        }
      }
      const saved = normalizeSupportedLanguage(localStorage.getItem('setmio_lang'));
      if (saved) return saved;
    } catch {
      // Ignore
    }
    return 'es';
  });

  const [adminLanguage, setAdminLanguageState] = useState<AdminLanguageCode>(() => {
    try {
      if (typeof window !== 'undefined') {
        const fromUrl = normalizeAdminLanguage(new URLSearchParams(window.location.search).get('lang'));
        if (fromUrl) {
          localStorage.setItem('setmio_lang', fromUrl);
          return fromUrl;
        }
      }
      const saved = normalizeAdminLanguage(localStorage.getItem('setmio_lang'));
      if (saved) return saved;
    } catch {
      // Ignore
    }
    return 'es';
  });

  const syncLangQueryParam = useCallback((lang: string) => {
    if (typeof window === 'undefined') return;
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get('lang') !== lang) {
        url.searchParams.set('lang', lang);
        window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
      }
    } catch {
      // Ignore URL errors
    }
  }, []);

  const setLanguage = useCallback((lang: SupportedLanguage | string) => {
    const valid = normalizeSupportedLanguage(lang) || 'es';
    setLanguageState(valid);
    const adminNorm = normalizeAdminLanguage(valid);
    if (adminNorm) {
      setAdminLanguageState(adminNorm);
    }
    try {
      localStorage.setItem('setmio_lang', valid);
    } catch {
      // Ignore
    }
    syncLangQueryParam(valid);
    if (i18n && typeof i18n.changeLanguage === 'function' && i18n.language !== valid) {
      i18n.changeLanguage(valid);
    }
  }, [syncLangQueryParam]);

  const setAdminLanguage = useCallback((lang: AdminLanguageCode) => {
    const norm = normalizeAdminLanguage(lang) || 'es';
    setAdminLanguageState(norm);
    if (norm === 'sv' || norm === 'es-AR') {
      // Keep base i18n/language on Spanish so untranslated admin screens stay in Spanish
      setLanguageState('es');
      try {
        localStorage.setItem('setmio_lang', norm);
      } catch {
        // Ignore
      }
      syncLangQueryParam(norm);
      if (typeof document !== 'undefined') {
        document.documentElement.lang = norm;
        document.documentElement.dir = 'ltr';
      }
      if (i18n && typeof i18n.changeLanguage === 'function' && i18n.language !== 'es') {
        i18n.changeLanguage('es');
      }
      return;
    }
    setLanguage(norm);
  }, [setLanguage, syncLangQueryParam]);

  // Listen to URL ?lang= changes on popstate and preserve active non-default ?lang= across SPA navigation
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopStateLang = () => {
      const rawUrlLang = new URLSearchParams(window.location.search).get('lang');
      const adminUrlLang = normalizeAdminLanguage(rawUrlLang);
      if (adminUrlLang === 'sv' || adminUrlLang === 'es-AR') {
        if (adminUrlLang !== adminLanguage) {
          setAdminLanguageState(adminUrlLang);
        }
        try {
          localStorage.setItem('setmio_lang', adminUrlLang);
        } catch {
          // Ignore
        }
        return;
      }
      const urlLang = normalizeSupportedLanguage(rawUrlLang);
      if (urlLang) {
        if (urlLang !== language) {
          setLanguageState(urlLang);
          try {
            localStorage.setItem('setmio_lang', urlLang);
          } catch {
            // Ignore
          }
        }
      } else if (adminLanguage === 'sv' || adminLanguage === 'es-AR') {
        syncLangQueryParam(adminLanguage);
      } else if (language !== 'es') {
        syncLangQueryParam(language);
      }
    };
    window.addEventListener('popstate', handlePopStateLang);
    return () => window.removeEventListener('popstate', handlePopStateLang);
  }, [language, adminLanguage, syncLangQueryParam]);

  // Listen to external i18n language changes (e.g. i18n.changeLanguage or useTranslation)
  useEffect(() => {
    if (!i18n || typeof i18n.on !== 'function') return;
    const handleLanguageChanged = (newLng: string) => {
      const norm = normalizeSupportedLanguage(newLng);
      if (norm && norm !== language) {
        setLanguageState(norm);
        try {
          localStorage.setItem('setmio_lang', norm);
        } catch {
          // Ignore
        }
      }
    };
    i18n.on('languageChanged', handleLanguageChanged);
    return () => {
      i18n.off('languageChanged', handleLanguageChanged);
    };
  }, [language]);

  useEffect(() => {
    document.documentElement.lang = adminLanguage === 'sv' || adminLanguage === 'es-AR' ? adminLanguage : language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    if (i18n && typeof i18n.changeLanguage === 'function' && i18n.language !== language) {
      i18n.changeLanguage(language);
    }
  }, [language, adminLanguage]);

  const t = useCallback((key: string, fallback?: string): string => {
    // 1. Check canonical LOCALES dictionary for current language
    const localVal = LOCALES[language as keyof typeof LOCALES]?.[key];
    if (localVal) return localVal;

    // 2. Check react-i18next instance
    if (i18n && i18n.isInitialized) {
      const i18nVal = i18n.t(key, { lng: language, defaultValue: '' });
      if (i18nVal && i18nVal !== key) {
        return i18nVal;
      }
    }

    // 3. Check legacy TRANSLATIONS dictionary
    const localizedValue = TRANSLATIONS[language]?.[key];
    if (localizedValue) return localizedValue;

    // 4. Fallback to English
    for (const fallbackLanguage of fallbackLng) {
      const fallbackValue = LOCALES[fallbackLanguage as keyof typeof LOCALES]?.[key] || TRANSLATIONS[fallbackLanguage]?.[key];
      if (fallbackValue) return fallbackValue;
    }

    return fallback || key;
  }, [language]);

  // Modals state
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  // Navigation
  const initialRoute = readRoute();
  const [isCorporateLanding, setIsCorporateLanding] = useState<boolean>(initialRoute.isCorporate);
  const [currentView, setCurrentViewState] = useState<MainView>(initialRoute.view);
  const [publicPage, setPublicPageState] = useState<PublicPage>(initialRoute.page);
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [selectedCourtsForBooking, setSelectedCourtsForBooking] = useState<string[]>([]);
  const [currentUser, setCurrentUser] = useState<UserSession>(() => {
    if (initialRoute.view === 'player') {
      const isWL =
        'isWhiteLabelPlayer' in initialRoute && Boolean(initialRoute.isWhiteLabelPlayer);
      return isWL
        ? initialRoute.clubSlug === 'academiaelite'
          ? ACADEMY_STUDENT_USER_PROFILE
          : ROLE_PROFILES.PLAYER
        : {
            id: 'player-carlos-mendez',
            name: 'Carlos Méndez',
            email: 'carlos.mendez@setmio.app',
            role: 'PLAYER',
            avatarUrl: carlosPlayerAvatar,
            playLevel: 3.85,
          };
    }
    if (initialRoute.view === 'coach') {
      if (initialRoute.clubSlug === 'varelacoach') return INDEPENDENT_COACH_PROFILE;
      if (initialRoute.clubSlug === 'academiaelite') {
        if ('coachRole' in initialRoute && initialRoute.coachRole === 'director') {
          return ACADEMY_DIRECTOR_USER_PROFILE;
        }
        return ACADEMY_COACH_USER_PROFILE;
      }
      if ('coachRole' in initialRoute && initialRoute.coachRole === 'director') {
        return ROLE_PROFILES.ACADEMY_MANAGER;
      }
      return ROLE_PROFILES.COACH;
    }
    if (initialRoute.clubSlug === 'academiaelite') return ACADEMY_DIRECTOR_USER_PROFILE;
    if (initialRoute.clubSlug === 'martinsanchez') return ROLE_PROFILES.PROFESSIONAL_PLAYER;
    if (initialRoute.clubSlug === 'circuitonorte' || initialRoute.clubSlug === 'circuitogalegopadel') return ROLE_PROFILES.TOURNAMENT_ORGANIZER;
    if (initialRoute.clubSlug === 'varelacoach') return INDEPENDENT_COACH_PROFILE;
    const savedClubRole = getSavedDemoClubRole();
    if (initialRoute.view === 'admin') {
      if (savedClubRole === 'reception') return ROLE_PROFILES.RECEPTION;
      if (savedClubRole === 'director') return ROLE_PROFILES.ACADEMY_MANAGER;
      if (savedClubRole === 'coach') return ROLE_PROFILES.COACH;
    }
    return ROLE_PROFILES.TENANT_OWNER;
  });
  const [adminTab, setAdminTabState] = useState<AdminTab>(initialRoute.admin);
  const [playerTab, setPlayerTabState] = useState<PlayerTab>(initialRoute.player);
  const [newBookingDraft, setNewBookingDraft] = useState<BookingDraft | null>(null);
  const [agendaDate, setAgendaDate] = useState<string>(() => getTodayIso());
  const [agendaScrollY, setAgendaScrollY] = useState<number>(0);
  const [shouldRestoreAgendaScroll, setShouldRestoreAgendaScroll] = useState<boolean>(false);
  const [allBookingsFilters, setAllBookingsFilters] = useState<AllBookingsFilterState>(() => {
    const todayIso = getTodayIso();
    try {
      const raw = typeof window !== 'undefined' ? window.sessionStorage.getItem('setmio_all_bookings_filters_v2') : null;
      if (raw) {
        const parsed = JSON.parse(raw);
        const rawPreset = parsed?.datePreset;
        const validPreset: AllBookingsDatePreset =
          rawPreset === 'all' || rawPreset === 'today' || rawPreset === 'tomorrow' || rawPreset === 'week' || rawPreset === 'custom'
            ? rawPreset
            : 'all';
        return {
          searchTerm: typeof parsed?.searchTerm === 'string' ? parsed.searchTerm : '',
          courtFilter: typeof parsed?.courtFilter === 'string' ? parsed.courtFilter : 'all',
          statusFilter: typeof parsed?.statusFilter === 'string' ? parsed.statusFilter : 'all',
          paymentFilter: typeof parsed?.paymentFilter === 'string' ? parsed.paymentFilter : 'all',
          datePreset: validPreset,
          customDate: typeof parsed?.customDate === 'string' && parsed.customDate ? parsed.customDate : todayIso,
        };
      }
    } catch {
      // ignore storage errors
    }
    return {
      searchTerm: '',
      courtFilter: 'all',
      statusFilter: 'all',
      paymentFilter: 'all',
      datePreset: 'all',
      customDate: todayIso,
    };
  });
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem('setmio_all_bookings_filters_v2', JSON.stringify(allBookingsFilters));
      }
    } catch {
      // ignore storage errors
    }
  }, [allBookingsFilters]);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(() => ('bookingId' in initialRoute && initialRoute.bookingId ? initialRoute.bookingId : null));
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [bookingReturnTab, setBookingReturnTab] = useState<AdminTab>(() => {
    if (typeof window !== 'undefined') {
      const stateTab = window.history.state?.bookingReturnTab;
      if (
        stateTab === 'dashboard' ||
        stateTab === 'agenda' ||
        stateTab === 'all_bookings' ||
        stateTab === 'customers'
      ) {
        return stateTab;
      }
    }
    return 'agenda';
  });
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState<boolean>(false);
  const [isAdminAiChatOpen, setIsAdminAiChatOpen] = useState<boolean>(false);
  const [aiAgentSubTabTarget, setAiAgentSubTabTarget] = useState<
    'resumen' | 'conversaciones' | 'ajustes' | 'calidad' | 'privacidad' | null
  >(null);
  const [aiSettingsFromChat, setAiSettingsFromChat] = useState<boolean>(false);
  const aiChatReturnRef = React.useRef<{ tab: AdminTab; scrollY: number } | null>(null);

  const activeThemeRef = useRef<ThemeMode>(unifiedTheme);

  const setCurrentView = useCallback((view: MainView) => {
    if (view !== 'public') {
      setIsCorporateLanding(false);
    }
    setCurrentViewState(view);
  }, []);
  const setPublicPage = useCallback((page: PublicPage) => setPublicPageState(page), []);
  const setAdminTab = useCallback((tab: AdminTab) => setAdminTabState(tab), []);
  const setPlayerTab = useCallback((tab: PlayerTab) => setPlayerTabState(tab), []);

  // Multi-tenant & Plans (with sanitization against stale Unsplash URLs on primary demo club)
  const [tenants, setTenants] = useState<Tenant[]>(() => {
    const baseTenants = [INITIAL_TENANT, ...ADDITIONAL_DEMO_TENANTS];
    const loaded = readDemoState<Tenant[]>('setmio_demo_tenants_v2', baseTenants);
    return loaded.map((item) => {
      if (item.id === 'tenant-varela-coach') {
        const baseCoach = ADDITIONAL_DEMO_TENANTS.find((t) => t.id === 'tenant-varela-coach');
        if (baseCoach) {
          const hasLegacyCoachIdentity =
            item.name?.includes('Laura Senra') ||
            item.contactEmail?.includes('laurasenracoach') ||
            item.slug !== baseCoach.slug ||
            item.type !== baseCoach.type;
          if (hasLegacyCoachIdentity) {
            return {
              ...baseCoach,
              settings: {
                ...baseCoach.settings,
                ...item.settings,
                whatsappGreetingMessage: baseCoach.settings.whatsappGreetingMessage,
              },
            };
          }
          return {
            ...item,
            slug: baseCoach.slug,
            name: baseCoach.name,
            shortName: baseCoach.shortName,
            type: baseCoach.type,
          };
        }
      }
      if (item.id !== INITIAL_TENANT.id) return item;
      const mergedBranding = {
        ...INITIAL_TENANT.branding,
        ...item.branding,
        heroImageUrl:
          item.branding?.heroImageUrl && !item.branding.heroImageUrl.includes('images.unsplash.com')
            ? item.branding.heroImageUrl
            : INITIAL_TENANT.branding.heroImageUrl,
      };
      let shouldUpgradeLangs = false;
      try {
        if (typeof window !== 'undefined' && !localStorage.getItem('setmio_admin_langs_22b')) {
          shouldUpgradeLangs = true;
          localStorage.setItem('setmio_admin_langs_22b', '1');
        }
      } catch {
        // Ignore storage errors
      }
      return {
        ...INITIAL_TENANT,
        ...item,
        supportedLanguages: shouldUpgradeLangs
          ? [...ADMIN_DEFAULT_ACTIVE_LANGUAGES]
          : item.supportedLanguages,
        defaultLanguage: shouldUpgradeLangs
          ? 'es'
          : item.defaultLanguage || 'es',
        taxId: item.taxId || INITIAL_TENANT.taxId,
        branding: mergedBranding,
        settings: {
          ...INITIAL_TENANT.settings,
          ...item.settings,
        },
      };
    });
  });
  useEffect(() => saveDemoState('setmio_demo_tenants_v2', tenants), [tenants]);

  const [currentTenantId, setCurrentTenantId] = useState<string>(() => {
    if (initialRoute.clubSlug) {
      const match =
        tenants.find((t) => t.slug === initialRoute.clubSlug) ||
        [INITIAL_TENANT, ...ADDITIONAL_DEMO_TENANTS].find((t) => t.slug === initialRoute.clubSlug);
      if (match) return match.id;
    }
    return 'tenant-san-mateo-01';
  });

  const currentTenant = tenants.find((t) => t.id === currentTenantId) || tenants[0];

  // --- CONDICIONALIDAD DINÁMICA: SINGLE-SEDE VS MULTI-SEDE ---
  const [isMultiVenueOverride, setIsMultiVenueOverride] = useState<boolean | null>(() => {
    try {
      const stored = localStorage.getItem('setmio_is_multivenue_mode');
      return stored !== null ? stored === 'true' : null;
    } catch {
      return null;
    }
  });

  // Evalúa si el club cuenta con suscripción multi-sede (Plan Enterprise / Pro) o gestiona más de una sede.
  // El interruptor de previsualización ("Una sede / Multisede") solo afecta a web pública y app jugador,
  // para no ocultar el selector real en el panel admin cuando Configuración > Sedes tiene varias sedes activas.
  const isVenuePreviewSurface =
    !isCorporateLanding && (currentView === 'public' || currentView === 'player');
  const tenantSupportsMultiVenue =
    currentTenant.settings?.isMultiVenue ??
    (currentTenant.planId === 'elite' || currentTenant.planId === 'pro');
  const isMultiVenue =
    isVenuePreviewSurface && isMultiVenueOverride !== null
      ? isMultiVenueOverride
      : tenantSupportsMultiVenue;

  const setIsMultiVenueMode = useCallback((val: boolean) => {
    setIsMultiVenueOverride(val);
    try {
      localStorage.setItem('setmio_is_multivenue_mode', String(val));
    } catch {
      // Ignore
    }
  }, []);

  const toggleMultiVenueMode = useCallback(() => {
    setIsMultiVenueOverride((prev) => {
      const current = prev !== null ? prev : isMultiVenue;
      const next = !current;
      try {
        localStorage.setItem('setmio_is_multivenue_mode', String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, [isMultiVenue]);

  const [editingShopProductId, setEditingShopProductId] = useState<string | null>(null);
  const [editingCafeProductId, setEditingCafeProductId] = useState<string | null>(null);

  const scrollSnapshotsRef = React.useRef<Record<string, number>>({});
  const saveScrollSnapshot = useCallback((key: string, explicitScrollY?: number) => {
    if (typeof window === 'undefined') return;
    scrollSnapshotsRef.current[key] =
      typeof explicitScrollY === 'number' ? explicitScrollY : window.scrollY;
  }, []);
  const consumeScrollSnapshot = useCallback((key: string): number | null => {
    const val = scrollSnapshotsRef.current[key];
    if (typeof val !== 'number') return null;
    delete scrollSnapshotsRef.current[key];
    return val;
  }, []);

  // --- SEDES REACTIVAS (CRUD, ARCHIVADO, HERENCIA DE CONFIGURACIÓN) ---
  const [allVenues, setAllVenues] = useState<ClubVenue[]>(() => {
    const loaded = readDemoState<ClubVenue[]>('setmio_demo_venues_v3', INITIAL_VENUES);
    if (!Array.isArray(loaded) || loaded.length === 0) return INITIAL_VENUES;
    const loadedMap = new Map(loaded.map((v) => [v.id, v]));
    const mergedInitial = INITIAL_VENUES.map((v) => {
      const persisted = loadedMap.get(v.id);
      if (!persisted) return v;
      const cleanName = (persisted.name || v.name).replace(/Sede Central\s*·\s*/gi, 'Sede Narón · ').replace(/\s*\(Central\)/gi, '');
      const cleanShort = (persisted.shortName || v.shortName).replace(/\s*\(Central\)/gi, '').replace(/\bSede Central\b/gi, 'Sede Narón');
      return {
        ...v,
        ...persisted,
        archived: false,
        name: cleanName,
        shortName: cleanShort,
      };
    });
    const custom = loaded.filter((v) => !INITIAL_VENUES.some((iv) => iv.id === v.id));
    return [...mergedInitial, ...custom];
  });
  useEffect(() => saveDemoState('setmio_demo_venues_v3', allVenues), [allVenues]);

  const activeAllVenues = React.useMemo(
    () => allVenues.filter((v) => v.id === 'all' || !v.archived),
    [allVenues]
  );
  const activeConcreteVenues = React.useMemo(
    () => activeAllVenues.filter((v) => v.id !== 'all'),
    [activeAllVenues]
  );
  const primaryActiveVenue =
    activeConcreteVenues.find((v) => v.isMain) || activeConcreteVenues[0] || INITIAL_VENUES[1];

  // Si es Monosede, sólo existe la sede principal; si es Multi-Sede, existen todas las sedes activas
  const venues = isMultiVenue
    ? activeAllVenues
    : [primaryActiveVenue];

  const [selectedVenueId, setSelectedVenueIdState] = useState<string>(() => {
    try {
      const stored = localStorage.getItem('setmio_selected_venue_id');
      if (stored) return stored;
      return 'all';
    } catch {
      return 'all';
    }
  });

  const [operationalVenueIdState, setOperationalVenueIdState] = useState<string>(() => {
    try {
      const stored = localStorage.getItem('setmio_operational_venue_id');
      if (stored && stored !== 'all') return stored;
      const globalStored = localStorage.getItem('setmio_selected_venue_id');
      if (globalStored && globalStored !== 'all') return globalStored;
      return 'venue-san-mateo';
    } catch {
      return 'venue-san-mateo';
    }
  });

  const setOperationalVenueId = useCallback(
    (venueId: string) => {
      const validConcrete = activeConcreteVenues.some((v) => v.id === venueId)
        ? venueId
        : primaryActiveVenue.id;
      setOperationalVenueIdState(validConcrete);
      try {
        localStorage.setItem('setmio_operational_venue_id', validConcrete);
      } catch {
        // Ignore
      }
    },
    [activeConcreteVenues, primaryActiveVenue.id]
  );

  const setSelectedVenueId = useCallback(
    (venueId: string) => {
      const validId = activeAllVenues.some((v) => v.id === venueId)
        ? venueId
        : primaryActiveVenue.id;
      setSelectedVenueIdState(validId);
      try {
        localStorage.setItem('setmio_selected_venue_id', validId);
      } catch {
        // Ignore
      }
      if (validId !== 'all') {
        setOperationalVenueIdState(validId);
        try {
          localStorage.setItem('setmio_operational_venue_id', validId);
        } catch {
          // Ignore
        }
      }
    },
    [activeAllVenues, primaryActiveVenue.id]
  );

  const isReceptionScope = currentUser.role === 'RECEPTION' || currentUser.role === 'STAFF';
  const hasFullVenueAccess =
    currentUser.role === 'SUPERADMIN' ||
    currentUser.role === 'TENANT_OWNER' ||
    currentUser.role === 'TENANT_ADMIN' ||
    !Array.isArray(currentUser.assignedVenueIds) ||
    currentUser.assignedVenueIds.length === 0 ||
    currentUser.assignedVenueIds.includes('all');
  const accessibleConcreteVenues = React.useMemo(() => {
    if (hasFullVenueAccess) return activeConcreteVenues;
    const filtered = activeConcreteVenues.filter((v) =>
      currentUser.assignedVenueIds!.includes(v.id)
    );
    return filtered.length > 0 ? filtered : [primaryActiveVenue];
  }, [activeConcreteVenues, currentUser.assignedVenueIds, hasFullVenueAccess, primaryActiveVenue]);
  const scopedPrimaryVenue =
    accessibleConcreteVenues.find((v) => v.isMain) || accessibleConcreteVenues[0] || primaryActiveVenue;
  const canUseConsolidatedVenue =
    isMultiVenue && !isReceptionScope && (hasFullVenueAccess || accessibleConcreteVenues.length > 1);

  const validSelectedVenueId =
    selectedVenueId === 'all' && canUseConsolidatedVenue
      ? 'all'
      : accessibleConcreteVenues.some((v) => v.id === selectedVenueId)
      ? selectedVenueId
      : scopedPrimaryVenue.id;
  const effectiveSelectedVenueId = isMultiVenue ? validSelectedVenueId : scopedPrimaryVenue.id;
  const operationalVenueId = isMultiVenue
    ? (accessibleConcreteVenues.some((v) => v.id === operationalVenueIdState)
        ? operationalVenueIdState
        : scopedPrimaryVenue.id)
    : scopedPrimaryVenue.id;
  const selectedVenue = isMultiVenue
    ? activeAllVenues.find((v) => v.id === effectiveSelectedVenueId) || scopedPrimaryVenue
    : scopedPrimaryVenue;
  const isConsolidatedView = canUseConsolidatedVenue && effectiveSelectedVenueId === 'all';

  const addVenue = useCallback(
    (venueData: Omit<ClubVenue, 'id' | 'occupiedCourtsNow' | 'revenueToday' | 'revenueMonth'>): ClubVenue => {
      const created: ClubVenue = {
        ...venueData,
        id: `venue-${Date.now().toString(36)}`,
        occupiedCourtsNow: 0,
        revenueToday: 0,
        revenueMonth: 0,
        archived: false,
        settingsOverride: venueData.settingsOverride || { inheritClubSettings: true },
      };
      setAllVenues((prev) => [...prev, created]);
      setIsMultiVenueMode(true);
      triggerDemoToast('Sede creada', `${created.shortName || created.name} añadida al club.`, 'success');
      return created;
    },
    [setIsMultiVenueMode, triggerDemoToast]
  );

  const updateVenue = useCallback(
    (venueId: string, updates: Partial<ClubVenue>) => {
      setAllVenues((prev) =>
        prev.map((v) => (v.id === venueId ? { ...v, ...updates } : v))
      );
      triggerDemoToast('Sede actualizada', 'Los datos de la sede se han guardado.', 'success');
    },
    [triggerDemoToast]
  );

  const archiveVenue = useCallback(
    (venueId: string) => {
      if (venueId === 'all') return;
      const target = allVenues.find((v) => v.id === venueId);
      if (target?.isMain) {
        triggerDemoToast('Sede base protegida', 'No se puede archivar la sede base activa.', 'warning');
        return;
      }
      setAllVenues((prev) =>
        prev.map((v) => (v.id === venueId ? { ...v, archived: true } : v))
      );
      if (selectedVenueId === venueId) {
        setSelectedVenueId(primaryActiveVenue.id);
      }
      triggerDemoToast('Sede archivada', `${target?.shortName || 'Sede'} ocultada de los selectores operativos.`, 'info');
    },
    [allVenues, primaryActiveVenue.id, selectedVenueId, setSelectedVenueId, triggerDemoToast]
  );

  const restoreVenue = useCallback(
    (venueId: string) => {
      setAllVenues((prev) =>
        prev.map((v) => (v.id === venueId ? { ...v, archived: false } : v))
      );
      triggerDemoToast('Sede restaurada', 'La sede vuelve a estar operativa en el selector.', 'success');
    },
    [triggerDemoToast]
  );

  const updateVenueSettingsOverride = useCallback(
    (venueId: string, override: VenueSettingsOverride) => {
      setAllVenues((prev) =>
        prev.map((v) => (v.id === venueId ? { ...v, settingsOverride: override } : v))
      );
      triggerDemoToast(
        override.inheritClubSettings ? 'Herencia del club activada' : 'Configuración propia guardada',
        override.inheritClubSettings
          ? 'La sede volverá a utilizar los valores globales del club.'
          : 'Se han aplicado los ajustes personalizados para esta sede.',
        'success'
      );
    },
    [triggerDemoToast]
  );

  const resetVenueSettingsOverride = useCallback(
    (venueId: string) => {
      setAllVenues((prev) =>
        prev.map((v) =>
          v.id === venueId ? { ...v, settingsOverride: { inheritClubSettings: true } } : v
        )
      );
      triggerDemoToast('Herencia restablecida', 'La sede hereda de nuevo la configuración global del club.', 'info');
    },
    [triggerDemoToast]
  );

  const getEffectiveVenueSettings = useCallback(
    (venueId?: string) => {
      const clubSettings = currentTenant.settings;
      const targetVenue = venueId
        ? allVenues.find((v) => v.id === venueId)
        : selectedVenue;
      const override = targetVenue?.settingsOverride;
      const isInherited = !override || override.inheritClubSettings !== false;
      return {
        isInherited,
        bookingAdvanceDays:
          !isInherited && typeof override?.bookingAdvanceDays === 'number'
            ? override.bookingAdvanceDays
            : clubSettings.bookingAdvanceDays,
        cancellationWindowHours:
          !isInherited && typeof override?.cancellationWindowHours === 'number'
            ? override.cancellationWindowHours
            : clubSettings.cancellationWindowHours,
        splitPaymentAllowed:
          !isInherited && typeof override?.splitPaymentAllowed === 'boolean'
            ? override.splitPaymentAllowed
            : clubSettings.splitPaymentAllowed,
        playerMatchCreationAllowed:
          !isInherited && typeof override?.playerMatchCreationAllowed === 'boolean'
            ? override.playerMatchCreationAllowed
            : clubSettings.playerMatchCreationAllowed,
        globalPaymentOption:
          !isInherited && override?.globalPaymentOption
            ? override.globalPaymentOption
            : clubSettings.globalPaymentOption || 'both',
        openingHours:
          !isInherited && override?.openingHours?.length
            ? override.openingHours
            : clubSettings.openingHours,
        contactPhone:
          !isInherited && override?.contactPhone
            ? override.contactPhone
            : targetVenue?.phone || currentTenant.contactPhone,
        contactEmail:
          !isInherited && override?.contactEmail
            ? override.contactEmail
            : targetVenue?.email || currentTenant.contactEmail,
      };
    },
    [allVenues, currentTenant.contactEmail, currentTenant.contactPhone, currentTenant.settings, selectedVenue]
  );

  const [isWhiteLabelPlayerPreview, setIsWhiteLabelPlayerPreview] = useState<boolean>(
    () =>
      initialRoute.view === 'player' &&
      'isWhiteLabelPlayer' in initialRoute &&
      Boolean(initialRoute.isWhiteLabelPlayer)
  );

  // --- AISLAMIENTO DE TEMA SEGÚN ENTORNO ---
  const isInternalThemeView =
    currentView === 'admin' || currentView === 'hq' || currentView === 'coach';
  const isStandaloneSetmioPlayerView =
    currentView === 'player' && !isWhiteLabelPlayerPreview;

  const theme: ThemeMode = unifiedTheme;

  activeThemeRef.current = theme;

  const setTheme = setUnifiedTheme;
  const toggleTheme = toggleUnifiedTheme;

  // Sincronización síncrona del DOM con el tema único compartido (antes de pintar)
  useLayoutEffect(() => {
    applyDomTheme(unifiedTheme);
  }, [unifiedTheme]);

  useEffect(() => {
    const root = document.documentElement;
    const branding = currentTenant?.branding;
    if (isCorporateLanding || !branding) {
      root.style.removeProperty('--club-primary');
      root.style.removeProperty('--club-secondary');
      root.style.removeProperty('--club-accent');
      return;
    }
    root.style.setProperty('--club-primary', branding.primaryColor || '#0B1A2D');
    root.style.setProperty('--club-secondary', branding.secondaryColor || '#0B1A2D');
    root.style.setProperty('--club-accent', branding.accentColor || '#B7F229');
    return () => {
      root.style.removeProperty('--club-primary');
      root.style.removeProperty('--club-secondary');
      root.style.removeProperty('--club-accent');
    };
  }, [currentTenant, isCorporateLanding]);

  const navigateToEntityWeb = (slug: string) => {
    setIsCorporateLanding(false);
    const target = tenants.find((t) => t.slug === slug || t.id === slug);
    if (target) {
      setCurrentTenantId(target.id);
      if (!target.supportedLanguages.includes(language)) {
        const nextLang = getClubDefaultLanguage(target);
        setLanguage(nextLang === 'sv' || nextLang === 'es-AR' ? 'es' : nextLang);
      }
    }
    setCurrentViewState('public');
    setPublicPageState('home');
    if (typeof window !== 'undefined') {
      const targetPath = target?.type === 'PADEL_CLUB' ? `/club/${slug}` : `/p/${slug}`;
      window.history.pushState({}, '', targetPath);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navigateToClub = (slug: string) => {
    navigateToEntityWeb(slug);
  };

  const viewEntityWeb = (targetSlugOrType?: string) => {
    if (targetSlugOrType) {
      const match = tenants.find(
        (t) =>
          t.slug === targetSlugOrType ||
          t.id === targetSlugOrType ||
          t.type.toLowerCase() === targetSlugOrType.toLowerCase()
      );
      if (match) {
        navigateToEntityWeb(match.slug);
        return;
      }
    }

    // Dynamic redirection based on active role/entity:
    // 1. Profesor Independiente -> Landing personal del profesor (/p/varelacoach)
    if (currentView === 'coach' || currentUser.role === 'COACH' || currentTenant.type === 'COACH') {
      const coachTenant = tenants.find((t) => t.type === 'COACH') || currentTenant;
      navigateToEntityWeb(coachTenant.slug);
      return;
    }

    // 2. Escuela / Academia -> Página pública propia de la academia (/p/academiaelite)
    if (currentUser.role === 'ACADEMY_MANAGER' || currentTenant.type === 'ACADEMY') {
      const academyTenant = tenants.find((t) => t.type === 'ACADEMY') || currentTenant;
      navigateToEntityWeb(academyTenant.slug);
      return;
    }

    // 3. Jugador Profesional -> Portfolio público del jugador (/p/martinsanchez)
    if (currentUser.role === 'PROFESSIONAL_PLAYER' || currentTenant.type === 'PRO_PLAYER') {
      const proTenant = tenants.find((t) => t.type === 'PRO_PLAYER') || currentTenant;
      navigateToEntityWeb(proTenant.slug);
      return;
    }

    // 4. Club de Pádel -> Web pública del club activo
    const clubTenant =
      tenants.find((t) => t.id === currentTenant.id && t.type === 'PADEL_CLUB') ||
      tenants.find((t) => t.type === 'PADEL_CLUB') ||
      currentTenant;
    navigateToEntityWeb(clubTenant.slug);
  };

  const navigateToCorporate = () => {
    setDemoToast((prev) => (prev?.isEntryNotice ? null : prev));
    setIsCorporateLanding(true);
    setCurrentViewState('public');
    setPublicPageState('home');
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const onPopState = () => {
      if (
        bookingFormSheetRef.current?.open &&
        window.history.state?.adminSheet !== 'booking'
      ) {
        setBookingFormSheet(null);
        const savedY = consumeScrollSnapshot('origin:sheet_booking');
        if (typeof savedY === 'number') {
          requestAnimationFrame(() => window.scrollTo({ top: savedY, left: 0, behavior: 'instant' }));
        }
        return;
      }
      if (
        matchFormSheetRef.current?.open &&
        window.history.state?.adminSheet !== 'match'
      ) {
        setMatchFormSheet(null);
        const savedY = consumeScrollSnapshot('origin:sheet_match');
        if (typeof savedY === 'number') {
          requestAnimationFrame(() => window.scrollTo({ top: savedY, left: 0, behavior: 'instant' }));
        }
        return;
      }

      const route = readRoute();
      if (route.isCorporate) {
        setDemoToast((prev) => (prev?.isEntryNotice ? null : prev));
      }
      setIsCorporateLanding(route.isCorporate);
      setCurrentViewState(route.view);
      setPublicPageState(route.page);
      setAdminTabState(route.admin);
      setPlayerTabState(route.player);
      if ('bookingId' in route && route.bookingId) {
        setSelectedBookingId(route.bookingId);
        const stateTab = window.history.state?.bookingReturnTab;
        if (
          stateTab === 'dashboard' ||
          stateTab === 'agenda' ||
          stateTab === 'all_bookings' ||
          stateTab === 'customers'
        ) {
          setBookingReturnTab(stateTab);
        }
      }
      if (route.clubSlug) {
        const target = tenants.find((t) => t.slug === route.clubSlug);
        if (target) setCurrentTenantId(target.id);
        if (route.view === 'coach') {
          setIsWhiteLabelPlayerPreview(false);
          if (target?.type === 'COACH' || route.clubSlug === 'varelacoach') {
            setCurrentUser(INDEPENDENT_COACH_PROFILE);
          } else if (target?.type === 'ACADEMY' || route.clubSlug === 'academiaelite') {
            if ('coachRole' in route && route.coachRole === 'director') {
              setCurrentUser(ACADEMY_DIRECTOR_USER_PROFILE);
            } else {
              setCurrentUser(ACADEMY_COACH_USER_PROFILE);
            }
          } else if ('coachRole' in route && route.coachRole === 'director') {
            setCurrentUser(ROLE_PROFILES.ACADEMY_MANAGER);
          } else {
            setCurrentUser(ROLE_PROFILES.COACH);
          }
        } else if (route.view === 'admin') {
          setIsWhiteLabelPlayerPreview(false);
          if (target?.type === 'ACADEMY' || route.clubSlug === 'academiaelite') {
            setCurrentUser(ACADEMY_DIRECTOR_USER_PROFILE);
          } else if (target?.type === 'PRO_PLAYER' || route.clubSlug === 'martinsanchez') {
            setCurrentUser(ROLE_PROFILES.PROFESSIONAL_PLAYER);
          } else if (target?.type === 'TOURNAMENT_ORGANIZER' || route.clubSlug === 'circuitonorte' || route.clubSlug === 'circuitogalegopadel') {
            setCurrentUser(ROLE_PROFILES.TOURNAMENT_ORGANIZER);
          } else if (target?.type === 'COACH' || route.clubSlug === 'varelacoach') {
            setCurrentUser(INDEPENDENT_COACH_PROFILE);
          } else {
            const savedClubRole = getSavedDemoClubRole();
            if (savedClubRole === 'reception') setCurrentUser(ROLE_PROFILES.RECEPTION);
            else if (savedClubRole === 'director') setCurrentUser(ROLE_PROFILES.ACADEMY_MANAGER);
            else if (savedClubRole === 'coach') setCurrentUser(ROLE_PROFILES.COACH);
            else setCurrentUser(ROLE_PROFILES.TENANT_OWNER);
          }
        } else if (route.view === 'player') {
          const isWL =
            'isWhiteLabelPlayer' in route && Boolean(route.isWhiteLabelPlayer);
          setIsWhiteLabelPlayerPreview(isWL);
          setCurrentUser(
            isWL
              ? target?.type === 'ACADEMY' || route.clubSlug === 'academiaelite'
                ? ACADEMY_STUDENT_USER_PROFILE
                : ROLE_PROFILES.PLAYER
              : {
                  id: 'player-carlos-mendez',
                  name: 'Carlos Méndez',
                  email: 'carlos.mendez@setmio.app',
                  role: 'PLAYER',
                  avatarUrl: carlosPlayerAvatar,
                  playLevel: 3.85,
                }
          );
        }
      } else {
        if (route.view === 'coach') {
          setIsWhiteLabelPlayerPreview(false);
          if ('coachRole' in route && route.coachRole === 'director') {
            setCurrentUser(ROLE_PROFILES.ACADEMY_MANAGER);
          } else {
            setCurrentUser(ROLE_PROFILES.COACH);
          }
        } else if (route.view === 'admin') {
          setIsWhiteLabelPlayerPreview(false);
          const savedClubRole = getSavedDemoClubRole();
          if (savedClubRole === 'reception') setCurrentUser(ROLE_PROFILES.RECEPTION);
          else if (savedClubRole === 'director') setCurrentUser(ROLE_PROFILES.ACADEMY_MANAGER);
          else if (savedClubRole === 'coach') setCurrentUser(ROLE_PROFILES.COACH);
          else setCurrentUser(ROLE_PROFILES.TENANT_OWNER);
        } else if (route.view === 'player') {
          const isWL = 'isWhiteLabelPlayer' in route && Boolean(route.isWhiteLabelPlayer);
          setIsWhiteLabelPlayerPreview(isWL);
          setCurrentUser(
            isWL
              ? ROLE_PROFILES.PLAYER
              : {
                  id: 'player-carlos-mendez',
                  name: 'Carlos Méndez',
                  email: 'carlos.mendez@setmio.app',
                  role: 'PLAYER',
                  avatarUrl: carlosPlayerAvatar,
                  playLevel: 3.85,
                }
          );
        }
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [
    tenants,
    consumeScrollSnapshot,
    setCorporateTheme,
    setAdminTheme,
    setClubTheme,
    setPlayerTheme,
  ]);

  const initialRecoveryRef = useRef<RecoveryUrlInfo | null>(null);
  if (initialRecoveryRef.current === null) {
    initialRecoveryRef.current = inspectRecoveryUrl();
  }
  const initialRecovery = initialRecoveryRef.current;

  const [authSessionChecked, setAuthSessionChecked] = useState<boolean>(
    () => !isSupabaseConfigured || !supabase
  );
  const [hasSupabaseSession, setHasSupabaseSession] = useState<boolean>(false);
  const [authenticatedAdminEmail, setAuthenticatedAdminEmail] = useState<string | null>(null);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(
    () => initialRecovery.hasRecoveryType || (initialRecovery.isResetPath && initialRecovery.hasCallbackTokens)
  );
  const isPasswordRecoveryRef = useRef<boolean>(
    initialRecovery.hasRecoveryType || (initialRecovery.isResetPath && initialRecovery.hasCallbackTokens)
  );
  const recoveryTokenVerifiedRef = useRef<boolean>(false);
  const [passwordRecoveryError, setPasswordRecoveryError] = useState<string | null>(
    () => (initialRecovery.hasError ? initialRecovery.errorMessage : null)
  );

  const clearPasswordRecoveryError = useCallback(() => {
    setPasswordRecoveryError(null);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (initialRecovery.hasError) {
      cleanRecoveryUrlPath();
    }
  }, [initialRecovery.hasError]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isCorporateLanding) {
      const corporatePath = routeForPage[publicPage];
      const currentPath = window.location.pathname;
      const normalizedCurrentPath = currentPath.replace(/\/+$/, '') || '/';
      const hasModuleDetailSlug = /^\/(modulos|funcionalidades)\/[^/]+/.test(normalizedCurrentPath);
      const preserveRecoveryCallback =
        publicPage === 'reset_password' &&
        (inspectRecoveryUrl().hasCallbackTokens || normalizedCurrentPath === '/restablecer-contrasena');
      if (
        !preserveRecoveryCallback &&
        normalizedCurrentPath !== '/registro' &&
        normalizedCurrentPath !== '/login' &&
        normalizedCurrentPath !== corporatePath &&
        !currentPath.startsWith('/blog/') &&
        !hasModuleDetailSlug &&
        !currentPath.startsWith('/club/') &&
        !currentPath.startsWith('/p/')
      ) {
        if (normalizedCurrentPath === '/modulos' && corporatePath === '/funcionalidades') {
          window.history.replaceState({}, '', corporatePath);
        } else {
          window.history.pushState({}, '', corporatePath);
        }
      }
      return;
    }
    if (currentView === 'hq') {
      if (authenticatedAdminEmail === 'contactomafsports@gmail.com') {
        const nextUrl = `/hq${window.location.search}${window.location.hash}`;
        if (window.location.pathname !== '/hq') window.history.pushState({}, '', nextUrl);
      }
      return;
    }

    const currentPath = window.location.pathname;
    const isPRoute = currentPath.startsWith('/p/');
    const prefix = isPRoute ? `/p/${currentTenant.slug}` : `/club/${currentTenant.slug}`;
    const preserveAdminSubRoute =
      currentView === 'admin' &&
      ((adminTab === 'customers' &&
        (currentPath.startsWith(`${prefix}/gestion/clientes/`) ||
          currentPath.startsWith('/gestion/clientes/') ||
          currentPath.startsWith(`${prefix}/gestion/jugadores/`) ||
          currentPath.startsWith('/gestion/jugadores/'))) ||
        (adminTab === 'tournaments' &&
          (currentPath.startsWith(`${prefix}/gestion/competiciones/`) ||
            currentPath.startsWith('/gestion/competiciones/') ||
            currentPath.startsWith(`${prefix}/gestion/torneos/`) ||
            currentPath.startsWith('/gestion/torneos/'))) ||
        (adminTab === 'matches' &&
          ((currentPath.startsWith(`${prefix}/gestion/partidas/`) &&
            currentPath !== `${prefix}/gestion/partidas/nueva`) ||
            (currentPath.startsWith('/gestion/partidas/') &&
              currentPath !== '/gestion/partidas/nueva'))) ||
        (adminTab === 'pos_cafe' &&
          (currentPath === `${prefix}/gestion/tpv/productos` ||
            currentPath === `${prefix}/gestion/tpv/pagos` ||
            currentPath === '/gestion/tpv/productos' ||
            currentPath === '/gestion/tpv/pagos')) ||
        (adminTab === 'settings' &&
          (currentPath === `${prefix}/gestion/ajustes/sedes` ||
            currentPath === '/gestion/ajustes/sedes' ||
            currentPath === `${prefix}/gestion/ajustes/ia`)) ||
        (adminTab === 'shop' &&
          (currentPath.startsWith(`${prefix}/gestion/tienda/pedidos`) ||
            currentPath.startsWith('/gestion/tienda/pedidos'))));
    const bookingRouteOverride =
      currentView === 'admin' && adminTab === 'booking_detail' && selectedBookingId
        ? `${prefix}/gestion/reservas/${selectedBookingId}`
        : currentView === 'admin' && adminTab === 'edit_booking' && selectedBookingId
          ? `${prefix}/gestion/reservas/${selectedBookingId}/editar`
          : currentView === 'admin' &&
              adminTab === 'agenda' &&
              currentPath.startsWith(`${prefix}/gestion/reservas/`) &&
              currentPath !== `${prefix}/gestion/reservas/todas` &&
              currentPath !== `${prefix}/gestion/reservas/nueva` &&
              !currentPath.endsWith('/editar')
            ? currentPath
            : preserveAdminSubRoute
              ? currentPath
              : null;
    const isDirectorPortalRole =
      (currentTenant.type === 'PADEL_CLUB' || currentTenant.type === 'ACADEMY') &&
      currentUser.role === 'ACADEMY_MANAGER';
    const coachPortalSegment = isDirectorPortalRole ? 'director' : 'profesor';
    const preserveCoachSubRoute =
      currentView === 'coach' &&
      (currentPath === `${prefix}/${coachPortalSegment}` ||
        currentPath.startsWith(`${prefix}/${coachPortalSegment}/`) ||
        (!isDirectorPortalRole &&
          (currentPath.startsWith(`${prefix}/coach/`) ||
            currentPath.startsWith('/coach/'))));
    const preserveJugadorSubRoute =
      currentView === 'player' &&
      isWhiteLabelPlayerPreview &&
      (currentPath === '/jugador' ||
        currentPath.startsWith('/jugador/') ||
        currentPath === `${prefix}/jugador` ||
        currentPath.startsWith(`${prefix}/jugador/`));
    const preserveSetmioPlayerRoute =
      currentView === 'player' &&
      !isWhiteLabelPlayerPreview &&
      (currentPath === '/app' || currentPath.startsWith('/app/'));
    const preserveRolePortalSubRoute =
      currentView === 'admin' &&
      (currentTenant.type === 'PRO_PLAYER' || currentTenant.type === 'TOURNAMENT_ORGANIZER') &&
      (currentPath === `${prefix}/gestion` ||
        currentPath.startsWith(`${prefix}/gestion/`));
    const path = bookingRouteOverride
      ? bookingRouteOverride
      : currentView === 'admin'
      ? preserveRolePortalSubRoute
        ? currentPath
        : `${prefix}${routeForAdminTab[adminTab]}`
      : currentView === 'player'
        ? preserveJugadorSubRoute || preserveSetmioPlayerRoute
          ? currentPath
          : isWhiteLabelPlayerPreview
            ? `${prefix}/jugador`
            : '/app'
        : currentView === 'coach'
          ? preserveCoachSubRoute
            ? currentPath
            : `${prefix}/${coachPortalSegment}`
          : publicPage === 'home'
            ? prefix
            : `${prefix}${routeForPage[publicPage]}`;
    const nextUrl = `${path}${window.location.search}${window.location.hash}`;
    if (window.location.pathname !== path) window.history.pushState({}, '', nextUrl);
  }, [isCorporateLanding, currentTenant.slug, currentTenant.type, currentUser.role, currentView, publicPage, adminTab, playerTab, authenticatedAdminEmail, selectedBookingId, isWhiteLabelPlayerPreview]);

  // Persistencia de última ruta activa para recuperación ante segundo plano
  useEffect(() => {
    saveLastActiveRoute({
      view: currentView,
      page: publicPage,
      admin: adminTab,
      player: playerTab,
      isCorporate: isCorporateLanding,
      clubSlug: currentTenant.slug,
      tenantId: currentTenant.id,
      pathname: typeof window !== 'undefined' ? window.location.pathname : undefined,
    });
  }, [currentView, publicPage, adminTab, playerTab, isCorporateLanding, currentTenant.slug, currentTenant.id]);

  // Restauración garantizada ante reanudación solo si el path actual pertenece al panel admin/privado
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleVisibility = () => {
      if (!document.hidden) {
        const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
        const isExplicitAdminPath =
          pathname === '/admin' ||
          pathname.startsWith('/admin/') ||
          pathname === '/gestion' ||
          pathname.startsWith('/gestion/') ||
          /^\/(club|p)\/[^/]+\/(admin|gestion)(\/|$)/.test(pathname);
        if (!isExplicitAdminPath) {
          return;
        }
        const savedAdmin = getSavedAdminSession();
        if (savedAdmin) {
          if (currentView !== 'admin') {
            setCurrentViewState('admin');
          }
          if (adminTab !== savedAdmin.adminTab) {
            setAdminTabState(savedAdmin.adminTab);
          }
          if (isCorporateLanding) {
            setIsCorporateLanding(false);
          }
          return;
        }
        const saved = getLastActiveRoute();
        if (saved && saved.view && saved.view !== 'public') {
          if (saved.view === 'hq' && authenticatedAdminEmail !== 'contactomafsports@gmail.com') {
            return;
          }
          if (currentView !== saved.view) {
            setCurrentViewState(saved.view);
          }
          if (saved.admin && adminTab !== saved.admin) {
            setAdminTabState(saved.admin);
          }
          if (saved.player && playerTab !== saved.player) {
            setPlayerTabState(saved.player);
          }
          if (isCorporateLanding) {
            setIsCorporateLanding(false);
          }
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pageshow', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pageshow', handleVisibility);
    };
  }, [currentView, adminTab, playerTab, isCorporateLanding, authenticatedAdminEmail]);

  const updateCurrentTenant = (updated: Partial<Tenant>) => {
    // Check if locked demo
    if (currentTenant.demo_locked && updated.type && updated.type !== currentTenant.type && currentUser.role !== 'SUPERADMIN') {
      triggerDemoToast(
        'Modificación Bloqueada',
        'Centro de Pádel San Mateo es el tenant demostración principal y su tipo PADEL_CLUB está protegido.',
        'warning'
      );
      return;
    }

    setTenants((prev) =>
      prev.map((t) => (t.id === currentTenant.id ? { ...t, ...updated } : t))
    );
  };

  const switchTenant = (tenantId: string, options?: { silent?: boolean }) => {
    const isChanged = currentTenantId !== tenantId;
    setCurrentTenantId(tenantId);
    const target = tenants.find((t) => t.id === tenantId);
    if (target) {
      // If user language is not supported by target tenant, fallback to default supported
      if (!target.supportedLanguages.includes(language)) {
        const nextLang = getClubDefaultLanguage(target);
        setLanguage(nextLang === 'sv' || nextLang === 'es-AR' ? 'es' : nextLang);
      }
    }
    if (options?.silent || !isChanged) return;
    if (typeof window !== 'undefined') {
      const shownKey = `setmio_tenant_toast_${tenantId}`;
      if (sessionStorage.getItem(shownKey)) return;
      sessionStorage.setItem(shownKey, '1');
    }
    triggerDemoToast(
      'Espacio Seleccionado',
      `Visualizando "${target?.name}" (${target?.type.replace('_', ' ')}).`,
      'info'
    );
  };

  const [plans, setPlans] = useState<Plan[]>(INITIAL_PLANS);

  const updatePlan = (planId: string, updated: Partial<Plan>) => {
    setPlans((prev) =>
      prev.map((p) => (p.id === planId ? { ...p, ...updated } : p))
    );
    triggerDemoToast(
      'Plan Global Actualizado',
      `Configuración del plan ${planId.toUpperCase()} guardada en el catálogo global de Setmio.`,
      'success'
    );
  };

  // ARQUITECTURA DINÁMICA DE MARCA BLANCA POR CLUB VS IDENTIDAD GLOBAL SETMIO PÁDEL
  // Todo el personal interno (Admin, Recepción y Profesor) ve Setmio; la marca blanca es solo para clientes/jugadores.
  useEffect(() => {
    const root = document.documentElement;
    // Comprobar si la vista activa es de Marca Blanca asignada a un Club/Entidad específica
    const isClubWhiteLabelView =
      !isCorporateLanding &&
      currentView !== 'hq' &&
      currentView !== 'admin' &&
      currentView !== 'coach' &&
      (currentView === 'player' || currentView === 'public');

    if (isClubWhiteLabelView && currentTenant?.branding) {
      // SOBRESCRITURA DE ESTILOS: El Club aplica sus colores corporativos e identidad
      const { primaryColor, secondaryColor, accentColor } = currentTenant.branding;
      root.setAttribute('data-white-label', 'true');
      root.style.setProperty('--color-primary', primaryColor || '#0B1A2D');
      root.style.setProperty('--color-secondary', secondaryColor || '#0B1A2D');
      root.style.setProperty('--color-accent', accentColor || '#B7F229');
      root.style.setProperty('--color-background', '#FFFFFF');
      root.style.setProperty('--color-foreground', secondaryColor || '#0B1A2D');
    } else {
      // IDENTIDAD GLOBAL OFICIAL SETMIO PÁDEL (image_16.png)
      // Azul Profundo (#0B1A2D), Violeta SaaS (#8B5CF6) y Verde Lima (#87F229)
      root.setAttribute('data-white-label', 'false');
      root.style.setProperty('--color-primary', '#8B5CF6'); // Violeta corporativo
      root.style.setProperty('--color-secondary', '#0B1A2D'); // Azul profundo
      root.style.setProperty('--color-accent', '#87F229'); // Verde lima deportivo
      root.style.setProperty('--color-background', '#0B1A2D');
      root.style.setProperty('--color-foreground', '#FFFFFF');
    }
  }, [isCorporateLanding, currentView, currentUser.role, currentTenant?.branding]);

  const resolveProfileRole = (rawRole?: string | null, email?: string | null): UserRole => {
    const cleanEmail = (email || '').trim().toLowerCase();
    const normalized = (rawRole || '').trim().toLowerCase();

    if (cleanEmail === 'contactomafsports@gmail.com') {
      return 'SUPERADMIN';
    }
    if (normalized === 'superadmin' || normalized === 'super_admin') {
      return 'PLAYER';
    }
    if (normalized === 'tenant_owner' || normalized === 'owner') return 'TENANT_OWNER';
    if (
      normalized === 'admin' ||
      normalized === 'club_admin' ||
      normalized === 'tenant_admin'
    ) {
      return 'TENANT_ADMIN';
    }
    if (normalized === 'reception' || normalized === 'recepcion') return 'RECEPTION';
    if (normalized === 'coach' || normalized === 'profesor') return 'COACH';
    if (normalized === 'academy_manager') return 'ACADEMY_MANAGER';
    if (normalized === 'tournament_organizer') return 'TOURNAMENT_ORGANIZER';
    if (normalized === 'store_manager') return 'STORE_MANAGER';
    if (normalized === 'team_manager') return 'TEAM_MANAGER';
    if (normalized === 'professional_player' || normalized === 'pro_player') {
      return 'PROFESSIONAL_PLAYER';
    }
    if (normalized === 'parent_or_guardian') return 'PARENT_OR_GUARDIAN';
    if (normalized === 'staff') return 'STAFF';
    return 'PLAYER';
  };

  const applyAuthenticatedProfile = useCallback(
    (params: {
      userId: string;
      email: string;
      fullName?: string | null;
      role?: string | null;
      sedeId?: string | null;
      navigateToView?: boolean;
    }) => {
      const cleanEmail = params.email.trim().toLowerCase();
      const resolvedRole = resolveProfileRole(params.role, cleanEmail);
      const fallbackProfile = ROLE_PROFILES[resolvedRole] || ROLE_PROFILES.PLAYER;

      setCurrentUser({
        id: params.userId,
        name: params.fullName?.trim() || fallbackProfile.name,
        email: cleanEmail || fallbackProfile.email,
        role: resolvedRole,
        avatarUrl: fallbackProfile.avatarUrl,
        playLevel: fallbackProfile.playLevel,
      });

      if (params.sedeId) {
        const matchedVenue = INITIAL_VENUES.find((v) => v.id === params.sedeId);
        if (matchedVenue) {
          setSelectedVenueId(matchedVenue.id);
        }
        const matchedTenant = tenants.find((t) => t.id === params.sedeId || t.slug === params.sedeId);
        if (matchedTenant) {
          setCurrentTenantId(matchedTenant.id);
        }
      }

      if (params.navigateToView !== false) {
        setIsCorporateLanding(false);
        setIsWhiteLabelPlayerPreview(false);

        if (resolvedRole === 'SUPERADMIN') {
          clearAdminSession();
          setCurrentViewState('hq');
        } else if (resolvedRole === 'PLAYER' || resolvedRole === 'PARENT_OR_GUARDIAN') {
          clearAdminSession();
          setCurrentViewState('player');
        } else if (resolvedRole === 'COACH') {
          clearAdminSession();
          setCurrentViewState('coach');
        } else {
          if (resolvedRole === 'PROFESSIONAL_PLAYER') {
            const proTenant =
              tenants.find((t) => t.type === 'PRO_PLAYER') ||
              tenants.find((t) => t.id === 'tenant-martin-pro');
            if (proTenant) setCurrentTenantId(proTenant.id);
          }
          setAdminTabState('dashboard');
          setCurrentViewState('admin');
        }
      }

      return resolvedRole;
    },
    [tenants, setSelectedVenueId]
  );

  // Hydrate Supabase session on startup if a real authenticated session already exists
  useEffect(() => {
    const sb = supabase;
    if (!isSupabaseConfigured || !sb) {
      setAuthSessionChecked(true);
      setHasSupabaseSession(false);
      setAuthenticatedAdminEmail(null);
      return;
    }
    let isMounted = true;

    const syncFromUser = async (
      user: { id: string; email?: string; user_metadata?: Record<string, unknown> } | null,
      navigateIfHqPath: boolean
    ) => {
      if (!isMounted) return;
      if (!user) {
        setHasSupabaseSession(false);
        setAuthenticatedAdminEmail(null);
        setAuthSessionChecked(true);
        return;
      }

      const cleanEmail = (user.email || '').trim().toLowerCase();
      const isVerifiedAdmin = cleanEmail === 'contactomafsports@gmail.com';
      setHasSupabaseSession(true);
      setAuthenticatedAdminEmail(isVerifiedAdmin ? cleanEmail : null);

      const { data: profileData, error: profileError } = await sb
        .from('profiles')
        .select('role, sede_id, full_name')
        .eq('id', user.id)
        .single();

      if (profileError && !isVerifiedAdmin) {
        console.error('Error al obtener perfil:', profileError);
      }

      if (!isMounted) return;
      const resolvedRole = applyAuthenticatedProfile({
        userId: user.id,
        email: cleanEmail,
        fullName:
          (profileData?.full_name as string | undefined) ||
          (typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : undefined),
        role:
          (profileData?.role as string | undefined) ||
          (typeof user.user_metadata?.role === 'string' ? user.user_metadata.role : undefined),
        sedeId: profileData?.sede_id as string | undefined,
        navigateToView: false,
      });

      if (
        navigateIfHqPath &&
        resolvedRole === 'SUPERADMIN' &&
        isVerifiedAdmin &&
        typeof window !== 'undefined' &&
        (/^\/(hq|superadmin)(\/|$)/.test(window.location.pathname) ||
          /^\/(p|club)\/[^/]+\/(hq|superadmin)(\/|$)/.test(window.location.pathname))
      ) {
        setIsCorporateLanding(false);
        setCurrentViewState('hq');
      }
      setAuthSessionChecked(true);
    };

    const hydrateSession = async () => {
      try {
        if (
          initialRecovery.tokenHash &&
          initialRecovery.hasRecoveryType &&
          !recoveryTokenVerifiedRef.current
        ) {
          recoveryTokenVerifiedRef.current = true;
          const { data: otpData, error: otpError } = await sb.auth.verifyOtp({
            token_hash: initialRecovery.tokenHash,
            type: 'recovery',
          });
          cleanRecoveryUrlPath();
          if (otpError || !otpData.session?.user) {
            isPasswordRecoveryRef.current = false;
            setIsPasswordRecovery(false);
            setPasswordRecoveryError(DEFAULT_RECOVERY_EXPIRED_MSG);
            setHasSupabaseSession(false);
            setAuthenticatedAdminEmail(null);
            setAuthSessionChecked(true);
            return;
          }
          isPasswordRecoveryRef.current = true;
          setIsPasswordRecovery(true);
          setPasswordRecoveryError(null);
          setIsCorporateLanding(true);
          setCurrentViewState('public');
          setPublicPageState('reset_password');
          await syncFromUser(otpData.session.user, false);
          return;
        }

        const { data, error } = await sb.auth.getSession();
        if (error && isPasswordRecoveryRef.current) {
          isPasswordRecoveryRef.current = false;
          setIsPasswordRecovery(false);
          setPasswordRecoveryError(DEFAULT_RECOVERY_EXPIRED_MSG);
          cleanRecoveryUrlPath();
          setHasSupabaseSession(false);
          setAuthenticatedAdminEmail(null);
          setAuthSessionChecked(true);
          return;
        }
        if (data.session?.user && isPasswordRecoveryRef.current) {
          setIsCorporateLanding(true);
          setCurrentViewState('public');
          setPublicPageState('reset_password');
          cleanRecoveryUrlPath();
          await syncFromUser(data.session.user, false);
          return;
        }
        if (!data.session?.user && isPasswordRecoveryRef.current) {
          isPasswordRecoveryRef.current = false;
          setIsPasswordRecovery(false);
          setPasswordRecoveryError(DEFAULT_RECOVERY_EXPIRED_MSG);
          cleanRecoveryUrlPath();
          setHasSupabaseSession(false);
          setAuthenticatedAdminEmail(null);
          setAuthSessionChecked(true);
          return;
        }
        await syncFromUser(data.session?.user ?? null, true);
      } catch (err) {
        console.error('Error al restaurar sesión de Supabase:', err);
        if (isMounted) {
          if (isPasswordRecoveryRef.current) {
            isPasswordRecoveryRef.current = false;
            setIsPasswordRecovery(false);
            setPasswordRecoveryError(DEFAULT_RECOVERY_EXPIRED_MSG);
            cleanRecoveryUrlPath();
          }
          setHasSupabaseSession(false);
          setAuthenticatedAdminEmail(null);
          setAuthSessionChecked(true);
        }
      }
    };

    void hydrateSession();

    const { data: authListener } = sb.auth.onAuthStateChange((event, session) => {
      if (!isMounted) return;
      if (event === 'PASSWORD_RECOVERY') {
        isPasswordRecoveryRef.current = true;
        setIsPasswordRecovery(true);
        setPasswordRecoveryError(null);
        setIsCorporateLanding(true);
        setCurrentViewState('public');
        setPublicPageState('reset_password');
        cleanRecoveryUrlPath();
        void syncFromUser(session?.user ?? null, false);
        return;
      }
      if (event === 'SIGNED_OUT') {
        isPasswordRecoveryRef.current = false;
        setIsPasswordRecovery(false);
        setHasSupabaseSession(false);
        setAuthenticatedAdminEmail(null);
        clearAdminSession();
        setCurrentUser(ROLE_PROFILES.PLAYER);
        setAuthSessionChecked(true);
        return;
      }
      if (!session?.user) {
        if (isPasswordRecoveryRef.current) {
          return;
        }
        setHasSupabaseSession(false);
        setAuthenticatedAdminEmail(null);
        setAuthSessionChecked(true);
        return;
      }
      void syncFromUser(session.user, false);
    });

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [applyAuthenticatedProfile]);

  const requestPasswordReset = async (
    email: string
  ): Promise<{ success: boolean; error?: string }> => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return { success: false, error: 'Introduce un correo electrónico válido.' };
    }
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        error: 'El envío de correos de recuperación requiere Supabase Auth configurado.',
      };
    }
    try {
      const redirectTo =
        typeof window !== 'undefined'
          ? `${window.location.origin}/nueva-contrasena`
          : undefined;
      const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo,
      });
      if (error) {
        const msg = (error.message || '').toLowerCase();
        if (error.status === 429 || msg.includes('rate limit') || msg.includes('security purposes')) {
          return {
            success: false,
            error: 'Has solicitado varios correos seguidos. Espera un minuto antes de volver a intentarlo.',
          };
        }
        if (msg.includes('invalid') && msg.includes('email')) {
          return { success: false, error: 'Introduce un correo electrónico válido.' };
        }
        return {
          success: false,
          error: 'No se pudo enviar el correo de recuperación en este momento. Inténtalo de nuevo.',
        };
      }
      return { success: true };
    } catch {
      return {
        success: false,
        error: 'No se pudo conectar con Supabase Auth. Inténtalo de nuevo.',
      };
    }
  };

  const updatePasswordAndEnter = async (
    newPassword: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!newPassword || newPassword.length < 6) {
      return {
        success: false,
        error: 'La nueva contraseña debe tener al menos 6 caracteres.',
      };
    }
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        error: 'No se pudo conectar con Supabase Auth.',
      };
    }
    try {
      const { data, error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) {
        const msg = (error.message || '').toLowerCase();
        if (
          msg.includes('auth session missing') ||
          msg.includes('session_not_found') ||
          msg.includes('session expired') ||
          msg.includes('not logged in') ||
          msg.includes('jwt')
        ) {
          isPasswordRecoveryRef.current = false;
          setIsPasswordRecovery(false);
          setPasswordRecoveryError(DEFAULT_RECOVERY_EXPIRED_MSG);
          return { success: false, error: DEFAULT_RECOVERY_EXPIRED_MSG };
        }
        if (msg.includes('different from the old') || msg.includes('same password')) {
          return {
            success: false,
            error: 'La nueva contraseña debe ser diferente de la anterior.',
          };
        }
        if (msg.includes('at least') || msg.includes('weak')) {
          return {
            success: false,
            error: 'Elige una contraseña más segura (al menos 6 caracteres).',
          };
        }
        return {
          success: false,
          error: 'No se pudo guardar la nueva contraseña. Inténtalo de nuevo.',
        };
      }

      const activeUser = data.user ?? (await supabase.auth.getUser()).data.user;
      if (!activeUser) {
        isPasswordRecoveryRef.current = false;
        setIsPasswordRecovery(false);
        setPasswordRecoveryError(DEFAULT_RECOVERY_EXPIRED_MSG);
        return { success: false, error: DEFAULT_RECOVERY_EXPIRED_MSG };
      }

      const userEmail = (activeUser.email || '').trim().toLowerCase();
      const isAdmin = userEmail === 'contactomafsports@gmail.com';
      isPasswordRecoveryRef.current = false;
      setIsPasswordRecovery(false);
      setPasswordRecoveryError(null);
      setHasSupabaseSession(true);
      setAuthenticatedAdminEmail(isAdmin ? userEmail : null);
      setAuthSessionChecked(true);
      cleanRecoveryUrlPath();

      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('role, sede_id, full_name')
        .eq('id', activeUser.id)
        .single();

      if (profileError && !isAdmin) {
        console.error('Error al obtener perfil:', profileError);
      }

      applyAuthenticatedProfile({
        userId: activeUser.id,
        email: userEmail,
        fullName:
          (profileData?.full_name as string | undefined) ||
          (typeof activeUser.user_metadata?.full_name === 'string'
            ? activeUser.user_metadata.full_name
            : undefined),
        role: isAdmin
          ? 'superadmin'
          : (profileData?.role as string | undefined) ||
            (typeof activeUser.user_metadata?.role === 'string'
              ? activeUser.user_metadata.role
              : 'player'),
        sedeId: profileData?.sede_id as string | undefined,
        navigateToView: true,
      });

      triggerDemoToast(
        'Contraseña actualizada',
        'Has guardado tu nueva contraseña y tu sesión ya está activa.',
        'success'
      );
      return { success: true };
    } catch {
      return {
        success: false,
        error: 'No se pudo actualizar la contraseña. Inténtalo de nuevo.',
      };
    }
  };

  const loginUser = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    const trimmedEmail = email.trim();
    const cleanEmail = trimmedEmail.toLowerCase();

    try {
      if (isSupabaseConfigured && supabase) {
        // 1. Autenticar con Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });

        if (authError) throw authError;

        if (authData.user) {
          const userEmail = (authData.user.email || cleanEmail).trim().toLowerCase();
          const isAdmin = userEmail === 'contactomafsports@gmail.com';
          setHasSupabaseSession(true);
          setAuthenticatedAdminEmail(isAdmin ? userEmail : null);
          setAuthSessionChecked(true);

          // 2. Consultar el perfil y rol en la tabla public.profiles
          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('role, sede_id, full_name')
            .eq('id', authData.user.id)
            .single();

          if (profileError && !isAdmin) {
            console.error('Error al obtener perfil:', profileError);
          }

          // 3. Establecer el rol en el estado global de la app
          const resolvedRole = applyAuthenticatedProfile({
            userId: authData.user.id,
            email: userEmail,
            fullName: profileData?.full_name || authData.user.user_metadata?.full_name,
            role: isAdmin ? 'superadmin' : (profileData?.role || authData.user.user_metadata?.role || 'player'),
            sedeId: profileData?.sede_id,
            navigateToView: true,
          });

          if (resolvedRole === 'SUPERADMIN' && isAdmin) {
            triggerDemoToast(
              'Superadministrador Setmio HQ',
              `Acceso verificado para ${userEmail}.`,
              'success'
            );
          } else {
            triggerDemoToast(
              'Sesión iniciada',
              `Bienvenido ${profileData?.full_name || authData.user.email || 'de nuevo'} a Setmio.`,
              'success'
            );
          }
          return { success: true };
        }
      }

      if (cleanEmail === 'contactomafsports@gmail.com') {
        const msg =
          'No se pudo conectar con Supabase Auth: faltan las variables públicas NEXT_PUBLIC_SUPABASE_URL / VITE_SUPABASE_URL o ANON_KEY.';
        triggerDemoToast('Error de Autenticación', msg, 'warning');
        return { success: false, error: msg };
      }

      // Fallback local cuando Supabase no está configurado en variables de entorno para cuentas demo no-admin
      const matchedDemoProfile = Object.values(ROLE_PROFILES).find(
        (p) => p.role !== 'SUPERADMIN' && p.email.toLowerCase() === cleanEmail
      );

      if (matchedDemoProfile) {
        applyAuthenticatedProfile({
          userId: matchedDemoProfile.id,
          email: matchedDemoProfile.email,
          fullName: matchedDemoProfile.name,
          role: matchedDemoProfile.role,
          navigateToView: true,
        });
        triggerDemoToast(
          'Bienvenido a Setmio',
          `Sesión iniciada como ${matchedDemoProfile.name}.`,
          'success'
        );
        return { success: true };
      }

      applyAuthenticatedProfile({
        userId: `user-${Date.now()}`,
        email: cleanEmail,
        fullName: cleanEmail.split('@')[0] || 'Jugador Setmio',
        role: 'player',
        navigateToView: true,
      });
      triggerDemoToast(
        'Bienvenido a Setmio',
        `Has iniciado sesión en ${currentTenant.name}.`,
        'success'
      );
      return { success: true };
    } catch (error: unknown) {
      const rawMsg =
        error instanceof Error
          ? error.message
          : typeof error === 'object' && error !== null && 'message' in error
          ? String((error as { message?: unknown }).message || '')
          : typeof error === 'object' && error !== null && 'error_description' in error
          ? String((error as { error_description?: unknown }).error_description || '')
          : '';
      const errorMessage = rawMsg.toLowerCase().includes('invalid login credentials')
        ? 'Correo o contraseña incorrectos en Supabase Auth.'
        : rawMsg || 'No se pudo completar el inicio de sesión.';
      console.error('Error en el inicio de sesión:', errorMessage);
      triggerDemoToast('Error de Autenticación', errorMessage, 'warning');
      return { success: false, error: errorMessage };
    }
  };

  const switchUserRole = (role: UserRole) => {
    if (role === 'SUPERADMIN' && authenticatedAdminEmail !== 'contactomafsports@gmail.com') {
      return;
    }
    const profile =
      role === 'COACH' && currentTenant.type === 'COACH'
        ? INDEPENDENT_COACH_PROFILE
        : ROLE_PROFILES[role] || ROLE_PROFILES.PLAYER;
    setCurrentUser(profile);
    setIsCorporateLanding(false);
    setSelectedBookingId(null);
    setSelectedCustomerId(null);
    setIsAdminPanelOpen(false);
    setIsAdminAiChatOpen(false);

    if (currentTenant.type === 'PADEL_CLUB') {
      if (role === 'RECEPTION' || role === 'STAFF') saveDemoClubRole('reception');
      else if (role === 'COACH') saveDemoClubRole('coach');
      else if (role === 'PLAYER') saveDemoClubRole('player');
      else saveDemoClubRole('admin');
    } else {
      saveDemoClubRole(null);
    }

    // Push canonical route synchronously before switching view so mounted portals never parse a stale path
    const rolePrefix =
      currentTenant.type === 'PADEL_CLUB'
        ? `/club/${currentTenant.slug}`
        : `/p/${currentTenant.slug}`;
    const pushRouteSync = (nextPath: string) => {
      if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
        window.history.pushState({}, '', `${nextPath}${window.location.search}${window.location.hash}`);
      }
    };

    // Auto navigate to relevant view based on role (always lands on that role's home)
    if (role === 'SUPERADMIN') {
      clearAdminSession();
      pushRouteSync('/hq');
      setCurrentViewState('hq');
    } else if (role === 'PLAYER' || role === 'PARENT_OR_GUARDIAN') {
      clearAdminSession();
      pushRouteSync(isWhiteLabelPlayerPreview ? `${rolePrefix}/jugador` : '/app');
      setCurrentViewState('player');
    } else if (role === 'COACH') {
      clearAdminSession();
      pushRouteSync(`${rolePrefix}/profesor`);
      setCurrentViewState('coach');
    } else if (role === 'PROFESSIONAL_PLAYER') {
      const proTenant = tenants.find((t) => t.type === 'PRO_PLAYER') || tenants.find((t) => t.id === 'tenant-martin-pro');
      if (proTenant) {
        setCurrentTenantId(proTenant.id);
        pushRouteSync(`/p/${proTenant.slug}/gestion`);
      }
      setAdminTabState('dashboard');
      setCurrentViewState('admin');
    } else {
      setAdminTabState(role === 'TOURNAMENT_ORGANIZER' ? 'tournaments' : 'dashboard');
      pushRouteSync(role === 'TOURNAMENT_ORGANIZER' ? `${rolePrefix}/gestion/competiciones` : `${rolePrefix}/gestion`);
      setCurrentViewState('admin');
    }

    triggerDemoToast(
      `Perfil Activo: ${role}`,
      `Sesión cambiada a ${profile.name} con permisos contextuales.`,
      'info'
    );
  };

  const logoutOrExitDemo = () => {
    clearAdminSession();
    saveDemoClubRole(null);
    try {
      localStorage.removeItem(LAST_ACTIVE_ROUTE_KEY);
    } catch {}
    setHasSupabaseSession(false);
    setAuthenticatedAdminEmail(null);
    if (isSupabaseConfigured && supabase) {
      supabase.auth.signOut().catch((err) => {
        console.warn('Error closing Supabase session:', err);
      });
    }
    setCurrentUser(ROLE_PROFILES.PLAYER);
    setCurrentViewState('public');
    setPublicPage('home');
    setIsCorporateLanding(true);
    setCart([]);
    setSelectedCourtsForBooking([]);
    triggerDemoToast(
      t('auth.sessionClosed', 'Sesión Cerrada'),
      t('auth.exitDemoNotice', 'Has salido del modo demostración o sesión activa hacia la portada pública.'),
      'info'
    );
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const isSuperadmin =
    currentUser.role === 'SUPERADMIN' &&
    authenticatedAdminEmail === 'contactomafsports@gmail.com';

  const getAccessibleVenues = useCallback((): ClubVenue[] => {
    const scope = currentUser.assignedVenueIds;
    if (
      currentUser.role === 'SUPERADMIN' ||
      currentUser.role === 'TENANT_OWNER' ||
      currentUser.role === 'TENANT_ADMIN' ||
      !Array.isArray(scope) ||
      scope.length === 0 ||
      scope.includes('all')
    ) {
      return venues;
    }
    const allowedConcrete = venues.filter((v) => v.id !== 'all' && scope.includes(v.id));
    if (allowedConcrete.length <= 1) {
      return allowedConcrete.length > 0 ? allowedConcrete : [primaryActiveVenue];
    }
    return [
      ...(venues.find((v) => v.id === 'all') ? [venues.find((v) => v.id === 'all')!] : []),
      ...allowedConcrete,
    ];
  }, [currentUser.assignedVenueIds, currentUser.role, primaryActiveVenue, venues]);

  const setUserAssignedVenues = useCallback(
    (venueIds: string[]) => {
      const normalized = venueIds.length === 0 ? ['all'] : venueIds;
      setCurrentUser((prev) => ({
        ...prev,
        assignedVenueIds: normalized,
      }));
      if (
        !normalized.includes('all') &&
        selectedVenueId !== 'all' &&
        !normalized.includes(selectedVenueId) &&
        normalized[0]
      ) {
        setSelectedVenueId(normalized[0]);
      }
    },
    [selectedVenueId, setSelectedVenueId]
  );

  // Permission check helper (global role + assigned venue scope)
  const can = (action: PermissionAction, targetVenueId?: string): PermissionCheckResult => {
    return checkPermission(
      currentUser.role,
      action,
      currentTenant.type,
      currentTenant.planId,
      currentTenant.demo_locked || false,
      currentUser.assignedVenueIds,
      targetVenueId
    );
  };

  // Domain Business State
  const stripCentralLabel = (val?: string) =>
    (val || '')
      .replace(/Sede Central\s*·\s*/gi, 'Sede Narón · ')
      .replace(/\s*\(Central\)/gi, '')
      .replace(/Central Panorámica/gi, 'Panorámica WPT')
      .replace(/Compostela Central/gi, 'Compostela Pro')
      .replace(/Rías Baixas Central/gi, 'Rías Baixas Pro')
      .replace(/Pista 1 Central\b/gi, 'Pista 1 — Panorámica WPT');

  const [courts, setCourts] = useState<Court[]>(() => {
    const loaded = readDemoState<Court[]>('setmio_demo_courts_v3', INITIAL_COURTS);
    if (!Array.isArray(loaded) || loaded.length === 0) return INITIAL_COURTS;
    const existingIds = new Set(loaded.map((c) => c.id));
    const missingInitial = INITIAL_COURTS.filter((c) => !existingIds.has(c.id));
    const normalizedLoaded = loaded.map((c) => {
      const fallback = INITIAL_COURTS.find((ic) => ic.id === c.id);
      const nextName = stripCentralLabel(c.name) || fallback?.name || c.name;
      const nextVenueName = stripCentralLabel(c.venueName) || fallback?.venueName;
      if (c.venueId) return { ...c, name: nextName, venueName: nextVenueName };
      return fallback
        ? { ...c, name: nextName, venueId: fallback.venueId, venueName: fallback.venueName }
        : { ...c, name: nextName, venueId: 'venue-san-mateo' };
    });
    return missingInitial.length > 0 ? [...normalizedLoaded, ...missingInitial] : normalizedLoaded;
  });
  const [bookings, setBookings] = useState<Booking[]>(() => {
    const todayIso = getTodayIso();
    const nowMs = Date.now();
    const loaded = readDemoState<Booking[]>('setmio_demo_bookings_v4', INITIAL_BOOKINGS);
    if (!Array.isArray(loaded) || loaded.length === 0) return INITIAL_BOOKINGS;
    const sanitizeBooking = (b: Booking): Booking => ({
      ...b,
      venueName: b.venueName ? stripCentralLabel(b.venueName) : b.venueName,
      venueShortName: b.venueShortName ? stripCentralLabel(b.venueShortName) : b.venueShortName,
      courtName: stripCentralLabel(b.courtName),
    });
    const cleanLoaded = loaded.map(sanitizeBooking);
    const hasTodayBooking = cleanLoaded.some(
      (b) => b.status !== 'canceled' && (b.startTime || '').slice(0, 10) === todayIso
    );
    const seededIds = new Set(INITIAL_BOOKINGS.map((b) => b.id));
    if (!hasTodayBooking) {
      const customUserBookings = cleanLoaded.filter((b) => !seededIds.has(b.id));
      return [...customUserBookings, ...INITIAL_BOOKINGS];
    }
    const freshLiveSeed = INITIAL_BOOKINGS.filter((b) => b.id.startsWith('b-live-'));
    const freshLiveById = new Map(freshLiveSeed.map((b) => [b.id, b]));
    const freshAiSeed = INITIAL_BOOKINGS.filter((b) => b.id.startsWith('b-ai-'));
    const freshAiById = new Map(freshAiSeed.map((b) => [b.id, b]));
    const hasStaleLive = freshLiveSeed.some((sl) => {
      const existing = cleanLoaded.find((b) => b.id === sl.id);
      if (!existing) return true;
      if ((existing.startTime || '').slice(0, 10) !== todayIso) return true;
      return resolveBookingStatus(existing, nowMs).code !== 'in_progress';
    });
    const hasMissingOrStaleAi = freshAiSeed.some((ai) => {
      const existing = cleanLoaded.find((b) => b.id === ai.id);
      if (!existing) return true;
      return (existing.startTime || '').slice(0, 10) !== (ai.startTime || '').slice(0, 10);
    });
    if (!hasStaleLive && !hasMissingOrStaleAi) return cleanLoaded;
    const merged = cleanLoaded.map((b) => {
      const freshLive = freshLiveById.get(b.id);
      if (freshLive) {
        return {
          ...b,
          startTime: freshLive.startTime,
          endTime: freshLive.endTime,
          status: freshLive.status,
        };
      }
      const freshAi = freshAiById.get(b.id);
      if (freshAi && (b.startTime || '').slice(0, 10) !== (freshAi.startTime || '').slice(0, 10)) {
        return {
          ...b,
          startTime: freshAi.startTime,
          endTime: freshAi.endTime,
          status: freshAi.status,
        };
      }
      return b;
    });
    const existingIds = new Set(merged.map((b) => b.id));
    const missingLive = freshLiveSeed.filter((sl) => !existingIds.has(sl.id));
    const withLive = missingLive.length > 0 ? [...merged, ...missingLive] : merged;
    const overlapsExisting = (candidate: Booking, list: Booking[]) => {
      const cStart = new Date(candidate.startTime).getTime();
      const cEnd = new Date(candidate.endTime).getTime();
      return list.some((b) => {
        if (b.status === 'canceled' || b.courtId !== candidate.courtId) return false;
        const bStart = new Date(b.startTime).getTime();
        const bEnd = new Date(b.endTime).getTime();
        return cStart < bEnd && cEnd > bStart;
      });
    };
    const missingAi = freshAiSeed.filter(
      (ai) => !existingIds.has(ai.id) && !overlapsExisting(ai, withLive)
    );
    return missingAi.length > 0 ? [...withLive, ...missingAi] : withLive;
  });
  const [openMatches, setOpenMatches] = useState<OpenMatch[]>(() => {
    const freshSeed = buildInitialOpenMatches();
    const freshById = new Map(freshSeed.map((m) => [m.id, m]));
    const loaded = readDemoState<OpenMatch[]>('setmio_demo_matches_v5', freshSeed);
    if (!Array.isArray(loaded) || loaded.length === 0) {
      return freshSeed;
    }
    const todayIso = getTodayIso();
    const now = new Date();
    const nowHm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const isAnySeededMatchExpired = freshSeed.some((sm) => {
      if (sm.status === 'full' && sm.id === 'match-112') return false;
      const existing = loaded.find((lm) => lm.id === sm.id);
      if (!existing) return true;
      const eDate = (existing.startTime || '').slice(0, 10);
      if (eDate < todayIso) return true;
      if (eDate === todayIso && (existing.startTime || '').includes('T')) {
        const eHm = existing.startTime.replace('Z', '').split('T')[1]?.slice(0, 5) || '23:59';
        if (eHm < nowHm) return true;
      }
      return false;
    });

    if (!isAnySeededMatchExpired) {
      return loaded.map((m) => ({
        ...m,
        venueId: m.venueId || freshById.get(m.id)?.venueId,
        courtName: stripCentralLabel(m.courtName),
      }));
    }

    const customUserMatches = loaded
      .filter((m) => !freshById.has(m.id))
      .map((m) => ({ ...m, courtName: stripCentralLabel(m.courtName) }));
    return [...customUserMatches, ...freshSeed];
  });
  const [coaches] = useState<Coach[]>(INITIAL_COACHES);
  const [academyGroups] = useState<AcademyGroup[]>(INITIAL_ACADEMY_GROUPS);
  const [tournaments, setTournaments] = useState<Tournament[]>(() => {
    const freshSeed = buildInitialTournaments();
    const freshById = new Map(freshSeed.map((t) => [t.id, t]));
    const loaded = readDemoState<Tournament[]>('setmio_demo_tournaments_v6', freshSeed);
    const todayIso = getTodayIso();
    let storedSeedDate: string | null = null;
    try {
      storedSeedDate = typeof window !== 'undefined' ? window.localStorage.getItem('setmio_demo_tournaments_seed_date_v6') : null;
    } catch {
      storedSeedDate = null;
    }

    if (!Array.isArray(loaded) || loaded.length === 0) {
      try {
        if (typeof window !== 'undefined') window.localStorage.setItem('setmio_demo_tournaments_seed_date_v6', todayIso);
      } catch {
        // ignore storage errors
      }
      return freshSeed;
    }

    const nowMs = Date.now();
    const isSeedStale =
      storedSeedDate !== todayIso ||
      freshSeed.some((st) => {
        const existing = loaded.find((lt) => lt.id === st.id);
        if (!existing) return true;
        if (st.status === 'registration_open' && (existing.registrationDeadline || '').slice(0, 10) <= todayIso) {
          return true;
        }
        const durationMs =
          (st.format === 'mexicano' || st.format === 'pozo' || st.format === 'americano' ? 35 : 75) *
          60_000;
        const hasExpiredLiveMatch = (existing.brackets || []).some((m) => {
          if (m.status !== 'live' || !m.scheduledAt) return false;
          const startMs = new Date(m.scheduledAt).getTime();
          return Number.isFinite(startMs) && nowMs >= startMs + durationMs;
        });
        return hasExpiredLiveMatch;
      });

    try {
      if (typeof window !== 'undefined') window.localStorage.setItem('setmio_demo_tournaments_seed_date_v6', todayIso);
    } catch {
      // ignore storage errors
    }

    if (!isSeedStale) {
      return loaded;
    }

    const customUserTournaments = loaded.filter((t) => !freshById.has(t.id));
    return [...customUserTournaments, ...freshSeed];
  });
  const [rankings, setRankings] = useState<ClubRanking[]>(() => readDemoState('setmio_demo_rankings_v4', INITIAL_RANKINGS));
  const [playerGroups, setPlayerGroups] = useState<PlayerGroup[]>(() => {
    const loaded = readDemoState('setmio_demo_player_groups_v4', INITIAL_PLAYER_GROUPS);
    if (!Array.isArray(loaded) || loaded.length === 0) return INITIAL_PLAYER_GROUPS;
    return loaded.map((g) => ({
      ...g,
      memberCount: Array.isArray(g.playerNames) ? g.playerNames.length : 0,
    }));
  });
  const [groupConvocatorias, setGroupConvocatorias] = useState<PlayerGroupConvocatoria[]>(() => {
    const validGroupIds = new Set(playerGroups.map((g) => g.id));
    const loaded = readDemoState('setmio_demo_group_convocatorias_v3', INITIAL_GROUP_CONVOCATORIAS);
    if (!Array.isArray(loaded) || loaded.length === 0) {
      return INITIAL_GROUP_CONVOCATORIAS.filter((c) => validGroupIds.has(c.groupId));
    }
    const loadedIds = new Set(loaded.map((c) => c.id));
    const missingSeed = INITIAL_GROUP_CONVOCATORIAS.filter(
      (c) => !loadedIds.has(c.id) && validGroupIds.has(c.groupId)
    );
    const merged = missingSeed.length > 0 ? [...loaded, ...missingSeed] : loaded;
    return merged.filter((c) => validGroupIds.has(c.groupId));
  });
  const [products, setProducts] = useState<Product[]>(() => readDemoState('setmio_demo_shop_products_v2', INITIAL_PRODUCTS));
  useEffect(() => saveDemoState('setmio_demo_shop_products_v2', products), [products]);

  const addProduct = useCallback(
    (productData: Omit<Product, 'id' | 'tenantId'>): Product => {
      const created: Product = {
        ...productData,
        id: `prod-${Date.now()}`,
        tenantId: currentTenant.id,
      };
      setProducts((prev) => [created, ...prev]);
      triggerDemoToast('Producto añadido', `"${created.name}" añadido al catálogo de tienda.`, 'success');
      return created;
    },
    [currentTenant.id, triggerDemoToast]
  );

  const updateProduct = useCallback(
    (productId: string, updates: Partial<Product>) => {
      setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, ...updates } : p)));
      triggerDemoToast('Producto actualizado', 'Cambios guardados en el catálogo.', 'success');
    },
    [triggerDemoToast]
  );

  const decrementProductStock = useCallback(
    (productId: string, qty: number, venueId?: string) => {
      if (qty <= 0) return;
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          const currentMap = buildProductVenueStockMap(p);
          if (venueId && venueId !== 'all') {
            const currentInVenue = currentMap[venueId] ?? 0;
            const nextInVenue = Math.max(0, currentInVenue - qty);
            const nextMap = { ...currentMap, [venueId]: nextInVenue };
            const deducted = Math.max(0, currentInVenue - nextInVenue);
            const nextTotal = Math.max(0, (Number(p.stock) || 0) - deducted);
            return {
              ...p,
              stock: nextTotal,
              venueStock: nextMap,
            };
          }
          return {
            ...p,
            stock: Math.max(0, (Number(p.stock) || 0) - qty),
          };
        })
      );
    },
    []
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      triggerDemoToast('Producto eliminado', 'Artículo retirado del catálogo.', 'info');
    },
    [triggerDemoToast]
  );

  const [blogPosts] = useState<BlogPost[]>(INITIAL_BLOG_POSTS);
  const [pageBlocks, setPageBlocks] = useState<PageBlock[]>(() => readDemoState('setmio_demo_page_blocks_v2', INITIAL_PAGE_BLOCKS));
  const [smartDevices, setSmartDevices] = useState<SmartCourtDevice[]>(INITIAL_SMART_DEVICES);
  const [cafeProducts, setCafeProducts] = useState<CafeProduct[]>(() =>
    readDemoState('setmio_demo_cafe_v3', INITIAL_CAFE_PRODUCTS)
  );
  const [posTransactions, setPosTransactions] = useState<POSTransactionItem[]>(() => {
    const todayIso = getTodayIso();
    const now = new Date();
    const nowHm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const loaded = readDemoState('setmio_demo_pos_transactions_v5', INITIAL_POS_TRANSACTIONS);
    if (!Array.isArray(loaded) || loaded.length === 0) return INITIAL_POS_TRANSACTIONS;
    const hasStaleOrFutureHoy = loaded.some(
      (tx) => tx.date === 'Hoy' && (tx.dateIso !== todayIso || (tx.time || '00:00') > nowHm)
    );
    if (!hasStaleOrFutureHoy) return loaded;
    const seedIds = new Set(INITIAL_POS_TRANSACTIONS.map((tx) => tx.id));
    const customTx = loaded.filter((tx) => !seedIds.has(tx.id));
    return [...customTx, ...INITIAL_POS_TRANSACTIONS];
  });
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>(INITIAL_AUDIT_LOGS);

  // E-commerce Cart
  const [cart, setCart] = useState<CartItem[]>(() => readDemoState('setmio_demo_cart_v1', []));
  const [couponCode, setCouponCode] = useState<string>('');
  const [discountPercent, setDiscountPercent] = useState<number>(0);

  const addToCart = (product: Product, qty: number = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + qty }
            : item
        );
      }
      return [...prev, { product, quantity: qty }];
    });
    triggerDemoToast(
      'Añadido a la Cesta',
      `Has añadido ${qty}x "${product.name}" a tu carrito de compra.`,
      'success'
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    setCouponCode('');
    setDiscountPercent(0);
  };

  const applyCoupon = (code: string) => {
    const clean = code.trim().toUpperCase();
    if (clean === 'SANMATEO10' || clean === 'SETMIO10') {
      setCouponCode(clean);
      setDiscountPercent(10);
      triggerDemoToast('Cupón Aplicado', '10% de descuento aplicado con éxito.', 'success');
      return true;
    }
    if (clean === 'ELITE20') {
      setCouponCode(clean);
      setDiscountPercent(20);
      triggerDemoToast('Cupón VIP Aplicado', '20% de descuento especial aplicado.', 'success');
      return true;
    }
    triggerDemoToast('Cupón No Válido', 'Prueba con "SANMATEO10" o "ELITE20" para la demostración.', 'warning');
    return false;
  };

  // Favorites
  const [favorites, setFavorites] = useState<string[]>(() => readDemoState('setmio_demo_favorites_v1', ['prod-1', 'court-1', 'coach-1', 't-2026-01']));
  useEffect(() => {
    saveDemoState('setmio_demo_courts_v3', courts);
    saveDemoState('setmio_demo_bookings_v4', bookings);
    saveDemoState('setmio_demo_matches_v5', openMatches);
    saveDemoState('setmio_demo_tournaments_v6', tournaments);
    saveDemoState('setmio_demo_rankings_v4', rankings);
    saveDemoState('setmio_demo_page_blocks_v2', pageBlocks);
    saveDemoState('setmio_demo_cart_v1', cart);
    saveDemoState('setmio_demo_favorites_v1', favorites);
    saveDemoState('setmio_demo_cafe_v3', cafeProducts);
    saveDemoState('setmio_demo_pos_transactions_v5', posTransactions);
  }, [courts, bookings, openMatches, tournaments, rankings, pageBlocks, cart, favorites, cafeProducts, posTransactions]);

  const toggleFavorite = (itemId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(itemId);
      if (exists) {
        triggerDemoToast('Eliminado de Favoritos', 'Elemento quitado de tu lista personal.', 'info');
        return prev.filter((id) => id !== itemId);
      } else {
        triggerDemoToast('Añadido a Favoritos', 'Guardado en tu lista de favoritos.', 'success');
        return [...prev, itemId];
      }
    });
  };

  const isFavorite = (itemId: string) => favorites.includes(itemId);

  // Club Status & White Label Switcher
  const [isClubOpen, setIsClubOpen] = useState(true);
  const toggleClubOpenState = () => {
    setIsClubOpen((prev) => {
      const next = !prev;
      triggerDemoToast(
        t('club.status.toggle', 'Estado del Club'),
        next ? t('club.status.open_desc', 'Instalaciones abiertas y reservas en marcha.') : t('club.status.closed_desc', 'Club cerrado temporalmente. Solo acceso personal de mantenimiento.'),
        next ? 'success' : 'warning'
      );
      return next;
    });
  };

  // Ensure club-admin and white-label player active language is always enabled on the current club;
  // automatically revert to the club's primary language if deactivated.
  useEffect(() => {
    const isClubAdminScope =
      !isCorporateLanding && currentView === 'admin' && currentTenant?.type === 'PADEL_CLUB';
    const isWhiteLabelPlayerScope =
      !isCorporateLanding && currentView === 'player' && isWhiteLabelPlayerPreview;
    if (!isClubAdminScope && !isWhiteLabelPlayerScope) {
      return;
    }
    const activeCodes = getClubActiveLanguages(currentTenant).map((l) => l.code);
    if (!activeCodes.includes(adminLanguage)) {
      const nextPrimary = getClubDefaultLanguage(currentTenant);
      setAdminLanguage(nextPrimary);
    }
  }, [
    isCorporateLanding,
    currentView,
    currentTenant,
    adminLanguage,
    setAdminLanguage,
    isWhiteLabelPlayerPreview,
  ]);

  // Garantiza que en modo demo la identidad activa corresponda siempre a la ruta y entidad visibles
  useEffect(() => {
    if (isCorporateLanding || hasSupabaseSession) return;
    if (currentView === 'admin') {
      if (isWhiteLabelPlayerPreview) {
        setIsWhiteLabelPlayerPreview(false);
      }
      if (currentTenant.type === 'COACH') {
        if (currentUser.id !== INDEPENDENT_COACH_PROFILE.id) {
          setCurrentUser(INDEPENDENT_COACH_PROFILE);
        }
      } else if (currentTenant.type === 'ACADEMY') {
        if (
          currentUser.id !== ACADEMY_DIRECTOR_USER_PROFILE.id &&
          currentUser.role !== 'SUPERADMIN'
        ) {
          setCurrentUser(ACADEMY_DIRECTOR_USER_PROFILE);
        }
      } else if (currentTenant.type === 'PRO_PLAYER') {
        if (currentUser.role !== 'PROFESSIONAL_PLAYER' && currentUser.role !== 'SUPERADMIN') {
          setCurrentUser(ROLE_PROFILES.PROFESSIONAL_PLAYER);
        }
      } else if (currentTenant.type === 'TOURNAMENT_ORGANIZER') {
        if (currentUser.role !== 'TOURNAMENT_ORGANIZER' && currentUser.role !== 'SUPERADMIN') {
          setCurrentUser(ROLE_PROFILES.TOURNAMENT_ORGANIZER);
        }
      } else {
        const validClubAdminRoles: UserRole[] = [
          'TENANT_OWNER',
          'TENANT_ADMIN',
          'RECEPTION',
          'COACH',
          'STAFF',
          'STORE_MANAGER',
          'TEAM_MANAGER',
          'SUPERADMIN',
        ];
        if (
          !validClubAdminRoles.includes(currentUser.role) ||
          currentUser.id === INDEPENDENT_COACH_PROFILE.id ||
          currentUser.id === ACADEMY_DIRECTOR_USER_PROFILE.id ||
          currentUser.id === ACADEMY_COACH_USER_PROFILE.id
        ) {
          setCurrentUser(ROLE_PROFILES.TENANT_OWNER);
        }
      }
    } else if (currentView === 'coach') {
      if (isWhiteLabelPlayerPreview) {
        setIsWhiteLabelPlayerPreview(false);
      }
      if (currentTenant.type === 'COACH') {
        if (currentUser.id !== INDEPENDENT_COACH_PROFILE.id) {
          setCurrentUser(INDEPENDENT_COACH_PROFILE);
        }
      } else if (currentTenant.type === 'ACADEMY') {
        const isDirectorUrl =
          typeof window !== 'undefined' &&
          window.location.pathname.toLowerCase().includes('/director');
        const expected =
          isDirectorUrl || currentUser.role === 'ACADEMY_MANAGER'
            ? ACADEMY_DIRECTOR_USER_PROFILE
            : ACADEMY_COACH_USER_PROFILE;
        if (currentUser.id !== expected.id || currentUser.role !== expected.role) {
          setCurrentUser(expected);
        }
      } else if (currentTenant.type === 'PADEL_CLUB') {
        if (
          (currentUser.role !== 'COACH' && currentUser.role !== 'ACADEMY_MANAGER') ||
          currentUser.id === INDEPENDENT_COACH_PROFILE.id ||
          currentUser.id === ACADEMY_DIRECTOR_USER_PROFILE.id ||
          currentUser.id === ACADEMY_COACH_USER_PROFILE.id
        ) {
          const isDirectorUrl =
            typeof window !== 'undefined' &&
            window.location.pathname.toLowerCase().includes('/director');
          setCurrentUser(
            isDirectorUrl || currentUser.role === 'ACADEMY_MANAGER'
              ? ROLE_PROFILES.ACADEMY_MANAGER
              : ROLE_PROFILES.COACH
          );
        }
      }
    }
  }, [
    isCorporateLanding,
    hasSupabaseSession,
    currentView,
    currentTenant.type,
    currentUser.id,
    currentUser.role,
    isWhiteLabelPlayerPreview,
  ]);
  const enterWhiteLabelPlayerPreview = () => {
    if (currentTenant.type === 'PADEL_CLUB') {
      saveDemoClubRole('player');
    }
    if (typeof window !== 'undefined') {
      const prefix =
        currentTenant.type === 'PADEL_CLUB'
          ? `/club/${currentTenant.slug}`
          : `/p/${currentTenant.slug}`;
      const targetPath = `${prefix}/jugador`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    }
    setIsWhiteLabelPlayerPreview(true);
    setCurrentUser(ROLE_PROFILES.PLAYER);
    setCurrentViewState('player');
    const activeCodes = getClubActiveLanguages(currentTenant).map((l) => l.code);
    if (!activeCodes.includes(adminLanguage)) {
      setAdminLanguage(getClubDefaultLanguage(currentTenant));
    }
    triggerDemoToast(
      t('white_label.player_view', 'Vista Jugador'),
      `Cargando la app del socio con la agenda, pistas y catálogo de ${currentTenant.name}`,
      'info',
      { isEntryNotice: true }
    );
  };

  const exitWhiteLabelPlayerPreview = () => {
    if (typeof window !== 'undefined') {
      const prefix =
        currentTenant.type === 'PADEL_CLUB'
          ? `/club/${currentTenant.slug}`
          : `/p/${currentTenant.slug}`;
      const targetPath = `${prefix}/gestion`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    }
    setIsWhiteLabelPlayerPreview(false);
    setCurrentUser(ROLE_PROFILES.TENANT_OWNER);
    setCurrentViewState('admin');
    triggerDemoToast(
      `Gestión de ${currentTenant.shortName}`,
      `Has vuelto al panel de administración de ${currentTenant.name}.`,
      'info',
      { isEntryNotice: true }
    );
  };

  // Main Demo Accounts & Nested Roles
  const activeDemoAccount: 'club' | 'academy' | 'coach' | 'pro_athlete' | 'organizer' | 'setmio_player' =
    currentTenant.type === 'TOURNAMENT_ORGANIZER' || currentUser.role === 'TOURNAMENT_ORGANIZER'
      ? 'organizer'
      : currentTenant.type === 'PRO_PLAYER' || currentUser.role === 'PROFESSIONAL_PLAYER'
      ? 'pro_athlete'
      : currentTenant.type === 'ACADEMY'
      ? 'academy'
      : currentTenant.type === 'COACH'
      ? 'coach'
      : currentView === 'player' && !isWhiteLabelPlayerPreview
      ? 'setmio_player'
      : 'club';

  const switchDemoAccount = useCallback(
    (
      demoId: 'club' | 'academy' | 'coach' | 'pro_athlete' | 'organizer' | 'setmio_player',
      subRole?: string
    ) => {
      setIsCorporateLanding(false);
      setSelectedBookingId(null);
      setSelectedCustomerId(null);
      setIsAdminPanelOpen(false);
      setIsAdminAiChatOpen(false);
      setAdminTabState(demoId === 'organizer' ? 'tournaments' : 'dashboard');

      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      }

      const pushDemoRoute = (nextPath: string) => {
        if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
          window.history.pushState({}, '', nextPath);
        }
      };

      if (demoId === 'club') {
        const clubTenant =
          tenants.find((t) => t.id === 'tenant-san-mateo-01') ||
          tenants.find((t) => t.type === 'PADEL_CLUB') ||
          tenants[0];
        if (clubTenant) setCurrentTenantId(clubTenant.id);
        const clubPrefix = `/club/${clubTenant.slug}`;

        if (subRole === 'player' || subRole === 'jugador') {
          saveDemoClubRole('player');
          pushDemoRoute(`${clubPrefix}/jugador`);
          setIsWhiteLabelPlayerPreview(true);
          setCurrentUser(ROLE_PROFILES.PLAYER);
          setCurrentViewState('player');
          triggerDemoToast('Demo Club · Jugador de club', 'Vista de la app con la marca blanca oficial de San Mateo.', 'info', { isEntryNotice: true });
        } else if (subRole === 'director' || subRole === 'director_escuela') {
          saveDemoClubRole('director');
          pushDemoRoute(`${clubPrefix}/director`);
          setIsWhiteLabelPlayerPreview(false);
          setCurrentUser(ROLE_PROFILES.ACADEMY_MANAGER);
          setCurrentViewState('coach');
          triggerDemoToast('Demo Club · Director de escuela', 'Dirección de escuela en Setmio con todos los monitores, clases y nóminas de San Mateo.', 'info', { isEntryNotice: true });
        } else if (subRole === 'coach' || subRole === 'profesor') {
          saveDemoClubRole('coach');
          pushDemoRoute(`${clubPrefix}/profesor`);
          setIsWhiteLabelPlayerPreview(false);
          setCurrentUser(ROLE_PROFILES.COACH);
          setCurrentViewState('coach');
          triggerDemoToast('Demo Club · Profesor', 'Panel de profesor en Setmio con tus clases, grupos y alumnos de San Mateo (Laura Senra).', 'info', { isEntryNotice: true });
        } else if (subRole === 'reception' || subRole === 'recepcion') {
          saveDemoClubRole('reception');
          pushDemoRoute(`${clubPrefix}/gestion`);
          setIsWhiteLabelPlayerPreview(false);
          setCurrentUser(ROLE_PROFILES.RECEPTION);
          setCurrentViewState('admin');
          triggerDemoToast('Demo Club · Recepción', 'Panel de mostrador y cobros de hoy de San Mateo (Marcos Soto).', 'info', { isEntryNotice: true });
        } else {
          // Default: Administrador Club
          saveDemoClubRole('admin');
          pushDemoRoute(`${clubPrefix}/gestion`);
          setIsWhiteLabelPlayerPreview(false);
          setCurrentUser(ROLE_PROFILES.TENANT_OWNER);
          setCurrentViewState('admin');
          triggerDemoToast('Demo Club · Administrador', 'Panel de gestión integral del club.', 'success', { isEntryNotice: true });
        }
      } else if (demoId === 'academy') {
        saveDemoClubRole(null);
        const acadTenant =
          tenants.find((t) => t.id === 'tenant-academia-elite') ||
          tenants.find((t) => t.type === 'ACADEMY') ||
          currentTenant;
        if (acadTenant) setCurrentTenantId(acadTenant.id);
        const acadPrefix = `/p/${acadTenant.slug}`;

        if (subRole === 'student' || subRole === 'alumno' || subRole === 'player') {
          pushDemoRoute(`${acadPrefix}/jugador`);
          setIsWhiteLabelPlayerPreview(true);
          setCurrentUser(ACADEMY_STUDENT_USER_PROFILE);
          setCurrentViewState('player');
          triggerDemoToast('Demo Academia · Alumno', 'Área de alumno de Marcos Pardo con la marca blanca de Academia Pádel Élite.', 'info', { isEntryNotice: true });
        } else if (subRole === 'coach' || subRole === 'profesor') {
          pushDemoRoute(`${acadPrefix}/profesor`);
          setIsWhiteLabelPlayerPreview(false);
          setCurrentUser(ACADEMY_COACH_USER_PROFILE);
          setCurrentViewState('coach');
          triggerDemoToast('Demo Academia · Profesor', 'Vista de profesor con únicamente tus clases, grupos, calendario y horarios.', 'info', { isEntryNotice: true });
        } else {
          // Default: Director de escuela
          pushDemoRoute(`${acadPrefix}/director`);
          setIsWhiteLabelPlayerPreview(false);
          setCurrentUser(ACADEMY_DIRECTOR_USER_PROFILE);
          setCurrentViewState('coach');
          triggerDemoToast('Demo Academia · Director de escuela', 'Dirección de escuela con calendario de clases, monitores, alumnos y nóminas.', 'success', { isEntryNotice: true });
        }
      } else if (demoId === 'coach') {
        saveDemoClubRole(null);
        const coachTenant =
          tenants.find((t) => t.id === 'tenant-varela-coach') ||
          tenants.find((t) => t.type === 'COACH') ||
          currentTenant;
        if (coachTenant) setCurrentTenantId(coachTenant.id);
        const coachPrefix = `/p/${coachTenant.slug}`;

        if (subRole === 'student' || subRole === 'alumno') {
          pushDemoRoute(`${coachPrefix}/jugador`);
          setIsWhiteLabelPlayerPreview(true);
          setCurrentUser(ROLE_PROFILES.PLAYER);
          setCurrentViewState('player');
          triggerDemoToast('Demo Profesor · Alumno', 'App del alumno con la marca blanca de Carlos Varela.', 'info', { isEntryNotice: true });
        } else if (subRole === 'player' || subRole === 'jugador') {
          pushDemoRoute('/app');
          setIsWhiteLabelPlayerPreview(false);
          setCurrentUser(ROLE_PROFILES.PLAYER);
          setCurrentViewState('player');
          triggerDemoToast('Demo Profesor · Jugador', 'Vista de jugador en Setmio para reservas y torneos.', 'info', { isEntryNotice: true });
        } else {
          // Default: Panel de profesor
          pushDemoRoute(`${coachPrefix}/profesor`);
          setIsWhiteLabelPlayerPreview(false);
          setCurrentUser(INDEPENDENT_COACH_PROFILE);
          setCurrentViewState('coach');
          triggerDemoToast('Demo Profesor · Panel de profesor', 'Gestión personal de bonos y clases privadas de Carlos Varela.', 'success', { isEntryNotice: true });
        }
      } else if (demoId === 'pro_athlete') {
        saveDemoClubRole(null);
        const proTenant =
          tenants.find((t) => t.id === 'tenant-martin-pro') ||
          tenants.find((t) => t.type === 'PRO_PLAYER') ||
          currentTenant;
        if (proTenant) {
          setCurrentTenantId(proTenant.id);
          pushDemoRoute(`/p/${proTenant.slug}/gestion`);
        }

        setIsWhiteLabelPlayerPreview(false);
        setCurrentUser(ROLE_PROFILES.PROFESSIONAL_PLAYER);
        setCurrentViewState('admin');
        setAdminTabState('dashboard');
        triggerDemoToast('Demo Atleta Profesional', 'Gestión de sponsors, torneos FIP y rendimiento deportivo.', 'success', { isEntryNotice: true });
      } else if (demoId === 'organizer') {
        saveDemoClubRole(null);
        const organizerTenant =
          tenants.find((t) => t.id === 'tenant-circuito-norte') ||
          tenants.find((t) => t.type === 'TOURNAMENT_ORGANIZER') ||
          currentTenant;
        if (organizerTenant) {
          setCurrentTenantId(organizerTenant.id);
          pushDemoRoute(`/p/${organizerTenant.slug}/gestion/competiciones`);
        }

        setIsWhiteLabelPlayerPreview(false);
        setCurrentUser(ROLE_PROFILES.TOURNAMENT_ORGANIZER);
        setCurrentViewState('admin');
        setAdminTabState('dashboard');
        triggerDemoToast('Demo Organizador de Eventos', 'Gestión de competiciones, ligas, patrocinadores y sedes.', 'success', { isEntryNotice: true });
      } else if (demoId === 'setmio_player') {
        saveDemoClubRole(null);
        const clubTenant = tenants.find((t) => t.id === 'tenant-san-mateo-01') || tenants[0];
        if (clubTenant) setCurrentTenantId(clubTenant.id);

        setIsWhiteLabelPlayerPreview(false);
        setCurrentUser({
          id: 'player-carlos-mendez',
          name: 'Carlos Méndez',
          email: 'carlos.mendez@setmio.app',
          role: 'PLAYER',
          avatarUrl: carlosPlayerAvatar,
          playLevel: 3.85,
        });
        setCurrentViewState('player');
        if (typeof window !== 'undefined' && window.location.pathname !== '/app') {
          window.history.pushState({ setmioPlayer: true }, '', '/app');
        }
        triggerDemoToast('Setmio Player', 'Tu progreso, entrenamientos y partidos en un solo lugar.', 'success', { isEntryNotice: true });
      }
    },
    [
      tenants,
      currentTenant,
      triggerDemoToast,
    ]
  );

  // Helper for guaranteed collision-free unique IDs across rapid or batch actions
  const generateUniqueId = (prefix: string) =>
    `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  // Court Actions
  const addCourt = (courtData: Omit<Court, 'id' | 'tenantId'>): Court => {
    const newCourt: Court = {
      ...courtData,
      id: generateUniqueId('court'),
      tenantId: currentTenant.id,
      accessPin: courtData.accessPin || `${Math.floor(1000 + Math.random() * 9000)}#`,
    };
    setCourts((prev) => {
      const updated = [...prev, newCourt];
      saveDemoState('setmio_demo_courts_v3', updated);
      return updated;
    });
    return newCourt;
  };

  const updateCourt = (courtId: string, updates: Partial<Court>) => {
    setCourts((prev) => {
      const updated = prev.map((c) => (c.id === courtId ? { ...c, ...updates } : c));
      saveDemoState('setmio_demo_courts_v3', updated);
      return updated;
    });
  };

  const deleteCourt = (courtId: string) => {
    setCourts((prev) => {
      const updated = prev.filter((c) => c.id !== courtId);
      saveDemoState('setmio_demo_courts_v3', updated);
      return updated;
    });
  };

  const toggleCourtLight = (courtId: string) => {
    const perm = can('manage_smart_courts');
    if (!perm.allowed) {
      triggerDemoToast('Permiso Denegado', perm.message || 'No tienes permisos para conmutar iluminación.', 'warning');
      return;
    }

    setCourts((prev) =>
      prev.map((c) =>
        c.id === courtId ? { ...c, isLightOn: !c.isLightOn } : c
      )
    );
    const targetCourt = courts.find((c) => c.id === courtId);
    const newState = !targetCourt?.isLightOn;

    // Also update connected smart device
    setSmartDevices((prev) =>
      prev.map((d) =>
        d.courtId === courtId ? { ...d, relayState: newState, lastSync: 'Ahora mismo' } : d
      )
    );

    // Audit log
    const targetVenue = venues.find((v) => v.id === targetCourt?.venueId);
    setAuditLogs((prev) => [
      {
        id: generateUniqueId('log'),
        timestamp: 'Ahora mismo',
        actor: currentUser.email,
        role: currentUser.role,
        action: newState ? 'Encendido de Iluminación' : 'Apagado de Iluminación',
        target: targetCourt?.name || courtId,
        venueId: targetCourt?.venueId,
        venueName: targetVenue?.shortName || targetVenue?.name,
        details: `Orden enviada al adaptador Shelly Cloud IoT (${newState ? 'ON' : 'OFF'}). Modo demo activo.`,
      },
      ...prev,
    ]);

    triggerDemoToast(
      'Automatización de Pista',
      `Iluminación de ${targetCourt?.name} cambiada a ${newState ? 'ENCENDIDA' : 'APAGADA'}.`,
      'info'
    );
  };

  const openCourtDoor = (courtId: string) => {
    const targetCourt = courts.find((c) => c.id === courtId);
    const targetVenue = venues.find((v) => v.id === targetCourt?.venueId);
    const pin = targetCourt?.accessPin || `${Math.floor(1000 + Math.random() * 9000)}#`;
    setCourts((prev) =>
      prev.map((c) => (c.id === courtId ? { ...c, isDoorOpen: true } : c))
    );
    setAuditLogs((prev) => [
      {
        id: generateUniqueId('log'),
        timestamp: 'Ahora mismo',
        actor: currentUser.email,
        role: currentUser.role,
        action: 'Apertura de Torno/Puerta IoT',
        target: targetCourt?.name || courtId,
        venueId: targetCourt?.venueId,
        venueName: targetVenue?.shortName || targetVenue?.name,
        details: 'Apertura de acceso remoto ejecutada con PIN temporal (oculto por seguridad). Puerta desbloqueada por sensor.',
      },
      ...prev,
    ]);
    triggerDemoToast(
      t('iot.door_unlocked', 'Acceso Desbloqueado'),
      `${targetCourt?.name || 'Pista'}: Torno y puerta de acceso desbloqueados con PIN temporal.`,
      'success'
    );
    setTimeout(() => {
      setCourts((prev) =>
        prev.map((c) => (c.id === courtId ? { ...c, isDoorOpen: false } : c))
      );
    }, 6000);
  };

  const toggleDeviceOnline = (courtId: string) => {
    setCourts((prev) =>
      prev.map((c) => (c.id === courtId ? { ...c, isDeviceOnline: c.isDeviceOnline === false } : c))
    );
    const targetCourt = courts.find((c) => c.id === courtId);
    const nextStatus = targetCourt?.isDeviceOnline === false;
    triggerDemoToast(
      'Dispositivo IoT ' + (targetCourt?.name || ''),
      `Telemetría IoT de ${targetCourt?.name || 'pista'} cambiada a ${nextStatus ? 'ONLINE' : 'OFFLINE'}.`,
      nextStatus ? 'success' : 'warning'
    );
  };

  const updateCourtRate = (courtId: string, rate: number) => {
    setCourts((prev) => {
      const updated = prev.map((c) => (c.id === courtId ? { ...c, hourlyRate: rate } : c));
      saveDemoState('setmio_demo_courts_v3', updated);
      return updated;
    });
    triggerDemoToast(
      'Tarifa de Pista Actualizada',
      `Nueva tarifa horaria establecida en ${formatEuro(rate)}/hora.`,
      'success'
    );
  };

  // Booking Actions
  const createBooking = (newBookingData: Omit<Booking, 'id' | 'tenantId'>): Booking => {
    const randomPin = `${Math.floor(1000 + Math.random() * 9000)}#`;

    // Regla de Precios (Tarea 3):
    // Las reservas generadas a través de clases, grupos o torneos deben registrarse a 0€ en pista
    // salvo que se trate de una clase suelta de pago individual.
    const isFromActivityOrTournament =
      newBookingData.category === 'tournament' ||
      (newBookingData.category === 'academy' && !newBookingData.notes?.toLowerCase().includes('suelta')) ||
      (newBookingData.notes && (
        newBookingData.notes.toLowerCase().includes('grupo') ||
        newBookingData.notes.toLowerCase().includes('torneo') ||
        newBookingData.notes.toLowerCase().includes('escuela') ||
        newBookingData.notes.toLowerCase().includes('clase periódica')
      ));

    const finalPrice = isFromActivityOrTournament ? 0 : (newBookingData.totalPrice ?? 0);

    const defaultVenue = isMultiVenue
      ? (selectedVenueId !== 'all' ? selectedVenue : INITIAL_VENUES[1])
      : INITIAL_VENUES[1];

    const newBooking: Booking = {
      ...newBookingData,
      totalPrice: finalPrice,
      venueId: newBookingData.venueId || defaultVenue.id,
      venueName: newBookingData.venueName || defaultVenue.name,
      venueShortName: newBookingData.venueShortName || defaultVenue.shortName,
      id: generateUniqueId('b'),
      tenantId: currentTenant.id,
      accessPin: newBookingData.accessPin || randomPin,
    };

    setBookings((prev) => {
      const updated = [newBooking, ...prev];
      saveDemoState('setmio_demo_bookings_v4', updated);
      return updated;
    });

    // Sincronizar con el libro único de movimientos si nace ya cobrada (parcial o total)
    if (
      finalPrice > 0 &&
      (newBooking.paymentStatus === 'paid' || newBooking.paymentStatus === 'partially_paid')
    ) {
      const now = new Date();
      const nowHm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const bDateIso = (newBooking.startTime || getTodayIso()).slice(0, 10);
      const bTimeHm = (newBooking.startTime.split('T')[1] || '18:00').slice(0, 5);
      const venueShort = cleanVenueShortName(newBooking.venueShortName || newBooking.venueName, newBooking.venueId);
      const courtLabel = cleanCourtDisplayName(newBooking.courtName);
      const shiftLabel = now.getHours() < 14 ? 'Turno Mañana' : now.getHours() < 20 ? 'Turno Tarde' : 'Turno Noche';
      const paidParticipants = (newBooking.participants || []).filter((p) => p.paid && Number(p.amount || 0) > 0);

      if (paidParticipants.length > 0) {
        paidParticipants.forEach((p, idx) => {
          const matchedCust = customers.find((c) => c.name.trim().toLowerCase() === p.name.trim().toLowerCase());
          const isShare = newBooking.isSplitPayment || (newBooking.participants?.length || 0) > 1;
          recordPosTransaction({
            time: nowHm,
            date: bDateIso === getTodayIso() ? 'Hoy' : undefined,
            dateIso: bDateIso,
            shift: shiftLabel,
            concept: `Reserva ${courtLabel} (${bTimeHm}) — ${
              isShare ? `Cuota ${idx + 1}/${newBooking.participants.length}` : 'Completa'
            }`,
            conceptType: isShare ? 'booking_share' : 'booking_full',
            amount: Number(p.amount || 0),
            paymentMethod: 'Datáfono',
            channel: 'counter',
            venueId: newBooking.venueId,
            venueName: venueShort,
            customerId: matchedCust?.id,
            customerName: p.name,
            participantName: p.name,
            bookingId: newBooking.id,
            cashierName: currentUser.name,
          });
        });
      } else if (newBooking.paymentStatus === 'paid') {
        const matchedCust = customers.find(
          (c) => c.id === newBooking.creatorId || c.name.trim().toLowerCase() === newBooking.creatorName.trim().toLowerCase()
        );
        recordPosTransaction({
          time: nowHm,
          date: bDateIso === getTodayIso() ? 'Hoy' : undefined,
          dateIso: bDateIso,
          shift: shiftLabel,
          concept: `Reserva ${courtLabel} (${bTimeHm}) — Completa`,
          conceptType: 'booking_full',
          amount: finalPrice,
          paymentMethod: 'Datáfono',
          channel: 'counter',
          venueId: newBooking.venueId,
          venueName: venueShort,
          customerId: matchedCust?.id || newBooking.creatorId,
          customerName: newBooking.creatorName,
          participantName: newBooking.creatorName,
          bookingId: newBooking.id,
          cashierName: currentUser.name,
        });
      }
    }

    // Add audit log
    const logId = generateUniqueId('log');
    setAuditLogs((prev) => [
      {
        id: logId,
        timestamp: 'Ahora mismo',
        actor: currentUser.email,
        role: currentUser.role,
        action: 'Nueva Reserva Creada',
        target: `${newBooking.courtName} (${newBooking.startTime.split('T')[1] || ''})`,
        venueId: newBooking.venueId,
        venueName: newBooking.venueShortName || newBooking.venueName,
        details: `Importe pista: ${formatEuro(newBooking.totalPrice)}. PIN de acceso generado (oculto). Sede: ${newBooking.venueShortName || newBooking.venueName || 'Sede'}`,
      },
      ...prev,
    ]);

    // Send notification linked to real booking
    const notifId = generateUniqueId('notif');
    const createdStartHm = newBooking.startTime.includes('T')
      ? newBooking.startTime.split('T')[1].slice(0, 5)
      : '';
    const createdEndHm = newBooking.endTime.includes('T')
      ? newBooking.endTime.split('T')[1].slice(0, 5)
      : '';
    const createdVenueLabel = newBooking.venueShortName || newBooking.venueName || 'Sede';
    const createdDatePart = newBooking.startTime.includes('T')
      ? newBooking.startTime.split('T')[0]
      : '';
    const isCreatedToday = createdDatePart === getTodayIso();
    setNotifications((prev) => [
      {
        id: notifId,
        targetId: newBooking.id,
        venueId: newBooking.venueId,
        title: `Reserva confirmada: ${newBooking.courtName.split('—')[0]?.trim() || newBooking.courtName}`,
        message: `${newBooking.creatorName} · ${isCreatedToday ? 'hoy' : createdDatePart} ${createdStartHm}${createdEndHm ? ` - ${createdEndHm}` : ''} en ${createdVenueLabel}.`,
        type: 'booking',
        timestamp: isCreatedToday && createdStartHm ? `Hoy, ${createdStartHm}` : 'Ahora mismo',
        read: false,
        originSection: 'agenda',
        originLabel: 'Cuadrante de Reservas',
        metadata: {
          Pista: newBooking.courtName,
          Horario: `${isCreatedToday ? 'Hoy' : createdDatePart}, ${createdStartHm}${createdEndHm ? ` - ${createdEndHm}` : ''}`,
          Titular: newBooking.creatorName,
          Tarifa: formatEuro(newBooking.totalPrice),
          Sede: createdVenueLabel,
        },
      },
      ...prev.filter((n) => n.id !== notifId),
    ]);

    triggerDemoToast(
      'Reserva Registrada',
      `Pista confirmada (${newBooking.courtName}). PIN de acceso asignado y oculto.${finalPrice === 0 ? ' Tarifa 0,00 € por actividad/escuela.' : ''}`,
      'success'
    );

    return newBooking;
  };

  const updateBooking = (bookingId: string, updates: Partial<Booking>) => {
    setBookings((prev) => {
      const updated = prev.map((booking) => (booking.id === bookingId ? { ...booking, ...updates } : booking));
      saveDemoState('setmio_demo_bookings_v4', updated);
      return updated;
    });
    triggerDemoToast('Reserva actualizada', 'Los cambios se han guardado en el historial del club.', 'success');
  };

  const cancelBooking = (bookingId: string) => {
    const targetBooking = bookings.find((b) => b.id === bookingId);
    setBookings((prev) => {
      const updated = prev.map((b) => (b.id === bookingId ? { ...b, status: 'canceled' as const } : b));
      saveDemoState('setmio_demo_bookings_v4', updated);
      return updated;
    });
    setAuditLogs((prev) => [
      {
        id: generateUniqueId('log'),
        timestamp: 'Ahora mismo',
        actor: currentUser.email,
        role: currentUser.role,
        action: 'Reserva Cancelada',
        target: targetBooking?.courtName || bookingId,
        venueId: targetBooking?.venueId,
        venueName: targetBooking?.venueShortName || targetBooking?.venueName,
        details: 'Reserva cancelada y pista liberada en la agenda del club.',
      },
      ...prev,
    ]);
    triggerDemoToast(
      'Reserva Cancelada',
      'La reserva ha sido cancelada y la pista queda liberada en la agenda del club.',
      'info'
    );
  };

  const deleteBooking = (bookingId: string) => {
    const targetBooking = bookings.find((b) => b.id === bookingId);
    setBookings((prev) => {
      const updated = prev.filter((b) => b.id !== bookingId);
      saveDemoState('setmio_demo_bookings_v4', updated);
      return updated;
    });
    setAuditLogs((prev) => [
      {
        id: generateUniqueId('log'),
        timestamp: 'Ahora mismo',
        actor: currentUser.email,
        role: currentUser.role,
        action: 'Reserva Eliminada',
        target: targetBooking?.courtName || bookingId,
        venueId: targetBooking?.venueId,
        venueName: targetBooking?.venueShortName || targetBooking?.venueName,
        details: 'Reserva eliminada permanentemente del archivo por el administrador.',
      },
      ...prev,
    ]);
    triggerDemoToast(
      'Reserva Eliminada',
      'La reserva ha sido eliminada permanentemente del registro.',
      'info'
    );
  };

  const markBookingPaid = (
    bookingId: string,
    participantName?: string,
    options?: { paymentMethod?: string; channel?: PaymentChannel; recordLedger?: boolean }
  ) => {
    const target = bookings.find((b) => b.id === bookingId);
    setBookings((prev) => {
      const updated = prev.map((b) => {
        if (b.id !== bookingId) return b;
        if (!participantName) {
          return {
            ...b,
            paymentStatus: 'paid' as const,
            participants: b.participants?.map((p) => ({ ...p, paid: true })),
          };
        }
        const updatedParticipants = b.participants?.map((p) =>
          p.name === participantName ? { ...p, paid: true } : p
        );
        const allPaid = updatedParticipants?.every((p) => p.paid);
        return {
          ...b,
          paymentStatus: allPaid ? ('paid' as const) : ('partially_paid' as const),
          participants: updatedParticipants,
        };
      });
      saveDemoState('setmio_demo_bookings_v4', updated);
      return updated;
    });

    if (target && options?.recordLedger !== false) {
      const now = new Date();
      const nowHm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const bDateIso = (target.startTime || getTodayIso()).slice(0, 10);
      const bTimeHm = (target.startTime.split('T')[1] || '18:00').slice(0, 5);
      const venueShort = cleanVenueShortName(target.venueShortName || target.venueName, target.venueId);
      const courtLabel = cleanCourtDisplayName(target.courtName);
      const shiftLabel = now.getHours() < 14 ? 'Turno Mañana' : now.getHours() < 20 ? 'Turno Tarde' : 'Turno Noche';
      const channel = options?.channel || 'counter';
      const methodLabel = options?.paymentMethod || 'Efectivo';

      if (participantName) {
        const part = (target.participants || []).find((p) => p.name === participantName);
        if (part && !part.paid && Number(part.amount || 0) > 0) {
          const matchedCust = customers.find((c) => c.name.trim().toLowerCase() === part.name.trim().toLowerCase());
          recordPosTransaction({
            time: nowHm,
            date: bDateIso === getTodayIso() ? 'Hoy' : undefined,
            dateIso: bDateIso,
            shift: shiftLabel,
            concept: `Reserva ${courtLabel} (${bTimeHm}) — Cuota ${part.name}`,
            conceptType: 'booking_share',
            amount: Number(part.amount || 0),
            paymentMethod: methodLabel,
            channel,
            venueId: target.venueId,
            venueName: venueShort,
            customerId: matchedCust?.id,
            customerName: part.name,
            participantName: part.name,
            bookingId: target.id,
            cashierName: currentUser.name,
          });
        }
      } else {
        const unpaidParticipants = (target.participants || []).filter((p) => !p.paid && Number(p.amount || 0) > 0);
        if (unpaidParticipants.length > 0) {
          unpaidParticipants.forEach((p) => {
            const matchedCust = customers.find((c) => c.name.trim().toLowerCase() === p.name.trim().toLowerCase());
            recordPosTransaction({
              time: nowHm,
              date: bDateIso === getTodayIso() ? 'Hoy' : undefined,
              dateIso: bDateIso,
              shift: shiftLabel,
              concept: `Reserva ${courtLabel} (${bTimeHm}) — Cuota ${p.name}`,
              conceptType: 'booking_share',
              amount: Number(p.amount || 0),
              paymentMethod: methodLabel,
              channel,
              venueId: target.venueId,
              venueName: venueShort,
              customerId: matchedCust?.id,
              customerName: p.name,
              participantName: p.name,
              bookingId: target.id,
              cashierName: currentUser.name,
            });
          });
        } else if (target.paymentStatus !== 'paid' && Number(target.totalPrice || 0) > 0) {
          const matchedCust = customers.find(
            (c) => c.id === target.creatorId || c.name.trim().toLowerCase() === target.creatorName.trim().toLowerCase()
          );
          recordPosTransaction({
            time: nowHm,
            date: bDateIso === getTodayIso() ? 'Hoy' : undefined,
            dateIso: bDateIso,
            shift: shiftLabel,
            concept: `Reserva ${courtLabel} (${bTimeHm}) — Completa`,
            conceptType: 'booking_full',
            amount: Number(target.totalPrice || 0),
            paymentMethod: methodLabel,
            channel,
            venueId: target.venueId,
            venueName: venueShort,
            customerId: matchedCust?.id || target.creatorId,
            customerName: target.creatorName,
            participantName: target.creatorName,
            bookingId: target.id,
            cashierName: currentUser.name,
          });
        }
      }
    }
  };

  const [posPendingCharge, setPosPendingCharge] = useState<PosPendingCharge | null>(null);

  // Open Matches
  const createOpenMatch = (matchData: Omit<OpenMatch, 'id' | 'tenantId'>) => {
    const newMatch: OpenMatch = {
      ...matchData,
      startTime: (matchData.startTime || '').replace(/Z$/, ''),
      id: `match-${Date.now().toString().slice(-4)}`,
      tenantId: currentTenant.id,
    };
    setOpenMatches((prev) => [newMatch, ...prev]);
    triggerDemoToast(
      'Partido Abierto Publicado',
      `Tu partido ha sido publicado en la comunidad. Se avisará a jugadores con nivel afín (${matchData.minLevel} - ${matchData.maxLevel}).`,
      'success'
    );
  };

  const joinOpenMatch = (
    matchId: string,
    player: { name: string; level: number; position: 'drive' | 'reves' | 'both' }
  ) => {
    setOpenMatches((prev) =>
      prev.map((m) => {
        if (m.id !== matchId) return m;
        const updatedPlayers = [
          ...m.players,
          {
            id: `p-${Date.now()}`,
            name: player.name,
            level: player.level,
            position: player.position,
            paid: true,
          },
        ];
        return {
          ...m,
          players: updatedPlayers,
          status: updatedPlayers.length >= 4 ? 'full' : 'open',
        };
      })
    );
    triggerDemoToast(
      '¡Te has unido al partido!',
      `Plaza confirmada en ${currentTenant.shortName}.`,
      'success'
    );
  };

  const leaveOpenMatch = (matchId: string, playerName: string) => {
    setOpenMatches((prev) =>
      prev.map((m) => {
        if (m.id !== matchId) return m;
        const updatedPlayers = m.players.filter((p) => p.name !== playerName);
        return {
          ...m,
          players: updatedPlayers,
          status: 'open',
        };
      })
    );
    triggerDemoToast(
      'Plaza liberada',
      'Te has desapuntado del partido correctamente.',
      'info'
    );
  };

  const updateOpenMatch = (matchId: string, updates: Partial<OpenMatch>) => {
    setOpenMatches((prev) =>
      prev.map((m) => (m.id === matchId ? { ...m, ...updates } : m))
    );
  };

  const deleteOpenMatch = (matchId: string) => {
    setOpenMatches((prev) => prev.filter((m) => m.id !== matchId));
    triggerDemoToast(
      'Partida eliminada',
      'La partida abierta ha sido cancelada y la pista liberada correctamente.',
      'info'
    );
  };

  // Tournaments
  const createTournament = (tournamentData: Omit<Tournament, 'id' | 'tenantId'>): Tournament => {
    const newT: Tournament = {
      ...tournamentData,
      id: `t-${Date.now().toString().slice(-4)}`,
      tenantId: currentTenant.id,
    };
    setTournaments((prev) => [newT, ...prev]);
    triggerDemoToast('Torneo Creado', `Torneo "${newT.title}" publicado con éxito.`, 'success');
    return newT;
  };

  const updateTournament = (tournamentId: string, updates: Partial<Tournament>) => {
    setTournaments((prev) =>
      prev.map((t) => (t.id === tournamentId ? { ...t, ...updates } : t))
    );
  };

  const registerTournamentTeam = (tournamentId: string, categoryName: string, teamName: string) => {
    const parts = teamName.split('/').map((s) => s.trim()).filter(Boolean);
    const p1Name = parts[0] || teamName || 'Jugador 1';
    const p2Name = parts[1] || 'Compañero por confirmar';
    setTournaments((prev) =>
      prev.map((t) => {
        if (t.id !== tournamentId) return t;
        const newPair = {
          id: `pair-${Date.now()}`,
          tournamentId,
          player1: {
            id: `u-${Date.now()}-1`,
            name: p1Name,
            email: `${p1Name.toLowerCase().replace(/\s+/g, '.')}@email.es`,
            phone: '+34 611 00 00 00',
            level: 4.0,
          },
          player2: {
            id: `u-${Date.now()}-2`,
            name: p2Name,
            email: `${p2Name.toLowerCase().replace(/\s+/g, '.')}@email.es`,
            phone: '+34 622 00 00 00',
            level: 4.0,
          },
          category: categoryName,
          paymentStatus: 'pending' as const,
          paymentMethod: 'club' as const,
          status: 'confirmed' as const,
          createdAt: new Date().toISOString().split('T')[0],
        };
        const updatedPairs = [newPair, ...(t.registeredPairs || [])];
        const updatedCategories = t.categories.map((c) => {
          if (c.name === categoryName) {
            return { ...c, teamsCount: Math.min(c.maxTeams, updatedPairs.filter((p) => p.category === c.name).length) };
          }
          return c;
        });
        return { ...t, categories: updatedCategories, registeredPairs: updatedPairs };
      })
    );
    triggerDemoToast(
      'Inscripción de Pareja Registrada',
      `Pareja "${teamName}" inscrita en la categoría "${categoryName}".`,
      'success'
    );
  };

  // Rankings
  const createRanking = (rankingData: Omit<ClubRanking, 'id' | 'tenantId'>) => {
    const newR: ClubRanking = {
      ...rankingData,
      id: `rnk-${Date.now().toString().slice(-4)}`,
      tenantId: currentTenant.id,
    };
    setRankings((prev) => [newR, ...prev]);
    triggerDemoToast('Ranking Creado', `El ranking "${newR.name}" ha sido creado con éxito.`, 'success');
  };

  const updateRanking = (id: string, updates: Partial<ClubRanking>) => {
    setRankings((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...updates } : r))
    );
  };

  const linkTournamentToRanking = (rankingId: string, tournamentId: string) => {
    setRankings((prev) =>
      prev.map((r) => {
        if (r.id !== rankingId) return r;
        if (r.linkedTournamentIds.includes(tournamentId)) return r;
        return { ...r, linkedTournamentIds: [...r.linkedTournamentIds, tournamentId] };
      })
    );
    setTournaments((prev) =>
      prev.map((t) => (t.id === tournamentId ? { ...t, rankingCategory: rankings.find(rk => rk.id === rankingId)?.name || t.rankingCategory } : t))
    );
    triggerDemoToast('Torneo Vinculado', 'El torneo ha sido vinculado al ranking con éxito.', 'success');
  };

  // Player Groups & Convocatorias (WhatsApp replacement)
  const createPlayerGroup = (groupData: Omit<PlayerGroup, 'id' | 'tenantId' | 'createdAt'>) => {
    const newGroup: PlayerGroup = {
      ...groupData,
      id: `grp-${Date.now().toString().slice(-5)}`,
      tenantId: currentTenant.id,
      createdAt: new Date().toISOString().split('T')[0],
      isWhatsAppReplacement: true,
    };
    setPlayerGroups((prev) => {
      const next = [newGroup, ...prev];
      saveDemoState('setmio_demo_player_groups_v4', next);
      return next;
    });
    triggerDemoToast(
      'Grupo de Jugadores Creado',
      `El grupo "${newGroup.name}" (${newGroup.memberCount} jugadores) está listo para convocatorias instantáneas.`,
      'success'
    );
  };

  const updatePlayerGroup = (groupId: string, data: Partial<PlayerGroup>) => {
    setPlayerGroups((prev) => {
      const next = prev.map((g) => {
        if (g.id !== groupId) return g;
        const merged = { ...g, ...data };
        return {
          ...merged,
          memberCount: Array.isArray(merged.playerNames) ? merged.playerNames.length : merged.memberCount,
        };
      });
      saveDemoState('setmio_demo_player_groups_v4', next);
      return next;
    });
    triggerDemoToast('Grupo Actualizado', 'Los cambios en la lista de distribución se han guardado.', 'success');
  };

  const deletePlayerGroup = (groupId: string) => {
    setPlayerGroups((prev) => {
      const next = prev.filter((g) => g.id !== groupId);
      saveDemoState('setmio_demo_player_groups_v4', next);
      return next;
    });
    setGroupConvocatorias((prev) => {
      const next = prev.filter((c) => c.groupId !== groupId);
      saveDemoState('setmio_demo_group_convocatorias_v3', next);
      return next;
    });
    triggerDemoToast('Grupo Eliminado', 'La lista de distribución ha sido retirada.', 'info');
  };

  const sendGroupConvocatoria = (convocatoria: Omit<PlayerGroupConvocatoria, 'id' | 'tenantId' | 'sentAt'>) => {
    const nowDate = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const now = `${pad(nowDate.getDate())}/${pad(nowDate.getMonth() + 1)}/${nowDate.getFullYear()} · ${pad(nowDate.getHours())}:${pad(nowDate.getMinutes())}`;
    const newConv: PlayerGroupConvocatoria = {
      ...convocatoria,
      id: `cnv-${Date.now().toString().slice(-6)}`,
      tenantId: currentTenant.id,
      sentAt: now,
    };
    setGroupConvocatorias((prev) => {
      const next = [newConv, ...prev];
      saveDemoState('setmio_demo_group_convocatorias_v3', next);
      return next;
    });
    if (!convocatoria.isTest) {
      setPlayerGroups((prev) => {
        const next = prev.map((g) =>
          g.id === convocatoria.groupId
            ? {
                ...g,
                lastConvocatoriaAt: now,
                lastConvocatoriaSubject: convocatoria.title,
              }
            : g
        );
        saveDemoState('setmio_demo_player_groups_v4', next);
        return next;
      });
    }
    triggerDemoToast(
      convocatoria.isTest ? 'Envío de prueba registrado' : 'Convocatoria Lanzada',
      convocatoria.isTest
        ? `Notificación de prueba para ${convocatoria.groupName} (${convocatoria.recipientsCount} ${convocatoria.recipientsCount === 1 ? 'destinatario' : 'destinatarios'}) guardada en el historial.`
        : `Convocatoria enviada con éxito a ${convocatoria.groupName} (${convocatoria.recipientsCount} ${convocatoria.recipientsCount === 1 ? 'miembro notificado' : 'miembros notificados'} con enlace directo).`,
      'success'
    );
  };

  // Page blocks editor
  const updatePageBlocks = (blocks: PageBlock[]) => {
    setPageBlocks(blocks);
    triggerDemoToast(
      'Estructura de Página Guardada',
      'El orden y la visibilidad de los bloques públicos han sido actualizados en borrador.',
      'success'
    );
  };

  // Smart IoT Devices
  const toggleSmartRelay = (deviceId: string) => {
    setSmartDevices((prev) =>
      prev.map((d) => {
        if (d.id !== deviceId) return d;
        const nextState = !d.relayState;
        if (d.courtId) {
          setCourts((cList) =>
            cList.map((c) => (c.id === d.courtId ? { ...c, isLightOn: nextState } : c))
          );
        }
        return { ...d, relayState: nextState, lastSync: 'Ahora mismo' };
      })
    );
    triggerDemoToast(
      'Dispositivo IoT Conmutado',
      `Relé ejecutado en modo demostración.`,
      'info'
    );
  };

  const generateAccessPin = (deviceId: string): string => {
    const pin = `${Math.floor(1000 + Math.random() * 9000)}#`;
    setSmartDevices((prev) =>
      prev.map((d) => (d.id === deviceId ? { ...d, currentAccessPin: pin, lastSync: 'Ahora mismo' } : d))
    );
    triggerDemoToast(
      'Nuevo PIN de Cerradura Generado',
      'PIN temporal generado y sincronizado con la cerradura inteligente (oculto por seguridad).',
      'success'
    );
    return pin;
  };

  // POS Cafetería
  const addCafeProduct = (product: Omit<CafeProduct, 'id'>) => {
    const newProd: CafeProduct = {
      ...product,
      id: `cafe-prod-${Date.now()}`,
    };
    setCafeProducts((prev) => [...prev, newProd]);
    triggerDemoToast(
      'Producto Añadido',
      `"${newProd.name}" ha sido añadido al catálogo de cafetería.`,
      'success'
    );
  };

  const updateCafeProduct = (id: string, updates: Partial<CafeProduct>) => {
    setCafeProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
    triggerDemoToast(
      'Producto Actualizado',
      'El producto del TPV ha sido actualizado correctamente.',
      'info'
    );
  };

  const deleteCafeProduct = (id: string) => {
    setCafeProducts((prev) => prev.filter((p) => p.id !== id));
    triggerDemoToast(
      'Producto Eliminado',
      'El producto ha sido retirado del TPV de cafetería.',
      'info'
    );
  };

  const recordCafeSale = (product: CafeProduct, qty: number, options?: { silent?: boolean }) => {
    setCafeProducts((prev) =>
      prev.map((p) =>
        p.id === product.id ? { ...p, stock: Math.max(0, p.stock - qty) } : p
      )
    );
    if (!options?.silent) {
      triggerDemoToast(
        'Venta Rápida TPV Registrada',
        `${qty}x ${product.name} cobrado (${formatEuro(product.price * qty)}). Stock actualizado.`,
        'success'
      );
    }
  };

  const recordPosTransaction = useCallback(
    (tx: Omit<POSTransactionItem, 'id'> & { id?: string }): POSTransactionItem => {
      const computeNextTxId = (list: POSTransactionItem[]) => {
        const maxNum = list.reduce((max, item) => {
          const m = /^TX-(\d+)$/.exec(item.id || '');
          return m ? Math.max(max, Number(m[1])) : max;
        }, 550);
        return `TX-${maxNum + 1}`;
      };
      const resolvedId = tx.id || computeNextTxId(posTransactions);
      const resolvedChannel = tx.channel || resolveTransactionChannel(tx as POSTransactionItem);
      const created: POSTransactionItem = {
        ...tx,
        id: resolvedId,
        status: tx.status || 'completed',
        channel: resolvedChannel,
        dateIso: tx.dateIso || getTodayIso(),
      };
      setPosTransactions((prev) => {
        const safeId = prev.some((p) => p.id === created.id) ? computeNextTxId(prev) : created.id;
        const next = [{ ...created, id: safeId }, ...prev];
        saveDemoState('setmio_demo_pos_transactions_v5', next);
        return next;
      });
      return created;
    },
    [posTransactions]
  );

  // Dynamic session notifications (live club operational items are derived directly from visible lists)
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  const markNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markSingleNotificationAsRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const sendNotification = useCallback(
    (notif: {
      title: string;
      message: string;
      type?: NotificationItem['type'];
      actionUrl?: string;
      originSection?: NotificationItem['originSection'];
      originLabel?: string;
      metadata?: Record<string, string>;
    }) => {
      const newItem: NotificationItem = {
        id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        title: notif.title,
        message: notif.message,
        type: notif.type || 'system',
        timestamp: 'Ahora mismo',
        read: false,
        actionUrl: notif.actionUrl,
        originSection: notif.originSection,
        originLabel: notif.originLabel,
        metadata: notif.metadata,
      };
      setNotifications((prev) => [newItem, ...prev]);
    },
    []
  );

  // CRM Player Profile & Customers Database
  const [customers, setCustomers] = useState<CustomerItem[]>(() => {
    return readDemoState<CustomerItem[]>('setmio_customers_v4', INITIAL_CUSTOMERS);
  });

  const addCustomer = useCallback(
    (customerData: Omit<CustomerItem, 'id' | 'memberNum' | 'matches' | 'balance' | 'level'> & { memberNum?: string; balance?: number; isMember?: boolean; level?: number }): CustomerItem => {
      const resolvedVenueId =
        customerData.venueId && customerData.venueId !== 'all'
          ? customerData.venueId
          : operationalVenueId;
      const newCust: CustomerItem = {
        id: `c-${Date.now()}`,
        venueId: resolvedVenueId,
        name: customerData.name,
        email: customerData.email,
        phone: customerData.phone,
        memberNum: customerData.memberNum || (customerData.isMember ? `SM-${Math.floor(100 + Math.random() * 900)}` : 'No socio'),
        level: customerData.level ?? 3.5,
        balance: customerData.balance ?? 0,
        isMember: customerData.isMember ?? false,
        matches: 0,
        avatarUrl: customerData.avatarUrl || '',
        hand: customerData.hand || 'Diestro',
        position: customerData.position || 'Ambas',
        status: customerData.status || (customerData.isMember ? 'Activo (Al día)' : 'Esporádico'),
        tags: customerData.tags || [],
        internalNotes: customerData.internalNotes || '',
        rgpdEmailConsent: customerData.rgpdEmailConsent ?? true,
        rgpdWhatsappConsent: customerData.rgpdWhatsappConsent ?? true,
        createdAt: new Date().toISOString(),
      };
      setCustomers((prev) => {
        const next = [newCust, ...prev];
        try {
          localStorage.setItem('setmio_customers_v4', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      return newCust;
    },
    [operationalVenueId]
  );

  const updateCustomer = useCallback((id: string, updates: Partial<CustomerItem>) => {
    setCustomers((prev) => {
      const next = prev.map((c) => (c.id === id ? { ...c, ...updates } : c));
      try {
        localStorage.setItem('setmio_customers_v4', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const deleteCustomer = useCallback((id: string) => {
    setCustomers((prev) => {
      const next = prev.filter((c) => c.id !== id);
      try {
        localStorage.setItem('setmio_customers_v4', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const topUpCustomerWallet = useCallback(
    (
      customerId: string,
      amount: number,
      paymentMethodLabel: string = 'Tarjeta',
      venueId?: string
    ): number => {
      const safeAmount = Math.max(0, Number(amount || 0));
      const targetCustomer = customers.find((c) => c.id === customerId);
      const nextBalance = Number(((targetCustomer?.balance || 0) + safeAmount).toFixed(2));
      setCustomers((prev) => {
        const next = prev.map((c) =>
          c.id === customerId
            ? { ...c, balance: Number((c.balance + safeAmount).toFixed(2)) }
            : c
        );
        try {
          localStorage.setItem('setmio_customers_v4', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      if (safeAmount > 0 && targetCustomer) {
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        const resolvedVenueId =
          venueId && venueId !== 'all'
            ? venueId
            : targetCustomer.venueId || 'venue-san-mateo';
        const venueObj = INITIAL_VENUES.find((v) => v.id === resolvedVenueId);
        const venueShort =
          resolvedVenueId === 'venue-san-mateo'
            ? 'Narón'
            : resolvedVenueId === 'venue-coruna'
            ? 'A Coruña'
            : resolvedVenueId === 'venue-santiago'
            ? 'Santiago'
            : resolvedVenueId === 'venue-vigo'
            ? 'Vigo'
            : venueObj?.shortName || 'Narón';
        const shiftLabel =
          now.getHours() < 14
            ? 'Turno Mañana'
            : now.getHours() < 20
            ? 'Turno Tarde'
            : 'Turno Noche';
        const memberTag =
          targetCustomer.isMember && targetCustomer.memberNum
            ? ` (#${targetCustomer.memberNum.replace(/^#/, '')})`
            : '';
        recordPosTransaction({
          time: `${hh}:${mm}`,
          date: 'Hoy',
          dateIso: getTodayIso(),
          shift: shiftLabel,
          concept: `Recarga Monedero Socio${memberTag}`,
          conceptType: 'wallet_topup',
          amount: safeAmount,
          paymentMethod: paymentMethodLabel,
          channel: 'counter',
          venueId: resolvedVenueId,
          venueName: venueShort,
          customerId: targetCustomer.id,
          customerName: targetCustomer.name,
          cashierName: currentUser.name,
          items: [
            {
              name: `Recarga Monedero Club${memberTag}`,
              qty: 1,
              unitPrice: safeAmount,
              category: 'Monedero',
            },
          ],
        });
      }
      return nextBalance;
    },
    [customers, currentUser.name, recordPosTransaction]
  );

  // CRM Player Profile Navigation
  const [playerOriginTab, setPlayerOriginTab] = useState<AdminTab | null>(null);

  const navigateToPlayerProfile = (playerNameOrId: string, originTab?: AdminTab) => {
    const slug = playerNameOrId
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-');
    const resolvedOrigin = originTab || adminTab;
    saveScrollSnapshot(`origin:${resolvedOrigin}`);
    if (originTab) {
      setPlayerOriginTab(originTab);
    } else if (adminTab !== 'customers') {
      setPlayerOriginTab(adminTab);
    }
    setSelectedCustomerId(playerNameOrId);
    setCurrentViewState('admin');
    setAdminTabState('customers');
    if (typeof window !== 'undefined') {
      const isPRoute = window.location.pathname.startsWith('/p/');
      const prefix = isPRoute ? `/p/${currentTenant.slug}` : `/club/${currentTenant.slug}`;
      window.history.pushState({}, '', `${prefix}/gestion/clientes/${slug}`);
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  };

  const openBookingDetail = useCallback(
    (bookingId: string, returnTab?: AdminTab) => {
      const resolvedReturn =
        returnTab ||
        (adminTab !== 'booking_detail' && adminTab !== 'edit_booking' && adminTab !== 'new_booking'
          ? adminTab
          : bookingReturnTab);
      saveScrollSnapshot(`origin:${resolvedReturn}`);
      if (resolvedReturn === 'agenda') {
        setAgendaScrollY(typeof window !== 'undefined' ? window.scrollY : 0);
      }
      setBookingReturnTab(resolvedReturn);
      setSelectedBookingId(bookingId);
      setIsAdminPanelOpen(false);
      setCurrentViewState('admin');
      setAdminTabState('booking_detail');
      if (typeof window !== 'undefined') {
        const isPRoute = window.location.pathname.startsWith('/p/');
        const prefix = isPRoute ? `/p/${currentTenant.slug}` : `/club/${currentTenant.slug}`;
        window.history.pushState(
          { ...(window.history.state || {}), bookingReturnTab: resolvedReturn },
          '',
          `${prefix}/gestion/reservas/${bookingId}`
        );
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      }
    },
    [adminTab, bookingReturnTab, currentTenant.slug, saveScrollSnapshot]
  );

  const [bookingFormSheet, setBookingFormSheet] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
    bookingId?: string | null;
    draft?: BookingDraft | null;
    syncAgendaDate?: boolean;
  } | null>(null);

  const [matchFormSheet, setMatchFormSheet] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
    matchId?: string | null;
    defaultDate?: string;
    defaultCourtId?: string;
    defaultVenueId?: string;
  } | null>(null);

  const [pendingMatchDetailId, setPendingMatchDetailId] = useState<string | null>(null);
  const [matchDetailReturnTab, setMatchDetailReturnTab] = useState<AdminTab>('matches');
  const [pendingTournamentDetailId, setPendingTournamentDetailId] = useState<string | null>(null);
  const [tournamentDetailReturnTab, setTournamentDetailReturnTab] = useState<AdminTab | null>(null);
  const [tournamentDetailReturnTeamId, setTournamentDetailReturnTeamId] = useState<string | null>(null);
  const [pendingTeamDetail, setPendingTeamDetail] = useState<{ teamId: string; tab?: string } | null>(null);

  const bookingFormSheetRef = React.useRef(bookingFormSheet);
  bookingFormSheetRef.current = bookingFormSheet;
  const matchFormSheetRef = React.useRef(matchFormSheet);
  matchFormSheetRef.current = matchFormSheet;

  const openNewBookingSheet = useCallback(
    (draft?: BookingDraft | null, opts?: { syncAgendaDate?: boolean }) => {
      saveScrollSnapshot('origin:sheet_booking');
      setIsAdminPanelOpen(false);
      if (typeof window !== 'undefined' && window.history.state?.adminSheet !== 'booking') {
        window.history.pushState(
          { ...(window.history.state || {}), adminSheet: 'booking' },
          '',
          window.location.href
        );
      }
      setBookingFormSheet({
        open: true,
        mode: 'create',
        bookingId: null,
        draft: draft || null,
        syncAgendaDate: opts?.syncAgendaDate ?? adminTab === 'agenda',
      });
    },
    [adminTab, saveScrollSnapshot]
  );

  const openEditBookingSheet = useCallback(
    (bookingId: string) => {
      saveScrollSnapshot('origin:sheet_booking');
      setIsAdminPanelOpen(false);
      if (typeof window !== 'undefined' && window.history.state?.adminSheet !== 'booking') {
        window.history.pushState(
          { ...(window.history.state || {}), adminSheet: 'booking' },
          '',
          window.location.href
        );
      }
      setBookingFormSheet({
        open: true,
        mode: 'edit',
        bookingId,
        draft: null,
        syncAgendaDate: adminTab === 'agenda',
      });
    },
    [adminTab, saveScrollSnapshot]
  );

  const closeBookingFormSheet = useCallback(() => {
    setBookingFormSheet(null);
    if (typeof window !== 'undefined' && window.history.state?.adminSheet === 'booking') {
      const nextState = { ...(window.history.state || {}) };
      delete nextState.adminSheet;
      window.history.replaceState(nextState, '', window.location.href);
    }
    const savedY = consumeScrollSnapshot('origin:sheet_booking');
    if (typeof savedY === 'number' && typeof window !== 'undefined') {
      requestAnimationFrame(() => window.scrollTo({ top: savedY, left: 0, behavior: 'instant' }));
    }
  }, [consumeScrollSnapshot]);

  const openNewMatchSheet = useCallback(
    (opts?: { defaultDate?: string; defaultCourtId?: string; defaultVenueId?: string }) => {
      saveScrollSnapshot('origin:sheet_match');
      setIsAdminPanelOpen(false);
      if (typeof window !== 'undefined' && window.history.state?.adminSheet !== 'match') {
        window.history.pushState(
          { ...(window.history.state || {}), adminSheet: 'match' },
          '',
          window.location.href
        );
      }
      setMatchFormSheet({
        open: true,
        mode: 'create',
        matchId: null,
        defaultDate: opts?.defaultDate,
        defaultCourtId: opts?.defaultCourtId,
        defaultVenueId: opts?.defaultVenueId,
      });
    },
    [saveScrollSnapshot]
  );

  const openEditMatchSheet = useCallback(
    (matchId: string) => {
      saveScrollSnapshot('origin:sheet_match');
      setIsAdminPanelOpen(false);
      if (typeof window !== 'undefined' && window.history.state?.adminSheet !== 'match') {
        window.history.pushState(
          { ...(window.history.state || {}), adminSheet: 'match' },
          '',
          window.location.href
        );
      }
      setMatchFormSheet({
        open: true,
        mode: 'edit',
        matchId,
      });
    },
    [saveScrollSnapshot]
  );

  const closeMatchFormSheet = useCallback(() => {
    setMatchFormSheet(null);
    if (typeof window !== 'undefined' && window.history.state?.adminSheet === 'match') {
      const nextState = { ...(window.history.state || {}) };
      delete nextState.adminSheet;
      window.history.replaceState(nextState, '', window.location.href);
    }
    const savedY = consumeScrollSnapshot('origin:sheet_match');
    if (typeof savedY === 'number' && typeof window !== 'undefined') {
      requestAnimationFrame(() => window.scrollTo({ top: savedY, left: 0, behavior: 'instant' }));
    }
  }, [consumeScrollSnapshot]);

  const openMatchDetail = useCallback(
    (matchId: string, returnTab?: AdminTab) => {
      const resolvedReturn =
        returnTab || (adminTab !== 'new_match' ? adminTab : matchDetailReturnTab);
      saveScrollSnapshot(`origin:${resolvedReturn}`);
      setMatchDetailReturnTab(resolvedReturn);
      setIsAdminPanelOpen(false);
      setPendingMatchDetailId(matchId);
      setCurrentViewState('admin');
      setAdminTabState('matches');
      if (typeof window !== 'undefined') {
        const isPRoute = window.location.pathname.startsWith('/p/');
        const prefix = isPRoute ? `/p/${currentTenant.slug}` : `/club/${currentTenant.slug}`;
        window.history.pushState({}, '', `${prefix}/gestion/partidas/${matchId}`);
      }
    },
    [adminTab, matchDetailReturnTab, currentTenant.slug, saveScrollSnapshot]
  );

  const clearPendingMatchDetail = useCallback(() => {
    setPendingMatchDetailId(null);
  }, []);

  const clearMatchDetailReturnTab = useCallback(() => {
    setMatchDetailReturnTab('matches');
  }, []);

  const openTournamentDetail = useCallback(
    (tournamentId: string, opts?: { returnTab?: AdminTab; returnTeamId?: string }) => {
      const resolvedReturn = opts?.returnTab ?? null;
      const resolvedTeamId = opts?.returnTeamId ?? null;
      if (resolvedReturn) {
        saveScrollSnapshot(`origin:${resolvedReturn}`);
      }
      setTournamentDetailReturnTab(resolvedReturn);
      setTournamentDetailReturnTeamId(resolvedTeamId);
      setIsAdminPanelOpen(false);
      setPendingTournamentDetailId(tournamentId);
      setCurrentViewState('admin');
      setAdminTabState('tournaments');
      if (typeof window !== 'undefined') {
        const isPRoute = window.location.pathname.startsWith('/p/');
        const prefix = isPRoute ? `/p/${currentTenant.slug}` : `/club/${currentTenant.slug}`;
        window.history.pushState({}, '', `${prefix}/gestion/competiciones/${tournamentId}`);
      }
    },
    [currentTenant.slug, saveScrollSnapshot]
  );

  const clearPendingTournamentDetail = useCallback(() => {
    setPendingTournamentDetailId(null);
  }, []);

  const clearTournamentDetailReturn = useCallback(() => {
    setTournamentDetailReturnTab(null);
    setTournamentDetailReturnTeamId(null);
  }, []);

  const returnToTeamFromTournament = useCallback((): boolean => {
    if (tournamentDetailReturnTab === 'teams' && tournamentDetailReturnTeamId) {
      const targetTeamId = tournamentDetailReturnTeamId;
      setTournamentDetailReturnTab(null);
      setTournamentDetailReturnTeamId(null);
      setPendingTeamDetail({ teamId: targetTeamId, tab: 'competitions' });
      setCurrentViewState('admin');
      setAdminTabState('teams');
      if (typeof window !== 'undefined') {
        const isPRoute = window.location.pathname.startsWith('/p/');
        const prefix = isPRoute ? `/p/${currentTenant.slug}` : `/club/${currentTenant.slug}`;
        window.history.pushState({}, '', `${prefix}/gestion/equipos`);
      }
      return true;
    }
    return false;
  }, [tournamentDetailReturnTab, tournamentDetailReturnTeamId, currentTenant.slug]);

  const clearPendingTeamDetail = useCallback(() => {
    setPendingTeamDetail(null);
  }, []);

  const openEditBooking = useCallback(
    (bookingId: string, returnTab?: AdminTab) => {
      const resolvedReturn = returnTab || bookingReturnTab;
      saveScrollSnapshot(`origin:${resolvedReturn}`);
      setBookingReturnTab(resolvedReturn);
      setSelectedBookingId(bookingId);
      setIsAdminPanelOpen(false);
      setCurrentViewState('admin');
      setAdminTabState('edit_booking');
      if (typeof window !== 'undefined') {
        const isPRoute = window.location.pathname.startsWith('/p/');
        const prefix = isPRoute ? `/p/${currentTenant.slug}` : `/club/${currentTenant.slug}`;
        window.history.pushState({}, '', `${prefix}/gestion/reservas/${bookingId}/editar`);
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      }
    },
    [bookingReturnTab, currentTenant.slug, saveScrollSnapshot]
  );

  const openAdminAiChat = useCallback(() => {
    setIsAdminPanelOpen(false);
    setAiSettingsFromChat(false);
    setAiAgentSubTabTarget(null);
    setIsAdminAiChatOpen(true);
  }, []);

  const closeAdminAiChat = useCallback(() => {
    setIsAdminAiChatOpen(false);
  }, []);

  const clearAiAgentSubTabTarget = useCallback(() => {
    setAiAgentSubTabTarget(null);
  }, []);

  const openAdminAiSettingsFromChat = useCallback(() => {
    if (adminTab !== 'ai_agent') {
      aiChatReturnRef.current = {
        tab: adminTab,
        scrollY: typeof window !== 'undefined' ? window.scrollY : 0,
      };
    }
    setIsAdminAiChatOpen(false);
    setAiSettingsFromChat(true);
    setAiAgentSubTabTarget('ajustes');
    setCurrentViewState('admin');
    setAdminTabState('ai_agent');
    if (typeof window !== 'undefined') {
      const isPRoute = window.location.pathname.startsWith('/p/');
      const prefix = isPRoute ? `/p/${currentTenant.slug}` : `/club/${currentTenant.slug}`;
      window.history.pushState({}, '', `${prefix}/gestion/agente-ia`);
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [adminTab, currentTenant.slug]);

  const returnFromAdminAiSettingsToChat = useCallback(() => {
    const origin = aiChatReturnRef.current;
    aiChatReturnRef.current = null;
    setAiSettingsFromChat(false);
    setAiAgentSubTabTarget(null);
    if (origin && origin.tab !== 'ai_agent') {
      setAdminTabState(origin.tab);
      if (typeof window !== 'undefined') {
        const isPRoute = window.location.pathname.startsWith('/p/');
        const prefix = isPRoute ? `/p/${currentTenant.slug}` : `/club/${currentTenant.slug}`;
        const slugPart = origin.tab === 'dashboard' ? '' : `/${origin.tab.replace(/_/g, '-')}`;
        window.history.pushState({}, '', `${prefix}/gestion${slugPart}`);
        requestAnimationFrame(() => {
          window.scrollTo({ top: origin.scrollY, left: 0, behavior: 'instant' });
        });
      }
    }
    setIsAdminAiChatOpen(true);
  }, [currentTenant.slug]);

  // Floating AI Chat
  const [aiMessages, setAiMessages] = useState<AIMessage[]>([
    {
      id: 'msg-1',
      sender: 'assistant',
      text: `¡Hola! Soy el asistente de ${currentTenant.name}. Puedo informarte de disponibilidad, escuela, torneos, estadísticas o ayudarte con tus reservas. ¿En qué te ayudo?`,
      timestamp: 'Ahora',
    },
  ]);
  const [isAiThinking, setIsAiThinking] = useState(false);

  const sendAIMessage = (text: string) => {
    if (!text.trim()) return;

    const userMsg: AIMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: 'Ahora',
    };

    setAiMessages((prev) => [...prev, userMsg]);
    setIsAiThinking(true);

    setTimeout(() => {
      let reply = '';
      const lower = text.toLowerCase();

      if (isCorporateLanding && currentView === 'public') {
        if (lower.includes('domótic') || lower.includes('domotic') || lower.includes('luz') || lower.includes('pin') || lower.includes('acceso')) {
          reply = 'La domótica de Setmio conecta relés IP y controladores de acceso para encender los focos LED automáticamente 5 minutos antes de cada reserva y emitir códigos PIN temporales válidos solo durante la franja reservada.';
        } else if (lower.includes('equipo') || lower.includes('jugador') || lower.includes('player')) {
          reply = 'Setmio Pro incluye módulos específicos para Equipos independientes y Jugador Profesional (oficina digital de atleta, clinics y patrocinadores), además de Setmio Player para estadísticas de partido, análisis de parejas/rivales y enlace directo con tus clubes.';
        } else if (lower.includes('marca blanca') || lower.includes('precio') || lower.includes('plan') || lower.includes('comision')) {
          reply = 'Setmio opera con marca blanca completa bajo tu propio dominio y sin comisiones por reserva ni por pista. Las suscripciones incluyen puesta en marcha guiada e importación inicial de datos.';
        } else {
          reply = 'Setmio unifica reservas, escuelas, torneos, pagos divididos directos al IBAN, domótica 24/7 y marca blanca para clubes, academias, entrenadores, administraciones públicas, federaciones, equipos y jugadores profesionales. ¿Sobre qué perfil te gustaría profundizar?';
        }
      } else if (currentTenant.type === 'PRO_PLAYER') {
        reply = `Hola. Soy el asistente oficial de ${currentTenant.name}. Actualmente ocupa el ranking FIP #${currentTenant.proPlayerStats?.fipRanking || 18}. Su próximo torneo es en Madrid. Para solicitudes de patrocinio, clinics o exhibiciones, puedes consultar la sección de Media Kit y Contacto.`;
      } else if (currentTenant.type === 'COACH') {
        reply = `Hola. Soy el asistente de ${currentTenant.name}. Ofrece clases individuales (tarifa ${currentTenant.coachStats?.hourlyRate || 45}€/h) y clinics grupales de fin de semana. ¿Buscas perfeccionar tu técnica o preparar torneos de competición?`;
      } else if (currentTenant.type === 'ONLINE_STORE') {
        reply = `¡Bienvenido a ${currentTenant.name}! Contamos con stock oficial de palas Bullpadel Vertex 04, Nox AT10 Agustín Tapia y calzado Asics con envíos 24h a toda la península. ¿Buscas una pala de control o potencia?`;
      } else if (lower.includes('pista') || lower.includes('reserv') || lower.includes('horario') || lower.includes('precio')) {
        const hoursLabel = currentTenant.settings?.openingHours?.[0]?.hours || '08:00 - 23:30';
        reply = `En ${currentTenant.name} disponemos de 8 pistas (7 cubiertas y 1 exterior) con césped Mondo Supercourt WPT. Las tarifas oscilan entre 18,00 € y 30,00 €/h. Horario entre semana: ${hoursLabel}. ¿Quieres consultar los huecos libres para hoy?`;
      } else if (lower.includes('escuela') || lower.includes('clase') || lower.includes('entrenador')) {
        reply = `Nuestra escuela oficial está dirigida por Mateo Varela (Nivel 2 FEP) y Laura Senra. Ofrecemos grupos de iniciación, perfeccionamiento y competición infantil desde 55€/mes.`;
      } else if (lower.includes('torneo') || lower.includes('competic')) {
        reply = `Actualmente tenemos abierta la inscripción para el "I Open Primavera Pádel San Mateo 2026" con 1.800€ en premios y material oficial Bullpadel.`;
      } else {
        reply = `Como asistente contextual de ${currentTenant.name}, puedo ayudarte con cualquier servicio deportivo, reservas y consultas. Todo el sistema está activo con aislamiento seguro de datos por club.`;
      }

      setAiMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: 'assistant',
          text: reply,
          timestamp: 'Ahora',
        },
      ]);
      setIsAiThinking(false);
    }, 600);
  };

  // ==========================================
  // MÓDULO DE PAGOS, FACTURACIÓN Y VERI*FACTU
  // ==========================================
  const [invoices, setInvoices] = useState<Invoice[]>(() =>
    readDemoState('setmio_demo_invoices_v6', INITIAL_INVOICES)
  );

  const [saasInvoices, setSaasInvoices] = useState<PlatformSaaSInvoice[]>(() =>
    readDemoState('setmio_demo_saas_invoices_v4', INITIAL_SAAS_INVOICES)
  );

  const syncInvoiceVerifactu = useCallback((invoiceId: string) => {
    setInvoices((prev) => {
      const lastSyncedHash =
        [...prev].reverse().find((i) => i.verifactu_status === 'synced' && i.verifactu_hash)
          ?.verifactu_hash || '';
      const next = prev.map((inv) => {
        if (inv.id !== invoiceId) return inv;
        const hash = buildVerifactuHash(inv, VERIFACTU_EMITTER_NIF, lastSyncedHash);
        const qr = buildVerifactuQrUrl(inv, VERIFACTU_EMITTER_NIF, hash);
        return {
          ...inv,
          verifactu_status: 'synced' as VerifactuStatus,
          verifactu_hash: hash,
          verifactu_qr_data: qr,
          verifactu_synced_at: new Date().toISOString(),
          verifactu_error_message: undefined,
        };
      });
      saveDemoState('setmio_demo_invoices_v6', next);
      return next;
    });
    triggerDemoToast(
      'Sincronizado con Veri*factu AEAT',
      'Factura transmitida a los servidores tributarios con encadenamiento SHA-256 y código QR generado conforme al RD 1007/2023.',
      'success'
    );
  }, [triggerDemoToast]);

  const syncAllVerifactu = useCallback(() => {
    setInvoices((prev) => {
      let count = 0;
      let chainHash =
        [...prev].reverse().find((i) => i.verifactu_status === 'synced' && i.verifactu_hash)
          ?.verifactu_hash || '';
      const next = prev.map((inv) => {
        if (inv.verifactu_status !== 'pending') return inv;
        count++;
        const hash = buildVerifactuHash(inv, VERIFACTU_EMITTER_NIF, chainHash);
        chainHash = hash;
        const qr = buildVerifactuQrUrl(inv, VERIFACTU_EMITTER_NIF, hash);
        return {
          ...inv,
          verifactu_status: 'synced' as VerifactuStatus,
          verifactu_hash: hash,
          verifactu_qr_data: qr,
          verifactu_synced_at: new Date().toISOString(),
          verifactu_error_message: undefined,
        };
      });
      saveDemoState('setmio_demo_invoices_v6', next);
      triggerDemoToast(
        'Lote Veri*factu Sincronizado',
        `Se han transmitido ${count} facturas pendientes a la Agencia Tributaria (AEAT) con firma digital y hash encadenado.`,
        'success'
      );
      return next;
    });
  }, [triggerDemoToast]);

  const createInvoice = useCallback((invoiceData: Partial<Invoice>) => {
    const fiscal = getCountryFiscalProfile(currentTenant?.country);
    let savedVat: number | undefined;
    try {
      const rawVat = localStorage.getItem('setmio_club_default_vat');
      if (rawVat !== null) savedVat = Number(rawVat);
    } catch {
      // Ignore storage errors
    }
    const taxRate = resolveClubTaxRate(currentTenant?.country, savedVat);
    const totalAmt = invoiceData.total || 28.0;
    const subtotal = Number((totalAmt / (1 + taxRate / 100)).toFixed(2));
    const taxAmount = Number((totalAmt - subtotal).toFixed(2));
    const currentYear = getTodayIso().slice(0, 4);
    const nextFacNumber = (list: Invoice[]) => {
      const facRegex = new RegExp(`^FAC-${currentYear}-(\\d+)$`);
      const maxNum = list.reduce((max, inv) => {
        const m = facRegex.exec(inv.number || '');
        return m ? Math.max(max, Number(m[1])) : max;
      }, 100);
      return `FAC-${currentYear}-${String(maxNum + 1).padStart(5, '0')}`;
    };
    const resolvedNumber = invoiceData.number || nextFacNumber(invoices);
    const resolvedVenueId =
      invoiceData.venueId && invoiceData.venueId !== 'all'
        ? invoiceData.venueId
        : operationalVenueId;
    const newInv: Invoice = {
      id: `inv-${Date.now()}`,
      tenantId: currentTenant.id,
      number: resolvedNumber,
      series: currentYear,
      issueDate: getTodayIso(),
      dueDate: getTodayIso(),
      status: invoiceData.status || 'paid',
      type: invoiceData.type || 'standard',
      customerName: invoiceData.customerName || 'Cliente General',
      customerNif:
        invoiceData.customerNif ?? (fiscal.isSpain ? VERIFACTU_DEFAULT_RECEPTOR_NIF : ''),
      customerEmail: invoiceData.customerEmail,
      concept: invoiceData.concept || 'Servicios Deportivos Pádel',
      category: invoiceData.category || 'courts',
      items: invoiceData.items || [
        {
          id: `ii-${Date.now()}`,
          description: invoiceData.concept || 'Servicios Deportivos Pádel',
          quantity: 1,
          unitPrice: totalAmt,
          taxPercent: taxRate,
          total: totalAmt,
        },
      ],
      subtotal,
      taxAmount,
      total: totalAmt,
      paymentMethod: invoiceData.paymentMethod || 'online',
      paymentDate: new Date().toISOString(),
      verifactu_status: 'opt_out',
      ...invoiceData,
      venueId: resolvedVenueId,
    };
    const isSpainTenant = (() => {
      const countryRaw = (currentTenant?.country || '').trim().toLowerCase();
      return !countryRaw || countryRaw === 'españa' || countryRaw === 'spain' || countryRaw === 'es';
    })();
    if (!isSpainTenant && newInv.verifactu_status === 'pending') {
      newInv.verifactu_status = 'opt_out';
    }
    setInvoices((prev) => {
      const safeNumber =
        !invoiceData.number && prev.some((i) => i.number === newInv.number)
          ? nextFacNumber(prev)
          : newInv.number;
      const next = [...prev, { ...newInv, number: safeNumber }];
      saveDemoState('setmio_demo_invoices_v6', next);
      return next;
    });
    triggerDemoToast(
      'Factura Emitida',
      isSpainTenant && newInv.verifactu_status === 'pending'
        ? `Factura ${newInv.number} generada para ${newInv.customerName}. Pendiente de sincronización Veri*factu.`
        : `Factura ${newInv.number} emitida para ${newInv.customerName}.`,
      'success'
    );
    return newInv;
  }, [currentTenant.id, currentTenant.country, invoices, operationalVenueId, triggerDemoToast]);

  const markInvoicePaid = useCallback((invoiceId: string) => {
    setInvoices((prev) => {
      const next = prev.map((inv) =>
        inv.id === invoiceId
          ? { ...inv, status: 'paid' as const, paymentDate: new Date().toISOString() }
          : inv
      );
      saveDemoState('setmio_demo_invoices_v6', next);
      return next;
    });
    triggerDemoToast('Cobro Registrado', 'La factura ha sido marcada como Pagada.', 'success');
  }, [triggerDemoToast]);

  const createRectificativeInvoice = useCallback((originalInvoiceId: string, reason: string) => {
    let createdRec: Invoice | null = null;
    const currentYear = getTodayIso().slice(0, 4);
    const nextRecNumber = (list: Invoice[]) => {
      const recRegex = new RegExp(`^REC-${currentYear}-(\\d+)$`);
      const maxNum = list.reduce((max, inv) => {
        const m = recRegex.exec(inv.number || '');
        return m ? Math.max(max, Number(m[1])) : max;
      }, 0);
      return `REC-${currentYear}-${String(maxNum + 1).padStart(5, '0')}`;
    };
    const isSpainTenant = (() => {
      const countryRaw = (currentTenant?.country || '').trim().toLowerCase();
      return !countryRaw || countryRaw === 'españa' || countryRaw === 'spain' || countryRaw === 'es';
    })();
    setInvoices((prev) => {
      const orig = prev.find((inv) => inv.id === originalInvoiceId);
      if (!orig) return prev;
      const recNumber = nextRecNumber(prev);
      const prevHash = isSpainTenant
        ? [...prev].reverse().find((i) => i.verifactu_status === 'synced' && i.verifactu_hash)
            ?.verifactu_hash || ''
        : '';
      const baseRec: Invoice = {
        id: `inv-rec-${Date.now()}`,
        tenantId: orig.tenantId,
        venueId: orig.venueId,
        venueName: orig.venueName,
        number: recNumber,
        series: `REC-${currentYear}`,
        issueDate: getTodayIso(),
        dueDate: getTodayIso(),
        status: 'rectified',
        type: 'rectificative',
        customerId: orig.customerId,
        customerName: orig.customerName,
        customerNif: orig.customerNif,
        customerEmail: orig.customerEmail,
        concept: `Factura Rectificativa de ${orig.number}: ${reason}`,
        category: orig.category,
        items: orig.items.map((it) => ({
          ...it,
          id: `ii-rec-${Date.now()}-${it.id}`,
          quantity: -it.quantity,
          total: -it.total,
        })),
        subtotal: -orig.subtotal,
        taxAmount: -orig.taxAmount,
        total: -orig.total,
        paymentMethod: orig.paymentMethod,
        paymentDate: new Date().toISOString(),
        verifactu_status: isSpainTenant ? 'synced' : 'opt_out',
        verifactu_synced_at: isSpainTenant ? new Date().toISOString() : undefined,
        notes: `Rectifica a la factura original ${orig.number}. Motivo: ${reason}`,
      };
      if (isSpainTenant) {
        const hash = buildVerifactuHash(baseRec, VERIFACTU_EMITTER_NIF, prevHash);
        createdRec = {
          ...baseRec,
          verifactu_hash: hash,
          verifactu_qr_data: buildVerifactuQrUrl(baseRec, VERIFACTU_EMITTER_NIF, hash),
        };
      } else {
        createdRec = baseRec;
      }
      const updatedOrig = { ...orig, status: 'rectified' as const };
      const next = [...prev.map((i) => (i.id === originalInvoiceId ? updatedOrig : i)), createdRec];
      saveDemoState('setmio_demo_invoices_v6', next);
      return next;
    });
    triggerDemoToast(
      'Factura Rectificativa Emitida',
      isSpainTenant
        ? 'Se ha emitido la factura rectificativa con importe negativo y sincronización Veri*factu.'
        : 'Se ha emitido la factura rectificativa con importe negativo.',
      'success'
    );
    return createdRec!;
  }, [currentTenant.country, triggerDemoToast]);

  const syncSaasInvoiceVerifactu = useCallback((invoiceId: string) => {
    setSaasInvoices((prev) => {
      const next = prev.map((inv) =>
        inv.id === invoiceId
          ? { ...inv, verifactu_status: 'synced' as VerifactuStatus }
          : inv
      );
      saveDemoState('setmio_demo_saas_invoices_v4', next);
      return next;
    });
    triggerDemoToast(
      'Factura SaaS Sincronizada',
      'Factura de suscripción Setmio Pro transmitida al registro tributario Veri*factu.',
      'success'
    );
  }, [triggerDemoToast]);

  const addAuditLog = useCallback(
    (entry: { actor?: string; role?: string; action: string; target: string; details: string; timestamp?: string; venueId?: string; venueName?: string }) => {
      const newLog: AuditLogItem = {
        id: generateUniqueId('log'),
        timestamp: entry.timestamp || 'Ahora mismo',
        actor: entry.actor || currentUser.email,
        role: entry.role || currentUser.role,
        action: entry.action,
        target: entry.target,
        details: entry.details,
        venueId: entry.venueId,
        venueName: entry.venueName,
      };
      setAuditLogs((prev) => [newLog, ...prev]);
    },
    [currentUser]
  );

  return (
    <AppContext.Provider
      value={{
        theme,
        effectiveTheme,
        setTheme,
        toggleTheme,
        corporateTheme,
        setCorporateTheme,
        toggleCorporateTheme,
        clubTheme,
        setClubTheme,
        toggleClubTheme,
        adminTheme,
        setAdminTheme,
        toggleAdminTheme,
        language,
        currentLanguage: language,
        setLanguage,
        adminLanguage,
        setAdminLanguage,
        t,
        i18n,

        searchModalOpen,
        setSearchModalOpen,
        onboardingOpen,
        setOnboardingOpen,

        isCorporateLanding,
        setIsCorporateLanding,
        navigateToClub,
        navigateToEntityWeb,
        viewEntityWeb,
        navigateToCorporate,

        currentView,
        setCurrentView,
        publicPage,
        setPublicPage,
        selectedArticleId,
        setSelectedArticleId,
        selectedProductId,
        setSelectedProductId,
        selectedTeamId,
        setSelectedTeamId,
        selectedCourtsForBooking,
        setSelectedCourtsForBooking,
        adminTab,
        setAdminTab,
        playerTab,
        setPlayerTab,

        tenants,
        currentTenant,
        updateCurrentTenant,
        switchTenant,
        plans,
        updatePlan,

        isMultiVenue,
        toggleMultiVenueMode,
        setIsMultiVenueMode,
        venues,
        allVenues,
        addVenue,
        updateVenue,
        archiveVenue,
        restoreVenue,
        updateVenueSettingsOverride,
        resetVenueSettingsOverride,
        getEffectiveVenueSettings,
        getAccessibleVenues,
        setUserAssignedVenues,
        selectedVenueId: effectiveSelectedVenueId,
        selectedVenue,
        setSelectedVenueId,
        operationalVenueId,
        setOperationalVenueId,
        isConsolidatedView,

        currentUser,
        authSessionChecked,
        hasSupabaseSession,
        authenticatedAdminEmail,
        isPasswordRecovery,
        passwordRecoveryError,
        clearPasswordRecoveryError,
        loginUser,
        requestPasswordReset,
        updatePasswordAndEnter,
        switchUserRole,
        logoutOrExitDemo,
        isSuperadmin,
        can,

        isClubOpen,
        toggleClubOpenState,
        isWhiteLabelPlayerPreview,
        setIsWhiteLabelPlayerPreview,
        enterWhiteLabelPlayerPreview,
        exitWhiteLabelPlayerPreview,

        activeDemoAccount,
        switchDemoAccount,

        courts,
        addCourt,
        updateCourt,
        deleteCourt,
        toggleCourtLight,
        openCourtDoor,
        toggleDeviceOnline,
        updateCourtRate,

        bookings,
        createBooking,
        updateBooking,
        cancelBooking,
        deleteBooking,
        markBookingPaid,
        posPendingCharge,
        setPosPendingCharge,

        openMatches,
        createOpenMatch,
        updateOpenMatch,
        deleteOpenMatch,
        joinOpenMatch,
        leaveOpenMatch,

        coaches,
        academyGroups,

        tournaments,
        createTournament,
        updateTournament,
        registerTournamentTeam,

        rankings,
        createRanking,
        updateRanking,
        linkTournamentToRanking,

        playerGroups,
        createPlayerGroup,
        updatePlayerGroup,
        deletePlayerGroup,
        groupConvocatorias,
        sendGroupConvocatoria,

        products,
        addProduct,
        updateProduct,
        decrementProductStock,
        deleteProduct,
        editingShopProductId,
        setEditingShopProductId,
        editingCafeProductId,
        setEditingCafeProductId,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        couponCode,
        discountPercent,
        applyCoupon,

        favorites,
        toggleFavorite,
        isFavorite,

        blogPosts,
        pageBlocks,
        updatePageBlocks,

        smartDevices,
        toggleSmartRelay,
        generateAccessPin,

        cafeProducts,
        addCafeProduct,
        updateCafeProduct,
        deleteCafeProduct,
        recordCafeSale,
        posTransactions,
        recordPosTransaction,

        auditLogs,
        addAuditLog,
        notifications,
        unreadNotificationsCount,
        markNotificationsAsRead,
        markSingleNotificationAsRead,
        sendNotification,

        customers,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        topUpCustomerWallet,

        selectedCustomerId,
        setSelectedCustomerId,
        playerOriginTab,
        setPlayerOriginTab,
        navigateToPlayerProfile,
        saveScrollSnapshot,
        consumeScrollSnapshot,

        aiMessages,
        sendAIMessage,
        isAiThinking,

        // Facturación, Pagos y Veri*factu
        invoices,
        syncInvoiceVerifactu,
        syncAllVerifactu,
        createInvoice,
        markInvoicePaid,
        createRectificativeInvoice,
        saasInvoices,
        syncSaasInvoiceVerifactu,

        demoToast,
        triggerDemoToast,
        clearDemoToast,

        newBookingDraft,
        setNewBookingDraft,
        agendaDate,
        setAgendaDate,
        agendaScrollY,
        setAgendaScrollY,
        shouldRestoreAgendaScroll,
        setShouldRestoreAgendaScroll,
        allBookingsFilters,
        setAllBookingsFilters,

        selectedBookingId,
        setSelectedBookingId,
        bookingReturnTab,
        setBookingReturnTab,
        openBookingDetail,
        openEditBooking,
        bookingFormSheet,
        openNewBookingSheet,
        openEditBookingSheet,
        closeBookingFormSheet,
        matchFormSheet,
        openNewMatchSheet,
        openEditMatchSheet,
        closeMatchFormSheet,
        pendingMatchDetailId,
        matchDetailReturnTab,
        openMatchDetail,
        clearPendingMatchDetail,
        clearMatchDetailReturnTab,
        pendingTournamentDetailId,
        tournamentDetailReturnTab,
        tournamentDetailReturnTeamId,
        pendingTeamDetail,
        openTournamentDetail,
        clearPendingTournamentDetail,
        clearTournamentDetailReturn,
        returnToTeamFromTournament,
        clearPendingTeamDetail,
        isAdminPanelOpen,
        setIsAdminPanelOpen,
        isAdminAiChatOpen,
        openAdminAiChat,
        closeAdminAiChat,
        aiAgentSubTabTarget,
        clearAiAgentSubTabTarget,
        aiSettingsFromChat,
        openAdminAiSettingsFromChat,
        returnFromAdminAiSettingsToChat,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
