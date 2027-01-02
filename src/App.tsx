import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  useApp,
  PublicPage,
  getLastActiveRoute,
  getSavedAdminSession,
  clearAdminSession,
  hasRecoveryParamsInLocation,
} from './context/AppContext';
import { RoleSelectorModal } from './components/common/RoleSelectorModal';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { DraggableAIAgent } from './components/common/DraggableAIAgent';
import { WhatsAppFloat } from './components/common/WhatsAppFloat';
import { PWAInstallPrompt } from './components/common/PWAInstallPrompt';
import { OfflineBanner } from './components/common/OfflineBanner';
import { CartDrawer } from './components/public/CartDrawer';
import { AuthModal } from './components/public/AuthModal';
import { AppErrorBoundary } from './components/common/AppErrorBoundary';
import { getClubThemeCssVars } from './lib/clubTheme';
import { getAdminNavConfig, canAccessAdminTab } from './lib/adminNavigation';
import { buildClubAdminPath } from './lib/bookingStatus';

// Public views
import { PublicEntityLanding } from './components/public/PublicEntityLanding';
import { HomeView } from './components/public/HomeView';
import { AboutClubView } from './components/public/AboutClubView';
import { CourtsView } from './components/public/CourtsView';
import { BookingFlow } from './components/public/BookingFlow';
import { OpenMatchesView } from './components/public/OpenMatchesView';
import { AcademyView } from './components/public/AcademyView';
import { TournamentsView } from './components/public/TournamentsView';
import { ShopView } from './components/public/ShopView';
import { TeamsView } from './components/public/TeamsView';
import { BlogView } from './components/public/BlogView';
import { ContactFAQView } from './components/public/ContactFAQView';
import { ClubContactFAQView } from './components/public/ClubContactFAQView';
import { LegalView } from './components/public/LegalView';
import { SetmioCorporateLanding } from './components/public/SetmioCorporateLanding';
import { FeaturesView } from './components/public/FeaturesView';
import { CORPORATE_MODULES, LEGACY_MODULE_SLUG_REDIRECTS } from './components/public/corporate/corporateData';
import { CORPORATE_BLOG_POSTS } from './data/corporateBlogData';
import { PricingView } from './components/public/PricingView';
import { ModulosDomoticaPage } from './components/public/ModulosDomoticaPage';
import { SolucionesPage } from './components/public/SolucionesPage';
import { ProOverviewPage } from './components/public/ProOverviewPage';
import { CorporateLayout } from './components/public/CorporateLayout';
import { PlayerPublicProfileView } from './components/public/PlayerPublicProfileView';
import { ParaJugadoresPage } from './components/public/ParaJugadoresPage';
import { DemosPage } from './components/public/DemosPage';
import { RegisterPage } from './components/public/RegisterPage';
import { LoginPage } from './components/public/LoginPage';
import { NotFoundPage } from './components/public/NotFoundPage';
import { getCorporateCommon, getFeaturesCopy, getPagesCopy } from './locales/corporate';

// Admin views
import { AdminLayout } from './components/admin/AdminLayout';
import { ContextualDashboard } from './components/admin/dashboards/ContextualDashboard';
import { AdminAgenda } from './components/admin/AdminAgenda';
import { AdminCourtsManagement } from './components/admin/AdminCourtsManagement';
import { AllBookingsPage } from './components/admin/AllBookingsPage';
import { AdminCustomers, NewCustomerPage } from './components/admin/AdminCustomers';
import { AdminTeams } from './components/admin/AdminTeams';
import { AdminSchool } from './components/admin/AdminSchool';
import { AdminTournaments } from './components/admin/AdminTournaments';
import { AdminMatches } from './components/admin/AdminMatches';
import { NewMatchPage } from './components/admin/NewMatchPage';
import { NewBookingPage } from './components/admin/NewBookingPage';
import { BookingDetailPage } from './components/admin/ReservationDrawer';
import { AdminShopOrders, NewShopProductPage } from './components/admin/AdminShopOrders';
import { AdminSmartCourts } from './components/admin/AdminSmartCourts';
import { AdminCafePOS, NewCafeProductPage } from './components/admin/AdminCafePOS';
import { AdminWebEditor } from './components/admin/AdminWebEditor';
import { AdminDomains } from './components/admin/AdminDomains';
import { AdminSubscription } from './components/admin/AdminSubscription';
import { AdminSettings } from './components/admin/AdminSettings';
import { AdminInvoices } from './components/admin/AdminInvoices';
import { AdminStaff, NewStaffPage } from './components/admin/AdminStaff';
import { AdminAIAgent } from './components/admin/AdminAIAgent';

// Player & HQ views
import { PlayerPortal } from './components/player/PlayerPortal';
import { SuperadminHQ } from './components/hq/SuperadminHQ';
import { CoachPortal } from './components/coach/CoachPortal';
import { ProAthletePortal } from './components/athlete/ProAthletePortal';
import { OrganizerPortal } from './components/organizer/OrganizerPortal';

