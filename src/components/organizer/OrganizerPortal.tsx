import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  ChevronRight,
  ClipboardList,
  ExternalLink,
  Globe,
  Handshake,
  Home,
  LogOut,
  MapPin,
  MoreHorizontal,
  Plus,
  Radio,
  Search,
  Trophy,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getTodayIso } from '../../lib/format';
import { NotificationsPopover } from '../common/NotificationsPopover';
import { UserProfileDropdown } from '../common/UserProfileDropdown';
import { SetmioLogo } from '../common/SetmioLogo';
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_CARD_CLASS,
  ADMIN_DIVIDER_LIST_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_TABS_TRACK,
  ADMIN_TAB_ACTIVE,
  ADMIN_TAB_INACTIVE,
} from '../admin/AdminUI';
import {
  ORGANIZER_ROUTE_TITLES,
  buildOrganizerPath,
  competitionStatusLabel,
  computeCompetitionPrizePool,
  computeOrganizerMetrics,
  countCompetitionRegistrations,
  deriveCompetitionStatus,
  formatOrgDateShort,
  formatOrgMoneyEs,
  getOrganizerActiveTab,
  loadOrganizerState,
  orgSponsorStatusLabel,
  pluralizeOrg,
  registrationStatusLabel,
  resolveOrganizerBasePath,
  resolveOrganizerRoute,
  saveOrganizerState,
  slugifyCategoryKey,
  type CompetitionDetailTab,
  type CompetitionStatus,
  type OrgSponsorStatus,
  type OrganizerMatchResultEntry,
  type OrganizerNavTab,
  type OrganizerRoute,
  type OrganizerState,
  type RegistrationStatus,
} from './organizerData';
import {
  OrganizerCompetitionDetail,
  OrganizerCompetitionForm,
  OrganizerNotFound,
  OrganizerProfileSubPage,
  OrganizerRegistrationDetail,
  OrganizerRegistrationForm,
  OrganizerSponsorDetail,
  OrganizerSponsorForm,
  OrganizerWebSubPage,
  type OrganizerCompetitionFormValues,
  type OrganizerHeaderSync,
  type OrganizerRegistrationFormValues,
  type OrganizerSponsorFormValues,
} from './OrganizerDetails';

function defaultParent(route: OrganizerRoute): OrganizerRoute {
  switch (route.view) {
    case 'competition_detail':
    case 'new_competition':
      return { view: 'competitions' };
    case 'edit_competition':
      return { view: 'competition_detail', id: route.id };
    case 'registration_detail':
    case 'new_registration':
      return { view: 'registrations' };
    case 'sponsor_detail':
    case 'new_sponsor':
      return { view: 'sponsors' };
    case 'profile':
    case 'web':
      return { view: 'more' };
    default:
      return { view: 'home' };
  }
}

