import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatEuro, formatDateDdMmYyyy, getRelativeIsoDate } from '../../lib/format';
import {
  GraduationCap,
  Calendar,
  Users,
  Clock,
  Plus,
  DollarSign,
  TrendingUp,
  Star,
  MessageCircle,
  Award,
  Search,
  ChevronRight,
  X,
  ExternalLink,
  Check,
  User,
  Menu,
  LogOut,
  FileText,
  History,
} from 'lucide-react';
import { NotificationsPopover } from '../common/NotificationsPopover';
import { UserProfileDropdown } from '../common/UserProfileDropdown';
import { SetmioLogo } from '../common/SetmioLogo';
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_TABS_TRACK,
  ADMIN_TAB_ACTIVE,
  ADMIN_TAB_INACTIVE,
  AdminHorizontalScroll,
} from '../admin/AdminUI';

interface PrivateClass {
  id: string;
  type: 'individual' | 'pair' | 'group_monthly';
  studentName: string;
  studentPhone: string;
  courtName: string;
  date: string;
  time: string;
  durationMinutes: number;
  price: number;
  status: 'confirmed' | 'completed' | 'canceled';
  focusTopic: string;
  groupNote?: string;
}

const INITIAL_CLASSES: PrivateClass[] = [
  {
    id: 'pc-1',
    type: 'individual',
    studentName: 'Carlos Méndez',
    studentPhone: '+34 644 55 66 77',
    courtName: 'Pista 1 — Panorámica WPT',
    date: 'Hoy',
    time: '17:00 - 18:00',
    durationMinutes: 60,
    price: 38.0,
    status: 'confirmed',
    focusTopic: 'Transición defensa-ataque y bandeja cruzada con efecto lateral.',
    groupNote: 'Insistir en armado corto tras primer globo.',
  },
  {
    id: 'pc-2',
    type: 'pair',
    studentName: 'Brais Quintana & Marcos Seijo',
    studentPhone: '+34 622 11 00 99',
    courtName: 'Pista 2 — Panorámica Pro',
    date: 'Hoy',
    time: '18:30 - 19:30',
    durationMinutes: 60,
    price: 48.0,
    status: 'confirmed',
    focusTopic: 'Compenetración en la red y cobertura del centro en juego rápido.',
    groupNote: 'Comunicar quién cierra la volea cruzada al medio.',
  },
  {
    id: 'pc-3',
    type: 'group_monthly',
    studentName: 'Curso Adultos Perfeccionamiento (4 plazas)',
    studentPhone: '+34 600 00 00 00',
    courtName: 'Pista 3 — Panorámica Pro',
    date: 'Mañana',
    time: '19:30 - 20:30',
    durationMinutes: 60,
    price: 65.0,
    status: 'confirmed',
    focusTopic: 'Salida de pared con rebote alto y bajada agresiva.',
    groupNote: 'Nota grupal: el bloque domina la salida plana; iniciar bajada agresiva en cruzado.',
  },
  {
    id: 'pc-4',
    type: 'individual',
    studentName: 'Lucía Casal',
    studentPhone: '+34 688 22 33 44',
    courtName: 'Pista 7 — Individual 1 vs 1',
    date: getRelativeIsoDate(2),
    time: '11:00 - 12:00',
    durationMinutes: 60,
    price: 38.0,
    status: 'confirmed',
    focusTopic: 'Corrección de empuñadura continental y volea de revés profunda.',
  },
  {
    id: 'pc-past-1',
    type: 'group_monthly',
    studentName: 'Curso Iniciación Mañanas (4 alumnos)',
    studentPhone: '+34 600 00 00 00',
    courtName: 'Pista 2 — Panorámica Pro',
    date: getRelativeIsoDate(-1),
    time: '10:30 - 11:30',
    durationMinutes: 60,
    price: 60.0,
    status: 'completed',
    focusTopic: 'Posicionamiento en la red y bandeja defensiva de control.',
    groupNote: '4/4 presentes · Se consolidó la transición tras resto paralelo.',
  },
  {
    id: 'pc-past-2',
    type: 'individual',
    studentName: 'Carlos Méndez',
    studentPhone: '+34 644 55 66 77',
    courtName: 'Pista 1 — Panorámica WPT',
    date: getRelativeIsoDate(-2),
    time: '17:00 - 18:00',
    durationMinutes: 60,
    price: 38.0,
    status: 'completed',
    focusTopic: 'Lectura de salida de doble pared lateral.',
    groupNote: 'Clase completada con excelente ritmo de piernas.',
  },
];

const STUDENTS = [
  {
    id: 'st-1',
    name: 'Carlos Méndez',
    level: 3.85,
    sessionsCount: 12,
    hand: 'Diestro',
    position: 'Drive',
    phone: '+34 644 55 66 77',
    notes: 'Excelente volea. Debe flexionar más las piernas en salida de pared de fondo.',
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
    notes: 'Remate por 3 metros muy potente. Ajustando la selección de tiro en situaciones defensivas.',
  },
];