import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export function App() {
  const {
    currentView,
    setCurrentView,
    currentTenant,
    tenants,
    switchTenant,
    publicPage,
    setPublicPage,
    adminTab,
    setAdminTab,
    demoToast,
    clearDemoToast,
    isCorporateLanding,
    setIsCorporateLanding,
    navigateToClub,
    currentUser,
    authSessionChecked,
    hasSupabaseSession,
    authenticatedAdminEmail,
    navigateToCorporate,
    isWhiteLabelPlayerPreview,
    setIsWhiteLabelPlayerPreview,
    language,
    isMultiVenue,
    setIsMultiVenueMode,
    getAccessibleVenues,
    triggerDemoToast,
    agendaScrollY,
    shouldRestoreAgendaScroll,
    setShouldRestoreAgendaScroll,
    selectedBookingId,
    setSelectedBookingId,
    consumeScrollSnapshot,
  } = useApp();

  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [roleSelectorOpen, setRoleSelectorOpen] = useState(false);
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [routePath, setRoutePath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '') || '/' : '/'
  );
  const blockedRedirectKeyRef = useRef<string | null>(null);

  const accessibleVenues = getAccessibleVenues();
  const adminNavConfig = useMemo(
    () => getAdminNavConfig(currentTenant, currentUser, isMultiVenue, accessibleVenues),
    [currentTenant, currentUser, isMultiVenue, accessibleVenues]
  );

  useEffect(() => {
    if (currentView !== 'admin' || isCorporateLanding) {
      blockedRedirectKeyRef.current = null;
      return;
    }
    if (
      (currentTenant.type === 'PADEL_CLUB' || currentTenant.type === 'ACADEMY') &&
      (currentUser?.role === 'COACH' || currentUser?.role === 'ACADEMY_MANAGER')
    ) {
      const isDirectorRole = currentUser.role === 'ACADEMY_MANAGER';
      const guardKey = `${currentUser.role}:${window.location.pathname}`;
      setCurrentView('coach');
      if (typeof window !== 'undefined') {
        const targetPath = `/club/${currentTenant.slug}/${isDirectorRole ? 'director' : 'profesor'}`;
        if (window.location.pathname !== targetPath) {
          window.history.replaceState({}, '', targetPath);
        }
      }
      if (blockedRedirectKeyRef.current !== guardKey) {
        blockedRedirectKeyRef.current = guardKey;
        triggerDemoToast(
          isDirectorRole ? 'Vista Director de escuela' : 'Acceso restringido',
          isDirectorRole
            ? 'Accedes al panel de dirección con calendario de clases, grupos, monitores y nóminas.'
            : 'Esta sección no está disponible para el perfil de profesor.',
          isDirectorRole ? 'info' : 'warning'
        );
      }
      return;
    }
    if (!canAccessAdminTab(adminTab, adminNavConfig)) {
      const guardKey = `${currentUser?.role || 'anon'}:${adminTab}`;
      setAdminTab('dashboard');
      if (typeof window !== 'undefined') {
        const homePath = buildClubAdminPath('/gestion', currentTenant.slug);
        if (window.location.pathname !== homePath) {
          window.history.replaceState({}, '', homePath);
        }
      }
      if (blockedRedirectKeyRef.current !== guardKey) {
        blockedRedirectKeyRef.current = guardKey;
        triggerDemoToast(
          'Acceso restringido',
          'Esta sección es exclusiva del administrador del club.',
          'warning'
        );
      }
    } else {
      blockedRedirectKeyRef.current = null;
    }
  }, [
    currentView,
    isCorporateLanding,
    adminTab,
    adminNavConfig,
    currentUser?.role,
    currentTenant.slug,
    currentTenant.type,
    setAdminTab,
    setCurrentView,
    triggerDemoToast,
  ]);

  const navigatePublic = (path: string) => {
    if (typeof window !== 'undefined' && window.location.pathname !== path) {
      window.history.pushState({}, '', path);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const closeRegistration = () => {
    setAuthOpen(false);
    setRegistrationOpen(false);
    navigatePublic('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const isAdminBrandRole =
      currentUser?.role === 'SUPERADMIN' ||
      currentUser?.role === 'TENANT_OWNER' ||
      currentUser?.role === 'TENANT_ADMIN' ||
      currentUser?.role === 'RECEPTION' ||
      currentUser?.role === 'STAFF' ||
      currentUser?.role === 'ACADEMY_MANAGER' ||
      currentUser?.role === 'TOURNAMENT_ORGANIZER' ||
      currentUser?.role === 'PROFESSIONAL_PLAYER' ||
      currentUser?.role === 'COACH';

    const clubName = currentTenant?.name || 'Club de Pádel';

    if (currentView === 'hq') {
      document.title = 'Setmio HQ — Superadmin Plataforma';
      return;
    }
    if (currentView === 'public') {
      if (!isCorporateLanding) {
        const defaultRoleTitle =
          currentTenant?.type === 'ACADEMY'
            ? `${clubName} — Escuela, grupos y monitores`
            : currentTenant?.type === 'COACH'
              ? `${clubName} — Clases de pádel y bonos`
              : currentTenant?.type === 'PRO_PLAYER'
                ? `${clubName} — Temporada, resultados y patrocinadores`
                : currentTenant?.type === 'TOURNAMENT_ORGANIZER'
                  ? `${clubName} — Eventos, inscripciones y patrocinadores`
                  : `${clubName} — Reservas online, escuela y tienda`;
        const title = currentTenant?.branding?.seoTitle || defaultRoleTitle;
        document.title = title;
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc && currentTenant?.branding?.seoDescription) {
          metaDesc.setAttribute('content', currentTenant.branding.seoDescription);
        }
        return;
      }
      const common = getCorporateCommon(language);
      const currentPath =
        (typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '') : routePath) || '/';

      if (publicPage === 'features') {
        const featuresCopy = getFeaturesCopy(language);
        if (
          currentPath.startsWith('/modulos/') ||
          currentPath.startsWith('/funcionalidades/')
        ) {
          const slug = currentPath.replace(/^\/(modulos|funcionalidades)\//, '').trim();
          const canonicalId = LEGACY_MODULE_SLUG_REDIRECTS[slug] || slug;
          const matchedModule = CORPORATE_MODULES.find((m) => m.id === canonicalId);
          const localizedModule = matchedModule ? featuresCopy.modules[matchedModule.id] : undefined;
          document.title = matchedModule
            ? `${localizedModule?.title || matchedModule.title} — Setmio`
            : featuresCopy.notFoundPageTitle;
          return;
        }
        document.title = common.pageTitles.features;
        return;
      }

      if (publicPage === 'blog') {
        const blogCopy = getPagesCopy(language).blog;
        if (currentPath.startsWith('/blog/')) {
          const slug = currentPath.replace(/^\/blog\//, '').trim();
          const matchedPost = CORPORATE_BLOG_POSTS.find((p) => p.slug === slug || p.id === slug);
          const localizedPost = matchedPost
            ? (blogCopy.posts as Record<string, { title?: string } | undefined>)[matchedPost.id]
            : undefined;
          document.title = matchedPost
            ? `${localizedPost?.title || matchedPost.title}${blogCopy.pageTitleSuffix}`
            : blogCopy.pageTitleNotFound;
          return;
        }
        document.title = blogCopy.pageTitleList;
        return;
      }

      const regCopy = getPagesCopy(language).register;
      const corporateTitles: Partial<Record<PublicPage, string>> = {
        home: common.pageTitles.home,
        pro: common.pageTitles.pro,
        modules: common.pageTitles.modules,
        pricing: common.pageTitles.pricing,
        contact: common.pageTitles.contact,
        legal: common.pageTitles.legal,
        solutions: common.pageTitles.solutions,
        solution_clubs: common.pageTitles.solution_clubs,
        solution_schools: common.pageTitles.solution_schools,
        solution_coaches: common.pageTitles.solution_coaches,
        solution_councils: common.pageTitles.solution_councils,
        solution_federations: common.pageTitles.solution_federations,
        solution_teams: common.pageTitles.solution_teams,
        solution_pro_players: common.pageTitles.solution_pro_players,
        solution_event_organizers: common.pageTitles.solution_event_organizers,
        players_app: common.pageTitles.players_app,
        demo: common.pageTitles.demos,
        register_step_1: regCopy.pageTitleTemplate.replace('{step}', '1'),
        register_step_2: regCopy.pageTitleTemplate.replace('{step}', '2'),
        register_step_3: regCopy.pageTitleTemplate.replace('{step}', '3'),
        register_step_4: regCopy.pageTitleTemplate.replace('{step}', '4'),
        login: common.pageTitles.login,
        forgot_password: common.pageTitles.forgot_password,
        reset_password: 'Nueva contraseña — Setmio',
        not_found: common.pageTitles.fallback,
      };

      document.title =
        corporateTitles[publicPage] ||
        common.pageTitles.home;
      return;
    }
    if (currentView === 'player') {
      if (isWhiteLabelPlayerPreview && currentTenant.type === 'ACADEMY') {
        const studentName = currentUser?.name || 'Marcos Pardo';
        const academyLabel = currentTenant.shortName || clubName;
        document.title = `${studentName} · Alumno — ${academyLabel}`;
        return;
      }
      document.title = isWhiteLabelPlayerPreview
        ? `${clubName} — Área de Jugador`
        : 'Setmio Player — Tu nivel, entrenamientos y partidos';
      return;
    }
    if (currentView === 'coach') {
      const coachPersona = currentUser?.name?.split(' (')[0] || 'Laura Senra';
      if (currentTenant.type === 'PADEL_CLUB' || currentTenant.type === 'ACADEMY') {
        const roleLabel =
          currentUser?.role === 'ACADEMY_MANAGER' ? 'Director de escuela' : 'Profesor';
        document.title = `Setmio — ${roleLabel} · ${coachPersona} (${clubName})`;
      } else {
        document.title = `Setmio Coach — ${clubName}`;
      }
      return;
    }
    if (currentView === 'admin') {
      if (currentTenant.type === 'PADEL_CLUB' && currentUser?.role === 'RECEPTION') {
        const receptionPersona = currentUser?.name?.split(' (')[0] || 'Marcos Soto';
        document.title = `Setmio — Recepción · ${receptionPersona} (${clubName})`;
        return;
      }
      document.title = isAdminBrandRole
        ? `Setmio — ${clubName}`
        : `${clubName} — Gestión del Club`;
      return;
    }
    document.title = clubName;
  }, [
    currentView,
    isCorporateLanding,
    isWhiteLabelPlayerPreview,
    currentTenant?.name,
    currentTenant?.type,
    currentUser?.role,
    currentUser?.name,
    publicPage,
    adminTab,
    routePath,
    language,
  ]);

  useEffect(() => {
    const routeToPage: Record<string, typeof publicPage> = {
      '/': 'home',
      '/pro': 'pro',
      '/funcionalidades': 'features',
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
      '/para-jugadores': 'players_app',
      '/jugadores': 'players_app',
      '/domotica': 'modules',
      '/modulos-domotica': 'modules',
      '/demo': 'demo',
      '/blog': 'blog',
      '/contacto': 'contact',
      '/soporte': 'contact',
      '/legal': 'legal',
      '/precios': 'pricing',
    };
    const legacySolutionRedirects: Record<string, { path: string; page: PublicPage }> = {
      '/soluciones/clubes-padel': { path: '/soluciones/clubes', page: 'solution_clubs' },
      '/soluciones/academias-escuelas': { path: '/soluciones/escuelas', page: 'solution_schools' },
      '/soluciones/entrenadores': { path: '/soluciones/profesores', page: 'solution_coaches' },
      '/soluciones/jugador-profesional': {
        path: '/soluciones/jugadores-profesionales',
        page: 'solution_pro_players',
      },
    };
    const syncRoute = () => {
      const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
      const normalizedPath = pathname.replace(/\/+$/, '') || '/';
      setRoutePath(normalizedPath);

      // Arranque predeterminado: La aplicación debe cargar por defecto en la página de inicio de la web pública de Setmio
      if (pathname === '/' || pathname === '') {
        if (hasRecoveryParamsInLocation()) {
          setAuthOpen(false);
          setRegistrationOpen(false);
          setIsCorporateLanding(true);
          setCurrentView('public');
          setPublicPage('reset_password');
          return;
        }
        setIsCorporateLanding(true);
        setCurrentView('public');
        setPublicPage('home');
        return;
      }

      if (pathname === '/hq' || pathname.startsWith('/hq/') || pathname === '/superadmin' || pathname.startsWith('/superadmin/')) {
        setIsCorporateLanding(false);
        setCurrentView('hq');
        return;
      }

      if (pathname === '/demo') {
        setIsCorporateLanding(true);
        setCurrentView('public');
        setPublicPage('demo');
        return;
      }

      // URLs con prefijo de entidad (/p/[slug] o /club/[slug])
      if (pathname.startsWith('/p/') || pathname.startsWith('/club/')) {
        const prefix = pathname.startsWith('/p/') ? '/p/' : '/club/';
        const parts = pathname.replace(prefix, '').split('/');
        const slug = parts[0];
        const remaining = '/' + parts.slice(1).join('/');
        const target = tenants.find((t) => t.slug === slug || t.id === slug);
        if (target) {
          switchTenant(target.id, { silent: true });
          if (target.type === 'ACADEMY' && prefix === '/club/') {
            const canonicalPath =
              remaining === '/' ? `/p/${slug}` : `/p/${slug}${remaining}`;
            const fullCanonical = `${canonicalPath}${window.location.search || ''}${window.location.hash || ''}`;
            window.history.replaceState(window.history.state, '', fullCanonical);
          }
        }
        setIsCorporateLanding(false);

        // Si la ruta restante está vacía o es la raíz del club:
        // La web pública del club (/club/:slug o /p/:slug) SIEMPRE abre la web pública sin secuestrar al usuario hacia admin
        if (!remaining || remaining === '/') {
          setCurrentView('public');
          setPublicPage('home');
          return;
        }

        // Si la ruta restante corresponde a gestión / admin
        if (remaining === '/gestion' || remaining.startsWith('/gestion/') || remaining === '/admin' || remaining.startsWith('/admin/')) {
          setCurrentView('admin');
          if (remaining.includes('/partidas/nueva') || remaining.includes('/nueva-partida')) setAdminTab('new_match');
          else if (remaining.includes('/partidas')) setAdminTab('matches');
          else if (remaining.includes('/reservas/nueva') || remaining.includes('/nueva-reserva')) setAdminTab('new_booking');
          else if (remaining.includes('/reservas/todas') || remaining.includes('/todas-las-reservas')) setAdminTab('all_bookings');
          else if (/^\/(?:gestion|admin)\/reservas\/([^/]+)\/editar\/?$/.test(remaining)) {
            const match = remaining.match(/^\/(?:gestion|admin)\/reservas\/([^/]+)\/editar\/?$/);
            if (match?.[1]) setSelectedBookingId(decodeURIComponent(match[1]));
            setAdminTab('edit_booking');
          }
          else if (/^\/(?:gestion|admin)\/reservas\/([^/]+)\/?$/.test(remaining)) {
            const match = remaining.match(/^\/(?:gestion|admin)\/reservas\/([^/]+)\/?$/);
            if (match?.[1]) setSelectedBookingId(decodeURIComponent(match[1]));
            setAdminTab('booking_detail');
          }
          else if (remaining.includes('/reservas')) setAdminTab('agenda');
          else if (remaining.includes('/pistas') || remaining.includes('/domotica')) setAdminTab('courts_management');
          else if (remaining.includes('/tpv/productos/nuevo') || remaining.includes('/pos/productos/nuevo')) setAdminTab('new_cafe_product');
          else if (remaining.includes('/tpv') || remaining.includes('/pos') || remaining.includes('/caja')) setAdminTab('pos_cafe');
          else if (remaining.includes('/facturacion') || remaining.includes('/ingresos')) setAdminTab('invoicing');
          else if (remaining.includes('/escuela')) setAdminTab('academy');
          else if (remaining.includes('/torneos') || remaining.includes('/competiciones')) setAdminTab('tournaments');
          else if (remaining.includes('/tienda/productos/nuevo')) setAdminTab('new_product');
          else if (remaining.includes('/tienda')) setAdminTab('shop');
          else if (remaining.includes('/equipos')) setAdminTab('teams');
          else if (
            remaining.includes('/clientes/nuevo') ||
            remaining.includes('/socios/nuevo') ||
            remaining.includes('/jugadores/nuevo')
          ) setAdminTab('new_customer');
          else if (remaining.includes('/socios') || remaining.includes('/crm') || remaining.includes('/clientes') || remaining.includes('/jugadores')) setAdminTab('customers');
          else if (remaining.includes('/personal/nuevo')) setAdminTab('new_staff');
          else if (remaining.includes('/personal') || remaining.includes('/profesores')) setAdminTab('staff');
          else if (remaining.includes('/editor-web') || remaining.includes('/marca-blanca')) setAdminTab('web_editor');
          else if (remaining.includes('/dominios')) setAdminTab('domains');
          else if (remaining.includes('/suscripcion')) setAdminTab('subscription');
          else if (remaining.includes('/agente-ia')) setAdminTab('ai_agent');
          else if (remaining.includes('/ajustes') || remaining.includes('/configuracion')) setAdminTab('settings');
          else setAdminTab('dashboard');
          return;
        }

        // Si la ruta restante corresponde a portal de jugador marca blanca del club
        if (remaining.startsWith('/app') || remaining.startsWith('/jugador')) {
          setIsWhiteLabelPlayerPreview(true);
          setCurrentView('player');
          return;
        }

        // Si la ruta restante corresponde a Superadmin HQ
        if (remaining === '/hq' || remaining.startsWith('/hq/') || remaining === '/superadmin' || remaining.startsWith('/superadmin/')) {
          setCurrentView('hq');
          return;
        }

        // Si la ruta restante corresponde a portal de profesor o director de escuela
        if (
          remaining.startsWith('/profesor') ||
          remaining.startsWith('/director') ||
          remaining.startsWith('/coach')
        ) {
          setCurrentView('coach');
          return;
        }

        // Si la ruta restante corresponde a la web pública del club
        const cleanRemaining = remaining.replace(/^\//, '');
        const clubPublicPages: Record<string, typeof publicPage> = {
          'pistas': 'courts',
          'escuela': 'academy',
          'partidas': 'matches',
          'torneos': 'tournaments',
          'tienda': 'shop',
          'equipos': 'teams',
          'contacto': 'contact',
          'reservar': 'booking',
          'quienes-somos': 'club',
          'club': 'club',
          'legal': 'legal',
        };
        if (clubPublicPages[cleanRemaining]) {
          setCurrentView('public');
          setPublicPage(clubPublicPages[cleanRemaining]);
          return;
        }

        setCurrentView('public');
        setPublicPage('home');
        return;
      }

      // URLs de blog y módulos corporativos (L2 / L3)
      if (pathname === '/blog' || pathname.startsWith('/blog/')) {
        setCurrentView('public');
        setPublicPage('blog');
        return;
      }
      if (normalizedPath === '/modulos') {
        if (typeof window !== 'undefined') {
          window.history.replaceState({}, '', '/funcionalidades');
        }
        setIsCorporateLanding(true);
        setCurrentView('public');
        setPublicPage('features');
        return;
      }
      if (normalizedPath.startsWith('/modulos/') || normalizedPath.startsWith('/funcionalidades/')) {
        const slug = normalizedPath.replace(/^\/(modulos|funcionalidades)\//, '').trim();
        const mappedId = LEGACY_MODULE_SLUG_REDIRECTS[slug];
        if (mappedId === 'domotica-accesos' || slug === 'domotica-accesos') {
          if (typeof window !== 'undefined') {
            window.history.replaceState({}, '', '/domotica');
          }
          setIsCorporateLanding(true);
          setCurrentView('public');
          setPublicPage('modules');
          return;
        }
        if (mappedId) {
          if (typeof window !== 'undefined') {
            window.history.replaceState({}, '', `/modulos/${mappedId}`);
          }
          setIsCorporateLanding(true);
          setCurrentView('public');
          setPublicPage('features');
          return;
        }
        if (
          normalizedPath.startsWith('/funcionalidades/') &&
          CORPORATE_MODULES.some((m) => m.id === slug)
        ) {
          if (typeof window !== 'undefined') {
            window.history.replaceState({}, '', `/modulos/${slug}`);
          }
        }
        setIsCorporateLanding(true);
        setCurrentView('public');
        setPublicPage('features');
        return;
      }
      if (pathname === '/admin' || pathname === '/gestion') {
        setCurrentView('admin');
        setAdminTab('dashboard');
        return;
      }
      if (
        pathname === '/admin/partidas/nueva' ||
        pathname === '/gestion/partidas/nueva' ||
        pathname === '/gestion/nueva-partida'
      ) {
        setCurrentView('admin');
        setAdminTab('new_match');
        return;
      }
      if (
        pathname === '/admin/partidas' ||
        pathname === '/gestion/partidas' ||
        pathname.startsWith('/admin/partidas/') ||
        pathname.startsWith('/gestion/partidas/')
      ) {
        setCurrentView('admin');
        setAdminTab('matches');
        return;
      }
      if (
        pathname === '/admin/reservas/nueva' ||
        pathname === '/gestion/reservas/nueva' ||
        pathname === '/gestion/nueva-reserva'
      ) {
        setCurrentView('admin');
        setAdminTab('new_booking');
        return;
      }
      if (
        pathname === '/admin/reservas/todas' ||
        pathname === '/gestion/todas-las-reservas' ||
        pathname === '/admin/todas-las-reservas'
      ) {
        setCurrentView('admin');
        setAdminTab('all_bookings');
        return;
      }
      if (
        /^\/(?:admin|gestion)\/reservas\/([^/]+)\/editar\/?$/.test(pathname)
      ) {
        const match = pathname.match(/^\/(?:admin|gestion)\/reservas\/([^/]+)\/editar\/?$/);
        if (match?.[1]) setSelectedBookingId(decodeURIComponent(match[1]));
        setCurrentView('admin');
        setAdminTab('edit_booking');
        return;
      }
      if (
        /^\/(?:admin|gestion)\/reservas\/([^/]+)\/?$/.test(pathname)
      ) {
        const match = pathname.match(/^\/(?:admin|gestion)\/reservas\/([^/]+)\/?$/);
        if (match?.[1]) setSelectedBookingId(decodeURIComponent(match[1]));
        setCurrentView('admin');
        setAdminTab('booking_detail');
        return;
      }
      if (
        pathname === '/admin/reservas' ||
        pathname.startsWith('/admin/reservas/') ||
        pathname === '/gestion/reservas' ||
        pathname.startsWith('/gestion/reservas/')
      ) {
        setCurrentView('admin');
        setAdminTab('agenda');
        return;
      }
      if (
        pathname === '/admin/personal/nuevo' ||
        pathname === '/gestion/personal/nuevo'
      ) {
        setCurrentView('admin');
        setAdminTab('new_staff');
        return;
      }
      if (
        pathname === '/admin/personal' ||
        pathname === '/gestion/personal' ||
        pathname === '/admin/profesores' ||
        pathname === '/gestion/profesores' ||
        pathname.startsWith('/admin/personal/') ||
        pathname.startsWith('/gestion/personal/')
      ) {
        setCurrentView('admin');
        setAdminTab('staff');
        return;
      }
      if (pathname === '/admin/pistas' || pathname === '/gestion/pistas') {
        setCurrentView('admin');
        setAdminTab('courts_management');
        return;
      }
      if (pathname === '/admin/domotica' || pathname === '/gestion/domotica' || pathname === '/gestion/pistas-inteligentes') {
        setCurrentView('admin');
        setAdminTab('courts_management');
        return;
      }
      if (pathname === '/gestion/ajustes/ia' || pathname.endsWith('/ia')) {
        setCurrentView('admin');
        setAdminTab('settings');
        return;
      }
      if (
        pathname === '/admin/clientes/nuevo' ||
        pathname === '/gestion/clientes/nuevo' ||
        pathname === '/gestion/socios/nuevo'
      ) {
        setCurrentView('admin');
        setAdminTab('new_customer');
        return;
      }
      if (
        pathname === '/admin/socios' ||
        pathname === '/admin/crm' ||
        pathname === '/admin/clientes' ||
        pathname === '/gestion/socios' ||
        pathname === '/gestion/crm' ||
        pathname === '/gestion/clientes' ||
        pathname.startsWith('/gestion/clientes/')
      ) {
        setCurrentView('admin');
        setAdminTab('customers');
        return;
      }
      if (pathname.startsWith('/gestion/jugadores/')) {
        setCurrentView('admin');
        setAdminTab('customers');
        return;
      }
      if (
        pathname === '/admin/competiciones' ||
        pathname === '/gestion/competiciones' ||
        pathname.startsWith('/admin/competiciones/') ||
        pathname.startsWith('/gestion/competiciones/') ||
        pathname === '/admin/torneos' ||
        pathname.startsWith('/admin/torneos/') ||
        pathname.startsWith('/gestion/torneos/')
      ) {
        setCurrentView('admin');
        setAdminTab('tournaments');
        return;
      }
      if (pathname === '/gestion/escuela' || pathname === '/admin/escuela') {
        setCurrentView('admin');
        setAdminTab('academy');
        return;
      }
      if (
        pathname === '/gestion/tpv/productos/nuevo' ||
        pathname === '/admin/tpv/productos/nuevo'
      ) {
        setCurrentView('admin');
        setAdminTab('new_cafe_product');
        return;
      }
      if (
        pathname === '/gestion/tpv' ||
        pathname === '/admin/tpv' ||
        pathname === '/gestion/pos' ||
        pathname === '/admin/pos' ||
        pathname === '/gestion/caja'
      ) {
        setCurrentView('admin');
        setAdminTab('pos_cafe');
        return;
      }
      if (
        pathname === '/gestion/facturacion' ||
        pathname === '/admin/facturacion' ||
        pathname === '/gestion/ingresos' ||
        pathname === '/admin/ingresos' ||
        pathname === '/admin/pagos' ||
        pathname === '/gestion/pagos' ||
        pathname.startsWith('/admin/facturacion/') ||
        pathname.startsWith('/gestion/facturacion/')
      ) {
        setCurrentView('admin');
        setAdminTab('invoicing');
        return;
      }
      if (
        pathname === '/gestion/tienda/productos/nuevo' ||
        pathname === '/admin/tienda/productos/nuevo'
      ) {
        setCurrentView('admin');
        setAdminTab('new_product');
        return;
      }
      if (
        pathname === '/gestion/tienda' ||
        pathname === '/admin/tienda' ||
        pathname.startsWith('/admin/tienda/') ||
        pathname.startsWith('/gestion/tienda/')
      ) {
        setCurrentView('admin');
        setAdminTab('shop');
        return;
      }
      if (pathname === '/gestion/equipos' || pathname === '/admin/equipos') {
        setCurrentView('admin');
        setAdminTab('teams');
        return;
      }
      if (
        pathname === '/gestion/agente-ia' ||
        pathname === '/admin/agente-ia' ||
        pathname.startsWith('/gestion/agente-ia/') ||
        pathname.startsWith('/admin/agente-ia/')
      ) {
        setCurrentView('admin');
        setAdminTab('ai_agent');
        return;
      }
      if (
        pathname === '/gestion/ajustes' ||
        pathname === '/admin/ajustes' ||
        pathname.startsWith('/admin/ajustes/') ||
        pathname.startsWith('/gestion/ajustes/')
      ) {
        setCurrentView('admin');
        setAdminTab('settings');
        return;
      }
      if (pathname === '/jugador' || pathname.startsWith('/jugador/')) {
        setIsWhiteLabelPlayerPreview(true);
        setCurrentView('player');
        return;
      }
      if (pathname === '/app' || pathname.startsWith('/app/')) {
        setIsCorporateLanding(false);
        setIsWhiteLabelPlayerPreview(false);
        setCurrentView('player');
        return;
      }

      const legacyTarget = legacySolutionRedirects[normalizedPath];
      if (legacyTarget) {
        if (typeof window !== 'undefined') {
          window.history.replaceState({}, '', legacyTarget.path);
        }
        setIsCorporateLanding(true);
        setCurrentView('public');
        setPublicPage(legacyTarget.page);
        return;
      }

      if (normalizedPath === '/soluciones' || normalizedPath.startsWith('/soluciones/')) {
        const matchedSolution = routeToPage[normalizedPath];
        if (matchedSolution) {
          setIsCorporateLanding(true);
          setCurrentView('public');
          setPublicPage(matchedSolution);
          return;
        }
        if (typeof window !== 'undefined') {
          window.history.replaceState({}, '', '/soluciones');
        }
        setIsCorporateLanding(true);
        setCurrentView('public');
        setPublicPage('solutions');
        return;
      }

      if (normalizedPath === '/acceso') {
        if (typeof window !== 'undefined') {
          window.history.replaceState({}, '', '/login');
        }
        setAuthOpen(false);
        setRegistrationOpen(false);
        setIsCorporateLanding(true);
        setCurrentView('public');
        setPublicPage('login');
        return;
      }

      if (normalizedPath === '/setmio-pro') {
        const search = typeof window !== 'undefined' ? window.location.search : '';
        if (typeof window !== 'undefined') {
          window.history.replaceState({}, '', `/pro${search}`);
        }
        setAuthOpen(false);
        setRegistrationOpen(false);
        setIsCorporateLanding(true);
        setCurrentView('public');
        setPublicPage('pro');
        return;
      }

      if (normalizedPath === '/player') {
        const search = typeof window !== 'undefined' ? window.location.search : '';
        if (typeof window !== 'undefined') {
          window.history.replaceState({}, '', `/para-jugadores${search}`);
        }
        setAuthOpen(false);
        setRegistrationOpen(false);
        setIsCorporateLanding(true);
        setCurrentView('public');
        setPublicPage('players_app');
        return;
      }

      if (normalizedPath === '/registro' || normalizedPath === '/register') {
        const search = typeof window !== 'undefined' ? window.location.search : '';
        if (typeof window !== 'undefined') {
          window.history.replaceState({}, '', `/registro/paso-1${search}`);
        }
        setAuthOpen(false);
        setRegistrationOpen(false);
        setIsCorporateLanding(true);
        setCurrentView('public');
        setPublicPage('register_step_1');
        return;
      }

      const page = routeToPage[normalizedPath];
      if (page === 'demo') {
        setIsCorporateLanding(true);
        setCurrentView('public');
        setPublicPage('demo');
      } else if (page) {
        setAuthOpen(false);
        setRegistrationOpen(false);
        setIsCorporateLanding(true);
        setCurrentView('public');
        setPublicPage(page);
      } else {
        setAuthOpen(false);
        setRegistrationOpen(false);
        setIsCorporateLanding(true);
        setCurrentView('public');
        setPublicPage('not_found');
      }
    };
    syncRoute();
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('pageshow', syncRoute);
    const handleVisibility = () => {
      if (!document.hidden) {
        syncRoute();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('pageshow', syncRoute);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [setPublicPage, setCurrentView, setAdminTab]);

  // Protección estricta de ruta Superadministrador (/hq y /superadmin)
  useEffect(() => {
    if (typeof window === 'undefined' || !authSessionChecked) return;
    const pathname = window.location.pathname;
    const isHqPath =
      pathname === '/hq' ||
      pathname.startsWith('/hq/') ||
      pathname === '/superadmin' ||
      pathname.startsWith('/superadmin/') ||
      /^\/(p|club)\/[^/]+\/(hq|superadmin)(\/|$)/.test(pathname);

    if (currentView !== 'hq' && !isHqPath) return;
    if (authenticatedAdminEmail === 'contactomafsports@gmail.com') {
      return;
    }

    if (hasSupabaseSession) {
      window.history.replaceState({}, '', '/demo');
      setIsCorporateLanding(true);
      setCurrentView('public');
      setPublicPage('demo');
    } else {
      window.history.replaceState({}, '', '/login');
      setAuthOpen(false);
      setRegistrationOpen(false);
      setIsCorporateLanding(true);
      setCurrentView('public');
      setPublicPage('login');
    }
  }, [
    authSessionChecked,
    hasSupabaseSession,
    authenticatedAdminEmail,
    currentView,
    setIsCorporateLanding,
    setCurrentView,
    setPublicPage,
  ]);

  // Scroll Reset Obligatorio: Al cambiar de página/pestaña (excepto al volver a origen con scroll guardado)
  useEffect(() => {
    if (currentView === 'admin') {
      if (adminTab === 'agenda' && shouldRestoreAgendaScroll) {
        setShouldRestoreAgendaScroll(false);
        consumeScrollSnapshot('origin:agenda');
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            window.scrollTo({ top: agendaScrollY, left: 0, behavior: 'instant' });
          });
        });
        return;
      }
      const savedOriginScroll = consumeScrollSnapshot(`origin:${adminTab}`);
      if (savedOriginScroll !== null) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            window.scrollTo({ top: savedOriginScroll, left: 0, behavior: 'instant' });
          });
        });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [
    currentView,
    publicPage,
    adminTab,
    shouldRestoreAgendaScroll,
    agendaScrollY,
    setShouldRestoreAgendaScroll,
    consumeScrollSnapshot,
  ]);

  useEffect(() => {
    if (isCorporateLanding) return;
    const enabled = currentTenant.publicPages ?? ['home', 'courts', 'academy', 'tournaments', 'shop', 'contact'];
    if (
      ['home', 'courts', 'academy', 'tournaments', 'shop', 'contact'].includes(publicPage) &&
      !enabled.includes(publicPage) &&
      enabled.length > 0
    ) {
      setPublicPage(enabled[0] as typeof publicPage);
    }
  }, [isCorporateLanding, currentTenant.publicPages, publicPage, setPublicPage]);

  const goHome = () => {
    if (typeof window !== 'undefined' && window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    setPublicPage('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCorporateDemos = () => {
    if (isCorporateLanding) {
      if (typeof window !== 'undefined' && window.location.pathname !== '/demo') {
        window.history.pushState({}, '', '/demo');
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
      setPublicPage('demo');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setRoleSelectorOpen(true);
    }
  };

  const openCorporateRegister = () => {
    setAuthOpen(false);
    setRegistrationOpen(false);
    navigatePublic('/registro/paso-1');
    setPublicPage('register_step_1');
  };

  const openCorporateLogin = () => {
    setAuthOpen(false);
    setRegistrationOpen(false);
    navigatePublic('/login');
    setPublicPage('login');
  };

  // Render Public Page Switcher
  const renderPublicPage = () => {
    switch (publicPage) {
      case 'home':
        return <PublicEntityLanding />;
      case 'features':
        return (
          <FeaturesView
            onBack={goHome}
            onOpenDemo={openCorporateDemos}
            onOpenOnboarding={openCorporateRegister}
          />
        );
      case 'solutions':
      case 'solution_clubs':
      case 'solution_schools':
      case 'solution_coaches':
      case 'solution_councils':
      case 'solution_federations':
      case 'solution_teams':
      case 'solution_players':
      case 'solution_pro_players':
      case 'solution_event_organizers': {
        const roleIdMap: Partial<Record<typeof publicPage, string>> = {
          solution_clubs: 'clubes',
          solution_schools: 'escuelas',
          solution_coaches: 'profesores',
          solution_councils: 'administraciones',
          solution_federations: 'federaciones',
          solution_teams: 'equipos',
          solution_players: 'jugadores',
          solution_pro_players: 'profesionales',
          solution_event_organizers: 'organizador-eventos',
        };
        const pageMap: Record<string, PublicPage> = {
          clubes: 'solution_clubs',
          escuelas: 'solution_schools',
          profesores: 'solution_coaches',
          administraciones: 'solution_councils',
          federaciones: 'solution_federations',
          equipos: 'solution_teams',
          jugadores: 'players_app',
          profesionales: 'solution_pro_players',
          'organizador-eventos': 'solution_event_organizers',
        };
        return (
          <SolucionesPage
            onOpenRegister={openCorporateRegister}
            roleId={roleIdMap[publicPage]}
            onOpenRole={(roleId) => setPublicPage(pageMap[roleId] || 'solutions')}
            onBack={goHome}
            onOpenDemo={openCorporateDemos}
          />
        );
      }
      case 'pro':
        return <ProOverviewPage onBack={goHome} onOpenDemo={openCorporateDemos} onOpenRegister={openCorporateRegister} />;
      case 'players_app':
        return <ParaJugadoresPage onBack={goHome} onOpenDemo={openCorporateDemos} onOpenRegister={openCorporateRegister} />;
      case 'modules':
        return (
          <ModulosDomoticaPage
            onBack={goHome}
            onOpenDemo={openCorporateDemos}
            onOpenRegister={openCorporateRegister}
          />
        );
      case 'demo':
        return isCorporateLanding ? (
          <DemosPage onOpenRegister={openCorporateRegister} />
        ) : (
          <HomeView />
        );
      case 'register_step_1':
        return <RegisterPage step={1} />;
      case 'register_step_2':
        return <RegisterPage step={2} />;
      case 'register_step_3':
        return <RegisterPage step={3} />;
      case 'register_step_4':
        return <RegisterPage step={4} />;
      case 'login':
        return <LoginPage mode="login" />;
      case 'forgot_password':
        return <LoginPage mode="forgot_password" />;
      case 'reset_password':
        return <LoginPage mode="reset_password" />;
      case 'not_found':
        return <NotFoundPage onGoHome={goHome} />;
      case 'pricing':
        return <PricingView onBack={goHome} onOpenDemo={openCorporateDemos} onOpenRegister={openCorporateRegister} />;
      case 'player_profile':
        return <PlayerPublicProfileView onBack={() => setPublicPage('teams')} />;
      case 'club':
        return <AboutClubView />;
      case 'courts':
        return <CourtsView />;
      case 'booking':
        return <BookingFlow />;
      case 'matches':
        return <OpenMatchesView />;
      case 'academy':
        return <AcademyView />;
      case 'tournaments':
        return <TournamentsView />;
      case 'teams':
        return <TeamsView />;
      case 'shop':
      case 'product_detail':
        return <ShopView />;
      case 'blog':
      case 'article':
        return (
          <BlogView
            onBack={goHome}
            onOpenDemo={openCorporateDemos}
            onOpenRegister={openCorporateRegister}
          />
        );
      case 'contact':
        return isCorporateLanding ? <ContactFAQView onBack={goHome} /> : <ClubContactFAQView onBack={goHome} />;
      case 'legal':
        return <LegalView onBack={goHome} />;
      default:
        return <HomeView />;
    }
  };

  // Render Admin Tab Switcher
  const renderAdminTab = () => {
    if (!canAccessAdminTab(adminTab, adminNavConfig)) {
      return <ContextualDashboard />;
    }
    switch (adminTab) {
      case 'dashboard':
        return <ContextualDashboard />;
      case 'agenda':
      case 'bookings':
        return <AdminAgenda />;
      case 'all_bookings':
        return (
          <AllBookingsPage
            onBackToQuadrant={() => {
              setShouldRestoreAgendaScroll(true);
              setAdminTab('agenda');
            }}
          />
        );
      case 'booking_detail':
        return <BookingDetailPage bookingId={selectedBookingId} />;
      case 'edit_booking':
        return <NewBookingPage bookingId={selectedBookingId} />;
      case 'new_booking':
        return (
          <NewBookingPage
            onBack={() => {
              setShouldRestoreAgendaScroll(true);
              setAdminTab('agenda');
              if (typeof window !== 'undefined') {
                window.history.pushState({}, '', `/club/${currentTenant.slug}/gestion/reservas`);
              }
            }}
          />
        );
      case 'courts_management': {
        const hasNoCourtsInfrastructure =
          currentTenant.type === 'COACH' ||
          currentUser.role === 'COACH' ||
          currentTenant.type === 'PRO_PLAYER' ||
          currentUser.role === 'PROFESSIONAL_PLAYER';
        if (hasNoCourtsInfrastructure) {
          return <ContextualDashboard />;
        }
        return <AdminCourtsManagement />;
      }
      case 'matches':
        return <AdminMatches />;
      case 'new_match':
        return (
          <NewMatchPage
            onBack={() => {
              setAdminTab('matches');
              if (typeof window !== 'undefined') {
                window.history.pushState({}, '', `/club/${currentTenant.slug}/gestion/partidas`);
              }
            }}
          />
        );
      case 'customers':
        return <AdminCustomers />;
      case 'new_customer':
        return <NewCustomerPage />;
      case 'teams':
        return <AdminTeams />;
      case 'academy':
        return <AdminSchool />;
      case 'staff':
        return <AdminStaff />;
      case 'new_staff':
        return <NewStaffPage />;
      case 'tournaments':
        return <AdminTournaments />;
      case 'shop':
        return <AdminShopOrders />;
      case 'new_product':
        return <NewShopProductPage />;
      case 'smart_courts': {
        const hasNoCourtsInfrastructure =
          currentTenant.type === 'COACH' ||
          currentUser.role === 'COACH' ||
          currentTenant.type === 'PRO_PLAYER' ||
          currentUser.role === 'PROFESSIONAL_PLAYER';
        if (hasNoCourtsInfrastructure) {
          return <ContextualDashboard />;
        }
        return <AdminCourtsManagement initialTab="iot" />;
      }
      case 'pos_cafe':
        return <AdminCafePOS />;
      case 'new_cafe_product':
        return <NewCafeProductPage />;
      case 'invoicing':
        return <AdminInvoices />;
      case 'web_editor':
        return <AdminWebEditor />;
      case 'domains':
        return <AdminWebEditor initialSection="domain" />;
      case 'subscription':
        return <AdminSubscription />;
      case 'settings':
        return <AdminSettings />;
      case 'ai_agent':
        return <AdminAIAgent />;
      default:
        return <ContextualDashboard />;
    }
  };

  const surfaceKey =
    currentView === 'public'
      ? isCorporateLanding
        ? 'public-corporate'
        : `public-entity-${currentTenant.type}`
      : currentView === 'player'
        ? isWhiteLabelPlayerPreview
          ? `player-whitelabel-${currentTenant.id}`
          : 'player-setmio'
        : currentView === 'coach'
          ? `coach-${currentTenant.type}`
          : currentView === 'hq'
            ? 'hq'
            : `admin-${currentTenant.type}`;
  const showEntryNoticeStrip =
    Boolean(demoToast?.isEntryNotice) &&
    currentView !== 'public' &&
    !(currentView === 'player' && isWhiteLabelPlayerPreview);

  return (
    <div className="min-h-screen bg-[#F5F7F8] text-[#0B1A2D] dark:bg-[#0B1A2D] dark:text-slate-100 font-sans selection:bg-[#B7F229] selection:text-[#0B1A2D] antialiased">
      <div key={surfaceKey} className="min-h-screen animate-surface-enter motion-reduce:animate-none">
      {showEntryNoticeStrip && demoToast && (
        <aside
          data-demo-entry-notice="true"
          aria-label="Aviso de demo"
          className="relative z-50 w-full border-b bg-white text-[#0B1A2D] border-[#E5E7EB] dark:bg-[#0E2239] dark:text-white dark:border-[#1A314D] px-3 sm:px-6 py-1.5 min-h-[38px] flex items-center justify-between gap-2 text-xs"
        >
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {demoToast.type === 'success' ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[#0B1A2D] dark:text-[#B7F229]" />
            ) : demoToast.type === 'warning' ? (
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
            ) : (
              <Info className="w-3.5 h-3.5 shrink-0 text-[#0B1A2D] dark:text-[#B7F229]" />
            )}
            <span className="font-bold truncate">{demoToast.title}</span>
            {demoToast.description && (
              <span className="hidden sm:inline text-[#64748B] dark:text-slate-300 truncate">
                · {demoToast.description}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={clearDemoToast}
            aria-label="Cerrar aviso de demo"
            className="min-w-[32px] min-h-[32px] rounded-full flex items-center justify-center text-[#64748B] hover:text-[#0B1A2D] hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </aside>
      )}
      {/* Main view renderer: Corporate SaaS Landing OR Club View */}
      {currentView === 'public' && (isCorporateLanding ? (
        <CorporateLayout onOpenDemo={openCorporateDemos} onOpenAuth={openCorporateLogin} onOpenRegister={openCorporateRegister}>
          {publicPage === 'home' ? (
            <SetmioCorporateLanding
              onOpenAuth={openCorporateLogin}
              onExploreClub={navigateToClub}
              onOpenDemoRoleModal={openCorporateDemos}
              onOpenFeatures={() => { window.history.pushState({}, '', '/funcionalidades'); window.dispatchEvent(new PopStateEvent('popstate')); setPublicPage('features'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              onOpenOnboarding={openCorporateRegister}
            />
          ) : renderPublicPage()}
        </CorporateLayout>
      ) : currentTenant.type === 'ACADEMY' ||
        currentTenant.type === 'COACH' ||
        currentTenant.type === 'PRO_PLAYER' ||
        currentTenant.type === 'TOURNAMENT_ORGANIZER' ? (
        <PublicEntityLanding />
      ) : (
        <div
          data-club-whitelabel="true"
          style={getClubThemeCssVars(currentTenant.branding)}
          className="flex min-h-screen flex-col selection:bg-[var(--club-accent)] selection:text-[var(--club-accent-ink)]"
        >
          <aside
            aria-label="Previsualización de club"
            className="relative z-[55] h-10 bg-white/95 dark:bg-[var(--club-brand-dark)] border-b border-slate-200 dark:border-[var(--club-brand-border)] px-3 sm:px-6 text-[#0B1A2D] dark:text-white flex items-center justify-between gap-2 text-xs transition-colors duration-200"
          >
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span className="font-semibold text-[#0B1A2D] dark:text-white/90 truncate">{currentTenant.name}</span>
              <span className="text-slate-400 dark:text-white/40 hidden sm:inline" aria-hidden="true">·</span>
              <span className="text-slate-600 dark:text-white/75 hidden sm:inline truncate">Web del club</span>
            </div>

            <div
              role="group"
              aria-label="Modo de sedes en previsualización"
              className="inline-flex items-center rounded-full bg-slate-100 dark:bg-white/10 p-0.5 border border-slate-200 dark:border-white/15 shrink-0"
            >
              <button
                type="button"
                onClick={() => setIsMultiVenueMode(false)}
                aria-pressed={!isMultiVenue}
                className={`min-h-[26px] px-2.5 rounded-full text-[11px] font-bold transition whitespace-nowrap cursor-pointer ${
                  !isMultiVenue
                    ? 'bg-[var(--club-accent)] text-[var(--club-accent-ink)]'
                    : 'text-slate-600 hover:text-[#0B1A2D] dark:text-white/75 dark:hover:text-white'
                }`}
              >
                Una sede
              </button>
              <button
                type="button"
                onClick={() => setIsMultiVenueMode(true)}
                aria-pressed={isMultiVenue}
                className={`min-h-[26px] px-2.5 rounded-full text-[11px] font-bold transition whitespace-nowrap cursor-pointer ${
                  isMultiVenue
                    ? 'bg-[var(--club-accent)] text-[var(--club-accent-ink)]'
                    : 'text-slate-600 hover:text-[#0B1A2D] dark:text-white/75 dark:hover:text-white'
                }`}
              >
                Multisede
              </button>
            </div>
          </aside>
          <Navbar onOpenCart={() => setCartOpen(true)} onOpenAuth={() => setAuthOpen(true)} onOpenDemo={() => setRoleSelectorOpen(true)} />
          <main className="flex-1">{renderPublicPage()}</main>
          <Footer />
        </div>
      ))}

          {currentView === 'admin' && (
            currentTenant.type === 'PRO_PLAYER' ? (
              <ProAthletePortal />
            ) : currentTenant.type === 'TOURNAMENT_ORGANIZER' ? (
              <OrganizerPortal />
            ) : (
              <AdminLayout>{renderAdminTab()}</AdminLayout>
            )
          )}

  {currentView === 'player' && <PlayerPortal />}

  {currentView === 'coach' && <CoachPortal />}

  {currentView === 'hq' && !authSessionChecked && (
    <div className="min-h-screen bg-[#F5F7F8] text-[#0B1A2D] dark:bg-[#0B1A2D] dark:text-white flex items-center justify-center p-6">
      <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">Verificando sesión de administrador...</div>
    </div>
  )}

  {currentView === 'hq' &&
    authSessionChecked &&
    authenticatedAdminEmail === 'contactomafsports@gmail.com' && (
    <AppErrorBoundary>
      <SuperadminHQ />
    </AppErrorBoundary>
  )}
      </div>

      {/* 3. Floating AI Agent (Draggable, session memory, hidden on admin, coach, hq & player app shells) */}
      {currentView !== 'admin' &&
        currentView !== 'coach' &&
        currentView !== 'hq' &&
        currentView !== 'player' &&
        !(
          currentView === 'public' &&
          !isCorporateLanding &&
          (currentTenant.type === 'ACADEMY' ||
            currentTenant.type === 'COACH' ||
            currentTenant.type === 'PRO_PLAYER' ||
            currentTenant.type === 'TOURNAMENT_ORGANIZER')
        ) && <DraggableAIAgent />}

      {/* 4. WhatsApp Floating CTA button */}
      <WhatsAppFloat />

      {/* 5. PWA Install Prompt */}
      <PWAInstallPrompt />

      {/* 6. Offline Connectivity Toast */}
      <OfflineBanner />

      {/* 7. Drawers and Modals */}
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      <AuthModal
        isOpen={authOpen}
        initialMode={registrationOpen ? 'register' : 'login'}
        onClose={
          registrationOpen
            ? closeRegistration
            : () => {
                setAuthOpen(false);
                if (typeof window !== 'undefined' && window.location.pathname === '/login') {
                  navigatePublic('/');
                }
              }
        }
        onOpenRoleModal={() => setRoleSelectorOpen(true)}
      />
      <RoleSelectorModal
        isOpen={roleSelectorOpen}
        onClose={() => setRoleSelectorOpen(false)}
      />

      {/* 8. Demo Action Notification Toast */}
      {demoToast && !demoToast.isEntryNotice && (() => {
        const isPlayerToast = currentView === 'player';
        const isPortalToast =
          currentView === 'player' ||
          currentView === 'admin' ||
          currentView === 'coach' ||
          currentView === 'hq';
        const isWhiteLabelPlayerToast = currentView === 'player' && isWhiteLabelPlayerPreview;
        const isWhiteLabelToast =
          (currentView === 'public' && !isCorporateLanding) || isWhiteLabelPlayerToast;
        return (
        <aside
          aria-label="Notificación del sistema"
          style={
            isWhiteLabelToast
              ? getClubThemeCssVars(currentTenant.branding)
              : undefined
          }
          className={`fixed ${
            isPortalToast
              ? `bottom-[calc(5.25rem+env(safe-area-inset-bottom))] ${
                  isPlayerToast ? 'md:bottom-6' : 'md:top-20 md:bottom-auto'
                }`
              : 'bottom-[max(1rem,env(safe-area-inset-bottom))] sm:top-20 sm:bottom-auto'
          } right-3 sm:right-6 z-50 max-w-sm w-[calc(100vw-1.5rem)] sm:w-auto rounded-2xl p-3.5 sm:p-4 flex items-start gap-3 animate-toast-enter bg-white/95 backdrop-blur-md text-[#0B1A2D] border border-[#E5E7EB] shadow-[0_12px_30px_rgba(11,26,45,0.14)] dark:bg-[#0E2239]/95 dark:text-white dark:border-[#1A314D] dark:shadow-[0_14px_34px_rgba(3,9,20,0.55)]`}
        >
          {demoToast.type === 'success' ? (
            <CheckCircle2
              className={`w-5 h-5 shrink-0 mt-0.5 ${
                isWhiteLabelToast
                  ? 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
                  : 'text-[#0B1A2D] dark:text-[#B7F229]'
              }`}
            />
          ) : demoToast.type === 'warning' ? (
            <AlertTriangle className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
          ) : (
            <Info
              className={`w-5 h-5 shrink-0 mt-0.5 ${
                isWhiteLabelToast
                  ? 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
                  : 'text-[#0B1A2D] dark:text-[#B7F229]'
              }`}
            />
          )}

          <div className="flex-1 min-w-0 text-xs">
            <div className="font-bold">{demoToast.title}</div>
            <div className="text-[#475569] dark:text-slate-300 text-xs mt-0.5 leading-relaxed">{demoToast.description}</div>
          </div>

          <button
            type="button"
            onClick={clearDemoToast}
            aria-label="Cerrar notificación"
            className="p-1.5 rounded-full text-[#64748B] hover:text-[#0B1A2D] hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </aside>
        );
      })()}
    </div>
  );
}

export default App;
