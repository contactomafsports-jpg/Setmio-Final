import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Dumbbell,
  Home,
  LogOut,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SetmioLogo } from '../common/SetmioLogo';
import { NotificationsPopover } from '../common/NotificationsPopover';
import { UserProfileDropdown } from '../common/UserProfileDropdown';
import { getTodayIso } from '../../lib/format';
import { PlayerNotificationPreferences } from './PlayerNotificationPreferences';
import {
  AnalysisFilterState,
  DEFAULT_ANALYSIS_FILTERS,
  PlayerAvailableSlot,
  PlayerMatchItem,
  PlayerPartnerItem,
  PlayerPrivacyPreferences,
  PlayerProfileData,
  PlayerTrainingItem,
  SETMIO_PLAYER_PERSONA,
  SetmioPlayerPrimaryTab,
  SetmioPlayerRoute,
  SetmioPlayerState,
  buildSetmioPlayerUrl,
  derivePlayerStats,
  formatEuroEs,
  getPrimaryTabForRoute,
  isPrincipalPlayerRoute,
  loadAnalysisFilters,
  loadSetmioPlayerState,
  parseAnalysisFiltersFromSearch,
  parseSetmioPlayerLocation,
  resetSetmioPlayerState,
  saveAnalysisFilters,
  saveSetmioPlayerState,
} from './setmioPlayerStore';
import {
  PlayerAvatar,
  SetmioPlayerAnalysisView,
  SetmioPlayerDataView,
  SetmioPlayerHomeView,
  SetmioPlayerMoreView,
  SetmioPlayerTrainingsView,
} from './SetmioPlayerViews';
import {
  AnalysisFiltersFormPage,
  AnalysisSearchFormPage,
  DatosSearchFormPage,
  EditPlayerPrivacyFormPage,
  EditPlayerProfileFormPage,
  FriendsPage,
  HelpPage,
  InsightDetailView,
  MatchDetailView,
  MyReservationsPage,
  NewMatchFormPage,
  NewTrainingFormPage,
  PartnerDetailView,
  PlayerProfilePage,
  PlayerSettingsPage,
  ReserveCourtSecondaryPage,
  TournamentDetailView,
  TournamentsPage,
  TrainingDetailView,
  TrainingsSearchFormPage,
  WalletPage,
} from './SetmioPlayerDetails';

const SIDEBAR_KEY = 'setmio_player_sidebar_collapsed';

const DOCK_ITEMS: Array<{
  id: SetmioPlayerPrimaryTab;
  label: string;
  dockLabel: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  route: SetmioPlayerRoute;
}> = [
  { id: 'inicio', label: 'Inicio', dockLabel: 'Inicio', icon: Home, route: { kind: 'inicio' } },
  { id: 'datos', label: 'Datos', dockLabel: 'Datos', icon: BarChart3, route: { kind: 'datos' } },
  {
    id: 'entrenamientos',
    label: 'Entrenamientos',
    dockLabel: 'Entreno',
    icon: Dumbbell,
    route: { kind: 'entrenamientos' },
  },
  {
    id: 'analisis',
    label: 'Análisis',
    dockLabel: 'Análisis',
    icon: Sparkles,
    route: { kind: 'analisis' },
  },
  { id: 'mas', label: 'Más', dockLabel: 'Más', icon: MoreHorizontal, route: { kind: 'mas' } },
];

