import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  ExternalLink,
  Home,
  LogOut,
  Mail,
  MapPin,
  MoreHorizontal,
  Phone,
  Receipt,
  RefreshCw,
  Settings,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ACADEMY_STATE_EVENT,
  ACADEMY_STORAGE_KEY,
  loadPersistedAcademyState,
  type PersistedAcademyState,
} from '../../data/academyEliteData';
import { getClubThemeCssVars } from '../../lib/clubTheme';
import type { SupportedLanguage } from '../../lib/i18n';
import { UserProfileDropdown } from '../common/UserProfileDropdown';
import {
  buildAcademyStudentDashboardData,
  loadAcademyStudentPrefs,
  saveAcademyStudentPrefs,
  type AcademyMakeupOption,
  type AcademyStudentNotice,
  type AcademyStudentPayment,
  type AcademyStudentPreferences,
} from './academyStudentModel';
import {
  AcademyClassDetailView,
  AcademyMakeupFormView,
  AcademyStudentProfileFormView,
} from './AcademyStudentViews';

type StudentRoute =
  | { page: 'home' }
  | { page: 'classes' }
  | { page: 'class-detail'; sessionId: string }
  | { page: 'group' }
  | { page: 'payments' }
  | { page: 'notices' }
  | { page: 'makeup'; missedSessionId?: string | null }
  | { page: 'profile' }
  | { page: 'not-found'; attemptedPath: string };

function getStudentBasePath(slug: string): string {
  if (typeof window === 'undefined') return `/p/${slug}/jugador`;
  const path = window.location.pathname;
  if (/^\/jugador(?:\/|$)/i.test(path)) return '/jugador';
  return `/p/${slug}/jugador`;
}

function parseStudentRouteFromPathname(pathname: string, search = ''): StudentRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const match = clean.match(/(?:\/(?:p|club)\/[^/]+)?\/jugador(?:\/(.*))?$/i);
  const sub = (match?.[1] || '').replace(/^\/+|\/+$/g, '');
  if (!sub) return { page: 'home' };

  const segments = sub.split('/').filter(Boolean);
  const head = segments[0]?.toLowerCase();

  if (head === 'clases' || head === 'classes') {
    if (segments.length === 2 && segments[1]) {
      return { page: 'class-detail', sessionId: decodeURIComponent(segments[1]) };
    }
    if (segments.length === 1) {
      return { page: 'classes' };
    }
    return { page: 'not-found', attemptedPath: sub };
  }
  if ((head === 'grupo' || head === 'group') && segments.length === 1) return { page: 'group' };
  if ((head === 'cuotas' || head === 'pagos' || head === 'payments') && segments.length === 1) {
    return { page: 'payments' };
  }
  if ((head === 'avisos' || head === 'notificaciones' || head === 'notices') && segments.length === 1) {
    return { page: 'notices' };
  }
  if ((head === 'recuperar' || head === 'makeup') && segments.length === 1) {
    const params = new URLSearchParams(search);
    return { page: 'makeup', missedSessionId: params.get('clase') };
  }
  if ((head === 'perfil' || head === 'preferencias' || head === 'profile') && segments.length === 1) {
    return { page: 'profile' };
  }
  return { page: 'not-found', attemptedPath: sub };
}

function buildStudentUrl(base: string, route: StudentRoute): string {
  switch (route.page) {
    case 'classes':
      return `${base}/clases`;
    case 'class-detail':
      return `${base}/clases/${encodeURIComponent(route.sessionId)}`;
    case 'group':
      return `${base}/grupo`;
    case 'payments':
      return `${base}/cuotas`;
    case 'notices':
      return `${base}/avisos`;
    case 'makeup':
      return route.missedSessionId
        ? `${base}/recuperar?clase=${encodeURIComponent(route.missedSessionId)}`
        : `${base}/recuperar`;
    case 'profile':
      return `${base}/perfil`;
    case 'not-found':
      return `${base}/${route.attemptedPath}`;
    case 'home':
    default:
      return base;
  }
}

function formatEur(amount: number): string {
  return `${amount.toFixed(2).replace('.', ',')} €`;
}

function formatEurCompact(amount: number): string {
  return Number.isInteger(amount)
    ? `${amount} €`
    : `${amount.toFixed(2).replace('.', ',')} €`;
}

function formatLevel(value: number): string {
  return value.toFixed(1).replace('.', ',');
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

const SURFACE_CARD =
  'rounded-[22px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D]';
const EMPHASIS_TEXT = 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]';
const ACCENT_BTN =
  'bg-[var(--club-accent)] text-[var(--club-accent-ink)] hover:opacity-90 active:scale-[0.98] transition cursor-pointer';

