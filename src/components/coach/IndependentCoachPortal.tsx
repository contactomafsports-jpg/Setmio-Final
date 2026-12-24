import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  Calendar,
  ChevronRight,
  Clock,
  ExternalLink,
  Globe,
  Home,
  LayoutGrid,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Ticket,
  User,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getRelativeIsoDate, getTodayIso } from '../../lib/format';
import { NotificationsPopover } from '../common/NotificationsPopover';
import { UserProfileDropdown } from '../common/UserProfileDropdown';
import { SetmioLogo } from '../common/SetmioLogo';
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_DIVIDER_LIST_CLASS,
  ADMIN_FORM_LABEL_CLASS,
  ADMIN_FORM_SECTION_CLASS,
  ADMIN_FORM_SECTION_TITLE_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_TABS_TRACK,
  ADMIN_TAB_ACTIVE,
  ADMIN_TAB_INACTIVE,
} from '../admin/AdminUI';
import { getInitials } from '../admin/modalShared';
import {
  COACH_PRO_PAYMENT_METHODS,
  COACH_PRO_ROUTE_TITLES,
  buildProRoutePath,
  classTypeLabel,
  formatMoneyEur,
  formatProDate,
  formatProLevel,
  formatProScheduleSummary,
  getActiveProNavTab,
  getInitialCoachProState,
  isProDateToday,
  loadCoachProState,
  pluralEs,
  proClassSortKey,
  resolveProRouteFromPath,
  roundMoney,
  saveCoachProState,
  type CoachProBono,
  type CoachProClass,
  type CoachProNavTab,
  type CoachProPayment,
  type CoachProPaymentMethod,
  type CoachProProfile,
  type CoachProRoute,
  type CoachProScheduleDay,
  type CoachProSettings,
  type CoachProStudent,
  type CoachProWebConfig,
  type PersistedCoachProState,
} from './independentCoachData';
import {
  CoachProBonoDetail,
  CoachProBonoFormPage,
  CoachProClassDetail,
  CoachProClassFormPage,
  CoachProConfirmDialog,
  CoachProNotFoundCard,
  CoachProPaymentDetail,
  CoachProPaymentFormPage,
  CoachProProfilePage,
  CoachProStudentDetail,
  CoachProStudentFormPage,
  type CoachProClassFormValues,
  type CoachProHeaderSyncPayload,
} from './IndependentCoachDetails';

const DOCK_ITEMS: { id: CoachProNavTab; label: string; icon: LucideIcon }[] = [
  { id: 'home', label: 'Inicio', icon: Home },
  { id: 'classes', label: 'Clases', icon: Calendar },
  { id: 'students', label: 'Alumnos', icon: Users },
  { id: 'bonos', label: 'Bonos', icon: Ticket },
  { id: 'more', label: 'Más', icon: LayoutGrid },
];

const DESKTOP_TABS: { id: CoachProNavTab; label: string; icon: LucideIcon }[] = [
  { id: 'home', label: 'Inicio', icon: Home },
  { id: 'classes', label: 'Clases', icon: Calendar },
  { id: 'students', label: 'Alumnos', icon: Users },
  { id: 'bonos', label: 'Bonos y pagos', icon: Ticket },
  { id: 'more', label: 'Más', icon: LayoutGrid },
];

const ToggleSwitchRow: React.FC<{
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}> = ({ id, label, description, checked, onChange }) => (
  <label
    htmlFor={id}
    className="flex items-start justify-between gap-4 py-3 cursor-pointer select-none"
  >
    <span className="min-w-0 space-y-0.5">
      <span className="block text-sm font-bold text-[#0B1A2D] dark:text-white leading-snug">
        {label}
      </span>
      <span className="block text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
        {description}
      </span>
    </span>
    <span className="relative inline-flex items-center shrink-0 mt-0.5">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only peer"
      />
      <span className="w-11 h-6 rounded-full bg-[#CBD5E1] dark:bg-[#1A314D] peer-checked:bg-[#B7F229] transition-colors duration-200" />
      <span className="w-5 h-5 rounded-full bg-white shadow-xs absolute left-0.5 top-0.5 transition-transform duration-200 peer-checked:translate-x-5" />
    </span>
  </label>
);

const PageHeroHeading: React.FC<{
  eyebrow: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}> = ({ eyebrow, title, subtitle, action }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 px-0.5">
    <div className="min-w-0 space-y-1">
      <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">{eyebrow}</p>
      <h1 className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
        {title}
      </h1>
      {subtitle && (
        <p className="text-xs sm:text-[13px] text-[#64748B] dark:text-slate-400 leading-snug">
          {subtitle}
        </p>
      )}
    </div>
    {action && <div className="flex flex-wrap items-center gap-2 shrink-0">{action}</div>}
  </div>
);