export const SetmioPlayerApp: React.FC = () => {
  const { logoutOrExitDemo, effectiveTheme, toggleTheme, triggerDemoToast } = useApp();
  const isDark = effectiveTheme === 'dark';

  const [state, setState] = useState<SetmioPlayerState>(() => loadSetmioPlayerState());
  const [analysisFilters, setAnalysisFilters] = useState<AnalysisFilterState>(() => {
    if (typeof window !== 'undefined') {
      const clean = (window.location.pathname || '').replace(/\/+$/, '');
      if (clean === '/app/analisis') {
        const urlFilters = parseAnalysisFiltersFromSearch(window.location.search);
        if (urlFilters) return urlFilters;
      }
    }
    return loadAnalysisFilters();
  });
  const [route, setRoute] = useState<SetmioPlayerRoute>(() => {
    if (typeof window === 'undefined') return { kind: 'inicio' };
    const parsed = parseSetmioPlayerLocation(window.location.pathname, window.location.search);
    if (parsed.kind === 'analisis' && !parsed.filters) {
      return { kind: 'analisis', filters: loadAnalysisFilters() };
    }
    return parsed;
  });
  const [isTitleCollapsed, setIsTitleCollapsed] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(SIDEBAR_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);

  const stats = useMemo(() => derivePlayerStats(state), [state]);

  const updateState = useCallback(
    (updater: (prev: SetmioPlayerState) => SetmioPlayerState) => {
      setState((prev) => {
        const next = updater(prev);
        saveSetmioPlayerState(next);
        return next;
      });
    },
    []
  );

  const navigate = useCallback(
    (nextRoute: SetmioPlayerRoute, replace = false) => {
      let resolvedRoute: SetmioPlayerRoute = nextRoute;
      if (nextRoute.kind === 'analisis') {
        if (nextRoute.filters) {
          setAnalysisFilters(nextRoute.filters);
          saveAnalysisFilters(nextRoute.filters);
        } else {
          resolvedRoute = { kind: 'analisis', filters: analysisFilters };
        }
      }
      const nextUrl = buildSetmioPlayerUrl(resolvedRoute);
      if (typeof window !== 'undefined') {
        const current = `${window.location.pathname}${window.location.search}`;
        if (current !== nextUrl) {
          if (replace) {
            window.history.replaceState({ setmioPlayer: true }, '', nextUrl);
          } else {
            window.history.pushState({ setmioPlayer: true }, '', nextUrl);
          }
        }
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      }
      setIsTitleCollapsed(false);
      setRoute(resolvedRoute);
    },
    [analysisFilters]
  );

  // Ensure initial canonical URL (/app/...) matches without club prefix & persist URL filters
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (route.kind === 'analisis' && route.filters) {
      saveAnalysisFilters(route.filters);
    }
    const canonical = buildSetmioPlayerUrl(route);
    const current = `${window.location.pathname}${window.location.search}`;
    if (current !== canonical) {
      window.history.replaceState({ setmioPlayer: true }, '', canonical);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync on browser back/forward
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPop = () => {
      const p = window.location.pathname;
      if (p === '/app' || p.startsWith('/app/')) {
        const nextRoute = parseSetmioPlayerLocation(p, window.location.search);
        if (nextRoute.kind === 'analisis') {
          const nextFilters = nextRoute.filters ?? DEFAULT_ANALYSIS_FILTERS;
          setAnalysisFilters(nextFilters);
          saveAnalysisFilters(nextFilters);
          setRoute({ kind: 'analisis', filters: nextFilters });
        } else {
          setRoute(nextRoute);
        }
        setIsTitleCollapsed(false);
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Keep document title coherent with persona & product
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const map: Record<SetmioPlayerRoute['kind'], string> = {
      inicio: 'Inicio',
      datos: 'Datos',
      datos_edit: 'Editar ficha',
      datos_privacy_edit: 'Privacidad y preferencias',
      datos_search: 'Buscar partidos',
      datos_new: 'Registrar partido',
      match_detail: 'Detalle de partido',
      entrenamientos: 'Entrenamientos',
      entrenamientos_search: 'Buscar entrenamientos',
      entrenamientos_new: 'Nuevo entrenamiento',
      training_detail: 'Detalle de entrenamiento',
      analisis: 'Análisis',
      analisis_filters: 'Periodo y filtros',
      analisis_search: 'Buscar análisis',
      insight_detail: 'Análisis',
      partner_detail: 'Compañero',
      mas: 'Más',
      reservar: 'Reservar pista',
      mis_reservas: 'Mis reservas',
      monedero: 'Monedero',
      ayuda: 'Ayuda',
      amigos: 'Amigos y parejas',
      torneos: 'Torneos',
      torneo_detail: 'Torneo',
      perfil: 'Mi perfil',
      notificaciones: 'Notificaciones',
      ajustes: 'Ajustes',
    };
    const title = `${map[route.kind]} — Setmio Player · ${state.profile.name}`;
    document.title = title;
    const description =
      'Setmio Player: tu nivel, entrenamientos, partidos y análisis en todos tus clubes.';
    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };
    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
  }, [route.kind, state.profile.name]);

  // Scroll-collapse title observer (no duplicate title when visible!)
  useLayoutEffect(() => {
    const evaluate = () => {
      const el = titleRef.current;
      if (!el || !el.isConnected) {
        setIsTitleCollapsed(false);
        return;
      }
      const headerBottom = headerRef.current?.getBoundingClientRect().bottom ?? 56;
      const rect = el.getBoundingClientRect();
      setIsTitleCollapsed(rect.bottom <= headerBottom - 1);
    };

    evaluate();
    const raf = requestAnimationFrame(evaluate);
    window.addEventListener('scroll', evaluate, { passive: true });
    window.addEventListener('resize', evaluate, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', evaluate);
      window.removeEventListener('resize', evaluate);
    };
  }, [route]);

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const activePrimaryTab = getPrimaryTabForRoute(route);
  const activeDockIndex = DOCK_ITEMS.findIndex((d) => d.id === activePrimaryTab);
  const isPrincipal = isPrincipalPlayerRoute(route);
  const isFormSheetRoute =
    route.kind === 'datos_edit' ||
    route.kind === 'datos_privacy_edit' ||
    route.kind === 'datos_new' ||
    route.kind === 'entrenamientos_new' ||
    route.kind === 'analisis_filters';
  const showPlayerBars = isPrincipal || isFormSheetRoute || route.kind === 'reservar';

  const handleBack = useCallback(() => {
    switch (route.kind) {
      case 'datos_edit':
      case 'datos_privacy_edit':
      case 'datos_search':
      case 'datos_new':
        navigate({ kind: 'datos' });
        return;
      case 'match_detail':
        navigate({ kind: route.from || 'datos' });
        return;
      case 'entrenamientos_search':
      case 'entrenamientos_new':
        navigate({ kind: 'entrenamientos' });
        return;
      case 'training_detail':
        navigate({ kind: route.from || 'entrenamientos' });
        return;
      case 'analisis_filters':
      case 'analisis_search':
        navigate({ kind: 'analisis' });
        return;
      case 'insight_detail':
        navigate({ kind: route.from || 'analisis' });
        return;
      case 'partner_detail':
        navigate({
          kind:
            route.from === 'datos'
              ? 'datos'
              : route.from === 'amigos'
              ? 'amigos'
              : route.from === 'inicio'
              ? 'inicio'
              : 'analisis',
        });
        return;
      case 'torneo_detail':
        navigate({ kind: 'torneos' });
        return;
      case 'reservar':
      case 'mis_reservas':
      case 'monedero':
      case 'ayuda':
      case 'amigos':
      case 'torneos':
      case 'perfil':
      case 'notificaciones':
      case 'ajustes':
        navigate({ kind: 'mas' });
        return;
      default:
        navigate({ kind: 'inicio' });
    }
  }, [route, navigate]);

  const stickyTitle = useMemo(() => {
    switch (route.kind) {
      case 'inicio':
        return `Hola, ${state.profile.name.trim().split(/\s+/)[0] || SETMIO_PLAYER_PERSONA.firstName}`;
      case 'datos':
        return 'Datos';
      case 'datos_edit':
        return 'Editar ficha';
      case 'datos_privacy_edit':
        return 'Privacidad y preferencias';
      case 'datos_search':
        return 'Buscar partidos';
      case 'datos_new':
        return 'Registrar partido';
      case 'match_detail': {
        const m = state.matches.find((x) => x.id === route.id);
        return m ? `${m.score} · ${m.partnerName}` : 'Partido';
      }
      case 'entrenamientos':
        return 'Entrenamientos';
      case 'entrenamientos_search':
        return 'Buscar entrenamientos';
      case 'entrenamientos_new':
        return 'Nuevo entrenamiento';
      case 'training_detail': {
        const t = state.trainings.find((x) => x.id === route.id);
        return t ? t.title : 'Entrenamiento';
      }
      case 'analisis':
        return 'Análisis';
      case 'analisis_filters':
        return 'Periodo y filtros';
      case 'analisis_search':
        return 'Buscar análisis';
      case 'insight_detail': {
        const i = state.insights.find((x) => x.id === route.id);
        return i ? i.title : 'Análisis';
      }
      case 'partner_detail': {
        const p = state.partners.find((x) => x.id === route.id);
        return p ? p.name : 'Pareja';
      }
      case 'mas':
        return 'Más';
      case 'reservar':
        return 'Reservar pista';
      case 'mis_reservas':
        return 'Mis reservas';
      case 'monedero':
        return 'Monedero';
      case 'ayuda':
        return 'Ayuda';
      case 'amigos':
        return 'Amigos y parejas';
      case 'torneos':
        return 'Torneos';
      case 'torneo_detail': {
        const tor = state.tournaments.find((x) => x.id === route.id);
        return tor ? tor.title : 'Torneo';
      }
      case 'perfil':
        return state.profile.name;
      case 'notificaciones':
        return 'Notificaciones';
      case 'ajustes':
        return 'Ajustes';
    }
  }, [route, state]);

  // Actions
  const handleToggleTrainingDone = (trainingId: string) => {
    let nextStatus: PlayerTrainingItem['status'] = 'completed';
    updateState((prev) => ({
      ...prev,
      trainings: prev.trainings.map((t) => {
        if (t.id !== trainingId) return t;
        nextStatus = t.status === 'completed' ? 'scheduled' : 'completed';
        return {
          ...t,
          status: nextStatus,
          attendanceConfirmed: nextStatus === 'completed' ? true : false,
        };
      }),
    }));
    triggerDemoToast(
      nextStatus === 'completed' ? 'Sesión completada' : 'Sesión programada',
      'Asistencia y progreso actualizados.',
      'success'
    );
  };

  const handleToggleTrainingAttendance = (trainingId: string) => {
    let nextConfirmed = false;
    updateState((prev) => ({
      ...prev,
      trainings: prev.trainings.map((t) => {
        if (t.id !== trainingId || t.status !== 'scheduled') return t;
        nextConfirmed = !Boolean(t.attendanceConfirmed);
        return { ...t, attendanceConfirmed: nextConfirmed };
      }),
    }));
    triggerDemoToast(
      nextConfirmed ? 'Asistencia confirmada' : 'Confirmación retirada',
      nextConfirmed
        ? 'Tu plaza y el resumen de asistencia se han actualizado.'
        : 'La sesión vuelve a estar pendiente de confirmar.',
      nextConfirmed ? 'success' : 'info'
    );
  };

  const handleSetTrainingStatus = (
    trainingId: string,
    status: PlayerTrainingItem['status']
  ) => {
    updateState((prev) => ({
      ...prev,
      trainings: prev.trainings.map((t) => {
        if (t.id !== trainingId) return t;
        return {
          ...t,
          status,
          attendanceConfirmed: status === 'completed' ? true : false,
        };
      }),
    }));
    const label =
      status === 'completed'
        ? 'Sesión completada'
        : status === 'missed'
        ? 'Marcada como ausente'
        : 'Sesión programada';
    triggerDemoToast(label, 'Asistencia y progreso actualizados.', 'success');
  };

  const handleToggleDrill = (trainingId: string, drillId: string) => {
    updateState((prev) => ({
      ...prev,
      trainings: prev.trainings.map((t) =>
        t.id !== trainingId
          ? t
          : {
              ...t,
              drills: t.drills.map((d) => (d.id === drillId ? { ...d, done: !d.done } : d)),
            }
      ),
    }));
  };

  const handleDuplicateMatch = (match: PlayerMatchItem) => {
    const newMatch: PlayerMatchItem = {
      ...match,
      id: `m-${Date.now()}`,
      dateIso: getTodayIso(),
      notes: 'Revancha registrada desde el historial.',
    };
    updateState((prev) => ({ ...prev, matches: [newMatch, ...prev.matches] }));
    triggerDemoToast(
      'Partido duplicado',
      `Se añadió otro partido con ${match.partnerName}.`,
      'success'
    );
  };

  const handleDeleteMatch = (matchId: string) => {
    updateState((prev) => ({
      ...prev,
      matches: prev.matches.filter((m) => m.id !== matchId),
    }));
    triggerDemoToast('Partido eliminado', 'Las estadísticas se han recalculado.', 'info');
    navigate({ kind: 'datos' }, true);
  };

  const handleDeleteTraining = (trainingId: string) => {
    updateState((prev) => ({
      ...prev,
      trainings: prev.trainings.filter((t) => t.id !== trainingId),
    }));
    triggerDemoToast('Sesión eliminada', 'Tu calendario se ha actualizado.', 'info');
    navigate({ kind: 'entrenamientos' }, true);
  };

  const handleCreateMatch = (draft: Omit<PlayerMatchItem, 'id'>) => {
    const created: PlayerMatchItem = { ...draft, id: `m-${Date.now()}` };
    updateState((prev) => ({ ...prev, matches: [created, ...prev.matches] }));
    triggerDemoToast('Partido guardado', 'Tus cifras y nivel se han actualizado.', 'success');
    navigate({ kind: 'match_detail', id: created.id, from: 'datos' }, true);
  };

  const handleCreateTraining = (draft: Omit<PlayerTrainingItem, 'id'>) => {
    const created: PlayerTrainingItem = { ...draft, id: `t-${Date.now()}` };
    updateState((prev) => ({ ...prev, trainings: [created, ...prev.trainings] }));
    triggerDemoToast('Entrenamiento programado', created.title, 'success');
    navigate({ kind: 'training_detail', id: created.id, from: 'entrenamientos' }, true);
  };

  const handleReserveSlot = (slot: PlayerAvailableSlot) => {
    const res = {
      id: `res-${Date.now()}`,
      clubName: slot.clubName,
      city: slot.city,
      courtLabel: slot.courtLabel,
      dateIso: slot.dateIso,
      timeHm: slot.timeHm,
      durationMinutes: slot.durationMinutes,
      priceTotal: slot.priceTotal,
      status: 'Confirmada' as const,
      accessPin: `${Math.floor(1000 + Math.random() * 9000)}#`,
    };
    updateState((prev) => ({ ...prev, reservations: [res, ...prev.reservations] }));
    triggerDemoToast(
      'Pista reservada',
      `${slot.clubName} · ${slot.timeHm} (PIN ${res.accessPin})`,
      'success'
    );
    navigate({ kind: 'mis_reservas' });
  };

  const handleCancelReservation = (resId: string) => {
    updateState((prev) => ({
      ...prev,
      reservations: prev.reservations.map((r) =>
        r.id === resId ? { ...r, status: 'Cancelada' } : r
      ),
    }));
    triggerDemoToast('Reserva cancelada', 'La plaza ha quedado liberada.', 'info');
  };

  const handleToggleTournamentEnroll = (torId: string) => {
    updateState((prev) => ({
      ...prev,
      tournaments: prev.tournaments.map((tor) =>
        tor.id !== torId
          ? tor
          : {
              ...tor,
              status: tor.status === 'Inscrito' ? 'Inscripción abierta' : 'Inscrito',
            }
      ),
    }));
    triggerDemoToast('Inscripción actualizada', 'Estado del torneo guardado.', 'success');
  };

  const handleAddPartner = (
    name: string,
    level: number,
    side: PlayerPartnerItem['preferredSide']
  ) => {
    const initials = name
      .split(' ')
      .filter(Boolean)
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
    const created: PlayerPartnerItem = {
      id: `p-${Date.now()}`,
      name,
      initials: initials || 'JP',
      preferredSide: side,
      level,
      city: state.profile.city,
      usualClub: 'Club Norte Indoor',
      status: 'Disponible',
      isFriend: true,
    };
    updateState((prev) => ({ ...prev, partners: [created, ...prev.partners] }));
    triggerDemoToast('Jugador añadido', `${name} está ahora en tu lista.`, 'success');
  };

  const handleShareText = (text: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    triggerDemoToast('Copiado', 'Resumen listo para compartir.', 'success');
  };

  const handleSaveProfile = (nextProfile: PlayerProfileData) => {
    updateState((prev) => ({ ...prev, profile: nextProfile }));
    triggerDemoToast('Ficha actualizada', 'Tus datos se han guardado correctamente.', 'success');
    navigate({ kind: 'datos' }, true);
  };

  const handleSavePrivacy = (
    nextPrivacy: PlayerPrivacyPreferences,
    nextWeeklyGoal: number
  ) => {
    updateState((prev) => ({
      ...prev,
      privacy: nextPrivacy,
      weeklyGoalSessions: nextWeeklyGoal,
    }));
    triggerDemoToast(
      'Preferencias guardadas',
      'Tu privacidad y preferencias se han actualizado.',
      'success'
    );
    navigate({ kind: 'datos' }, true);
  };

  const handleAddWalletFunds = useCallback(
    (amountEur: number) => {
      const created = {
        id: `wt-${Date.now()}`,
        dateIso: getTodayIso(),
        title: 'Recarga de saldo con tarjeta',
        category: 'recarga' as const,
        amount: Math.round(amountEur * 100) / 100,
      };
      updateState((prev) => ({
        ...prev,
        walletTransactions: [created, ...prev.walletTransactions],
      }));
      triggerDemoToast(
        'Saldo recargado',
        `Se han añadido ${formatEuroEs(created.amount)} a tu monedero.`,
        'success'
      );
    },
    [triggerDemoToast, updateState]
  );

  const handleUpdateAnalysisFilters = useCallback(
    (next: AnalysisFilterState) => {
      setAnalysisFilters(next);
      saveAnalysisFilters(next);
      if (typeof window !== 'undefined') {
        const clean = (window.location.pathname || '').replace(/\/+$/, '');
        if (clean === '/app/analisis') {
          const nextUrl = buildSetmioPlayerUrl({ kind: 'analisis', filters: next });
          if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
            window.history.replaceState({ setmioPlayer: true }, '', nextUrl);
          }
          setRoute({ kind: 'analisis', filters: next });
        }
      }
    },
    []
  );

  const sharedProps = {
    state,
    stats,
    titleRef,
    onNavigate: navigate,
    onToggleTrainingDone: handleToggleTrainingDone,
    onToggleTrainingAttendance: handleToggleTrainingAttendance,
    onDuplicateMatch: handleDuplicateMatch,
    analysisFilters,
    onUpdateAnalysisFilters: handleUpdateAnalysisFilters,
    onLogout: logoutOrExitDemo,
    isDark,
    onToggleTheme: toggleTheme,
    onNotify: triggerDemoToast,
  };

  const renderContent = () => {
    switch (route.kind) {
      case 'inicio':
        return <SetmioPlayerHomeView {...sharedProps} />;
      case 'datos':
        return <SetmioPlayerDataView {...sharedProps} />;
      case 'datos_edit':
        return (
          <>
            <SetmioPlayerDataView {...sharedProps} />
            <EditPlayerProfileFormPage
              profile={state.profile}
              onSave={handleSaveProfile}
              onCancel={() => navigate({ kind: 'datos' })}
            />
          </>
        );
      case 'datos_privacy_edit':
        return (
          <>
            <SetmioPlayerDataView {...sharedProps} />
            <EditPlayerPrivacyFormPage
              privacy={state.privacy}
              weeklyGoalSessions={state.weeklyGoalSessions}
              onSave={handleSavePrivacy}
              onCancel={() => navigate({ kind: 'datos' })}
            />
          </>
        );
      case 'datos_search':
        return (
          <DatosSearchFormPage state={state} titleRef={titleRef} onNavigate={navigate} />
        );
      case 'datos_new':
        return (
          <>
            <SetmioPlayerDataView {...sharedProps} />
            <NewMatchFormPage
              onSave={handleCreateMatch}
              onCancel={handleBack}
            />
          </>
        );
      case 'match_detail': {
        const match = state.matches.find((m) => m.id === route.id);
        if (!match) {
          return (
            <div className="py-12 text-center space-y-3">
              <h1 ref={titleRef} className="text-xl font-extrabold">
                Partido no encontrado
              </h1>
              <button
                type="button"
                onClick={() => navigate({ kind: 'datos' })}
                className="text-sm font-bold text-[#7C3AED] dark:text-[#B7F229] cursor-pointer"
              >
                Volver a Datos
              </button>
            </div>
          );
        }
        return (
          <MatchDetailView
            match={match}
            titleRef={titleRef}
            onBack={handleBack}
            onDuplicate={handleDuplicateMatch}
            onDelete={handleDeleteMatch}
            onShare={handleShareText}
          />
        );
      }
      case 'entrenamientos':
        return <SetmioPlayerTrainingsView {...sharedProps} />;
      case 'entrenamientos_search':
        return (
          <TrainingsSearchFormPage state={state} titleRef={titleRef} onNavigate={navigate} />
        );
      case 'entrenamientos_new':
        return (
          <>
            <SetmioPlayerTrainingsView {...sharedProps} />
            <NewTrainingFormPage
              onSave={handleCreateTraining}
              onCancel={handleBack}
            />
          </>
        );
      case 'training_detail': {
        const training = state.trainings.find((t) => t.id === route.id);
        if (!training) {
          return (
            <div className="py-12 text-center space-y-3">
              <h1 ref={titleRef} className="text-xl font-extrabold">
                Entrenamiento no encontrado
              </h1>
              <button
                type="button"
                onClick={() => navigate({ kind: 'entrenamientos' })}
                className="text-sm font-bold text-[#7C3AED] dark:text-[#B7F229] cursor-pointer"
              >
                Volver a Entrenamientos
              </button>
            </div>
          );
        }
        return (
          <TrainingDetailView
            training={training}
            titleRef={titleRef}
            onToggleAttendance={handleToggleTrainingAttendance}
            onSetStatus={handleSetTrainingStatus}
            onToggleDrill={handleToggleDrill}
            onDelete={handleDeleteTraining}
            onShare={handleShareText}
          />
        );
      }
      case 'analisis':
        return <SetmioPlayerAnalysisView {...sharedProps} />;
      case 'analisis_filters':
        return (
          <>
            <SetmioPlayerAnalysisView {...sharedProps} />
            <AnalysisFiltersFormPage
              state={state}
              filters={analysisFilters}
              onApply={(next) => {
                handleUpdateAnalysisFilters(next);
                triggerDemoToast(
                  'Filtros aplicados',
                  'Métricas, gráfico y partidos actualizados.',
                  'success'
                );
                navigate({ kind: 'analisis', filters: next }, true);
              }}
              onCancel={() => navigate({ kind: 'analisis' })}
            />
          </>
        );
      case 'analisis_search':
        return (
          <AnalysisSearchFormPage state={state} titleRef={titleRef} onNavigate={navigate} />
        );
      case 'insight_detail': {
        const insight = state.insights.find((i) => i.id === route.id);
        if (!insight) {
          return (
            <div className="py-12 text-center space-y-3">
              <h1 ref={titleRef} className="text-xl font-extrabold">
                Análisis no encontrado
              </h1>
              <button
                type="button"
                onClick={() => navigate({ kind: 'analisis' })}
                className="text-sm font-bold text-[#7C3AED] dark:text-[#B7F229] cursor-pointer"
              >
                Volver a Análisis
              </button>
            </div>
          );
        }
        return (
          <InsightDetailView
            insight={insight}
            titleRef={titleRef}
            onOpenTraining={(id) =>
              navigate({ kind: 'training_detail', id, from: 'entrenamientos' })
            }
            onShare={handleShareText}
          />
        );
      }
      case 'partner_detail': {
        const partner = state.partners.find((p) => p.id === route.id);
        if (!partner) {
          return (
            <div className="py-12 text-center space-y-3">
              <h1 ref={titleRef} className="text-xl font-extrabold">
                Jugador no encontrado
              </h1>
              <button
                type="button"
                onClick={() => navigate({ kind: route.from === 'datos' ? 'datos' : 'analisis' })}
                className="text-sm font-bold text-[#7C3AED] dark:text-[#B7F229] cursor-pointer"
              >
                {route.from === 'datos' ? 'Volver a Datos' : 'Volver a Análisis'}
              </button>
            </div>
          );
        }
        const together = state.matches.filter((m) => m.partnerName === partner.name);
        return (
          <PartnerDetailView
            partner={partner}
            matchesTogether={together}
            titleRef={titleRef}
            onInvite={() =>
              triggerDemoToast(
                'Invitación enviada',
                `Has propuesto partido a ${partner.name}.`,
                'success'
              )
            }
            onOpenMatch={(id) =>
              navigate({
                kind: 'match_detail',
                id,
                from: route.from === 'datos' ? 'datos' : 'analisis',
              })
            }
          />
        );
      }
      case 'mas':
        return <SetmioPlayerMoreView {...sharedProps} />;
      case 'reservar':
        return (
          <ReserveCourtSecondaryPage
            titleRef={titleRef}
            onReserve={handleReserveSlot}
            onBack={() => navigate({ kind: 'mas' })}
          />
        );
      case 'mis_reservas':
        return (
          <MyReservationsPage
            state={state}
            titleRef={titleRef}
            onCancelReservation={handleCancelReservation}
            onGoReserve={() => navigate({ kind: 'reservar' })}
          />
        );
      case 'monedero':
        return (
          <WalletPage
            state={state}
            titleRef={titleRef}
            onAddFunds={handleAddWalletFunds}
            onBack={() => navigate({ kind: 'mas' })}
          />
        );
      case 'ayuda':
        return (
          <HelpPage
            titleRef={titleRef}
            onBack={() => navigate({ kind: 'mas' })}
            onNotify={triggerDemoToast}
          />
        );
      case 'amigos':
        return (
          <FriendsPage
            state={state}
            titleRef={titleRef}
            onNavigate={navigate}
            onAddPartner={handleAddPartner}
            onInvite={(name) =>
              triggerDemoToast('Invitación enviada', `Propuesta enviada a ${name}.`, 'success')
            }
          />
        );
      case 'torneos':
        return (
          <TournamentsPage state={state} titleRef={titleRef} onNavigate={navigate} />
        );
      case 'torneo_detail': {
        const tor = state.tournaments.find((t) => t.id === route.id);
        if (!tor) {
          return (
            <div className="py-12 text-center space-y-3">
              <h1 ref={titleRef} className="text-xl font-extrabold">
                Torneo no encontrado
              </h1>
              <button
                type="button"
                onClick={() => navigate({ kind: 'torneos' })}
                className="text-sm font-bold text-[#7C3AED] dark:text-[#B7F229] cursor-pointer"
              >
                Volver a Torneos
              </button>
            </div>
          );
        }
        return (
          <TournamentDetailView
            tournament={tor}
            titleRef={titleRef}
            onToggleEnroll={handleToggleTournamentEnroll}
          />
        );
      }
      case 'perfil':
        return (
          <PlayerProfilePage
            profile={state.profile}
            stats={stats}
            titleRef={titleRef}
            onEdit={() => navigate({ kind: 'datos_edit' })}
          />
        );
      case 'notificaciones':
        return (
          <div className="space-y-4 pb-10">
            <h1
              ref={titleRef}
              className="text-[24px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white"
            >
              Notificaciones
            </h1>
            <PlayerNotificationPreferences onBack={handleBack} />
          </div>
        );
      case 'ajustes':
        return (
          <PlayerSettingsPage
            state={state}
            titleRef={titleRef}
            isDark={isDark}
            onToggleTheme={toggleTheme}
            onChangeWeeklyGoal={(n) => {
              updateState((prev) => ({ ...prev, weeklyGoalSessions: n }));
              triggerDemoToast('Objetivo actualizado', `${n} sesiones por semana.`, 'success');
            }}
            onToggleNotifications={() => {
              updateState((prev) => ({
                ...prev,
                notificationsEnabled: !prev.notificationsEnabled,
              }));
            }}
            onResetDemo={() => {
              const reset = resetSetmioPlayerState();
              setState(reset);
              setAnalysisFilters(DEFAULT_ANALYSIS_FILTERS);
              saveAnalysisFilters(DEFAULT_ANALYSIS_FILTERS);
              triggerDemoToast('Datos restablecidos', 'Valores iniciales restaurados.', 'info');
            }}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F5F7F8] dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white">
      {/* DESKTOP SIDEBAR (matches AdminLayout structure) */}
      <aside
        className={`hidden md:flex flex-col shrink-0 sticky top-0 h-screen bg-white dark:bg-[#0E2239] border-r border-[#E5E7EB] dark:border-[#1A314D] transition-[width] duration-200 ${
          isSidebarCollapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <div
          className={`h-14 px-4 flex items-center border-b border-[#E5E7EB] dark:border-[#1A314D] shrink-0 ${
            isSidebarCollapsed ? 'justify-center' : 'justify-between gap-2'
          }`}
        >
          {!isSidebarCollapsed && (
            <button
              type="button"
              onClick={() => navigate({ kind: 'inicio' })}
              className="inline-flex items-center min-w-0 cursor-pointer"
              aria-label="Setmio Player · Inicio"
            >
              <SetmioLogo variant="horizontal" size="sm" />
            </button>
          )}
          <button
            type="button"
            onClick={toggleSidebar}
            className="w-9 h-9 rounded-full hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] flex items-center justify-center text-[#64748B] dark:text-slate-300 cursor-pointer transition shrink-0"
            aria-label={isSidebarCollapsed ? 'Expandir menú' : 'Contraer menú'}
          >
            {isSidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {DOCK_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePrimaryTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.route)}
                title={isSidebarCollapsed ? item.label : undefined}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full transition cursor-pointer ${
                  isSidebarCollapsed
                    ? `h-11 flex items-center justify-center rounded-full ${
                        isActive
                          ? 'bg-[#0B1A2D] text-[#B7F229] dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                          : 'text-[#64748B] dark:text-slate-300 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]'
                      }`
                    : `px-3.5 py-2.5 rounded-full flex items-center gap-3 text-sm font-semibold ${
                        isActive
                          ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] font-bold'
                          : 'text-[#64748B] dark:text-slate-300 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] hover:text-[#0B1A2D] dark:hover:text-white'
                      }`
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#B7F229] dark:text-[#0B1A2D]' : ''
                  }`}
                  strokeWidth={isActive ? 2.3 : 1.9}
                />
                {!isSidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div
          className={`border-t border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] p-3 flex items-center shrink-0 ${
            isSidebarCollapsed ? 'justify-center' : 'justify-between gap-2'
          }`}
        >
          <button
            type="button"
            onClick={() => navigate({ kind: 'perfil' })}
            className={`flex items-center gap-2.5 min-w-0 cursor-pointer text-left ${
              isSidebarCollapsed ? 'justify-center' : 'flex-1'
            }`}
            aria-label={`Cuenta · ${state.profile.name}`}
          >
            <PlayerAvatar
              name={state.profile.name}
              initials={
                state.profile.name
                  .split(/\s+/)
                  .filter(Boolean)
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase() || SETMIO_PLAYER_PERSONA.initials
              }
              avatarUrl={SETMIO_PLAYER_PERSONA.avatarUrl}
              sizeClass="w-8 h-8"
            />
            {!isSidebarCollapsed && (
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#0B1A2D] dark:text-white truncate">
                  {state.profile.name}
                </div>
                <div className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 truncate">
                  {SETMIO_PLAYER_PERSONA.roleLabel}
                </div>
              </div>
            )}
          </button>
          {!isSidebarCollapsed && (
            <button
              type="button"
              onClick={logoutOrExitDemo}
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#64748B] dark:text-slate-400 hover:bg-white dark:hover:bg-[#0E2239] hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer transition shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>

      {/* MAIN COLUMN */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* UNIFIED TOP BAR (matches AdminHeader: Logo -> collapsed title on scroll, Notifications, Avatar) */}
        <header
          ref={headerRef}
          className="sticky top-0 z-40 h-14 min-h-14 px-3.5 sm:px-6 flex items-center justify-between gap-2.5 bg-[#F5F7F8]/92 dark:bg-[#0B1A2D]/92 backdrop-blur-md border-b border-[#E5E7EB]/85 dark:border-[#1A314D] shrink-0"
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            {showPlayerBars ? (
              !isTitleCollapsed ? (
                <button
                  type="button"
                  onClick={() => navigate({ kind: 'inicio' })}
                  className="inline-flex items-center min-w-0 max-w-[148px] sm:max-w-[170px] cursor-pointer"
                  aria-label="Setmio Player · Inicio"
                >
                  <SetmioLogo variant="horizontal" size="md" className="max-w-full" />
                </button>
              ) : (
                <span className="text-[15.5px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white truncate">
                  {stickyTitle}
                </span>
              )
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleBack}
                  aria-label={
                    route.kind === 'match_detail' && route.from === 'analisis'
                      ? 'Volver a Análisis'
                      : route.kind === 'training_detail' && route.from !== 'inicio'
                      ? 'Volver a Entrenamientos'
                      : 'Volver'
                  }
                  className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] flex items-center justify-center transition active:scale-95 cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-4 h-4 stroke-[2.2]" />
                </button>
                {isTitleCollapsed && (
                  <span className="text-[15px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white truncate">
                    {stickyTitle}
                  </span>
                )}
              </>
            )}
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {showPlayerBars && <NotificationsPopover variant="player" />}
            <UserProfileDropdown
              variant="player"
              onOpenProfileModal={() => navigate({ kind: 'perfil' })}
              onOpenMyBookings={() => navigate({ kind: 'mis_reservas' })}
            />
          </div>
        </header>

        {/* CONTENT */}
        <main
          className={`flex-1 min-w-0 w-full max-w-5xl mx-auto px-4 py-5 sm:px-7 sm:py-7 animate-demo-content-enter motion-reduce:animate-none ${
            showPlayerBars ? 'pb-28 md:pb-12' : 'pb-12'
          }`}
        >
          {renderContent()}
        </main>
      </div>

      {/* FLOATING MOBILE PILL DOCK (exact match to PrivateMobileNav geometry) */}
      {showPlayerBars && (
        <nav
          aria-label="Navegación Setmio Player"
          className="fixed bottom-[max(0.625rem,env(safe-area-inset-bottom))] inset-x-3 z-40 mx-auto max-w-md md:hidden pointer-events-none"
        >
          <div className="pointer-events-auto relative rounded-full bg-[#0B1A2D]/95 dark:bg-[color-mix(in_srgb,#FFFFFF_8%,#0B1A2D)]/95 backdrop-blur-md border border-white/[0.18] p-1 shadow-[0_12px_30px_rgba(11,26,45,0.42)] dark:shadow-[0_14px_34px_rgba(3,9,20,0.68)]">
            <div
              aria-hidden="true"
              className="absolute inset-1 pointer-events-none grid grid-cols-5"
            >
              <div
                style={{
                  transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  transform: `translateX(${Math.max(0, activeDockIndex) * 100}%)`,
                }}
                className="h-full w-full rounded-full bg-[#B7F229] shadow-[0_4px_12px_rgba(183,242,41,0.22)] transition-[transform,opacity] duration-[240ms] motion-reduce:transition-none"
              />
            </div>

            <div className="relative z-10 grid grid-cols-5 items-center">
              {DOCK_ITEMS.map((item, idx) => {
                const Icon = item.icon;
                const isActive = activeDockIndex === idx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.route)}
                    aria-label={item.label}
                    aria-current={isActive ? 'page' : undefined}
                    className={`min-h-[46px] px-1 py-1.5 rounded-full flex flex-col items-center justify-center gap-0.5 text-[11px] leading-none tracking-[-0.01em] transition-colors duration-[220ms] cursor-pointer min-w-0 ${
                      isActive
                        ? 'text-[#0B1A2D] font-bold'
                        : 'text-white/80 hover:text-white font-medium'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-transform duration-[240ms] ${
                        isActive ? 'scale-105' : 'scale-100'
                      }`}
                      strokeWidth={isActive ? 2.25 : 1.85}
                    />
                    <span className="whitespace-nowrap truncate max-w-full">
                      {item.dockLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>
      )}
    </div>
  );
};

export default SetmioPlayerApp;