export const OrganizerPortal: React.FC = () => {
  const { currentTenant, tenants, language, logoutOrExitDemo, navigateToEntityWeb, triggerDemoToast } =
    useApp();
  const isRtl = language === 'ar';

  const basePath = useMemo(() => {
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
    return resolveOrganizerBasePath(pathname, currentTenant.slug || 'circuitogalegopadel');
  }, [currentTenant.slug]);

  const [route, setRoute] = useState<OrganizerRoute>(() =>
    typeof window !== 'undefined'
      ? resolveOrganizerRoute(window.location.pathname, window.location.search)
      : { view: 'home' }
  );
  const [state, setState] = useState<OrganizerState>(() => loadOrganizerState());
  const [presetCompId, setPresetCompId] = useState<string | undefined>(undefined);
  const [compFilter, setCompFilter] = useState<'all' | CompetitionStatus>('all');
  const [regFilter, setRegFilter] = useState<'all' | 'confirmed' | 'pending'>('all');
  const [regQuery, setRegQuery] = useState('');
  const originStackRef = useRef<OrganizerRoute[]>([]);
  const todayIso = getTodayIso();

  useEffect(() => {
    saveOrganizerState(state);
  }, [state]);

  const [headerState, setHeaderState] = useState<OrganizerHeaderSync>({
    stickyTitle: ORGANIZER_ROUTE_TITLES[route.view],
    isTitleCollapsed: false,
  });
  const titleSentinelRef = useRef<HTMLDivElement>(null);

  const isFormView =
    route.view === 'new_competition' ||
    route.view === 'edit_competition' ||
    route.view === 'new_registration' ||
    route.view === 'new_sponsor';

  const isSubPageWithBack =
    isFormView ||
    route.view === 'competition_detail' ||
    route.view === 'registration_detail' ||
    route.view === 'sponsor_detail' ||
    route.view === 'profile' ||
    route.view === 'web';

  const isPrimaryPage = !isSubPageWithBack;

  useEffect(() => {
    const onPopState = () =>
      setRoute(resolveOrganizerRoute(window.location.pathname, window.location.search));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateRoute = useCallback(
    (
      next: OrganizerRoute,
      options?: { replace?: boolean; pushOrigin?: boolean; preserveScroll?: boolean }
    ) => {
      if (options?.pushOrigin) {
        originStackRef.current.push(route);
      } else if (
        next.view === 'home' ||
        next.view === 'competitions' ||
        next.view === 'registrations' ||
        next.view === 'sponsors' ||
        next.view === 'more'
      ) {
        originStackRef.current = [];
        setPresetCompId(undefined);
      }
      const targetPath = buildOrganizerPath(basePath, next);
      if (typeof window !== 'undefined') {
        const currentFull = `${window.location.pathname}${window.location.search}`;
        if (currentFull !== targetPath) {
          if (options?.replace) window.history.replaceState({}, '', targetPath);
          else window.history.pushState({}, '', targetPath);
        }
      }
      setRoute(next);
      if (typeof window !== 'undefined' && !options?.preserveScroll) {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      }
    },
    [basePath, route]
  );

  const navigateTab = useCallback((tab: OrganizerNavTab) => navigateRoute({ view: tab }), [navigateRoute]);
  const openDetail = useCallback((next: OrganizerRoute) => navigateRoute(next, { pushOrigin: true }), [navigateRoute]);

  const handleBack = useCallback(() => {
    const popped = originStackRef.current.pop();
    if (popped) {
      const target = buildOrganizerPath(basePath, popped);
      if (typeof window !== 'undefined') window.history.pushState({}, '', target);
      setRoute(popped);
      if (typeof window !== 'undefined') window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }
    navigateRoute(defaultParent(route));
  }, [basePath, navigateRoute, route]);

  const handleSyncHeader = useCallback((next: OrganizerHeaderSync) => {
    setHeaderState((prev) =>
      prev.stickyTitle === next.stickyTitle && prev.isTitleCollapsed === next.isTitleCollapsed
        ? prev
        : next
    );
  }, []);

  useLayoutEffect(() => {
    if (!isPrimaryPage) return;
    const title = ORGANIZER_ROUTE_TITLES[route.view];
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

  const metrics = useMemo(() => computeOrganizerMetrics(state, todayIso), [state, todayIso]);

  const filteredCompetitions = useMemo(
    () =>
      [...state.competitions]
        .filter((c) =>
          compFilter === 'all' ? true : deriveCompetitionStatus(c, todayIso) === compFilter
        )
        .sort((a, b) => a.startDate.localeCompare(b.startDate)),
    [state.competitions, compFilter, todayIso]
  );

  const filteredRegistrations = useMemo(() => {
    const q = regQuery.trim().toLowerCase();
    return [...state.registrations]
      .filter((r) => (regFilter === 'all' ? true : r.status === regFilter))
      .filter((r) => {
        if (!q) return true;
        const cmpName =
          state.competitions.find((c) => c.id === r.competitionId)?.name.toLowerCase() || '';
        return (
          r.pairNames.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.city.toLowerCase().includes(q) ||
          cmpName.includes(q)
        );
      })
      .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt));
  }, [state.registrations, state.competitions, regFilter, regQuery]);

  // Handlers
  const handleCreateCompetition = (vals: OrganizerCompetitionFormValues) => {
    const id = `cmp-${Date.now()}`;
    setState((prev) => ({ ...prev, competitions: [{ id, ...vals }, ...prev.competitions] }));
    triggerDemoToast('Competición creada', vals.name, 'success');
    navigateRoute({ view: 'competition_detail', id }, { replace: true });
  };

  const handleUpdateCompetition = (id: string, vals: OrganizerCompetitionFormValues) => {
    setState((prev) => ({
      ...prev,
      competitions: prev.competitions.map((c) => (c.id === id ? { ...c, ...vals } : c)),
    }));
    triggerDemoToast('Prueba actualizada', 'Cambios guardados.', 'success');
    navigateRoute({ view: 'competition_detail', id }, { replace: true });
  };

  const handleChangeCompetitionStatus = (id: string, next: CompetitionStatus) => {
    setState((prev) => ({
      ...prev,
      competitions: prev.competitions.map((c) => {
        if (c.id !== id) return c;
        if (next === 'open') {
          return {
            ...c,
            status: next,
            registrationOpenDate: c.registrationOpenDate && c.registrationOpenDate <= todayIso ? c.registrationOpenDate : todayIso,
            registrationDeadline:
              c.registrationDeadline && c.registrationDeadline >= todayIso
                ? c.registrationDeadline
                : c.startDate,
          };
        }
        return { ...c, status: next };
      }),
    }));
  };

  const handleSaveMatchResult = (matchId: string, result: OrganizerMatchResultEntry) => {
    setState((prev) => ({
      ...prev,
      matchResults: {
        ...prev.matchResults,
        [matchId]: result,
      },
    }));
    triggerDemoToast(
      result.winnerPairId ? 'Resultado guardado' : result.isLive ? 'Partido en directo' : 'Marcador actualizado',
      result.winnerPairId ? 'La pareja ganadora avanza en el cuadro.' : 'Sincronizado con la web del circuito.',
      'success'
    );
  };

  const handleDeleteCompetition = (id: string) => {
    setState((prev) => ({
      ...prev,
      competitions: prev.competitions.filter((c) => c.id !== id),
      registrations: prev.registrations.filter((r) => r.competitionId !== id),
    }));
    triggerDemoToast('Competición eliminada', 'Se ha retirado del circuito.', 'info');
    navigateRoute({ view: 'competitions' }, { replace: true });
  };

  const handleCreateRegistration = (vals: OrganizerRegistrationFormValues) => {
    const id = `reg-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      registrations: [{ id, registeredAt: getTodayIso(), ...vals }, ...prev.registrations],
    }));
    setPresetCompId(undefined);
    triggerDemoToast('Pareja inscrita', vals.pairNames, 'success');
    navigateRoute({ view: 'registration_detail', id }, { replace: true });
  };

  const handleUpdateRegStatus = (id: string, status: RegistrationStatus) => {
    setState((prev) => ({
      ...prev,
      registrations: prev.registrations.map((r) => (r.id === id ? { ...r, status } : r)),
    }));
  };

  const handleToggleRegPaid = (id: string) => {
    setState((prev) => ({
      ...prev,
      registrations: prev.registrations.map((r) =>
        r.id === id
          ? {
              ...r,
              feePaid: !r.feePaid,
              status: !r.feePaid && r.status === 'pending' ? 'confirmed' : r.status,
            }
          : r
      ),
    }));
  };

  const handleCreateSponsor = (vals: OrganizerSponsorFormValues) => {
    const id = `osp-${Date.now()}`;
    setState((prev) => ({ ...prev, sponsors: [{ id, ...vals }, ...prev.sponsors] }));
    triggerDemoToast('Patrocinador añadido', vals.brand, 'success');
    navigateRoute({ view: 'sponsor_detail', id }, { replace: true });
  };

  const handleChangeSponsorStatus = (id: string, status: OrgSponsorStatus) => {
    setState((prev) => ({
      ...prev,
      sponsors: prev.sponsors.map((s) => (s.id === id ? { ...s, status } : s)),
    }));
  };

  const handleOpenPublicWeb = () => {
    const orgTenant =
      tenants.find((t) => t.id === currentTenant.id) ||
      tenants.find((t) => t.type === 'TOURNAMENT_ORGANIZER');
    if (orgTenant) navigateToEntityWeb(orgTenant.slug);
  };

  const navItems: Array<{
    id: OrganizerNavTab;
    label: string;
    shortLabel: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }> = useMemo(
    () => [
      { id: 'home', label: 'Inicio', shortLabel: 'Inicio', icon: Home },
      { id: 'competitions', label: 'Competiciones', shortLabel: 'Pruebas', icon: Trophy },
      { id: 'registrations', label: 'Inscripciones', shortLabel: 'Parejas', icon: ClipboardList },
      { id: 'sponsors', label: 'Patrocinadores', shortLabel: 'Marcas', icon: Handshake },
      { id: 'more', label: 'Más', shortLabel: 'Más', icon: MoreHorizontal },
    ],
    []
  );

  const activeTab = getOrganizerActiveTab(route);
  const matchedDockIndex = navItems.findIndex((i) => i.id === activeTab);

  const selectedComp =
    route.view === 'competition_detail' || route.view === 'edit_competition'
      ? state.competitions.find((c) => c.id === route.id)
      : undefined;
  const selectedReg =
    route.view === 'registration_detail'
      ? state.registrations.find((r) => r.id === route.id)
      : undefined;
  const selectedSponsor =
    route.view === 'sponsor_detail'
      ? state.sponsors.find((s) => s.id === route.id)
      : undefined;

  return (
    <div
      className={`min-h-screen overflow-x-clip bg-[#F5F7F8] dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-slate-100 font-sans antialiased ${
        isFormView ? 'pb-12' : 'pb-[calc(6.75rem+env(safe-area-inset-bottom))] md:pb-10'
      }`}
    >
      {/* Barra superior maestro */}
      <header
        data-org-header="true"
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
          <nav aria-label="Secciones de Organizador" className="hidden md:block">
            <div className={ADMIN_TABS_TRACK}>
              {navItems.map(({ id, label, icon: Icon }) => {
                const isActive = activeTab === id;
                return (
                  <a
                    key={id}
                    href={buildOrganizerPath(basePath, { view: id })}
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

        {/* INICIO — EVENTOS */}
        {route.view === 'home' && (
          <section data-org-page="home" className="max-w-5xl mx-auto space-y-6 sm:space-y-7">
            <header ref={titleSentinelRef} className="space-y-4">
              <div className="min-w-0 space-y-0.5">
                <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400">
                  Organizador de eventos · {state.profile.region}
                </p>
                <h1 className="text-[26px] sm:text-[30px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                  {state.profile.shortName}
                </h1>
              </div>

              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => openDetail({ view: 'new_competition' })} className={ADMIN_BTN_PRIMARY}>
                  <Plus className="w-4 h-4" />
                  <span>Nueva prueba</span>
                </button>
                <button type="button" onClick={() => openDetail({ view: 'new_registration' })} className="min-h-[44px] px-4 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                  <ClipboardList className="w-4 h-4 text-[#64748B] dark:text-slate-300" />
                  <span>Inscribir pareja</span>
                </button>
              </div>
            </header>

            {metrics.nextCompetition && (() => {
              const nextStatus = deriveCompetitionStatus(metrics.nextCompetition, todayIso);
              return (
              <section className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-[19px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
                    {nextStatus === 'live' ? 'En directo ahora' : 'Próximo evento'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigateTab('competitions')}
                    className="text-[13px] font-bold text-[#0B1A2D] dark:text-[#B7F229] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Ver pruebas</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    openDetail({
                      view: 'competition_detail',
                      id: metrics.nextCompetition!.id,
                      tab: nextStatus === 'live' ? 'cuadros' : 'resumen',
                    })
                  }
                  className="w-full text-left rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] text-white p-5 shadow-[0_12px_28px_rgba(11,26,45,0.14)] space-y-3 cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div
                        className={`text-xs font-semibold tabular-nums inline-flex items-center gap-1.5 ${
                          nextStatus === 'live' ? 'text-rose-400' : 'text-[#B7F229]'
                        }`}
                      >
                        {nextStatus === 'live' && <Radio className="w-3.5 h-3.5 animate-pulse" />}
                        <span>
                          {competitionStatusLabel(nextStatus)} ·{' '}
                          {formatOrgDateShort(metrics.nextCompetition.startDate)} –{' '}
                          {formatOrgDateShort(metrics.nextCompetition.endDate)}
                        </span>
                      </div>
                      <h3 className="text-[20px] font-extrabold leading-snug">
                        {metrics.nextCompetition.name}
                      </h3>
                      <div className="text-[13px] text-slate-200 tabular-nums">
                        {countCompetitionRegistrations(metrics.nextCompetition.id, state.registrations)}/
                        {metrics.nextCompetition.maxPairs} parejas ·{' '}
                        {formatOrgMoneyEs(computeCompetitionPrizePool(metrics.nextCompetition))} premios
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-300 shrink-0 mt-1" />
                  </div>
                  <div className="text-xs text-slate-300 pt-3 border-t border-white/12 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#B7F229] shrink-0" />
                    <span>{metrics.nextCompetition.venue} · {metrics.nextCompetition.city}</span>
                  </div>
                </button>
              </section>
              );
            })()}

            {/* Resumen derivado del circuito */}
            <section className="space-y-3">
              <h2 className="text-[19px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
                Resumen del circuito
              </h2>
              <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
                <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 divide-x divide-[#E5E7EB] dark:divide-[#1A314D]">
                  <div className="p-4 space-y-1">
                    <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Pruebas activas</div>
                    <div data-org-kpi="active-comps" className="text-[24px] leading-none font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                      {metrics.activeCompetitionsCount}
                    </div>
                    <div className="text-[11.5px] text-[#64748B] dark:text-slate-400 tabular-nums">
                      {pluralizeOrg(metrics.openCompetitionsCount, 'abierta', 'abiertas')}
                    </div>
                  </div>
                  <div className="p-4 space-y-1">
                    <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Parejas inscritas</div>
                    <div data-org-kpi="pairs" className="text-[24px] leading-none font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                      {metrics.activeRegsCount}
                    </div>
                    <div className="text-[11.5px] text-[#64748B] dark:text-slate-400 tabular-nums">
                      {metrics.confirmedRegsCount} confirmadas
                    </div>
                  </div>
                  <div className="p-4 space-y-1">
                    <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Cuotas cobradas</div>
                    <div data-org-kpi="fees" className="text-[22px] leading-none font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                      {formatOrgMoneyEs(metrics.collectedEntryFees)}
                    </div>
                    <div className="text-[11.5px] text-[#64748B] dark:text-slate-400 tabular-nums">
                      {formatOrgMoneyEs(metrics.pendingEntryFees)} pend.
                    </div>
                  </div>
                  <div className="p-4 space-y-1">
                    <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Patrocinios</div>
                    <div data-org-kpi="sponsors" className="text-[20px] sm:text-[22px] leading-none font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                      {formatOrgMoneyEs(metrics.sponsorshipTotal)}
                    </div>
                    <div className="text-[11.5px] text-[#64748B] dark:text-slate-400 tabular-nums">
                      {pluralizeOrg(metrics.activeSponsorsCount, 'marca activa', 'marcas activas')}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Últimas inscripciones */}
            <section className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-[19px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
                  Últimas inscripciones
                </h2>
                <button
                  type="button"
                  onClick={() => navigateTab('registrations')}
                  className="text-[13px] font-bold text-[#0B1A2D] dark:text-[#B7F229] inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Ver todas</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <div className={ADMIN_DIVIDER_LIST_CLASS}>
                {state.registrations.slice(0, 4).map((reg) => {
                  const comp = state.competitions.find((c) => c.id === reg.competitionId);
                  return (
                    <button
                      key={reg.id}
                      type="button"
                      onClick={() => openDetail({ view: 'registration_detail', id: reg.id })}
                      className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white truncate">
                          {reg.pairNames}
                        </div>
                        <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                          {comp?.name || 'Competición'} · {reg.category}
                        </div>
                      </div>
                      <span
                        className={`text-[11.5px] font-bold shrink-0 ${
                          reg.status === 'confirmed'
                            ? 'text-[#3F6212] dark:text-[#B7F229]'
                            : 'text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        {registrationStatusLabel(reg.status)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </section>
        )}

        {/* COMPETICIONES */}
        {route.view === 'competitions' && (
          <section data-org-page="competitions" className="max-w-5xl mx-auto space-y-5">
            <header ref={titleSentinelRef} className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                  {pluralizeOrg(filteredCompetitions.length, 'competición', 'competiciones')} ·{' '}
                  {formatOrgMoneyEs(metrics.prizePoolTotal)} en premios
                </p>
                <h1 className="text-[26px] sm:text-[30px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                  Competiciones
                </h1>
              </div>
              <button type="button" onClick={() => openDetail({ view: 'new_competition' })} className={ADMIN_BTN_PRIMARY}>
                <Plus className="w-4 h-4" />
                <span>Nueva</span>
              </button>
            </header>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {([
                { id: 'all', label: 'Todas' },
                { id: 'live', label: 'En directo' },
                { id: 'open', label: 'Inscripción abierta' },
                { id: 'upcoming', label: 'Próximas' },
                { id: 'finished', label: 'Finalizadas' },
              ] as const).map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setCompFilter(chip.id)}
                  className={`min-h-[40px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                    compFilter === chip.id
                      ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                      : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <div className={ADMIN_DIVIDER_LIST_CLASS}>
              {filteredCompetitions.map((cmp) => {
                const count = countCompetitionRegistrations(cmp.id, state.registrations);
                const effStatus = deriveCompetitionStatus(cmp, todayIso);
                return (
                  <button
                    key={cmp.id}
                    type="button"
                    onClick={() => openDetail({ view: 'competition_detail', id: cmp.id })}
                    className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                  >
                    <div className="min-w-0 space-y-0.5 flex-1">
                      <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                        {formatOrgDateShort(cmp.startDate)} – {formatOrgDateShort(cmp.endDate)} · {cmp.city}
                      </div>
                      <div className="text-[15px] font-bold text-[#0B1A2D] dark:text-white truncate">
                        {cmp.name}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums truncate">
                        {count}/{cmp.maxPairs} parejas ·{' '}
                        {formatOrgMoneyEs(computeCompetitionPrizePool(cmp))} premios
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-[11.5px] font-bold inline-flex items-center gap-1 ${
                          effStatus === 'live'
                            ? 'text-rose-600 dark:text-rose-400'
                            : effStatus === 'open'
                            ? 'text-[#3F6212] dark:text-[#B7F229]'
                            : effStatus === 'finished' || effStatus === 'closed'
                            ? 'text-[#64748B] dark:text-slate-400'
                            : 'text-[#6D28D9] dark:text-[#C4B5FD]'
                        }`}
                      >
                        {effStatus === 'live' && <Radio className="w-3 h-3 animate-pulse" />}
                        {competitionStatusLabel(effStatus)}
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#64748B]" />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* INSCRIPCIONES */}
        {route.view === 'registrations' && (
          <section data-org-page="registrations" className="max-w-5xl mx-auto space-y-5">
            <header ref={titleSentinelRef} className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                  {metrics.confirmedRegsCount} confirmadas · {metrics.pendingRegsCount} pendientes
                </p>
                <h1 className="text-[26px] sm:text-[30px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                  Inscripciones
                </h1>
              </div>
              <button type="button" onClick={() => openDetail({ view: 'new_registration' })} className={ADMIN_BTN_PRIMARY}>
                <Plus className="w-4 h-4" />
                <span>Inscribir</span>
              </button>
            </header>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={regQuery}
                  onChange={(e) => setRegQuery(e.target.value)}
                  placeholder="Buscar pareja, categoría o prueba…"
                  className={`${ADMIN_INPUT_CLASS} pl-10`}
                />
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                {([
                  { id: 'all', label: 'Todas' },
                  { id: 'confirmed', label: 'Confirmadas' },
                  { id: 'pending', label: 'Pendientes' },
                ] as const).map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setRegFilter(chip.id)}
                    className={`min-h-[40px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                      regFilter === chip.id
                        ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                        : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={ADMIN_DIVIDER_LIST_CLASS}>
              {filteredRegistrations.map((reg) => {
                const cmp = state.competitions.find((c) => c.id === reg.competitionId);
                return (
                  <button
                    key={reg.id}
                    type="button"
                    onClick={() => openDetail({ view: 'registration_detail', id: reg.id })}
                    className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                  >
                    <div className="min-w-0 space-y-0.5 flex-1">
                      <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white truncate">
                        {reg.pairNames}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                        {cmp?.name || 'Competición'} · {reg.category} · {reg.city}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 text-right">
                      <div>
                        <div className="text-[13px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                          {formatOrgMoneyEs(reg.amount)}
                        </div>
                        <div
                          className={`text-[11px] font-bold ${
                            reg.status === 'confirmed'
                              ? 'text-[#3F6212] dark:text-[#B7F229]'
                              : reg.status === 'pending'
                              ? 'text-amber-700 dark:text-amber-300'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {registrationStatusLabel(reg.status)}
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

        {/* PATROCINADORES */}
        {route.view === 'sponsors' && (
          <section data-org-page="sponsors" className="max-w-5xl mx-auto space-y-5">
            <header ref={titleSentinelRef} className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                  {pluralizeOrg(metrics.activeSponsorsCount, 'patrocinador activo', 'patrocinadores activos')} ·{' '}
                  {formatOrgMoneyEs(metrics.sponsorshipTotal)}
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

            <div className={ADMIN_DIVIDER_LIST_CLASS}>
              {state.sponsors.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => openDetail({ view: 'sponsor_detail', id: sp.id })}
                  className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[15px] font-bold text-[#0B1A2D] dark:text-white truncate">
                      {sp.brand}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                      {sp.tier} · {sp.category} · Renueva {formatOrgDateShort(sp.renewalDate)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-right">
                    <div>
                      <div className="text-[14px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                        {formatOrgMoneyEs(sp.contribution)}
                      </div>
                      <div
                        className={`text-[11px] font-bold ${
                          sp.status === 'active'
                            ? 'text-[#3F6212] dark:text-[#B7F229]'
                            : 'text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        {orgSponsorStatusLabel(sp.status)}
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
          <section data-org-page="more" className="max-w-3xl mx-auto space-y-5">
            <header ref={titleSentinelRef} className="space-y-0.5">
              <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                {state.profile.name}
              </p>
              <h1 className="text-[26px] sm:text-[30px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                Más
              </h1>
            </header>

            <div className={ADMIN_DIVIDER_LIST_CLASS}>
              <a
                href={buildOrganizerPath(basePath, { view: 'profile' })}
                onClick={(e) => {
                  e.preventDefault();
                  openDetail({ view: 'profile' });
                }}
                className="px-4 py-4 sm:px-5 flex items-center justify-between gap-3 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white">Perfil del circuito</div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                      {state.profile.directorName} · {state.profile.email}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
              </a>

              <a
                href={buildOrganizerPath(basePath, { view: 'web' })}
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
        {route.view === 'competition_detail' &&
          (selectedComp ? (
            <OrganizerCompetitionDetail
              competition={selectedComp}
              registrations={state.registrations}
              matchResults={state.matchResults}
              activeTab={route.tab || 'resumen'}
              selectedCategory={route.category}
              onTabChange={(tab: CompetitionDetailTab) =>
                navigateRoute(
                  {
                    view: 'competition_detail',
                    id: selectedComp.id,
                    tab,
                    category: tab === 'cuadros' ? route.category : undefined,
                  },
                  { replace: true }
                )
              }
              onSelectCategory={(cat: string) =>
                navigateRoute(
                  {
                    view: 'competition_detail',
                    id: selectedComp.id,
                    tab: route.tab || 'cuadros',
                    category: slugifyCategoryKey(cat),
                  },
                  { replace: true, preserveScroll: true }
                )
              }
              onSaveMatchResult={handleSaveMatchResult}
              onEdit={(id) => openDetail({ view: 'edit_competition', id })}
              onChangeStatus={handleChangeCompetitionStatus}
              onDelete={handleDeleteCompetition}
              onNewRegistration={(compId) => {
                setPresetCompId(compId);
                openDetail({ view: 'new_registration' });
              }}
              onOpenRoute={openDetail}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <OrganizerNotFound
              title="Competición no encontrada"
              description="Esta prueba no existe o fue eliminada."
              actionLabel="Volver a competiciones"
              onAction={() => navigateTab('competitions')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'new_competition' && (
          <OrganizerCompetitionForm
            mode="create"
            onSubmit={handleCreateCompetition}
            onCancel={handleBack}
            onSyncHeader={handleSyncHeader}
          />
        )}

        {route.view === 'edit_competition' &&
          (selectedComp ? (
            <OrganizerCompetitionForm
              mode="edit"
              initialCompetition={selectedComp}
              onSubmit={(vals) => handleUpdateCompetition(selectedComp.id, vals)}
              onCancel={handleBack}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <OrganizerNotFound
              title="Competición no encontrada"
              description="No se puede editar una prueba inexistente."
              actionLabel="Volver a competiciones"
              onAction={() => navigateTab('competitions')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'registration_detail' &&
          (selectedReg ? (
            <OrganizerRegistrationDetail
              registration={selectedReg}
              competition={state.competitions.find((c) => c.id === selectedReg.competitionId)}
              onUpdateStatus={handleUpdateRegStatus}
              onTogglePaid={handleToggleRegPaid}
              onOpenRoute={openDetail}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <OrganizerNotFound
              title="Inscripción no encontrada"
              description="No encontramos esta pareja en tus registros."
              actionLabel="Volver a inscripciones"
              onAction={() => navigateTab('registrations')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'new_registration' && (
          <OrganizerRegistrationForm
            competitions={state.competitions}
            presetCompetitionId={presetCompId}
            onSubmit={handleCreateRegistration}
            onCancel={handleBack}
            onSyncHeader={handleSyncHeader}
          />
        )}

        {route.view === 'sponsor_detail' &&
          (selectedSponsor ? (
            <OrganizerSponsorDetail
              sponsor={selectedSponsor}
              onChangeStatus={handleChangeSponsorStatus}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <OrganizerNotFound
              title="Patrocinador no encontrado"
              description="No encontramos este acuerdo en el circuito."
              actionLabel="Volver a patrocinadores"
              onAction={() => navigateTab('sponsors')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'new_sponsor' && (
          <OrganizerSponsorForm
            onSubmit={handleCreateSponsor}
            onCancel={handleBack}
            onSyncHeader={handleSyncHeader}
          />
        )}

        {route.view === 'profile' && (
          <OrganizerProfileSubPage
            profile={state.profile}
            onSave={(profile) => {
              setState((prev) => ({ ...prev, profile }));
              triggerDemoToast('Perfil guardado', 'Datos del circuito actualizados.', 'success');
            }}
            onSyncHeader={handleSyncHeader}
          />
        )}

        {route.view === 'web' && (
          <OrganizerWebSubPage
            webConfig={state.webConfig}
            orgName={state.profile.name}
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
          aria-label="Navegación móvil de Organizador"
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
                    href={buildOrganizerPath(basePath, { view: item.id })}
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

export default OrganizerPortal;
