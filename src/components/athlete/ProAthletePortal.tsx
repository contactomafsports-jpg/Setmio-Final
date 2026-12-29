import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ChevronRight,
  ExternalLink,
  Globe,
  Handshake,
  Home,
  LogOut,
  MapPin,
  MoreHorizontal,
  Plus,
  Trophy,
  User,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NotificationsPopover } from '../common/NotificationsPopover';
import { UserProfileDropdown } from '../common/UserProfileDropdown';
import { SetmioLogo } from '../common/SetmioLogo';
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_CARD_CLASS,
  ADMIN_DIVIDER_LIST_CLASS,
  ADMIN_TABS_TRACK,
  ADMIN_TAB_ACTIVE,
  ADMIN_TAB_INACTIVE,
} from '../admin/AdminUI';
import {
  ATHLETE_ROUTE_TITLES,
  athleteEventStatusLabel,
  athleteEventTypeLabel,
  buildAthletePath,
  computeAthleteMetrics,
  formatRoleDateShort,
  formatRoleMoneyEs,
  getAthleteActiveTab,
  loadProAthleteState,
  pluralizeRole,
  resolveAthleteBasePath,
  resolveAthleteRoute,
  saveProAthleteState,
  sponsorStatusLabel,
  type AthleteEventStatus,
  type AthleteNavTab,
  type AthleteRoute,
  type ProAthleteState,
  type SponsorStatus,
} from './proAthleteData';
import {
  AthleteEventDetail,
  AthleteEventForm,
  AthleteNotFound,
  AthleteProfileSubPage,
  AthleteResultDetail,
  AthleteResultForm,
  AthleteSponsorDetail,
  AthleteSponsorForm,
  AthleteTeamSubPage,
  AthleteWebSubPage,
  type AthleteEventFormValues,
  type AthleteHeaderSync,
  type AthleteResultFormValues,
  type AthleteSponsorFormValues,
} from './ProAthleteDetails';

function defaultParent(route: AthleteRoute): AthleteRoute {
  switch (route.view) {
    case 'event_detail':
    case 'new_event':
      return { view: 'calendar' };
    case 'edit_event':
      return { view: 'event_detail', id: route.id };
    case 'result_detail':
    case 'new_result':
      return { view: 'results' };
    case 'sponsor_detail':
    case 'new_sponsor':
      return { view: 'sponsors' };
    case 'profile':
    case 'team':
    case 'web':
      return { view: 'more' };
    default:
      return { view: 'home' };
  }
}