export const AcademyStudentPortal: React.FC = () => {
  const {
    currentTenant,
    language,
    setLanguage,
    triggerDemoToast,
    logoutOrExitDemo,
    navigateToEntityWeb,
  } = useApp();

  const basePath = useMemo(() => getStudentBasePath(currentTenant.slug), [currentTenant.slug]);

  const [route, setRoute] = useState<StudentRoute>(() =>
    typeof window === 'undefined'
      ? { page: 'home' }
      : parseStudentRouteFromPathname(window.location.pathname, window.location.search)
  );

  const [academyState, setAcademyState] = useState<PersistedAcademyState>(() =>
    loadPersistedAcademyState()
  );

  const [prefs, setPrefs] = useState<AcademyStudentPreferences>(() =>
    loadAcademyStudentPrefs()
  );

  const [classesFilter, setClassesFilter] = useState<'all' | 'upcoming' | 'past'>('all');
  const [noticesFilter, setNoticesFilter] = useState<'all' | 'unread'>('all');
  const [selectedReceipt, setSelectedReceipt] = useState<AcademyStudentPayment | null>(null);
  const [isMoreSheetOpen, setIsMoreSheetOpen] = useState(false);
  const [isNoticesOpen, setIsNoticesOpen] = useState(false);
  const noticesRef = useRef<HTMLDivElement>(null);

  // Sync live with Director / Monitor edits in Academy state
  useEffect(() => {
    const syncState = () => {
      setAcademyState(loadPersistedAcademyState());
    };
    const handleStorage = (event: StorageEvent) => {
      if (!event.key || event.key === ACADEMY_STORAGE_KEY) {
        syncState();
      }
    };
    window.addEventListener(ACADEMY_STATE_EVENT, syncState);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(ACADEMY_STATE_EVENT, syncState);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // Keep route synced with browser Back/Forward
  useEffect(() => {
    const handlePop = () => {
      setRoute(parseStudentRouteFromPathname(window.location.pathname, window.location.search));
      setIsMoreSheetOpen(false);
      setIsNoticesOpen(false);
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  // Close notices popover on outside click
  useEffect(() => {
    if (!isNoticesOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (noticesRef.current && !noticesRef.current.contains(e.target as Node)) {
        setIsNoticesOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsNoticesOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [isNoticesOpen]);

  const navigate = useCallback(
    (next: StudentRoute, replace = false) => {
      setRoute(next);
      setIsMoreSheetOpen(false);
      setIsNoticesOpen(false);
      if (typeof window !== 'undefined') {
        const url = buildStudentUrl(basePath, next);
        const currentFull = `${window.location.pathname}${window.location.search}`;
        if (currentFull !== url) {
          if (replace) {
            window.history.replaceState({}, '', url);
          } else {
            window.history.pushState({}, '', url);
          }
        }
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    },
    [basePath]
  );

  const venueAddress =
    currentTenant.address || 'Centro de Tecnificación Deportiva, Rúa do Pádel 10, Narón';

  const data = useMemo(
    () => buildAcademyStudentDashboardData(academyState, prefs, venueAddress),
    [academyState, prefs, venueAddress]
  );

  const updatePrefs = useCallback(
    (updater: (prev: AcademyStudentPreferences) => AcademyStudentPreferences) => {
      setPrefs((prev) => {
        const next = updater(prev);
        saveAcademyStudentPrefs(next);
        return next;
      });
    },
    []
  );

  const unreadNoticesCount = useMemo(
    () => data.notices.filter((n) => !n.read).length,
    [data.notices]
  );

  const markNoticeRead = useCallback(
    (notice: AcademyStudentNotice) => {
      updatePrefs((prev) => ({
        ...prev,
        readNoticeIds: prev.readNoticeIds.includes(notice.id)
          ? prev.readNoticeIds
          : [...prev.readNoticeIds, notice.id],
      }));
      if (notice.targetSessionId) {
        navigate({ page: 'class-detail', sessionId: notice.targetSessionId });
      } else if (notice.kind === 'makeup') {
        navigate({ page: 'makeup' });
      } else if (notice.kind === 'payment') {
        navigate({ page: 'payments' });
      } else {
        navigate({ page: 'group' });
      }
    },
    [navigate, updatePrefs]
  );

  const markAllNoticesRead = useCallback(() => {
    const allIds = data.notices.map((n) => n.id);
    updatePrefs((prev) => ({
      ...prev,
      readNoticeIds: Array.from(new Set([...prev.readNoticeIds, ...allIds])),
    }));
  }, [data.notices, updatePrefs]);

  const handleNotifyAbsence = useCallback(
    (sessionId: string) => {
      updatePrefs((prev) => ({
        ...prev,
        excusedUpcomingIds: prev.excusedUpcomingIds.includes(sessionId)
          ? prev.excusedUpcomingIds
          : [...prev.excusedUpcomingIds, sessionId],
      }));
      triggerDemoToast(
        'Ausencia avisada',
        `Hemos avisado a ${data.monitor.name}. Cuando pase la fecha de esta clase podrás solicitar su recuperación.`,
        'info'
      );
    },
    [data.monitor.name, triggerDemoToast, updatePrefs]
  );

  const handleSubmitMakeup = useCallback(
    (missedSessionId: string, option: AcademyMakeupOption, reason: string) => {
      updatePrefs((prev) => ({
        ...prev,
        makeupRequests: [
          {
            id: `mk-${Date.now()}`,
            missedSessionId,
            targetOptionId: option.id,
            targetLabel: `${option.dateLabel} · ${option.groupName}`,
            reason,
            createdAt: new Date().toISOString(),
            status: 'pending',
          },
          ...prev.makeupRequests.filter((r) => r.missedSessionId !== missedSessionId),
        ],
      }));
      triggerDemoToast(
        'Recuperación solicitada',
        `Coordinación revisará tu plaza en ${option.groupName} (${option.dateLabel}).`,
        'success'
      );
      navigate({ page: 'classes' });
    },
    [navigate, triggerDemoToast, updatePrefs]
  );

  const handleSaveProfile = useCallback(
    (nextPrefs: AcademyStudentPreferences) => {
      saveAcademyStudentPrefs(nextPrefs);
      setPrefs(nextPrefs);
      triggerDemoToast(
        'Cambios guardados',
        'Tus datos de alumno y preferencias de aviso se han actualizado.',
        'success'
      );
      navigate({ page: 'home' });
    },
    [navigate, triggerDemoToast]
  );

  const activeSessionDetail = useMemo(() => {
    if (route.page !== 'class-detail') return null;
    return data.allSessions.find((s) => s.id === route.sessionId) || null;
  }, [data.allSessions, route]);

  const recoverableSessions = data.recoverableSessions;

  const filteredNotices = useMemo(() => {
    if (noticesFilter === 'unread') return data.notices.filter((n) => !n.read);
    return data.notices;
  }, [data.notices, noticesFilter]);

  const filteredSessions = useMemo(() => {
    if (classesFilter === 'upcoming') return data.upcomingSessions;
    if (classesFilter === 'past') return data.pastSessions;
    return data.allSessions;
  }, [classesFilter, data.allSessions, data.pastSessions, data.upcomingSessions]);

  const studentFirstName = data.student.name.trim().split(/\s+/)[0] || 'Alumno';
  const isFormOrDetail =
    route.page === 'class-detail' || route.page === 'makeup' || route.page === 'profile';

  const brandName = currentTenant.shortName || 'Academia Pádel Élite';
  const brandInitials = getInitials(brandName) || 'AP';
  const occupancyCount = data.group.students.length;
  const maxSpots = data.group.maxStudents;
  const occupancyPct = Math.min(100, Math.round((occupancyCount / Math.max(1, maxSpots)) * 100));

  const renderAttendanceBadge = (attendance: string, label: string) => {
    const cls =
      attendance === 'attended'
        ? 'bg-[var(--club-tint)] dark:bg-[var(--club-accent-tint)] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] border border-[var(--club-emphasis-light)]/20 dark:border-[var(--club-emphasis-dark)]/30'
        : attendance === 'excused_absence'
          ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30'
          : attendance === 'canceled'
            ? 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30'
            : 'bg-[#F5F7F8] dark:bg-white/[0.06] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D]';
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap ${cls}`}>
        {label}
      </span>
    );
  };

  const sidebarItems: Array<{
    id: StudentRoute['page'];
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string | number;
    target: StudentRoute;
  }> = [
    { id: 'home', label: 'Inicio', icon: Home, target: { page: 'home' } },
    {
      id: 'classes',
      label: 'Mis clases',
      icon: Calendar,
      badge: data.upcomingSessions.length,
      target: { page: 'classes' },
    },
    { id: 'group', label: 'Mi grupo', icon: Users, target: { page: 'group' } },
    { id: 'payments', label: 'Cuota y pagos', icon: CreditCard, target: { page: 'payments' } },
    {
      id: 'notices',
      label: 'Avisos',
      icon: Bell,
      badge: unreadNoticesCount > 0 ? unreadNoticesCount : undefined,
      target: { page: 'notices' },
    },
    {
      id: 'makeup',
      label: 'Recuperar clase',
      icon: RefreshCw,
      badge: data.missedCount > 0 ? data.missedCount : undefined,
      target: { page: 'makeup' },
    },
    { id: 'profile', label: 'Datos y preferencias', icon: Settings, target: { page: 'profile' } },
  ];

  const mobileTabs: Array<{
    id: 'home' | 'classes' | 'group' | 'payments' | 'more';
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    isActive: boolean;
    onClick: () => void;
    dot?: boolean;
  }> = [
    {
      id: 'home',
      label: 'Inicio',
      icon: Home,
      isActive: route.page === 'home' && !isMoreSheetOpen,
      onClick: () => navigate({ page: 'home' }),
    },
    {
      id: 'classes',
      label: 'Clases',
      icon: Calendar,
      isActive: route.page === 'classes' && !isMoreSheetOpen,
      onClick: () => navigate({ page: 'classes' }),
    },
    {
      id: 'group',
      label: 'Grupo',
      icon: Users,
      isActive: route.page === 'group' && !isMoreSheetOpen,
      onClick: () => navigate({ page: 'group' }),
    },
    {
      id: 'payments',
      label: 'Cuotas',
      icon: CreditCard,
      isActive: route.page === 'payments' && !isMoreSheetOpen,
      onClick: () => navigate({ page: 'payments' }),
    },
    {
      id: 'more',
      label: 'Más',
      icon: MoreHorizontal,
      isActive: isMoreSheetOpen,
      dot: data.missedCount > 0,
      onClick: () => setIsMoreSheetOpen(true),
    },
  ];

  const activeMobileIndex = Math.max(
    0,
    mobileTabs.findIndex((t) => t.isActive)
  );

  return (
    <div
      style={getClubThemeCssVars(currentTenant.branding)}
      className={`min-h-screen w-full max-w-full overflow-x-hidden scroll-pt-[76px] bg-[#F5F7F8] dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-slate-100 transition-colors ${
        isFormOrDetail
          ? 'pb-[calc(6.5rem+env(safe-area-inset-bottom))] lg:pb-12'
          : 'pb-[calc(7.25rem+env(safe-area-inset-bottom))] lg:pb-12'
      }`}
    >
      {/* Top white-label header aligned to viewport top (no floating gap) */}
      <header className="sticky top-0 z-40 min-h-[58px] py-2 backdrop-blur-md bg-[#F5F7F8]/95 dark:bg-[#0B1A2D]/95 border-b border-[#E5E7EB] dark:border-[#1A314D]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer text-left"
          >
            {currentTenant.branding?.logoUrl ? (
              <img
                src={currentTenant.branding.logoUrl}
                alt={brandName}
                className="w-8 h-8 rounded-xl object-cover border border-[#E5E7EB] dark:border-[#1A314D] shrink-0"
              />
            ) : (
              <span className="w-8 h-8 rounded-xl bg-[var(--club-primary)] text-[var(--club-primary-ink)] font-black text-xs flex items-center justify-center shrink-0">
                {brandInitials}
              </span>
            )}
            <div className="min-w-0 leading-snug">
              <div className="text-[13.5px] font-extrabold text-[#0B1A2D] dark:text-white break-words">
                {brandName}
              </div>
              <div className="text-[10.5px] font-semibold text-[#64748B] dark:text-slate-400 break-words">
                Área de alumno · {data.student.name}
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            {/* Academy-only monitor notices bell */}
            <div className="relative" ref={noticesRef}>
              <button
                type="button"
                onClick={() => setIsNoticesOpen((v) => !v)}
                aria-label="Avisos de tu monitor"
                className="relative w-9 h-9 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadNoticesCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[var(--club-accent)] text-[var(--club-accent-ink)] text-[10px] font-black flex items-center justify-center tabular-nums">
                    {unreadNoticesCount}
                  </span>
                )}
              </button>

              {isNoticesOpen && (
                <div className="fixed sm:absolute right-3 left-3 sm:left-auto sm:right-0 top-[66px] sm:top-11 sm:w-[360px] z-50 rounded-[22px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-xl overflow-hidden animate-in fade-in duration-150">
                  <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-2">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#0B1A2D] dark:text-white">
                      Avisos de tu escuela
                    </div>
                    {unreadNoticesCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNoticesRead}
                        className={`text-[11px] font-bold cursor-pointer ${EMPHASIS_TEXT}`}
                      >
                        Marcar leídos
                      </button>
                    )}
                  </div>
                  <div className="max-h-[55vh] overflow-y-auto divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
                    {data.notices.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => markNoticeRead(n)}
                        className="w-full px-4 py-3.5 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer flex items-start gap-2.5"
                      >
                        <span
                          className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                            n.read
                              ? 'bg-slate-300 dark:bg-slate-600'
                              : 'bg-[var(--club-primary)] dark:bg-[var(--club-accent)]'
                          }`}
                        />
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="text-[13px] font-bold text-[#0B1A2D] dark:text-white leading-snug break-words">
                            {n.title}
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400 leading-snug break-words">
                            {n.message}
                          </div>
                          <div className="text-[10.5px] font-semibold text-[#64748B] dark:text-slate-500 pt-0.5 break-words">
                            {n.author} · {n.timestamp}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                  <div className="px-4 py-2.5 border-t border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8]/70 dark:bg-[#071220]/70">
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'notices' })}
                      className={`w-full text-center text-xs font-extrabold py-1 cursor-pointer ${EMPHASIS_TEXT}`}
                    >
                      Ver todos los avisos
                    </button>
                  </div>
                </div>
              )}
            </div>

            <UserProfileDropdown
              variant="player"
              onOpenProfileModal={() => navigate({ page: 'profile' })}
              onOpenMyBookings={() => navigate({ page: 'classes' })}
            />
          </div>
        </div>
      </header>

      {/* Main layout: Desktop sidebar + content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-5 lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-7">
        {/* Desktop left sidebar */}
        <aside className="hidden lg:flex flex-col gap-5 sticky top-20 self-start">
          <div className={`${SURFACE_CARD} p-4 space-y-3`}>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[var(--club-primary)] text-[var(--club-primary-ink)] font-black text-sm flex items-center justify-center shrink-0">
                {getInitials(data.student.name)}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white break-words">
                  {data.student.name}
                </div>
                <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                  Nivel {formatLevel(data.student.level)} · {data.student.position}
                </div>
              </div>
            </div>
            <div className="pt-2.5 border-t border-[#E5E7EB] dark:border-[#1A314D] text-xs text-[#64748B] dark:text-slate-400">
              <div className="font-bold text-[#0B1A2D] dark:text-slate-200 break-words">
                {data.group.name}
              </div>
              <div className="mt-0.5 break-words">{data.group.schedule}</div>
            </div>
          </div>

          <nav className={`${SURFACE_CARD} p-2 space-y-1`} aria-label="Navegación de alumno">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active =
                route.page === item.id ||
                (route.page === 'class-detail' && item.id === 'classes');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.target)}
                  className={`w-full min-h-[42px] px-3 rounded-xl flex items-center justify-between gap-2 text-[13px] font-bold transition cursor-pointer ${
                    active
                      ? 'bg-[var(--club-accent)] text-[var(--club-accent-ink)]'
                      : 'text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold tabular-nums ${
                        active
                          ? 'bg-black/15 text-current'
                          : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className={`${SURFACE_CARD} p-2 space-y-1`}>
            <button
              type="button"
              onClick={() => navigateToEntityWeb(currentTenant.slug)}
              className="w-full min-h-[40px] px-3 rounded-xl flex items-center gap-2.5 text-xs font-bold text-[#64748B] dark:text-slate-300 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
            >
              <ExternalLink className="w-4 h-4 shrink-0" />
              <span>Web de la academia</span>
            </button>
            <button
              type="button"
              onClick={logoutOrExitDemo}
              className="w-full min-h-[40px] px-3 rounded-xl flex items-center gap-2.5 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Salir</span>
            </button>
          </div>
        </aside>

        {/* Main view outlet */}
        <main className="min-w-0">
          {route.page === 'home' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Greeting header */}
              <header className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  {data.group.name} · Nivel {data.group.levelRange}
                </p>
                <h1 className="text-[26px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-tight">
                  Hola, {studentFirstName}
                </h1>
              </header>

              {/* Hero next class card */}
              {data.nextSession ? (
                <section
                  onClick={() =>
                    navigate({ page: 'class-detail', sessionId: data.nextSession!.id })
                  }
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate({ page: 'class-detail', sessionId: data.nextSession!.id });
                    }
                  }}
                  className="rounded-[26px] p-5 sm:p-6 bg-[var(--club-primary)] text-[var(--club-primary-ink)] border border-white/10 shadow-sm hover:opacity-95 transition cursor-pointer space-y-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="px-3 py-1 rounded-full bg-[var(--club-accent)] text-[var(--club-accent-ink)] text-[11px] font-extrabold uppercase tracking-wider">
                      Próxima clase
                    </span>
                    <span className="text-xs font-semibold opacity-85 tabular-nums">
                      {data.upcomingSessions.length} programadas
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[22px] sm:text-[26px] font-extrabold tracking-tight leading-tight">
                      {data.nextSession.dateLabel}
                    </div>
                    <div className="text-sm font-medium opacity-90">
                      {data.nextSession.groupName} · {data.nextSession.coachName}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs">
                    <div className="flex items-start gap-2 opacity-90">
                      <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[var(--club-accent)]" />
                      <div className="min-w-0 space-y-0.5">
                        <div className="font-bold break-words leading-snug">
                          {data.nextSession.venueName} · {data.nextSession.courtName}
                        </div>
                        <div className="opacity-85 break-words leading-snug">
                          {data.nextSession.venueTypeLabel} · {data.nextSession.courtStatusLabel}
                        </div>
                        <div className="opacity-75 break-words leading-snug">{data.nextSession.venueAddress}</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 opacity-90">
                      <Clock className="w-4 h-4 shrink-0 mt-0.5 text-[var(--club-accent)]" />
                      <div className="min-w-0">
                        <div className="font-bold">
                          {data.nextSession.timeRange} h · {data.nextSession.durationMinutes} min
                        </div>
                        <div className="opacity-80 break-words leading-snug">
                          Objetivo: {data.nextSession.objective}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/15 flex items-center justify-between text-xs font-bold">
                    <span>Ver objetivo y notas del monitor</span>
                    <ArrowRight className="w-4 h-4 text-[var(--club-accent)]" />
                  </div>
                </section>
              ) : (
                <section className={`${SURFACE_CARD} p-6 space-y-2`}>
                  <h2 className="text-base font-extrabold text-[#0B1A2D] dark:text-white">
                    No hay próximas clases pendientes
                  </h2>
                  <p className="text-sm text-[#64748B] dark:text-slate-400">
                    Consulta tu historial en Mis clases o revisa tu grupo.
                  </p>
                </section>
              )}

              {/* Derived counters strip */}
              <section className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setClassesFilter('upcoming');
                    navigate({ page: 'classes' });
                  }}
                  className={`${SURFACE_CARD} p-3.5 text-left hover:border-[var(--club-accent)] transition cursor-pointer`}
                >
                  <div className="text-2xl font-black text-[#0B1A2D] dark:text-white tabular-nums">
                    {data.upcomingSessions.length}
                  </div>
                  <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 mt-0.5">
                    Próximas
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setClassesFilter('past');
                    navigate({ page: 'classes' });
                  }}
                  className={`${SURFACE_CARD} p-3.5 text-left hover:border-[var(--club-accent)] transition cursor-pointer`}
                >
                  <div className="text-2xl font-black text-[#0B1A2D] dark:text-white tabular-nums">
                    {data.attendedCount}
                  </div>
                  <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 mt-0.5">
                    Asistidas
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'makeup' })}
                  className={`${SURFACE_CARD} p-3.5 text-left hover:border-[var(--club-accent)] transition cursor-pointer`}
                >
                  <div className="text-2xl font-black text-[#0B1A2D] dark:text-white tabular-nums">
                    {data.missedCount}
                  </div>
                  <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 mt-0.5">
                    Por recuperar
                  </div>
                </button>
              </section>

              {/* Group + Fee side-by-side */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <section
                  onClick={() => navigate({ page: 'group' })}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate({ page: 'group' });
                    }
                  }}
                  className={`${SURFACE_CARD} p-5 space-y-3 hover:border-[var(--club-accent)] transition cursor-pointer`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      <Users className={`w-4 h-4 ${EMPHASIS_TEXT}`} />
                      <span>Mi grupo y nivel</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400" />
                  </div>
                  <div>
                    <div className="text-base font-extrabold text-[#0B1A2D] dark:text-white leading-snug">
                      {data.group.name}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                      Monitora: {data.monitor.name} · Tu nivel {formatLevel(data.student.level)}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[#64748B] dark:text-slate-400">
                        {data.group.schedule}
                      </span>
                      <span className="tabular-nums text-[#0B1A2D] dark:text-white">
                        {occupancyCount}/{maxSpots} plazas
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#E5E7EB] dark:bg-[#1A314D] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--club-primary)] dark:bg-[var(--club-accent)]"
                        style={{ width: `${occupancyPct}%` }}
                      />
                    </div>
                  </div>
                </section>

                <section
                  onClick={() => navigate({ page: 'payments' })}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate({ page: 'payments' });
                    }
                  }}
                  className={`${SURFACE_CARD} p-5 space-y-3 hover:border-[var(--club-accent)] transition cursor-pointer`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      <CreditCard className={`w-4 h-4 ${EMPHASIS_TEXT}`} />
                      <span>Cuota del mes</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--club-tint)] dark:bg-[var(--club-accent-tint)] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                      {data.currentMonthPayment.statusLabel}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="text-3xl font-black tracking-tight text-[#0B1A2D] dark:text-white tabular-nums">
                      {formatEurCompact(data.currentMonthPayment.amount)}
                      <span className="text-sm font-bold text-[#64748B] dark:text-slate-400">
                        /mes
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                      {data.currentMonthPayment.periodLabel}
                    </div>
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                    {data.currentMonthPayment.method}
                  </div>
                </section>
              </div>

              {/* Makeup class access banner */}
              <section
                className={`${SURFACE_CARD} p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-2xl bg-[var(--club-tint)] dark:bg-[var(--club-accent-tint)] flex items-center justify-center shrink-0">
                    <RefreshCw className={`w-5 h-5 ${EMPHASIS_TEXT}`} />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white break-words">
                      {data.missedCount > 0
                        ? `Tienes ${data.missedCount === 1 ? '1 clase pasada' : `${data.missedCount} clases pasadas`} por recuperar`
                        : 'Sin ausencias pendientes por recuperar'}
                    </h2>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 leading-snug break-words">
                      {data.missedCount > 0
                        ? data.makeupOptions.length > 0
                          ? `Hay ${data.makeupOptions.length} plazas disponibles en grupos compatibles con tu nivel (${formatLevel(data.student.level)}).`
                          : 'No hay plazas libres posteriores compatibles en este momento.'
                        : 'Solo pueden recuperarse clases pasadas con ausencia marcada.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'makeup' })}
                  className={`min-h-[42px] px-5 rounded-full text-xs font-extrabold whitespace-nowrap shrink-0 ${ACCENT_BTN}`}
                >
                  {data.missedCount > 0 ? 'Recuperar clase' : 'Ver recuperaciones'}
                </button>
              </section>

              {/* Monitor notices list */}
              <section className={`${SURFACE_CARD} overflow-hidden`}>
                <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Bell className={`w-4 h-4 ${EMPHASIS_TEXT}`} />
                    <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
                      Avisos de tu monitor
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'notices' })}
                    className={`text-xs font-bold cursor-pointer ${EMPHASIS_TEXT}`}
                  >
                    Ver todos{unreadNoticesCount > 0 ? ` (${unreadNoticesCount})` : ''}
                  </button>
                </div>
                <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
                  {data.notices.map((notice) => (
                    <button
                      key={notice.id}
                      type="button"
                      onClick={() => markNoticeRead(notice)}
                      className="w-full px-5 py-4 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer flex items-start gap-3"
                    >
                      <span
                        className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                          notice.read
                            ? 'bg-slate-300 dark:bg-slate-600'
                            : 'bg-[var(--club-primary)] dark:bg-[var(--club-accent)]'
                        }`}
                      />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="text-sm font-bold text-[#0B1A2D] dark:text-white leading-snug">
                          {notice.title}
                        </div>
                        <div className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
                          {notice.message}
                        </div>
                        <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-500 pt-0.5">
                          {notice.author} · {notice.timestamp}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-500 shrink-0 mt-1" />
                    </button>
                  ))}
                </div>
              </section>
            </div>
          )}

          {route.page === 'classes' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <header className="space-y-1">
                <h1 className="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white">
                  Mis clases
                </h1>
                <p className="text-[13px] text-[#64748B] dark:text-slate-400">
                  {data.group.name} · {data.allSessions.length} sesiones en tu calendario
                </p>
              </header>

              {/* Filter pills with exact derived counts */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {[
                  { id: 'all' as const, label: 'Todas', count: data.allSessions.length },
                  {
                    id: 'upcoming' as const,
                    label: 'Próximas',
                    count: data.upcomingSessions.length,
                  },
                  { id: 'past' as const, label: 'Pasadas', count: data.pastSessions.length },
                ].map((tab) => {
                  const active = classesFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setClassesFilter(tab.id)}
                      className={`min-h-[40px] px-4 rounded-full text-xs font-bold border transition whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                        active
                          ? 'bg-[var(--club-primary)] text-[var(--club-primary-ink)] border-[var(--club-primary)] dark:bg-[var(--club-accent)] dark:text-[var(--club-accent-ink)] dark:border-[var(--club-accent)]'
                          : 'bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span className="tabular-nums opacity-80">({tab.count})</span>
                    </button>
                  );
                })}
              </div>

              {filteredSessions.length === 0 ? (
                <div className={`${SURFACE_CARD} p-8 text-center space-y-1.5`}>
                  <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                    No hay sesiones en este filtro
                  </div>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    Cambia de filtro para ver el resto de tu calendario.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredSessions.map((ses) => {
                    const isNext = data.nextSession?.id === ses.id;
                    return (
                      <button
                        key={ses.id}
                        type="button"
                        onClick={() => navigate({ page: 'class-detail', sessionId: ses.id })}
                        className={`w-full ${SURFACE_CARD} p-4 sm:p-5 text-left transition cursor-pointer hover:border-[var(--club-accent)] flex items-center justify-between gap-3 ${
                          isNext ? 'ring-1 ring-[var(--club-accent)]' : ''
                        }`}
                      >
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            {isNext && (
                              <span className="px-2 py-0.5 rounded-full bg-[var(--club-accent)] text-[var(--club-accent-ink)] text-[10px] font-black uppercase tracking-wider">
                                Siguiente
                              </span>
                            )}
                            {renderAttendanceBadge(ses.attendance, ses.attendanceLabel)}
                            {ses.makeupRequested && (
                              <span className="px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 text-[10px] font-bold">
                                Recuperación solicitada
                              </span>
                            )}
                          </div>
                          <div className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug">
                            {ses.dateLabel}
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400 break-words leading-snug">
                            {ses.title} · {ses.coachName}
                          </div>
                          <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400 flex items-start gap-1.5">
                            <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <div className="min-w-0 flex flex-wrap items-center gap-x-2 gap-y-0.5 leading-snug">
                              <span className="break-words">
                                {ses.venueName} · {ses.courtName}
                              </span>
                              <span
                                className={`font-bold ${
                                  ses.courtStatus === 'confirmed'
                                    ? 'text-emerald-700 dark:text-emerald-300'
                                    : 'text-amber-800 dark:text-amber-300'
                                }`}
                              >
                                {ses.courtStatusLabel}
                              </span>
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-500 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {route.page === 'class-detail' && (
            <AcademyClassDetailView
              session={activeSessionDetail}
              onBack={() => navigate({ page: 'classes' })}
              onNotifyAbsence={handleNotifyAbsence}
              onRequestMakeup={(sessionId) =>
                navigate({ page: 'makeup', missedSessionId: sessionId })
              }
            />
          )}

          {route.page === 'group' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <header className="space-y-1">
                <h1 className="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white">
                  Mi grupo
                </h1>
                <p className="text-[13px] text-[#64748B] dark:text-slate-400">
                  Información en vivo sincronizada con tu escuela y monitora.
                </p>
              </header>

              {/* Group overview card */}
              <section className={`${SURFACE_CARD} p-5 sm:p-6 space-y-4`}>
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      {data.group.category}
                    </div>
                    <h2 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white mt-0.5">
                      {data.group.name}
                    </h2>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[var(--club-tint)] dark:bg-[var(--club-accent-tint)] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] text-xs font-extrabold">
                    Nivel {data.group.levelRange}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                    <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Horario
                    </div>
                    <div className="font-bold text-[#0B1A2D] dark:text-white mt-0.5">
                      {data.group.schedule}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400">
                      {data.group.durationLabel}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                    <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Plazas y cuota
                    </div>
                    <div className="font-bold text-[#0B1A2D] dark:text-white mt-0.5 tabular-nums">
                      {occupancyCount}/{maxSpots} alumnos · {formatEurCompact(data.group.monthlyFee)}/mes
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400">
                      {occupancyCount >= maxSpots
                        ? 'Grupo completo'
                        : `${maxSpots - occupancyCount} plaza libre`}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] sm:col-span-2 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                        Sede y pista
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          data.groupCourtStatus === 'confirmed'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                        }`}
                      >
                        {data.groupCourtStatusLabel}
                      </span>
                    </div>
                    <div className="font-bold text-[#0B1A2D] dark:text-white break-words leading-snug">
                      {data.groupVenue?.name || 'Sede de la academia'}
                    </div>
                    <div className="text-xs font-semibold text-[#475569] dark:text-slate-300 break-words leading-snug">
                      {data.groupVenue
                        ? `${data.groupVenue.type === 'setmio_club' ? 'Club Setmio vinculado' : data.groupVenue.type === 'external_manual' ? 'Sede externa manual' : 'Pista propia'} · ${data.group.courtName}`
                        : data.group.courtName}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 break-words leading-snug">
                      {data.venueAddress}
                    </div>
                    <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-1 text-[11.5px] text-[#64748B] dark:text-slate-400 leading-snug">
                      <div className="break-words">
                        {data.cancellationPolicy.classPolicy}
                      </div>
                      <div className="break-words">
                        {data.cancellationPolicy.courtPolicy}
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Monitor card */}
              <section className={`${SURFACE_CARD} p-5 space-y-3`}>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Tu monitora
                </div>
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-[var(--club-primary)] text-[var(--club-primary-ink)] font-black text-sm flex items-center justify-center shrink-0">
                    {getInitials(data.monitor.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-base font-extrabold text-[#0B1A2D] dark:text-white">
                      {data.monitor.name}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400">
                      {data.monitor.roleTitle}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                  <div className="flex items-center gap-2 text-[#64748B] dark:text-slate-300">
                    <Phone className={`w-3.5 h-3.5 ${EMPHASIS_TEXT}`} />
                    <span>{data.monitor.phone}</span>
                  </div>
                  <div className="flex items-start gap-2 text-[#64748B] dark:text-slate-300 min-w-0">
                    <Mail className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${EMPHASIS_TEXT}`} />
                    <span className="break-all sm:break-words">{data.monitor.email}</span>
                  </div>
                </div>
              </section>

              {/* Classmates roster */}
              <section className={`${SURFACE_CARD} overflow-hidden`}>
                <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-2">
                  <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
                    Compañeros de grupo
                  </h2>
                  <span className="text-xs font-bold text-[#64748B] dark:text-slate-400 tabular-nums">
                    {data.classmates.length}/{maxSpots}
                  </span>
                </div>
                <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
                  {data.classmates.map((mate) => (
                    <div
                      key={mate.id}
                      className="px-5 py-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-[var(--club-tint)] dark:bg-[var(--club-accent-tint)] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] font-extrabold text-xs flex items-center justify-center shrink-0">
                          {getInitials(mate.name)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-bold text-[#0B1A2D] dark:text-white break-words">
                              {mate.name}
                            </span>
                            {mate.isCurrentStudent && (
                              <span className="px-2 py-0.5 rounded-full bg-[var(--club-accent)] text-[var(--club-accent-ink)] text-[10px] font-black">
                                Tú
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400">
                            {mate.position} · {mate.hand}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-[#0B1A2D] dark:text-white tabular-nums shrink-0">
                        Nivel {formatLevel(mate.level)}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {route.page === 'payments' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <header className="space-y-1">
                <h1 className="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white">
                  Cuota y pagos
                </h1>
                <p className="text-[13px] text-[#64748B] dark:text-slate-400">
                  Importes derivados de la tarifa oficial de tu grupo en la escuela.
                </p>
              </header>

              {/* Current month card */}
              <section className="rounded-[26px] p-5 sm:p-6 bg-[var(--club-primary)] text-[var(--club-primary-ink)] space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider opacity-80">
                    {data.currentMonthPayment.periodLabel}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[var(--club-accent)] text-[var(--club-accent-ink)] text-[11px] font-extrabold">
                    {data.currentMonthPayment.statusLabel}
                  </span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-4xl font-black tracking-tight tabular-nums">
                    {formatEur(data.currentMonthPayment.amount)}
                  </span>
                  <span className="text-sm font-semibold opacity-75">/mes</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs opacity-90 pt-2 border-t border-white/15">
                  <div>
                    <span className="opacity-75">Concepto: </span>
                    <span className="font-bold">{data.group.name}</span>
                  </div>
                  <div>
                    <span className="opacity-75">Método: </span>
                    <span className="font-bold">{data.currentMonthPayment.method}</span>
                  </div>
                  <div>
                    <span className="opacity-75">Fecha de pago: </span>
                    <span className="font-bold tabular-nums">
                      {data.currentMonthPayment.paidDate || data.currentMonthPayment.dueDate}
                    </span>
                  </div>
                  <div>
                    <span className="opacity-75">Referencia: </span>
                    <span className="font-bold tabular-nums">
                      {data.currentMonthPayment.reference}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'profile' })}
                  className="min-h-[42px] px-4 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition cursor-pointer inline-flex items-center gap-2"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Cambiar método de pago</span>
                </button>
              </section>

              {/* Receipts history */}
              <section className={`${SURFACE_CARD} overflow-hidden`}>
                <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center gap-2">
                  <Receipt className={`w-4 h-4 ${EMPHASIS_TEXT}`} />
                  <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
                    Historial de cuotas
                  </h2>
                </div>
                <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
                  {data.payments.map((pay) => (
                    <button
                      key={pay.id}
                      type="button"
                      onClick={() => setSelectedReceipt(pay)}
                      className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                          {pay.periodLabel}
                        </div>
                        <div className="text-xs text-[#64748B] dark:text-slate-400 break-words mt-0.5">
                          Pagada el {pay.paidDate} · {pay.reference}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-black text-[#0B1A2D] dark:text-white tabular-nums">
                          {formatEur(pay.amount)}
                        </div>
                        <div className={`text-[11px] font-bold ${EMPHASIS_TEXT}`}>
                          {pay.statusLabel}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          )}

          {route.page === 'notices' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div className="space-y-1">
                  <h1 className="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white">
                    Avisos
                  </h1>
                  <p className="text-[13px] text-[#64748B] dark:text-slate-400">
                    Comunicaciones de tu monitora, tu grupo y tu escuela.
                  </p>
                </div>
                {unreadNoticesCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNoticesRead}
                    className="self-start sm:self-auto min-h-[38px] px-4 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white cursor-pointer"
                  >
                    Marcar todos como leídos
                  </button>
                )}
              </header>

              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {[
                  { id: 'all' as const, label: 'Todos', count: data.notices.length },
                  { id: 'unread' as const, label: 'Sin leer', count: unreadNoticesCount },
                ].map((tab) => {
                  const active = noticesFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setNoticesFilter(tab.id)}
                      className={`min-h-[40px] px-4 rounded-full text-xs font-bold border transition whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                        active
                          ? 'bg-[var(--club-primary)] text-[var(--club-primary-ink)] border-[var(--club-primary)] dark:bg-[var(--club-accent)] dark:text-[var(--club-accent-ink)] dark:border-[var(--club-accent)]'
                          : 'bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span className="tabular-nums opacity-80">({tab.count})</span>
                    </button>
                  );
                })}
              </div>

              {filteredNotices.length === 0 ? (
                <section className={`${SURFACE_CARD} p-8 text-center space-y-2`}>
                  <CheckCircle2 className={`w-8 h-8 mx-auto ${EMPHASIS_TEXT}`} />
                  <h2 className="text-base font-extrabold text-[#0B1A2D] dark:text-white">
                    No tienes avisos sin leer
                  </h2>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    Estás al día con las comunicaciones de tu escuela.
                  </p>
                </section>
              ) : (
                <section className={`${SURFACE_CARD} overflow-hidden`}>
                  <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
                    {filteredNotices.map((notice) => (
                      <button
                        key={notice.id}
                        type="button"
                        onClick={() => markNoticeRead(notice)}
                        className="w-full px-5 py-4 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer flex items-start gap-3"
                      >
                        <span
                          className={`mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${
                            notice.read
                              ? 'bg-slate-300 dark:bg-slate-600'
                              : 'bg-[var(--club-primary)] dark:bg-[var(--club-accent)]'
                          }`}
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-start justify-between gap-2 flex-wrap">
                            <span className="text-sm font-bold text-[#0B1A2D] dark:text-white leading-snug break-words">
                              {notice.title}
                            </span>
                            {!notice.read && (
                              <span className="px-2 py-0.5 rounded-full bg-[var(--club-accent)] text-[var(--club-accent-ink)] text-[10px] font-black shrink-0">
                                Nuevo
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed break-words">
                            {notice.message}
                          </div>
                          <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-500 pt-0.5 break-words">
                            {notice.author} · {notice.timestamp}
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-500 shrink-0 mt-1" />
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {route.page === 'makeup' && (
            <div className="space-y-4">
              {prefs.makeupRequests.length > 0 && (
                <section className={`${SURFACE_CARD} p-5 space-y-2.5`}>
                  <div className="flex items-center gap-2">
                    <UserCheck className={`w-4 h-4 ${EMPHASIS_TEXT}`} />
                    <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                      Tus solicitudes recientes
                    </h2>
                  </div>
                  <div className="space-y-2">
                    {prefs.makeupRequests.map((req) => (
                      <div
                        key={req.id}
                        className="p-3 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-start justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="font-bold text-[#0B1A2D] dark:text-white break-words">
                            {req.targetLabel}
                          </div>
                          {req.reason && (
                            <div className="text-[#64748B] dark:text-slate-400 break-words">
                              {req.reason}
                            </div>
                          )}
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 font-bold shrink-0">
                          Pendiente
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <AcademyMakeupFormView
                missedSessions={recoverableSessions}
                options={data.makeupOptions}
                studentLevel={data.student.level}
                initialMissedSessionId={route.missedSessionId}
                onBack={() => navigate({ page: 'home' })}
                onGoToClasses={() => navigate({ page: 'classes' })}
                onSubmit={handleSubmitMakeup}
              />
            </div>
          )}

          {route.page === 'profile' && (
            <AcademyStudentProfileFormView
              prefs={prefs}
              supportedLanguages={currentTenant.supportedLanguages || ['es', 'gl', 'en']}
              activeLanguage={language}
              onChangeLanguage={(lang) => setLanguage(lang as SupportedLanguage)}
              onSave={handleSaveProfile}
              onBack={() => navigate({ page: 'home' })}
            />
          )}

          {route.page === 'not-found' && (
            <section className={`${SURFACE_CARD} p-6 sm:p-8 max-w-lg mx-auto text-center space-y-4 animate-in fade-in duration-150`}>
              <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 flex items-center justify-center mx-auto text-amber-700 dark:text-amber-300 font-black text-lg">
                404
              </div>
              <div className="space-y-1.5">
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0B1A2D] dark:text-white">
                  Ruta no encontrada
                </h1>
                <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed break-words">
                  La página <span className="font-mono font-bold text-[#0B1A2D] dark:text-slate-200">/{route.attemptedPath}</span> no existe dentro de tu área de alumno.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'home' })}
                  className={`w-full sm:w-auto min-h-[44px] px-5 rounded-full text-xs font-extrabold ${ACCENT_BTN}`}
                >
                  Ir al inicio
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'classes' })}
                  className="w-full sm:w-auto min-h-[44px] px-5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white cursor-pointer"
                >
                  Ver mis clases
                </button>
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Receipt detail sheet */}
      {selectedReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-3"
          onClick={() => setSelectedReceipt(null)}
        >
          <div
            className="w-full max-w-md rounded-[26px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-5 sm:p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className={`w-5 h-5 ${EMPHASIS_TEXT}`} />
                <h3 className="text-base font-extrabold text-[#0B1A2D] dark:text-white">
                  Recibo de cuota
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                aria-label="Cerrar recibo"
                className="w-8 h-8 rounded-full bg-[#F5F7F8] dark:bg-[#071220] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-sm divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
              <div className="flex justify-between gap-2 pt-1">
                <span className="text-[#64748B] dark:text-slate-400">Concepto</span>
                <span className="font-bold text-right">{selectedReceipt.concept}</span>
              </div>
              <div className="flex justify-between gap-2 pt-2.5">
                <span className="text-[#64748B] dark:text-slate-400">Periodo</span>
                <span className="font-bold">{selectedReceipt.periodLabel}</span>
              </div>
              <div className="flex justify-between gap-2 pt-2.5">
                <span className="text-[#64748B] dark:text-slate-400">Importe</span>
                <span className="font-black tabular-nums">
                  {formatEur(selectedReceipt.amount)}
                </span>
              </div>
              <div className="flex justify-between gap-2 pt-2.5">
                <span className="text-[#64748B] dark:text-slate-400">Estado</span>
                <span className={`font-bold ${EMPHASIS_TEXT}`}>
                  {selectedReceipt.statusLabel}
                </span>
              </div>
              <div className="flex justify-between gap-2 pt-2.5">
                <span className="text-[#64748B] dark:text-slate-400">Método</span>
                <span className="font-semibold text-right">{selectedReceipt.method}</span>
              </div>
              <div className="flex justify-between gap-2 pt-2.5">
                <span className="text-[#64748B] dark:text-slate-400">Referencia</span>
                <span className="font-semibold tabular-nums">{selectedReceipt.reference}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedReceipt(null)}
              className={`w-full min-h-[44px] rounded-full text-xs font-extrabold ${ACCENT_BTN}`}
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* Mobile "Más" bottom sheet */}
      {isMoreSheetOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex items-end bg-black/45 backdrop-blur-[2px]"
          onClick={() => setIsMoreSheetOpen(false)}
        >
          <div
            className="w-full rounded-t-[28px] bg-white dark:bg-[#0E2239] border-t border-[#E5E7EB] dark:border-[#1A314D] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 mx-auto mb-1" />
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white break-words">
                  {data.student.name}
                </div>
                <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                  {data.group.name}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsMoreSheetOpen(false)}
                aria-label="Cerrar menú"
                className="w-8 h-8 rounded-full bg-[#F5F7F8] dark:bg-[#071220] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
              <button
                type="button"
                onClick={() => navigate({ page: 'notices' })}
                className="w-full py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <span className="flex items-center gap-3 text-sm font-bold text-[#0B1A2D] dark:text-white">
                  <Bell className={`w-4 h-4 ${EMPHASIS_TEXT}`} />
                  Avisos
                </span>
                {unreadNoticesCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[var(--club-accent)] text-[var(--club-accent-ink)] text-[11px] font-black tabular-nums">
                    {unreadNoticesCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'makeup' })}
                className="w-full py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <span className="flex items-center gap-3 text-sm font-bold text-[#0B1A2D] dark:text-white">
                  <RefreshCw className={`w-4 h-4 ${EMPHASIS_TEXT}`} />
                  Recuperar clase
                </span>
                {data.missedCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[var(--club-accent)] text-[var(--club-accent-ink)] text-[11px] font-black tabular-nums">
                    {data.missedCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'profile' })}
                className="w-full py-3.5 flex items-center gap-3 text-sm font-bold text-[#0B1A2D] dark:text-white cursor-pointer"
              >
                <Settings className={`w-4 h-4 ${EMPHASIS_TEXT}`} />
                Datos y preferencias
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMoreSheetOpen(false);
                  navigateToEntityWeb(currentTenant.slug);
                }}
                className="w-full py-3.5 flex items-center gap-3 text-sm font-bold text-[#0B1A2D] dark:text-white cursor-pointer"
              >
                <ExternalLink className={`w-4 h-4 ${EMPHASIS_TEXT}`} />
                Web de la academia
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMoreSheetOpen(false);
                  logoutOrExitDemo();
                }}
                className="w-full py-3.5 flex items-center gap-3 text-sm font-bold text-rose-600 dark:text-rose-400 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Salir
              </button>
            </div>
            <div className="pt-1 flex items-center justify-center gap-1.5 text-[11px] text-[#64748B] dark:text-slate-500">
              <Check className="w-3 h-3" />
              <span>{brandName}</span>
            </div>
          </div>
        </div>
      )}

      {/* Mobile floating pill dock (hidden on detail/form pages which render their own sticky bottom bar) */}
      {!isFormOrDetail && (
        <nav
          aria-label="Navegación inferior"
          className="fixed bottom-3 inset-x-3 z-40 lg:hidden pb-[env(safe-area-inset-bottom)]"
        >
          <div className="relative grid grid-cols-5 p-1 rounded-full bg-white/95 dark:bg-[#0E2239]/95 backdrop-blur-md border border-[#E5E7EB] dark:border-[#1A314D] shadow-lg">
            <div
              className="absolute top-1 bottom-1 left-1 rounded-full bg-[var(--club-accent)] transition-transform duration-200 ease-out"
              style={{
                width: 'calc((100% - 8px) / 5)',
                transform: `translateX(${activeMobileIndex * 100}%)`,
              }}
            />
            {mobileTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={tab.onClick}
                  className={`relative z-10 min-h-[48px] rounded-full flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-bold transition cursor-pointer ${
                    tab.isActive
                      ? 'text-[var(--club-accent-ink)]'
                      : 'text-[#64748B] dark:text-slate-300'
                  }`}
                >
                  <span className="relative">
                    <Icon className="w-[18px] h-[18px]" />
                    {tab.dot && !tab.isActive && (
                      <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-[var(--club-accent)]" />
                    )}
                  </span>
                  <span className="leading-none">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
};

export default AcademyStudentPortal;
