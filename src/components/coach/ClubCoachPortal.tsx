import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatDateDdMmYyyy, getRelativeMonthMeta, getTodayIso } from '../../lib/format';
import { cleanCourtDisplayName } from '../../lib/bookingStatus';
import type { Tenant } from '../../types/database';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Calendar,
  CalendarDays,
  ChevronRight,
  Clock,
  Globe,
  GraduationCap,
  Home,
  MapPin,
  MoreHorizontal,
  Plus,
  Receipt,
  Search,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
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
import { getInitials, resolvePlayerAvatarUrl } from '../admin/modalShared';
import {
  COACH_ROUTE_TITLES,
  DEFAULT_COACH_ID,
  INITIAL_COACH_MONITORS,
  INITIAL_WEEKLY_SCHEDULE,
  RESTRICTED_CLUB_COACH_SEGMENTS,
  buildCoachRoutePath,
  computePayrollTotals,
  formatCoachLevel,
  formatCoachMatchSchedule,
  formatEur,
  formatScheduleHoursSummary,
  formatSessionDate,
  getActiveNavTabForRoute,
  getMonitorNameById,
  getSessionsForStudent,
  isSessionPast,
  isSessionToday,
  loadPersistedCoachState,
  normalizeSessionDateForInput,
  pluralizeEs,
  resolveAnyCoachStudent,
  resolveCoachRouteFromPath,
  roundCurrency,
  savePersistedCoachState,
  sessionSortKey,
  sessionTypeLabel,
  type AssignedSchoolGroup,
  type ClubCoachNavTab,
  type ClubCoachRoute,
  type ClubCoachSession,
  type ClubCoachStudent,
  type CoachPayrollRecord,
  type CoachProfileInfo,
  type CoachScheduleDay,
  type CoachScope,
} from './clubCoachData';
import {
  ACADEMY_DEFAULT_COACH_ID,
  ACADEMY_DEFAULT_DIRECTOR_ID,
  ACADEMY_DEFAULT_WEEKLY_SCHEDULE,
  ACADEMY_DIRECTOR_PROFILE,
  ACADEMY_ELITE_MONITORS,
  ACADEMY_ELITE_VENUES,
  academyCourtStatusLabel,
  academyVenueTypeLabel,
  defaultCourtStatusForVenueType,
  deriveAcademySchedulesFromGroups,
  formatAcademyDaysLabel,
  getAllAcademyCourtsFromVenues,
  loadPersistedAcademyState,
  resolveAcademyCourtStatus,
  resolveAcademyVenueForEntity,
  savePersistedAcademyState,
  type AcademyGroup,
  type AcademyVenue,
} from '../../data/academyEliteData';
import {
  ACADEMY_DIRECTOR_EXTRAS_EVENT,
  capitalizeLabel,
  computeMonthlyFeeTotals,
  deriveStudentFeeStatus,
  enrichStudentWithGuardian,
  loadDirectorExtras,
  normalizeFeeRecord,
  resolveEffectiveFeeStatus,
  saveDirectorExtras,
  type AcademyDirectorSettings,
  type AcademyFeeRecord,
  type AcademyFeeStatus,
  type AcademyWaitlistEntry,
  type PersistedAcademyDirectorExtras,
} from './academyDirectorModel';
import {
  AcademyDirectorFeesPage,
  AcademyDirectorMorePage,
  AcademyDirectorSettingsPage,
  AcademyDirectorVenuesPage,
  AcademyDirectorWebEditorPage,
  AcademyGroupFormPage,
  AcademyGroupWaitlistSection,
  AcademyStudentDirectorMetaSection,
  AcademyStudentFormPage,
  AcademyVenueDetailPage,
  AcademyVenueFormPage,
} from './AcademyDirectorPages';
import {
  CoachGroupDetail,
  CoachMatchDetail,
  CoachMonitorDetail,
  CoachNotFoundCard,
  CoachPayrollDetail,
  CoachProfilePage,
  CoachSessionDetail,
  CoachSessionFormPage,
  CoachStudentDetail,
  type CoachHeaderSyncPayload,
  type CoachSessionFormValues,
} from './ClubCoachDetails';

function defaultParentRouteFor(route: ClubCoachRoute): ClubCoachRoute {
  switch (route.view) {
    case 'session_detail':
    case 'new_session':
      return { view: 'agenda' };
    case 'edit_session':
      return { view: 'session_detail', id: route.id };
    case 'group_detail':
    case 'new_group':
      return { view: 'groups' };
    case 'edit_group':
      return { view: 'group_detail', id: route.id };
    case 'student_detail':
    case 'new_student':
      return { view: 'students' };
    case 'monitor_detail':
      return { view: 'monitors' };
    case 'match_detail':
      return { view: 'matches' };
    case 'payroll_detail':
      return { view: 'payrolls' };
    case 'new_venue':
    case 'venue_detail':
      return { view: 'venues' };
    case 'edit_venue':
      return { view: 'venue_detail', id: route.id };
    case 'fees':
    case 'venues':
    case 'web_editor':
    case 'settings':
      return { view: 'more' };
    case 'calendar':
    case 'monitors':
    case 'payrolls':
    case 'availability':
    case 'profile':
    case 'more':
      return { view: 'home' };
    default:
      return { view: 'home' };
  }
}