export const CoachPortal: React.FC = () => {
  const {
    currentTenant,
    setCurrentView,
    currentUser,
    switchUserRole,
    logoutOrExitDemo,
    triggerDemoToast,
    tenants,
    switchTenant,
    navigateToEntityWeb,
    switchDemoAccount,
  } = useApp();

  const handleViewCoachWeb = () => {
    const coachTenant = tenants.find((t) => t.type === 'COACH') || currentTenant;
    switchTenant(coachTenant.id);
    navigateToEntityWeb(coachTenant.slug);
  };

  const [activeTab, setActiveTab] = useState<'agenda' | 'students' | 'availability' | 'rates'>('agenda');
  const [classList, setClassList] = useState<PrivateClass[]>(INITIAL_CLASSES);
  const [agendaFilter, setAgendaFilter] = useState<'all' | 'courses' | 'classes' | 'history'>('all');
  const [editingNoteClassId, setEditingNoteClassId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [showNewClassModal, setShowNewClassModal] = useState(false);
  const [showMoreDrawer, setShowMoreDrawer] = useState(false);
  const [searchStudent, setSearchStudent] = useState('');

  const isClubCoach = currentTenant.type === 'PADEL_CLUB';
  const prevRoleTenantRef = useRef(`${currentUser.id}:${currentTenant.id}`);

  useEffect(() => {
    const nextKey = `${currentUser.id}:${currentTenant.id}`;
    if (prevRoleTenantRef.current !== nextKey) {
      prevRoleTenantRef.current = nextKey;
      setActiveTab('agenda');
      setShowNewClassModal(false);
      setShowMoreDrawer(false);
    }
  }, [currentUser.id, currentTenant.id]);

  const handleSaveClassGroupNote = (classId: string) => {
    const clean = noteDraft.trim();
    if (!clean) return;
    setClassList((prev) =>
      prev.map((c) => (c.id === classId ? { ...c, groupNote: clean } : c))
    );
    setEditingNoteClassId(null);
    setNoteDraft('');
    triggerDemoToast('Nota guardada', 'Nota de grupo y sesión actualizada en tu historial.', 'success');
  };

  const handleMarkClassCompleted = (cls: PrivateClass) => {
    const nextStatus = cls.status === 'completed' ? 'confirmed' : 'completed';
    setClassList((prev) =>
      prev.map((c) => (c.id === cls.id ? { ...c, status: nextStatus } : c))
    );
    triggerDemoToast(
      nextStatus === 'completed' ? 'Sesión impartida' : 'Sesión reabierta',
      nextStatus === 'completed'
        ? `Asistencia confirmada y registrada en el historial para ${cls.studentName}.`
        : `${cls.studentName} volvió a sesiones pendientes.`,
      'success'
    );
  };

  const navigateCoachTab = (tab: typeof activeTab) => {
    setActiveTab(tab);
    const tabUrls: Record<typeof activeTab, string> = {
      agenda: '/coach/agenda',
      students: '/coach/alumnos',
      availability: '/coach/horarios',
      rates: '/coach/tarifas',
    };
    const target = tabUrls[tab] || '/coach';
    if (typeof window !== 'undefined' && window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
  };

  React.useEffect(() => {
    const handleUrlSync = () => {
      if (typeof window !== 'undefined') {
        const path = window.location.pathname;
        if (path === '/coach/alumnos') setActiveTab('students');
        else if (path === '/coach/horarios') setActiveTab('availability');
        else if (path === '/coach/tarifas') setActiveTab('rates');
        else if (path === '/coach/agenda' || path === '/coach') setActiveTab('agenda');
      }
    };
    handleUrlSync();
    window.addEventListener('popstate', handleUrlSync);
    return () => window.removeEventListener('popstate', handleUrlSync);
  }, []);

  // Form states for new class
  const [newType, setNewType] = useState<'individual' | 'pair' | 'group_monthly'>('individual');
  const [newStudent, setNewStudent] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newDate, setNewDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [newTime, setNewTime] = useState('16:00 - 17:00');
  const [newCourt, setNewCourt] = useState('Pista 1 — Panorámica WPT');
  const [newPrice, setNewPrice] = useState(38);
  const [newTopic, setNewTopic] = useState('');

  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudent.trim()) return;

    const created: PrivateClass = {
      id: `pc-${Date.now()}`,
      type: newType,
      studentName: newStudent,
      studentPhone: newPhone || '+34 600 00 00 00',
      courtName: newCourt,
      date: newDate,
      time: newTime,
      durationMinutes: 60,
      price: newPrice,
      status: 'confirmed',
      focusTopic: newTopic || 'Tecnificación general y táctica en pista.',
    };

    setClassList([created, ...classList]);
    setShowNewClassModal(false);
    setNewStudent('');
    setNewTopic('');

    triggerDemoToast(
      'Clase Agendada con Éxito',
      `Se ha reservado pista para la clase con ${created.studentName}.`,
      'success'
    );
  };

  const filteredStudents = STUDENTS.filter(
    (s) =>
      s.name.toLowerCase().includes(searchStudent.toLowerCase()) ||
      s.notes.toLowerCase().includes(searchStudent.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F5F7F8] dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-slate-100 transition-colors duration-200 pb-28 md:pb-10 font-sans antialiased">
      {/* Top Header con sistema global Setmio */}
      <header className="sticky top-0 z-40 bg-[#F5F7F8]/92 dark:bg-[#0B1A2D]/92 backdrop-blur-md border-b border-[#E5E7EB]/85 dark:border-[#1A314D] px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <SetmioLogo variant="symbol" size="md" withAppIcon className="shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-lg font-extrabold text-[#0B1A2D] dark:text-white leading-tight break-words">
                  Panel Profesor
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#B7F229]/25 text-[#0B1A2D] dark:bg-[#B7F229]/20 dark:text-[#B7F229] shrink-0">
                  {isClubCoach ? 'SETMIO · CLUB' : 'SETMIO PRO'}
                </span>
              </div>
              <p className="text-xs text-[#64748B] dark:text-slate-400 break-words mt-0.5">
                {isClubCoach
                  ? `Clases asignadas y alumnos de ${currentTenant.shortName}`
                  : 'Carlos Varela · Clases privadas, bonos y seguimiento'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isClubCoach ? (
              <div className="hidden lg:flex items-center bg-white dark:bg-[#0E2239] p-1 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => switchDemoAccount('club', 'admin')}
                  className="px-3 py-1 rounded-full text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition cursor-pointer"
                >
                  Admin Club
                </button>
                <button
                  type="button"
                  onClick={() => switchDemoAccount('club', 'player')}
                  className="px-3 py-1 rounded-full text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition cursor-pointer"
                >
                  Jugador
                </button>
                <span className="px-3 py-1 rounded-full bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]">
                  Profesor
                </span>
                <button
                  type="button"
                  onClick={() => switchDemoAccount('club', 'reception')}
                  className="px-3 py-1 rounded-full text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition cursor-pointer"
                >
                  Recepción
                </button>
              </div>
            ) : (
              <div className="hidden lg:flex items-center bg-white dark:bg-[#0E2239] p-1 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold">
                <span className="px-3 py-1 rounded-full bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]">
                  Panel Profesor
                </span>
                <button
                  type="button"
                  onClick={() => switchDemoAccount('coach', 'player')}
                  className="px-3 py-1 rounded-full text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition cursor-pointer"
                  title="Previsualizar como Jugador Propio del Profesor"
                >
                  Vista Jugador
                </button>
                <button
                  type="button"
                  onClick={() => switchDemoAccount('coach', 'student')}
                  className="px-3 py-1 rounded-full text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition cursor-pointer"
                  title="Previsualizar como Alumno con Marca Blanca"
                >
                  Vista Alumno
                </button>
              </div>
            )}

            <NotificationsPopover variant="coach" />
            <UserProfileDropdown variant="coach" />
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-7">
        {/* Selector rápido de rol visible en móvil y tablet (< lg) */}
        <div className="lg:hidden">
          <AdminHorizontalScroll fadeSurface="page" trackClassName="flex items-center gap-1.5 text-xs font-bold">
            {isClubCoach ? (
              <>
                <button
                  type="button"
                  onClick={() => switchDemoAccount('club', 'admin')}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Admin Club
                </button>
                <button
                  type="button"
                  onClick={() => switchDemoAccount('club', 'reception')}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Recepción
                </button>
                <span className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] inline-flex items-center whitespace-nowrap shrink-0">
                  Profesor Club
                </span>
                <button
                  type="button"
                  onClick={() => switchDemoAccount('club', 'player')}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Jugador
                </button>
              </>
            ) : (
              <>
                <span className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] inline-flex items-center whitespace-nowrap shrink-0">
                  Setmio Coach
                </span>
                <button
                  type="button"
                  onClick={() => switchDemoAccount('coach', 'player')}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Vista Jugador
                </button>
                <button
                  type="button"
                  onClick={() => switchDemoAccount('coach', 'student')}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Vista Alumno
                </button>
              </>
            )}
          </AdminHorizontalScroll>
        </div>

        {/* Welcome Hero Card coherente con sistema global */}
        <section className="p-5 sm:p-6 rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] text-white shadow-[0_12px_28px_rgba(11,26,45,0.16)] space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-16 h-16 rounded-2xl object-cover ring-2 ring-[#B7F229]/70 shadow-sm shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-[#132A45] text-[#B7F229] font-black text-lg flex items-center justify-center ring-2 ring-[#B7F229]/60 shadow-sm select-none shrink-0">
                  {currentUser.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
              )}
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-extrabold text-white break-words">{currentUser.name}</h2>
                  <span className="inline-flex items-center gap-1 text-[#0B1A2D] bg-[#B7F229] text-[11px] font-extrabold px-2.5 py-0.5 rounded-full tabular-nums shrink-0">
                    <Star className="w-3.5 h-3.5 fill-[#0B1A2D]" /> 4.95 (48)
                  </span>
                </div>
                <p className="text-xs sm:text-[13px] text-slate-300 font-medium break-words">
                  {isClubCoach
                    ? `Entrenador Oficial de ${currentTenant.name} · Pistas 1, 2 y 3`
                    : 'Entrenador Nacional Nivel 2 FEP · Clases particulares, bonos y metodología propia'}
                </p>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-300 pt-0.5">
                  {isClubCoach ? (
                    <>
                      <span>
                        Club: <strong className="text-white">{currentTenant.shortName}</strong>
                      </span>
                      <span>·</span>
                      <span>Sesiones asignadas · Pistas 1, 2 y 3</span>
                    </>
                  ) : (
                    <>
                      <span>
                        Tarifa sesión: <strong className="text-white">45,00 € / h</strong>
                      </span>
                      <span>·</span>
                      <span>Servicios particulares y bonos</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setShowNewClassModal(true)}
                className="min-h-[48px] px-5 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] active:scale-[0.98] text-[#0B1A2D] font-bold text-sm shadow-xs flex items-center gap-2 transition cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4 stroke-2" />
                <span>Programar clase</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Grid (4 bloques iguales, sin huecos) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5 border-t border-white/12 text-xs">
            <div className="p-3.5 rounded-[18px] bg-white/6 border border-white/12 space-y-1">
              <div className="text-slate-300 flex items-center justify-between gap-2">
                <span className="font-semibold">Clases semana</span>
                <Calendar className="w-4 h-4 text-[#B7F229] shrink-0" />
              </div>
              <div className="text-2xl font-extrabold tabular-nums text-white">14</div>
              <div className="text-[11px] text-[#B7F229] font-semibold">8 part. · 6 grupo</div>
            </div>

            <div className="p-3.5 rounded-[18px] bg-white/6 border border-white/12 space-y-1">
              <div className="text-slate-300 flex items-center justify-between gap-2">
                <span className="font-semibold">Alumnos activos</span>
                <Users className="w-4 h-4 text-[#C4B5FD] shrink-0" />
              </div>
              <div className="text-2xl font-extrabold tabular-nums text-white">38</div>
              <div className="text-[11px] text-slate-300 font-medium">+4 alumnos este mes</div>
            </div>

            {isClubCoach ? (
              <div className="p-3.5 rounded-[18px] bg-white/6 border border-white/12 space-y-1">
                <div className="text-slate-300 flex items-center justify-between gap-2">
                  <span className="font-semibold">Impartidas</span>
                  <History className="w-4 h-4 text-[#B7F229] shrink-0" />
                </div>
                <div className="text-2xl font-extrabold tabular-nums text-white">
                  {classList.filter((c) => c.status === 'completed').length}
                </div>
                <div className="text-[11px] text-[#B7F229] font-semibold">Sesiones cerradas</div>
              </div>
            ) : (
              <div className="p-3.5 rounded-[18px] bg-white/6 border border-white/12 space-y-1">
                <div className="text-slate-300 flex items-center justify-between gap-2">
                  <span className="font-semibold">Ingresos mes</span>
                  <DollarSign className="w-4 h-4 text-[#B7F229] shrink-0" />
                </div>
                <div className="text-2xl font-extrabold tabular-nums text-white">{formatEuro(2150)}</div>
                <div className="text-[11px] text-[#B7F229] font-semibold">Cobro garantizado</div>
              </div>
            )}

            <div className="p-3.5 rounded-[18px] bg-white/6 border border-white/12 space-y-1">
              <div className="text-slate-300 flex items-center justify-between gap-2">
                <span className="font-semibold">Ocupación</span>
                <TrendingUp className="w-4 h-4 text-[#C4B5FD] shrink-0" />
              </div>
              <div className="text-2xl font-extrabold tabular-nums text-white">84%</div>
              <div className="text-[11px] text-slate-300 font-medium">Tardes completas</div>
            </div>
          </div>
        </section>

        {/* Navigation Tabs globales */}
        <AdminHorizontalScroll fadeSurface="page" trackClassName={ADMIN_TABS_TRACK}>
          {[
            { id: 'agenda', label: 'Agenda de clases', icon: Calendar },
            { id: 'students', label: 'Mis alumnos', icon: Users },
            { id: 'availability', label: 'Disponibilidad', icon: Clock },
            { id: 'rates', label: 'Tarifas y enlace', icon: Award },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => navigateCoachTab(id as typeof activeTab)}
              className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs flex items-center gap-2 whitespace-nowrap shrink-0 transition cursor-pointer ${
                activeTab === id ? ADMIN_TAB_ACTIVE : ADMIN_TAB_INACTIVE
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </AdminHorizontalScroll>

        {/* Tab 1: Agenda de Clases, Cursos e Historial */}
        {activeTab === 'agenda' && (() => {
          const coursesCount = classList.filter((c) => c.type === 'group_monthly' && c.status !== 'completed').length;
          const singleClassesCount = classList.filter((c) => c.type !== 'group_monthly' && c.status !== 'completed').length;
          const historyCount = classList.filter((c) => c.status === 'completed').length;
          const visibleClasses = classList.filter((c) => {
            if (agendaFilter === 'history') return c.status === 'completed';
            if (agendaFilter === 'courses') return c.type === 'group_monthly' && c.status !== 'completed';
            if (agendaFilter === 'classes') return c.type !== 'group_monthly' && c.status !== 'completed';
            return true;
          });

          return (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-[#0B1A2D] dark:text-white tracking-tight">
                  Cursos, clases sueltas e historial
                </h3>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  Separa cursos grupales de clases sueltas, añade notas de grupo y registra clases impartidas.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="px-3 py-1 rounded-full bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-[#B7F229] text-xs font-bold border border-[#E5E7EB] dark:border-[#1A314D] tabular-nums">
                  {visibleClasses.length} de {classList.length} sesiones
                </span>
              </div>
            </div>

            <AdminHorizontalScroll fadeSurface="page" trackClassName="flex items-center gap-2">
              {[
                { id: 'all' as const, label: `Todas (${classList.length})` },
                { id: 'courses' as const, label: `Cursos (${coursesCount})` },
                { id: 'classes' as const, label: `Clases sueltas (${singleClassesCount})` },
                { id: 'history' as const, label: `Historial impartidas (${historyCount})` },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setAgendaFilter(f.id)}
                  className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    agendaFilter === f.id
                      ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                      : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </AdminHorizontalScroll>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleClasses.map((cls) => {
                const isCourse = cls.type === 'group_monthly';
                const isCompleted = cls.status === 'completed';
                const isEditingNote = editingNoteClassId === cls.id;
                return (
                <div
                  key={cls.id}
                  className={`${ADMIN_CARD_CLASS} p-5 space-y-3.5 transition hover:border-[#0B1A2D]/30 dark:hover:border-[#244369]`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold ${
                            isCourse
                              ? 'bg-[#B7F229]/25 text-[#0B1A2D] dark:text-[#B7F229]'
                              : cls.type === 'individual'
                              ? 'bg-[#8B5CF6]/15 text-[#8B5CF6] dark:text-[#C4B5FD]'
                              : 'bg-[#0B1A2D]/8 dark:bg-white/10 text-[#0B1A2D] dark:text-white'
                          }`}
                        >
                          {isCourse
                            ? 'Curso grupal'
                            : cls.type === 'individual'
                            ? 'Clase suelta · 1 vs 1'
                            : 'Clase suelta · Pareja'}
                        </span>
                        {isCompleted && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229] text-[10px] font-bold">
                            <History className="w-3 h-3" />
                            <span>Impartida</span>
                          </span>
                        )}
                        <span className="text-[11px] font-bold text-[#64748B] dark:text-slate-400 tabular-nums">
                          {/^\d{4}-\d{2}-\d{2}/.test(cls.date) ? formatDateDdMmYyyy(cls.date) : cls.date} · {cls.time}
                        </span>
                      </div>
                      <h4 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white mt-2 break-words">
                        {cls.studentName}
                      </h4>
                      <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 break-words">{cls.courtName}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-[#B7F229]">
                        {formatEuro(cls.price)}
                      </div>
                      <span className="text-[10.5px] text-[#64748B] dark:text-slate-400 font-medium">Tarifa</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs space-y-2">
                    <div>
                      <span className="font-bold text-[#0B1A2D] dark:text-slate-200 block mb-0.5">
                        Objetivo de la sesión
                      </span>
                      <span className="text-[#64748B] dark:text-slate-400 leading-relaxed">
                        {cls.focusTopic}
                      </span>
                    </div>

                    {(cls.groupNote || isEditingNote) && (
                      <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                        <span className="font-bold text-[#8B5CF6] dark:text-[#C4B5FD] flex items-center gap-1 mb-1">
                          <FileText className="w-3 h-3" />
                          <span>{isCourse ? 'Notas del grupo' : 'Notas de la sesión'}</span>
                        </span>
                        {isEditingNote ? (
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={noteDraft}
                              onChange={(e) => setNoteDraft(e.target.value)}
                              placeholder="Escribe seguimiento técnico del grupo o sesión..."
                              className={`${ADMIN_INPUT_CLASS} min-h-[38px] py-1.5 text-xs flex-1`}
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveClassGroupNote(cls.id)}
                              className="px-3.5 py-1.5 rounded-full bg-[#B7F229] text-[#0B1A2D] font-bold text-xs cursor-pointer shrink-0"
                            >
                              Guardar
                            </button>
                          </div>
                        ) : (
                          <p className="text-[#0B1A2D] dark:text-slate-200 leading-relaxed">{cls.groupNote}</p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                    <div className="flex items-center gap-3">
                      <a
                        href={`https://wa.me/${cls.studentPhone.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#0B1A2D] dark:text-[#B7F229] hover:opacity-80 font-bold"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          if (isEditingNote) {
                            setEditingNoteClassId(null);
                            setNoteDraft('');
                          } else {
                            setEditingNoteClassId(cls.id);
                            setNoteDraft(cls.groupNote || '');
                          }
                        }}
                        className="inline-flex items-center gap-1 text-[#8B5CF6] dark:text-[#C4B5FD] font-bold cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>{isEditingNote ? 'Cancelar' : cls.groupNote ? 'Editar nota' : 'Nota grupo'}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleMarkClassCompleted(cls)}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-full font-bold transition cursor-pointer ${
                        isCompleted
                          ? 'bg-[#B7F229]/25 text-[#0B1A2D] dark:text-[#B7F229] border border-[#B7F229]/60'
                          : 'bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:border-[#0B1A2D]/35'
                      }`}
                    >
                      {isCompleted ? 'Impartida ✓' : 'Pasar asistencia'}
                    </button>
                  </div>
                </div>
                );
              })}
            </div>
          </div>
          );
        })()}

        {/* Tab 2: Mis Alumnos */}
        {activeTab === 'students' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-[#0B1A2D] dark:text-white tracking-tight">
                  Directorio y seguimiento de alumnos
                </h3>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  Ficha técnica, evolución de nivel y notas de entrenamiento.
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="text"
                  placeholder="Buscar alumno o nota técnica..."
                  value={searchStudent}
                  onChange={(e) => setSearchStudent(e.target.value)}
                  className="w-full min-h-[44px] pl-10 pr-4 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] text-xs font-semibold text-[#0B1A2D] dark:text-white placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#B7F229]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredStudents.map((st) => (
                <div
                  key={st.id}
                  className={`${ADMIN_CARD_CLASS} p-5 space-y-3.5`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="font-extrabold text-[15px] text-[#0B1A2D] dark:text-white break-words">{st.name}</h4>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                        <span>
                          Nivel <strong className="text-[#8B5CF6] font-extrabold tabular-nums">{st.level.toFixed(2)}</strong>
                        </span>
                        <span>·</span>
                        <span>{st.hand} ({st.position})</span>
                      </div>
                    </div>

                    <span className="px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 tabular-nums shrink-0">
                      {st.sessionsCount} sesiones
                    </span>
                  </div>

                  <div className="p-3 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs">
                    <span className="font-bold text-[#0B1A2D] dark:text-slate-200 block mb-0.5">
                      Diagnóstico del entrenador
                    </span>
                    <p className="text-[#64748B] dark:text-slate-400 leading-relaxed">
                      {st.notes}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs pt-1">
                    <span className="text-[#64748B] dark:text-slate-400 tabular-nums font-medium">{st.phone}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setNewStudent(st.name);
                        setNewPhone(st.phone);
                        setShowNewClassModal(true);
                      }}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold transition cursor-pointer inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Agendar clase</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Disponibilidad Semanal */}
        {activeTab === 'availability' && (
          <div className={`${ADMIN_CARD_CLASS} p-5 sm:p-6 space-y-5`}>
            <div>
              <h3 className="text-lg font-bold text-[#0B1A2D] dark:text-white tracking-tight">
                Horario de disponibilidad para clases
              </h3>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
                Franjas horarias en las que los alumnos pueden reservar clases contigo desde la app del club o tu enlace directo.
              </p>
            </div>

            <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
              {[
                { day: 'Lunes', hours: '09:00 - 13:00 y 16:30 - 21:30', active: true },
                { day: 'Martes', hours: '09:00 - 13:00 y 16:30 - 21:30', active: true },
                { day: 'Miércoles', hours: '09:00 - 13:00 y 16:30 - 21:30', active: true },
                { day: 'Jueves', hours: '09:00 - 13:00 y 16:30 - 21:30', active: true },
                { day: 'Viernes', hours: '09:00 - 14:00 y 16:00 - 20:00', active: true },
                { day: 'Sábados', hours: '09:30 - 14:00 (Clinics intensivos)', active: true },
                { day: 'Domingos', hours: 'Descanso / Competición oficial', active: false },
              ].map((sch) => (
                <div
                  key={sch.day}
                  className="px-4 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${sch.active ? 'bg-[#B7F229]' : 'bg-[#64748B]/40'}`} />
                    <div className="min-w-0">
                      <span className="font-bold text-[#0B1A2D] dark:text-white">{sch.day}</span>
                      <span className="text-[#64748B] dark:text-slate-400 ml-3">{sch.hours}</span>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold shrink-0 ${
                      sch.active
                        ? 'bg-[#B7F229]/25 text-[#0B1A2D] dark:bg-[#B7F229]/20 dark:text-[#B7F229]'
                        : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-400 border border-[#E5E7EB] dark:border-[#1A314D]'
                    }`}
                  >
                    {sch.active ? 'Disponible' : 'Cerrado'}
                  </span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => triggerDemoToast('Disponibilidad Guardada', 'Tus horarios se han actualizado en el motor de reservas.', 'success')}
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-xs shadow-2xs transition cursor-pointer"
            >
              Guardar cambios de horario
            </button>
          </div>
        )}

        {/* Tab 4: Tarifas & Perfil Público */}
        {activeTab === 'rates' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className={`${ADMIN_CARD_CLASS} p-5 sm:p-6 space-y-4 text-xs`}>
              <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                Tarifas de clases del profesor
              </h3>
              <p className="text-[#64748B] dark:text-slate-400">
                Configura los precios por hora para clases individuales, parejas y grupos.
              </p>

              <div>
                <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                  Clase particular individual (1 alumno)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    defaultValue={38}
                    className="w-28 min-h-[44px] px-3 py-2 rounded-[14px] border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-white font-bold tabular-nums text-sm focus:outline-none focus:ring-2 focus:ring-[#B7F229]"
                  />
                  <span className="text-[#64748B] dark:text-slate-400">€ / hora</span>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                  Clase en pareja (2 alumnos)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    defaultValue={48}
                    className="w-28 min-h-[44px] px-3 py-2 rounded-[14px] border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-white font-bold tabular-nums text-sm focus:outline-none focus:ring-2 focus:ring-[#B7F229]"
                  />
                  <span className="text-[#64748B] dark:text-slate-400">€ / hora (24 € / alumno)</span>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                  Bono 5 clases individuales (Descuento 10%)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    defaultValue={170}
                    className="w-28 min-h-[44px] px-3 py-2 rounded-[14px] border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-white font-bold tabular-nums text-sm focus:outline-none focus:ring-2 focus:ring-[#B7F229]"
                  />
                  <span className="text-[#64748B] dark:text-slate-400">€ total</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => triggerDemoToast('Tarifas Actualizadas', 'Los nuevos precios se aplican a próximas reservas.', 'success')}
                className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-xs shadow-2xs transition cursor-pointer"
              >
                Actualizar tarifas
              </button>
            </div>

            {!isClubCoach ? (
              <div className={`${ADMIN_CARD_CLASS} p-5 sm:p-6 space-y-4 text-xs`}>
                <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                  Plan Setmio para profesores independientes
                </h3>
                <p className="text-[#64748B] dark:text-slate-400 leading-relaxed">
                  Gestiona tus propios alumnos, cobros directos con tarjeta y reservas con marca propia.
                </p>

                <div className="p-4 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-sm text-[#0B1A2D] dark:text-white">Setmio Coach Pro</span>
                    <span className="font-extrabold text-base text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">29 € / mes</span>
                  </div>
                  <ul className="space-y-1.5 text-[11.5px] text-[#64748B] dark:text-slate-300 pt-1">
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" /> Alumnos y clases ilimitadas
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" /> Pasarela de cobro directo a tu IBAN
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" /> Enlace web propio para compartir
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" /> Recordatorios automáticos por WhatsApp
                    </li>
                  </ul>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-bold text-[#0B1A2D] dark:text-white">Enlace de reserva directa:</div>
                    <div className="text-[11px] text-[#8B5CF6] font-mono break-all mt-0.5">
                      {(currentTenant.domains?.find((d) => d.isPrimary)?.hostname || `${currentTenant.slug || 'club'}.es`)}/coach/clases
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => triggerDemoToast('Enlace Copiado', 'Copiado al portapapeles para compartir con alumnos.', 'success')}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white shrink-0 cursor-pointer"
                  >
                    Copiar
                  </button>
                </div>
              </div>
            ) : (
              <div className={`${ADMIN_CARD_CLASS} p-5 sm:p-6 space-y-4 text-xs`}>
                <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                  Reserva directa · Escuela de {currentTenant.shortName}
                </h3>
                <p className="text-[#64748B] dark:text-slate-400 leading-relaxed">
                  Comparte el enlace oficial del club para que tus alumnos reserven clases particulares o grupos asignados en las pistas de {currentTenant.name}.
                </p>
                <div className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-bold text-[#0B1A2D] dark:text-white">Enlace del Club:</div>
                    <div className="text-[11px] text-[#0B1A2D] dark:text-[#B7F229] font-mono break-all mt-0.5">
                      {(currentTenant.domains?.find((d) => d.isPrimary)?.hostname || `${currentTenant.slug || 'club'}.es`)}/escuela
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => triggerDemoToast('Enlace Copiado', 'Copiado al portapapeles para compartir con alumnos.', 'success')}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white shrink-0 cursor-pointer"
                  >
                    Copiar
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Sheet desde abajo: Programar Nueva Clase */}
      {showNewClassModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#071220]/70 p-0 sm:p-4 backdrop-blur-xs"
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
                <p className="text-[#64748B] dark:text-slate-400">Añade una sesión a tu calendario.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewClassModal(false)}
                className="w-10 h-10 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 flex items-center justify-center cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateClass} className="overflow-y-auto p-5 space-y-4">
              <div>
                <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Tipo de clase</label>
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
                      className={`min-h-[40px] py-2 px-3 rounded-full font-bold border transition text-center cursor-pointer ${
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
                <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">Nombre del alumno / grupo</label>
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
                  <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">Fecha</label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">Horario</label>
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

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">Pista asignada</label>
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
                  <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">Tarifa (€)</label>
                  <input
                    type="number"
                    value={newPrice}
                    onChange={(e) => setNewPrice(parseFloat(e.target.value))}
                    className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">Objetivo técnico</label>
                <textarea
                  rows={2}
                  placeholder="Ej. Salida de pared, colocación del codo en volea de revés..."
                  value={newTopic}
                  onChange={(e) => setNewTopic(e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 pb-[env(safe-area-inset-bottom)]">
                <button
                  type="button"
                  onClick={() => setShowNewClassModal(false)}
                  className="min-h-[46px] px-4 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="min-h-[46px] px-5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold cursor-pointer"
                >
                  Confirmar clase
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MOBILE BOTTOM NAVIGATION BAR (5 ITEMS) */}
      <nav
        aria-label="Navegación móvil del profesor"
        className="md:hidden fixed bottom-0 inset-x-0 z-[60] bg-white/95 dark:bg-[#0E2239]/95 backdrop-blur-md border-t border-[#E5E7EB] dark:border-[#1A314D] grid grid-cols-5 px-1 pt-1.5 pb-[calc(0.35rem+env(safe-area-inset-bottom))] text-[10px] shadow-lg"
      >
        <button
          type="button"
          onClick={() => navigateCoachTab('agenda')}
          className={`flex flex-col items-center justify-center py-1 rounded-xl transition cursor-pointer ${
            activeTab === 'agenda'
              ? 'text-[#0B1A2D] dark:text-[#B7F229] font-bold'
              : 'text-[#64748B] dark:text-slate-400'
          }`}
        >
          <Calendar className="w-5 h-5 mb-0.5" />
          <span>Agenda</span>
        </button>

        <button
          type="button"
          onClick={() => navigateCoachTab('students')}
          className={`flex flex-col items-center justify-center py-1 rounded-xl transition cursor-pointer ${
            activeTab === 'students'
              ? 'text-[#0B1A2D] dark:text-[#B7F229] font-bold'
              : 'text-[#64748B] dark:text-slate-400'
          }`}
        >
          <Users className="w-5 h-5 mb-0.5" />
          <span>Alumnos</span>
        </button>

        <button
          type="button"
          onClick={() => setShowNewClassModal(true)}
          className="flex flex-col items-center justify-center py-0.5 cursor-pointer"
          aria-label="Programar nueva clase"
        >
          <div className="w-12 h-12 -mt-4 rounded-full bg-[#B7F229] text-[#0B1A2D] flex items-center justify-center shadow-lg border-2 border-white dark:border-[#0B1A2D]">
            <Plus className="w-5 h-5 stroke-2" />
          </div>
          <span className="text-[10px] font-bold text-[#0B1A2D] dark:text-[#B7F229] mt-0.5">Nueva</span>
        </button>

        <button
          type="button"
          onClick={() => navigateCoachTab('availability')}
          className={`flex flex-col items-center justify-center py-1 rounded-xl transition cursor-pointer ${
            activeTab === 'availability'
              ? 'text-[#0B1A2D] dark:text-[#B7F229] font-bold'
              : 'text-[#64748B] dark:text-slate-400'
          }`}
        >
          <Clock className="w-5 h-5 mb-0.5" />
          <span>Horarios</span>
        </button>

        <button
          type="button"
          onClick={() => setShowMoreDrawer(true)}
          className={`flex flex-col items-center justify-center py-1 rounded-xl transition cursor-pointer ${
            showMoreDrawer
              ? 'text-[#0B1A2D] dark:text-[#B7F229] font-bold'
              : 'text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
          }`}
        >
          <Menu className="w-5 h-5 mb-0.5" />
          <span>Más</span>
        </button>
      </nav>

      {/* MOBILE MORE DRAWER */}
      {showMoreDrawer && (
        <div
          className="fixed inset-0 z-[70] flex flex-col justify-end bg-[#071220]/70 backdrop-blur-xs md:hidden animate-in fade-in duration-150"
          onClick={() => setShowMoreDrawer(false)}
        >
          <div
            className="bg-white dark:bg-[#0E2239] rounded-t-[28px] border-t border-[#E5E7EB] dark:border-[#1A314D] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] space-y-4 max-h-[85dvh] overflow-y-auto"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="w-10 h-1.5 rounded-full bg-[#E5E7EB] dark:bg-[#1A314D] mx-auto -mt-1 shrink-0" />
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#8B5CF6]" />
                <span className="font-bold text-sm text-[#0B1A2D] dark:text-white">Opciones del profesor</span>
              </div>
              <button
                type="button"
                onClick={() => setShowMoreDrawer(false)}
                className="w-10 h-10 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white flex items-center justify-center"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  navigateCoachTab('rates');
                  setShowMoreDrawer(false);
                }}
                className="w-full p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-left flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <Award className="w-5 h-5 text-[#8B5CF6]" />
                  <div>
                    <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">Tarifas y perfil público</div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400">Precios por hora y enlace</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B]" />
              </button>

              <button
                type="button"
                onClick={() => {
                  switchUserRole('PLAYER');
                  setCurrentView('player');
                  setShowMoreDrawer(false);
                }}
                className="w-full p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-left flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <User className="w-5 h-5 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <div>
                    <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">Alternar a modo jugador</div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400">Accede a tus reservas personales</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B]" />
              </button>

              <button
                type="button"
                onClick={() => {
                  handleViewCoachWeb();
                  setShowMoreDrawer(false);
                }}
                className="w-full p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-left flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <ExternalLink className="w-5 h-5 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <div>
                    <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">Ver web pública</div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400">Clases, bonos y disponibilidad</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B]" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowMoreDrawer(false);
                  logoutOrExitDemo();
                }}
                className="w-full p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 font-bold text-xs flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <LogOut className="w-4 h-4" />
                  <span>Cerrar sesión</span>
                </div>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
