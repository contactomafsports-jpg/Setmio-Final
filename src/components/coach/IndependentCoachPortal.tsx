import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  ChevronRight,
  Clock,
  ExternalLink,
  Globe,
  Home,
  LogOut,
  MapPin,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Ticket,
  User,
  Users,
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
  INDEPENDENT_ROUTE_TITLES,
  buildIndependentCoachPath,
  classModeLabel,
  classSortValue,
  classStatusLabel,
  computeDerivedMetrics,
  computePassSummary,
  courtStatusLabel,
  createInitialIndependentCoachState,
  formatCoachDateShort,
  formatLevelEs,
  formatMoneyEs,
  formatScheduleSummary,
  getActiveNavTab,
  getInitialsFromName,
  getStudentNamesLabel,
  getVenueById,
  isCoachClassCompleted,
  isCoachClassUpcoming,
  loadIndependentCoachState,
  paymentMethodLabel,
  pluralEs,
  resolveClassCourtStatus,
  resolveCoachClassStatus,
  resolveIndependentCoachBasePath,
  resolveIndependentCoachRoute,
  saveIndependentCoachState,
  type CoachClassStatus,
  type CoachCourtStatus,
  type CoachPaymentMethod,
  type IndependentCoachClass,
  type IndependentCoachNavTab,
  type IndependentCoachPass,
  type IndependentCoachProfile,
  type IndependentCoachRoute,
  type IndependentCoachSettings,
  type IndependentCoachState,
  type IndependentCoachStudent,
  type IndependentCoachVenue,
  type IndependentCoachWebConfig,
} from './independentCoachData';
import {
  IndepClassDetailView,
  IndepClassFormPage,
  IndepNotFoundCard,
  IndepPassDetailView,
  IndepPassFormPage,
  IndepProfilePage,
  IndepSchedulePage,
  IndepSettingsPage,
  IndepStudentDetailView,
  IndepStudentFormPage,
  IndepVenueDetailView,
  IndepVenueFormPage,
  IndepVenuesListPage,
  IndepWhiteLabelWebPage,
  StudentInitialsBadge,
  type IndepClassFormValues,
  type IndepPassFormValues,
  type IndepStudentFormValues,
  type IndepVenueFormValues,
  type IndependentHeaderSyncPayload,
} from './IndependentCoachDetails';

function defaultParentFor(route: IndependentCoachRoute): IndependentCoachRoute {
  switch (route.view) {
    case 'class_detail':
    case 'new_class':
      return { view: 'classes' };
    case 'edit_class':
      return { view: 'class_detail', id: route.id };
    case 'student_detail':
    case 'new_student':
      return { view: 'students' };
    case 'edit_student':
      return { view: 'student_detail', id: route.id };
    case 'pass_detail':
    case 'new_pass':
      return { view: 'passes' };
    case 'profile':
    case 'venues':
    case 'schedule':
    case 'web':
    case 'settings':
      return { view: 'more' };
    case 'new_venue':
    case 'venue_detail':
      return { view: 'venues' };
    case 'edit_venue':
      return { view: 'venue_detail', id: route.id };
    default:
      return { view: 'home' };
  }
}