export const ClubCoachPortal: React.FC = () => {
  const {
    currentTenant,
    currentUser,
    customers,
    language,
    openMatches,
    triggerDemoToast,
    updateCurrentTenant,
    navigateToEntityWeb,
  } = useApp();

  const isRtl = language === 'ar';
  const isDirectorView = currentUser.role === 'ACADEMY_MANAGER';
  const coachScope: CoachScope = isDirectorView ? 'director' : 'professor';
  const isAcademy = currentTenant.type === 'ACADEMY';
  const coachBasePath = `${isAcademy ? '/p' : '/club'}/${currentTenant.slug}/${isDirectorView ? 'director' : 'profesor'}`;

  const [route, setRoute] = useState<ClubCoachRoute>(() =>
    typeof window !== 'undefined' ? resolveCoachRouteFromPath(window.location.pathname) : { view: 'home' }
  );
  const [formDraft, setFormDraft] = useState<Partial<CoachSessionFormValues> | undefined>(undefined);
  const originRouteRef = useRef<ClubCoachRoute | null>(null);
  const originStackRef = useRef<ClubCoachRoute[]>([]);
  const blockedRouteRef = useRef<string | null>(null);

  const activeMonitors = isAcademy ? ACADEMY_ELITE_MONITORS : INITIAL_COACH_MONITORS;
  const defaultCoachId = isAcademy ? ACADEMY_DEFAULT_COACH_ID : DEFAULT_COACH_ID;
  const defaultWeeklySchedule = isAcademy
    ? ACADEMY_DEFAULT_WEEKLY_SCHEDULE
    : INITIAL_WEEKLY_SCHEDULE;
  const resolveMonitorName = useCallback(
    (coachId: string) => getMonitorNameById(coachId, activeMonitors),
    [activeMonitors]
  );

  // Persisted coach demo state (separate key for Academy vs Club San Mateo)
  const initialState = useMemo(
    () => (isAcademy ? loadPersistedAcademyState() : loadPersistedCoachState()),
    [isAcademy]
  );
  const [selectedMonitorId, setSelectedMonitorId] = useState<string>(
    isDirectorView ? initialState.selectedMonitorId : 'all'
  );
  const [venues, setVenues] = useState<AcademyVenue[]>(() => {
    if (!isAcademy) return [];
    const acadState = initialState as ReturnType<typeof loadPersistedAcademyState>;
    return acadState.venues?.length ? acadState.venues : ACADEMY_ELITE_VENUES;
  });
  const activeCourts = useMemo(
    () => (isAcademy ? getAllAcademyCourtsFromVenues(venues) : undefined),
    [isAcademy, venues]
  );
  const [sessions, setSessions] = useState<ClubCoachSession[]>(() =>
    initialState.sessions.map((s) =>
      isSessionPast(s) && s.status !== 'completed' ? { ...s, status: 'completed' } : s
    )
  );
  const [groups, setGroups] = useState<AssignedSchoolGroup[]>(initialState.groups);
  const [students, setStudents] = useState<ClubCoachStudent[]>(initialState.students);
  const [payrolls] = useState<CoachPayrollRecord[]>(initialState.payrolls);
  const [schedulesByCoach, setSchedulesByCoach] = useState<Record<string, CoachScheduleDay[]>>(
    initialState.schedulesByCoach
  );
  const [profile, setProfile] = useState<CoachProfileInfo>(initialState.profile);
  const [directorProfile, setDirectorProfile] = useState<CoachProfileInfo>(() => {
    if (isAcademy) {
      const acadState = initialState as ReturnType<typeof loadPersistedAcademyState>;
      return acadState.directorProfile || ACADEMY_DIRECTOR_PROFILE;
    }
    return {
      name: currentUser.role === 'ACADEMY_MANAGER' ? currentUser.name.split(' (')[0] : 'Mateo Varela',
      phone: '+34 611 44 55 66',
      email: currentUser.role === 'ACADEMY_MANAGER' ? currentUser.email : 'mateo.varela@padelsanmateo.es',
      specialty: 'Dirección deportiva, escuela y programación de monitores',
      certification: 'Entrenador Nacional Nivel 2 FEP / Master Pro',
      bio: 'Supervisión académica, horarios semanales, grupos y nóminas del equipo técnico.',
    };
  });

  // Academy Director extras (fees, waitlist, external venues, settings, minor guardians)
  const [directorExtras, setDirectorExtras] = useState<PersistedAcademyDirectorExtras>(() =>
    loadDirectorExtras(
      (initialState.groups as AcademyGroup[]) || [],
      initialState.students || [],
      currentTenant.address || 'Polígono Río do Pozo, Av. da Industria 18',
      currentTenant.city || 'Narón',
      currentTenant.contactPhone || '+34 981 39 10 20',
      currentTenant.contactEmail || 'hola@academiapadelelite.es'
    )
  );

  useEffect(() => {
    if (!(isAcademy && isDirectorView) || typeof window === 'undefined') return;
    const syncExtras = () => {
      setDirectorExtras(
        loadDirectorExtras(
          groups as AcademyGroup[],
          students,
          currentTenant.address || 'Polígono Río do Pozo, Av. da Industria 18',
          currentTenant.city || 'Narón',
          currentTenant.contactPhone || '+34 981 39 10 20',
          currentTenant.contactEmail || 'hola@academiapadelelite.es'
        )
      );
    };
    window.addEventListener(ACADEMY_DIRECTOR_EXTRAS_EVENT, syncExtras);
    window.addEventListener('storage', syncExtras);
    return () => {
      window.removeEventListener(ACADEMY_DIRECTOR_EXTRAS_EVENT, syncExtras);
      window.removeEventListener('storage', syncExtras);
    };
  }, [
    isAcademy,
    isDirectorView,
    groups,
    students,
    currentTenant.address,
    currentTenant.city,
    currentTenant.contactPhone,
    currentTenant.contactEmail,
  ]);

  const updateDirectorExtras = useCallback(
    (updater: (prev: PersistedAcademyDirectorExtras) => PersistedAcademyDirectorExtras) => {
      setDirectorExtras((prev) => {
        const next = updater(prev);
        saveDirectorExtras(next);
        return next;
      });
    },
    []
  );

  // Reset monitor filter when switching out of Director view
  useEffect(() => {
    if (!isDirectorView) {
      setSelectedMonitorId('all');
    }
  }, [isDirectorView]);

  const activeProfile = isDirectorView ? directorProfile : profile;
  const coachDisplayName =
    activeProfile.name ||
    (isAcademy
      ? isDirectorView
        ? ACADEMY_DIRECTOR_PROFILE.name
        : ACADEMY_ELITE_MONITORS[1].name
      : currentUser?.name?.split(' (')[0] || (isDirectorView ? 'Mateo Varela' : 'Laura Senra'));
  const coachFirstName =
    coachDisplayName.split(' ')[0] ||
    (isAcademy ? (isDirectorView ? 'Iago' : 'Sabela') : isDirectorView ? 'Mateo' : 'Laura');
  const activeMonitorAvatar = activeMonitors.find(
    (m) => m.name.toLowerCase() === coachDisplayName.toLowerCase()
  )?.avatarUrl;
  const coachAvatarUrl = isAcademy
    ? activeMonitorAvatar || null
    : currentUser.avatarUrl ||
      activeMonitorAvatar ||
      resolvePlayerAvatarUrl(coachDisplayName, undefined, customers) ||
      null;

  // Draft schedule editor for Horarios page
  const activeScheduleCoachId =
    isDirectorView && selectedMonitorId !== 'all'
      ? selectedMonitorId
      : isAcademy && isDirectorView
        ? ACADEMY_DEFAULT_DIRECTOR_ID
        : defaultCoachId;
  const [scheduleDraft, setScheduleDraft] = useState<CoachScheduleDay[]>(
    () => schedulesByCoach[activeScheduleCoachId] || defaultWeeklySchedule
  );
  const [scheduleError, setScheduleError] = useState<string | null>(null);

  useEffect(() => {
    setScheduleDraft(schedulesByCoach[activeScheduleCoachId] || defaultWeeklySchedule);
    setScheduleError(null);
  }, [activeScheduleCoachId, schedulesByCoach, defaultWeeklySchedule]);

  useEffect(() => {
    if (isAcademy) {
      savePersistedAcademyState({
        scope: coachScope,
        selectedMonitorId: isDirectorView ? selectedMonitorId : 'all',
        sessions,
        groups: groups as AcademyGroup[],
        students,
        payrolls,
        schedulesByCoach,
        profile,
        directorProfile,
        venues,
      });
    } else {
      savePersistedCoachState({
        scope: coachScope,
        selectedMonitorId: isDirectorView ? selectedMonitorId : 'all',
        sessions,
        groups,
        students,
        payrolls,
        schedulesByCoach,
        profile,
      });
    }
  }, [
    isAcademy,
    coachScope,
    isDirectorView,
    selectedMonitorId,
    sessions,
    groups,
    students,
    payrolls,
    schedulesByCoach,
    profile,
    directorProfile,
    venues,
  ]);

  const getRouteTitle = useCallback(
    (view: ClubCoachRoute['view']) => {
      if (view === 'agenda') {
        return !isDirectorView && !isAcademy ? 'Agenda y clases' : 'Clases';
      }
      return COACH_ROUTE_TITLES[view];
    },
    [isDirectorView, isAcademy]
  );

  // Filters on list pages
  const [agendaFilter, setAgendaFilter] = useState<'all' | 'courses' | 'classes' | 'history'>('all');
  const [calendarDayFilter, setCalendarDayFilter] = useState<string>('all');
  const [payrollFilter, setPayrollFilter] = useState<'all' | 'paid' | 'pending'>('all');
  const [studentFilter, setStudentFilter] = useState<
    'all' | 'minors' | 'paid' | 'pending_overdue'
  >('all');
  const [searchStudent, setSearchStudent] = useState('');

  // Sticky header state
  const [headerState, setHeaderState] = useState<CoachHeaderSyncPayload>({
    stickyTitle: getRouteTitle(route.view),
    stickyAvatarUrl: null,
    stickyAvatarInitials: null,
    isTitleCollapsed: false,
  });
  const [stickyImgError, setStickyImgError] = useState(false);
  const titleSentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setStickyImgError(false);
  }, [headerState.stickyAvatarUrl]);

  const isDetailOrFormView =
    route.view === 'session_detail' ||
    route.view === 'group_detail' ||
    route.view === 'student_detail' ||
    route.view === 'monitor_detail' ||
    route.view === 'match_detail' ||
    route.view === 'payroll_detail' ||
    route.view === 'profile' ||
    route.view === 'new_session' ||
    route.view === 'edit_session' ||
    route.view === 'new_student' ||
    route.view === 'new_group' ||
    route.view === 'edit_group' ||
    route.view === 'web_editor' ||
    route.view === 'settings' ||
    route.view === 'venues' ||
    route.view === 'venue_detail' ||
    route.view === 'new_venue' ||
    route.view === 'edit_venue' ||
    route.view === 'fees';
  const isFormView =
    route.view === 'new_session' ||
    route.view === 'edit_session' ||
    route.view === 'new_student' ||
    route.view === 'new_group' ||
    route.view === 'edit_group' ||
    route.view === 'new_venue' ||
    route.view === 'edit_venue' ||
    route.view === 'web_editor' ||
    route.view === 'settings';
  const isSubPageWithBack =
    isDetailOrFormView ||
    route.view === 'availability' ||
    route.view === 'payrolls' ||
    route.view === 'not_found';

  const handleSyncHeader = useCallback((next: CoachHeaderSyncPayload) => {
    setHeaderState((prev) => {
      if (
        prev.stickyTitle === next.stickyTitle &&
        prev.stickyAvatarUrl === next.stickyAvatarUrl &&
        prev.stickyAvatarInitials === next.stickyAvatarInitials &&
        prev.isTitleCollapsed === next.isTitleCollapsed
      ) {
        return prev;
      }
      return next;
    });
  }, []);

  const navigateRoute = useCallback(
    (nextRoute: ClubCoachRoute, options?: { pushOrigin?: boolean; replace?: boolean; clearOrigin?: boolean }) => {
      const sameView =
        nextRoute.view === route.view &&
        ('id' in nextRoute ? nextRoute.id : '') === ('id' in route ? route.id : '');

      if (options?.clearOrigin) {
        originStackRef.current = [];
        originRouteRef.current = null;
      } else if (options?.pushOrigin) {
        originStackRef.current = [...originStackRef.current, route];
        originRouteRef.current = route;
      }

      setRoute(nextRoute);
      setHeaderState({
        stickyTitle: getRouteTitle(nextRoute.view),
        stickyAvatarUrl: null,
        stickyAvatarInitials: null,
        isTitleCollapsed: false,
      });

      const targetPath = buildCoachRoutePath(coachBasePath, nextRoute);
      if (typeof window !== 'undefined') {
        const statePayload = {
          coachOrigin: options?.pushOrigin
            ? route
            : options?.clearOrigin
              ? null
              : originRouteRef.current,
        };
        if (options?.replace) {
          window.history.replaceState(statePayload, '', targetPath);
        } else if (window.location.pathname !== targetPath) {
          window.history.pushState(statePayload, '', targetPath);
        }
        window.scrollTo({
          top: 0,
          left: 0,
          behavior: (sameView ? 'smooth' : 'instant') as ScrollBehavior,
        });
      }
    },
    [route, coachBasePath, getRouteTitle]
  );

  const navigateTab = useCallback(
    (tab: ClubCoachNavTab) => {
      setFormDraft(undefined);
      navigateRoute({ view: tab }, { clearOrigin: true });
    },
    [navigateRoute]
  );

  const openDetail = useCallback(
    (nextRoute: ClubCoachRoute) => {
      navigateRoute(nextRoute, { pushOrigin: true });
    },
    [navigateRoute]
  );

  const handleBack = useCallback(() => {
    const stack = originStackRef.current;
    const prev = stack.length > 0 ? stack[stack.length - 1] : null;
    if (prev) {
      originStackRef.current = stack.slice(0, -1);
      originRouteRef.current = originStackRef.current[originStackRef.current.length - 1] || null;
      setFormDraft(undefined);
      navigateRoute(prev);
      return;
    }
    setFormDraft(undefined);
    navigateRoute(defaultParentRouteFor(route), { clearOrigin: true });
  }, [navigateRoute, route]);

  // URL sync & popstate (survives reload & direct entry)
  useEffect(() => {
    const handleUrlSync = () => {
      if (typeof window === 'undefined') return;
      let path = window.location.pathname.replace(/\/+$/, '') || '/';
      if (isAcademy && path.toLowerCase().startsWith(`/club/${currentTenant.slug.toLowerCase()}`)) {
        const canonical = path.replace(
          new RegExp(`^/club/${currentTenant.slug}`, 'i'),
          `/p/${currentTenant.slug}`
        );
        const fullCanonical = `${canonical}${window.location.search || ''}${window.location.hash || ''}`;
        window.history.replaceState(window.history.state, '', fullCanonical);
        path = canonical;
      }
      const segments = path.split('/').filter(Boolean);
      const lastSeg = (segments[segments.length - 1] || '').toLowerCase();

      if (
        !(isDirectorView && isAcademy) &&
        (RESTRICTED_CLUB_COACH_SEGMENTS.includes(lastSeg) ||
          path.includes('/tarifas') ||
          path.includes('/ajustes') ||
          path.includes('/configuracion') ||
          path.includes('/facturacion') ||
          path.includes('/ingresos') ||
          path.includes('/suscripcion'))
      ) {
        setRoute({ view: 'home' });
        if (path !== coachBasePath) {
          window.history.replaceState({}, '', coachBasePath);
        }
        if (blockedRouteRef.current !== path) {
          blockedRouteRef.current = path;
          triggerDemoToast(
            'Acceso restringido',
            'La gestión económica y la configuración del club no están disponibles para profesores.',
            'warning'
          );
        }
        return;
      }

      blockedRouteRef.current = null;
      const resolved = resolveCoachRouteFromPath(path);
      setRoute(resolved);
      if (window.history.state?.coachOrigin) {
        originRouteRef.current = window.history.state.coachOrigin as ClubCoachRoute;
      }
    };

    handleUrlSync();
    window.addEventListener('popstate', handleUrlSync);
    return () => window.removeEventListener('popstate', handleUrlSync);
  }, [coachBasePath, triggerDemoToast, isDirectorView, isAcademy, currentTenant.slug]);

  // Document title
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.title = `${getRouteTitle(route.view)} · Setmio — ${currentTenant.shortName}`;
  }, [route.view, getRouteTitle, currentTenant.shortName]);

  // Collapse observer for primary / list / availability views (detail & form views handle their own)
  useLayoutEffect(() => {
    if (isDetailOrFormView) return;
    const evaluate = () => {
      const el = titleSentinelRef.current;
      const collapsed = el ? el.getBoundingClientRect().bottom <= 56 : false;
      setHeaderState({
        stickyTitle: getRouteTitle(route.view),
        stickyAvatarUrl: null,
        stickyAvatarInitials: null,
        isTitleCollapsed: collapsed,
      });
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
  }, [route.view, isDetailOrFormView, getRouteTitle]);

  // Mutations
  const handleToggleCompleted = useCallback(
    (cls: ClubCoachSession, note?: string) => {
      const nextStatus = cls.status === 'completed' ? 'confirmed' : 'completed';
      setSessions((prev) =>
        prev.map((s) =>
          s.id === cls.id
            ? {
                ...s,
                status: nextStatus,
                groupNote: nextStatus === 'completed' && note !== undefined ? note : s.groupNote,
              }
            : s
        )
      );
      triggerDemoToast(
        nextStatus === 'completed' ? 'Asistencia registrada' : 'Clase reabierta',
        nextStatus === 'completed'
          ? `${cls.studentName} marcada como impartida.`
          : `${cls.studentName} vuelve a clases pendientes.`,
        'success'
      );
    },
    [triggerDemoToast]
  );

  const handleSaveSessionNote = useCallback(
    (sessionId: string, note: string) => {
      setSessions((prev) =>
        prev.map((s) => (s.id === sessionId ? { ...s, groupNote: note || undefined } : s))
      );
      triggerDemoToast('Nota guardada', 'Seguimiento técnico actualizado.', 'success');
    },
    [triggerDemoToast]
  );

  const handleSaveGroupNote = useCallback(
    (groupId: string, note: string) => {
      setGroups((prev) =>
        prev.map((g) => (g.id === groupId ? { ...g, lastNote: note || undefined } : g))
      );
      triggerDemoToast('Nota guardada', 'Nota del grupo actualizada.', 'success');
    },
    [triggerDemoToast]
  );

  const handleSaveStudentNote = useCallback(
    (student: ClubCoachStudent, note: string) => {
      setStudents((prev) => {
        const exists = prev.some((s) => s.id === student.id);
        if (exists) {
          return prev.map((s) => (s.id === student.id ? { ...s, notes: note } : s));
        }
        return [...prev, { ...student, notes: note }];
      });
      triggerDemoToast('Nota guardada', `Seguimiento de ${student.name} actualizado.`, 'success');
    },
    [triggerDemoToast]
  );

  const handleCreateSession = useCallback(
    (values: CoachSessionFormValues) => {
      const resolvedVenue = isAcademy
        ? resolveAcademyVenueForEntity(
            { venueId: values.venueId, courtName: values.courtName },
            venues
          )
        : undefined;
      const created: ClubCoachSession = {
        id: `cc-${Date.now()}`,
        coachId: values.coachId || defaultCoachId,
        type: values.type,
        studentName: values.studentName,
        studentPhone: values.studentPhone,
        courtName: values.courtName,
        venueId: isAcademy ? (values.venueId || resolvedVenue?.id) : values.venueId,
        courtStatus: isAcademy
          ? values.courtStatus ||
            (resolvedVenue ? defaultCourtStatusForVenueType(resolvedVenue.type) : undefined)
          : values.courtStatus,
        date: values.date,
        time: values.time,
        durationMinutes: values.durationMinutes,
        status: 'confirmed',
        focusTopic: values.focusTopic,
        groupNote: values.groupNote,
        groupId: values.groupId,
      };
      setSessions((prev) => [created, ...prev]);
      setFormDraft(undefined);
      triggerDemoToast(
        'Clase programada',
        `Se añadió ${created.studentName} en ${resolvedVenue ? `${resolvedVenue.name} · ` : ''}${created.courtName}.`,
        'success'
      );
      navigateRoute({ view: 'session_detail', id: created.id }, { replace: true });
    },
    [defaultCoachId, isAcademy, navigateRoute, triggerDemoToast, venues]
  );

  const handleUpdateSession = useCallback(
    (sessionId: string, values: CoachSessionFormValues) => {
      const resolvedVenue = isAcademy
        ? resolveAcademyVenueForEntity(
            { venueId: values.venueId, courtName: values.courtName },
            venues
          )
        : undefined;
      setSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                coachId: values.coachId || s.coachId,
                type: values.type,
                studentName: values.studentName,
                studentPhone: values.studentPhone,
                courtName: values.courtName,
                venueId: isAcademy ? (values.venueId || resolvedVenue?.id) : s.venueId,
                courtStatus: isAcademy
                  ? values.courtStatus ||
                    (resolvedVenue
                      ? defaultCourtStatusForVenueType(resolvedVenue.type)
                      : s.courtStatus)
                  : s.courtStatus,
                date: values.date,
                time: values.time,
                durationMinutes: values.durationMinutes,
                focusTopic: values.focusTopic,
                groupNote: values.groupNote,
                groupId: values.groupId,
              }
            : s
        )
      );
      triggerDemoToast('Clase actualizada', 'Cambios guardados en tu agenda.', 'success');
      navigateRoute({ view: 'session_detail', id: sessionId }, { replace: true });
    },
    [isAcademy, navigateRoute, triggerDemoToast, venues]
  );

  const handleSaveProfile = useCallback(
    (next: CoachProfileInfo) => {
      if (isDirectorView) {
        setDirectorProfile(next);
      } else {
        setProfile(next);
      }
      triggerDemoToast('Perfil actualizado', 'Tus datos personales se han guardado.', 'success');
    },
    [isDirectorView, triggerDemoToast]
  );

  const handleCopyPayrollSummary = useCallback(
    (record: CoachPayrollRecord) => {
      const totals = computePayrollTotals(record);
      const summary = [
        `Nómina ${record.periodLabel} — ${record.coachName}`,
        `Ref.: ${record.reference}`,
        `Salario base: ${formatEur(record.baseSalary)}`,
        `Clases (${record.sessionsCount} × ${formatEur(record.hourlyRate)}): ${formatEur(totals.classesAmount)}`,
        record.extraBonus > 0 ? `Bonus: ${formatEur(record.extraBonus)}` : null,
        `Total bruto: ${formatEur(totals.gross)}`,
        `Deducciones (IRPF + SS): -${formatEur(totals.deductions)}`,
        `Neto a percibir: ${formatEur(totals.net)}`,
      ]
        .filter(Boolean)
        .join('\n');
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(summary).catch(() => {});
      }
      triggerDemoToast('Resumen copiado', `Desglose de ${record.periodLabel} copiado.`, 'success');
    },
    [triggerDemoToast]
  );

  const handleSaveSchedule = useCallback(() => {
    for (const day of scheduleDraft) {
      if (!day.active) continue;
      if (!day.morningStart || !day.morningEnd || day.morningStart >= day.morningEnd) {
        setScheduleError(`Revisa el horario de mañana del ${day.day.toLowerCase()}: la hora de inicio debe ser anterior a la de fin.`);
        return;
      }
      if (
        day.afternoonEnabled &&
        (!day.afternoonStart || !day.afternoonEnd || day.afternoonStart >= day.afternoonEnd)
      ) {
        setScheduleError(`Revisa el horario de tarde del ${day.day.toLowerCase()}: la hora de inicio debe ser anterior a la de fin.`);
        return;
      }
    }
    setScheduleError(null);
    const finalized = scheduleDraft.map((d) => ({
      ...d,
      hours: formatScheduleHoursSummary(d),
    }));
    setSchedulesByCoach((prev) => ({
      ...prev,
      [activeScheduleCoachId]: finalized,
    }));
    const targetName = resolveMonitorName(activeScheduleCoachId);
    triggerDemoToast(
      'Horarios guardados',
      `Disponibilidad semanal de ${targetName} actualizada.`,
      'success'
    );
  }, [scheduleDraft, activeScheduleCoachId, resolveMonitorName, triggerDemoToast]);

  const openCreateFormWithDraft = useCallback(
    (draft?: Partial<CoachSessionFormValues>) => {
      setFormDraft(draft);
      navigateRoute({ view: 'new_session' }, { pushOrigin: true });
    },
    [navigateRoute]
  );

  const handleCopyGroupList = useCallback(
    (group: AssignedSchoolGroup) => {
      const text = `${group.name} (${group.schedule}): ${group.students.join(', ')}`;
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      triggerDemoToast(
        'Lista copiada',
        `${pluralizeEs(group.students.length, 'alumno copiado', 'alumnos copiados')} al portapapeles.`,
        'success'
      );
    },
    [triggerDemoToast]
  );

  const handleCopyMatchLink = useCallback(
    (matchId: string) => {
      const url =
        typeof window !== 'undefined'
          ? `${window.location.origin}${buildCoachRoutePath(coachBasePath, { view: 'match_detail', id: matchId })}`
          : '';
      if (url && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(url).catch(() => {});
      }
      triggerDemoToast('Enlace copiado', 'Puedes compartir esta partida con tus alumnos.', 'success');
    },
    [coachBasePath, triggerDemoToast]
  );

  // Academy Director handlers
  const handleOpenAcademyPublicWeb = useCallback(() => {
    navigateToEntityWeb(currentTenant.slug);
  }, [navigateToEntityWeb, currentTenant.slug]);

  const handleCopyAcademyWebLink = useCallback(() => {
    const url =
      typeof window !== 'undefined'
        ? `${window.location.origin}/p/${currentTenant.slug}`
        : `https://setmio.app/p/${currentTenant.slug}`;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    triggerDemoToast(
      'Enlace copiado',
      'Ya puedes compartir la web de la academia con alumnos y familias.',
      'success'
    );
  }, [currentTenant.slug, triggerDemoToast]);

  const handleSaveAcademyTenant = useCallback(
    (updates: Partial<Tenant>) => {
      updateCurrentTenant(updates);
      triggerDemoToast(
        'Web actualizada',
        'Los cambios de la web de la academia se han publicado con los datos del panel.',
        'success'
      );
    },
    [updateCurrentTenant, triggerDemoToast]
  );

  const handleMarkFeePaid = useCallback(
    (recordId: string) => {
      const todayIso = getTodayIso();
      updateDirectorExtras((prev) => ({
        ...prev,
        feeRecords: prev.feeRecords.map((r) =>
          r.id === recordId ? { ...r, status: 'paid', paidDate: todayIso } : r
        ),
      }));
      triggerDemoToast('Cuota cobrada', 'El pago ha quedado registrado en la lista mensual.', 'success');
    },
    [updateDirectorExtras, triggerDemoToast]
  );

  const handleSendFeeReminder = useCallback(
    (record: AcademyFeeRecord) => {
      const todayIso = getTodayIso();
      const effectiveStatus = resolveEffectiveFeeStatus(record, todayIso);
      const guardian = directorExtras.guardiansByStudentId[record.studentId];
      const targetName =
        guardian?.isMinor && guardian.guardianName ? guardian.guardianName : record.studentName;
      updateDirectorExtras((prev) => ({
        ...prev,
        feeRecords: prev.feeRecords.map((r) =>
          r.id === record.id
            ? {
                ...r,
                status: effectiveStatus,
                lastReminderAt: todayIso,
                remindersCount: (r.remindersCount || 0) + 1,
              }
            : r
        ),
      }));
      triggerDemoToast(
        effectiveStatus === 'overdue'
          ? 'Recordatorio de impago enviado'
          : 'Recordatorio de cuota enviado',
        `Aviso de cuota (${record.amount} € · ${record.periodLabel}) enviado a ${targetName}.`,
        'info'
      );
    },
    [directorExtras.guardiansByStudentId, updateDirectorExtras, triggerDemoToast]
  );

  const handleSubmitVenue = useCallback(
    (savedVenue: AcademyVenue, isEdit: boolean) => {
      setVenues((prev) =>
        isEdit
          ? prev.map((v) => (v.id === savedVenue.id ? savedVenue : v))
          : [...prev, savedVenue]
      );
      const nextStatus = defaultCourtStatusForVenueType(savedVenue.type);
      if (isEdit) {
        setGroups((prev) =>
          prev.map((g) => {
            if (g.venueId !== savedVenue.id) return g;
            return {
              ...g,
              courtStatus: savedVenue.type === 'external_manual' ? g.courtStatus || 'pending_court' : 'confirmed',
            };
          })
        );
        setSessions((prev) =>
          prev.map((s) => {
            if (s.venueId !== savedVenue.id) return s;
            return {
              ...s,
              courtStatus: savedVenue.type === 'external_manual' ? s.courtStatus || nextStatus : 'confirmed',
            };
          })
        );
      }
      triggerDemoToast(
        isEdit ? 'Sede actualizada' : 'Sede añadida',
        `${savedVenue.name} (${academyVenueTypeLabel(savedVenue.type)}) guardada y sincronizada.`,
        'success'
      );
      navigateRoute({ view: 'venue_detail', id: savedVenue.id }, { replace: true });
    },
    [navigateRoute, triggerDemoToast]
  );

  const handleDeleteVenue = useCallback(
    (venueId: string) => {
      const linkedGroups = groups.filter(
        (g) => resolveAcademyVenueForEntity(g, venues)?.id === venueId
      );
      if (linkedGroups.length > 0) {
        triggerDemoToast(
          'No se puede eliminar',
          `Esta sede tiene ${linkedGroups.length} ${linkedGroups.length === 1 ? 'grupo asignado' : 'grupos asignados'}. Reasígnalos antes.`,
          'warning'
        );
        return;
      }
      setVenues((prev) => prev.filter((v) => v.id !== venueId));
      triggerDemoToast('Sede eliminada', 'La sede se ha retirado del listado.', 'info');
      navigateRoute({ view: 'venues' }, { replace: true });
    },
    [groups, venues, navigateRoute, triggerDemoToast]
  );

  const handleToggleGroupCourtStatus = useCallback(
    (group: AssignedSchoolGroup) => {
      const venue = resolveAcademyVenueForEntity(group, venues);
      const current = resolveAcademyCourtStatus(group, venue);
      const next: 'confirmed' | 'pending_court' =
        current === 'confirmed' ? 'pending_court' : 'confirmed';
      setGroups((prev) =>
        prev.map((g) => (g.id === group.id ? { ...g, courtStatus: next } : g))
      );
      setSessions((prev) =>
        prev.map((s) => (s.groupId === group.id ? { ...s, courtStatus: next } : s))
      );
      triggerDemoToast(
        academyCourtStatusLabel(next),
        `Estado de pista de ${group.name} actualizado en clases y web.`,
        'success'
      );
    },
    [venues, triggerDemoToast]
  );

  const handleSaveAcademySettings = useCallback(
    (next: AcademyDirectorSettings) => {
      updateDirectorExtras((prev) => ({ ...prev, settings: next }));
      triggerDemoToast(
        'Ajustes guardados',
        'La configuración operativa de la academia se ha actualizado.',
        'success'
      );
    },
    [updateDirectorExtras, triggerDemoToast]
  );

  const handleSubmitNewStudent = useCallback(
    (payload: {
      student: ClubCoachStudent;
      groupId: string | null;
      addToWaitlistIfFull: boolean;
      initialFeeStatus: AcademyFeeStatus;
    }) => {
      const { student, groupId, addToWaitlistIfFull, initialFeeStatus } = payload;
      const targetGroup = groupId ? (groups as AcademyGroup[]).find((g) => g.id === groupId) : null;
      const isFull = targetGroup ? targetGroup.students.length >= targetGroup.maxStudents : false;

      const enrichedStudent: ClubCoachStudent = {
        ...student,
        coachIds:
          targetGroup && !isFull
            ? Array.from(new Set([...(student.coachIds || []), targetGroup.coachId]))
            : student.coachIds?.length
              ? student.coachIds
              : [ACADEMY_DEFAULT_DIRECTOR_ID],
      };

      setStudents((prev) => [enrichedStudent, ...prev]);

      const m0 = getRelativeMonthMeta(0);
      const periodLabel = `${capitalizeLabel(m0.monthNameEs)} ${m0.year}`;

      if (targetGroup && !isFull) {
        setGroups((prev) => {
          const next = prev.map((g) => {
            if (g.id !== targetGroup.id) return g;
            const nextStudents = g.students.includes(enrichedStudent.name)
              ? g.students
              : [...g.students, enrichedStudent.name];
            return { ...g, students: nextStudents, currentStudents: nextStudents.length };
          });
          if (isAcademy) {
            setSchedulesByCoach(
              deriveAcademySchedulesFromGroups(next as AcademyGroup[], ACADEMY_ELITE_MONITORS)
            );
          }
          return next;
        });
      }

      updateDirectorExtras((prev) => {
        const nextGuardians = enrichedStudent.isMinor
          ? {
              ...prev.guardiansByStudentId,
              [enrichedStudent.id]: {
                isMinor: true,
                birthDate: enrichedStudent.birthDate,
                guardianName: enrichedStudent.guardianName,
                guardianRelation: enrichedStudent.guardianRelation,
                guardianPhone: enrichedStudent.guardianPhone,
                guardianEmail: enrichedStudent.guardianEmail,
              },
            }
          : prev.guardiansByStudentId;

        const nextWaitlist =
          targetGroup && isFull && addToWaitlistIfFull
            ? [
                ...prev.waitlist,
                {
                  id: `wl-${Date.now()}`,
                  groupId: targetGroup.id,
                  studentName: enrichedStudent.name,
                  level: enrichedStudent.level,
                  phone: enrichedStudent.phone,
                  email: enrichedStudent.email || '',
                  isMinor: Boolean(enrichedStudent.isMinor),
                  guardianName: enrichedStudent.guardianName,
                  guardianPhone: enrichedStudent.guardianPhone,
                  createdAt: new Date().toISOString(),
                  notes: 'Alta desde formulario de alumno (grupo completo)',
                },
              ]
            : prev.waitlist;

        const nextFees: AcademyFeeRecord[] =
          targetGroup && !isFull && typeof targetGroup.monthlyFee === 'number'
            ? [
                normalizeFeeRecord({
                  id: `fee-${m0.isoPrefix}-${enrichedStudent.id}`,
                  studentId: enrichedStudent.id,
                  studentName: enrichedStudent.name,
                  groupId: targetGroup.id,
                  groupName: targetGroup.name,
                  monthKey: m0.isoPrefix,
                  periodLabel,
                  amount: targetGroup.monthlyFee,
                  status: initialFeeStatus,
                  dueDate: `${m0.isoPrefix}-05`,
                  paidDate: initialFeeStatus === 'paid' ? getTodayIso() : undefined,
                  method: 'Domiciliación bancaria',
                  remindersCount: 0,
                }),
                ...prev.feeRecords,
              ]
            : prev.feeRecords;

        return {
          ...prev,
          guardiansByStudentId: nextGuardians,
          waitlist: nextWaitlist,
          feeRecords: nextFees,
        };
      });

      if (targetGroup && isFull && addToWaitlistIfFull) {
        triggerDemoToast(
          'Registrado en lista de espera',
          `${enrichedStudent.name} ha sido añadido por orden de llegada a ${targetGroup.name}.`,
          'info'
        );
      } else {
        triggerDemoToast(
          'Alumno dado de alta',
          targetGroup
            ? `${enrichedStudent.name} matriculado en ${targetGroup.name}.`
            : `${enrichedStudent.name} añadido al directorio de alumnos.`,
          'success'
        );
      }
      navigateRoute({ view: 'student_detail', id: enrichedStudent.id }, { clearOrigin: false, replace: true });
    },
    [groups, isAcademy, updateDirectorExtras, triggerDemoToast, navigateRoute]
  );

  const handleSubmitGroup = useCallback(
    (savedGroup: AcademyGroup, isEdit: boolean) => {
      const nextGroups = isEdit
        ? (groups as AcademyGroup[]).map((g) => (g.id === savedGroup.id ? savedGroup : g))
        : [savedGroup, ...(groups as AcademyGroup[])];

      setGroups(nextGroups);
      if (isAcademy) {
        setSchedulesByCoach(deriveAcademySchedulesFromGroups(nextGroups, ACADEMY_ELITE_MONITORS));
      }

      // Keep student coachIds aligned with assigned group members
      setStudents((prev) =>
        prev.map((st) => {
          const isInGroup = savedGroup.students.includes(st.name);
          if (!isInGroup) return st;
          if (st.coachIds.includes(savedGroup.coachId)) return st;
          return { ...st, coachIds: [...st.coachIds, savedGroup.coachId] };
        })
      );

      // Update current-month unpaid fee records if group name or fee changed
      if (isEdit && typeof savedGroup.monthlyFee === 'number') {
        const currentMonth = getRelativeMonthMeta(0).isoPrefix;
        updateDirectorExtras((prev) => ({
          ...prev,
          feeRecords: prev.feeRecords.map((r) =>
            r.groupId === savedGroup.id && r.monthKey === currentMonth && r.status !== 'paid'
              ? { ...r, groupName: savedGroup.name, amount: savedGroup.monthlyFee! }
              : r
          ),
        }));
      }

      triggerDemoToast(
        isEdit ? 'Grupo actualizado' : 'Grupo creado',
        `${savedGroup.name} guardado y sincronizado con horarios y web.`,
        'success'
      );
      navigateRoute({ view: 'group_detail', id: savedGroup.id }, { replace: true });
    },
    [groups, isAcademy, updateDirectorExtras, triggerDemoToast, navigateRoute]
  );

  const handleAddWaitlistEntry = useCallback(
    (entry: Omit<AcademyWaitlistEntry, 'id' | 'createdAt'>) => {
      const newEntry: AcademyWaitlistEntry = {
        ...entry,
        id: `wl-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      updateDirectorExtras((prev) => ({
        ...prev,
        waitlist: [...prev.waitlist, newEntry],
      }));
      triggerDemoToast(
        'Añadido a lista de espera',
        `${newEntry.studentName} queda en espera por orden de llegada.`,
        'success'
      );
    },
    [updateDirectorExtras, triggerDemoToast]
  );

  const handlePromoteWaitlistEntry = useCallback(
    (entry: AcademyWaitlistEntry) => {
      const targetGroup = (groups as AcademyGroup[]).find((g) => g.id === entry.groupId);
      if (!targetGroup) return;
      if (targetGroup.students.length >= targetGroup.maxStudents) {
        triggerDemoToast(
          'Grupo completo',
          'Libera una plaza o amplía la capacidad antes de promover desde lista de espera.',
          'warning'
        );
        return;
      }

      const existingStudent = students.find(
        (s) => s.name.toLowerCase() === entry.studentName.toLowerCase()
      );
      const studentId =
        existingStudent?.id ||
        entry.studentName
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') ||
        `alumno-${Date.now()}`;

      if (!existingStudent) {
        setStudents((prev) => [
          {
            id: studentId,
            name: entry.studentName,
            level: entry.level,
            hand: 'Diestro/a',
            position: 'Drive',
            phone: entry.phone,
            email: entry.email || `${studentId}@academiapadelelite.es`,
            sessionsCount: 0,
            notes: entry.notes || 'Promovido desde lista de espera.',
            coachIds: [targetGroup.coachId],
            isMinor: entry.isMinor,
            guardianName: entry.guardianName,
            guardianPhone: entry.guardianPhone,
          },
          ...prev,
        ]);
      }

      const nextGroups = (groups as AcademyGroup[]).map((g) => {
        if (g.id !== targetGroup.id) return g;
        const nextStudents = g.students.includes(entry.studentName)
          ? g.students
          : [...g.students, entry.studentName];
        return { ...g, students: nextStudents, currentStudents: nextStudents.length };
      });
      setGroups(nextGroups);
      if (isAcademy) {
        setSchedulesByCoach(deriveAcademySchedulesFromGroups(nextGroups, ACADEMY_ELITE_MONITORS));
      }

      const m0 = getRelativeMonthMeta(0);
      const promotedPeriodLabel = `${capitalizeLabel(m0.monthNameEs)} ${m0.year}`;
      updateDirectorExtras((prev) => ({
        ...prev,
        waitlist: prev.waitlist.filter((w) => w.id !== entry.id),
        guardiansByStudentId: entry.isMinor
          ? {
              ...prev.guardiansByStudentId,
              [studentId]: {
                isMinor: true,
                guardianName: entry.guardianName,
                guardianPhone: entry.guardianPhone,
              },
            }
          : prev.guardiansByStudentId,
        feeRecords:
          typeof targetGroup.monthlyFee === 'number' &&
          !prev.feeRecords.some((r) => r.studentId === studentId && r.monthKey === m0.isoPrefix)
            ? [
                {
                  id: `fee-${m0.isoPrefix}-${studentId}`,
                  studentId,
                  studentName: entry.studentName,
                  groupId: targetGroup.id,
                  groupName: targetGroup.name,
                  monthKey: m0.isoPrefix,
                  periodLabel: promotedPeriodLabel,
                  amount: targetGroup.monthlyFee,
                  status: 'pending',
                  dueDate: `${m0.isoPrefix}-05`,
                  method: 'Domiciliación bancaria',
                  remindersCount: 0,
                },
                ...prev.feeRecords,
              ]
            : prev.feeRecords,
      }));

      triggerDemoToast(
        'Plaza asignada',
        `${entry.studentName} ha pasado de la lista de espera a ${targetGroup.name}.`,
        'success'
      );
    },
    [groups, students, isAcademy, updateDirectorExtras, triggerDemoToast]
  );

  const handleRemoveWaitlistEntry = useCallback(
    (entryId: string) => {
      updateDirectorExtras((prev) => ({
        ...prev,
        waitlist: prev.waitlist.filter((w) => w.id !== entryId),
      }));
      triggerDemoToast('Eliminado de espera', 'La solicitud ha sido retirada de la lista de espera.', 'info');
    },
    [updateDirectorExtras, triggerDemoToast]
  );

  // Effective monitor filter: professor ALWAYS sees only their own coachId
  const effectiveMonitorFilter = isDirectorView ? selectedMonitorId : defaultCoachId;

  const scopedSessions = useMemo(
    () =>
      effectiveMonitorFilter === 'all'
        ? sessions
        : sessions.filter((s) => s.coachId === effectiveMonitorFilter),
    [sessions, effectiveMonitorFilter]
  );

  const scopedGroups = useMemo(
    () =>
      effectiveMonitorFilter === 'all'
        ? groups
        : groups.filter((g) => g.coachId === effectiveMonitorFilter),
    [groups, effectiveMonitorFilter]
  );

  const scopedStudents = useMemo(() => {
    const base =
      effectiveMonitorFilter === 'all'
        ? students
        : students.filter((st) => st.coachIds.includes(effectiveMonitorFilter));
    if (isAcademy && isDirectorView) {
      return base.map((st) => enrichStudentWithGuardian(st, directorExtras.guardiansByStudentId));
    }
    return base;
  }, [students, effectiveMonitorFilter, isAcademy, isDirectorView, directorExtras.guardiansByStudentId]);

  const currentMonthFeeTotals = useMemo(
    () => computeMonthlyFeeTotals(directorExtras.feeRecords, getRelativeMonthMeta(0).isoPrefix),
    [directorExtras.feeRecords]
  );

  const scopedPayrolls = useMemo(() => {
    const base =
      effectiveMonitorFilter === 'all'
        ? payrolls
        : payrolls.filter((p) => p.coachId === effectiveMonitorFilter);
    return [...base].sort((a, b) => b.periodSortKey.localeCompare(a.periodSortKey));
  }, [payrolls, effectiveMonitorFilter]);

  const visiblePayrolls = useMemo(() => {
    if (payrollFilter === 'all') return scopedPayrolls;
    return scopedPayrolls.filter((p) => p.status === payrollFilter);
  }, [scopedPayrolls, payrollFilter]);

  const payrollSummary = useMemo(() => {
    let totalNet = 0;
    let paidNet = 0;
    let pendingNet = 0;
    let paidCount = 0;
    let pendingCount = 0;
    for (const p of visiblePayrolls) {
      const { net } = computePayrollTotals(p);
      totalNet += net;
      if (p.status === 'paid') {
        paidNet += net;
        paidCount += 1;
      } else {
        pendingNet += net;
        pendingCount += 1;
      }
    }
    return {
      totalNet: roundCurrency(totalNet),
      paidNet: roundCurrency(paidNet),
      pendingNet: roundCurrency(pendingNet),
      paidCount,
      pendingCount,
    };
  }, [visiblePayrolls]);

  // Derived metrics (strictly computed from visible scoped lists)
  const completedCount = useMemo(
    () => scopedSessions.filter((s) => s.status === 'completed').length,
    [scopedSessions]
  );
  const completedPercent = useMemo(
    () => (scopedSessions.length > 0 ? Math.round((completedCount / scopedSessions.length) * 100) : 0),
    [completedCount, scopedSessions.length]
  );
  const coursesCount = useMemo(
    () => scopedSessions.filter((s) => s.type === 'group_monthly' && s.status !== 'completed').length,
    [scopedSessions]
  );
  const singleClassesCount = useMemo(
    () => scopedSessions.filter((s) => s.type !== 'group_monthly' && s.status !== 'completed').length,
    [scopedSessions]
  );
  const todaySessions = useMemo(
    () =>
      scopedSessions
        .filter((s) => isSessionToday(s.date))
        .sort((a, b) => sessionSortKey(a).localeCompare(sessionSortKey(b))),
    [scopedSessions]
  );
  const nextUpcomingSession = useMemo(() => {
    const upcoming = scopedSessions
      .filter((s) => s.status !== 'completed' && !isSessionPast(s))
      .sort((a, b) => sessionSortKey(a).localeCompare(sessionSortKey(b)));
    return upcoming[0] || null;
  }, [scopedSessions]);

  const visibleSessions = useMemo(() => {
    return [...scopedSessions]
      .filter((s) => {
        if (agendaFilter === 'history') return s.status === 'completed';
        if (agendaFilter === 'courses') return s.type === 'group_monthly' && s.status !== 'completed';
        if (agendaFilter === 'classes') return s.type !== 'group_monthly' && s.status !== 'completed';
        return true;
      })
      .sort((a, b) => sessionSortKey(a).localeCompare(sessionSortKey(b)));
  }, [scopedSessions, agendaFilter]);

  const filteredStudents = useMemo(() => {
    const q = searchStudent.trim().toLowerCase();
    return scopedStudents.filter((s) => {
      if (isAcademy && isDirectorView && studentFilter !== 'all') {
        if (studentFilter === 'minors' && !s.isMinor) return false;
        if (studentFilter === 'paid' || studentFilter === 'pending_overdue') {
          const feeInfo = deriveStudentFeeStatus(directorExtras.feeRecords, s.id);
          if (studentFilter === 'paid' && feeInfo.status !== 'paid') return false;
          if (
            studentFilter === 'pending_overdue' &&
            feeInfo.status !== 'pending' &&
            feeInfo.status !== 'overdue'
          ) {
            return false;
          }
        }
      }
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.notes.toLowerCase().includes(q) ||
        (s.guardianName || '').toLowerCase().includes(q)
      );
    });
  }, [scopedStudents, searchStudent, isAcademy, isDirectorView, studentFilter, directorExtras.feeRecords]);

  const clubMatches = useMemo(
    () => openMatches.filter((m) => m.status !== 'canceled').slice(0, 12),
    [openMatches]
  );

  const totalGroupSpots = useMemo(
    () => scopedGroups.reduce((acc, g) => acc + g.maxStudents, 0),
    [scopedGroups]
  );
  const occupiedGroupSpots = useMemo(
    () => scopedGroups.reduce((acc, g) => acc + g.currentStudents, 0),
    [scopedGroups]
  );

  const calendarDays = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of scopedSessions) {
      const iso = normalizeSessionDateForInput(s.date);
      if (!map.has(iso)) {
        map.set(iso, formatSessionDate(s.date));
      }
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([iso, label]) => ({ iso, label }));
  }, [scopedSessions]);

  const calendarGroupedSessions = useMemo(() => {
    const filtered =
      calendarDayFilter === 'all'
        ? scopedSessions
        : scopedSessions.filter((s) => normalizeSessionDateForInput(s.date) === calendarDayFilter);
    const groupsMap = new Map<string, { iso: string; label: string; items: ClubCoachSession[] }>();
    for (const s of [...filtered].sort((a, b) => sessionSortKey(a).localeCompare(sessionSortKey(b)))) {
      const iso = normalizeSessionDateForInput(s.date);
      const existing = groupsMap.get(iso);
      if (existing) {
        existing.items.push(s);
      } else {
        groupsMap.set(iso, { iso, label: formatSessionDate(s.date), items: [s] });
      }
    }
    return Array.from(groupsMap.values()).sort((a, b) => a.iso.localeCompare(b.iso));
  }, [scopedSessions, calendarDayFilter]);

  const monitorCards = useMemo(() => {
    return activeMonitors.map((m) => {
      const monGroups = groups.filter((g) => g.coachId === m.id);
      const monStudents = students.filter((st) => st.coachIds.includes(m.id));
      const monSessions = sessions.filter((s) => s.coachId === m.id);
      const monPayrolls = payrolls.filter((p) => p.coachId === m.id);
      const netTotal = roundCurrency(
        monPayrolls.reduce((acc, p) => acc + computePayrollTotals(p).net, 0)
      );
      const monSchedule = schedulesByCoach[m.id] || defaultWeeklySchedule;
      const activeDays = monSchedule.filter((d) => d.active).length;
      return {
        monitor: m,
        groupsCount: monGroups.length,
        studentsCount: monStudents.length,
        sessionsCount: monSessions.length,
        netTotal,
        activeDays,
      };
    });
  }, [activeMonitors, defaultWeeklySchedule, groups, students, sessions, payrolls, schedulesByCoach]);

  const activeNavTab = getActiveNavTabForRoute(route);

  const dockItems: {
    id: ClubCoachNavTab;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }[] =
    isAcademy && isDirectorView
      ? [
          { id: 'home', label: 'Inicio', icon: Home },
          { id: 'calendar', label: 'Calendario', icon: CalendarDays },
          { id: 'groups', label: 'Grupos', icon: GraduationCap },
          { id: 'students', label: 'Alumnos', icon: Users },
          { id: 'more', label: 'Más', icon: MoreHorizontal },
        ]
      : isDirectorView
        ? [
            { id: 'home', label: 'Inicio', icon: Home },
            { id: 'calendar', label: 'Calendario', icon: CalendarDays },
            { id: 'groups', label: 'Grupos', icon: GraduationCap },
            { id: 'students', label: 'Alumnos', icon: Users },
            { id: 'monitors', label: 'Monitores', icon: UserCheck },
          ]
        : isAcademy
          ? [
              { id: 'home', label: 'Inicio', icon: Home },
              { id: 'calendar', label: 'Calendario', icon: CalendarDays },
              { id: 'groups', label: 'Grupos', icon: GraduationCap },
              { id: 'students', label: 'Alumnos', icon: Users },
              { id: 'availability', label: 'Horarios', icon: Clock },
            ]
          : [
              { id: 'home', label: 'Inicio', icon: Home },
              { id: 'agenda', label: 'Agenda', icon: Calendar },
              { id: 'groups', label: 'Grupos', icon: GraduationCap },
              { id: 'students', label: 'Alumnos', icon: Users },
              { id: 'matches', label: 'Partidas', icon: Trophy },
            ];

  const desktopTabs: {
    id: ClubCoachNavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] =
    isAcademy && isDirectorView
      ? [
          { id: 'home', label: 'Inicio', icon: Home },
          { id: 'calendar', label: 'Calendario de clases', icon: CalendarDays },
          { id: 'agenda', label: 'Clases', icon: Calendar },
          { id: 'groups', label: 'Grupos de escuela', icon: GraduationCap },
          { id: 'students', label: 'Alumnos', icon: Users },
          { id: 'fees', label: 'Cuotas', icon: Receipt },
          { id: 'monitors', label: 'Monitores', icon: UserCheck },
          { id: 'more', label: 'Más', icon: MoreHorizontal },
        ]
      : isDirectorView
        ? [
            { id: 'home', label: 'Inicio', icon: Home },
            { id: 'calendar', label: 'Calendario de clases', icon: CalendarDays },
            { id: 'agenda', label: 'Clases', icon: Calendar },
            { id: 'groups', label: 'Grupos de escuela', icon: GraduationCap },
            { id: 'students', label: 'Alumnos', icon: Users },
            { id: 'monitors', label: 'Monitores', icon: UserCheck },
            { id: 'payrolls', label: 'Nóminas', icon: Banknote },
            { id: 'availability', label: 'Horarios', icon: Clock },
          ]
        : isAcademy
          ? [
              { id: 'home', label: 'Inicio', icon: Home },
              { id: 'calendar', label: 'Calendario de clases', icon: CalendarDays },
              { id: 'agenda', label: 'Clases', icon: Calendar },
              { id: 'groups', label: 'Grupos de escuela', icon: GraduationCap },
              { id: 'students', label: 'Alumnos', icon: Users },
              { id: 'payrolls', label: 'Nóminas', icon: Banknote },
              { id: 'availability', label: 'Horarios', icon: Clock },
            ]
          : [
              { id: 'home', label: 'Inicio', icon: Home },
              { id: 'agenda', label: 'Agenda y clases', icon: Calendar },
              { id: 'groups', label: 'Grupos de escuela', icon: GraduationCap },
              { id: 'students', label: 'Alumnos', icon: Users },
              { id: 'matches', label: 'Partidas', icon: Trophy },
              { id: 'payrolls', label: 'Nóminas', icon: Banknote },
              { id: 'availability', label: 'Horarios', icon: Clock },
            ];

  const matchedDockIndex = activeNavTab
    ? dockItems.findIndex((i) => i.id === activeNavTab)
    : -1;
  const hasActiveDockItem = matchedDockIndex >= 0;
  const showCollapsedTitle = headerState.isTitleCollapsed && Boolean(headerState.stickyTitle);
  const hideHeaderBottomBorder = isSubPageWithBack && !showCollapsedTitle;

  const rawSelectedSession =
    route.view === 'session_detail' || route.view === 'edit_session'
      ? sessions.find((s) => s.id === route.id) || null
      : null;
  const selectedSession =
    rawSelectedSession && (isDirectorView || rawSelectedSession.coachId === defaultCoachId)
      ? rawSelectedSession
      : null;
  const sessionForbidden = Boolean(
    rawSelectedSession && !isDirectorView && rawSelectedSession.coachId !== defaultCoachId
  );

  const rawSelectedGroup =
    route.view === 'group_detail' || route.view === 'edit_group'
      ? groups.find((g) => g.id === route.id) || null
      : null;
  const selectedGroup =
    rawSelectedGroup && (isDirectorView || rawSelectedGroup.coachId === defaultCoachId)
      ? rawSelectedGroup
      : null;
  const groupForbidden = Boolean(
    rawSelectedGroup && !isDirectorView && rawSelectedGroup.coachId !== defaultCoachId
  );

  const rawSelectedStudent =
    route.view === 'student_detail'
      ? resolveAnyCoachStudent(route.id, students, customers, groups, openMatches)
      : null;
  const selectedStudent =
    rawSelectedStudent && (isDirectorView || rawSelectedStudent.coachIds.includes(defaultCoachId))
      ? isAcademy && isDirectorView
        ? enrichStudentWithGuardian(rawSelectedStudent, directorExtras.guardiansByStudentId)
        : rawSelectedStudent
      : null;
  const studentForbidden = Boolean(
    rawSelectedStudent &&
      !isDirectorView &&
      !rawSelectedStudent.coachIds.includes(defaultCoachId)
  );

  const selectedMonitor =
    route.view === 'monitor_detail' && isDirectorView
      ? activeMonitors.find((m) => m.id === route.id) || null
      : null;

  const selectedMatch =
    route.view === 'match_detail' && !isAcademy && !isDirectorView
      ? openMatches.find((m) => m.id === route.id) || null
      : null;

  const rawSelectedPayroll =
    route.view === 'payroll_detail'
      ? payrolls.find((p) => p.id === route.id) || null
      : null;
  const selectedPayroll =
    rawSelectedPayroll && (isDirectorView || rawSelectedPayroll.coachId === defaultCoachId)
      ? rawSelectedPayroll
      : null;
  const payrollForbidden = Boolean(
    rawSelectedPayroll && !isDirectorView && rawSelectedPayroll.coachId !== defaultCoachId
  );

  const selectedVenue =
    (route.view === 'venue_detail' || route.view === 'edit_venue') && isAcademy && isDirectorView
      ? venues.find((v) => v.id === route.id) || null
      : null;

  const scopeLabel = isDirectorView ? 'Director de escuela' : 'Profesor';

  const handleFilterByMonitor = useCallback(
    (monitorId: string, target: 'calendar' | 'availability' | 'payrolls') => {
      setSelectedMonitorId(monitorId);
      navigateRoute({ view: target }, { pushOrigin: true });
    },
    [navigateRoute]
  );

  const renderMonitorSelector = () => {
    if (!isDirectorView) return null;
    return (
      <div
        data-director-monitor-selector="true"
        role="group"
        aria-label="Filtrar por monitor"
        className="flex flex-wrap items-center gap-1.5"
      >
        <button
          type="button"
          onClick={() => setSelectedMonitorId('all')}
          aria-pressed={selectedMonitorId === 'all'}
          className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer ${
            selectedMonitorId === 'all'
              ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
              : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
          }`}
        >
          Todos
        </button>
        {activeMonitors.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setSelectedMonitorId(m.id)}
            aria-pressed={selectedMonitorId === m.id}
            className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer ${
              selectedMonitorId === m.id
                ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
            }`}
          >
            {m.name}
          </button>
        ))}
      </div>
    );
  };

  return (
    <div
      className={`min-h-screen overflow-x-clip bg-[#F5F7F8] dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-slate-100 ${
        isFormView ? 'pb-10' : 'pb-[calc(6.75rem+env(safe-area-inset-bottom))] md:pb-10'
      } font-sans antialiased`}
    >
      {/* Barra superior idéntica al sistema maestro */}
      <header
        data-coach-header="true"
        className={`sticky top-0 z-40 flex h-14 min-h-14 py-1 w-full px-3.5 sm:px-6 items-center justify-between gap-2.5 bg-[#F5F7F8]/92 dark:bg-[#0B1A2D]/92 backdrop-blur-md border-b transition-[border-color] duration-200 shrink-0 ${
          hideHeaderBottomBorder
            ? 'border-transparent'
            : 'border-[#E5E7EB]/85 dark:border-[#1A314D]'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1 min-h-10">
          {isSubPageWithBack ? (
            <div className="relative flex items-center gap-2.5 min-w-0 flex-1 min-h-10">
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
                  {(headerState.stickyAvatarUrl || headerState.stickyAvatarInitials) && (
                    <div
                      data-coach-header-avatar="true"
                      aria-hidden="true"
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden border border-[#E5E7EB] dark:border-[#1A314D] bg-[#0B1A2D] dark:bg-[#0E2239] flex items-center justify-center shrink-0"
                    >
                      {headerState.stickyAvatarUrl && !stickyImgError ? (
                        <img
                          src={headerState.stickyAvatarUrl}
                          alt=""
                          referrerPolicy="no-referrer"
                          onError={() => setStickyImgError(true)}
                          className="w-full h-full object-cover block"
                        />
                      ) : (
                        <span className="text-[11px] font-extrabold tracking-tight text-white dark:text-[#B7F229] select-none">
                          {headerState.stickyAvatarInitials}
                        </span>
                      )}
                    </div>
                  )}
                  <span className="text-[13px] sm:text-[14.5px] leading-[1.15] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white line-clamp-2 break-words">
                    {headerState.stickyTitle}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="relative flex items-center min-w-0 h-10 flex-1 overflow-hidden">
              {!showCollapsedTitle ? (
                <button
                  key="coach-header-logo"
                  type="button"
                  onClick={() => navigateTab('home')}
                  className="inline-flex min-w-0 max-w-[140px] sm:max-w-[170px] items-center rounded-md p-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B7F229] cursor-pointer animate-in fade-in duration-150 motion-reduce:animate-none"
                  title="Ir a inicio"
                  aria-label="Ir a inicio"
                >
                  <SetmioLogo variant="horizontal" size="md" className="max-w-full" />
                </button>
              ) : (
                <div
                  key={`coach-header-title-${route.view}`}
                  className="inline-flex items-center min-w-0 w-full animate-in fade-in duration-150 motion-reduce:animate-none"
                >
                  <span className="block w-full text-[15.5px] leading-tight font-extrabold text-[#0B1A2D] dark:text-white tracking-tight truncate whitespace-nowrap">
                    {headerState.stickyTitle}
                  </span>
                </div>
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
        {/* Navegación SOLO en escritorio/tablet (en listas e inicio) */}
        {!isDetailOrFormView && (
          <nav
            aria-label={isDirectorView ? 'Páginas del director de escuela' : 'Páginas del profesor'}
            className="hidden md:block"
          >
            <div className={ADMIN_TABS_TRACK}>
              {desktopTabs.map(({ id, label, icon: Icon }) => {
                const href = buildCoachRoutePath(coachBasePath, { view: id });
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
                    <span>{label}</span>
                  </a>
                );
              })}
            </div>
          </nav>
        )}

        {/* ==================================================================
            INICIO (/profesor o /director)
            ================================================================== */}
        {route.view === 'home' && (
          <section
            data-coach-page="home"
            className="max-w-5xl mx-auto space-y-7 sm:space-y-8 animate-in fade-in duration-150 motion-reduce:animate-none"
          >
            {/* 1. Saludo (+ filtro de monitor solo en vista Director) */}
            <header className="space-y-3.5">
              <div
                ref={titleSentinelRef}
                className="flex items-start justify-between gap-3 min-w-0"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400 break-words">
                    {currentTenant.name} · {scopeLabel}
                  </p>
                  <h1 className="text-[26px] sm:text-[30px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                    Hola, {coachFirstName}
                  </h1>
                </div>
                {!isDirectorView && (
                  <button
                    type="button"
                    onClick={() => openDetail({ view: 'profile' })}
                    className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full overflow-hidden bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-white inline-flex items-center justify-center shrink-0 transition cursor-pointer active:scale-95"
                    title="Mi perfil"
                    aria-label="Mi perfil"
                  >
                    {coachAvatarUrl ? (
                      <img
                        src={coachAvatarUrl}
                        alt={coachDisplayName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover block"
                      />
                    ) : (
                      <span className="text-sm font-extrabold text-[#B7F229]">
                        {getInitials(coachDisplayName)}
                      </span>
                    )}
                  </button>
                )}
              </div>

              {renderMonitorSelector()}
            </header>

            {/* 2. Accesos rápidos (una sola primaria lima también en oscuro) */}
            <section className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => openCreateFormWithDraft()}
                  className="w-full min-h-[48px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#B7F229] hover:brightness-95 active:scale-[0.98] text-[#0B1A2D] font-bold text-[14px] shadow-2xs border border-[#B7F229] transition cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4 stroke-[2.2] shrink-0" />
                  <span>Nueva clase</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigateTab(isDirectorView ? 'agenda' : isAcademy ? 'calendar' : 'agenda')
                  }
                  className="w-full min-h-[48px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#0E2239] dark:hover:bg-[#132A45] active:scale-[0.98] text-white font-bold text-[14px] shadow-2xs border border-[#0B1A2D] dark:border-[#1A314D] transition cursor-pointer whitespace-nowrap"
                >
                  {!isDirectorView && isAcademy ? (
                    <>
                      <CalendarDays className="w-4 h-4 text-[#B7F229] shrink-0" />
                      <span>Calendario</span>
                    </>
                  ) : isDirectorView ? (
                    <>
                      <Calendar className="w-4 h-4 text-[#B7F229] shrink-0" />
                      <span>Ver clases</span>
                    </>
                  ) : (
                    <>
                      <Calendar className="w-4 h-4 text-[#B7F229] shrink-0" />
                      <span>Ver agenda</span>
                    </>
                  )}
                </button>
              </div>

              <div
                className={
                  isAcademy && isDirectorView
                    ? 'grid grid-cols-5 gap-1.5 sm:gap-3 text-center pt-1'
                    : isDirectorView
                      ? 'grid grid-cols-2 gap-3 text-center pt-1 max-w-xs mx-auto'
                      : 'grid grid-cols-5 gap-1.5 sm:gap-3 text-center pt-1'
                }
              >
                {(isAcademy && isDirectorView
                  ? [
                      { id: 'fees' as const, label: 'Cuotas', icon: Receipt },
                      { id: 'web_editor' as const, label: 'Web', icon: Globe },
                      { id: 'payrolls' as const, label: 'Nóminas', icon: Banknote },
                      { id: 'availability' as const, label: 'Horarios', icon: Clock },
                      { id: 'more' as const, label: 'Más', icon: MoreHorizontal },
                    ]
                  : isDirectorView
                    ? [
                        { id: 'payrolls' as const, label: 'Nóminas', icon: Banknote },
                        { id: 'availability' as const, label: 'Horarios', icon: Clock },
                      ]
                    : isAcademy
                      ? [
                          { id: 'calendar' as const, label: 'Calendario', icon: CalendarDays },
                          { id: 'groups' as const, label: 'Grupos', icon: GraduationCap },
                          { id: 'students' as const, label: 'Alumnos', icon: Users },
                          { id: 'payrolls' as const, label: 'Nóminas', icon: Banknote },
                          { id: 'availability' as const, label: 'Horarios', icon: Clock },
                        ]
                      : [
                          { id: 'groups' as const, label: 'Grupos', icon: GraduationCap },
                          { id: 'students' as const, label: 'Alumnos', icon: Users },
                          { id: 'matches' as const, label: 'Partidas', icon: Trophy },
                          { id: 'payrolls' as const, label: 'Nóminas', icon: Banknote },
                          { id: 'availability' as const, label: 'Horarios', icon: Clock },
                        ]
                ).map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        item.id === 'availability' ||
                        item.id === 'payrolls' ||
                        item.id === 'fees' ||
                        item.id === 'web_editor'
                          ? navigateRoute({ view: item.id }, { pushOrigin: true })
                          : navigateTab(item.id)
                      }
                      className="flex flex-col items-center group cursor-pointer select-none min-h-[44px] min-w-0"
                    >
                      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/90 dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-100 transition-transform duration-200 group-active:scale-95 shadow-2xs">
                        <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                      </div>
                      <span className="text-[11.5px] sm:text-[12.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mt-1.5 tracking-tight whitespace-nowrap truncate max-w-full">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 3. Próxima clase destacada */}
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
                  Próxima clase
                </h2>
                <button
                  type="button"
                  onClick={() => navigateTab('agenda')}
                  className="text-[13px] font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:opacity-80 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Ver todas</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>

              {nextUpcomingSession ? (
                <button
                  type="button"
                  data-home-next-session={nextUpcomingSession.id}
                  onClick={() =>
                    openDetail({ view: 'session_detail', id: nextUpcomingSession.id })
                  }
                  className="w-full text-left rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] text-white p-5 shadow-[0_12px_28px_rgba(11,26,45,0.16)] hover:brightness-[1.03] active:scale-[0.99] transition cursor-pointer space-y-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="text-xs font-semibold text-[#B7F229] tabular-nums">
                        {sessionTypeLabel(nextUpcomingSession.type)} · {formatSessionDate(nextUpcomingSession.date)} · {nextUpcomingSession.time}
                      </div>
                      <h3 className="text-[19px] sm:text-[21px] font-extrabold leading-snug text-white break-words">
                        {nextUpcomingSession.studentName}
                      </h3>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-300 shrink-0 mt-1" />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-slate-200">
                    <span className="inline-flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#B7F229] shrink-0 mt-0.5" />
                      <span className="break-words">
                        {(() => {
                          if (!isAcademy) return nextUpcomingSession.courtName;
                          const v = resolveAcademyVenueForEntity(nextUpcomingSession, venues);
                          return v ? `${v.name} · ${nextUpcomingSession.courtName}` : nextUpcomingSession.courtName;
                        })()}
                      </span>
                    </span>
                    {isAcademy && (() => {
                      const v = resolveAcademyVenueForEntity(nextUpcomingSession, venues);
                      const status = resolveAcademyCourtStatus(nextUpcomingSession, v);
                      return (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                            status === 'confirmed'
                              ? 'bg-[#B7F229]/20 text-[#B7F229]'
                              : 'bg-amber-400/20 text-amber-200'
                          }`}
                        >
                          {academyCourtStatusLabel(status)}
                        </span>
                      );
                    })()}
                    <span className="tabular-nums text-slate-300">
                      {nextUpcomingSession.durationMinutes} min
                    </span>
                    {coachScope === 'director' && (
                      <span className="text-[#B7F229] font-semibold">
                        {resolveMonitorName(nextUpcomingSession.coachId)}
                      </span>
                    )}
                  </div>

                  <p className="text-[13px] text-slate-200/90 leading-relaxed pt-3 border-t border-white/12 break-words">
                    {nextUpcomingSession.focusTopic}
                  </p>
                </button>
              ) : (
                <div className={`${ADMIN_CARD_CLASS} p-5 text-center space-y-2.5`}>
                  <p className="text-sm text-[#64748B] dark:text-slate-400">
                    No hay próximas clases programadas para este filtro.
                  </p>
                </div>
              )}
            </section>

            {/* 4. Resumen derivado de las listas visibles */}
            <section className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
                  {coachScope === 'director' ? 'Resumen de la escuela' : 'Tu resumen'}
                </h2>
                <span className="text-[12.5px] font-medium text-[#64748B] dark:text-slate-400">
                  {coachScope === 'director'
                    ? selectedMonitorId === 'all'
                      ? `${activeMonitors.length} monitores`
                      : resolveMonitorName(selectedMonitorId)
                    : currentTenant.shortName}
                </span>
              </div>

              <div className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E5E7EB] dark:divide-[#1A314D]">
                  <button
                    type="button"
                    onClick={() => navigateTab('agenda')}
                    className="w-full px-4 py-4 sm:p-5 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer flex items-center justify-between gap-3 md:flex-col md:items-stretch"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                        Clases hoy
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums">
                        {pluralizeEs(todaySessions.filter((s) => s.status !== 'completed').length, 'pendiente', 'pendientes')}
                      </div>
                    </div>
                    <span
                      data-home-kpi="today-sessions"
                      className="text-[26px] leading-none font-extrabold tabular-nums text-[#0B1A2D] dark:text-white shrink-0"
                    >
                      {todaySessions.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateTab('agenda')}
                    className="w-full px-4 py-4 sm:p-5 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                          Impartidas
                        </div>
                        <div className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums">
                          {completedCount} de {pluralizeEs(scopedSessions.length, 'sesión', 'sesiones')}
                        </div>
                      </div>
                      <span
                        data-home-kpi="completed-percent"
                        className="text-[26px] leading-none font-extrabold tabular-nums text-[#0B1A2D] dark:text-white shrink-0"
                      >
                        {completedPercent}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#E5E7EB] dark:bg-white/12 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#B7F229] transition-all duration-300"
                        style={{ width: `${completedPercent}%` }}
                      />
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateTab('groups')}
                    className="w-full px-4 py-4 sm:p-5 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer flex items-center justify-between gap-3 md:flex-col md:items-stretch"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                        Grupos y alumnos
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums">
                        {pluralizeEs(scopedGroups.length, 'grupo', 'grupos')} · {pluralizeEs(scopedStudents.length, 'alumno', 'alumnos')}
                      </div>
                    </div>
                    <span
                      data-home-kpi="group-spots"
                      className="text-[26px] leading-none font-extrabold tabular-nums text-[#0B1A2D] dark:text-white shrink-0"
                    >
                      {occupiedGroupSpots}/{totalGroupSpots}
                    </span>
                  </button>
                </div>
              </div>
            </section>

            {/* 5. Agenda de hoy */}
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
                  Agenda de hoy
                </h2>
                <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                  {pluralizeEs(todaySessions.length, 'clase', 'clases')}
                </span>
              </div>

              {todaySessions.length === 0 ? (
                <div className={`${ADMIN_CARD_CLASS} p-6 text-center space-y-3`}>
                  <p className="text-sm text-[#64748B] dark:text-slate-400">
                    No hay clases programadas hoy para esta vista.
                  </p>
                  <button
                    type="button"
                    onClick={() => openCreateFormWithDraft()}
                    className={ADMIN_BTN_PRIMARY}
                  >
                    <Plus className="w-4 h-4" />
                    <span>Nueva clase</span>
                  </button>
                </div>
              ) : (
                <div className={ADMIN_DIVIDER_LIST_CLASS}>
                  {todaySessions.map((cls) => {
                    const isCompleted = cls.status === 'completed';
                    const avatar =
                      cls.type === 'individual'
                        ? resolvePlayerAvatarUrl(cls.studentName, undefined, customers)
                        : undefined;
                    return (
                      <button
                        key={cls.id}
                        type="button"
                        onClick={() => openDetail({ view: 'session_detail', id: cls.id })}
                        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer min-h-[68px]"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          {avatar ? (
                            <img
                              src={avatar}
                              alt={cls.studentName}
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-full object-cover border border-[#E5E7EB] dark:border-[#1A314D] shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] text-xs font-bold flex items-center justify-center shrink-0">
                              {cls.type === 'group_monthly' ? (
                                <GraduationCap className="w-5 h-5" />
                              ) : (
                                getInitials(cls.studentName)
                              )}
                            </div>
                          )}
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                              {cls.time} · {sessionTypeLabel(cls.type)}
                              {coachScope === 'director' ? ` · ${resolveMonitorName(cls.coachId)}` : ''}
                            </div>
                            <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white leading-snug break-words">
                              {cls.studentName}
                            </div>
                            <div className="text-xs text-[#64748B] dark:text-slate-400 break-words flex flex-wrap items-center gap-x-2 gap-y-1">
                              {(() => {
                                if (!isAcademy) return <span>{cls.courtName}</span>;
                                const v = resolveAcademyVenueForEntity(cls, venues);
                                const st = resolveAcademyCourtStatus(cls, v);
                                return (
                                  <>
                                    <span className="break-words">
                                      {v ? `${v.name} · ${cls.courtName}` : cls.courtName}
                                    </span>
                                    <span
                                      className={`font-bold ${
                                        st === 'confirmed'
                                          ? 'text-[#3F6212] dark:text-[#B7F229]'
                                          : 'text-amber-700 dark:text-amber-300'
                                      }`}
                                    >
                                      {academyCourtStatusLabel(st)}
                                    </span>
                                  </>
                                );
                              })()}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`text-[11px] font-bold ${
                              isCompleted
                                ? 'text-[#3F6212] dark:text-[#B7F229]'
                                : 'text-[#64748B] dark:text-slate-300'
                            }`}
                          >
                            {isCompleted ? 'Impartida' : 'Pendiente'}
                          </span>
                          <ChevronRight className="w-4 h-4 text-[#64748B]" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* 6. Grupos asignados (acceso directo a detalle de grupo) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
                  {coachScope === 'director' ? 'Grupos de la escuela' : 'Grupos asignados'}
                </h2>
                <button
                  type="button"
                  onClick={() => navigateTab('groups')}
                  className="text-[13px] font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:opacity-80 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Ver grupos</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {scopedGroups.map((grp) => (
                  <button
                    key={grp.id}
                    type="button"
                    onClick={() => openDetail({ view: 'group_detail', id: grp.id })}
                    className={`${ADMIN_CARD_CLASS} p-4 text-left hover:border-[#0B1A2D]/30 dark:hover:border-slate-500 active:scale-[0.99] transition cursor-pointer flex items-start justify-between gap-3`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                        {grp.type === 'course_monthly' ? 'Curso mensual' : 'Clase suelta'} · {grp.levelCategory}
                        {coachScope === 'director' ? ` · ${resolveMonitorName(grp.coachId)}` : ''}
                      </div>
                      <h3 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug break-words">
                        {grp.name}
                      </h3>
                      <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                        {formatAcademyDaysLabel(grp.days)} · {grp.schedule}
                      </div>
                      {isAcademy && (() => {
                        const v = resolveAcademyVenueForEntity(grp, venues);
                        const st = resolveAcademyCourtStatus(grp, v);
                        return (
                          <div className="text-[11.5px] text-[#64748B] dark:text-slate-400 break-words flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span>{v ? `${v.name} · ${grp.courtName}` : grp.courtName}</span>
                            <span
                              className={`font-bold ${
                                st === 'confirmed'
                                  ? 'text-[#3F6212] dark:text-[#B7F229]'
                                  : 'text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              {academyCourtStatusLabel(st)}
                            </span>
                          </div>
                        );
                      })()}
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="text-xs font-extrabold tabular-nums text-[#0B1A2D] dark:text-[#B7F229]">
                        {grp.currentStudents}/{grp.maxStudents}
                      </span>
                      {typeof grp.monthlyFee === 'number' && (
                        <span className="text-[11px] font-semibold tabular-nums text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                          {grp.monthlyFee} €/mes
                        </span>
                      )}
                      <ChevronRight className="w-4 h-4 text-[#64748B]" />
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </section>
        )}

        {/* ==================================================================
            CALENDARIO DE CLASES (/director/calendario o /profesor/calendario)
            ================================================================== */}
        {route.view === 'calendar' && (
          <section
            data-coach-page="calendar"
            className="space-y-4 animate-in fade-in duration-150 motion-reduce:animate-none"
          >
            <header className="space-y-3">
              <div ref={titleSentinelRef} className="flex items-end justify-between gap-3 min-w-0">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400">
                    {isDirectorView ? 'Escuela completa' : coachDisplayName} · {currentTenant.shortName}
                  </p>
                  <h1 className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                    Calendario de clases
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => openCreateFormWithDraft()}
                  className="min-h-[44px] px-4 rounded-full bg-[#B7F229] hover:brightness-95 active:scale-[0.98] text-[#0B1A2D] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Plus className="w-4 h-4 stroke-[2.2]" />
                  <span>Nueva clase</span>
                </button>
              </div>

              {renderMonitorSelector()}

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCalendarDayFilter('all')}
                  aria-pressed={calendarDayFilter === 'all'}
                  className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer ${
                    calendarDayFilter === 'all'
                      ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                      : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  Todos los días
                </button>
                {calendarDays.map((d) => (
                  <button
                    key={d.iso}
                    type="button"
                    onClick={() => setCalendarDayFilter(d.iso)}
                    aria-pressed={calendarDayFilter === d.iso}
                    className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      calendarDayFilter === d.iso
                        ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                        : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </header>

            {calendarGroupedSessions.length === 0 ? (
              <div className={`${ADMIN_CARD_CLASS} p-6 text-center text-sm text-[#64748B] dark:text-slate-400`}>
                No hay clases programadas para este filtro.
              </div>
            ) : (
              <div className="space-y-5">
                {calendarGroupedSessions.map((dayGroup) => (
                  <div key={dayGroup.iso} className="space-y-2">
                    <div className="flex items-baseline justify-between gap-2 px-1">
                      <h2 className="text-[16px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
                        {dayGroup.label}
                      </h2>
                      <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                        {pluralizeEs(dayGroup.items.length, 'clase', 'clases')}
                      </span>
                    </div>
                    <div className={ADMIN_DIVIDER_LIST_CLASS}>
                      {dayGroup.items.map((cls) => {
                        const isCompleted = cls.status === 'completed';
                        return (
                          <button
                            key={cls.id}
                            type="button"
                            onClick={() => openDetail({ view: 'session_detail', id: cls.id })}
                            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer min-h-[72px]"
                          >
                            <div className="flex items-start gap-3 min-w-0 flex-1">
                              <div className="w-12 rounded-xl bg-[#0B1A2D] dark:bg-[#132A45] text-white py-1.5 px-1 text-center shrink-0 mt-0.5 tabular-nums">
                                <div className="text-[12px] font-extrabold text-[#B7F229] leading-tight">
                                  {(cls.time.match(/(\d{1,2}:\d{2})/) || [''])[0]}
                                </div>
                                <div className="text-[10px] font-semibold text-slate-300 leading-tight mt-0.5">
                                  {cls.durationMinutes}m
                                </div>
                              </div>
                              <div className="min-w-0 flex-1 space-y-0.5">
                                <div className="text-[11.5px] font-semibold text-[#64748B] dark:text-slate-400">
                                  {sessionTypeLabel(cls.type)}
                                  {isDirectorView ? ` · ${resolveMonitorName(cls.coachId)}` : ''}
                                </div>
                                <h3 className="text-[14.5px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug break-words">
                                  {cls.studentName}
                                </h3>
                                <div className="text-xs text-[#64748B] dark:text-slate-400 break-words flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                  {(() => {
                                    if (!isAcademy) return <span>{cls.courtName}</span>;
                                    const v = resolveAcademyVenueForEntity(cls, venues);
                                    const st = resolveAcademyCourtStatus(cls, v);
                                    return (
                                      <>
                                        <span className="break-words">
                                          {v ? `${v.name} · ${cls.courtName}` : cls.courtName}
                                        </span>
                                        <span
                                          className={`font-bold ${
                                            st === 'confirmed'
                                              ? 'text-[#3F6212] dark:text-[#B7F229]'
                                              : 'text-amber-700 dark:text-amber-300'
                                          }`}
                                        >
                                          {academyCourtStatusLabel(st)}
                                        </span>
                                      </>
                                    );
                                  })()}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span
                                className={`text-[11px] font-bold ${
                                  isCompleted
                                    ? 'text-[#3F6212] dark:text-[#B7F229]'
                                    : 'text-[#64748B] dark:text-slate-300'
                                }`}
                              >
                                {isCompleted ? 'Impartida' : 'Programada'}
                              </span>
                              <ChevronRight className="w-4 h-4 text-[#64748B]" />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ==================================================================
            LISTA 1: CLASES / AGENDA (/profesor/agenda o /director/clases)
            ================================================================== */}
        {route.view === 'agenda' && (
          <section
            data-coach-page="agenda"
            className="space-y-4 animate-in fade-in duration-150 motion-reduce:animate-none"
          >
            <header className="space-y-3">
              <div ref={titleSentinelRef} className="flex items-end justify-between gap-3 min-w-0">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400">
                    {isDirectorView ? 'Escuela completa' : coachDisplayName} · {currentTenant.shortName}
                  </p>
                  <h1 className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                    {getRouteTitle('agenda')}
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => openCreateFormWithDraft()}
                  className="min-h-[44px] px-4 rounded-full bg-[#B7F229] hover:brightness-95 active:scale-[0.98] text-[#0B1A2D] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Plus className="w-4 h-4 stroke-[2.2]" />
                  <span>Nueva clase</span>
                </button>
              </div>
              {renderMonitorSelector()}
            </header>

            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all' as const, label: `Todas (${scopedSessions.length})` },
                { id: 'courses' as const, label: `Cursos (${coursesCount})` },
                { id: 'classes' as const, label: `Sueltas (${singleClassesCount})` },
                { id: 'history' as const, label: `Impartidas (${completedCount})` },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setAgendaFilter(f.id)}
                  className={`min-h-[40px] px-3.5 rounded-full text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    agendaFilter === f.id
                      ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                      : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {visibleSessions.length === 0 ? (
              <div className={`${ADMIN_CARD_CLASS} p-6 text-center text-sm text-[#64748B] dark:text-slate-400`}>
                No hay sesiones en este filtro.
              </div>
            ) : (
              <div className={ADMIN_DIVIDER_LIST_CLASS}>
                {visibleSessions.map((cls) => {
                  const isCompleted = cls.status === 'completed';
                  const avatar =
                    cls.type === 'individual'
                      ? resolvePlayerAvatarUrl(cls.studentName, undefined, customers)
                      : undefined;
                  return (
                    <button
                      key={cls.id}
                      type="button"
                      onClick={() => openDetail({ view: 'session_detail', id: cls.id })}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer min-h-[72px]"
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        {avatar ? (
                          <img
                            src={avatar}
                            alt={cls.studentName}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-full object-cover border border-[#E5E7EB] dark:border-[#1A314D] shrink-0 mt-0.5"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                            {cls.type === 'group_monthly' ? (
                              <GraduationCap className="w-5 h-5" />
                            ) : (
                              getInitials(cls.studentName)
                            )}
                          </div>
                        )}
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="text-[11.5px] font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                            {sessionTypeLabel(cls.type)} · {formatSessionDate(cls.date)} · {cls.time} · {cls.durationMinutes} min
                          </div>
                          <h3 className="text-[14.5px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug break-words">
                            {cls.studentName}
                          </h3>
                          <div className="text-xs text-[#64748B] dark:text-slate-400 break-words flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            {(() => {
                              if (!isAcademy) {
                                return (
                                  <span>
                                    {cls.courtName}
                                    {coachScope === 'director' ? ` · ${resolveMonitorName(cls.coachId)}` : ''}
                                  </span>
                                );
                              }
                              const v = resolveAcademyVenueForEntity(cls, venues);
                              const st = resolveAcademyCourtStatus(cls, v);
                              return (
                                <>
                                  <span className="break-words">
                                    {v ? `${v.name} · ${cls.courtName}` : cls.courtName}
                                    {coachScope === 'director' ? ` · ${resolveMonitorName(cls.coachId)}` : ''}
                                  </span>
                                  <span
                                    className={`font-bold ${
                                      st === 'confirmed'
                                        ? 'text-[#3F6212] dark:text-[#B7F229]'
                                        : 'text-amber-700 dark:text-amber-300'
                                    }`}
                                  >
                                    {academyCourtStatusLabel(st)}
                                  </span>
                                </>
                              );
                            })()}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`text-[11px] font-bold ${
                            isCompleted
                              ? 'text-[#3F6212] dark:text-[#B7F229]'
                              : 'text-[#64748B] dark:text-slate-300'
                          }`}
                        >
                          {isCompleted ? 'Impartida' : 'Programada'}
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#64748B]" />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ==================================================================
            LISTA 2: GRUPOS (/profesor/grupos)
            ================================================================== */}
        {route.view === 'groups' && (
          <section
            data-coach-page="groups"
            className="space-y-4 animate-in fade-in duration-150 motion-reduce:animate-none"
          >
            <header className="space-y-3">
              <div ref={titleSentinelRef} className="flex items-end justify-between gap-3 min-w-0 flex-wrap">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400">
                    {currentTenant.shortName} · {coachScope === 'director' ? 'Dirección de escuela' : 'Escuela'}
                  </p>
                  <h1 className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                    Grupos de escuela
                  </h1>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                    {pluralizeEs(scopedGroups.length, 'grupo', 'grupos')}
                  </span>
                  {isAcademy && isDirectorView && (
                    <button
                      type="button"
                      onClick={() => openDetail({ view: 'new_group' })}
                      className={`${ADMIN_BTN_PRIMARY} min-h-[40px] px-3.5 text-xs whitespace-nowrap`}
                    >
                      <Plus className="w-4 h-4 shrink-0" />
                      <span>Nuevo grupo</span>
                    </button>
                  )}
                </div>
              </div>

              {renderMonitorSelector()}

              <div className="rounded-[20px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] text-white px-4 py-3.5 grid grid-cols-3 gap-2">
                <div className="text-center min-w-0">
                  <div className="text-lg font-extrabold tabular-nums text-white leading-none">
                    {scopedGroups.length}
                  </div>
                  <div className="text-[11px] font-medium text-slate-300 mt-1">
                    {isAcademy && isDirectorView
                      ? scopedGroups.length === 1
                        ? 'Grupo'
                        : 'Grupos'
                      : 'Asignados'}
                  </div>
                </div>
                <div className="text-center min-w-0 border-x border-white/12">
                  <div className="text-lg font-extrabold tabular-nums text-[#B7F229] leading-none">
                    {occupiedGroupSpots}/{totalGroupSpots}
                  </div>
                  <div className="text-[11px] font-medium text-slate-300 mt-1">Plazas</div>
                </div>
                <div className="text-center min-w-0">
                  <div className="text-lg font-extrabold tabular-nums text-white leading-none">
                    {Math.max(0, totalGroupSpots - occupiedGroupSpots)}
                  </div>
                  <div className="text-[11px] font-medium text-slate-300 mt-1">Libres</div>
                </div>
              </div>
            </header>

            <div className={ADMIN_DIVIDER_LIST_CLASS}>
              {scopedGroups.map((grp) => {
                const wlCount =
                  isAcademy && isDirectorView
                    ? directorExtras.waitlist.filter((w) => w.groupId === grp.id).length
                    : 0;
                return (
                  <button
                    key={grp.id}
                    type="button"
                    onClick={() => openDetail({ view: 'group_detail', id: grp.id })}
                    className="w-full px-4 py-4 flex items-start justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="text-[11.5px] font-semibold text-[#64748B] dark:text-slate-400">
                        {grp.type === 'course_monthly' ? 'Curso mensual' : 'Clase suelta'} · {grp.levelCategory}
                        {coachScope === 'director' ? ` · ${resolveMonitorName(grp.coachId)}` : ''}
                      </div>
                      <h3 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug break-words">
                        {grp.name}
                      </h3>
                      <div className="text-xs text-[#475569] dark:text-slate-300 tabular-nums">
                        {formatAcademyDaysLabel(grp.days)} · {grp.schedule} · {grp.durationLabel}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-slate-400 break-words flex flex-wrap items-center gap-x-2 gap-y-1">
                        {(() => {
                          if (!isAcademy) return <span>{grp.courtName}</span>;
                          const v = resolveAcademyVenueForEntity(grp, venues);
                          const st = resolveAcademyCourtStatus(grp, v);
                          return (
                            <>
                              <span className="break-words">
                                {v ? `${v.name} (${academyVenueTypeLabel(v.type)}) · ${grp.courtName}` : grp.courtName}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                                  st === 'confirmed'
                                    ? 'bg-[#B7F229]/25 text-[#3F6212] dark:bg-[#B7F229]/15 dark:text-[#B7F229]'
                                    : 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                                }`}
                              >
                                {academyCourtStatusLabel(st)}
                              </span>
                            </>
                          );
                        })()}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 shrink-0 pt-0.5">
                      <span className="text-xs font-extrabold tabular-nums text-[#0B1A2D] dark:text-[#B7F229]">
                        {grp.currentStudents}/{grp.maxStudents} {grp.maxStudents === 1 ? 'plaza' : 'plazas'}
                      </span>
                      {typeof grp.monthlyFee === 'number' && (
                        <span className="text-[11px] font-semibold tabular-nums text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                          {grp.monthlyFee} €/mes
                        </span>
                      )}
                      {wlCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 whitespace-nowrap">
                          {wlCount} en espera
                        </span>
                      )}
                      <ChevronRight className="w-4 h-4 text-[#64748B]" />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* ==================================================================
            LISTA 3: ALUMNOS (/profesor/alumnos)
            ================================================================== */}
        {route.view === 'students' && (
          <section
            data-coach-page="students"
            className="space-y-4 animate-in fade-in duration-150 motion-reduce:animate-none"
          >
            <header className="space-y-3">
              <div ref={titleSentinelRef} className="flex items-end justify-between gap-3 min-w-0 flex-wrap">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400">
                    {currentTenant.shortName} · Seguimiento técnico
                  </p>
                  <h1 className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                    Alumnos
                  </h1>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                    {filteredStudents.length} de {scopedStudents.length}
                  </span>
                  {isAcademy && isDirectorView && (
                    <button
                      type="button"
                      onClick={() => openDetail({ view: 'new_student' })}
                      className={`${ADMIN_BTN_PRIMARY} min-h-[40px] px-3.5 text-xs whitespace-nowrap`}
                    >
                      <Plus className="w-4 h-4 shrink-0" />
                      <span>Nuevo alumno</span>
                    </button>
                  )}
                </div>
              </div>

              {renderMonitorSelector()}

              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                <div className="relative w-full sm:max-w-sm">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B] pointer-events-none" />
                  <input
                    type="text"
                    placeholder={
                      isAcademy && isDirectorView
                        ? 'Buscar alumno, tutor o nota técnica...'
                        : 'Buscar alumno o nota técnica...'
                    }
                    value={searchStudent}
                    onChange={(e) => setSearchStudent(e.target.value)}
                    className="w-full min-h-[44px] pl-10 pr-4 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] text-sm font-medium text-[#0B1A2D] dark:text-white placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#B7F229]"
                  />
                </div>

                {isAcademy && isDirectorView && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'all', label: 'Todos' },
                        { id: 'paid', label: 'Al día' },
                        { id: 'pending_overdue', label: 'Pend./Impag.' },
                        { id: 'minors', label: 'Menores' },
                      ] as const
                    ).map((chip) => (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => setStudentFilter(chip.id)}
                        aria-pressed={studentFilter === chip.id}
                        className={`min-h-[38px] px-3 rounded-full text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                          studentFilter === chip.id
                            ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                            : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                        }`}
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </header>

            {filteredStudents.length === 0 ? (
              <div className={`${ADMIN_CARD_CLASS} p-6 text-center text-sm text-[#64748B] dark:text-slate-400`}>
                No se encontraron alumnos para tu búsqueda.
              </div>
            ) : (
              <div className={ADMIN_DIVIDER_LIST_CLASS}>
                {filteredStudents.map((st) => {
                  const avatarUrl = resolvePlayerAvatarUrl(st.name, undefined, customers);
                  const sessionTotal = getSessionsForStudent(
                    st.name,
                    scopedSessions,
                    scopedGroups
                  ).length;
                  const feeInfo =
                    isAcademy && isDirectorView
                      ? deriveStudentFeeStatus(directorExtras.feeRecords, st.id)
                      : null;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => openDetail({ view: 'student_detail', id: st.id })}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer min-h-[68px]"
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        {avatarUrl ? (
                          <img
                            src={avatarUrl}
                            alt={st.name}
                            referrerPolicy="no-referrer"
                            className="w-11 h-11 rounded-full object-cover border border-[#E5E7EB] dark:border-[#1A314D] shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] text-xs font-bold flex items-center justify-center shrink-0">
                            {getInitials(st.name)}
                          </div>
                        )}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug break-words">
                              {st.name}
                            </h3>
                            {isAcademy && isDirectorView && feeInfo && feeInfo.status !== 'none' && (
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold whitespace-nowrap ${
                                  feeInfo.status === 'paid'
                                    ? 'bg-[#ECFCCB] dark:bg-[#B7F229]/15 text-[#3F6212] dark:text-[#B7F229]'
                                    : feeInfo.status === 'overdue'
                                      ? 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                      : 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300'
                                }`}
                              >
                                {feeInfo.label}
                              </span>
                            )}
                            {isAcademy && isDirectorView && st.isMinor && (
                              <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 whitespace-nowrap">
                                Menor
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
                            Nivel {formatCoachLevel(st.level)} · {st.hand} · {st.position} · {sessionTotal} en agenda
                          </p>
                          {isAcademy && isDirectorView && st.isMinor && st.guardianName && (
                            <p className="text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 leading-snug break-words">
                              Tutor: {st.guardianName}
                              {st.guardianRelation ? ` (${st.guardianRelation})` : ''}
                              {st.guardianPhone ? ` · ${st.guardianPhone}` : ''}
                            </p>
                          )}
                          <p className="text-xs text-[#475569] dark:text-slate-300 leading-snug line-clamp-1">
                            {st.notes}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ==================================================================
            MONITORES (/director/monitores)
            ================================================================== */}
        {route.view === 'monitors' &&
          (isDirectorView ? (
            <section
              data-coach-page="monitors"
              className="max-w-4xl mx-auto space-y-4 animate-in fade-in duration-150 motion-reduce:animate-none"
            >
              <header className="space-y-3">
                <div ref={titleSentinelRef} className="flex items-end justify-between gap-3 min-w-0">
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400">
                      {currentTenant.shortName} · Dirección de escuela
                    </p>
                    <h1 className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                      Monitores
                    </h1>
                  </div>
                  <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums shrink-0 pb-1">
                    {pluralizeEs(activeMonitors.length, 'monitor', 'monitores')}
                  </span>
                </div>

                <div className="rounded-[20px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] text-white px-4 py-3.5 grid grid-cols-3 gap-2">
                  <div className="text-center min-w-0">
                    <div className="text-lg font-extrabold tabular-nums text-white leading-none">
                      {activeMonitors.length}
                    </div>
                    <div className="text-[11px] font-medium text-slate-300 mt-1">Activos</div>
                  </div>
                  <div className="text-center min-w-0 border-x border-white/12">
                    <div className="text-lg font-extrabold tabular-nums text-[#B7F229] leading-none">
                      {groups.length}
                    </div>
                    <div className="text-[11px] font-medium text-slate-300 mt-1">Grupos</div>
                  </div>
                  <div className="text-center min-w-0">
                    <div className="text-lg font-extrabold tabular-nums text-white leading-none">
                      {sessions.length}
                    </div>
                    <div className="text-[11px] font-medium text-slate-300 mt-1">Clases</div>
                  </div>
                </div>
              </header>

              <div className={ADMIN_DIVIDER_LIST_CLASS}>
                {monitorCards.map(({ monitor, groupsCount, studentsCount, sessionsCount, netTotal, activeDays }) => {
                  const avatarUrl = monitor.avatarUrl || resolvePlayerAvatarUrl(monitor.name, undefined, customers);
                  return (
                    <button
                      key={monitor.id}
                      type="button"
                      data-monitor-row={monitor.id}
                      onClick={() => openDetail({ view: 'monitor_detail', id: monitor.id })}
                      className="w-full px-4 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer min-h-[76px]"
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        {avatarUrl ? (
                          <img
                            src={avatarUrl}
                            alt={monitor.name}
                            referrerPolicy="no-referrer"
                            className="w-11 h-11 rounded-full object-cover border border-[#E5E7EB] dark:border-[#1A314D] shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] text-xs font-bold flex items-center justify-center shrink-0">
                            {getInitials(monitor.name)}
                          </div>
                        )}
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <h3 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug break-words">
                            {monitor.name}
                          </h3>
                          <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                            {monitor.roleTitle} · {monitor.specialty}
                          </p>
                          <p className="text-xs text-[#475569] dark:text-slate-300 tabular-nums">
                            {pluralizeEs(groupsCount, 'grupo', 'grupos')} · {pluralizeEs(studentsCount, 'alumno', 'alumnos')} · {pluralizeEs(sessionsCount, 'clase', 'clases')} · {pluralizeEs(activeDays, 'día', 'días')}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-extrabold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums hidden sm:inline">
                          {formatEur(netTotal)}
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#64748B]" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ) : (
            <CoachNotFoundCard
              title="Acceso restringido"
              description="La gestión de monitores solo está disponible en la vista Director de escuela."
              actionLabel="Volver a inicio"
              onAction={() => navigateTab('home')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {/* ==================================================================
            LISTA 4: PARTIDAS (/profesor/partidas — solo club)
            ================================================================== */}
        {route.view === 'matches' &&
          (!isAcademy && !isDirectorView ? (
            <section
              data-coach-page="matches"
              className="space-y-4 animate-in fade-in duration-150 motion-reduce:animate-none"
            >
            <header ref={titleSentinelRef} className="flex items-end justify-between gap-3 min-w-0">
              <div className="min-w-0 space-y-0.5">
                <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400">
                  {currentTenant.shortName} · En pista
                </p>
                <h1 className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                  Partidas
                </h1>
              </div>
              <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums shrink-0 pb-1">
                {pluralizeEs(clubMatches.length, 'partida', 'partidas')}
              </span>
            </header>

            {clubMatches.length === 0 ? (
              <div className={`${ADMIN_CARD_CLASS} p-6 text-center text-sm text-[#64748B] dark:text-slate-400`}>
                No hay partidas programadas en este momento.
              </div>
            ) : (
              <div className={ADMIN_DIVIDER_LIST_CLASS}>
                {clubMatches.map((m) => {
                  const sched = formatCoachMatchSchedule(m);
                  const isFull = m.players.length >= 4 || m.status === 'full';
                  const isCoachPlaying = m.players.some((p) =>
                    p.name.toLowerCase().includes(coachDisplayName.toLowerCase())
                  );
                  const courtLabel = cleanCourtDisplayName(m.courtName || 'Pista asignada', 'es');

                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => openDetail({ view: 'match_detail', id: m.id })}
                      className="w-full px-4 py-3.5 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <h3 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug break-words">
                            {courtLabel}
                          </h3>
                          <p className="text-xs font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
                            {sched.dateTimeLine} · Nivel {formatCoachLevel(m.minLevel)} – {formatCoachLevel(m.maxLevel)}
                            {isCoachPlaying ? ' · Participas' : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                          <span
                            className={`text-[11px] font-bold tabular-nums ${
                              isFull
                                ? 'text-[#3F6212] dark:text-[#B7F229]'
                                : 'text-[#0B1A2D] dark:text-slate-200'
                            }`}
                          >
                            {isFull ? 'Completa 4/4' : `Abierta ${m.players.length}/4`}
                          </span>
                          <ChevronRight className="w-4 h-4 text-[#64748B]" />
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex items-center gap-1 shrink-0">
                          {m.players.slice(0, 4).map((pl) => {
                            const avatar = resolvePlayerAvatarUrl(pl.name, undefined, customers);
                            return avatar ? (
                              <img
                                key={pl.id || pl.name}
                                src={avatar}
                                alt={pl.name}
                                referrerPolicy="no-referrer"
                                className="w-7 h-7 rounded-full object-cover ring-2 ring-white dark:ring-[#0E2239]"
                              />
                            ) : (
                              <div
                                key={pl.id || pl.name}
                                className="w-7 h-7 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] text-[10px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-[#0E2239]"
                              >
                                {getInitials(pl.name)}
                              </div>
                            );
                          })}
                        </div>
                        <p className="text-xs text-[#475569] dark:text-slate-300 leading-snug min-w-0 break-words">
                          {m.players
                            .map((pl) => `${pl.name} (${formatCoachLevel(pl.level)})`)
                            .join(' · ')}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
          ) : (
            <CoachNotFoundCard
              title="Sección no disponible"
              description="En esta vista solo se gestiona el calendario de clases y la escuela."
              actionLabel="Ir al calendario"
              onAction={() => navigateTab('calendar')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {/* ==================================================================
            NÓMINAS Y PAGOS (/profesor/nominas)
            ================================================================== */}
        {route.view === 'payrolls' && (
          <section
            data-coach-page="payrolls"
            className="max-w-3xl mx-auto space-y-4 animate-in fade-in duration-150 motion-reduce:animate-none"
          >
            <header className="space-y-3">
              <div ref={titleSentinelRef} className="space-y-1">
                <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400">
                  {currentTenant.shortName} · {coachScope === 'director' ? 'Equipo técnico' : coachDisplayName}
                </p>
                <h1 className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                  Nóminas y pagos
                </h1>
              </div>

              {renderMonitorSelector()}

              {/* Resumen derivado exactamente de las nóminas visibles */}
              <div className="rounded-[20px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] text-white p-4 sm:p-5 space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-300">
                    Total neto visible ({visiblePayrolls.length})
                  </span>
                  <span
                    data-payroll-summary-total="true"
                    className="text-xl sm:text-2xl font-extrabold tabular-nums text-[#B7F229]"
                  >
                    {formatEur(payrollSummary.totalNet)}
                  </span>
                </div>
                <div className="pt-3 border-t border-white/12 grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-[11px] font-medium text-slate-300">
                      Pagado ({payrollSummary.paidCount})
                    </div>
                    <div
                      data-payroll-summary-paid="true"
                      className="text-base font-extrabold tabular-nums text-white mt-0.5"
                    >
                      {formatEur(payrollSummary.paidNet)}
                    </div>
                  </div>
                  <div className="border-l border-white/12 pl-3">
                    <div className="text-[11px] font-medium text-slate-300">
                      Pendiente ({payrollSummary.pendingCount})
                    </div>
                    <div
                      data-payroll-summary-pending="true"
                      className="text-base font-extrabold tabular-nums text-[#B7F229] mt-0.5"
                    >
                      {formatEur(payrollSummary.pendingNet)}
                    </div>
                  </div>
                </div>
              </div>
            </header>

            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all' as const, label: `Todas (${scopedPayrolls.length})` },
                { id: 'paid' as const, label: `Pagadas (${scopedPayrolls.filter((p) => p.status === 'paid').length})` },
                { id: 'pending' as const, label: `Pendientes (${scopedPayrolls.filter((p) => p.status === 'pending').length})` },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setPayrollFilter(f.id)}
                  className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    payrollFilter === f.id
                      ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                      : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {visiblePayrolls.length === 0 ? (
              <div className={`${ADMIN_CARD_CLASS} p-6 text-center text-sm text-[#64748B] dark:text-slate-400`}>
                No hay nóminas en este filtro.
              </div>
            ) : (
              <div className={ADMIN_DIVIDER_LIST_CLASS}>
                {visiblePayrolls.map((rec) => {
                  const totals = computePayrollTotals(rec);
                  const isPaid = rec.status === 'paid';
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      data-payroll-row={rec.id}
                      onClick={() => openDetail({ view: 'payroll_detail', id: rec.id })}
                      className="w-full px-4 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer min-h-[76px]"
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className="w-10 h-10 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] flex items-center justify-center shrink-0 mt-0.5">
                          <Banknote className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="text-[11.5px] font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                            {rec.coachName} · {pluralizeEs(rec.sessionsCount, 'clase', 'clases')}
                          </div>
                          <h3 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug">
                            {rec.periodLabel}
                          </h3>
                          <p className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                            Bruto {formatEur(totals.gross)} · Retenciones -{formatEur(totals.deductions)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="text-right">
                          <div
                            data-payroll-row-net={totals.net.toFixed(2)}
                            className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white tabular-nums"
                          >
                            {formatEur(totals.net)}
                          </div>
                          <div
                            className={`text-[11px] font-bold ${
                              isPaid
                                ? 'text-[#3F6212] dark:text-[#B7F229]'
                                : 'text-[#64748B] dark:text-slate-300'
                            }`}
                          >
                            {isPaid ? 'Pagada' : 'Pendiente'}
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#64748B]" />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ==================================================================
            HORARIOS EDITABLES (/profesor/horarios)
            ================================================================== */}
        {route.view === 'availability' && (
          <section
            data-coach-page="availability"
            className="max-w-3xl mx-auto space-y-4 animate-in fade-in duration-150 motion-reduce:animate-none"
          >
            <header className="space-y-3">
              <div ref={titleSentinelRef} className="space-y-1">
                <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400">
                  {currentTenant.shortName} · Cuadrante semanal ·{' '}
                  {coachScope === 'director' && selectedMonitorId === 'all'
                    ? `${activeMonitors.length} monitores`
                    : resolveMonitorName(activeScheduleCoachId)}
                </p>
                <h1 className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                  Horarios
                </h1>
                <p className="text-sm text-[#64748B] dark:text-slate-400">
                  {coachScope === 'director' && selectedMonitorId === 'all'
                    ? 'Resumen de disponibilidad de toda la escuela. Elige un monitor para editar sus franjas.'
                    : 'Edita los días activos y las franjas horarias en las que se programan clases.'}
                </p>
              </div>

              {renderMonitorSelector()}
            </header>

            {coachScope === 'director' && selectedMonitorId === 'all' ? (
              <div className="space-y-3">
                {activeMonitors.map((m) => {
                  const monSchedule = schedulesByCoach[m.id] || defaultWeeklySchedule;
                  const activeDays = monSchedule.filter((d) => d.active);
                  const activeDaysLabel =
                    activeDays.length > 0
                      ? activeDays.map((d) => d.day.slice(0, 3)).join(', ')
                      : 'Sin días activos';
                  return (
                    <div
                      key={m.id}
                      data-schedule-overview-monitor={m.id}
                      className={`${ADMIN_CARD_CLASS} rounded-[20px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="font-extrabold text-[#0B1A2D] dark:text-white text-[15px]">
                          {m.name}
                        </div>
                        <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                          {pluralizeEs(activeDays.length, 'día activo', 'días activos')} · {activeDaysLabel}
                        </div>
                        {activeDays.length > 0 && (
                          <div className="pt-1 space-y-0.5 text-xs text-[#475569] dark:text-slate-300 tabular-nums">
                            {activeDays.map((day) => (
                              <div key={day.day} className="leading-snug">
                                <span className="font-semibold text-[#0B1A2D] dark:text-slate-100">
                                  {day.day}:
                                </span>{' '}
                                {formatScheduleHoursSummary(day)}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedMonitorId(m.id)}
                        className="min-h-[40px] px-4 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#132A45] dark:hover:bg-[#1A314D] text-white border border-[#0B1A2D] dark:border-[#243E5C] text-xs font-bold transition cursor-pointer shrink-0 self-start sm:self-center whitespace-nowrap"
                      >
                        Editar horario
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <>
                {scheduleError && (
                  <div
                    role="alert"
                    className="rounded-[16px] border border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-xs font-semibold text-red-700 dark:text-red-300 flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{scheduleError}</span>
                  </div>
                )}

                <div className="space-y-3">
                  {scheduleDraft.map((sch) => (
                    <div
                      key={sch.day}
                      data-schedule-day={sch.day}
                      className={`${ADMIN_CARD_CLASS} rounded-[20px] p-4 space-y-3`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-extrabold text-[#0B1A2D] dark:text-white text-[15px]">
                            {sch.day}
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums mt-0.5">
                            {formatScheduleHoursSummary(sch)}
                          </div>
                        </div>

                        <button
                          type="button"
                          aria-pressed={sch.active}
                          onClick={() => {
                            setScheduleError(null);
                            setScheduleDraft((prev) =>
                              prev.map((d) => (d.day === sch.day ? { ...d, active: !d.active } : d))
                            );
                          }}
                          className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold border transition cursor-pointer shrink-0 ${
                            sch.active
                              ? 'bg-[#B7F229] text-[#0B1A2D] border-[#B7F229]'
                              : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
                          }`}
                        >
                          {sch.active ? 'Disponible' : 'Cerrado'}
                        </button>
                      </div>

                      {sch.active && (
                        <div className="pt-2.5 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-3">
                          <div className="space-y-1.5">
                            <div className="text-[11.5px] font-bold text-[#475569] dark:text-slate-300">
                              Franja de mañana
                            </div>
                            <div className="grid grid-cols-2 gap-2.5">
                              <label className="space-y-1">
                                <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                                  Inicio
                                </span>
                                <input
                                  type="time"
                                  aria-label={`${sch.day} inicio mañana`}
                                  value={sch.morningStart}
                                  onChange={(e) => {
                                    setScheduleError(null);
                                    const val = e.target.value;
                                    setScheduleDraft((prev) =>
                                      prev.map((d) => (d.day === sch.day ? { ...d, morningStart: val } : d))
                                    );
                                  }}
                                  className={`${ADMIN_INPUT_CLASS} min-h-[42px] py-2 tabular-nums`}
                                />
                              </label>
                              <label className="space-y-1">
                                <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                                  Fin
                                </span>
                                <input
                                  type="time"
                                  aria-label={`${sch.day} fin mañana`}
                                  value={sch.morningEnd}
                                  onChange={(e) => {
                                    setScheduleError(null);
                                    const val = e.target.value;
                                    setScheduleDraft((prev) =>
                                      prev.map((d) => (d.day === sch.day ? { ...d, morningEnd: val } : d))
                                    );
                                  }}
                                  className={`${ADMIN_INPUT_CLASS} min-h-[42px] py-2 tabular-nums`}
                                />
                              </label>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11.5px] font-bold text-[#475569] dark:text-slate-300">
                                Franja de tarde
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setScheduleError(null);
                                  setScheduleDraft((prev) =>
                                    prev.map((d) =>
                                      d.day === sch.day ? { ...d, afternoonEnabled: !d.afternoonEnabled } : d
                                    )
                                  );
                                }}
                                className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:opacity-80 cursor-pointer min-h-[32px] px-2"
                              >
                                {sch.afternoonEnabled ? 'Quitar tarde' : 'Añadir tarde'}
                              </button>
                            </div>

                            {sch.afternoonEnabled && (
                              <div className="grid grid-cols-2 gap-2.5">
                                <label className="space-y-1">
                                  <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                                    Inicio
                                  </span>
                                  <input
                                    type="time"
                                    aria-label={`${sch.day} inicio tarde`}
                                    value={sch.afternoonStart}
                                    onChange={(e) => {
                                      setScheduleError(null);
                                      const val = e.target.value;
                                      setScheduleDraft((prev) =>
                                        prev.map((d) => (d.day === sch.day ? { ...d, afternoonStart: val } : d))
                                      );
                                    }}
                                    className={`${ADMIN_INPUT_CLASS} min-h-[42px] py-2 tabular-nums`}
                                  />
                                </label>
                                <label className="space-y-1">
                                  <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                                    Fin
                                  </span>
                                  <input
                                    type="time"
                                    aria-label={`${sch.day} fin tarde`}
                                    value={sch.afternoonEnd}
                                    onChange={(e) => {
                                      setScheduleError(null);
                                      const val = e.target.value;
                                      setScheduleDraft((prev) =>
                                        prev.map((d) => (d.day === sch.day ? { ...d, afternoonEnd: val } : d))
                                      );
                                    }}
                                    className={`${ADMIN_INPUT_CLASS} min-h-[42px] py-2 tabular-nums`}
                                  />
                                </label>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleSaveSchedule}
                  className={`${ADMIN_BTN_PRIMARY} w-full sm:w-auto`}
                >
                  Guardar cambios de horario
                </button>
              </>
            )}
          </section>
        )}

        {/* ==================================================================
            PÁGINAS DETALLE Y FORMULARIO MAESTRO
            ================================================================== */}
        {route.view === 'session_detail' &&
          (selectedSession ? (
            <CoachSessionDetail
              session={selectedSession}
              students={students}
              groups={groups}
              customers={customers}
              monitors={activeMonitors}
              scope={coachScope}
              venues={isAcademy ? venues : undefined}
              onToggleCompleted={handleToggleCompleted}
              onSaveNote={handleSaveSessionNote}
              onOpenRoute={openDetail}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <CoachNotFoundCard
              title={sessionForbidden ? 'Sin acceso a esta clase' : 'Clase no encontrada'}
              description={
                sessionForbidden
                  ? 'Esta clase pertenece a otro monitor y no es visible en la vista Profesor.'
                  : 'Esta clase ya no está en tu agenda o el enlace no es válido.'
              }
              actionLabel={isDirectorView || isAcademy ? 'Ir al calendario' : 'Volver a agenda'}
              onAction={() => navigateTab(isDirectorView || isAcademy ? 'calendar' : 'agenda')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'group_detail' &&
          (selectedGroup ? (
            <CoachGroupDetail
              group={selectedGroup}
              students={students}
              sessions={sessions}
              customers={customers}
              venues={isAcademy ? venues : undefined}
              onToggleGroupCourtStatus={isAcademy ? handleToggleGroupCourtStatus : undefined}
              onSaveGroupNote={handleSaveGroupNote}
              onEditGroup={
                isAcademy && isDirectorView
                  ? (grp) => openDetail({ view: 'edit_group', id: grp.id })
                  : undefined
              }
              onScheduleForGroup={(grp) =>
                openCreateFormWithDraft({
                  coachId: grp.coachId,
                  type: 'group_monthly',
                  studentName: grp.name,
                  courtName: grp.courtName,
                  venueId: grp.venueId,
                  time: grp.schedule,
                  groupId: grp.id,
                  date: getTodayIso(),
                })
              }
              onOpenRoute={openDetail}
              onCopyList={handleCopyGroupList}
              onSyncHeader={handleSyncHeader}
              extraSection={
                isAcademy && isDirectorView ? (
                  <AcademyGroupWaitlistSection
                    group={selectedGroup as AcademyGroup}
                    entries={directorExtras.waitlist.filter((w) => w.groupId === selectedGroup.id)}
                    onAddEntry={handleAddWaitlistEntry}
                    onPromoteEntry={handlePromoteWaitlistEntry}
                    onRemoveEntry={handleRemoveWaitlistEntry}
                  />
                ) : undefined
              }
            />
          ) : (
            <CoachNotFoundCard
              title={groupForbidden ? 'Sin acceso a este grupo' : 'Grupo no encontrado'}
              description={
                groupForbidden
                  ? 'Este grupo pertenece a otro monitor y solo puede consultarse en Dirección de escuela.'
                  : 'No encontramos este grupo en tus asignaciones actuales.'
              }
              actionLabel="Volver a grupos"
              onAction={() => navigateTab('groups')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'student_detail' &&
          (selectedStudent ? (
            <CoachStudentDetail
              student={selectedStudent}
              sessions={sessions}
              groups={groups}
              customers={customers}
              venues={isAcademy ? venues : undefined}
              onSaveStudentNote={handleSaveStudentNote}
              onScheduleForStudent={(st) =>
                openCreateFormWithDraft({
                  coachId: st.coachIds[0] || defaultCoachId,
                  type: 'individual',
                  studentName: st.name,
                  studentPhone: st.phone,
                  date: getTodayIso(),
                })
              }
              onOpenRoute={openDetail}
              onSyncHeader={handleSyncHeader}
              extraSection={
                isAcademy && isDirectorView ? (
                  <AcademyStudentDirectorMetaSection
                    student={selectedStudent}
                    feeRecord={deriveStudentFeeStatus(directorExtras.feeRecords, selectedStudent.id).record}
                    onMarkPaid={handleMarkFeePaid}
                    onSendReminder={handleSendFeeReminder}
                    onOpenFees={() => openDetail({ view: 'fees' })}
                  />
                ) : undefined
              }
            />
          ) : (
            <CoachNotFoundCard
              title={studentForbidden ? 'Sin acceso a este alumno' : 'Alumno no encontrado'}
              description={
                studentForbidden
                  ? 'Este alumno está asignado a otro monitor.'
                  : 'No hemos encontrado la ficha de este alumno.'
              }
              actionLabel="Volver a alumnos"
              onAction={() => navigateTab('students')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'monitor_detail' &&
          (selectedMonitor ? (
            <CoachMonitorDetail
              monitor={selectedMonitor}
              clubName={currentTenant.shortName}
              groups={groups}
              students={students}
              sessions={sessions}
              payrolls={payrolls}
              scheduleDays={schedulesByCoach[selectedMonitor.id] || defaultWeeklySchedule}
              customers={customers}
              venues={isAcademy ? venues : undefined}
              onFilterByMonitor={handleFilterByMonitor}
              onOpenRoute={openDetail}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <CoachNotFoundCard
              title={!isDirectorView ? 'Acceso restringido' : 'Monitor no encontrado'}
              description={
                !isDirectorView
                  ? 'Las fichas de otros monitores solo están disponibles para Dirección de escuela.'
                  : 'No encontramos este monitor en el equipo técnico.'
              }
              actionLabel={!isDirectorView ? 'Volver a inicio' : 'Volver a monitores'}
              onAction={() => navigateTab(!isDirectorView ? 'home' : 'monitors')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'match_detail' &&
          (selectedMatch ? (
            <CoachMatchDetail
              match={selectedMatch}
              coachDisplayName={coachDisplayName}
              students={students}
              customers={customers}
              onCopyLink={() => handleCopyMatchLink(selectedMatch.id)}
              onScheduleSimilar={(courtName) =>
                openCreateFormWithDraft({
                  type: 'group_monthly',
                  courtName,
                  date: getTodayIso(),
                })
              }
              onOpenRoute={openDetail}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <CoachNotFoundCard
              title="Partida no encontrada"
              description="Esta partida no está disponible en esta vista o ya fue cancelada."
              actionLabel={isDirectorView || isAcademy ? 'Ir al calendario' : 'Volver a partidas'}
              onAction={() => navigateTab(isDirectorView || isAcademy ? 'calendar' : 'matches')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'payroll_detail' &&
          (selectedPayroll ? (
            <CoachPayrollDetail
              payroll={selectedPayroll}
              clubName={currentTenant.name}
              onCopySummary={handleCopyPayrollSummary}
              onPrint={() => {
                if (typeof window !== 'undefined' && typeof window.print === 'function') {
                  window.print();
                }
              }}
              onOpenRoute={openDetail}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <CoachNotFoundCard
              title={payrollForbidden ? 'Sin acceso a esta nómina' : 'Nómina no encontrada'}
              description={
                payrollForbidden
                  ? 'Esta nómina pertenece a otro monitor y no es visible en la vista Profesor.'
                  : 'No encontramos este recibo en tu histórico de pagos.'
              }
              actionLabel="Volver a nóminas"
              onAction={() => navigateTab('payrolls')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'profile' && (
          <CoachProfilePage
            profile={activeProfile}
            clubName={currentTenant.shortName}
            scope={coachScope}
            isAcademy={isAcademy}
            avatarUrl={coachAvatarUrl}
            monitorFilterBar={
              isDirectorView ? (
                <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-2">
                  <p className="text-[11.5px] font-semibold text-[#64748B] dark:text-slate-400">
                    Monitor activo en Inicio, Calendario, Clases, Grupos, Alumnos, Nóminas y Horarios
                  </p>
                  {renderMonitorSelector()}
                </div>
              ) : undefined
            }
            onSaveProfile={handleSaveProfile}
            onOpenRoute={openDetail}
            onSyncHeader={handleSyncHeader}
          />
        )}

        {route.view === 'new_session' && (
          <CoachSessionFormPage
            mode="create"
            clubName={currentTenant.shortName}
            scope={coachScope}
            monitors={activeMonitors}
            students={isDirectorView ? students : scopedStudents}
            groups={isDirectorView ? groups : scopedGroups}
            sessions={sessions}
            courts={activeCourts}
            venues={isAcademy ? venues : undefined}
            defaultCoachId={
              isDirectorView && selectedMonitorId !== 'all'
                ? selectedMonitorId
                : isAcademy && isDirectorView
                  ? ACADEMY_DEFAULT_DIRECTOR_ID
                  : defaultCoachId
            }
            initialDraft={formDraft}
            onSubmit={handleCreateSession}
            onCancel={handleBack}
            onSyncHeader={handleSyncHeader}
          />
        )}

        {route.view === 'edit_session' &&
          (selectedSession ? (
            <CoachSessionFormPage
              mode="edit"
              clubName={currentTenant.shortName}
              scope={coachScope}
              monitors={activeMonitors}
              students={isDirectorView ? students : scopedStudents}
              groups={isDirectorView ? groups : scopedGroups}
              sessions={sessions}
              courts={activeCourts}
              venues={isAcademy ? venues : undefined}
              defaultCoachId={selectedSession.coachId}
              initialSession={selectedSession}
              onSubmit={(vals) => handleUpdateSession(selectedSession.id, vals)}
              onCancel={handleBack}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <CoachNotFoundCard
              title={sessionForbidden ? 'Sin acceso a esta clase' : 'Clase no encontrada'}
              description={
                sessionForbidden
                  ? 'Solo puedes editar tus propias clases.'
                  : 'No es posible editar una clase que no existe en tu agenda.'
              }
              actionLabel={isDirectorView || isAcademy ? 'Ir al calendario' : 'Volver a agenda'}
              onAction={() => navigateTab(isDirectorView || isAcademy ? 'calendar' : 'agenda')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {/* ==================================================================
            PÁGINAS EXCLUSIVAS DIRECTOR DE ACADEMIA
            ================================================================== */}
        {route.view === 'more' &&
          (isAcademy && isDirectorView ? (
            <AcademyDirectorMorePage
              tenant={currentTenant}
              directorName={coachDisplayName}
              directorEmail={activeProfile.email}
              groupsCount={groups.length}
              monitorsCount={activeMonitors.length}
              venuesCount={venues.length}
              venues={venues}
              overdueCount={currentMonthFeeTotals.overdueCount}
              pendingAmount={currentMonthFeeTotals.pending + currentMonthFeeTotals.overdue}
              waitlistCount={directorExtras.waitlist.length}
              onOpenRoute={(next) => openDetail(next)}
              onOpenPublicWeb={handleOpenAcademyPublicWeb}
            />
          ) : (
            <CoachNotFoundCard
              title="Acceso restringido"
              description="La sección Más está disponible únicamente en la vista Director de la academia."
              actionLabel="Ir a inicio"
              onAction={() => navigateTab('home')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'web_editor' &&
          (isAcademy && isDirectorView ? (
            <AcademyDirectorWebEditorPage
              tenant={currentTenant}
              groups={groups as AcademyGroup[]}
              venues={venues}
              monitorsCount={activeMonitors.length}
              onSaveTenant={handleSaveAcademyTenant}
              onOpenPublicWeb={handleOpenAcademyPublicWeb}
              onCopyWebLink={handleCopyAcademyWebLink}
              onEditGroup={(groupId) => openDetail({ view: 'edit_group', id: groupId })}
              onBack={handleBack}
            />
          ) : (
            <CoachNotFoundCard
              title="Acceso restringido"
              description="El editor de la web de la academia solo está disponible para el director."
              actionLabel="Ir a inicio"
              onAction={() => navigateTab('home')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'fees' &&
          (isAcademy && isDirectorView ? (
            <AcademyDirectorFeesPage
              tenantName={currentTenant.shortName}
              feeRecords={directorExtras.feeRecords}
              onMarkPaid={handleMarkFeePaid}
              onSendReminder={handleSendFeeReminder}
              onOpenStudent={(studentId) => openDetail({ view: 'student_detail', id: studentId })}
            />
          ) : (
            <CoachNotFoundCard
              title="Acceso restringido"
              description="El panel de cuotas y facturación solo está disponible para el director."
              actionLabel="Ir a inicio"
              onAction={() => navigateTab('home')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'venues' &&
          (isAcademy && isDirectorView ? (
            <AcademyDirectorVenuesPage
              tenantName={currentTenant.shortName}
              venues={venues}
              groups={groups as AcademyGroup[]}
              onOpenVenue={(venueId) => openDetail({ view: 'venue_detail', id: venueId })}
              onCreateVenue={() => openDetail({ view: 'new_venue' })}
            />
          ) : (
            <CoachNotFoundCard
              title="Acceso restringido"
              description="La gestión de sedes solo está disponible para el director."
              actionLabel="Ir a inicio"
              onAction={() => navigateTab('home')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'venue_detail' &&
          (isAcademy && isDirectorView ? (
            selectedVenue ? (
              <AcademyVenueDetailPage
                venue={selectedVenue}
                allVenues={venues}
                groups={groups as AcademyGroup[]}
                recoveryNoticeHours={directorExtras.settings.recoveryNoticeHours}
                onEdit={() => openDetail({ view: 'edit_venue', id: selectedVenue.id })}
                onDelete={() => handleDeleteVenue(selectedVenue.id)}
                onOpenGroup={(groupId) => openDetail({ view: 'group_detail', id: groupId })}
                onBack={handleBack}
              />
            ) : (
              <CoachNotFoundCard
                title="Sede no encontrada"
                description="No encontramos esta sede en el listado de la academia."
                actionLabel="Volver a sedes"
                onAction={() => navigateRoute({ view: 'venues' }, { replace: true })}
                onSyncHeader={handleSyncHeader}
              />
            )
          ) : (
            <CoachNotFoundCard
              title="Acceso restringido"
              description="El detalle de sede solo está disponible para el director."
              actionLabel="Ir a inicio"
              onAction={() => navigateTab('home')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'new_venue' &&
          (isAcademy && isDirectorView ? (
            <AcademyVenueFormPage
              onSubmitVenue={handleSubmitVenue}
              onCancel={handleBack}
            />
          ) : (
            <CoachNotFoundCard
              title="Acceso restringido"
              description="Solo el director puede añadir nuevas sedes."
              actionLabel="Ir a inicio"
              onAction={() => navigateTab('home')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'edit_venue' &&
          (isAcademy && isDirectorView ? (
            selectedVenue ? (
              <AcademyVenueFormPage
                initialVenue={selectedVenue}
                onSubmitVenue={handleSubmitVenue}
                onCancel={handleBack}
              />
            ) : (
              <CoachNotFoundCard
                title="Sede no encontrada"
                description="No encontramos la sede que intentas editar."
                actionLabel="Volver a sedes"
                onAction={() => navigateRoute({ view: 'venues' }, { replace: true })}
                onSyncHeader={handleSyncHeader}
              />
            )
          ) : (
            <CoachNotFoundCard
              title="Acceso restringido"
              description="Solo el director puede editar sedes."
              actionLabel="Ir a inicio"
              onAction={() => navigateTab('home')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'settings' &&
          (isAcademy && isDirectorView ? (
            <AcademyDirectorSettingsPage
              tenantName={currentTenant.shortName}
              settings={directorExtras.settings}
              onSave={handleSaveAcademySettings}
              onBack={handleBack}
            />
          ) : (
            <CoachNotFoundCard
              title="Acceso restringido"
              description="Los ajustes y apariencia solo están disponibles para el director."
              actionLabel="Ir a inicio"
              onAction={() => navigateTab('home')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'new_student' &&
          (isAcademy && isDirectorView ? (
            <AcademyStudentFormPage
              groups={groups as AcademyGroup[]}
              onSubmitStudent={handleSubmitNewStudent}
              onBack={handleBack}
            />
          ) : (
            <CoachNotFoundCard
              title="Acceso restringido"
              description="El alta de alumnos solo está disponible en Dirección de academia."
              actionLabel="Volver a alumnos"
              onAction={() => navigateTab('students')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'new_group' &&
          (isAcademy && isDirectorView ? (
            <AcademyGroupFormPage
              allGroups={groups as AcademyGroup[]}
              allStudents={students}
              availableCourts={activeCourts}
              venues={venues}
              onSubmitGroup={handleSubmitGroup}
              onBack={handleBack}
            />
          ) : (
            <CoachNotFoundCard
              title="Acceso restringido"
              description="La creación de grupos solo está disponible en Dirección de academia."
              actionLabel="Volver a grupos"
              onAction={() => navigateTab('groups')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'edit_group' &&
          (isAcademy && isDirectorView ? (
            selectedGroup ? (
              <AcademyGroupFormPage
                initialGroup={selectedGroup as AcademyGroup}
                allGroups={groups as AcademyGroup[]}
                allStudents={students}
                availableCourts={activeCourts}
                venues={venues}
                onSubmitGroup={handleSubmitGroup}
                onBack={handleBack}
              />
            ) : (
              <CoachNotFoundCard
                title="Grupo no encontrado"
                description="No encontramos el grupo que intentas editar."
                actionLabel="Volver a grupos"
                onAction={() => navigateTab('groups')}
                onSyncHeader={handleSyncHeader}
              />
            )
          ) : (
            <CoachNotFoundCard
              title="Acceso restringido"
              description="La edición de grupos solo está disponible en Dirección de academia."
              actionLabel="Volver a grupos"
              onAction={() => navigateTab('groups')}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'not_found' && (
          <CoachNotFoundCard
            title="Página no encontrada"
            description={`La ruta «${route.path}» no existe en la vista ${isDirectorView ? 'Director de escuela' : 'Profesor'}.`}
            actionLabel="Ir a inicio"
            onAction={() => navigateTab('home')}
            onSyncHeader={handleSyncHeader}
          />
        )}
      </main>

      {/* Barra inferior píldora flotante idéntica a PrivateMobileNav (oculta en formularios) */}
      {!isFormView && (
        <nav
          aria-label={isDirectorView ? 'Navegación móvil del director' : 'Navegación móvil del profesor'}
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
                  transform: `translateX(${(isRtl ? -1 : 1) * Math.max(0, matchedDockIndex) * 100}%)`,
                }}
                className={`h-full w-full rounded-full bg-[#B7F229] shadow-[0_4px_12px_rgba(183,242,41,0.22)] transition-[transform,opacity] duration-[240ms] motion-reduce:transition-none ${
                  hasActiveDockItem ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                }`}
              />
            </div>

            <div className="relative z-10 grid grid-cols-5 items-center">
              {dockItems.map((item, idx) => {
                const Icon = item.icon;
                const isActive = matchedDockIndex === idx;
                const href = buildCoachRoutePath(coachBasePath, { view: item.id });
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
                      isActive
                        ? 'text-[#0B1A2D] font-bold'
                        : 'text-white/80 hover:text-white font-medium'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-transform duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:scale-100 ${
                        isActive ? 'scale-105' : 'scale-100'
                      }`}
                      strokeWidth={isActive ? 2.25 : 1.85}
                    />
                    <span className="whitespace-nowrap truncate max-w-full pb-[1px]">{item.label}</span>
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

export default ClubCoachPortal;
