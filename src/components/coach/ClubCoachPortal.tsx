import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatDateDdMmYyyy, getRelativeIsoDate } from '../../lib/format';
import {
  Calendar,
  Check,
  Clock,
  FileText,
  GraduationCap,
  History,
  MapPin,
  MessageCircle,
  Plus,
  Search,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { NotificationsPopover } from '../common/NotificationsPopover';
import { UserProfileDropdown } from '../common/UserProfileDropdown';
import { SetmioLogo } from '../common/SetmioLogo';
import {
  ADMIN_DIVIDER_LIST_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_TABS_TRACK,
  ADMIN_TAB_ACTIVE,
  ADMIN_TAB_INACTIVE,
  AdminHorizontalScroll,
} from '../admin/AdminUI';
import { getInitials, resolvePlayerAvatarUrl } from '../admin/modalShared';

interface ClubCoachSession {
  id: string;
  type: 'individual' | 'pair' | 'group_monthly';
  studentName: string;
  studentPhone: string;
  courtName: string;
  date: string;
  time: string;
  durationMinutes: number;
  status: 'confirmed' | 'completed';
  focusTopic: string;
  groupNote?: string;
}

interface ClubCoachStudent {
  id: string;
  name: string;
  level: number;
  sessionsCount: number;
  hand: string;
  position: string;
  phone: string;
  notes: string;
}

interface AssignedSchoolGroup {
  id: string;
  name: string;
  type: 'course_monthly' | 'single_class';
  durationLabel: string;
  levelCategory: string;
  days: string[];
  schedule: string;
  courtName: string;
  currentStudents: number;
  maxStudents: number;
  students: string[];
  lastNote?: string;
}

type ClubCoachPage = 'agenda' | 'groups' | 'students' | 'matches' | 'availability';

const COACH_PAGE_SUBPATHS: Record<ClubCoachPage, string> = {
  agenda: '/agenda',
  groups: '/grupos',
  students: '/alumnos',
  matches: '/partidas',
  availability: '/horarios',
};

const COACH_PAGE_TITLES: Record<ClubCoachPage, string> = {
  agenda: 'Agenda y clases',
  groups: 'Grupos de escuela',
  students: 'Alumnos',
  matches: 'Partidas',
  availability: 'Horarios',
};

const resolveCoachPageFromPath = (pathname: string): ClubCoachPage => {
  const clean = pathname.replace(/\/+$/, '').toLowerCase();
  if (clean.endsWith('/grupos')) return 'groups';
  if (clean.endsWith('/alumnos')) return 'students';
  if (clean.endsWith('/partidas')) return 'matches';
  if (clean.endsWith('/horarios')) return 'availability';
  return 'agenda';
};

const INITIAL_CLUB_SESSIONS: ClubCoachSession[] = [
  {
    id: 'cc-1',
    type: 'individual',
    studentName: 'Carlos Méndez',
    studentPhone: '+34 644 55 66 77',
    courtName: 'Pista 1 — Panorámica WPT',
    date: 'Hoy',
    time: '17:00 - 18:00',
    durationMinutes: 60,
    status: 'confirmed',
    focusTopic: 'Transición defensa-ataque y bandeja cruzada con efecto lateral.',
    groupNote: 'Insistir en armado corto tras primer globo.',
  },
  {
    id: 'cc-2',
    type: 'pair',
    studentName: 'Brais Quintana & Marcos Seijo',
    studentPhone: '+34 622 11 00 99',
    courtName: 'Pista 2 — Panorámica Pro',
    date: 'Hoy',
    time: '18:30 - 19:30',
    durationMinutes: 60,
    status: 'confirmed',
    focusTopic: 'Compenetración en la red y cobertura del centro en juego rápido.',
    groupNote: 'Comunicar quién cierra la volea cruzada al medio.',
  },
  {
    id: 'cc-3',
    type: 'group_monthly',
    studentName: 'Curso Adultos Perfeccionamiento (4 plazas)',
    studentPhone: '+34 600 00 00 00',
    courtName: 'Pista 3 — Panorámica Pro',
    date: 'Mañana',
    time: '19:30 - 20:30',
    durationMinutes: 60,
    status: 'confirmed',
    focusTopic: 'Salida de pared con rebote alto y bajada agresiva.',
    groupNote: 'El grupo domina la salida plana; iniciar bajada agresiva en cruzado.',
  },
  {
    id: 'cc-4',
    type: 'individual',
    studentName: 'Lucía Casal',
    studentPhone: '+34 688 22 33 44',
    courtName: 'Pista 7 — Individual 1 vs 1',
    date: getRelativeIsoDate(2),
    time: '11:00 - 12:00',
    durationMinutes: 60,
    status: 'confirmed',
    focusTopic: 'Corrección de empuñadura continental y volea de revés profunda.',
  },
  {
    id: 'cc-past-1',
    type: 'group_monthly',
    studentName: 'Curso Iniciación Mañanas (4 alumnos)',
    studentPhone: '+34 600 00 00 00',
    courtName: 'Pista 2 — Panorámica Pro',
    date: getRelativeIsoDate(-1),
    time: '10:30 - 11:30',
    durationMinutes: 60,
    status: 'completed',
    focusTopic: 'Posicionamiento en la red y bandeja defensiva de control.',
    groupNote: '4/4 presentes · Se consolidó la transición tras resto paralelo.',
  },
  {
    id: 'cc-past-2',
    type: 'individual',
    studentName: 'Carlos Méndez',
    studentPhone: '+34 644 55 66 77',
    courtName: 'Pista 1 — Panorámica WPT',
    date: getRelativeIsoDate(-2),
    time: '17:00 - 18:00',
    durationMinutes: 60,
    status: 'completed',
    focusTopic: 'Lectura de salida de doble pared lateral.',
    groupNote: 'Clase completada con excelente ritmo de piernas.',
  },
];

const CLUB_STUDENTS: ClubCoachStudent[] = [
  {
    id: 'st-1',
    name: 'Carlos Méndez',
    level: 3.85,
    sessionsCount: 12,
    hand: 'Diestro',
    position: 'Drive',
    phone: '+34 644 55 66 77',
    notes: 'Excelente volea. Flexionar más las piernas en salida de pared de fondo.',
  },
  {
    id: 'st-2',
    name: 'Brais Quintana',
    level: 3.6,
    sessionsCount: 8,
    hand: 'Diestro',
    position: 'Revés',
    phone: '+34 622 11 00 99',
    notes: 'Muy rápido en la red. Trabajando la paciencia en los intercambios largos.',
  },
  {
    id: 'st-3',
    name: 'Lucía Casal',
    level: 2.9,
    sessionsCount: 6,
    hand: 'Diestra',
    position: 'Drive',
    phone: '+34 688 22 33 44',
    notes: 'Iniciando juego aéreo (bandeja y remate de colocación). Buena progresión.',
  },
  {
    id: 'st-4',
    name: 'Marcos Seijo',
    level: 3.9,
    sessionsCount: 15,
    hand: 'Zurdo',
    position: 'Drive',
    phone: '+34 611 99 88 77',
    notes: 'Remate por 3 metros potente. Ajustando selección de tiro en defensa.',
  },
];

const ASSIGNED_SCHOOL_GROUPS: AssignedSchoolGroup[] = [
  {
    id: 'grp-2',
    name: 'Perfeccionamiento y Táctica de Paredes',
    type: 'course_monthly',
    durationLabel: 'Mensual · 8 clases',
    levelCategory: 'Nivel 3,00 - 4,00',
    days: ['Lunes', 'Miércoles'],
    schedule: '18:30 - 19:30',
    courtName: 'Pista 1 — A Grela WPT',
    currentStudents: 3,
    maxStudents: 4,
    students: ['Carlos Méndez', 'Diego Soto', 'Elena Permuy'],
    lastNote: 'Buena coordinación en salida de doble pared. Reforzar chiquita cruzada.',
  },
  {
    id: 'grp-5',
    name: 'Masterclass de Víbora y Remate por 3',
    type: 'single_class',
    durationLabel: 'Clase suelta · 90 min',
    levelCategory: 'Nivel 4,00+',
    days: ['Domingo'],
    schedule: '10:30 - 12:00',
    courtName: 'Pista 1 — Panorámica WPT',
    currentStudents: 3,
    maxStudents: 4,
    students: ['Roberto Loureiro', 'Antón Ferreiro', 'Patricia Seoane'],
  },
];

const WEEKLY_SCHEDULE = [
  { day: 'Lunes', hours: '09:00 - 13:00 · 16:30 - 21:30', active: true },
  { day: 'Martes', hours: '09:00 - 13:00 · 16:30 - 21:30', active: true },
  { day: 'Miércoles', hours: '09:00 - 13:00 · 16:30 - 21:30', active: true },
  { day: 'Jueves', hours: '09:00 - 13:00 · 16:30 - 21:30', active: true },
  { day: 'Viernes', hours: '09:00 - 14:00 · 16:00 - 20:00', active: true },
  { day: 'Sábado', hours: '09:30 - 14:00 · Clinics intensivos', active: true },
  { day: 'Domingo', hours: 'Descanso / Competición', active: false },
];

const RESTRICTED_CLUB_COACH_SEGMENTS = [
  'tarifas',
  'rates',
  'ajustes',
  'configuracion',
  'facturacion',
  'ingresos',
  'suscripcion',
  'tienda',
  'personal',
  'tpv',
  'pos',
  'web',
  'dominios',
  'editor-web',
];

const formatCoachLevel = (lvl: number) => lvl.toFixed(2).replace('.', ',');

const formatSessionDate = (dateStr: string) =>
  /^\d{4}-\d{2}-\d{2}/.test(dateStr) ? formatDateDdMmYyyy(dateStr) : dateStr;

export const ClubCoachPortal: React.FC = () => {
  const {
    currentTenant,
    currentUser,
    customers,
    language,
    openMatches,
    triggerDemoToast,
  } = useApp();

  const isRtl = language === 'ar';
  const coachDisplayName = currentUser?.name?.split(' (')[0] || 'Laura Senra';
  const coachBasePath = `/club/${currentTenant.slug}/profesor`;

  const [activePage, setActivePage] = useState<ClubCoachPage>(() =>
    typeof window !== 'undefined' ? resolveCoachPageFromPath(window.location.pathname) : 'agenda'
  );
  const [isTitleCollapsed, setIsTitleCollapsed] = useState(false);
  const titleSentinelRef = useRef<HTMLDivElement>(null);

  const [sessions, setSessions] = useState<ClubCoachSession[]>(INITIAL_CLUB_SESSIONS);
  const [agendaFilter, setAgendaFilter] = useState<'all' | 'courses' | 'classes' | 'history'>('all');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [searchStudent, setSearchStudent] = useState('');
  const [showNewClassModal, setShowNewClassModal] = useState(false);

  // Formulario nueva clase (sin campos económicos)
  const [newType, setNewType] = useState<'individual' | 'pair' | 'group_monthly'>('individual');
  const [newStudent, setNewStudent] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newDate, setNewDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [newTime, setNewTime] = useState('16:00 - 17:00');
  const [newCourt, setNewCourt] = useState('Pista 1 — Panorámica WPT');
  const [newTopic, setNewTopic] = useState('');

  const blockedRouteRef = useRef<string | null>(null);

  const navigatePage = (page: ClubCoachPage) => {
    const isSamePage = page === activePage;
    setActivePage(page);
    setIsTitleCollapsed(false);
    const target = `${coachBasePath}${COACH_PAGE_SUBPATHS[page]}`;
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== target) {
        window.history.pushState({}, '', target);
      }
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: (isSamePage ? 'smooth' : 'instant') as ScrollBehavior,
      });
    }
  };

  useEffect(() => {
    const handleUrlSync = () => {
      if (typeof window === 'undefined') return;
      const path = window.location.pathname.replace(/\/+$/, '') || '/';
      const segments = path.split('/').filter(Boolean);
      const lastSeg = (segments[segments.length - 1] || '').toLowerCase();

      if (
        RESTRICTED_CLUB_COACH_SEGMENTS.includes(lastSeg) ||
        path.includes('/tarifas') ||
        path.includes('/ajustes') ||
        path.includes('/configuracion') ||
        path.includes('/facturacion') ||
        path.includes('/ingresos') ||
        path.includes('/suscripcion')
      ) {
        const agendaPath = `${coachBasePath}${COACH_PAGE_SUBPATHS.agenda}`;
        setActivePage('agenda');
        if (path !== agendaPath) {
          window.history.replaceState({}, '', agendaPath);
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
      const resolved = resolveCoachPageFromPath(path);
      setActivePage(resolved);
      const canonical = `${coachBasePath}${COACH_PAGE_SUBPATHS[resolved]}`;
      if (path === coachBasePath && path !== canonical) {
        window.history.replaceState({}, '', canonical);
      }
    };
    handleUrlSync();
    window.addEventListener('popstate', handleUrlSync);
    return () => window.removeEventListener('popstate', handleUrlSync);
  }, [coachBasePath, triggerDemoToast]);

  // Título de documento específico por página
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.title = `${COACH_PAGE_TITLES[activePage]} · Setmio — ${currentTenant.shortName}`;
  }, [activePage, currentTenant.shortName]);

  // Anclaje del título en la barra superior al hacer scroll (mismo umbral h-14 = 56px que AdminHeader)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const updateCollapsed = () => {
      const el = titleSentinelRef.current;
      if (!el) {
        setIsTitleCollapsed(false);
        return;
      }
      const rect = el.getBoundingClientRect();
      setIsTitleCollapsed(rect.bottom <= 56);
    };
    updateCollapsed();
    window.addEventListener('scroll', updateCollapsed, { passive: true });
    window.addEventListener('resize', updateCollapsed, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateCollapsed);
      window.removeEventListener('resize', updateCollapsed);
    };
  }, [activePage]);

  const handleSaveNote = (sessionId: string) => {
    const clean = noteDraft.trim();
    if (!clean) return;
    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, groupNote: clean } : s))
    );
    setEditingNoteId(null);
    setNoteDraft('');
    triggerDemoToast('Nota guardada', 'Seguimiento técnico actualizado en tu agenda.', 'success');
  };

  const handleToggleCompleted = (cls: ClubCoachSession) => {
    const nextStatus = cls.status === 'completed' ? 'confirmed' : 'completed';
    setSessions((prev) =>
      prev.map((s) => (s.id === cls.id ? { ...s, status: nextStatus } : s))
    );
    triggerDemoToast(
      nextStatus === 'completed' ? 'Sesión impartida' : 'Sesión reabierta',
      nextStatus === 'completed'
        ? `Asistencia registrada para ${cls.studentName}.`
        : `${cls.studentName} vuelve a sesiones pendientes.`,
      'success'
    );
  };

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudent.trim()) return;
    const created: ClubCoachSession = {
      id: `cc-${Date.now()}`,
      type: newType,
      studentName: newStudent.trim(),
      studentPhone: newPhone.trim() || '+34 600 00 00 00',
      courtName: newCourt,
      date: newDate,
      time: newTime,
      durationMinutes: 60,
      status: 'confirmed',
      focusTopic: newTopic.trim() || 'Tecnificación general y táctica en pista.',
    };
    setSessions((prev) => [created, ...prev]);
    setShowNewClassModal(false);
    setNewStudent('');
    setNewPhone('');
    setNewTopic('');
    triggerDemoToast(
      'Clase programada',
      `Se añadió la sesión de ${created.studentName} en ${created.courtName}.`,
      'success'
    );
  };

  const completedCount = useMemo(
    () => sessions.filter((s) => s.status === 'completed').length,
    [sessions]
  );
  const coursesCount = useMemo(
    () => sessions.filter((s) => s.type === 'group_monthly' && s.status !== 'completed').length,
    [sessions]
  );
  const singleClassesCount = useMemo(
    () => sessions.filter((s) => s.type !== 'group_monthly' && s.status !== 'completed').length,
    [sessions]
  );
  const visibleSessions = useMemo(() => {
    return sessions.filter((s) => {
      if (agendaFilter === 'history') return s.status === 'completed';
      if (agendaFilter === 'courses') return s.type === 'group_monthly' && s.status !== 'completed';
      if (agendaFilter === 'classes') return s.type !== 'group_monthly' && s.status !== 'completed';
      return true;
    });
  }, [sessions, agendaFilter]);

  const filteredStudents = useMemo(() => {
    const q = searchStudent.trim().toLowerCase();
    if (!q) return CLUB_STUDENTS;
    return CLUB_STUDENTS.filter(
      (s) => s.name.toLowerCase().includes(q) || s.notes.toLowerCase().includes(q)
    );
  }, [searchStudent]);

  const clubMatches = useMemo(
    () => openMatches.filter((m) => m.status !== 'canceled').slice(0, 12),
    [openMatches]
  );

  const dockItems: { id: ClubCoachPage; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
    { id: 'agenda', label: 'Agenda', icon: Calendar },
    { id: 'groups', label: 'Grupos', icon: GraduationCap },
    { id: 'students', label: 'Alumnos', icon: Users },
    { id: 'matches', label: 'Partidas', icon: Trophy },
    { id: 'availability', label: 'Horarios', icon: Clock },
  ];

  const desktopTabs: { id: ClubCoachPage; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'agenda', label: 'Agenda y clases', icon: Calendar },
    { id: 'groups', label: 'Grupos de escuela', icon: GraduationCap },
    { id: 'students', label: 'Alumnos', icon: Users },
    { id: 'matches', label: 'Partidas', icon: Trophy },
    { id: 'availability', label: 'Horarios', icon: Clock },
  ];

  const activeDockIndex = Math.max(0, dockItems.findIndex((i) => i.id === activePage));
  const totalGroupSpots = useMemo(
    () => ASSIGNED_SCHOOL_GROUPS.reduce((acc, g) => acc + g.maxStudents, 0),
    []
  );
  const occupiedGroupSpots = useMemo(
    () => ASSIGNED_SCHOOL_GROUPS.reduce((acc, g) => acc + g.currentStudents, 0),
    []
  );
  const coachInitials = getInitials(coachDisplayName);
  const currentPageTitle = COACH_PAGE_TITLES[activePage];

  return (
    <div className="min-h-screen bg-[#F5F7F8] dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-slate-100 transition-colors duration-200 pb-[calc(6.75rem+env(safe-area-inset-bottom))] md:pb-10 font-sans antialiased">
      {/* Barra superior idéntica a administrador y recepción */}
      <header
        data-coach-header="true"
        className="sticky top-0 z-40 flex h-14 min-h-14 py-1 w-full px-3.5 sm:px-6 items-center justify-between gap-2.5 bg-[#F5F7F8]/92 dark:bg-[#0B1A2D]/92 backdrop-blur-md border-b border-[#E5E7EB]/85 dark:border-[#1A314D] shrink-0"
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1 min-h-10">
          <div className="relative flex items-center min-w-0 h-10 flex-1 overflow-hidden">
            {!isTitleCollapsed ? (
              <button
                key="coach-header-logo"
                type="button"
                onClick={() => navigatePage('agenda')}
                className="inline-flex min-w-0 max-w-[140px] sm:max-w-[170px] items-center rounded-md p-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B7F229] cursor-pointer animate-in fade-in duration-150 motion-reduce:animate-none"
                title="Ir a agenda"
                aria-label="Ir a agenda"
              >
                <SetmioLogo variant="horizontal" size="md" className="max-w-full" />
              </button>
            ) : (
              <div
                key={`coach-header-title-${activePage}`}
                className="inline-flex items-center min-w-0 w-full animate-in fade-in duration-150 motion-reduce:animate-none"
              >
                <span className="block w-full text-[15.5px] leading-tight font-extrabold text-[#0B1A2D] dark:text-white tracking-tight truncate whitespace-nowrap">
                  {currentPageTitle}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <NotificationsPopover variant="coach" />
          <UserProfileDropdown variant="coach" />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-5">
        {/* Navegación SOLO en escritorio/tablet (móvil usa únicamente la barra píldora inferior) */}
        <nav aria-label="Páginas del profesor" className="hidden md:block">
          <div className={ADMIN_TABS_TRACK}>
            {desktopTabs.map(({ id, label, icon: Icon }) => {
              const href = `${coachBasePath}${COACH_PAGE_SUBPATHS[id]}`;
              return (
                <a
                  key={id}
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    navigatePage(id);
                  }}
                  aria-current={activePage === id ? 'page' : undefined}
                  className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs flex items-center gap-2 whitespace-nowrap shrink-0 transition cursor-pointer ${
                    activePage === id ? ADMIN_TAB_ACTIVE : ADMIN_TAB_INACTIVE
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </a>
              );
            })}
          </div>
        </nav>

        {/* PÁGINA 1: /profesor/agenda */}
        {activePage === 'agenda' && (
          <section data-coach-page="agenda" className="space-y-4 animate-in fade-in duration-150 motion-reduce:animate-none">
            <header className="space-y-3">
              <div ref={titleSentinelRef} className="flex items-end justify-between gap-3 min-w-0">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[12px] font-semibold text-[#64748B] dark:text-slate-400 truncate">
                    {coachDisplayName} · {currentTenant.shortName}
                  </p>
                  <h1 className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                    Agenda y clases
                  </h1>
                </div>
                <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums shrink-0 pb-1">
                  {visibleSessions.length} de {sessions.length}
                </span>
              </div>

              {/* Hero compacto de Agenda */}
              <div className="rounded-[22px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] text-white p-4 sm:p-5 shadow-[0_10px_24px_rgba(11,26,45,0.14)]">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {currentUser.avatarUrl ? (
                      <img
                        src={currentUser.avatarUrl}
                        alt={coachDisplayName}
                        className="w-11 h-11 rounded-full object-cover ring-2 ring-[#B7F229]/65 shrink-0"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-[#132A45] text-[#B7F229] font-extrabold text-sm flex items-center justify-center ring-2 ring-[#B7F229]/60 select-none shrink-0">
                        {coachInitials}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-[15.5px] font-extrabold text-white leading-tight truncate">
                        {coachDisplayName}
                      </div>
                      <p className="text-[11.5px] text-slate-300 font-medium truncate mt-0.5">
                        Pistas 1, 2 y 3 · Turno escolar
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowNewClassModal(true)}
                    className="min-h-[40px] px-3.5 sm:px-4 rounded-full bg-[#B7F229] hover:bg-[#a6df17] active:scale-[0.98] text-[#0B1A2D] font-bold text-xs flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-4 h-4 stroke-[2.25]" />
                    <span className="hidden sm:inline">Programar clase</span>
                    <span className="sm:hidden">Nueva clase</span>
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-2 pt-3.5 mt-3.5 border-t border-white/12">
                  <div className="text-center min-w-0">
                    <div className="text-lg sm:text-xl font-extrabold tabular-nums text-white leading-none">
                      {sessions.length}
                    </div>
                    <div className="text-[10.5px] font-medium text-slate-300 mt-1 truncate">
                      Sesiones
                    </div>
                  </div>
                  <div className="text-center min-w-0">
                    <div className="text-lg sm:text-xl font-extrabold tabular-nums text-[#B7F229] leading-none">
                      {completedCount}
                    </div>
                    <div className="text-[10.5px] font-medium text-slate-300 mt-1 truncate">
                      Impartidas
                    </div>
                  </div>
                  <div className="text-center min-w-0">
                    <div className="text-lg sm:text-xl font-extrabold tabular-nums text-white leading-none">
                      {ASSIGNED_SCHOOL_GROUPS.length}
                    </div>
                    <div className="text-[10.5px] font-medium text-slate-300 mt-1 truncate">
                      Grupos
                    </div>
                  </div>
                  <div className="text-center min-w-0">
                    <div className="text-lg sm:text-xl font-extrabold tabular-nums text-white leading-none">
                      {CLUB_STUDENTS.length}
                    </div>
                    <div className="text-[10.5px] font-medium text-slate-300 mt-1 truncate">
                      Alumnos
                    </div>
                  </div>
                </div>
              </div>
            </header>

            <AdminHorizontalScroll fadeSurface="page" bleedOnMobile trackClassName="flex items-center gap-1.5">
              {[
                { id: 'all' as const, label: `Todas (${sessions.length})` },
                { id: 'courses' as const, label: `Cursos (${coursesCount})` },
                { id: 'classes' as const, label: `Sueltas (${singleClassesCount})` },
                { id: 'history' as const, label: `Impartidas (${completedCount})` },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setAgendaFilter(f.id)}
                  className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    agendaFilter === f.id
                      ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                      : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </AdminHorizontalScroll>

            {visibleSessions.length === 0 ? (
              <div className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-6 text-center text-xs text-[#64748B] dark:text-slate-400">
                No hay sesiones en este filtro.
              </div>
            ) : (
              <div className={ADMIN_DIVIDER_LIST_CLASS}>
                {visibleSessions.map((cls) => {
                  const isCourse = cls.type === 'group_monthly';
                  const isCompleted = cls.status === 'completed';
                  const isEditing = editingNoteId === cls.id;
                  const typeLabel = isCourse
                    ? 'Curso grupal'
                    : cls.type === 'individual'
                    ? 'Individual'
                    : 'Pareja';

                  return (
                    <article key={cls.id} className="px-4 py-3.5 space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                            <span className="text-[#8B5CF6] dark:text-[#C4B5FD] font-bold">
                              {typeLabel}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{formatSessionDate(cls.date)}</span>
                            <span aria-hidden="true">·</span>
                            <span>{cls.time}</span>
                            <span aria-hidden="true">·</span>
                            <span>{cls.durationMinutes} min</span>
                          </div>
                          <h3 className="text-[14.5px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug break-words">
                            {cls.studentName}
                          </h3>
                          <p className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                            {cls.courtName}
                          </p>
                        </div>

                        <span
                          className={`text-[11px] font-bold shrink-0 mt-0.5 inline-flex items-center gap-1 ${
                            isCompleted
                              ? 'text-[#3F6212] dark:text-[#B7F229]'
                              : 'text-[#64748B] dark:text-slate-300'
                          }`}
                        >
                          {isCompleted && <History className="w-3.5 h-3.5" />}
                          <span>{isCompleted ? 'Impartida' : 'Programada'}</span>
                        </span>
                      </div>

                      <p className="text-xs text-[#475569] dark:text-slate-300 leading-relaxed">
                        {cls.focusTopic}
                      </p>

                      {isEditing ? (
                        <div className="flex items-center gap-2 pt-0.5">
                          <input
                            type="text"
                            value={noteDraft}
                            onChange={(e) => setNoteDraft(e.target.value)}
                            placeholder="Escribe seguimiento técnico de la sesión..."
                            className={`${ADMIN_INPUT_CLASS} min-h-[40px] py-1.5 text-xs flex-1`}
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveNote(cls.id)}
                            className="min-h-[40px] px-3.5 rounded-full bg-[#B7F229] text-[#0B1A2D] font-bold text-xs cursor-pointer shrink-0"
                          >
                            Guardar
                          </button>
                        </div>
                      ) : cls.groupNote ? (
                        <p className="text-[11.5px] text-[#64748B] dark:text-slate-400 leading-relaxed pl-2.5 border-l-2 border-[#8B5CF6]/50">
                          <span className="font-bold text-[#0B1A2D] dark:text-slate-200">
                            {isCourse ? 'Nota grupo: ' : 'Nota: '}
                          </span>
                          {cls.groupNote}
                        </p>
                      ) : null}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs">
                        <div className="flex items-center gap-4">
                          <a
                            href={`https://wa.me/${cls.studentPhone.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[36px] inline-flex items-center gap-1.5 text-[#0B1A2D] dark:text-[#B7F229] font-bold hover:opacity-80"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              if (isEditing) {
                                setEditingNoteId(null);
                                setNoteDraft('');
                              } else {
                                setEditingNoteId(cls.id);
                                setNoteDraft(cls.groupNote || '');
                              }
                            }}
                            className="min-h-[36px] inline-flex items-center gap-1 text-[#8B5CF6] dark:text-[#C4B5FD] font-bold cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>{isEditing ? 'Cancelar' : cls.groupNote ? 'Editar nota' : 'Añadir nota'}</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleToggleCompleted(cls)}
                          className={`min-h-[36px] px-3.5 rounded-full text-[11.5px] font-bold transition cursor-pointer inline-flex items-center gap-1.5 ${
                            isCompleted
                              ? 'bg-[#B7F229]/22 text-[#0B1A2D] dark:text-[#B7F229]'
                              : 'bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:border-[#0B1A2D]/30'
                          }`}
                        >
                          {isCompleted && <Check className="w-3.5 h-3.5" />}
                          <span>{isCompleted ? 'Impartida' : 'Pasar asistencia'}</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* PÁGINA 2: /profesor/grupos */}
        {activePage === 'groups' && (
          <section data-coach-page="groups" className="space-y-4 animate-in fade-in duration-150 motion-reduce:animate-none">
            <header className="space-y-3">
              <div ref={titleSentinelRef} className="flex items-end justify-between gap-3 min-w-0">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[12px] font-semibold text-[#64748B] dark:text-slate-400 truncate">
                    {currentTenant.shortName} · Escuela
                  </p>
                  <h1 className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                    Grupos de escuela
                  </h1>
                </div>
                <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums shrink-0 pb-1">
                  {ASSIGNED_SCHOOL_GROUPS.length} grupos
                </span>
              </div>

              <div className="rounded-[20px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] text-white px-4 py-3.5 grid grid-cols-3 gap-2">
                <div className="text-center min-w-0">
                  <div className="text-lg font-extrabold tabular-nums text-white leading-none">
                    {ASSIGNED_SCHOOL_GROUPS.length}
                  </div>
                  <div className="text-[10.5px] font-medium text-slate-300 mt-1 truncate">
                    Asignados
                  </div>
                </div>
                <div className="text-center min-w-0 border-x border-white/12">
                  <div className="text-lg font-extrabold tabular-nums text-[#B7F229] leading-none">
                    {occupiedGroupSpots}/{totalGroupSpots}
                  </div>
                  <div className="text-[10.5px] font-medium text-slate-300 mt-1 truncate">
                    Plazas
                  </div>
                </div>
                <div className="text-center min-w-0">
                  <div className="text-lg font-extrabold tabular-nums text-white leading-none">
                    {Math.max(0, totalGroupSpots - occupiedGroupSpots)}
                  </div>
                  <div className="text-[10.5px] font-medium text-slate-300 mt-1 truncate">
                    Libres
                  </div>
                </div>
              </div>
            </header>

            <div className={ADMIN_DIVIDER_LIST_CLASS}>
              {ASSIGNED_SCHOOL_GROUPS.map((grp) => (
                <article key={grp.id} className="px-4 py-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                        <span className="text-[#8B5CF6] dark:text-[#C4B5FD] font-bold">
                          {grp.type === 'course_monthly' ? 'Curso mensual' : 'Clase suelta'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{grp.levelCategory}</span>
                      </div>
                      <h3 className="text-[14.5px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug break-words">
                        {grp.name}
                      </h3>
                    </div>
                    <span className="text-xs font-extrabold tabular-nums text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5">
                      {grp.currentStudents}/{grp.maxStudents} plazas
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#475569] dark:text-slate-300">
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
                      <span>
                        {grp.days.join(' y ')} · {grp.schedule} ({grp.durationLabel})
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                      <span>{grp.courtName}</span>
                    </span>
                  </div>

                  <div className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
                    <span className="font-bold text-[#0B1A2D] dark:text-slate-200">Alumnos: </span>
                    {grp.students.join(' · ')}
                  </div>

                  {grp.lastNote && (
                    <p className="text-[11.5px] text-[#64748B] dark:text-slate-400 leading-relaxed pl-2.5 border-l-2 border-[#8B5CF6]/50">
                      <span className="font-bold text-[#0B1A2D] dark:text-slate-200">Última nota: </span>
                      {grp.lastNote}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* PÁGINA 3: /profesor/alumnos */}
        {activePage === 'students' && (
          <section data-coach-page="students" className="space-y-4 animate-in fade-in duration-150 motion-reduce:animate-none">
            <header className="space-y-3">
              <div ref={titleSentinelRef} className="flex items-end justify-between gap-3 min-w-0">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[12px] font-semibold text-[#64748B] dark:text-slate-400 truncate">
                    {currentTenant.shortName} · Seguimiento técnico
                  </p>
                  <h1 className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                    Alumnos
                  </h1>
                </div>
                <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums shrink-0 pb-1">
                  {filteredStudents.length} de {CLUB_STUDENTS.length}
                </span>
              </div>

              <div className="relative w-full sm:max-w-sm">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B] pointer-events-none" />
                <input
                  type="text"
                  placeholder="Buscar alumno o nota técnica..."
                  value={searchStudent}
                  onChange={(e) => setSearchStudent(e.target.value)}
                  className="w-full min-h-[42px] pl-10 pr-4 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] text-xs font-semibold text-[#0B1A2D] dark:text-white placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#B7F229]"
                />
              </div>
            </header>

            {filteredStudents.length === 0 ? (
              <div className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-6 text-center text-xs text-[#64748B] dark:text-slate-400">
                No se encontraron alumnos para tu búsqueda.
              </div>
            ) : (
              <div className={ADMIN_DIVIDER_LIST_CLASS}>
                {filteredStudents.map((st) => {
                  const avatarUrl = resolvePlayerAvatarUrl(st.name, undefined, customers);
                  return (
                    <article key={st.id} className="px-4 py-3.5 space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt={st.name}
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-full object-cover border border-[#E5E7EB] dark:border-[#1A314D] shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] text-xs font-bold flex items-center justify-center shrink-0">
                              {getInitials(st.name)}
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <h3 className="text-[14.5px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug truncate">
                              {st.name}
                            </h3>
                            <p className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums mt-0.5">
                              Nivel <strong className="text-[#8B5CF6] dark:text-[#C4B5FD] font-bold">{formatCoachLevel(st.level)}</strong> · {st.hand} · {st.position} · {st.sessionsCount} sesiones
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setNewStudent(st.name);
                            setNewPhone(st.phone);
                            setShowNewClassModal(true);
                          }}
                          className="min-h-[36px] px-3 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] text-[11.5px] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer transition"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Clase</span>
                        </button>
                      </div>

                      <p className="text-xs text-[#475569] dark:text-slate-300 leading-relaxed pl-[52px]">
                        {st.notes}
                      </p>

                      <div className="flex items-center justify-between gap-2 pl-[52px] text-[11.5px] text-[#64748B] dark:text-slate-400">
                        <span className="tabular-nums font-medium">{st.phone}</span>
                        <a
                          href={`https://wa.me/${st.phone.replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#0B1A2D] dark:text-[#B7F229] font-bold hover:opacity-80"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* PÁGINA 4: /profesor/partidas */}
        {activePage === 'matches' && (
          <section data-coach-page="matches" className="space-y-4 animate-in fade-in duration-150 motion-reduce:animate-none">
            <header ref={titleSentinelRef} className="flex items-end justify-between gap-3 min-w-0">
              <div className="min-w-0 space-y-0.5">
                <p className="text-[12px] font-semibold text-[#64748B] dark:text-slate-400 truncate">
                  {currentTenant.shortName} · En pista
                </p>
                <h1 className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                  Partidas
                </h1>
              </div>
              <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums shrink-0 pb-1">
                {clubMatches.length} partidas
              </span>
            </header>

            {clubMatches.length === 0 ? (
              <div className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-6 text-center text-xs text-[#64748B] dark:text-slate-400">
                No hay partidas programadas en este momento.
              </div>
            ) : (
              <div className={ADMIN_DIVIDER_LIST_CLASS}>
                {clubMatches.map((m) => {
                  const mDate = m.startTime.includes('T')
                    ? m.startTime.split('T')[0]
                    : m.startTime.slice(0, 10);
                  const mTime = m.startTime.includes('T')
                    ? m.startTime.replace('Z', '').split('T')[1]?.slice(0, 5)
                    : '';
                  const isFull = m.players.length >= 4 || m.status === 'full';
                  const isCoachPlaying = m.players.some((p) =>
                    p.name.toLowerCase().includes(coachDisplayName.toLowerCase())
                  );

                  return (
                    <article key={m.id} className="px-4 py-3.5 space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <h3 className="text-[14.5px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug break-words">
                            {m.courtName || 'Pista asignada'}
                          </h3>
                          <p className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
                            {formatDateDdMmYyyy(mDate)}
                            {mTime ? ` · ${mTime}` : ''} · Nivel {formatCoachLevel(m.minLevel)} - {formatCoachLevel(m.maxLevel)}
                            {isCoachPlaying ? ' · Participas' : ''}
                          </p>
                        </div>
                        <span
                          className={`text-[11px] font-bold tabular-nums shrink-0 mt-0.5 ${
                            isFull
                              ? 'text-[#3F6212] dark:text-[#B7F229]'
                              : 'text-[#8B5CF6] dark:text-[#C4B5FD]'
                          }`}
                        >
                          {isFull ? 'Completa 4/4' : `Abierta ${m.players.length}/4`}
                        </span>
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
                        <p className="text-xs text-[#475569] dark:text-slate-300 leading-snug min-w-0">
                          {m.players
                            .map((pl) => `${pl.name} (${formatCoachLevel(pl.level)})`)
                            .join(' · ')}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* PÁGINA 5: /profesor/horarios */}
        {activePage === 'availability' && (
          <section data-coach-page="availability" className="space-y-4 animate-in fade-in duration-150 motion-reduce:animate-none">
            <header ref={titleSentinelRef} className="space-y-1">
              <p className="text-[12px] font-semibold text-[#64748B] dark:text-slate-400 truncate">
                {currentTenant.shortName} · Cuadrante semanal
              </p>
              <h1 className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                Horarios
              </h1>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Franjas en las que {currentTenant.shortName} programa tus clases y grupos de escuela.
              </p>
            </header>

            <div className={ADMIN_DIVIDER_LIST_CLASS}>
              {WEEKLY_SCHEDULE.map((sch) => (
                <div
                  key={sch.day}
                  className="px-4 py-3 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-[#0B1A2D] dark:text-white text-[13.5px]">
                      {sch.day}
                    </div>
                    <div className="text-[#64748B] dark:text-slate-400 tabular-nums mt-0.5">
                      {sch.hours}
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-bold shrink-0 ${
                      sch.active
                        ? 'text-[#3F6212] dark:text-[#B7F229]'
                        : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    {sch.active ? 'Disponible' : 'Cerrado'}
                  </span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                triggerDemoToast(
                  'Disponibilidad actualizada',
                  'Tu horario se ha guardado en el cuadrante de la escuela del club.',
                  'success'
                )
              }
              className="w-full sm:w-auto min-h-[44px] px-5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-xs shadow-2xs transition cursor-pointer"
            >
              Guardar cambios de horario
            </button>
          </section>
        )}
      </main>

      {/* Sheet: Programar nueva clase (sin tarifa económica) */}
      {showNewClassModal && (
        <div
          className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-[#071220]/70 p-0 sm:p-4 backdrop-blur-xs"
          onClick={() => setShowNewClassModal(false)}
        >
          <div
            className="w-full sm:max-w-lg max-h-[92dvh] flex flex-col rounded-t-[28px] sm:rounded-[24px] bg-white dark:bg-[#0E2239] border-t sm:border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xl overflow-hidden text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 rounded-full bg-[#E5E7EB] dark:bg-[#1A314D] mx-auto mt-2.5 sm:hidden shrink-0" />
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E7EB] dark:border-[#1A314D] shrink-0">
              <div>
                <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                  Programar nueva clase
                </h3>
                <p className="text-[#64748B] dark:text-slate-400">
                  Añade una sesión a tu agenda en {currentTenant.shortName}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewClassModal(false)}
                className="w-10 h-10 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 flex items-center justify-center cursor-pointer shrink-0"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSession} className="overflow-y-auto p-5 space-y-4">
              <div>
                <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                  Tipo de sesión
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'individual', label: '1 vs 1' },
                    { id: 'pair', label: 'Pareja' },
                    { id: 'group_monthly', label: 'Grupo escuela' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setNewType(item.id as typeof newType)}
                      className={`min-h-[40px] px-3 rounded-full font-bold border transition text-center cursor-pointer ${
                        newType === item.id
                          ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                          : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                  Alumno o grupo
                </label>
                <input
                  required
                  type="text"
                  placeholder="Ej. Carlos Méndez o Grupo Iniciación"
                  value={newStudent}
                  onChange={(e) => setNewStudent(e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                    Fecha
                  </label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                    Horario
                  </label>
                  <input
                    type="text"
                    required
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    placeholder="17:00 - 18:00"
                    className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                  Pista asignada
                </label>
                <select
                  value={newCourt}
                  onChange={(e) => setNewCourt(e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="Pista 1 — Panorámica WPT">Pista 1 — Panorámica WPT</option>
                  <option value="Pista 2 — Panorámica Pro">Pista 2 — Panorámica Pro</option>
                  <option value="Pista 3 — Panorámica Pro">Pista 3 — Panorámica Pro</option>
                  <option value="Pista 7 — Individual 1 vs 1">Pista 7 — Individual 1 vs 1</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                  Objetivo técnico
                </label>
                <textarea
                  rows={2}
                  placeholder="Ej. Salida de pared, colocación en volea de revés..."
                  value={newTopic}
                  onChange={(e) => setNewTopic(e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 pb-[env(safe-area-inset-bottom)]">
                <button
                  type="button"
                  onClick={() => setShowNewClassModal(false)}
                  className="min-h-[44px] px-4 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold cursor-pointer"
                >
                  Confirmar clase
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Barra inferior píldora flotante idéntica a PrivateMobileNav con las 5 páginas propias */}
      <nav
        aria-label="Navegación móvil del profesor"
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
                transform: `translateX(${(isRtl ? -1 : 1) * activeDockIndex * 100}%)`,
              }}
              className="h-full w-full rounded-full bg-[#B7F229] shadow-[0_4px_12px_rgba(183,242,41,0.22)] transition-[transform,opacity] duration-[240ms] motion-reduce:transition-none"
            />
          </div>

          <div className="relative z-10 grid grid-cols-5 items-center">
            {dockItems.map((item, idx) => {
              const Icon = item.icon;
              const isActive = activeDockIndex === idx;
              const href = `${coachBasePath}${COACH_PAGE_SUBPATHS[item.id]}`;
              return (
                <a
                  key={item.id}
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    navigatePage(item.id);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-[46px] px-1 py-1.5 rounded-full flex flex-col items-center justify-center gap-0.5 text-[11px] leading-none tracking-[-0.01em] transition-colors duration-[220ms] motion-reduce:transition-none cursor-pointer min-w-0 ${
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
                  <span className="whitespace-nowrap truncate max-w-full">{item.label}</span>
                </a>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
};

export default ClubCoachPortal;