export const IndependentCoachPortal: React.FC = () => {
  const {
    currentTenant,
    tenants,
    language,
    logoutOrExitDemo,
    navigateToEntityWeb,
    triggerDemoToast,
  } = useApp();

  const isRtl = language === 'ar';
  const coachBasePath = useMemo(() => {
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
    return resolveIndependentCoachBasePath(pathname, currentTenant.slug || 'varelacoach');
  }, [currentTenant.slug]);

  const [route, setRoute] = useState<IndependentCoachRoute>(() =>
    typeof window !== 'undefined'
      ? resolveIndependentCoachRoute(window.location.pathname)
      : { view: 'home' }
  );

  const [coachState, setCoachState] = useState<IndependentCoachState>(() =>
    loadIndependentCoachState()
  );

  // Preset student when creating class/pass from a student detail page
  const [presetStudentId, setPresetStudentId] = useState<string | undefined>(undefined);
  const originStackRef = useRef<IndependentCoachRoute[]>([]);

  // Local list filters
  const [classFilter, setClassFilter] = useState<'all' | 'upcoming' | 'group' | 'completed'>('all');
  const [classQuery, setClassQuery] = useState('');
  const [studentFilter, setStudentFilter] = useState<'all' | 'with_pass' | 'active'>('all');
  const [studentQuery, setStudentQuery] = useState('');
  const [bonosSegment, setBonosSegment] = useState<'passes' | 'payments'>('passes');

  // Persist to localStorage
  useEffect(() => {
    saveIndependentCoachState(coachState);
  }, [coachState]);

  // Sticky header state
  const [headerState, setHeaderState] = useState<IndependentHeaderSyncPayload>({
    stickyTitle: INDEPENDENT_ROUTE_TITLES[route.view],
    stickyAvatarInitials: null,
    isTitleCollapsed: false,
  });
  const titleSentinelRef = useRef<HTMLDivElement>(null);

  const isFormView =
    route.view === 'new_class' ||
    route.view === 'edit_class' ||
    route.view === 'new_student' ||
    route.view === 'edit_student' ||
    route.view === 'new_pass' ||
    route.view === 'new_venue' ||
    route.view === 'edit_venue';

  const isSubPageWithBack =
    isFormView ||
    route.view === 'class_detail' ||
    route.view === 'student_detail' ||
    route.view === 'pass_detail' ||
    route.view === 'profile' ||
    route.view === 'venues' ||
    route.view === 'venue_detail' ||
    route.view === 'schedule' ||
    route.view === 'web' ||
    route.view === 'settings';

  const isPrimaryPage = !isSubPageWithBack;

  // Sync URL -> React route on popstate
  useEffect(() => {
    const onPopState = () => {
      const next = resolveIndependentCoachRoute(window.location.pathname);
      setRoute(next);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateRoute = useCallback(
    (next: IndependentCoachRoute, options?: { replace?: boolean; pushOrigin?: boolean }) => {
      if (options?.pushOrigin) {
        originStackRef.current.push(route);
      } else if (
        next.view === 'home' ||
        next.view === 'classes' ||
        next.view === 'students' ||
        next.view === 'passes' ||
        next.view === 'more'
      ) {
        originStackRef.current = [];
        setPresetStudentId(undefined);
      }

      const targetPath = buildIndependentCoachPath(coachBasePath, next);
      if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
        if (options?.replace) {
          window.history.replaceState({}, '', targetPath);
        } else {
          window.history.pushState({}, '', targetPath);
        }
      }
      setRoute(next);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      }
    },
    [coachBasePath, route]
  );

  const navigateTab = useCallback(
    (tab: IndependentCoachNavTab) => {
      navigateRoute({ view: tab });
    },
    [navigateRoute]
  );

  const openDetail = useCallback(
    (next: IndependentCoachRoute) => {
      navigateRoute(next, { pushOrigin: true });
    },
    [navigateRoute]
  );

  const handleBack = useCallback(() => {
    const popped = originStackRef.current.pop();
    if (popped) {
      const targetPath = buildIndependentCoachPath(coachBasePath, popped);
      if (typeof window !== 'undefined') {
        window.history.pushState({}, '', targetPath);
      }
      setRoute(popped);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      }
      return;
    }
    navigateRoute(defaultParentFor(route));
  }, [coachBasePath, navigateRoute, route]);

  const handleSyncHeader = useCallback((next: IndependentHeaderSyncPayload) => {
    setHeaderState((prev) => {
      if (
        prev.stickyTitle === next.stickyTitle &&
        prev.stickyAvatarInitials === next.stickyAvatarInitials &&
        prev.isTitleCollapsed === next.isTitleCollapsed
      ) {
        return prev;
      }
      return next;
    });
  }, []);

  // Track collapse of primary page headings
  useLayoutEffect(() => {
    if (!isPrimaryPage) return;
    const title = INDEPENDENT_ROUTE_TITLES[route.view];
    const evaluate = () => {
      const el = titleSentinelRef.current;
      const collapsed = el ? el.getBoundingClientRect().bottom <= 56 : false;
      handleSyncHeader({
        stickyTitle: title,
        stickyAvatarInitials: null,
        isTitleCollapsed: collapsed,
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

  // Derived data (100% computed from visible lists)
  const metrics = useMemo(
    () => computeDerivedMetrics(coachState.classes, coachState.students, coachState.passes),
    [coachState.classes, coachState.students, coachState.passes]
  );

  const scheduleSummary = useMemo(
    () => formatScheduleSummary(coachState.schedule),
    [coachState.schedule]
  );

  const todayClassesSorted = useMemo(
    () => [...metrics.todayClasses].sort((a, b) => a.time.localeCompare(b.time)),
    [metrics.todayClasses]
  );

  const pendingPayments = useMemo(
    () => metrics.ledger.filter((row) => row.status === 'pending'),
    [metrics.ledger]
  );

  const filteredClasses = useMemo(() => {
    const nowMs = Date.now();
    const q = classQuery.trim().toLowerCase();
    return coachState.classes
      .filter((c) => {
        if (classFilter === 'upcoming') return isCoachClassUpcoming(c, nowMs);
        if (classFilter === 'group') return c.mode === 'group' || c.mode === 'pair';
        if (classFilter === 'completed') return isCoachClassCompleted(c, nowMs);
        return true;
      })
      .filter((c) => {
        if (!q) return true;
        const names = getStudentNamesLabel(c.studentIds, coachState.students).toLowerCase();
        const venueName = (getVenueById(c.venueId, coachState.venues)?.name || '').toLowerCase();
        return (
          c.title.toLowerCase().includes(q) ||
          c.location.toLowerCase().includes(q) ||
          c.courtName.toLowerCase().includes(q) ||
          venueName.includes(q) ||
          names.includes(q)
        );
      })
      .sort((a, b) =>
        classFilter === 'upcoming'
          ? classSortValue(a).localeCompare(classSortValue(b))
          : classSortValue(b).localeCompare(classSortValue(a))
      );
  }, [coachState.classes, coachState.students, coachState.venues, classFilter, classQuery]);

  const filteredStudents = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    return coachState.students
      .filter((st) => {
        if (studentFilter === 'active') return st.status === 'active';
        if (studentFilter === 'with_pass') {
          return coachState.passes.some((p) => {
            if (p.studentId !== st.id) return false;
            const summary = metrics.passSummaries.get(p.id);
            return Boolean(summary && !summary.isExhausted);
          });
        }
        return true;
      })
      .filter((st) => {
        if (!q) return true;
        return (
          st.name.toLowerCase().includes(q) ||
          st.email.toLowerCase().includes(q) ||
          st.phone.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.name.localeCompare(b.name, 'es'));
  }, [coachState.students, coachState.passes, metrics.passSummaries, studentFilter, studentQuery]);

  // Actions
  const handleCreateClass = (values: IndepClassFormValues) => {
    const id = `cls-${Date.now()}`;
    const newClass: IndependentCoachClass = {
      id,
      ...values,
    };

    setCoachState((prev) => ({
      ...prev,
      classes: [newClass, ...prev.classes],
    }));

    setPresetStudentId(undefined);
    triggerDemoToast('Clase creada', `${values.title} · ${values.date} a las ${values.time}.`, 'success');
    navigateRoute({ view: 'class_detail', id }, { replace: true });
  };

  const handleUpdateClass = (id: string, values: IndepClassFormValues) => {
    setCoachState((prev) => ({
      ...prev,
      classes: prev.classes.map((c) => (c.id === id ? { ...c, ...values } : c)),
    }));
    triggerDemoToast('Clase actualizada', 'Los cambios ya están guardados.', 'success');
    navigateRoute({ view: 'class_detail', id }, { replace: true });
  };

  const handleToggleClassStatus = (id: string, nextStatus: CoachClassStatus) => {
    setCoachState((prev) => ({
      ...prev,
      classes: prev.classes.map((c) => (c.id === id ? { ...c, status: nextStatus } : c)),
    }));
    triggerDemoToast('Estado actualizado', `Clase marcada como ${classStatusLabel(nextStatus).toLowerCase()}.`, 'info');
  };

  const handleToggleClassCourtStatus = (id: string, nextCourtStatus: CoachCourtStatus) => {
    setCoachState((prev) => ({
      ...prev,
      classes: prev.classes.map((c) =>
        c.id === id ? { ...c, courtStatus: nextCourtStatus } : c
      ),
    }));
    triggerDemoToast(
      'Estado de pista actualizado',
      `Marcada como ${courtStatusLabel(nextCourtStatus).toLowerCase()}.`,
      nextCourtStatus === 'confirmed' ? 'success' : 'info'
    );
  };

  const handleMarkClassPaid = (id: string, method: CoachPaymentMethod) => {
    setCoachState((prev) => ({
      ...prev,
      classes: prev.classes.map((c) =>
        c.id === id ? { ...c, paymentStatus: 'paid', paymentMethod: method } : c
      ),
    }));
    triggerDemoToast('Cobro registrado', `Pagado por ${paymentMethodLabel(method)}.`, 'success');
  };

  const handleMarkClassPending = (id: string) => {
    setCoachState((prev) => ({
      ...prev,
      classes: prev.classes.map((c) =>
        c.id === id ? { ...c, paymentStatus: 'pending', paymentMethod: undefined } : c
      ),
    }));
    triggerDemoToast('Pago pendiente', 'El cobro vuelve a figurar como pendiente.', 'info');
  };

  const handleDeleteClass = (id: string) => {
    setCoachState((prev) => ({
      ...prev,
      classes: prev.classes.filter((c) => c.id !== id),
    }));
    triggerDemoToast('Clase eliminada', 'La sesión se ha retirado de tu agenda.', 'info');
    navigateRoute({ view: 'classes' }, { replace: true });
  };

  const handleCreateStudent = (values: IndepStudentFormValues) => {
    const id = `st-${Date.now()}`;
    const newStudent: IndependentCoachStudent = {
      id,
      ...values,
      joinedAt: getTodayIso(),
    };
    setCoachState((prev) => ({
      ...prev,
      students: [...prev.students, newStudent],
    }));
    triggerDemoToast('Alumno añadido', `${values.name} ya forma parte de tus alumnos.`, 'success');
    navigateRoute({ view: 'student_detail', id }, { replace: true });
  };

  const handleUpdateStudent = (id: string, values: IndepStudentFormValues) => {
    setCoachState((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === id ? { ...s, ...values } : s)),
    }));
    triggerDemoToast('Ficha actualizada', 'Datos del alumno guardados.', 'success');
    navigateRoute({ view: 'student_detail', id }, { replace: true });
  };

  const handleSaveStudentNotes = (studentId: string, notes: string) => {
    setCoachState((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === studentId ? { ...s, notes } : s)),
    }));
  };

  const handleCreatePass = (values: IndepPassFormValues) => {
    const id = `bon-${Date.now()}`;
    const newPass: IndependentCoachPass = {
      id,
      ...values,
      priorUsedSessions: 0,
      usedSessions: 0,
      purchasedAt: getTodayIso(),
    };
    setCoachState((prev) => ({
      ...prev,
      passes: [newPass, ...prev.passes],
    }));
    setPresetStudentId(undefined);
    triggerDemoToast('Bono creado', `${values.name} registrado correctamente.`, 'success');
    navigateRoute({ view: 'pass_detail', id }, { replace: true });
  };

  const handleConsumePassSession = (passId: string) => {
    setCoachState((prev) => ({
      ...prev,
      passes: prev.passes.map((p) => {
        if (p.id !== passId) return p;
        const summary = computePassSummary(p, prev.classes);
        if (summary.isExhausted) return p;
        const nextPrior = summary.priorUsedSessions + 1;
        return {
          ...p,
          priorUsedSessions: nextPrior,
          usedSessions: Math.min(p.totalSessions, nextPrior + summary.completedLinkedCount),
        };
      }),
    }));
  };

  const handleRefundPassSession = (passId: string) => {
    setCoachState((prev) => ({
      ...prev,
      passes: prev.passes.map((p) => {
        if (p.id !== passId) return p;
        const summary = computePassSummary(p, prev.classes);
        if (summary.priorUsedSessions <= 0) return p;
        const nextPrior = Math.max(0, summary.priorUsedSessions - 1);
        return {
          ...p,
          priorUsedSessions: nextPrior,
          usedSessions: Math.min(p.totalSessions, nextPrior + summary.completedLinkedCount),
        };
      }),
    }));
  };

  const handleTogglePassPaid = (passId: string) => {
    setCoachState((prev) => ({
      ...prev,
      passes: prev.passes.map((p) =>
        p.id === passId
          ? { ...p, paymentStatus: p.paymentStatus === 'paid' ? 'pending' : 'paid' }
          : p
      ),
    }));
  };

  const handleSaveProfile = (profile: IndependentCoachProfile) => {
    setCoachState((prev) => ({ ...prev, profile }));
    triggerDemoToast('Perfil guardado', 'Tus datos profesionales se han actualizado.', 'success');
  };

  const handleSaveSchedule = (schedule: IndependentCoachState['schedule']) => {
    setCoachState((prev) => ({ ...prev, schedule }));
    triggerDemoToast('Horarios guardados', 'Tu disponibilidad semanal se ha actualizado.', 'success');
  };

  const handleSaveWebConfig = (webConfig: IndependentCoachWebConfig) => {
    setCoachState((prev) => ({ ...prev, webConfig }));
    triggerDemoToast('Web actualizada', 'Los cambios de tu página pública están listos.', 'success');
  };

  const handleSaveSettings = (settings: IndependentCoachSettings) => {
    setCoachState((prev) => ({ ...prev, settings }));
    triggerDemoToast('Ajustes guardados', 'Tarifas y preferencias actualizadas.', 'success');
  };

  const handleCreateVenue = (values: IndepVenueFormValues) => {
    const id = `ven-${Date.now()}`;
    const newVenue: IndependentCoachVenue = { id, ...values };
    setCoachState((prev) => ({
      ...prev,
      venues: [...prev.venues, newVenue],
    }));
    triggerDemoToast('Sede añadida', `${values.name} ya está disponible en horarios y clases.`, 'success');
    navigateRoute({ view: 'venue_detail', id }, { replace: true });
  };

  const handleUpdateVenue = (id: string, values: IndepVenueFormValues) => {
    setCoachState((prev) => ({
      ...prev,
      venues: prev.venues.map((v) => (v.id === id ? { ...v, ...values } : v)),
      classes: prev.classes.map((c) => {
        if (c.venueId !== id) return c;
        const nextCourtName = values.courts.includes(c.courtName)
          ? c.courtName
          : values.courts[0] || c.courtName;
        const nextCourtStatus: CoachCourtStatus =
          values.type === 'setmio_club' || values.type === 'own_court'
            ? 'confirmed'
            : c.courtStatus || 'pending_court';
        return {
          ...c,
          location: `${values.name} · ${nextCourtName}`,
          courtName: nextCourtName,
          courtStatus: nextCourtStatus,
        };
      }),
    }));
    triggerDemoToast('Sede actualizada', 'Los cambios ya están guardados.', 'success');
    navigateRoute({ view: 'venue_detail', id }, { replace: true });
  };

  const handleDeleteVenue = (id: string) => {
    const hasLinkedClasses = coachState.classes.some((c) => c.venueId === id);
    if (hasLinkedClasses) {
      triggerDemoToast(
        'No se puede eliminar',
        'Reasigna las clases vinculadas a esta sede antes de borrarla.',
        'info'
      );
      return;
    }
    setCoachState((prev) => ({
      ...prev,
      venues: prev.venues.filter((v) => v.id !== id),
      schedule: prev.schedule.map((d) => ({
        ...d,
        slots: d.slots.filter((s) => s.venueId !== id),
      })),
    }));
    triggerDemoToast('Sede eliminada', 'Se retiró la sede y sus franjas asociadas.', 'info');
    navigateRoute({ view: 'venues' }, { replace: true });
  };

  const handleResetDemo = () => {
    const fresh = createInitialIndependentCoachState();
    setCoachState(fresh);
    triggerDemoToast('Demo restablecida', 'Se han restaurado los datos de ejemplo iniciales.', 'info');
  };

  const handleOpenPublicWeb = () => {
    const coachTenant =
      tenants.find((t) => t.id === currentTenant.id) ||
      tenants.find((t) => t.type === 'COACH');
    if (coachTenant) {
      navigateToEntityWeb(coachTenant.slug);
    }
  };

  const navItems: Array<{
    id: IndependentCoachNavTab;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }> = useMemo(
    () => [
      { id: 'home', label: 'Inicio', icon: Home },
      { id: 'classes', label: 'Clases', icon: Calendar },
      { id: 'students', label: 'Alumnos', icon: Users },
      { id: 'passes', label: 'Bonos', icon: Ticket },
      { id: 'more', label: 'Más', icon: MoreHorizontal },
    ],
    []
  );

  const activeNavTab = getActiveNavTab(route);
  const matchedDockIndex = navItems.findIndex((i) => i.id === activeNavTab);
  const hasActiveDockItem = matchedDockIndex >= 0;

  const selectedClass =
    route.view === 'class_detail' || route.view === 'edit_class'
      ? coachState.classes.find((c) => c.id === route.id)
      : undefined;
  const selectedStudent =
    route.view === 'student_detail' || route.view === 'edit_student'
      ? coachState.students.find((s) => s.id === route.id)
      : undefined;
  const selectedPass =
    route.view === 'pass_detail'
      ? coachState.passes.find((p) => p.id === route.id)
      : undefined;
  const selectedVenue =
    route.view === 'venue_detail' || route.view === 'edit_venue'
      ? coachState.venues.find((v) => v.id === route.id)
      : undefined;

  const showCollapsedTitle = headerState.isTitleCollapsed;
  const hideHeaderBottomBorder = !showCollapsedTitle;
  const coachFirstName = coachState.profile.name.split(/\s+/)[0] || 'Carlos';

  return (
    <div
      className={`min-h-screen overflow-x-clip bg-[#F5F7F8] dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-slate-100 font-sans antialiased ${
        isFormView ? 'pb-12' : 'pb-[calc(6.75rem+env(safe-area-inset-bottom))] md:pb-10'
      }`}
    >
      {/* Barra superior idéntica al sistema maestro */}
      <header
        data-indep-coach-header="true"
        className={`sticky top-0 z-40 flex h-14 min-h-14 py-1 w-full px-3.5 sm:px-6 items-center justify-between gap-2.5 bg-[#F5F7F8]/92 dark:bg-[#0B1A2D]/92 backdrop-blur-md border-b transition-[border-color] duration-200 shrink-0 ${
          hideHeaderBottomBorder
            ? 'border-transparent'
            : 'border-[#E5E7EB]/85 dark:border-[#1A314D]'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1 min-h-10">
          {isSubPageWithBack ? (
            <div className="flex items-center gap-2.5 min-w-0 flex-1 min-h-10">
              <button
                type="button"
                onClick={handleBack}
                className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-[#E5E7EB]/50 dark:hover:bg-[#132A45] inline-flex items-center justify-center transition active:scale-95 cursor-pointer shrink-0"
                title="Volver"
                aria-label="Volver"
              >
                <ArrowLeft className="w-4.5 h-4.5 stroke-[2.2]" />
              </button>

              {isFormView && !showCollapsedTitle && (
                <div className="inline-flex min-w-0 max-w-[135px] items-center">
                  <SetmioLogo variant="horizontal" size="md" className="max-w-full" />
                </div>
              )}

              {showCollapsedTitle && (
                <div className="flex items-center gap-2 min-w-0 animate-in fade-in duration-150 motion-reduce:animate-none">
                  {headerState.stickyAvatarInitials && (
                    <div
                      aria-hidden="true"
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] text-[11px] font-extrabold flex items-center justify-center shrink-0"
                    >
                      {headerState.stickyAvatarInitials}
                    </div>
                  )}
                  <span className="text-[14.5px] sm:text-[15px] leading-tight font-extrabold tracking-tight text-[#0B1A2D] dark:text-white truncate">
                    {headerState.stickyTitle}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center min-w-0 h-10 flex-1 overflow-hidden">
              {!showCollapsedTitle ? (
                <button
                  type="button"
                  onClick={() => navigateTab('home')}
                  className="inline-flex min-w-0 max-w-[140px] sm:max-w-[170px] items-center rounded-md p-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B7F229] cursor-pointer"
                  title="Ir a inicio"
                  aria-label="Ir a inicio"
                >
                  <SetmioLogo variant="horizontal" size="md" className="max-w-full" />
                </button>
              ) : (
                <span className="block w-full text-[15.5px] leading-tight font-extrabold text-[#0B1A2D] dark:text-white tracking-tight truncate whitespace-nowrap">
                  {headerState.stickyTitle}
                </span>
              )}
            </div>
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
        {/* Navegación SOLO en escritorio/tablet */}
        {isPrimaryPage && (
          <nav aria-label="Secciones de Setmio Pro" className="hidden md:block">
            <div className={ADMIN_TABS_TRACK}>
              {navItems.map(({ id, label, icon: Icon }) => {
                const href = buildIndependentCoachPath(coachBasePath, { view: id });
                const isActive = activeNavTab === id;
                return (
                  <a
                    key={id}
                    href={href}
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
                    <span>{label === 'Bonos' ? 'Bonos y pagos' : label}</span>
                  </a>
                );
              })}
            </div>
          </nav>
        )}

        {/* ==================================================================
            1. INICIO
            ================================================================== */}
        {route.view === 'home' && (
          <section data-indep-page="home" className="max-w-5xl mx-auto space-y-6 sm:space-y-7">
            <header ref={titleSentinelRef} className="space-y-4">
              <div className="flex items-start justify-between gap-3 min-w-0">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400">
                    Setmio Pro · Entrenador independiente
                  </p>
                  <h1 className="text-[26px] sm:text-[30px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                    Hola, {coachFirstName}
                  </h1>
                </div>

                <button
                  type="button"
                  onClick={() => openDetail({ view: 'profile' })}
                  title="Mi perfil"
                  aria-label="Mi perfil"
                  className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#0B1A2D] dark:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] text-[#B7F229] text-sm font-extrabold flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition"
                >
                  {getInitialsFromName(coachState.profile.name)}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPresetStudentId(undefined);
                    openDetail({ view: 'new_class' });
                  }}
                  className={ADMIN_BTN_PRIMARY}
                >
                  <Plus className="w-4 h-4" />
                  <span>Nueva clase</span>
                </button>
                <a
                  href={buildIndependentCoachPath(coachBasePath, { view: 'passes' })}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTab('passes');
                  }}
                  className="min-h-[44px] px-4 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition"
                >
                  <Ticket className="w-4 h-4 text-[#64748B] dark:text-slate-300" />
                  <span>Bonos y pagos</span>
                </a>
              </div>
            </header>

            {/* Próxima clase destacada */}
            {metrics.nextClass && (
              <section className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-[19px] sm:text-[20px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
                    Próxima clase
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigateTab('classes')}
                    className="text-[13px] font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:opacity-80 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Ver clases</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => openDetail({ view: 'class_detail', id: metrics.nextClass!.id })}
                  className="w-full text-left rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] text-white p-5 shadow-[0_12px_28px_rgba(11,26,45,0.14)] hover:brightness-[1.03] active:scale-[0.99] transition cursor-pointer space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="text-xs font-semibold text-[#B7F229] tabular-nums">
                        {classModeLabel(metrics.nextClass.mode)} ·{' '}
                        {formatCoachDateShort(metrics.nextClass.date)} · {metrics.nextClass.time}
                      </div>
                      <h3 className="text-[19px] sm:text-[21px] font-extrabold leading-snug text-white break-words">
                        {metrics.nextClass.title}
                      </h3>
                      <div className="text-[13px] font-medium text-slate-200 break-words">
                        {getStudentNamesLabel(metrics.nextClass.studentIds, coachState.students)}
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-300 shrink-0 mt-1" />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-slate-300 pt-3 border-t border-white/12">
                    {(() => {
                      const nextVenue = getVenueById(metrics.nextClass.venueId, coachState.venues);
                      const nextCourtStatus = resolveClassCourtStatus(metrics.nextClass, nextVenue);
                      return (
                        <>
                          <span className="inline-flex items-start gap-1.5 break-words">
                            <MapPin className="w-3.5 h-3.5 text-[#B7F229] shrink-0 mt-0.5" />
                            <span className="break-words">
                              {nextVenue ? nextVenue.name : metrics.nextClass.location} ·{' '}
                              {metrics.nextClass.courtName}
                            </span>
                          </span>
                          <span
                            className={`text-[11px] font-bold ${
                              nextCourtStatus === 'confirmed'
                                ? 'text-[#B7F229]'
                                : 'text-amber-300'
                            }`}
                          >
                            {courtStatusLabel(nextCourtStatus)}
                          </span>
                        </>
                      );
                    })()}
                    <span className="tabular-nums">{metrics.nextClass.durationMinutes} min</span>
                  </div>
                </button>
              </section>
            )}

            {/* Resumen derivado de las listas visibles */}
            <section className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-[19px] sm:text-[20px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
                  Tu resumen
                </h2>
                <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                  Calculado de tus listas
                </span>
              </div>

              <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
                <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 divide-x divide-[#E5E7EB] dark:divide-[#1A314D]">
                  <button
                    type="button"
                    onClick={() => navigateTab('classes')}
                    className="p-4 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer space-y-1"
                  >
                    <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                      Clases hoy
                    </div>
                    <div
                      data-indep-kpi="today-classes"
                      className="text-[24px] leading-none font-extrabold tabular-nums text-[#0B1A2D] dark:text-white"
                    >
                      {metrics.todayClasses.length}
                    </div>
                    <div className="text-[11.5px] text-[#64748B] dark:text-slate-400 tabular-nums">
                      {metrics.completedToday} imp. hoy · {metrics.completedClassesCount} impartidas
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateTab('students')}
                    className="p-4 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer space-y-1"
                  >
                    <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                      Alumnos activos
                    </div>
                    <div
                      data-indep-kpi="active-students"
                      className="text-[24px] leading-none font-extrabold tabular-nums text-[#0B1A2D] dark:text-white"
                    >
                      {metrics.activeStudentsCount}
                    </div>
                    <div className="text-[11.5px] text-[#64748B] dark:text-slate-400 tabular-nums">
                      de {metrics.totalStudentsCount} en ficha
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setBonosSegment('payments');
                      navigateTab('passes');
                    }}
                    className="p-4 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer space-y-1"
                  >
                    <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                      Cobrado
                    </div>
                    <div
                      data-indep-kpi="collected-total"
                      className="text-[24px] leading-none font-extrabold tabular-nums text-[#0B1A2D] dark:text-white"
                    >
                      {formatMoneyEs(metrics.collectedTotal)}
                    </div>
                    <div className="text-[11.5px] text-[#64748B] dark:text-slate-400 tabular-nums">
                      {pluralEs(metrics.activePassesCount, 'bono activo', 'bonos activos')}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setBonosSegment('payments');
                      navigateTab('passes');
                    }}
                    className="p-4 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer space-y-1"
                  >
                    <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                      Pendiente
                    </div>
                    <div
                      data-indep-kpi="pending-total"
                      className="text-[24px] leading-none font-extrabold tabular-nums text-[#0B1A2D] dark:text-white"
                    >
                      {formatMoneyEs(metrics.pendingTotal)}
                    </div>
                    <div className="text-[11.5px] text-[#64748B] dark:text-slate-400 tabular-nums">
                      {pluralEs(metrics.pendingPassCount, 'bono', 'bonos')} ·{' '}
                      {pluralEs(metrics.pendingClassCount, 'clase', 'clases')}
                    </div>
                  </button>
                </div>
              </div>
            </section>

            {/* Agenda de hoy */}
            <section className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-[19px] sm:text-[20px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
                  Agenda de hoy
                </h2>
                <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                  {pluralEs(todayClassesSorted.length, 'clase', 'clases')}
                </span>
              </div>

              {todayClassesSorted.length === 0 ? (
                <div className={`${ADMIN_CARD_CLASS} p-6 text-center space-y-3`}>
                  <p className="text-sm text-[#64748B] dark:text-slate-400">
                    No tienes clases programadas para hoy.
                  </p>
                  <button
                    type="button"
                    onClick={() => openDetail({ view: 'new_class' })}
                    className={ADMIN_BTN_PRIMARY}
                  >
                    <Plus className="w-4 h-4" />
                    <span>Programar clase</span>
                  </button>
                </div>
              ) : (
                <div className={ADMIN_DIVIDER_LIST_CLASS}>
                  {todayClassesSorted.map((cls) => {
                    const clsVenue = getVenueById(cls.venueId, coachState.venues);
                    const clsCourtStatus = resolveClassCourtStatus(cls, clsVenue);
                    return (
                      <button
                        key={cls.id}
                        type="button"
                        onClick={() => openDetail({ view: 'class_detail', id: cls.id })}
                        className="w-full px-4 py-3.5 sm:px-5 flex items-start justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer min-h-[68px]"
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <div className="w-12 text-left shrink-0 pt-0.5">
                            <div className="text-[14px] font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                              {cls.time}
                            </div>
                            <div className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
                              {cls.durationMinutes} min
                            </div>
                          </div>
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white break-words">
                              {cls.title}
                            </div>
                            <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                              {getStudentNamesLabel(cls.studentIds, coachState.students)}
                            </div>
                            <div className="text-xs text-[#0B1A2D] dark:text-slate-200 font-medium break-words">
                              {clsVenue ? clsVenue.name : cls.location} · {cls.courtName}
                            </div>
                            <div
                              className={`text-[11px] font-bold ${
                                clsCourtStatus === 'confirmed'
                                  ? 'text-[#3F6212] dark:text-[#B7F229]'
                                  : 'text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              {courtStatusLabel(clsCourtStatus)}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                          <span
                            className={`text-[11.5px] font-bold ${
                              resolveCoachClassStatus(cls) === 'completed'
                                ? 'text-[#3F6212] dark:text-[#B7F229]'
                                : 'text-[#6D28D9] dark:text-[#C4B5FD]'
                            }`}
                          >
                            {classStatusLabel(resolveCoachClassStatus(cls))}
                          </span>
                          <ChevronRight className="w-4 h-4 text-[#64748B]" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Cobros pendientes */}
            <section className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-[19px] sm:text-[20px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
                  Cobros pendientes
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setBonosSegment('payments');
                    navigateTab('passes');
                  }}
                  className="text-[13px] font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:opacity-80 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Ver todos</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className={ADMIN_DIVIDER_LIST_CLASS}>
                {pendingPayments.length === 0 ? (
                  <div className="px-4 py-5 text-center text-sm text-[#64748B] dark:text-slate-400">
                    Todo al día. No hay cobros pendientes.
                  </div>
                ) : (
                  pendingPayments.map((row) => (
                    <button
                      key={row.id}
                      type="button"
                      onClick={() =>
                        openDetail(
                          row.sourceType === 'pass'
                            ? { view: 'pass_detail', id: row.sourceId }
                            : { view: 'class_detail', id: row.sourceId }
                        )
                      }
                      className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white truncate">
                          {row.studentName}
                        </div>
                        <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                          {row.concept} · {formatCoachDateShort(row.date)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[14.5px] font-extrabold tabular-nums text-amber-700 dark:text-amber-300">
                          {formatMoneyEs(row.amount)}
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#64748B]" />
                      </div>
                    </button>
                  ))
                )}
              </div>
            </section>
          </section>
        )}

        {/* ==================================================================
            2. CLASES
            ================================================================== */}
        {route.view === 'classes' && (
          <section data-indep-page="classes" className="max-w-5xl mx-auto space-y-5">
            <header ref={titleSentinelRef} className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                  {pluralEs(filteredClasses.length, 'clase', 'clases')} en vista ·{' '}
                  {metrics.completedClassesCount} impartidas · {metrics.upcomingClassesCount} próximas
                </p>
                <h1 className="text-[26px] sm:text-[30px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                  Clases
                </h1>
              </div>

              <button
                type="button"
                onClick={() => {
                  setPresetStudentId(undefined);
                  openDetail({ view: 'new_class' });
                }}
                className={ADMIN_BTN_PRIMARY}
              >
                <Plus className="w-4 h-4" />
                <span>Nueva clase</span>
              </button>
            </header>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={classQuery}
                  onChange={(e) => setClassQuery(e.target.value)}
                  placeholder="Buscar por alumno, título o pista…"
                  className={`${ADMIN_INPUT_CLASS} pl-10`}
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                {(
                  [
                    { id: 'all', label: 'Todas' },
                    { id: 'upcoming', label: 'Próximas' },
                    { id: 'group', label: 'Pareja / grupo' },
                    { id: 'completed', label: 'Impartidas' },
                  ] as const
                ).map((chip) => {
                  const active = classFilter === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setClassFilter(chip.id)}
                      aria-pressed={active}
                      className={`min-h-[40px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition ${
                        active
                          ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                          : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={ADMIN_DIVIDER_LIST_CLASS}>
              {filteredClasses.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-[#64748B] dark:text-slate-400">
                  No hay clases que coincidan con este filtro.
                </div>
              ) : (
                filteredClasses.map((cls) => {
                  const clsVenue = getVenueById(cls.venueId, coachState.venues);
                  const clsCourtStatus = resolveClassCourtStatus(cls, clsVenue);
                  return (
                    <button
                      key={cls.id}
                      type="button"
                      onClick={() => openDetail({ view: 'class_detail', id: cls.id })}
                      className="w-full px-4 py-3.5 sm:px-5 flex items-start justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer min-h-[72px]"
                    >
                      <div className="min-w-0 space-y-0.5 flex-1">
                        <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                          {formatCoachDateShort(cls.date)} · {cls.time} · {classModeLabel(cls.mode)}
                        </div>
                        <div className="text-[15px] font-bold text-[#0B1A2D] dark:text-white break-words">
                          {cls.title}
                        </div>
                        <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                          {getStudentNamesLabel(cls.studentIds, coachState.students)}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-0.5 text-xs">
                          <span className="font-semibold text-[#0B1A2D] dark:text-slate-200 break-words">
                            {clsVenue ? clsVenue.name : cls.location} · {cls.courtName}
                          </span>
                          <span
                            className={`text-[11px] font-bold whitespace-nowrap ${
                              clsCourtStatus === 'confirmed'
                                ? 'text-[#3F6212] dark:text-[#B7F229]'
                                : 'text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {courtStatusLabel(clsCourtStatus)}
                          </span>
                        </div>
                      </div>

                      <div className="text-right shrink-0 flex items-center gap-2 pt-0.5">
                        <div className="space-y-0.5">
                          <div className="text-[13px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                            {cls.paymentStatus === 'pass' ? 'Bono' : formatMoneyEs(cls.price)}
                          </div>
                          <div
                            className={`text-[11px] font-bold ${
                              resolveCoachClassStatus(cls) === 'completed'
                                ? 'text-[#3F6212] dark:text-[#B7F229]'
                                : cls.status === 'canceled'
                                ? 'text-rose-600 dark:text-rose-400'
                                : cls.paymentStatus === 'pending'
                                ? 'text-amber-700 dark:text-amber-300'
                                : 'text-[#64748B] dark:text-slate-300'
                            }`}
                          >
                            {cls.status === 'canceled'
                              ? 'Cancelada'
                              : resolveCoachClassStatus(cls) === 'completed'
                              ? 'Impartida'
                              : cls.paymentStatus === 'pending'
                              ? 'Sin cobrar'
                              : 'Programada'}
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#64748B]" />
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </section>
        )}

        {/* ==================================================================
            3. ALUMNOS
            ================================================================== */}
        {route.view === 'students' && (
          <section data-indep-page="students" className="max-w-5xl mx-auto space-y-5">
            <header ref={titleSentinelRef} className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                  {pluralEs(filteredStudents.length, 'alumno', 'alumnos')} ·{' '}
                  {metrics.activeStudentsCount} activos · {metrics.totalParticipations} asistencias en{' '}
                  {metrics.activeClassesCount} clases
                </p>
                <h1 className="text-[26px] sm:text-[30px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                  Alumnos
                </h1>
              </div>

              <button
                type="button"
                onClick={() => openDetail({ view: 'new_student' })}
                className={ADMIN_BTN_PRIMARY}
              >
                <Plus className="w-4 h-4" />
                <span>Nuevo alumno</span>
              </button>
            </header>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={studentQuery}
                  onChange={(e) => setStudentQuery(e.target.value)}
                  placeholder="Buscar por nombre, correo o teléfono…"
                  className={`${ADMIN_INPUT_CLASS} pl-10`}
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                {(
                  [
                    { id: 'all', label: 'Todos' },
                    { id: 'active', label: 'Activos' },
                    { id: 'with_pass', label: 'Con bono' },
                  ] as const
                ).map((chip) => {
                  const active = studentFilter === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setStudentFilter(chip.id)}
                      aria-pressed={active}
                      className={`min-h-[40px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition ${
                        active
                          ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                          : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={ADMIN_DIVIDER_LIST_CLASS}>
              {filteredStudents.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-[#64748B] dark:text-slate-400">
                  No se encontraron alumnos con este filtro.
                </div>
              ) : (
                filteredStudents.map((st) => {
                  const activePass = coachState.passes.find((p) => {
                    if (p.studentId !== st.id) return false;
                    const summary = metrics.passSummaries.get(p.id);
                    return Boolean(summary && !summary.isExhausted);
                  });
                  const activePassSummary = activePass
                    ? metrics.passSummaries.get(activePass.id)
                    : undefined;
                  const remaining = activePassSummary ? activePassSummary.remainingSessions : 0;
                  const studentActiveClasses = coachState.classes.filter(
                    (c) => c.studentIds.includes(st.id) && c.status !== 'canceled'
                  );
                  const classCount = studentActiveClasses.length;
                  const completedCount = studentActiveClasses.filter((c) =>
                    isCoachClassCompleted(c)
                  ).length;
                  const sharedCount = studentActiveClasses.filter((c) => c.studentIds.length > 1).length;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => openDetail({ view: 'student_detail', id: st.id })}
                      className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer min-h-[70px]"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <StudentInitialsBadge name={st.name} indexKey={st.id} />
                        <div className="min-w-0 space-y-0.5">
                          <div className="text-[15px] font-bold text-[#0B1A2D] dark:text-white truncate">
                            {st.name}
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums truncate">
                            Nivel {formatLevelEs(st.level)} · {st.position} ·{' '}
                            {pluralEs(classCount, 'clase', 'clases')} ({completedCount} imp.
                            {sharedCount > 0 ? ` · ${sharedCount} comp.` : ''})
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 text-right">
                        <div>
                          <div
                            className={`text-xs font-bold tabular-nums ${
                              activePass
                                ? 'text-[#3F6212] dark:text-[#B7F229]'
                                : 'text-[#64748B] dark:text-slate-400'
                            }`}
                          >
                            {activePass ? `${remaining}/${activePass.totalSessions} bonos` : 'Sin bono'}
                          </div>
                          <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                            {st.status === 'active' ? 'Activo' : 'En pausa'}
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#64748B]" />
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </section>
        )}

        {/* ==================================================================
            4. BONOS Y PAGOS
            ================================================================== */}
        {route.view === 'passes' && (
          <section data-indep-page="passes" className="max-w-5xl mx-auto space-y-5">
            <header ref={titleSentinelRef} className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                  {pluralEs(coachState.passes.length, 'bono', 'bonos')} ·{' '}
                  {pluralEs(metrics.ledger.length, 'movimiento', 'movimientos')}
                </p>
                <h1 className="text-[26px] sm:text-[30px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                  Bonos y pagos
                </h1>
              </div>

              <button
                type="button"
                onClick={() => {
                  setPresetStudentId(undefined);
                  openDetail({ view: 'new_pass' });
                }}
                className={ADMIN_BTN_PRIMARY}
              >
                <Plus className="w-4 h-4" />
                <span>Nuevo bono</span>
              </button>
            </header>

            {/* Resumen derivado */}
            <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
              <div className="grid grid-cols-3 divide-x divide-[#E5E7EB] dark:divide-[#1A314D]">
                <div className="p-3.5 sm:p-4 space-y-0.5">
                  <div className="text-[11px] sm:text-xs font-semibold text-[#64748B] dark:text-slate-400">
                    Cobrado
                  </div>
                  <div
                    data-passes-kpi="collected"
                    className="text-[19px] sm:text-[22px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white"
                  >
                    {formatMoneyEs(metrics.collectedTotal)}
                  </div>
                </div>
                <div className="p-3.5 sm:p-4 space-y-0.5">
                  <div className="text-[11px] sm:text-xs font-semibold text-[#64748B] dark:text-slate-400">
                    Pendiente
                  </div>
                  <div
                    data-passes-kpi="pending"
                    className="text-[19px] sm:text-[22px] font-extrabold tabular-nums text-amber-700 dark:text-amber-300"
                  >
                    {formatMoneyEs(metrics.pendingTotal)}
                  </div>
                </div>
                <div className="p-3.5 sm:p-4 space-y-0.5">
                  <div className="text-[11px] sm:text-xs font-semibold text-[#64748B] dark:text-slate-400">
                    Sesiones disp.
                  </div>
                  <div
                    data-passes-kpi="remaining-sessions"
                    className="text-[19px] sm:text-[22px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white"
                  >
                    {metrics.remainingPassSessions}
                  </div>
                </div>
              </div>
            </div>

            {/* Selector interno Bonos / Pagos */}
            <div className="inline-flex rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-1">
              <button
                type="button"
                onClick={() => setBonosSegment('passes')}
                className={`min-h-[38px] px-4 rounded-full text-xs font-bold transition cursor-pointer ${
                  bonosSegment === 'passes'
                    ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                    : 'text-[#64748B] dark:text-slate-300'
                }`}
              >
                Bonos ({coachState.passes.length})
              </button>
              <button
                type="button"
                onClick={() => setBonosSegment('payments')}
                className={`min-h-[38px] px-4 rounded-full text-xs font-bold transition cursor-pointer ${
                  bonosSegment === 'payments'
                    ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                    : 'text-[#64748B] dark:text-slate-300'
                }`}
              >
                Pagos ({metrics.ledger.length})
              </button>
            </div>

            {bonosSegment === 'passes' ? (
              <div className={ADMIN_DIVIDER_LIST_CLASS}>
                {coachState.passes.map((pass) => {
                  const st = coachState.students.find((s) => s.id === pass.studentId);
                  const summary =
                    metrics.passSummaries.get(pass.id) ||
                    computePassSummary(pass, coachState.classes);
                  return (
                    <button
                      key={pass.id}
                      type="button"
                      onClick={() => openDetail({ view: 'pass_detail', id: pass.id })}
                      className="w-full px-4 py-3.5 sm:px-5 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer space-y-2"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0 space-y-0.5">
                          <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white truncate">
                            {pass.name}
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400 truncate tabular-nums">
                            {st?.name || 'Alumno'} · {summary.remainingSessions} de {pass.totalSessions} rest. ·{' '}
                            Consumido {formatMoneyEs(summary.consumedAmount)} ·{' '}
                            {paymentMethodLabel(pass.paymentMethod)}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 text-right">
                          <div>
                            <div className="text-[14px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                              {formatMoneyEs(
                                summary.status === 'paid'
                                  ? summary.paidAmount
                                  : summary.pendingAmount
                              )}
                            </div>
                            <div
                              className={`text-[11px] font-bold ${
                                summary.status === 'paid'
                                  ? 'text-[#3F6212] dark:text-[#B7F229]'
                                  : 'text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              {summary.status === 'paid' ? 'Pagado' : 'Pendiente'}
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#64748B]" />
                        </div>
                      </div>

                      <div className="h-1.5 w-full rounded-full bg-[#E5E7EB] dark:bg-white/12 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            summary.isExhausted ? 'bg-[#64748B]' : 'bg-[#B7F229]'
                          }`}
                          style={{ width: `${summary.usagePct}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className={ADMIN_DIVIDER_LIST_CLASS}>
                {metrics.ledger.map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() =>
                      openDetail(
                        row.sourceType === 'pass'
                          ? { view: 'pass_detail', id: row.sourceId }
                          : { view: 'class_detail', id: row.sourceId }
                      )
                    }
                    className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white truncate">
                        {row.studentName}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-slate-400 truncate tabular-nums">
                        {row.concept} · {formatCoachDateShort(row.date)}
                        {row.method ? ` · ${paymentMethodLabel(row.method)}` : ''}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 text-right">
                      <div>
                        <div className="text-[14px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                          {formatMoneyEs(row.amount)}
                        </div>
                        <div
                          className={`text-[11px] font-bold ${
                            row.status === 'paid'
                              ? 'text-[#3F6212] dark:text-[#B7F229]'
                              : 'text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {row.status === 'paid' ? 'Cobrado' : 'Pendiente'}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#64748B]" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ==================================================================
            5. MÁS
            ================================================================== */}
        {route.view === 'more' && (
          <section data-indep-page="more" className="max-w-3xl mx-auto space-y-5">
            <header ref={titleSentinelRef} className="space-y-0.5">
              <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                Setmio Pro · Configuración personal
              </p>
              <h1 className="text-[26px] sm:text-[30px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                Más
              </h1>
            </header>

            {/* Tarjeta de identidad del entrenador */}
            <a
              href={buildIndependentCoachPath(coachBasePath, { view: 'profile' })}
              onClick={(e) => {
                e.preventDefault();
                openDetail({ view: 'profile' });
              }}
              className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 flex items-center justify-between gap-3 hover:border-[#0B1A2D]/30 dark:hover:border-slate-500 transition`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] text-sm font-extrabold flex items-center justify-center shrink-0">
                  {getInitialsFromName(coachState.profile.name)}
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="text-[15.5px] font-extrabold text-[#0B1A2D] dark:text-white truncate">
                    {coachState.profile.name}
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                    {coachState.profile.title} · {coachState.profile.city}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
            </a>

            {/* Enlaces propios con URL */}
            <div className={ADMIN_DIVIDER_LIST_CLASS}>
              <a
                href={buildIndependentCoachPath(coachBasePath, { view: 'profile' })}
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
                    <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white">
                      Perfil profesional
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                      Titulación, especialidad y datos de contacto
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
              </a>

              <a
                href={buildIndependentCoachPath(coachBasePath, { view: 'venues' })}
                onClick={(e) => {
                  e.preventDefault();
                  openDetail({ view: 'venues' });
                }}
                className="px-4 py-4 sm:px-5 flex items-center justify-between gap-3 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white">
                      Sedes
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums break-words">
                      {pluralEs(coachState.venues.length, 'sede', 'sedes')} ·{' '}
                      {coachState.venues.filter((v) => v.type === 'setmio_club').length} club ·{' '}
                      {coachState.venues.filter((v) => v.type === 'external_manual').length} externa ·{' '}
                      {coachState.venues.filter((v) => v.type === 'own_court').length} propia
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
              </a>

              <a
                href={buildIndependentCoachPath(coachBasePath, { view: 'schedule' })}
                onClick={(e) => {
                  e.preventDefault();
                  openDetail({ view: 'schedule' });
                }}
                className="px-4 py-4 sm:px-5 flex items-center justify-between gap-3 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white">
                      Horarios y disponibilidad
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums truncate">
                      {pluralEs(scheduleSummary.activeDaysCount, 'día activo', 'días activos')} ·{' '}
                      {pluralEs(scheduleSummary.totalSlotsCount, 'franja', 'franjas')} semanales
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
              </a>

              <a
                href={buildIndependentCoachPath(coachBasePath, { view: 'web' })}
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
                    <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white">
                      Web marca blanca
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                      {coachState.webConfig.customDomain} · portada y WhatsApp
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
              </a>

              <a
                href={buildIndependentCoachPath(coachBasePath, { view: 'settings' })}
                onClick={(e) => {
                  e.preventDefault();
                  openDetail({ view: 'settings' });
                }}
                className="px-4 py-4 sm:px-5 flex items-center justify-between gap-3 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0">
                    <Settings className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white">
                      Ajustes
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                      Tarifas por defecto, cancelaciones y recordatorios
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
              </a>
            </div>

            {/* Acciones rápidas */}
            <div className={ADMIN_DIVIDER_LIST_CLASS}>
              <button
                type="button"
                onClick={handleOpenPublicWeb}
                className="w-full px-4 py-4 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <ExternalLink className="w-4.5 h-4.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                  <span className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white">
                    Ver mi web pública
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
              </button>

              <button
                type="button"
                onClick={logoutOrExitDemo}
                className="w-full px-4 py-4 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <LogOut className="w-4.5 h-4.5 text-rose-600 dark:text-rose-400 shrink-0" />
                  <span className="text-[14.5px] font-bold text-rose-600 dark:text-rose-400">
                    Salir de la demo
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-rose-400 shrink-0" />
              </button>
            </div>
          </section>
        )}

        {/* ==================================================================
            DETALLES Y FORMULARIOS
            ================================================================== */}
        {route.view === 'class_detail' &&
          (selectedClass ? (
            <IndepClassDetailView
              cls={selectedClass}
              allClasses={coachState.classes}
              venues={coachState.venues}
              students={coachState.students}
              passes={coachState.passes}
              settings={coachState.settings}
              onToggleStatus={handleToggleClassStatus}
              onToggleCourtStatus={handleToggleClassCourtStatus}
              onMarkPaid={handleMarkClassPaid}
              onMarkPending={handleMarkClassPending}
              onDelete={handleDeleteClass}
              onOpenRoute={openDetail}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <IndepNotFoundCard
              title="Clase no encontrada"
              description="Esta sesión no existe o ya fue eliminada de tu agenda."
              actionLabel="Volver a clases"
              onAction={() => navigateTab('classes')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'new_class' && (
          <IndepClassFormPage
            mode="create"
            presetStudentId={presetStudentId}
            allClasses={coachState.classes}
            venues={coachState.venues}
            schedule={coachState.schedule}
            students={coachState.students}
            passes={coachState.passes}
            settings={coachState.settings}
            onSubmit={handleCreateClass}
            onCancel={handleBack}
            onSyncHeader={handleSyncHeader}
          />
        )}

        {route.view === 'edit_class' &&
          (selectedClass ? (
            <IndepClassFormPage
              mode="edit"
              initialClass={selectedClass}
              allClasses={coachState.classes}
              venues={coachState.venues}
              schedule={coachState.schedule}
              students={coachState.students}
              passes={coachState.passes}
              settings={coachState.settings}
              onSubmit={(vals) => handleUpdateClass(selectedClass.id, vals)}
              onCancel={handleBack}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <IndepNotFoundCard
              title="Clase no encontrada"
              description="No se puede editar una clase que no está en tu agenda."
              actionLabel="Volver a clases"
              onAction={() => navigateTab('classes')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'student_detail' &&
          (selectedStudent ? (
            <IndepStudentDetailView
              student={selectedStudent}
              classes={coachState.classes}
              venues={coachState.venues}
              passes={coachState.passes}
              onSaveNotes={handleSaveStudentNotes}
              onNewClassForStudent={(stId) => {
                setPresetStudentId(stId);
                openDetail({ view: 'new_class' });
              }}
              onNewPassForStudent={(stId) => {
                setPresetStudentId(stId);
                openDetail({ view: 'new_pass' });
              }}
              onOpenRoute={openDetail}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <IndepNotFoundCard
              title="Alumno no encontrado"
              description="No encontramos la ficha de este alumno en tu lista."
              actionLabel="Volver a alumnos"
              onAction={() => navigateTab('students')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'new_student' && (
          <IndepStudentFormPage
            mode="create"
            onSubmit={handleCreateStudent}
            onCancel={handleBack}
            onSyncHeader={handleSyncHeader}
          />
        )}

        {route.view === 'edit_student' &&
          (selectedStudent ? (
            <IndepStudentFormPage
              mode="edit"
              initialStudent={selectedStudent}
              onSubmit={(vals) => handleUpdateStudent(selectedStudent.id, vals)}
              onCancel={handleBack}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <IndepNotFoundCard
              title="Alumno no encontrado"
              description="No es posible editar un alumno inexistente."
              actionLabel="Volver a alumnos"
              onAction={() => navigateTab('students')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'pass_detail' &&
          (selectedPass ? (
            <IndepPassDetailView
              pass={selectedPass}
              student={coachState.students.find((s) => s.id === selectedPass.studentId)}
              linkedClasses={coachState.classes.filter((c) => c.passId === selectedPass.id)}
              onConsumeSession={handleConsumePassSession}
              onRefundSession={handleRefundPassSession}
              onTogglePaid={handleTogglePassPaid}
              onOpenRoute={openDetail}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <IndepNotFoundCard
              title="Bono no encontrado"
              description="No encontramos este bono en tu registro."
              actionLabel="Volver a bonos"
              onAction={() => navigateTab('passes')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'new_pass' && (
          <IndepPassFormPage
            students={coachState.students}
            presetStudentId={presetStudentId}
            settings={coachState.settings}
            onSubmit={handleCreatePass}
            onCancel={handleBack}
            onSyncHeader={handleSyncHeader}
          />
        )}

        {/* Subpáginas de Más */}
        {route.view === 'profile' && (
          <IndepProfilePage
            profile={coachState.profile}
            onSave={handleSaveProfile}
            onSyncHeader={handleSyncHeader}
          />
        )}

        {route.view === 'venues' && (
          <IndepVenuesListPage
            venues={coachState.venues}
            classes={coachState.classes}
            schedule={coachState.schedule}
            onOpenRoute={openDetail}
            onSyncHeader={handleSyncHeader}
          />
        )}

        {route.view === 'new_venue' && (
          <IndepVenueFormPage
            mode="create"
            onSubmit={handleCreateVenue}
            onCancel={handleBack}
            onSyncHeader={handleSyncHeader}
          />
        )}

        {route.view === 'venue_detail' &&
          (selectedVenue ? (
            <IndepVenueDetailView
              venue={selectedVenue}
              classes={coachState.classes}
              schedule={coachState.schedule}
              students={coachState.students}
              onDelete={handleDeleteVenue}
              onOpenRoute={openDetail}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <IndepNotFoundCard
              title="Sede no encontrada"
              description="Esta sede no existe o ya fue eliminada."
              actionLabel="Volver a sedes"
              onAction={() => navigateRoute({ view: 'venues' })}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'edit_venue' &&
          (selectedVenue ? (
            <IndepVenueFormPage
              mode="edit"
              initialVenue={selectedVenue}
              onSubmit={(vals) => handleUpdateVenue(selectedVenue.id, vals)}
              onCancel={handleBack}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <IndepNotFoundCard
              title="Sede no encontrada"
              description="No se puede editar una sede inexistente."
              actionLabel="Volver a sedes"
              onAction={() => navigateRoute({ view: 'venues' })}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'schedule' && (
          <IndepSchedulePage
            schedule={coachState.schedule}
            venues={coachState.venues}
            onSave={handleSaveSchedule}
            onOpenRoute={openDetail}
            onSyncHeader={handleSyncHeader}
          />
        )}

        {route.view === 'web' && (
          <IndepWhiteLabelWebPage
            webConfig={coachState.webConfig}
            profileName={coachState.profile.name}
            coachSlug={currentTenant.slug || 'varelacoach'}
            onSave={handleSaveWebConfig}
            onOpenPublicWeb={handleOpenPublicWeb}
            onSyncHeader={handleSyncHeader}
          />
        )}

        {route.view === 'settings' && (
          <IndepSettingsPage
            settings={coachState.settings}
            onSave={handleSaveSettings}
            onResetDemo={handleResetDemo}
            onSyncHeader={handleSyncHeader}
          />
        )}
      </main>

      {/* Barra inferior píldora flotante idéntica al diseño maestro (oculta en formularios) */}
      {!isFormView && (
        <nav
          aria-label="Navegación móvil de Setmio Pro"
          className="fixed bottom-[max(0.625rem,env(safe-area-inset-bottom))] inset-x-3 z-40 mx-auto max-w-md md:hidden pointer-events-none"
        >
          <div className="pointer-events-auto relative rounded-full bg-[#0B1A2D]/95 dark:bg-[color-mix(in_srgb,#FFFFFF_8%,#0B1A2D)]/95 backdrop-blur-md border border-white/[0.18] p-1 shadow-[0_12px_30px_rgba(11,26,45,0.42)] dark:shadow-[0_14px_34px_rgba(3,9,20,0.68)]">
            <div aria-hidden="true" className="absolute inset-1 pointer-events-none grid grid-cols-5">
              <div
                style={{
                  transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  transform: `translateX(${(isRtl ? -1 : 1) * Math.max(0, matchedDockIndex) * 100}%)`,
                }}
                className={`h-full w-full rounded-full bg-[#B7F229] shadow-[0_4px_12px_rgba(183,242,41,0.22)] transition-[transform,opacity] duration-[240ms] motion-reduce:transition-none ${
                  hasActiveDockItem ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                }`}
              />
            </div>

            <div className="relative z-10 grid grid-cols-5 items-center">
              {navItems.map((item, idx) => {
                const Icon = item.icon;
                const isActive = matchedDockIndex === idx;
                const href = buildIndependentCoachPath(coachBasePath, { view: item.id });
                return (
                  <a
                    key={item.id}
                    href={href}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTab(item.id);
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`min-h-[48px] px-1 py-1.5 rounded-full flex flex-col items-center justify-center gap-0.5 text-[11px] leading-[1.2] tracking-[-0.01em] transition-colors duration-[220ms] motion-reduce:transition-none cursor-pointer min-w-0 ${
                      isActive ? 'text-[#0B1A2D] font-bold' : 'text-white/80 hover:text-white font-medium'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-transform duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:scale-100 ${
                        isActive ? 'scale-105' : 'scale-100'
                      }`}
                      strokeWidth={isActive ? 2.25 : 1.85}
                    />
                    <span className="whitespace-nowrap truncate max-w-full pb-[1px]">
                      {item.label}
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

export default IndependentCoachPortal;