export const ProAthletePortal: React.FC = () => {
  const { currentTenant, tenants, language, logoutOrExitDemo, navigateToEntityWeb, triggerDemoToast } =
    useApp();
  const isRtl = language === 'ar';

  const basePath = useMemo(() => {
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
    return resolveAthleteBasePath(pathname, currentTenant.slug || 'martinsanchez');
  }, [currentTenant.slug]);

  const [route, setRoute] = useState<AthleteRoute>(() =>
    typeof window !== 'undefined' ? resolveAthleteRoute(window.location.pathname) : { view: 'home' }
  );
  const [state, setState] = useState<ProAthleteState>(() => loadProAthleteState());
  const [calendarFilter, setCalendarFilter] = useState<'all' | 'tournament' | 'training' | 'completed'>('all');
  const originStackRef = useRef<AthleteRoute[]>([]);

  useEffect(() => {
    saveProAthleteState(state);
  }, [state]);

  const [headerState, setHeaderState] = useState<AthleteHeaderSync>({
    stickyTitle: ATHLETE_ROUTE_TITLES[route.view],
    isTitleCollapsed: false,
  });
  const titleSentinelRef = useRef<HTMLDivElement>(null);

  const isFormView =
    route.view === 'new_event' ||
    route.view === 'edit_event' ||
    route.view === 'new_result' ||
    route.view === 'new_sponsor';

  const isSubPageWithBack =
    isFormView ||
    route.view === 'event_detail' ||
    route.view === 'result_detail' ||
    route.view === 'sponsor_detail' ||
    route.view === 'profile' ||
    route.view === 'team' ||
    route.view === 'web';

  const isPrimaryPage = !isSubPageWithBack;

  useEffect(() => {
    const onPopState = () => setRoute(resolveAthleteRoute(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateRoute = useCallback(
    (next: AthleteRoute, options?: { replace?: boolean; pushOrigin?: boolean }) => {
      if (options?.pushOrigin) {
        originStackRef.current.push(route);
      } else if (
        next.view === 'home' ||
        next.view === 'calendar' ||
        next.view === 'results' ||
        next.view === 'sponsors' ||
        next.view === 'more'
      ) {
        originStackRef.current = [];
      }
      const targetPath = buildAthletePath(basePath, next);
      if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
        if (options?.replace) window.history.replaceState({}, '', targetPath);
        else window.history.pushState({}, '', targetPath);
      }
      setRoute(next);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      }
    },
    [basePath, route]
  );

  const navigateTab = useCallback((tab: AthleteNavTab) => navigateRoute({ view: tab }), [navigateRoute]);
  const openDetail = useCallback((next: AthleteRoute) => navigateRoute(next, { pushOrigin: true }), [navigateRoute]);

  const handleBack = useCallback(() => {
    const popped = originStackRef.current.pop();
    if (popped) {
      const target = buildAthletePath(basePath, popped);
      if (typeof window !== 'undefined') window.history.pushState({}, '', target);
      setRoute(popped);
      if (typeof window !== 'undefined') window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }
    navigateRoute(defaultParent(route));
  }, [basePath, navigateRoute, route]);

  const handleSyncHeader = useCallback((next: AthleteHeaderSync) => {
    setHeaderState((prev) =>
      prev.stickyTitle === next.stickyTitle && prev.isTitleCollapsed === next.isTitleCollapsed
        ? prev
        : next
    );
  }, []);

  useLayoutEffect(() => {
    if (!isPrimaryPage) return;
    const title = ATHLETE_ROUTE_TITLES[route.view];
    const evaluate = () => {
      const el = titleSentinelRef.current;
      handleSyncHeader({
        stickyTitle: title,
        isTitleCollapsed: el ? el.getBoundingClientRect().bottom <= 56 : false,
      });
    };
    evaluate();
    window.addEventListener('scroll', evaluate, { passive: true });
    window.addEventListener('resize', evaluate);
    return () => {
      window.removeEventListener('scroll', evaluate);
      window.removeEventListener('resize', evaluate);
    };
  }, [isPrimaryPage, route.view, handleSyncHeader]);

  const metrics = useMemo(() => computeAthleteMetrics(state), [state]);

  const filteredEvents = useMemo(() => {
    return [...state.events]
      .filter((e) => {
        if (calendarFilter === 'tournament') return e.type === 'tournament';
        if (calendarFilter === 'training') return e.type === 'training';
        if (calendarFilter === 'completed') return e.status === 'completed';
        return true;
      })
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [state.events, calendarFilter]);

  const sortedResults = useMemo(
    () => [...state.results].sort((a, b) => b.date.localeCompare(a.date)),
    [state.results]
  );

  // CRUD handlers
  const handleCreateEvent = (vals: AthleteEventFormValues) => {
    const id = `ath-ev-${Date.now()}`;
    setState((prev) => ({ ...prev, events: [{ id, ...vals }, ...prev.events] }));
    triggerDemoToast('Evento guardado', vals.title, 'success');
    navigateRoute({ view: 'event_detail', id }, { replace: true });
  };

  const handleUpdateEvent = (id: string, vals: AthleteEventFormValues) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) => (e.id === id ? { ...e, ...vals } : e)),
    }));
    triggerDemoToast('Evento actualizado', 'Cambios guardados en tu calendario.', 'success');
    navigateRoute({ view: 'event_detail', id }, { replace: true });
  };

  const handleToggleEventStatus = (id: string, next: AthleteEventStatus) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) => (e.id === id ? { ...e, status: next } : e)),
    }));
  };

  const handleDeleteEvent = (id: string) => {
    setState((prev) => ({ ...prev, events: prev.events.filter((e) => e.id !== id) }));
    triggerDemoToast('Evento eliminado', 'Se ha retirado de tu calendario.', 'info');
    navigateRoute({ view: 'calendar' }, { replace: true });
  };

  const handleCreateResult = (vals: AthleteResultFormValues) => {
    const id = `res-${Date.now()}`;
    setState((prev) => ({ ...prev, results: [{ id, ...vals }, ...prev.results] }));
    triggerDemoToast('Resultado registrado', `${vals.tournamentName} · ${vals.score}`, 'success');
    navigateRoute({ view: 'result_detail', id }, { replace: true });
  };

  const handleCreateSponsor = (vals: AthleteSponsorFormValues) => {
    const id = `asp-${Date.now()}`;
    setState((prev) => ({ ...prev, sponsors: [{ id, ...vals }, ...prev.sponsors] }));
    triggerDemoToast('Patrocinador añadido', vals.brand, 'success');
    navigateRoute({ view: 'sponsor_detail', id }, { replace: true });
  };

  const handleToggleSponsorStatus = (id: string, next: SponsorStatus) => {
    setState((prev) => ({
      ...prev,
      sponsors: prev.sponsors.map((s) => (s.id === id ? { ...s, status: next } : s)),
    }));
  };

  const handleOpenPublicWeb = () => {
    const proTenant =
      tenants.find((t) => t.id === currentTenant.id) || tenants.find((t) => t.type === 'PRO_PLAYER');
    if (proTenant) navigateToEntityWeb(proTenant.slug);
  };

  const navItems: Array<{
    id: AthleteNavTab;
    label: string;
    shortLabel: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }> = useMemo(
    () => [
      { id: 'home', label: 'Inicio', shortLabel: 'Inicio', icon: Home },
      { id: 'calendar', label: 'Calendario', shortLabel: 'Calendario', icon: Calendar },
      { id: 'results', label: 'Resultados', shortLabel: 'Resultados', icon: Trophy },
      { id: 'sponsors', label: 'Patrocinadores', shortLabel: 'Marcas', icon: Handshake },
      { id: 'more', label: 'Más', shortLabel: 'Más', icon: MoreHorizontal },
    ],
    []
  );

  const activeTab = getAthleteActiveTab(route);
  const matchedDockIndex = navItems.findIndex((i) => i.id === activeTab);
  const selectedEvent =
    route.view === 'event_detail' || route.view === 'edit_event'
      ? state.events.find((e) => e.id === route.id)
      : undefined;
  const selectedResult =
    route.view === 'result_detail' ? state.results.find((r) => r.id === route.id) : undefined;
  const selectedSponsor =
    route.view === 'sponsor_detail' ? state.sponsors.find((s) => s.id === route.id) : undefined;

  const firstName = state.profile.name.split(/\s+/)[0] || 'Martín';
  const initials = state.profile.name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  return (
    <div
      className={`min-h-screen overflow-x-clip bg-[#F5F7F8] dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-slate-100 font-sans antialiased ${
        isFormView ? 'pb-12' : 'pb-[calc(6.75rem+env(safe-area-inset-bottom))] md:pb-10'
      }`}
    >
      {/* Barra superior maestro */}
      <header
        data-athlete-header="true"
        className={`sticky top-0 z-40 flex h-14 min-h-14 py-1 w-full px-3.5 sm:px-6 items-center justify-between gap-2.5 bg-[#F5F7F8]/92 dark:bg-[#0B1A2D]/92 backdrop-blur-md border-b transition-[border-color] duration-200 shrink-0 ${
          headerState.isTitleCollapsed
            ? 'border-[#E5E7EB]/85 dark:border-[#1A314D]'
            : 'border-transparent'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1 min-h-10">
          {isSubPageWithBack ? (
            <>
              <button
                type="button"
                onClick={handleBack}
                aria-label="Volver"
                className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white inline-flex items-center justify-center transition active:scale-95 cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-4.5 h-4.5 stroke-[2.2]" />
              </button>
              {isFormView && !headerState.isTitleCollapsed && (
                <div className="inline-flex min-w-0 max-w-[135px] items-center">
                  <SetmioLogo variant="horizontal" size="md" className="max-w-full" />
                </div>
              )}
              {headerState.isTitleCollapsed && (
                <span className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white truncate">
                  {headerState.stickyTitle}
                </span>
              )}
            </>
          ) : !headerState.isTitleCollapsed ? (
            <button
              type="button"
              onClick={() => navigateTab('home')}
              aria-label="Ir a inicio"
              className="inline-flex min-w-0 max-w-[140px] sm:max-w-[170px] items-center cursor-pointer"
            >
              <SetmioLogo variant="horizontal" size="md" className="max-w-full" />
            </button>
          ) : (
            <span className="text-[15.5px] font-extrabold text-[#0B1A2D] dark:text-white truncate">
              {headerState.stickyTitle}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <NotificationsPopover variant="coach" />
          <UserProfileDropdown
            variant="coach"
            onOpenProfileModal={() => openDetail({ view: 'profile' })}
          />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-5 sm:space-y-6 animate-demo-content-enter motion-reduce:animate-none">
        {isPrimaryPage && (
          <nav aria-label="Secciones de Atleta Pro" className="hidden md:block">
            <div className={ADMIN_TABS_TRACK}>
              {navItems.map(({ id, label, icon: Icon }) => {
                const isActive = activeTab === id;
                return (
                  <a
                    key={id}
                    href={buildAthletePath(basePath, { view: id })}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTab(id);
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs flex items-center gap-2 whitespace-nowrap shrink-0 transition cursor-pointer ${
                      isActive ? ADMIN_TAB_ACTIVE : ADMIN_TAB_INACTIVE
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{label}</span>
                  </a>
                );
              })}
            </div>
          </nav>
        )}

        {/* INICIO — TEMPORADA */}
        {route.view === 'home' && (
          <section data-athlete-page="home" className="max-w-5xl mx-auto space-y-6 sm:space-y-7">
            <header ref={titleSentinelRef} className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400">
                    Temporada profesional · Ranking FIP #{state.profile.fipRanking}
                  </p>
                  <h1 className="text-[26px] sm:text-[30px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                    Hola, {firstName}
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => openDetail({ view: 'profile' })}
                  aria-label="Perfil deportivo"
                  className="w-12 h-12 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] text-[#B7F229] text-sm font-extrabold flex items-center justify-center shrink-0 cursor-pointer"
                >
                  {initials}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => openDetail({ view: 'new_event' })} className={ADMIN_BTN_PRIMARY}>
                  <Plus className="w-4 h-4" />
                  <span>Añadir evento</span>
                </button>
                <a
                  href={buildAthletePath(basePath, { view: 'new_result' })}
                  onClick={(e) => {
                    e.preventDefault();
                    openDetail({ view: 'new_result' });
                  }}
                  className="min-h-[44px] px-4 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Trophy className="w-4 h-4 text-[#64748B] dark:text-slate-300" />
                  <span>Registrar resultado</span>
                </a>
              </div>
            </header>

            {metrics.nextTournament && (
              <section className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-[19px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
                    Próximo torneo
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigateTab('calendar')}
                    className="text-[13px] font-bold text-[#0B1A2D] dark:text-[#B7F229] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Calendario</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => openDetail({ view: 'event_detail', id: metrics.nextTournament!.id })}
                  className="w-full text-left rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] text-white p-5 shadow-[0_12px_28px_rgba(11,26,45,0.14)] space-y-3 cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="text-xs font-semibold text-[#B7F229] tabular-nums">
                        {formatRoleDateShort(metrics.nextTournament.startDate)}
                        {metrics.nextTournament.endDate
                          ? ` – ${formatRoleDateShort(metrics.nextTournament.endDate)}`
                          : ''}
                      </div>
                      <h3 className="text-[20px] font-extrabold leading-snug">
                        {metrics.nextTournament.title}
                      </h3>
                      <div className="text-[13px] text-slate-200">
                        {metrics.nextTournament.city} · con {metrics.nextTournament.partner || state.profile.partnerName}
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-300 shrink-0 mt-1" />
                  </div>
                  <div className="text-xs text-slate-300 pt-3 border-t border-white/12 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#B7F229] shrink-0" />
                    <span>{metrics.nextTournament.venue}</span>
                  </div>
                </button>
              </section>
            )}

            {/* Resumen derivado de la temporada */}
            <section className="space-y-3">
              <h2 className="text-[19px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
                Tu temporada
              </h2>
              <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
                <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 divide-x divide-[#E5E7EB] dark:divide-[#1A314D]">
                  <div className="p-4 space-y-1">
                    <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Torneos próx.</div>
                    <div data-ath-kpi="tournaments" className="text-[24px] leading-none font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                      {metrics.upcomingTournamentsCount}
                    </div>
                    <div className="text-[11.5px] text-[#64748B] dark:text-slate-400 tabular-nums">
                      {pluralizeRole(metrics.upcomingTrainingsCount, 'entreno', 'entrenos')}
                    </div>
                  </div>
                  <div className="p-4 space-y-1">
                    <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Balance</div>
                    <div data-ath-kpi="record" className="text-[24px] leading-none font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                      {metrics.wins}-{metrics.losses}
                    </div>
                    <div className="text-[11.5px] text-[#64748B] dark:text-slate-400 tabular-nums">
                      {metrics.winRate}% victorias
                    </div>
                  </div>
                  <div className="p-4 space-y-1">
                    <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Puntos</div>
                    <div data-ath-kpi="points" className="text-[24px] leading-none font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                      {metrics.rankingPoints}
                    </div>
                    <div className="text-[11.5px] text-[#64748B] dark:text-slate-400 tabular-nums">
                      {pluralizeRole(state.results.length, 'partido', 'partidos')}
                    </div>
                  </div>
                  <div className="p-4 space-y-1">
                    <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Patrocinios</div>
                    <div data-ath-kpi="sponsors" className="text-[20px] sm:text-[22px] leading-none font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                      {formatRoleMoneyEs(metrics.sponsorsActiveTotal)}
                    </div>
                    <div className="text-[11.5px] text-[#64748B] dark:text-slate-400 tabular-nums">
                      {pluralizeRole(metrics.activeSponsorsCount, 'acuerdo activo', 'acuerdos activos')}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Próximos hitos */}
            <section className="space-y-3">
              <h2 className="text-[19px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
                Próximas fechas
              </h2>
              <div className={ADMIN_DIVIDER_LIST_CLASS}>
                {metrics.upcomingEvents.slice(0, 4).map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => openDetail({ view: 'event_detail', id: ev.id })}
                    className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                        {athleteEventTypeLabel(ev.type)} · {formatRoleDateShort(ev.startDate)}
                        {ev.time ? ` · ${ev.time}` : ''}
                      </div>
                      <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white truncate">
                        {ev.title}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                        {ev.city} · {ev.venue}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                  </button>
                ))}
              </div>
            </section>
          </section>
        )}

        {/* CALENDARIO */}
        {route.view === 'calendar' && (
          <section data-athlete-page="calendar" className="max-w-5xl mx-auto space-y-5">
            <header ref={titleSentinelRef} className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                  {pluralizeRole(filteredEvents.length, 'fecha', 'fechas')} en calendario
                </p>
                <h1 className="text-[26px] sm:text-[30px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                  Calendario
                </h1>
              </div>
              <button type="button" onClick={() => openDetail({ view: 'new_event' })} className={ADMIN_BTN_PRIMARY}>
                <Plus className="w-4 h-4" />
                <span>Nuevo evento</span>
              </button>
            </header>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {([
                { id: 'all', label: 'Todo' },
                { id: 'tournament', label: 'Torneos' },
                { id: 'training', label: 'Entrenos' },
                { id: 'completed', label: 'Completados' },
              ] as const).map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setCalendarFilter(chip.id)}
                  className={`min-h-[40px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                    calendarFilter === chip.id
                      ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                      : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <div className={ADMIN_DIVIDER_LIST_CLASS}>
              {filteredEvents.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => openDetail({ view: 'event_detail', id: ev.id })}
                  className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                >
                  <div className="min-w-0 space-y-0.5 flex-1">
                    <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                      {athleteEventTypeLabel(ev.type)} · {formatRoleDateShort(ev.startDate)}
                      {ev.endDate ? ` – ${formatRoleDateShort(ev.endDate)}` : ev.time ? ` · ${ev.time}` : ''}
                    </div>
                    <div className="text-[15px] font-bold text-[#0B1A2D] dark:text-white truncate">
                      {ev.title}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                      {ev.city} · {ev.venue}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-[11.5px] font-bold ${
                        ev.status === 'completed'
                          ? 'text-[#3F6212] dark:text-[#B7F229]'
                          : 'text-[#6D28D9] dark:text-[#C4B5FD]'
                      }`}
                    >
                      {athleteEventStatusLabel(ev.status)}
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#64748B]" />
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* RESULTADOS */}
        {route.view === 'results' && (
          <section data-athlete-page="results" className="max-w-5xl mx-auto space-y-5">
            <header ref={titleSentinelRef} className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                  {metrics.wins} victorias · {metrics.losses} derrotas · {metrics.rankingPoints} pts
                </p>
                <h1 className="text-[26px] sm:text-[30px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                  Resultados
                </h1>
              </div>
              <button type="button" onClick={() => openDetail({ view: 'new_result' })} className={ADMIN_BTN_PRIMARY}>
                <Plus className="w-4 h-4" />
                <span>Registrar</span>
              </button>
            </header>

            <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
              <div className="grid grid-cols-3 divide-x divide-[#E5E7EB] dark:divide-[#1A314D]">
                <div className="p-3.5 text-center space-y-0.5">
                  <div className="text-[22px] font-extrabold tabular-nums text-[#3F6212] dark:text-[#B7F229]">{metrics.wins}</div>
                  <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">Victorias</div>
                </div>
                <div className="p-3.5 text-center space-y-0.5">
                  <div className="text-[22px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">{metrics.winRate}%</div>
                  <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">Efectividad</div>
                </div>
                <div className="p-3.5 text-center space-y-0.5">
                  <div className="text-[22px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">{metrics.rankingPoints}</div>
                  <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">Puntos</div>
                </div>
              </div>
            </div>

            <div className={ADMIN_DIVIDER_LIST_CLASS}>
              {sortedResults.map((res) => (
                <button
                  key={res.id}
                  type="button"
                  onClick={() => openDetail({ view: 'result_detail', id: res.id })}
                  className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                      {res.round} · {formatRoleDateShort(res.date)} · {res.city}
                    </div>
                    <div className="text-[15px] font-bold text-[#0B1A2D] dark:text-white truncate">
                      {res.tournamentName}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                      vs. {res.opponents}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-right">
                    <div>
                      <div className="text-[13.5px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                        {res.score}
                      </div>
                      <div
                        className={`text-[11px] font-bold ${
                          res.outcome === 'win'
                            ? 'text-[#3F6212] dark:text-[#B7F229]'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {res.outcome === 'win' ? 'Victoria' : 'Derrota'}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#64748B]" />
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* PATROCINADORES */}
        {route.view === 'sponsors' && (
          <section data-athlete-page="sponsors" className="max-w-5xl mx-auto space-y-5">
            <header ref={titleSentinelRef} className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                  {pluralizeRole(metrics.activeSponsorsCount, 'acuerdo activo', 'acuerdos activos')} ·{' '}
                  {formatRoleMoneyEs(metrics.sponsorsActiveTotal)}
                </p>
                <h1 className="text-[26px] sm:text-[30px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                  Patrocinadores
                </h1>
              </div>
              <button type="button" onClick={() => openDetail({ view: 'new_sponsor' })} className={ADMIN_BTN_PRIMARY}>
                <Plus className="w-4 h-4" />
                <span>Nuevo</span>
              </button>
            </header>

            <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
              <div className="grid grid-cols-2 divide-x divide-[#E5E7EB] dark:divide-[#1A314D]">
                <div className="p-4 space-y-0.5">
                  <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Activos (anual)</div>
                  <div className="text-[22px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                    {formatRoleMoneyEs(metrics.sponsorsActiveTotal)}
                  </div>
                </div>
                <div className="p-4 space-y-0.5">
                  <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">En negociación</div>
                  <div className="text-[22px] font-extrabold tabular-nums text-amber-700 dark:text-amber-300">
                    {formatRoleMoneyEs(metrics.sponsorsPipelineTotal)}
                  </div>
                </div>
              </div>
            </div>

            <div className={ADMIN_DIVIDER_LIST_CLASS}>
              {state.sponsors.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => openDetail({ view: 'sponsor_detail', id: sp.id })}
                  className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[15px] font-bold text-[#0B1A2D] dark:text-white truncate">{sp.brand}</div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                      {sp.category} · Renueva {formatRoleDateShort(sp.renewalDate)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-right">
                    <div>
                      <div className="text-[14px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                        {formatRoleMoneyEs(sp.annualValue)}
                      </div>
                      <div
                        className={`text-[11px] font-bold ${
                          sp.status === 'active'
                            ? 'text-[#3F6212] dark:text-[#B7F229]'
                            : 'text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        {sponsorStatusLabel(sp.status)}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#64748B]" />
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* MÁS */}
        {route.view === 'more' && (
          <section data-athlete-page="more" className="max-w-3xl mx-auto space-y-5">
            <header ref={titleSentinelRef} className="space-y-0.5">
              <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                {state.profile.tagline}
              </p>
              <h1 className="text-[26px] sm:text-[30px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                Más
              </h1>
            </header>

            <div className={ADMIN_DIVIDER_LIST_CLASS}>
              <a
                href={buildAthletePath(basePath, { view: 'profile' })}
                onClick={(e) => {
                  e.preventDefault();
                  openDetail({ view: 'profile' });
                }}
                className="px-4 py-4 sm:px-5 flex items-center justify-between gap-3 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0">
                    <User className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white">Perfil deportivo</div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                      Ranking FIP #{state.profile.fipRanking} · {state.profile.racketModel}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
              </a>

              <a
                href={buildAthletePath(basePath, { view: 'team' })}
                onClick={(e) => {
                  e.preventDefault();
                  openDetail({ view: 'team' });
                }}
                className="px-4 py-4 sm:px-5 flex items-center justify-between gap-3 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white">Equipo técnico</div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                      {state.team.length} integrantes · entrenador, físico y mánager
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
              </a>

              <a
                href={buildAthletePath(basePath, { view: 'web' })}
                onClick={(e) => {
                  e.preventDefault();
                  openDetail({ view: 'web' });
                }}
                className="px-4 py-4 sm:px-5 flex items-center justify-between gap-3 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0">
                    <Globe className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white">Web marca blanca</div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                      {state.webConfig.hostname}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
              </a>
            </div>

            <div className={ADMIN_DIVIDER_LIST_CLASS}>
              <button
                type="button"
                onClick={handleOpenPublicWeb}
                className="w-full px-4 py-4 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <ExternalLink className="w-4.5 h-4.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <span className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white">Ver web pública</span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B]" />
              </button>
              <button
                type="button"
                onClick={logoutOrExitDemo}
                className="w-full px-4 py-4 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <LogOut className="w-4.5 h-4.5 text-rose-600 dark:text-rose-400" />
                  <span className="text-[14.5px] font-bold text-rose-600 dark:text-rose-400">Salir de la demo</span>
                </div>
                <ChevronRight className="w-4 h-4 text-rose-400" />
              </button>
            </div>
          </section>
        )}

        {/* DETALLES, FORMULARIOS Y SUBPÁGINAS */}
        {route.view === 'event_detail' &&
          (selectedEvent ? (
            <AthleteEventDetail
              event={selectedEvent}
              onToggleStatus={handleToggleEventStatus}
              onEdit={(id) => openDetail({ view: 'edit_event', id })}
              onDelete={handleDeleteEvent}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <AthleteNotFound
              title="Evento no encontrado"
              description="Esta fecha no existe en tu calendario."
              actionLabel="Volver al calendario"
              onAction={() => navigateTab('calendar')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'new_event' && (
          <AthleteEventForm
            mode="create"
            defaultPartner={state.profile.partnerName}
            onSubmit={handleCreateEvent}
            onCancel={handleBack}
            onSyncHeader={handleSyncHeader}
          />
        )}

        {route.view === 'edit_event' &&
          (selectedEvent ? (
            <AthleteEventForm
              mode="edit"
              initialEvent={selectedEvent}
              defaultPartner={state.profile.partnerName}
              onSubmit={(vals) => handleUpdateEvent(selectedEvent.id, vals)}
              onCancel={handleBack}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <AthleteNotFound
              title="Evento no encontrado"
              description="No se puede editar un evento inexistente."
              actionLabel="Volver al calendario"
              onAction={() => navigateTab('calendar')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'result_detail' &&
          (selectedResult ? (
            <AthleteResultDetail result={selectedResult} onSyncHeader={handleSyncHeader} />
          ) : (
            <AthleteNotFound
              title="Resultado no encontrado"
              description="No encontramos este partido en tu temporada."
              actionLabel="Volver a resultados"
              onAction={() => navigateTab('results')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'new_result' && (
          <AthleteResultForm
            defaultPartner={state.profile.partnerName}
            onSubmit={handleCreateResult}
            onCancel={handleBack}
            onSyncHeader={handleSyncHeader}
          />
        )}

        {route.view === 'sponsor_detail' &&
          (selectedSponsor ? (
            <AthleteSponsorDetail
              sponsor={selectedSponsor}
              onToggleStatus={handleToggleSponsorStatus}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <AthleteNotFound
              title="Patrocinador no encontrado"
              description="No encontramos este acuerdo en tu cartera."
              actionLabel="Volver a patrocinadores"
              onAction={() => navigateTab('sponsors')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'new_sponsor' && (
          <AthleteSponsorForm
            onSubmit={handleCreateSponsor}
            onCancel={handleBack}
            onSyncHeader={handleSyncHeader}
          />
        )}

        {route.view === 'profile' && (
          <AthleteProfileSubPage
            profile={state.profile}
            onSave={(profile) => {
              setState((prev) => ({ ...prev, profile }));
              triggerDemoToast('Perfil guardado', 'Datos deportivos actualizados.', 'success');
            }}
            onSyncHeader={handleSyncHeader}
          />
        )}

        {route.view === 'team' && (
          <AthleteTeamSubPage team={state.team} onSyncHeader={handleSyncHeader} />
        )}

        {route.view === 'web' && (
          <AthleteWebSubPage
            webConfig={state.webConfig}
            profileName={state.profile.name}
            onSave={(webConfig) => {
              setState((prev) => ({ ...prev, webConfig }));
              triggerDemoToast('Web actualizada', 'Cambios guardados.', 'success');
            }}
            onOpenPublicWeb={handleOpenPublicWeb}
            onSyncHeader={handleSyncHeader}
          />
        )}
      </main>

      {/* Píldora flotante móvil */}
      {!isFormView && (
        <nav
          aria-label="Navegación móvil de Atleta Pro"
          className="fixed bottom-[max(0.625rem,env(safe-area-inset-bottom))] inset-x-3 z-40 mx-auto max-w-md md:hidden pointer-events-none"
        >
          <div className="pointer-events-auto relative rounded-full bg-[#0B1A2D]/95 dark:bg-[color-mix(in_srgb,#FFFFFF_8%,#0B1A2D)]/95 backdrop-blur-md border border-white/[0.18] p-1 shadow-[0_12px_30px_rgba(11,26,45,0.42)]">
            <div aria-hidden="true" className="absolute inset-1 pointer-events-none grid grid-cols-5">
              <div
                style={{
                  transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  transform: `translateX(${(isRtl ? -1 : 1) * Math.max(0, matchedDockIndex) * 100}%)`,
                }}
                className="h-full w-full rounded-full bg-[#B7F229] shadow-[0_4px_12px_rgba(183,242,41,0.22)] transition-[transform,opacity] duration-[240ms] motion-reduce:transition-none"
              />
            </div>
            <div className="relative z-10 grid grid-cols-5 items-center">
              {navItems.map((item, idx) => {
                const Icon = item.icon;
                const isActive = matchedDockIndex === idx;
                return (
                  <a
                    key={item.id}
                    href={buildAthletePath(basePath, { view: item.id })}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTab(item.id);
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`min-h-[48px] px-1 py-1.5 rounded-full flex flex-col items-center justify-center gap-0.5 text-[11px] leading-[1.2] transition-colors cursor-pointer min-w-0 ${
                      isActive ? 'text-[#0B1A2D] font-bold' : 'text-white/80 font-medium'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={isActive ? 2.25 : 1.85} />
                    <span className="whitespace-nowrap truncate max-w-full pb-[1px]">
                      {item.shortLabel}
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        </nav>
      )}
    </div>
  );
};

export default ProAthletePortal;