export const IndependentCoachPortal: React.FC = () => {
  const { currentTenant, currentUser, language, navigateToEntityWeb, triggerDemoToast } = useApp();
  const coachBasePath = `/club/${currentTenant.slug}/coach`;
  const isRtl = language === 'ar';

  const [state, setState] = useState<PersistedCoachProState>(() => loadCoachProState());
  const [route, setRoute] = useState<CoachProRoute>(() => {
    if (typeof window === 'undefined') return { view: 'home' };
    return resolveProRouteFromPath(window.location.pathname);
  });

  const [classFilter, setClassFilter] = useState<'all' | 'individual' | 'pair' | 'small_group' | 'completed'>('all');
  const [studentQuery, setStudentQuery] = useState('');
  const [bonoFilter, setBonoFilter] = useState<'all' | 'active' | 'exhausted'>('all');
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'paid' | 'pending'>('all');

  const [classDraft, setClassDraft] = useState<Partial<CoachProClassFormValues> | undefined>(undefined);
  const [bonoPreselectStudentId, setBonoPreselectStudentId] = useState<string>('');
  const [paymentDraft, setPaymentDraft] = useState<
    { studentId?: string; concept?: string; amount?: number; relatedId?: string; kind?: 'bono' | 'single_class' } | undefined
  >(undefined);

  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const [scheduleDraft, setScheduleDraft] = useState<CoachProScheduleDay[]>(state.schedule);
  const [webDraft, setWebDraft] = useState<CoachProWebConfig>(state.webConfig);
  const [settingsDraft, setSettingsDraft] = useState<CoachProSettings>(state.settings);
  const [scheduleError, setScheduleError] = useState<string | null>(null);

  const [headerState, setHeaderState] = useState<CoachProHeaderSyncPayload>({
    stickyTitle: COACH_PRO_ROUTE_TITLES[route.view],
    stickyAvatarUrl: null,
    stickyAvatarInitials: null,
    isTitleCollapsed: false,
  });
  const [isScrolledList, setIsScrolledList] = useState(false);
  const [stickyImgError, setStickyImgError] = useState(false);

  const originStackRef = useRef<CoachProRoute[]>([]);

  useEffect(() => {
    saveCoachProState(state);
  }, [state]);

  useEffect(() => {
    setScheduleDraft(state.schedule);
  }, [state.schedule]);

  useEffect(() => {
    setWebDraft(state.webConfig);
  }, [state.webConfig]);

  useEffect(() => {
    setSettingsDraft(state.settings);
  }, [state.settings]);

  useEffect(() => {
    setStickyImgError(false);
  }, [headerState.stickyAvatarUrl]);

  const isDetailView =
    route.view === 'class_detail' ||
    route.view === 'student_detail' ||
    route.view === 'bono_detail' ||
    route.view === 'payment_detail';

  const isFormView =
    route.view === 'new_class' ||
    route.view === 'edit_class' ||
    route.view === 'new_student' ||
    route.view === 'new_bono' ||
    route.view === 'new_payment';

  const isSubPageWithBack =
    isDetailView ||
    isFormView ||
    route.view === 'profile' ||
    route.view === 'schedule' ||
    route.view === 'web' ||
    route.view === 'settings';

  const isDetailOrFormView = isDetailView || isFormView;

  const activeNavTab = getActiveProNavTab(route);
  const matchedDockIndex = DOCK_ITEMS.findIndex((item) => item.id === activeNavTab);

  // Sync URL on mount / route / popstate
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const expected = buildProRoutePath(coachBasePath, route);
    if (window.location.pathname !== expected) {
      window.history.replaceState({ proRoute: route }, '', expected);
    }
    const pageTitle = COACH_PRO_ROUTE_TITLES[route.view] || 'Setmio Pro';
    document.title = `${pageTitle} · Setmio Pro`;
  }, [coachBasePath, route]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = () => {
      setRoute(resolveProRouteFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Scroll listener for list/hub pages so the top bar collapses title smoothly
  useEffect(() => {
    const onScroll = () => {
      setIsScrolledList(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [route.view]);

  useEffect(() => {
    if (!isSubPageWithBack) {
      setHeaderState({
        stickyTitle: COACH_PRO_ROUTE_TITLES[route.view],
        stickyAvatarUrl: null,
        stickyAvatarInitials: null,
        isTitleCollapsed: false,
      });
    } else if (
      route.view === 'schedule' ||
      route.view === 'web' ||
      route.view === 'settings'
    ) {
      setHeaderState({
        stickyTitle: COACH_PRO_ROUTE_TITLES[route.view],
        stickyAvatarUrl: null,
        stickyAvatarInitials: null,
        isTitleCollapsed: false,
      });
    }
  }, [isSubPageWithBack, route.view]);

  const navigateTab = useCallback(
    (tab: CoachProNavTab) => {
      originStackRef.current = [];
      setClassDraft(undefined);
      setBonoPreselectStudentId('');
      setPaymentDraft(undefined);
      const nextRoute: CoachProRoute =
        tab === 'home'
          ? { view: 'home' }
          : tab === 'classes'
            ? { view: 'classes' }
            : tab === 'students'
              ? { view: 'students' }
              : tab === 'bonos'
                ? { view: 'bonos' }
                : { view: 'more' };
      setRoute(nextRoute);
      if (typeof window !== 'undefined') {
        window.history.pushState({ proRoute: nextRoute }, '', buildProRoutePath(coachBasePath, nextRoute));
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [coachBasePath]
  );

  const openRoute = useCallback(
    (nextRoute: CoachProRoute, opts?: { replace?: boolean }) => {
      if (nextRoute.view === 'new_class' && !opts?.replace) {
        // Explicit generic opens clear draft via caller; keep if set right before calling openRoute
      }
      if (!opts?.replace) {
        originStackRef.current.push(route);
      }
      setRoute(nextRoute);
      if (typeof window !== 'undefined') {
        const nextUrl = buildProRoutePath(coachBasePath, nextRoute);
        if (opts?.replace) {
          window.history.replaceState({ proRoute: nextRoute }, '', nextUrl);
        } else {
          window.history.pushState({ proRoute: nextRoute }, '', nextUrl);
        }
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [coachBasePath, route]
  );

  const openGenericNewClass = useCallback(() => {
    setClassDraft(undefined);
    openRoute({ view: 'new_class' });
  }, [openRoute]);

  const openGenericNewBono = useCallback(() => {
    setBonoPreselectStudentId('');
    openRoute({ view: 'new_bono' });
  }, [openRoute]);

  const openGenericNewPayment = useCallback(() => {
    setPaymentDraft(undefined);
    openRoute({ view: 'new_payment' });
  }, [openRoute]);

  const getFallbackParent = (current: CoachProRoute): CoachProRoute => {
    switch (current.view) {
      case 'class_detail':
      case 'new_class':
      case 'edit_class':
        return { view: 'classes' };
      case 'student_detail':
      case 'new_student':
        return { view: 'students' };
      case 'bono_detail':
      case 'new_bono':
      case 'payment_detail':
      case 'new_payment':
        return { view: 'bonos' };
      case 'profile':
      case 'schedule':
      case 'web':
      case 'settings':
        return { view: 'more' };
      default:
        return { view: 'home' };
    }
  };

  const handleBack = useCallback(() => {
    const prev = originStackRef.current.pop();
    const target = prev || getFallbackParent(route);
    setClassDraft(undefined);
    setBonoPreselectStudentId('');
    setPaymentDraft(undefined);
    setRoute(target);
    if (typeof window !== 'undefined') {
      window.history.replaceState({ proRoute: target }, '', buildProRoutePath(coachBasePath, target));
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [coachBasePath, route]);

  const handleSyncHeader = useCallback((next: CoachProHeaderSyncPayload) => {
    setHeaderState(next);
  }, []);

  // Derived metrics (strictly from visible state lists)
  const sortedClasses = useMemo(
    () => [...state.classes].sort((a, b) => proClassSortKey(a).localeCompare(proClassSortKey(b))),
    [state.classes]
  );

  const todayClasses = useMemo(
    () => sortedClasses.filter((c) => isProDateToday(c.date)),
    [sortedClasses]
  );

  const nextClass = useMemo(() => {
    const upcoming = sortedClasses.filter((c) => c.status === 'confirmed');
    return upcoming[0] || todayClasses[0] || null;
  }, [sortedClasses, todayClasses]);

  const activeBonosCount = useMemo(
    () => state.bonos.filter((b) => b.status === 'active' && b.usedSessions < b.totalSessions).length,
    [state.bonos]
  );

  const sortedPayments = useMemo(
    () => [...state.payments].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)),
    [state.payments]
  );

  const paymentSummary = useMemo(() => {
    const paid = state.payments.filter((p) => p.status === 'paid');
    const pending = state.payments.filter((p) => p.status === 'pending');
    const todayPaid = paid.filter((p) => isProDateToday(p.date));
    const byMethod: Record<CoachProPaymentMethod, number> = {
      Bizum: 0,
      Transferencia: 0,
      Tarjeta: 0,
      Efectivo: 0,
    };
    paid.forEach((p) => {
      byMethod[p.method] = roundMoney(byMethod[p.method] + p.amount);
    });
    const totalPaid = roundMoney(paid.reduce((acc, p) => acc + p.amount, 0));
    const totalPending = roundMoney(pending.reduce((acc, p) => acc + p.amount, 0));
    const totalToday = roundMoney(todayPaid.reduce((acc, p) => acc + p.amount, 0));
    return { totalPaid, totalPending, totalToday, byMethod };
  }, [state.payments]);

  const filteredClasses = useMemo(() => {
    if (classFilter === 'all') return sortedClasses;
    if (classFilter === 'completed') return sortedClasses.filter((c) => c.status === 'completed');
    return sortedClasses.filter((c) => c.type === classFilter);
  }, [sortedClasses, classFilter]);

  const filteredStudents = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    const list = [...state.students].sort((a, b) => a.name.localeCompare(b.name, 'es'));
    if (!q) return list;
    return list.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.goal.toLowerCase().includes(q) ||
        s.position.toLowerCase().includes(q)
    );
  }, [state.students, studentQuery]);

  const filteredBonos = useMemo(() => {
    if (bonoFilter === 'all') return state.bonos;
    if (bonoFilter === 'active') return state.bonos.filter((b) => b.usedSessions < b.totalSessions);
    return state.bonos.filter((b) => b.usedSessions >= b.totalSessions);
  }, [state.bonos, bonoFilter]);

  const filteredPayments = useMemo(() => {
    if (paymentFilter === 'all') return sortedPayments;
    return sortedPayments.filter((p) => p.status === paymentFilter);
  }, [sortedPayments, paymentFilter]);

  // Actions
  const handleToggleClassCompleted = useCallback(
    (cls: CoachProClass) => {
      const nextStatus: CoachProClass['status'] = cls.status === 'completed' ? 'confirmed' : 'completed';
      setState((prev) => {
        const classes = prev.classes.map((item) =>
          item.id === cls.id ? { ...item, status: nextStatus } : item
        );
        const bonos = cls.bonoId
          ? prev.bonos.map((b) => {
              if (b.id !== cls.bonoId) return b;
              const delta = nextStatus === 'completed' ? 1 : -1;
              const nextUsed = Math.max(0, Math.min(b.totalSessions, b.usedSessions + delta));
              return {
                ...b,
                usedSessions: nextUsed,
                status: nextUsed >= b.totalSessions ? ('exhausted' as const) : ('active' as const),
              };
            })
          : prev.bonos;
        return { ...prev, classes, bonos };
      });
      triggerDemoToast(
        nextStatus === 'completed' ? 'Clase impartida' : 'Clase reabierta',
        nextStatus === 'completed'
          ? 'La sesión ha quedado registrada como impartida.'
          : 'La clase vuelve a estar pendiente en tu agenda.',
        'success'
      );
    },
    [triggerDemoToast]
  );

  const handleSaveClassNote = useCallback(
    (classId: string, note: string) => {
      setState((prev) => ({
        ...prev,
        classes: prev.classes.map((c) => (c.id === classId ? { ...c, sessionNote: note } : c)),
      }));
      triggerDemoToast('Nota guardada', 'Las notas de seguimiento se han actualizado.', 'success');
    },
    [triggerDemoToast]
  );

  const handleDeleteClass = useCallback(
    (classId: string) => {
      setState((prev) => ({
        ...prev,
        classes: prev.classes.filter((c) => c.id !== classId),
      }));
      triggerDemoToast('Clase eliminada', 'Se ha retirado la clase de tu agenda.', 'info');
      openRoute({ view: 'classes' }, { replace: true });
    },
    [openRoute, triggerDemoToast]
  );

  const handleCreateOrUpdateClass = useCallback(
    (values: CoachProClassFormValues, editId?: string) => {
      if (editId) {
        setState((prev) => ({
          ...prev,
          classes: prev.classes.map((c) => (c.id === editId ? { ...c, ...values } : c)),
        }));
        setClassDraft(undefined);
        triggerDemoToast('Clase actualizada', 'Los cambios se han guardado en tu agenda.', 'success');
        openRoute({ view: 'class_detail', id: editId }, { replace: true });
        return;
      }
      const newId = `cl-${Date.now()}`;
      const newClass: CoachProClass = {
        id: newId,
        ...values,
        status: 'confirmed',
      };
      setState((prev) => ({
        ...prev,
        classes: [...prev.classes, newClass],
      }));
      setClassDraft(undefined);
      triggerDemoToast('Clase creada', 'La nueva sesión ya aparece en tu agenda.', 'success');
      openRoute({ view: 'class_detail', id: newId }, { replace: true });
    },
    [openRoute, triggerDemoToast]
  );

  const handleSaveStudentNotes = useCallback(
    (studentId: string, notes: string) => {
      setState((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.id === studentId ? { ...s, notes } : s)),
      }));
      triggerDemoToast('Notas guardadas', 'Se han actualizado las notas técnicas del alumno.', 'success');
    },
    [triggerDemoToast]
  );

  const handleDeleteStudent = useCallback(
    (studentId: string) => {
      setState((prev) => ({
        ...prev,
        students: prev.students.filter((s) => s.id !== studentId),
      }));
      triggerDemoToast('Alumno eliminado', 'La ficha se ha retirado de tu cartera.', 'info');
      openRoute({ view: 'students' }, { replace: true });
    },
    [openRoute, triggerDemoToast]
  );

  const handleCreateStudent = useCallback(
    (payload: Omit<CoachProStudent, 'id' | 'joinedDate'>) => {
      const id = `sp-${Date.now()}`;
      const newStudent: CoachProStudent = {
        ...payload,
        id,
        joinedDate: getTodayIso(),
      };
      setState((prev) => ({
        ...prev,
        students: [...prev.students, newStudent],
      }));
      triggerDemoToast('Alumno creado', `${newStudent.name} añadido a tu cartera.`, 'success');
      openRoute({ view: 'student_detail', id }, { replace: true });
    },
    [openRoute, triggerDemoToast]
  );

  const handleConsumeBonoSession = useCallback(
    (bonoId: string) => {
      setState((prev) => ({
        ...prev,
        bonos: prev.bonos.map((b) => {
          if (b.id !== bonoId || b.usedSessions >= b.totalSessions) return b;
          const nextUsed = b.usedSessions + 1;
          return {
            ...b,
            usedSessions: nextUsed,
            status: nextUsed >= b.totalSessions ? ('exhausted' as const) : ('active' as const),
          };
        }),
      }));
      triggerDemoToast('Sesión descontada', 'Se ha restado 1 sesión disponible del bono.', 'success');
    },
    [triggerDemoToast]
  );

  const handleDeleteBono = useCallback(
    (bonoId: string) => {
      setState((prev) => ({
        ...prev,
        bonos: prev.bonos.filter((b) => b.id !== bonoId),
      }));
      triggerDemoToast('Bono eliminado', 'El bono ha sido retirado del listado.', 'info');
      openRoute({ view: 'bonos' }, { replace: true });
    },
    [openRoute, triggerDemoToast]
  );

  const handleCreateBono = useCallback(
    (payload: {
      studentId: string;
      studentName: string;
      title: string;
      totalSessions: number;
      price: number;
      method: CoachProPaymentMethod;
      paid: boolean;
      notes?: string;
    }) => {
      const bonoId = `bn-${Date.now()}`;
      const paymentId = `pg-${Date.now()}`;
      const refNum = 200 + state.payments.length + 1;
      const newBono: CoachProBono = {
        id: bonoId,
        studentId: payload.studentId,
        studentName: payload.studentName,
        title: payload.title,
        totalSessions: payload.totalSessions,
        usedSessions: 0,
        price: payload.price,
        purchasedDate: getTodayIso(),
        expiresDate: getRelativeIsoDate(90),
        status: 'active',
        notes: payload.notes,
      };
      const newPayment: CoachProPayment = {
        id: paymentId,
        studentId: payload.studentId,
        studentName: payload.studentName,
        concept: payload.title,
        kind: 'bono',
        relatedId: bonoId,
        date: getTodayIso(),
        amount: payload.price,
        method: payload.method,
        status: payload.paid ? 'paid' : 'pending',
        reference: `PG-2026-${refNum}`,
        notes: payload.notes,
      };
      setState((prev) => ({
        ...prev,
        bonos: [newBono, ...prev.bonos],
        payments: [newPayment, ...prev.payments],
      }));
      setBonoPreselectStudentId('');
      triggerDemoToast('Bono creado', 'Se ha generado también el movimiento de pago asociado.', 'success');
      openRoute({ view: 'bono_detail', id: bonoId }, { replace: true });
    },
    [openRoute, state.payments.length, triggerDemoToast]
  );

  const handleCreatePayment = useCallback(
    (payload: Omit<CoachProPayment, 'id' | 'reference'>) => {
      const id = `pg-${Date.now()}`;
      const refNum = 200 + state.payments.length + 1;
      const newPayment: CoachProPayment = {
        ...payload,
        id,
        reference: `PG-2026-${refNum}`,
      };
      setState((prev) => ({
        ...prev,
        payments: [newPayment, ...prev.payments],
      }));
      setPaymentDraft(undefined);
      triggerDemoToast('Pago registrado', `${formatMoneyEur(payload.amount)} añadido a tus movimientos.`, 'success');
      openRoute({ view: 'payment_detail', id }, { replace: true });
    },
    [openRoute, state.payments.length, triggerDemoToast]
  );

  const handleTogglePaymentPaid = useCallback(
    (paymentId: string) => {
      setState((prev) => ({
        ...prev,
        payments: prev.payments.map((p) =>
          p.id === paymentId ? { ...p, status: p.status === 'paid' ? 'pending' : 'paid' } : p
        ),
      }));
      triggerDemoToast('Estado actualizado', 'El movimiento de pago se ha actualizado.', 'success');
    },
    [triggerDemoToast]
  );

  const handleCopyReceipt = useCallback(
    (payment: CoachProPayment) => {
      const text = `Recibo Setmio Pro · ${payment.reference}\n${state.profile.name}\nAlumno: ${payment.studentName}\nConcepto: ${payment.concept}\nImporte: ${formatMoneyEur(payment.amount)} (${payment.method})\nEstado: ${payment.status === 'paid' ? 'Cobrado' : 'Pendiente'}`;
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      triggerDemoToast('Recibo copiado', `Referencia ${payment.reference} lista para compartir.`, 'success');
    },
    [state.profile.name, triggerDemoToast]
  );

  const handleDeletePayment = useCallback(
    (paymentId: string) => {
      setState((prev) => ({
        ...prev,
        payments: prev.payments.filter((p) => p.id !== paymentId),
      }));
      triggerDemoToast('Pago eliminado', 'El movimiento se ha retirado del historial.', 'info');
      openRoute({ view: 'bonos' }, { replace: true });
    },
    [openRoute, triggerDemoToast]
  );

  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const invalid = scheduleDraft.find(
      (d) =>
        d.active &&
        (d.morningStart >= d.morningEnd || (d.afternoonEnabled && d.afternoonStart >= d.afternoonEnd))
    );
    if (invalid) {
      setScheduleError(`Revisa el tramo horario de ${invalid.day}: la hora de inicio debe ser anterior a la de cierre.`);
      return;
    }
    setScheduleError(null);
    setState((prev) => ({ ...prev, schedule: scheduleDraft }));
    triggerDemoToast('Horarios actualizados', 'Tu disponibilidad semanal se ha guardado.', 'success');
  };

  const handleSaveWebConfig = (e: React.FormEvent) => {
    e.preventDefault();
    setState((prev) => ({
      ...prev,
      webConfig: {
        ...webDraft,
        slug: webDraft.slug.trim() || 'varelacoach',
        headline: webDraft.headline.trim() || prev.webConfig.headline,
      },
    }));
    triggerDemoToast('Web guardada', 'Los cambios en tu web marca blanca se han aplicado.', 'success');
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setState((prev) => ({ ...prev, settings: settingsDraft }));
    triggerDemoToast('Ajustes guardados', 'Tus tarifas y preferencias se han actualizado.', 'success');
  };

  const handleResetDemo = () => {
    const fresh = getInitialCoachProState();
    setState(fresh);
    setConfirmResetOpen(false);
    triggerDemoToast('Demo restablecida', 'Se han restaurado los datos iniciales de Setmio Pro.', 'info');
    navigateTab('home');
  };

  const showCollapsedTitle = isSubPageWithBack
    ? route.view === 'schedule' || route.view === 'web' || route.view === 'settings'
      ? isScrolledList
      : headerState.isTitleCollapsed
    : isScrolledList;

  const hideHeaderBottomBorder = isSubPageWithBack ? !showCollapsedTitle : !isScrolledList;

  const activeClassRecord =
    route.view === 'class_detail' || route.view === 'edit_class'
      ? state.classes.find((c) => c.id === route.id) || null
      : null;
  const activeStudentRecord =
    route.view === 'student_detail' ? state.students.find((s) => s.id === route.id) || null : null;
  const activeBonoRecord =
    route.view === 'bono_detail' ? state.bonos.find((b) => b.id === route.id) || null : null;
  const activePaymentRecord =
    route.view === 'payment_detail' ? state.payments.find((p) => p.id === route.id) || null : null;

  const firstName = state.profile.name.split(' ')[0] || 'Carlos';

  return (
    <div
      data-setmio-pro="true"
      className="min-h-screen bg-[#F5F7F8] dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-slate-100 flex flex-col pb-28 md:pb-12 transition-colors"
    >
      {/* Barra superior idéntica al diseño maestro */}
      <header
        data-pro-header="true"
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
                      data-pro-header-avatar="true"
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
                  <span className="text-[14.5px] sm:text-[15px] leading-tight font-extrabold tracking-tight text-[#0B1A2D] dark:text-white truncate">
                    {headerState.stickyTitle}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="relative flex items-center min-w-0 h-10 flex-1 overflow-hidden">
              {!showCollapsedTitle ? (
                <button
                  type="button"
                  onClick={() => navigateTab('home')}
                  className="inline-flex min-w-0 max-w-[140px] sm:max-w-[170px] items-center rounded-md p-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B7F229] cursor-pointer animate-in fade-in duration-150 motion-reduce:animate-none"
                  title="Ir a inicio"
                  aria-label="Ir a inicio"
                >
                  <SetmioLogo variant="horizontal" size="md" className="max-w-full" />
                </button>
              ) : (
                <div className="inline-flex items-center min-w-0 w-full animate-in fade-in duration-150 motion-reduce:animate-none">
                  <span className="block w-full text-[15.5px] leading-tight font-extrabold text-[#0B1A2D] dark:text-white tracking-tight truncate whitespace-nowrap">
                    {COACH_PRO_ROUTE_TITLES[route.view]}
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
            onOpenProfileModal={() => openRoute({ view: 'profile' })}
          />
        </div>
      </header>

      <main className="max-w-6xl mx-auto w-full px-3.5 sm:px-6 py-4 sm:py-6 space-y-5 sm:space-y-6 flex-1">
        {/* Navegación de escritorio */}
        {!isDetailOrFormView && (
          <nav aria-label="Páginas de Setmio Pro" className="hidden md:block">
            <div className={ADMIN_TABS_TRACK}>
              {DESKTOP_TABS.map(({ id, label, icon: Icon }) => {
                const targetRoute: CoachProRoute =
                  id === 'home'
                    ? { view: 'home' }
                    : id === 'classes'
                      ? { view: 'classes' }
                      : id === 'students'
                        ? { view: 'students' }
                        : id === 'bonos'
                          ? { view: 'bonos' }
                          : { view: 'more' };
                const href = buildProRoutePath(coachBasePath, targetRoute);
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
            1. INICIO (/club/varelacoach/coach)
            ================================================================== */}
        {route.view === 'home' && (
          <section data-pro-page="home" className="space-y-5 animate-in fade-in duration-150 motion-reduce:animate-none">
            <PageHeroHeading
              eyebrow={`${state.profile.name} · Setmio Pro`}
              title={`Hola, ${firstName}`}
              subtitle={`${pluralEs(todayClasses.length, 'clase hoy', 'clases hoy')} · ${pluralEs(activeBonosCount, 'bono activo', 'bonos activos')} · ${formatMoneyEur(paymentSummary.totalToday)} cobrado hoy`}
              action={
                <>
                  <button
                    type="button"
                    onClick={openGenericNewClass}
                    className={ADMIN_BTN_PRIMARY}
                  >
                    <Plus className="w-4 h-4 shrink-0" />
                    <span>Nueva clase</span>
                  </button>
                  <button
                    type="button"
                    onClick={openGenericNewPayment}
                    className={ADMIN_BTN_SECONDARY}
                  >
                    <Banknote className="w-4 h-4 shrink-0" />
                    <span>Registrar pago</span>
                  </button>
                </>
              }
            />

            {/* Accesos rápidos */}
            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {[
                { label: 'Clases', icon: Calendar, onClick: () => navigateTab('classes') },
                { label: 'Alumnos', icon: Users, onClick: () => navigateTab('students') },
                { label: 'Bonos', icon: Ticket, onClick: () => navigateTab('bonos') },
                { label: 'Horarios', icon: Clock, onClick: () => openRoute({ view: 'schedule' }) },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.onClick}
                    className="flex flex-col items-center gap-1.5 py-2 rounded-[18px] hover:bg-white/70 dark:hover:bg-[#0E2239]/70 transition cursor-pointer active:scale-[0.97]"
                  >
                    <span className="w-12 h-12 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-[#B7F229] shadow-2xs">
                      <Icon className="w-5 h-5" strokeWidth={2} />
                    </span>
                    <span className="text-[11.5px] font-bold text-[#0B1A2D] dark:text-slate-200 whitespace-nowrap">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Próxima clase destacada */}
            {nextClass && (
              <button
                type="button"
                onClick={() => openRoute({ view: 'class_detail', id: nextClass.id })}
                className="w-full text-left rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] text-white p-5 sm:p-6 space-y-3 hover:brightness-105 transition cursor-pointer active:scale-[0.99]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#B7F229]">
                    Próxima clase
                  </span>
                  <span className="text-xs font-semibold text-slate-300 tabular-nums">
                    {formatProDate(nextClass.date)} · {nextClass.time}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="text-xl sm:text-2xl font-extrabold tracking-tight leading-snug break-words">
                      {nextClass.studentName}
                    </div>
                    <div className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {classTypeLabel(nextClass.type)} · {nextClass.focusTopic}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-300 pt-1">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-[#B7F229]" />
                      <span className="break-words">{nextClass.venue}</span>
                    </div>
                  </div>
                  <span className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center shrink-0 mt-1">
                    <ChevronRight className="w-5 h-5 text-white" />
                  </span>
                </div>
              </button>
            )}

            {/* Resumen derivado de listas visibles */}
            <section className={`${ADMIN_CARD_CLASS} rounded-[24px] p-5 space-y-3`}>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">Resumen</h2>
                <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                  {pluralEs(state.students.length, 'alumno', 'alumnos')}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-1">
                <div className="space-y-0.5">
                  <div className="text-xl font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                    {todayClasses.length}
                  </div>
                  <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400">
                    Clases hoy
                  </div>
                </div>
                <div className="space-y-0.5">
                  <div className="text-xl font-extrabold tabular-nums text-[#3F6212] dark:text-[#B7F229]">
                    {formatMoneyEur(paymentSummary.totalToday)}
                  </div>
                  <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400">
                    Cobrado hoy
                  </div>
                </div>
                <div className="space-y-0.5">
                  <div className="text-xl font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                    {formatMoneyEur(paymentSummary.totalPaid)}
                  </div>
                  <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400">
                    Total cobrado
                  </div>
                </div>
                <div className="space-y-0.5">
                  <div className="text-xl font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                    {activeBonosCount}
                  </div>
                  <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400">
                    Bonos activos
                  </div>
                </div>
              </div>
            </section>

            {/* Agenda de hoy */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 px-1">
                <h2 className="text-[17px] font-bold text-[#0B1A2D] dark:text-white">Agenda de hoy</h2>
                <button
                  type="button"
                  onClick={() => navigateTab('classes')}
                  className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
                >
                  Ver todas
                </button>
              </div>
              {todayClasses.length === 0 ? (
                <div className={`${ADMIN_CARD_CLASS} rounded-[20px] p-5 text-sm text-[#64748B] dark:text-slate-400 text-center`}>
                  Hoy no tienes clases programadas.
                </div>
              ) : (
                <div className={ADMIN_DIVIDER_LIST_CLASS}>
                  {todayClasses.map((cls) => (
                    <button
                      key={cls.id}
                      type="button"
                      onClick={() => openRoute({ view: 'class_detail', id: cls.id })}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-[11.5px] font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                          {cls.time} · {classTypeLabel(cls.type)}
                        </div>
                        <div className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white break-words">
                          {cls.studentName}
                        </div>
                        <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                          {cls.venue}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`text-[11px] font-bold ${
                            cls.status === 'completed'
                              ? 'text-[#3F6212] dark:text-[#B7F229]'
                              : 'text-[#64748B] dark:text-slate-300'
                          }`}
                        >
                          {cls.status === 'completed' ? 'Impartida' : 'Programada'}
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#64748B]" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Pagos recientes */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 px-1">
                <h2 className="text-[17px] font-bold text-[#0B1A2D] dark:text-white">Últimos cobros</h2>
                <button
                  type="button"
                  onClick={() => navigateTab('bonos')}
                  className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
                >
                  Ver bonos y pagos
                </button>
              </div>
              <div className={ADMIN_DIVIDER_LIST_CLASS}>
                {sortedPayments.slice(0, 4).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => openRoute({ view: 'payment_detail', id: p.id })}
                    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-[14.5px] font-extrabold text-[#0B1A2D] dark:text-white break-words">
                        {p.studentName}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                        {p.concept} · {p.method} · {formatProDate(p.date)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right">
                        <div className="text-sm font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                          {formatMoneyEur(p.amount)}
                        </div>
                        <div
                          className={`text-[11px] font-bold ${
                            p.status === 'paid'
                              ? 'text-[#3F6212] dark:text-[#B7F229]'
                              : 'text-[#64748B] dark:text-slate-300'
                          }`}
                        >
                          {p.status === 'paid' ? 'Cobrado' : 'Pendiente'}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#64748B]" />
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </section>
        )}

        {/* ==================================================================
            2. CLASES (/club/varelacoach/coach/clases)
            ================================================================== */}
        {route.view === 'classes' && (
          <section data-pro-page="classes" className="space-y-4 animate-in fade-in duration-150 motion-reduce:animate-none">
            <PageHeroHeading
              eyebrow="Agenda privada · Setmio Pro"
              title="Clases"
              subtitle={`${pluralEs(filteredClasses.length, 'clase', 'clases')} en vista`}
              action={
                <button type="button" onClick={openGenericNewClass} className={ADMIN_BTN_PRIMARY}>
                  <Plus className="w-4 h-4 shrink-0" />
                  <span>Nueva clase</span>
                </button>
              }
            />

            <div className="flex flex-wrap gap-2">
              {([
                { id: 'all', label: 'Todas' },
                { id: 'individual', label: 'Individuales' },
                { id: 'pair', label: 'Parejas' },
                { id: 'small_group', label: 'Grupos' },
                { id: 'completed', label: 'Impartidas' },
              ] as const).map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setClassFilter(chip.id)}
                  className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold border transition cursor-pointer whitespace-nowrap ${
                    classFilter === chip.id
                      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                      : 'bg-white dark:bg-[#0E2239] text-[#475569] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {filteredClasses.length === 0 ? (
              <div className={`${ADMIN_CARD_CLASS} rounded-[20px] p-6 text-center text-sm text-[#64748B] dark:text-slate-400`}>
                No hay clases para este filtro.
              </div>
            ) : (
              <div className={ADMIN_DIVIDER_LIST_CLASS}>
                {filteredClasses.map((cls) => (
                  <button
                    key={cls.id}
                    type="button"
                    onClick={() => openRoute({ view: 'class_detail', id: cls.id })}
                    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-[11.5px] font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                        {formatProDate(cls.date)} · {cls.time} · {classTypeLabel(cls.type)}
                      </div>
                      <div className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white break-words">
                        {cls.studentName}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                        {cls.venue}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right">
                        <div className="text-sm font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                          {formatMoneyEur(cls.price)}
                        </div>
                        <div
                          className={`text-[11px] font-bold ${
                            cls.status === 'completed'
                              ? 'text-[#3F6212] dark:text-[#B7F229]'
                              : 'text-[#64748B] dark:text-slate-300'
                          }`}
                        >
                          {cls.status === 'completed' ? 'Impartida' : cls.paymentSource === 'bono' ? 'Con bono' : 'Programada'}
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
            3. ALUMNOS (/club/varelacoach/coach/alumnos)
            ================================================================== */}
        {route.view === 'students' && (
          <section data-pro-page="students" className="space-y-4 animate-in fade-in duration-150 motion-reduce:animate-none">
            <PageHeroHeading
              eyebrow="Cartera privada · Setmio Pro"
              title="Alumnos"
              subtitle={`${pluralEs(filteredStudents.length, 'alumno', 'alumnos')}`}
              action={
                <button
                  type="button"
                  onClick={() => openRoute({ view: 'new_student' })}
                  className={ADMIN_BTN_PRIMARY}
                >
                  <Plus className="w-4 h-4 shrink-0" />
                  <span>Nuevo alumno</span>
                </button>
              }
            />

            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={studentQuery}
                onChange={(e) => setStudentQuery(e.target.value)}
                placeholder="Buscar alumno por nombre, posición u objetivo..."
                className={`${ADMIN_INPUT_CLASS} pl-10 rounded-full`}
              />
            </div>

            {filteredStudents.length === 0 ? (
              <div className={`${ADMIN_CARD_CLASS} rounded-[20px] p-6 text-center text-sm text-[#64748B] dark:text-slate-400`}>
                Ningún alumno coincide con tu búsqueda.
              </div>
            ) : (
              <div className={ADMIN_DIVIDER_LIST_CLASS}>
                {filteredStudents.map((st) => {
                  const countClasses = state.classes.filter((c) => c.studentIds.includes(st.id)).length;
                  const remaining = state.bonos
                    .filter((b) => b.studentId === st.id && b.usedSessions < b.totalSessions)
                    .reduce((acc, b) => acc + Math.max(0, b.totalSessions - b.usedSessions), 0);
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => openRoute({ view: 'student_detail', id: st.id })}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-white dark:text-[#B7F229] flex items-center justify-center text-xs font-extrabold shrink-0">
                          {getInitials(st.name)}
                        </div>
                        <div className="min-w-0 space-y-0.5">
                          <div className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white truncate">
                            {st.name}
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                            Nivel {formatProLevel(st.level)} · {st.hand} · {st.position}
                          </div>
                          <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
                            {pluralEs(countClasses, 'clase', 'clases')}
                            {remaining > 0 ? ` · ${pluralEs(remaining, 'sesión de bono', 'sesiones de bono')}` : ' · Sin bono activo'}
                          </div>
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
            4. BONOS Y PAGOS (/club/varelacoach/coach/bonos)
            ================================================================== */}
        {route.view === 'bonos' && (
          <section data-pro-page="bonos" className="space-y-5 animate-in fade-in duration-150 motion-reduce:animate-none">
            <PageHeroHeading
              eyebrow="Cobros directos · Setmio Pro"
              title="Bonos y pagos"
              subtitle={`${pluralEs(activeBonosCount, 'bono activo', 'bonos activos')} · ${formatMoneyEur(paymentSummary.totalPaid)} cobrado`}
              action={
                <>
                  <button type="button" onClick={openGenericNewBono} className={ADMIN_BTN_PRIMARY}>
                    <Plus className="w-4 h-4 shrink-0" />
                    <span>Nuevo bono</span>
                  </button>
                  <button type="button" onClick={openGenericNewPayment} className={ADMIN_BTN_SECONDARY}>
                    <Banknote className="w-4 h-4 shrink-0" />
                    <span>Registrar pago</span>
                  </button>
                </>
              }
            />

            {/* Tarjeta resumen derivada */}
            <section className="rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] text-white p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs font-semibold text-slate-300">Total cobrado</div>
                  <div className="text-2xl sm:text-3xl font-extrabold tabular-nums text-[#B7F229] mt-0.5">
                    {formatMoneyEur(paymentSummary.totalPaid)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-semibold text-slate-300">Pendiente</div>
                  <div className="text-2xl sm:text-3xl font-extrabold tabular-nums text-white mt-0.5">
                    {formatMoneyEur(paymentSummary.totalPending)}
                  </div>
                </div>
              </div>
              <div className="pt-3.5 border-t border-white/12 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                {COACH_PRO_PAYMENT_METHODS.map((method) => (
                  <div key={method} className="space-y-0.5">
                    <div className="text-slate-300">{method}</div>
                    <div className="font-extrabold tabular-nums text-white text-sm">
                      {formatMoneyEur(paymentSummary.byMethod[method])}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Sección Bonos */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <h2 className="text-[17px] font-bold text-[#0B1A2D] dark:text-white">Bonos</h2>
                <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                  {pluralEs(filteredBonos.length, 'bono', 'bonos')}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {([
                  { id: 'all', label: 'Todos' },
                  { id: 'active', label: 'Activos' },
                  { id: 'exhausted', label: 'Agotados' },
                ] as const).map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setBonoFilter(chip.id)}
                    className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                      bonoFilter === chip.id
                        ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                        : 'bg-white dark:bg-[#0E2239] text-[#475569] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              {filteredBonos.length === 0 ? (
                <div className={`${ADMIN_CARD_CLASS} rounded-[20px] p-5 text-sm text-[#64748B] dark:text-slate-400 text-center`}>
                  No hay bonos para este filtro.
                </div>
              ) : (
                <div className={ADMIN_DIVIDER_LIST_CLASS}>
                  {filteredBonos.map((b) => {
                    const left = Math.max(0, b.totalSessions - b.usedSessions);
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => openRoute({ view: 'bono_detail', id: b.id })}
                        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="text-[14.5px] font-extrabold text-[#0B1A2D] dark:text-white break-words">
                            {b.title}
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                            {b.studentName} · {b.usedSessions}/{b.totalSessions} usadas
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <div className="text-right">
                            <div className="text-sm font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                              {formatMoneyEur(b.price)}
                            </div>
                            <div
                              className={`text-[11px] font-bold tabular-nums ${
                                left > 0 ? 'text-[#3F6212] dark:text-[#B7F229]' : 'text-[#64748B]'
                              }`}
                            >
                              {left > 0 ? `${left} disp.` : 'Agotado'}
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

            {/* Sección Pagos */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <h2 className="text-[17px] font-bold text-[#0B1A2D] dark:text-white">Pagos</h2>
                <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                  {pluralEs(filteredPayments.length, 'movimiento', 'movimientos')}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {([
                  { id: 'all', label: 'Todos' },
                  { id: 'paid', label: 'Cobrados' },
                  { id: 'pending', label: 'Pendientes' },
                ] as const).map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setPaymentFilter(chip.id)}
                    className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                      paymentFilter === chip.id
                        ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                        : 'bg-white dark:bg-[#0E2239] text-[#475569] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              {filteredPayments.length === 0 ? (
                <div className={`${ADMIN_CARD_CLASS} rounded-[20px] p-5 text-sm text-[#64748B] dark:text-slate-400 text-center`}>
                  No hay pagos para este filtro.
                </div>
              ) : (
                <div className={ADMIN_DIVIDER_LIST_CLASS}>
                  {filteredPayments.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => openRoute({ view: 'payment_detail', id: p.id })}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-[14.5px] font-extrabold text-[#0B1A2D] dark:text-white break-words">
                          {p.studentName}
                        </div>
                        <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                          {p.concept} · {p.method} · {formatProDate(p.date)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="text-right">
                          <div className="text-sm font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                            {formatMoneyEur(p.amount)}
                          </div>
                          <div
                            className={`text-[11px] font-bold ${
                              p.status === 'paid'
                                ? 'text-[#3F6212] dark:text-[#B7F229]'
                                : 'text-[#64748B] dark:text-slate-300'
                            }`}
                          >
                            {p.status === 'paid' ? 'Cobrado' : 'Pendiente'}
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#64748B]" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </section>
        )}

        {/* ==================================================================
            5. MÁS (/club/varelacoach/coach/mas)
            ================================================================== */}
        {route.view === 'more' && (
          <section data-pro-page="more" className="space-y-5 animate-in fade-in duration-150 motion-reduce:animate-none max-w-2xl mx-auto">
            <PageHeroHeading
              eyebrow="Cuenta profesional · Setmio Pro"
              title="Más"
              subtitle={`${state.profile.name} · ${state.webConfig.customDomain}`}
            />

            <div className={ADMIN_DIVIDER_LIST_CLASS}>
              {[
                {
                  id: 'profile',
                  label: 'Mi perfil',
                  description: `${state.profile.title} · ${state.profile.city}`,
                  icon: User,
                  onClick: () => openRoute({ view: 'profile' }),
                },
                {
                  id: 'schedule',
                  label: 'Horarios y disponibilidad',
                  description: `${state.schedule.filter((d) => d.active).length} días activos a la semana`,
                  icon: Clock,
                  onClick: () => openRoute({ view: 'schedule' }),
                },
                {
                  id: 'web',
                  label: 'Web marca blanca',
                  description: `${state.webConfig.customDomain} · ${state.webConfig.published ? 'Publicada' : 'Oculta'}`,
                  icon: Globe,
                  onClick: () => openRoute({ view: 'web' }),
                },
                {
                  id: 'settings',
                  label: 'Ajustes y tarifas',
                  description: `Individual ${formatMoneyEur(state.settings.individualRate)} · Bono 10 ${formatMoneyEur(state.settings.bono10Rate)}`,
                  icon: Settings,
                  onClick: () => openRoute({ view: 'settings' }),
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    className="w-full px-4 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="w-10 h-10 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-[#B7F229] shrink-0">
                        <Icon className="w-4.5 h-4.5" />
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
                          {item.label}
                        </div>
                        <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                          {item.description}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => navigateToEntityWeb(currentTenant.slug)}
                className={`${ADMIN_BTN_PRIMARY} w-full sm:flex-1`}
              >
                <ExternalLink className="w-4 h-4 shrink-0" />
                <span>Ver mi web pública</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className={`${ADMIN_BTN_SECONDARY} w-full sm:w-auto`}
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>Restablecer demo</span>
              </button>
            </div>
          </section>
        )}

        {/* ==================================================================
            6. HORARIOS (/club/varelacoach/coach/horarios)
            ================================================================== */}
        {route.view === 'schedule' && (
          <form
            data-pro-page="schedule"
            onSubmit={handleSaveSchedule}
            className="max-w-2xl mx-auto space-y-5 pb-8 animate-in fade-in duration-150 motion-reduce:animate-none"
          >
            <PageHeroHeading
              eyebrow="Más · Setmio Pro"
              title="Horarios"
              subtitle="Define tus franjas semanales de disponibilidad."
            />

            {scheduleError && (
              <div
                role="alert"
                className="rounded-[16px] border border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-xs font-semibold text-red-700 dark:text-red-300"
              >
                {scheduleError}
              </div>
            )}

            <div className="space-y-3">
              {scheduleDraft.map((day, idx) => (
                <section key={day.day} className={`${ADMIN_CARD_CLASS} rounded-[20px] p-4 space-y-3`}>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
                        {day.day}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                        {formatProScheduleSummary(day)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setScheduleError(null);
                        setScheduleDraft((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, active: !item.active } : item))
                        );
                      }}
                      className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                        day.active
                          ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                          : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
                      }`}
                    >
                      {day.active ? 'Disponible' : 'Libre'}
                    </button>
                  </div>

                  {day.active && (
                    <div className="space-y-3 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor={`m-start-${idx}`} className={ADMIN_FORM_LABEL_CLASS}>
                            Mañana inicio
                          </label>
                          <input
                            id={`m-start-${idx}`}
                            type="time"
                            value={day.morningStart}
                            onChange={(e) =>
                              setScheduleDraft((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, morningStart: e.target.value } : item
                                )
                              )
                            }
                            className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                          />
                        </div>
                        <div>
                          <label htmlFor={`m-end-${idx}`} className={ADMIN_FORM_LABEL_CLASS}>
                            Mañana fin
                          </label>
                          <input
                            id={`m-end-${idx}`}
                            type="time"
                            value={day.morningEnd}
                            onChange={(e) =>
                              setScheduleDraft((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, morningEnd: e.target.value } : item
                                )
                              )
                            }
                            className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#475569] dark:text-slate-300">
                          Turno de tarde
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setScheduleDraft((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, afternoonEnabled: !item.afternoonEnabled } : item
                              )
                            )
                          }
                          className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
                        >
                          {day.afternoonEnabled ? 'Quitar tarde' : 'Añadir tarde'}
                        </button>
                      </div>

                      {day.afternoonEnabled && (
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label htmlFor={`a-start-${idx}`} className={ADMIN_FORM_LABEL_CLASS}>
                              Tarde inicio
                            </label>
                            <input
                              id={`a-start-${idx}`}
                              type="time"
                              value={day.afternoonStart}
                              onChange={(e) =>
                                setScheduleDraft((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, afternoonStart: e.target.value } : item
                                  )
                                )
                              }
                              className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                            />
                          </div>
                          <div>
                            <label htmlFor={`a-end-${idx}`} className={ADMIN_FORM_LABEL_CLASS}>
                              Tarde fin
                            </label>
                            <input
                              id={`a-end-${idx}`}
                              type="time"
                              value={day.afternoonEnd}
                              onChange={(e) =>
                                setScheduleDraft((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, afternoonEnd: e.target.value } : item
                                  )
                                )
                              }
                              className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </section>
              ))}
            </div>

            <div className="flex justify-end">
              <button type="submit" className={`${ADMIN_BTN_PRIMARY} w-full sm:w-auto`}>
                Guardar horarios
              </button>
            </div>
          </form>
        )}

        {/* ==================================================================
            7. WEB MARCA BLANCA (/club/varelacoach/coach/web)
            ================================================================== */}
        {route.view === 'web' && (
          <form
            data-pro-page="web"
            onSubmit={handleSaveWebConfig}
            className="max-w-2xl mx-auto space-y-5 pb-8 animate-in fade-in duration-150 motion-reduce:animate-none"
          >
            <PageHeroHeading
              eyebrow="Más · Setmio Pro"
              title="Web marca blanca"
              subtitle="Personaliza tu página pública de captación de alumnos."
              action={
                <button
                  type="button"
                  onClick={() => navigateToEntityWeb(currentTenant.slug)}
                  className={ADMIN_BTN_SECONDARY}
                >
                  <ExternalLink className="w-4 h-4 shrink-0" />
                  <span>Abrir web pública</span>
                </button>
              }
            />

            {/* Vista previa en vivo */}
            <section
              className="rounded-[24px] overflow-hidden border border-[#0B1A2D] dark:border-[#1A314D] bg-[#0B1A2D] text-white p-5 sm:p-6 space-y-3"
              aria-label="Vista previa de tu web marca blanca"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-300">
                <span className="truncate">{webDraft.customDomain || `${webDraft.slug}.setmio.app`}</span>
                <span className={webDraft.published ? 'text-[#B7F229]' : 'text-slate-400'}>
                  {webDraft.published ? 'Publicada' : 'Oculta'}
                </span>
              </div>
              <div className="space-y-1.5 pt-1">
                <h2 className="text-xl sm:text-2xl font-extrabold leading-tight tracking-tight">
                  {webDraft.headline || state.profile.name}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {webDraft.subtitle}
                </p>
              </div>
              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                <span
                  className={`inline-flex items-center px-4 py-2 rounded-full text-xs font-bold ${
                    webDraft.accentTone === 'lime'
                      ? 'bg-[#B7F229] text-[#0B1A2D]'
                      : 'bg-white text-[#0B1A2D]'
                  }`}
                >
                  {webDraft.ctaLabel || 'Solicitar clase'}
                </span>
                {webDraft.showRates && (
                  <span className="text-xs text-slate-300 tabular-nums">
                    Desde {formatMoneyEur(state.settings.individualRate)}
                  </span>
                )}
              </div>
            </section>

            <section className={ADMIN_FORM_SECTION_CLASS}>
              <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Identidad y dominio</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="pro-web-slug" className={ADMIN_FORM_LABEL_CLASS}>
                    Slug Setmio
                  </label>
                  <input
                    id="pro-web-slug"
                    type="text"
                    value={webDraft.slug}
                    onChange={(e) => setWebDraft({ ...webDraft, slug: e.target.value })}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="pro-web-domain" className={ADMIN_FORM_LABEL_CLASS}>
                    Dominio propio
                  </label>
                  <input
                    id="pro-web-domain"
                    type="text"
                    value={webDraft.customDomain}
                    onChange={(e) => setWebDraft({ ...webDraft, customDomain: e.target.value })}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="pro-web-headline" className={ADMIN_FORM_LABEL_CLASS}>
                  Titular principal
                </label>
                <input
                  id="pro-web-headline"
                  type="text"
                  value={webDraft.headline}
                  onChange={(e) => setWebDraft({ ...webDraft, headline: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="pro-web-subtitle" className={ADMIN_FORM_LABEL_CLASS}>
                  Subtítulo
                </label>
                <textarea
                  id="pro-web-subtitle"
                  rows={2}
                  value={webDraft.subtitle}
                  onChange={(e) => setWebDraft({ ...webDraft, subtitle: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="pro-web-cta" className={ADMIN_FORM_LABEL_CLASS}>
                    Texto del botón principal
                  </label>
                  <input
                    id="pro-web-cta"
                    type="text"
                    value={webDraft.ctaLabel}
                    onChange={(e) => setWebDraft({ ...webDraft, ctaLabel: e.target.value })}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <span className={ADMIN_FORM_LABEL_CLASS}>Estilo del botón</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setWebDraft({ ...webDraft, accentTone: 'lime' })}
                      className={`min-h-[42px] rounded-full text-xs font-bold border transition cursor-pointer ${
                        webDraft.accentTone === 'lime'
                          ? 'bg-[#B7F229] text-[#0B1A2D] border-[#B7F229]'
                          : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#475569] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
                      }`}
                    >
                      Lima
                    </button>
                    <button
                      type="button"
                      onClick={() => setWebDraft({ ...webDraft, accentTone: 'navy' })}
                      className={`min-h-[42px] rounded-full text-xs font-bold border transition cursor-pointer ${
                        webDraft.accentTone === 'navy'
                          ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-white dark:text-[#0B1A2D]'
                          : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#475569] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
                      }`}
                    >
                      Contraste
                    </button>
                  </div>
                </div>
              </div>
            </section>

            <section className={`${ADMIN_FORM_SECTION_CLASS} divide-y divide-[#E5E7EB] dark:divide-[#1A314D] space-y-0`}>
              <ToggleSwitchRow
                id="pro-web-published"
                label="Web publicada"
                description="Permite que nuevos alumnos encuentren tu perfil y te escriban."
                checked={webDraft.published}
                onChange={(checked) => setWebDraft({ ...webDraft, published: checked })}
              />
              <ToggleSwitchRow
                id="pro-web-rates"
                label="Mostrar tarifas orientativas"
                description="Publica el precio base de clases sueltas y bonos."
                checked={webDraft.showRates}
                onChange={(checked) => setWebDraft({ ...webDraft, showRates: checked })}
              />
              <ToggleSwitchRow
                id="pro-web-testimonials"
                label="Mostrar valoraciones de alumnos"
                description="Destaca comentarios recientes de tu cartera."
                checked={webDraft.showTestimonials}
                onChange={(checked) => setWebDraft({ ...webDraft, showTestimonials: checked })}
              />
              <ToggleSwitchRow
                id="pro-web-wa"
                label="Botón directo de WhatsApp"
                description="Facilita contacto inmediato desde el móvil."
                checked={webDraft.showWhatsApp}
                onChange={(checked) => setWebDraft({ ...webDraft, showWhatsApp: checked })}
              />
            </section>

            <div className="flex justify-end">
              <button type="submit" className={`${ADMIN_BTN_PRIMARY} w-full sm:w-auto`}>
                Guardar web
              </button>
            </div>
          </form>
        )}

        {/* ==================================================================
            8. AJUSTES Y TARIFAS (/club/varelacoach/coach/ajustes)
            ================================================================== */}
        {route.view === 'settings' && (
          <form
            data-pro-page="settings"
            onSubmit={handleSaveSettings}
            className="max-w-2xl mx-auto space-y-5 pb-8 animate-in fade-in duration-150 motion-reduce:animate-none"
          >
            <PageHeroHeading
              eyebrow="Más · Setmio Pro"
              title="Ajustes y tarifas"
              subtitle="Importes por defecto al crear nuevas clases y bonos."
            />

            <section className={ADMIN_FORM_SECTION_CLASS}>
              <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Tarifas base (€)</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label htmlFor="pro-set-ind" className={ADMIN_FORM_LABEL_CLASS}>
                    Individual
                  </label>
                  <input
                    id="pro-set-ind"
                    type="number"
                    min={0}
                    step="1"
                    value={settingsDraft.individualRate}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, individualRate: Number(e.target.value) || 0 })
                    }
                    className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                  />
                </div>
                <div>
                  <label htmlFor="pro-set-pair" className={ADMIN_FORM_LABEL_CLASS}>
                    Pareja
                  </label>
                  <input
                    id="pro-set-pair"
                    type="number"
                    min={0}
                    step="1"
                    value={settingsDraft.pairRate}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, pairRate: Number(e.target.value) || 0 })
                    }
                    className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                  />
                </div>
                <div>
                  <label htmlFor="pro-set-grp" className={ADMIN_FORM_LABEL_CLASS}>
                    Grupo reducido
                  </label>
                  <input
                    id="pro-set-grp"
                    type="number"
                    min={0}
                    step="1"
                    value={settingsDraft.smallGroupRate}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, smallGroupRate: Number(e.target.value) || 0 })
                    }
                    className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="pro-set-b5" className={ADMIN_FORM_LABEL_CLASS}>
                    Bono 5 sesiones
                  </label>
                  <input
                    id="pro-set-b5"
                    type="number"
                    min={0}
                    step="1"
                    value={settingsDraft.bono5Rate}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, bono5Rate: Number(e.target.value) || 0 })
                    }
                    className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                  />
                </div>
                <div>
                  <label htmlFor="pro-set-b10" className={ADMIN_FORM_LABEL_CLASS}>
                    Bono 10 sesiones
                  </label>
                  <input
                    id="pro-set-b10"
                    type="number"
                    min={0}
                    step="1"
                    value={settingsDraft.bono10Rate}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, bono10Rate: Number(e.target.value) || 0 })
                    }
                    className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="pro-set-dur" className={ADMIN_FORM_LABEL_CLASS}>
                    Duración estándar (min)
                  </label>
                  <select
                    id="pro-set-dur"
                    value={settingsDraft.defaultDurationMinutes}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        defaultDurationMinutes: Number(e.target.value),
                      })
                    }
                    className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                  >
                    <option value={60}>60 min</option>
                    <option value={90}>90 min</option>
                    <option value={120}>120 min</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="pro-set-cancel" className={ADMIN_FORM_LABEL_CLASS}>
                    Aviso cancelación (h)
                  </label>
                  <input
                    id="pro-set-cancel"
                    type="number"
                    min={0}
                    step="1"
                    value={settingsDraft.cancellationWindowHours}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        cancellationWindowHours: Number(e.target.value) || 0,
                      })
                    }
                    className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                  />
                </div>
              </div>
            </section>

            <section className={`${ADMIN_FORM_SECTION_CLASS} divide-y divide-[#E5E7EB] dark:divide-[#1A314D] space-y-0`}>
              <ToggleSwitchRow
                id="pro-set-wa"
                label="Recordatorios por WhatsApp"
                description="Avisa al alumno 24 horas antes de su sesión."
                checked={settingsDraft.autoWhatsAppReminder}
                onChange={(checked) =>
                  setSettingsDraft({ ...settingsDraft, autoWhatsAppReminder: checked })
                }
              />
              <ToggleSwitchRow
                id="pro-set-online"
                label="Solicitudes desde la web"
                description="Acepta peticiones de nuevas clases desde tu página pública."
                checked={settingsDraft.acceptOnlineBookings}
                onChange={(checked) =>
                  setSettingsDraft({ ...settingsDraft, acceptOnlineBookings: checked })
                }
              />
              <ToggleSwitchRow
                id="pro-set-receipt"
                label="Comprobante de cobro"
                description="Genera un recibo listo para compartir tras cada pago."
                checked={settingsDraft.sendPaymentReceipts}
                onChange={(checked) =>
                  setSettingsDraft({ ...settingsDraft, sendPaymentReceipts: checked })
                }
              />
            </section>

            <div className="flex justify-end">
              <button type="submit" className={`${ADMIN_BTN_PRIMARY} w-full sm:w-auto`}>
                Guardar ajustes
              </button>
            </div>
          </form>
        )}

        {/* ==================================================================
            9. DETALLES Y FORMULARIOS
            ================================================================== */}
        {route.view === 'class_detail' &&
          (activeClassRecord ? (
            <CoachProClassDetail
              cls={activeClassRecord}
              students={state.students}
              bonos={state.bonos}
              payments={state.payments}
              onToggleCompleted={handleToggleClassCompleted}
              onSaveNote={handleSaveClassNote}
              onDelete={handleDeleteClass}
              onOpenRoute={openRoute}
              onOpenNewPaymentForClass={(cls) => {
                setPaymentDraft({
                  studentId: cls.studentIds[0],
                  concept: `${classTypeLabel(cls.type)} (${cls.durationMinutes} min)`,
                  amount: cls.price,
                  relatedId: cls.id,
                  kind: 'single_class',
                });
                openRoute({ view: 'new_payment' });
              }}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <CoachProNotFoundCard
              title="Clase no encontrada"
              description="Puede que esta clase haya sido eliminada de tu agenda."
              actionLabel="Volver a clases"
              onAction={() => openRoute({ view: 'classes' }, { replace: true })}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'new_class' && (
          <CoachProClassFormPage
            mode="create"
            students={state.students}
            bonos={state.bonos}
            settings={state.settings}
            initialDraft={classDraft}
            onSubmit={(values) => handleCreateOrUpdateClass(values)}
            onCancel={handleBack}
            onSyncHeader={handleSyncHeader}
          />
        )}

        {route.view === 'edit_class' &&
          (activeClassRecord ? (
            <CoachProClassFormPage
              mode="edit"
              students={state.students}
              bonos={state.bonos}
              settings={state.settings}
              initialClass={activeClassRecord}
              onSubmit={(values) => handleCreateOrUpdateClass(values, activeClassRecord.id)}
              onCancel={handleBack}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <CoachProNotFoundCard
              title="Clase no encontrada"
              description="No se encontró la clase que intentas editar."
              actionLabel="Volver a clases"
              onAction={() => openRoute({ view: 'classes' }, { replace: true })}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'student_detail' &&
          (activeStudentRecord ? (
            <CoachProStudentDetail
              student={activeStudentRecord}
              classes={state.classes}
              bonos={state.bonos}
              payments={state.payments}
              onSaveNotes={handleSaveStudentNotes}
              onDelete={handleDeleteStudent}
              onScheduleForStudent={(st) => {
                setClassDraft({
                  studentIds: [st.id],
                  studentName: st.name,
                  studentPhone: st.phone,
                });
                openRoute({ view: 'new_class' });
              }}
              onNewBonoForStudent={(st) => {
                setBonoPreselectStudentId(st.id);
                openRoute({ view: 'new_bono' });
              }}
              onNewPaymentForStudent={(st) => {
                setPaymentDraft({ studentId: st.id });
                openRoute({ view: 'new_payment' });
              }}
              onOpenRoute={openRoute}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <CoachProNotFoundCard
              title="Alumno no encontrado"
              description="No hemos encontrado esta ficha en tu cartera de alumnos."
              actionLabel="Volver a alumnos"
              onAction={() => openRoute({ view: 'students' }, { replace: true })}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'new_student' && (
          <CoachProStudentFormPage
            onSubmit={handleCreateStudent}
            onCancel={handleBack}
            onSyncHeader={handleSyncHeader}
          />
        )}

        {route.view === 'bono_detail' &&
          (activeBonoRecord ? (
            <CoachProBonoDetail
              bono={activeBonoRecord}
              classes={state.classes}
              payments={state.payments}
              onConsumeSession={handleConsumeBonoSession}
              onDelete={handleDeleteBono}
              onScheduleWithBono={(b) => {
                const st = state.students.find((s) => s.id === b.studentId);
                setClassDraft({
                  studentIds: [b.studentId],
                  studentName: b.studentName,
                  studentPhone: st?.phone || '+34 600 00 00 00',
                  paymentSource: 'bono',
                  bonoId: b.id,
                });
                openRoute({ view: 'new_class' });
              }}
              onOpenRoute={openRoute}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <CoachProNotFoundCard
              title="Bono no encontrado"
              description="Puede que este bono haya sido eliminado."
              actionLabel="Volver a bonos y pagos"
              onAction={() => openRoute({ view: 'bonos' }, { replace: true })}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'new_bono' && (
          <CoachProBonoFormPage
            students={state.students}
            settings={state.settings}
            preselectedStudentId={bonoPreselectStudentId}
            onSubmit={handleCreateBono}
            onCancel={handleBack}
            onSyncHeader={handleSyncHeader}
          />
        )}

        {route.view === 'payment_detail' &&
          (activePaymentRecord ? (
            <CoachProPaymentDetail
              payment={activePaymentRecord}
              onTogglePaid={handleTogglePaymentPaid}
              onCopyReceipt={handleCopyReceipt}
              onDelete={handleDeletePayment}
              onOpenRoute={openRoute}
              onSyncHeader={handleSyncHeader}
            />
          ) : (
            <CoachProNotFoundCard
              title="Pago no encontrado"
              description="No se ha encontrado este movimiento en tu historial."
              actionLabel="Volver a bonos y pagos"
              onAction={() => openRoute({ view: 'bonos' }, { replace: true })}
              onSyncHeader={handleSyncHeader}
            />
          ))}

        {route.view === 'new_payment' && (
          <CoachProPaymentFormPage
            students={state.students}
            initialDraft={paymentDraft}
            onSubmit={handleCreatePayment}
            onCancel={handleBack}
            onSyncHeader={handleSyncHeader}
          />
        )}

        {route.view === 'profile' && (
          <CoachProProfilePage
            profile={state.profile}
            avatarUrl={currentUser?.avatarUrl || null}
            onSave={(next: CoachProProfile) => {
              setState((prev) => ({ ...prev, profile: next }));
              triggerDemoToast('Perfil actualizado', 'Tus datos públicos se han guardado.', 'success');
            }}
            onSyncHeader={handleSyncHeader}
          />
        )}
      </main>

      {/* Barra inferior móvil flotante con píldora deslizante lima */}
      {!isFormView && (
        <nav
          data-pro-dock="true"
          aria-label="Navegación móvil Setmio Pro"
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
                  matchedDockIndex >= 0 ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                }`}
              />
            </div>

            <div className="relative z-10 grid grid-cols-5 items-center">
              {DOCK_ITEMS.map((item, idx) => {
                const Icon = item.icon;
                const isActive = matchedDockIndex === idx;
                const targetRoute: CoachProRoute =
                  item.id === 'home'
                    ? { view: 'home' }
                    : item.id === 'classes'
                      ? { view: 'classes' }
                      : item.id === 'students'
                        ? { view: 'students' }
                        : item.id === 'bonos'
                          ? { view: 'bonos' }
                          : { view: 'more' };
                const href = buildProRoutePath(coachBasePath, targetRoute);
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
                    <span className="whitespace-nowrap truncate max-w-full pb-[1px]">{item.label}</span>
                  </a>
                );
              })}
            </div>
          </div>
        </nav>
      )}

      <CoachProConfirmDialog
        open={confirmResetOpen}
        title="Restablecer datos demo"
        description="Se restaurarán los alumnos, clases, bonos, pagos, horarios y ajustes iniciales de Setmio Pro."
        confirmLabel="Restablecer"
        danger
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={handleResetDemo}
      />
    </div>
  );
};

export default IndependentCoachPortal;
