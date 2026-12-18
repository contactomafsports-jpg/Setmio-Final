import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ArrowLeft,
  GraduationCap,
  Users,
  Clock,
  Plus,
  CheckCircle2,
  Calendar,
  AlertTriangle,
  Bell,
  Trash2,
  Edit2,
  Check,
  Search,
  MapPin,
  MoreHorizontal,
  UserCheck,
  Phone,
  Mail,
  Send,
  MessageCircle,
  Star,
  Award,
  DollarSign,
  ChevronRight,
  UserPlus,
  Megaphone,
  CreditCard,
  RefreshCw,
  UserMinus,
  CalendarDays,
  Eye,
  EyeOff,
  FileText,
  History,
  Building2,
  Euro,
  Wallet,
} from 'lucide-react';
import { cleanVenueShortName } from '../../lib/bookingStatus';
import { getInitials } from './modalShared';
import { AdminSectionHeader } from './AdminSectionHeader';
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_CHIP_ACTIVE,
  ADMIN_CHIP_BASE,
  ADMIN_CHIP_INACTIVE,
  ADMIN_DIVIDER_LIST_CLASS,
  ADMIN_FORM_HELPER_CLASS,
  ADMIN_FORM_LABEL_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_SEARCH_INPUT_CLASS,
  AdminCollapsibleTitle,
  AdminConfirmModal,
  AdminCheckbox,
  AdminFormSheet,
  AdminHorizontalScroll,
  AdminKPIStrip,
  AdminTaskSheet,
  computeIsHeaderTitleCollapsed,
  useAdminShell,
  useHeaderCollapseObserver,
  useScrollResetOnOpen,
} from './AdminUI';
import { formatEuro, formatLevelEs, formatNumberEs, formatTime24h } from '../../lib/format';
import { areAllFemaleNames, getMemberRoleLabel, isFemalePlayerName } from '../../lib/demoMetrics';
import {
  isCoachStaffRole,
  readStoredStaffList,
  STAFF_STORAGE_KEY,
  StaffMember,
} from './AdminStaff';

const SchoolStudentAvatar: React.FC<{
  name: string;
  src?: string;
  className?: string;
}> = ({ name, src, className = 'w-9 h-9' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  const showImg = Boolean(src && !imgFailed);

  return (
    <span
      className={`${className} rounded-full overflow-hidden ring-2 ring-[#E5E7EB] dark:ring-[#1A314D] bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] font-extrabold text-xs flex items-center justify-center shrink-0 select-none aspect-square`}
      aria-hidden="true"
    >
      {showImg ? (
        <img
          src={src}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover block"
        />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </span>
  );
};

export interface SchoolNoteEntry {
  id: string;
  date: string;
  author: string;
  text: string;
  sessionLabel?: string;
}

export interface SchoolStudent {
  id: string;
  venueId?: string;
  name: string;
  phone: string;
  email: string;
  level: string;
  type: 'regular' | 'single';
  groupName: string;
  paymentStatus: 'paid' | 'pending' | 'scholarship';
  attendancesCount: number;
  joinDate: string;
  avatarUrl?: string;
  notes?: string;
  individualNotes?: SchoolNoteEntry[];
}

export interface SchoolAbsenceNotice {
  id: string;
  studentName: string;
  reason: string;
  notifiedAt: string;
  status: 'pending' | 'accepted';
  notifiedBy: 'student' | 'admin';
}

export interface SchoolClubNotice {
  id: string;
  date: string;
  title: string;
  message: string;
  channel: 'push' | 'whatsapp' | 'email';
}

export interface SchoolGroupSession {
  id: string;
  sessionNumber: number;
  date: string;
  dayOfWeek: string;
  time: string;
  courtName: string;
  coachName: string;
  topic: string;
  status: 'scheduled' | 'completed' | 'in_progress' | 'cancelled';
  attendedCount?: number;
  attendanceRecords?: Record<string, 'present' | 'absent' | 'excused'>;
  absences?: SchoolAbsenceNotice[];
  holdClassAnyway?: boolean;
  notes?: string;
}

export interface SchoolGroupItem {
  id: string;
  venueId?: string;
  name: string;
  type: 'group' | 'course_monthly' | 'course_quarterly' | 'single_class';
  durationLabel: string;
  levelCategory: string;
  coachName: string;
  coachId?: string;
  schedule: string;
  days: string[];
  courtName: string;
  courtAvailable: boolean;
  registrationFee?: number;
  memberFee: number;
  nonMemberFee: number;
  currentStudents: number;
  maxStudents: number;
  waitingList: string[];
  students: string[];
  publishedAsOpen?: boolean;
  notes?: string;
  groupNotes?: SchoolNoteEntry[];
  classesPerWeek?: number;
  totalWeeks?: number;
  startDate?: string;
  sessions?: SchoolGroupSession[];
  holdClassAnywayGlobal?: boolean;
  clubNotices?: SchoolClubNotice[];
}

export const getSchoolConceptKind = (
  group: Pick<SchoolGroupItem, 'type'>
): 'group' | 'course' | 'single_class' => {
  if (group.type === 'single_class') return 'single_class';
  if (group.type === 'group') return 'group';
  return 'course';
};

const normalizeSchoolLevelLabel = (raw?: string): string =>
  (raw || '').replace(/\b(Nivel|Nivell)(?=\d)/gi, '$1 ');

const getUpcomingWeekdayIso = (targetDayOfWeek: number): string => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  const current = d.getDay();
  const delta = (targetDayOfWeek - current + 7) % 7 || 7;
  d.setDate(d.getDate() + delta);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const parseFlexibleDate = (raw?: string): Date | null => {
  if (!raw) return null;
  const trimmed = raw.trim();
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    const dt = new Date(Number(y), Number(m) - 1, Number(d), 12, 0, 0);
    return Number.isNaN(dt.getTime()) ? null : dt;
  }
  const dmyMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (dmyMatch) {
    const [, d, m, y] = dmyMatch;
    const dt = new Date(Number(y), Number(m) - 1, Number(d), 12, 0, 0);
    return Number.isNaN(dt.getTime()) ? null : dt;
  }
  return null;
};

const formatSpanishFullDate = (raw?: string): string => {
  const dt = parseFlexibleDate(raw);
  if (!dt) return raw?.trim() || '';
  const formatted = dt.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
};

const extractTimeRange = (raw?: string): string => {
  if (!raw) return '';
  const match = raw.match(/\d{1,2}:\d{2}(?:\s*-\s*\d{1,2}:\d{2})?/);
  return match ? match[0].replace(/\s*-\s*/, ' - ') : raw.trim();
};

const getSingleClassDisplayInfo = (
  group: Pick<SchoolGroupItem, 'startDate' | 'schedule' | 'days' | 'sessions'>
): { fullDate: string; timeRange: string; fullDateTime: string; isoDate: string } => {
  const rawDate = group.startDate || group.sessions?.[0]?.date || '';
  const parsed = parseFlexibleDate(rawDate);
  const isoDate = parsed
    ? `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`
    : '';
  const fullDate = parsed ? formatSpanishFullDate(isoDate) : (group.days?.[0] || '').trim();
  const timeRange = extractTimeRange(group.schedule);
  const fullDateTime = [fullDate, timeRange].filter(Boolean).join(' · ');
  return { fullDate, timeRange, fullDateTime, isoDate };
};

export interface CoachPaymentRecord {
  id: string;
  date: string;
  amount: number;
  concept: string;
  method: string;
  reference: string;
}

export interface SchoolCoachItem {
  id: string;
  venueId?: string;
  venueIds?: string[];
  name: string;
  roleTitle: string;
  certification: string;
  phone: string;
  email: string;
  photoUrl: string;
  hourlyRate: number;
  rating: number;
  reviewsCount: number;
  bio: string;
  weeklyHours: number;
  assignedGroupIds: string[];
  paymentStatus?: 'paid' | 'pending';
  accumulatedFees?: number;
  totalHoursTaught?: number;
  paymentHistory?: CoachPaymentRecord[];
}

const SPANISH_WEEKDAY_TO_JS_DAY: Record<string, number> = {
  domingo: 0,
  lunes: 1,
  martes: 2,
  miércoles: 3,
  miercoles: 3,
  jueves: 4,
  viernes: 5,
  sábado: 6,
  sabado: 6,
};

const getLocalTodayNoon = (): Date => {
  const now = new Date();
  now.setHours(12, 0, 0, 0);
  return now;
};

const getEffectiveSessionStatus = (
  session: Pick<SchoolGroupSession, 'date' | 'status'>
): SchoolGroupSession['status'] => {
  if (session.status === 'cancelled') return 'cancelled';
  const sessionDate = parseFlexibleDate(session.date);
  if (!sessionDate) return session.status;
  const today = getLocalTodayNoon();
  const sTime = sessionDate.getTime();
  const tTime = today.getTime();
  if (sTime < tTime) return 'completed';
  if (sTime === tTime) return 'in_progress';
  return 'scheduled';
};

const getSessionAttendanceSummary = (
  session: SchoolGroupSession,
  enrolledStudents: string[]
) => {
  const total = enrolledStudents.length;
  const enrolledLowerSet = new Set(enrolledStudents.map((s) => s.toLowerCase()));
  const rawAbsences = session.absences || [];
  const enrolledAbsences = rawAbsences.filter((ab) =>
    enrolledLowerSet.has(ab.studentName.toLowerCase())
  );

  const absentStudentKeys = new Set<string>();
  enrolledAbsences.forEach((ab) => {
    absentStudentKeys.add(ab.studentName.toLowerCase());
  });

  const records = session.attendanceRecords;
  if (records) {
    enrolledStudents.forEach((name) => {
      const st = records[name];
      if (st === 'absent' || st === 'excused') {
        absentStudentKeys.add(name.toLowerCase());
      }
    });
  }

  const notifiedAbsencesCount = absentStudentKeys.size;
  let attendingCount = Math.max(0, total - notifiedAbsencesCount);

  if (records) {
    attendingCount = enrolledStudents.filter((name) => {
      const st = records[name];
      if (st) return st === 'present';
      return !absentStudentKeys.has(name.toLowerCase());
    }).length;
  } else if (session.attendedCount !== undefined) {
    attendingCount = Math.min(
      Math.max(0, session.attendedCount),
      Math.max(0, total - notifiedAbsencesCount)
    );
  }

  return {
    total,
    attendingCount,
    notifiedAbsencesCount,
    enrolledAbsences,
    absentStudentKeys,
    hasRecordedAttendance: Boolean(records || session.attendedCount !== undefined),
  };
};

export const generateSessionsForGroup = (
  groupName: string,
  type: 'group' | 'course_monthly' | 'course_quarterly' | 'single_class',
  days: string[],
  schedule: string,
  courtName: string,
  coachName: string,
  classesPerWeek = days.length || 2,
  totalWeeks = type === 'course_quarterly' ? 12 : type === 'single_class' ? 1 : 4,
  enrolledCount = 4,
  startDateStr?: string,
  studentNames: string[] = []
): SchoolGroupSession[] => {
  const pedagogicalTopics = [
    'Control de empuñadura, derecha plana y armado corto',
    'Revés a dos manos, apoyo de piernas y punto dulce',
    'Lectura y salida de pared de fondo (pared frontal)',
    'Salida de pared lateral y giro de cadera',
    'Voleas de aproximación y bloqueo firme en la red',
    'Bandeja táctica de contención y dirección cruzada',
    'Bajada de pared agresiva y transición a la cinta',
    'El globo defensivo milimétrico y recuperación posicional',
    'Remate por 3: punto de impacto, arqueo y pronación',
    'Chiquita a los pies del rival y definición rápida',
    'Táctica de juego en cruzado y comunicación de pareja',
    'Partido guiado con corrección técnica en tiempo real',
  ];

  const sessions: SchoolGroupSession[] = [];
  const totalSessions = type === 'single_class' ? 1 : totalWeeks * classesPerWeek;
  const today = getLocalTodayNoon();
  const parsedStart = parseFlexibleDate(startDateStr);
  const startDate = parsedStart
    ? new Date(parsedStart.getFullYear(), parsedStart.getMonth(), parsedStart.getDate(), 12, 0, 0)
    : (() => {
        const d = new Date(today.getTime());
        if (type !== 'single_class') {
          d.setDate(d.getDate() - 8);
        }
        return d;
      })();

  const targetDays = (days && days.length > 0 ? days : ['Martes'])
    .map((d) => ({
      name: d,
      jsDay: SPANISH_WEEKDAY_TO_JS_DAY[d.trim().toLowerCase()],
    }))
    .filter((entry) => typeof entry.jsDay === 'number');

  const sessionDates: Array<{ date: Date; dayName: string }> = [];
  if (type === 'single_class' || targetDays.length === 0) {
    for (let i = 0; i < totalSessions; i++) {
      const dt = new Date(startDate.getTime());
      dt.setDate(dt.getDate() + i * 3);
      sessionDates.push({
        date: dt,
        dayName:
          days[i % days.length] ||
          dt
            .toLocaleDateString('es-ES', { weekday: 'long' })
            .replace(/^./, (ch) => ch.toUpperCase()),
      });
    }
  } else {
    const cursor = new Date(startDate.getTime());
    let safety = 0;
    while (sessionDates.length < totalSessions && safety < 400) {
      safety += 1;
      const matched = targetDays.find((td) => td.jsDay === cursor.getDay());
      if (matched) {
        sessionDates.push({
          date: new Date(cursor.getTime()),
          dayName: matched.name,
        });
      }
      cursor.setDate(cursor.getDate() + 1);
    }
  }

  const sampleAbsentStudent = studentNames[0] || '';
  let absenceAssigned = false;
  for (let i = 1; i <= sessionDates.length; i++) {
    const { date: sessionDate, dayName: currentDayName } = sessionDates[i - 1];
    const dateFormatted = sessionDate.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });

    const isPast = sessionDate.getTime() < today.getTime();
    const isToday = sessionDate.getTime() === today.getTime();
    const sessionStatus: SchoolGroupSession['status'] = isPast
      ? 'completed'
      : isToday
      ? 'in_progress'
      : 'scheduled';

    const shouldAttachSampleAbsence =
      type !== 'single_class' && !absenceAssigned && !isPast && Boolean(sampleAbsentStudent);
    if (shouldAttachSampleAbsence) {
      absenceAssigned = true;
    }

    sessions.push({
      id: `sess-${groupName.slice(0, 4).toLowerCase().replace(/\s+/g, '')}-${i}`,
      sessionNumber: i,
      date: dateFormatted,
      dayOfWeek: currentDayName,
      time: schedule,
      courtName: courtName,
      coachName: coachName,
      topic: pedagogicalTopics[(i - 1) % pedagogicalTopics.length],
      status: sessionStatus,
      attendedCount: sessionStatus === 'completed' ? Math.max(0, enrolledCount) : undefined,
      absences: shouldAttachSampleAbsence
        ? [
            {
              id: `abs-init-${i}`,
              studentName: sampleAbsentStudent,
              reason: 'Viaje de trabajo fuera de la ciudad',
              notifiedAt: 'Hoy, 09:15',
              status: 'accepted',
              notifiedBy: 'student',
            },
          ]
        : [],
      holdClassAnyway: true,
    });
  }

  return sessions;
};

const INITIAL_GROUPS: SchoolGroupItem[] = [
  {
    id: 'grp-1',
    venueId: 'venue-san-mateo',
    name: 'Iniciación Técnica Adultos — Grupo Martes/Jueves',
    type: 'group',
    durationLabel: 'Grupo continuo · Martes y Jueves',
    levelCategory: 'Nivel 1,50 - 2,50',
    coachName: 'Mateo Varela',
    coachId: 'coach-1',
    schedule: '19:00 - 20:00',
    days: ['Martes', 'Jueves'],
    courtName: 'Pista 2 — Panorámica Pro',
    courtAvailable: true,
    registrationFee: 25.0,
    memberFee: 65.0,
    nonMemberFee: 85.0,
    currentStudents: 4,
    maxStudents: 4,
    waitingList: ['Rodrigo Suárez', 'Marta Carballo'],
    students: ['Lucas Ramos', 'Sonia Gómez', 'Pedro Míguez', 'Beatriz Castro'],
    classesPerWeek: 2,
    totalWeeks: 4,
    holdClassAnywayGlobal: true,
    sessions: generateSessionsForGroup('Iniciación Técnica Adultos', 'group', ['Martes', 'Jueves'], '19:00 - 20:00', 'Pista 2 — Panorámica Pro', 'Mateo Varela', 2, 4, 4, undefined, ['Lucas Ramos', 'Sonia Gómez', 'Pedro Míguez', 'Beatriz Castro']),
    groupNotes: [
      {
        id: 'gn-1',
        date: '09/10/2026',
        author: 'Mateo Varela',
        text: 'El grupo consolida la posición de espera en la red. Próxima semana pasamos a bandeja de control y lectura de globo.',
        sessionLabel: 'Sesión #2',
      },
    ],
    clubNotices: [
      {
        id: 'not-1',
        date: '10/10/2026',
        title: 'Sesión grabada con vídeo-análisis',
        message: 'Este jueves contaremos con cámara HD en pista para analizar la salida de pared de cada alumno.',
        channel: 'whatsapp'
      }
    ]
  },
  {
    id: 'grp-2',
    venueId: 'venue-coruna',
    name: 'Perfeccionamiento y Táctica de Paredes',
    type: 'course_monthly',
    durationLabel: 'Mensual (1 mes · 8 clases)',
    levelCategory: 'Nivel 3,00 - 4,00',
    coachName: 'Laura Senra',
    coachId: 'coach-2',
    schedule: '18:30 - 19:30',
    days: ['Lunes', 'Miércoles'],
    courtName: 'Pista 1 — A Grela WPT',
    courtAvailable: true,
    registrationFee: 20.0,
    memberFee: 55.0,
    nonMemberFee: 75.0,
    currentStudents: 3,
    maxStudents: 4,
    waitingList: [],
    students: ['Carlos Méndez', 'Diego Soto', 'Elena Permuy'],
    publishedAsOpen: true,
    classesPerWeek: 2,
    totalWeeks: 4,
    holdClassAnywayGlobal: true,
    sessions: generateSessionsForGroup('Perfeccionamiento y Táctica de Paredes', 'course_monthly', ['Lunes', 'Miércoles'], '18:30 - 19:30', 'Pista 1 — A Grela WPT', 'Laura Senra', 2, 4, 3, undefined, ['Carlos Méndez', 'Diego Soto', 'Elena Permuy']),
    groupNotes: [
      {
        id: 'gn-2',
        date: '08/10/2026',
        author: 'Laura Senra',
        text: 'Buena coordinación en salida de doble pared. Reforzar chiquita en parejas cruzadas.',
        sessionLabel: 'Sesión #1',
      },
    ],
    clubNotices: []
  },
  {
    id: 'grp-3',
    venueId: 'venue-santiago',
    name: 'Clase Suelta: Clínica de Salida de Pared & Bajada',
    type: 'single_class',
    durationLabel: 'Clase Suelta (90 min)',
    levelCategory: 'Nivel Abierto (3,50+)',
    coachName: 'Mateo Varela',
    coachId: 'coach-1',
    startDate: getUpcomingWeekdayIso(6),
    schedule: '11:00 - 12:30',
    days: ['Sábado'],
    courtName: 'Pista 1 — Compostela Pro',
    courtAvailable: true,
    memberFee: 18.0,
    nonMemberFee: 24.0,
    currentStudents: 2,
    maxStudents: 4,
    waitingList: [],
    students: ['Javier Fraga', 'Ana Belén Vázquez'],
    publishedAsOpen: true,
    classesPerWeek: 1,
    totalWeeks: 1,
    holdClassAnywayGlobal: true,
    sessions: generateSessionsForGroup('Clínica de Salida de Pared & Bajada', 'single_class', ['Sábado'], '11:00 - 12:30', 'Pista 1 — Compostela Pro', 'Mateo Varela', 1, 1, 2, getUpcomingWeekdayIso(6)),
    groupNotes: [
      {
        id: 'gn-3',
        date: '11/10/2026',
        author: 'Mateo Varela',
        text: 'Clínica práctica enfocada en lectura de rebote alto y transición rápida a la red.',
        sessionLabel: 'Clase única',
      },
    ],
  },
  {
    id: 'grp-4',
    venueId: 'venue-vigo',
    name: 'Escuela de Competición Juvenil Sub-16',
    type: 'course_quarterly',
    durationLabel: 'Trimestral (3 meses · 36 clases)',
    levelCategory: 'Competición FEP',
    coachName: 'Gonzalo Barreiro',
    coachId: 'staff-6',
    schedule: '17:00 - 18:30',
    days: ['Lunes', 'Miércoles', 'Viernes'],
    courtName: 'Pista 1 — Rías Baixas Pro',
    courtAvailable: true,
    registrationFee: 35.0,
    memberFee: 95.0,
    nonMemberFee: 120.0,
    currentStudents: 4,
    maxStudents: 4,
    waitingList: ['Pablo Rey Jr.'],
    students: ['Manuel Permuy Jr.', 'Lucas Dopico', 'Sara Fandiño', 'Alejandro Ramos'],
    classesPerWeek: 3,
    totalWeeks: 12,
    holdClassAnywayGlobal: true,
    sessions: generateSessionsForGroup('Escuela de Competición Juvenil Sub-16', 'course_quarterly', ['Lunes', 'Miércoles', 'Viernes'], '17:00 - 18:30', 'Pista 1 — Rías Baixas Pro', 'Gonzalo Barreiro', 3, 12, 4, undefined, ['Manuel Permuy Jr.', 'Lucas Dopico', 'Sara Fandiño', 'Alejandro Ramos']),
  },
  {
    id: 'grp-5',
    venueId: 'venue-san-mateo',
    name: 'Clase Suelta: Masterclass de Víbora y Remate por 3',
    type: 'single_class',
    durationLabel: 'Clase Suelta (90 min)',
    levelCategory: 'Nivel Medio-Alto (4,00+)',
    coachName: 'Laura Senra',
    coachId: 'staff-2',
    startDate: getUpcomingWeekdayIso(0),
    schedule: '10:30 - 12:00',
    days: ['Domingo'],
    courtName: 'Pista 1 — Panorámica WPT',
    courtAvailable: true,
    memberFee: 22.0,
    nonMemberFee: 28.0,
    currentStudents: 3,
    maxStudents: 4,
    waitingList: [],
    students: ['Roberto Loureiro', 'Antón Ferreiro', 'Patricia Seoane'],
    publishedAsOpen: true,
    classesPerWeek: 1,
    totalWeeks: 1,
    holdClassAnywayGlobal: true,
    sessions: generateSessionsForGroup('Masterclass de Víbora y Remate por 3', 'single_class', ['Domingo'], '10:30 - 12:00', 'Pista 1 — Panorámica WPT', 'Laura Senra', 1, 1, 3, getUpcomingWeekdayIso(0)),
  },
  {
    id: 'grp-6',
    venueId: 'venue-santiago',
    name: 'Tecnificación Adultos — Sede Santiago',
    type: 'course_monthly',
    durationLabel: 'Mensual (1 mes · 8 clases)',
    levelCategory: 'Nivel 2,50 - 3,50',
    coachName: 'Mateo Varela',
    coachId: 'staff-1',
    schedule: '19:30 - 20:30',
    days: ['Martes', 'Jueves'],
    courtName: 'Pista 2 — Tambre Pro',
    courtAvailable: true,
    registrationFee: 20.0,
    memberFee: 60.0,
    nonMemberFee: 80.0,
    currentStudents: 4,
    maxStudents: 4,
    waitingList: [],
    students: ['Javier Fraga', 'Carla Noche', 'Brais Quintana', 'Nuria Blanco'],
    publishedAsOpen: true,
    classesPerWeek: 2,
    totalWeeks: 4,
    holdClassAnywayGlobal: true,
    sessions: generateSessionsForGroup('Tecnificación Adultos — Sede Santiago', 'course_monthly', ['Martes', 'Jueves'], '19:30 - 20:30', 'Pista 2 — Tambre Pro', 'Mateo Varela', 2, 4, 4, undefined, ['Javier Fraga', 'Carla Noche', 'Brais Quintana', 'Nuria Blanco']),
  },
  {
    id: 'grp-7',
    venueId: 'venue-coruna',
    name: 'Clase Suelta: Táctica de Red y Volea en A Coruña',
    type: 'single_class',
    durationLabel: 'Clase Suelta (90 min)',
    levelCategory: 'Nivel 3,00+',
    coachName: 'David Freire',
    coachId: 'staff-3',
    startDate: getUpcomingWeekdayIso(5),
    schedule: '18:00 - 19:30',
    days: ['Viernes'],
    courtName: 'Pista 2 — Cristal Matogrande',
    courtAvailable: true,
    memberFee: 19.0,
    nonMemberFee: 25.0,
    currentStudents: 2,
    maxStudents: 4,
    waitingList: [],
    students: ['Carlos Méndez', 'Diego Soto'],
    publishedAsOpen: true,
    classesPerWeek: 1,
    totalWeeks: 1,
    holdClassAnywayGlobal: true,
    sessions: generateSessionsForGroup('Táctica de Red y Volea en A Coruña', 'single_class', ['Viernes'], '18:00 - 19:30', 'Pista 2 — Cristal Matogrande', 'David Freire', 1, 1, 2, getUpcomingWeekdayIso(5)),
  },
  {
    id: 'grp-8',
    venueId: 'venue-vigo',
    name: 'Clase Suelta: Defensa & Globo en Vigo',
    type: 'single_class',
    durationLabel: 'Clase Suelta (90 min)',
    levelCategory: 'Nivel 2,75 - 4,00',
    coachName: 'Gonzalo Barreiro',
    coachId: 'staff-6',
    startDate: getUpcomingWeekdayIso(6),
    schedule: '12:00 - 13:30',
    days: ['Sábado'],
    courtName: 'Pista 2 — Indoor Samil',
    courtAvailable: true,
    memberFee: 18.0,
    nonMemberFee: 24.0,
    currentStudents: 3,
    maxStudents: 4,
    waitingList: [],
    students: ['Lucas Piñeiro', 'Noelia Prado', 'Sara Fandiño'],
    publishedAsOpen: true,
    classesPerWeek: 1,
    totalWeeks: 1,
    holdClassAnywayGlobal: true,
    sessions: generateSessionsForGroup('Defensa & Globo en Vigo', 'single_class', ['Sábado'], '12:00 - 13:30', 'Pista 2 — Indoor Samil', 'Gonzalo Barreiro', 1, 1, 3, getUpcomingWeekdayIso(6)),
  },
];

const SCHOOL_COACH_META_BY_STAFF_ID: Record<
  string,
  Partial<Pick<SchoolCoachItem, 'rating' | 'reviewsCount' | 'bio' | 'assignedGroupIds' | 'paymentStatus' | 'accumulatedFees' | 'totalHoursTaught' | 'paymentHistory'>>
> = {
  'staff-1': {
    rating: 4.9,
    reviewsCount: 38,
    bio: 'Más de 12 años dedicados a la tecnificación de jugadores federados y dirección de escuelas base en Galicia. Especialista en biomecánica de remate y juego aéreo.',
    assignedGroupIds: ['grp-1', 'grp-3', 'grp-6'],
    paymentStatus: 'pending',
    accumulatedFees: 1008.0,
    totalHoursTaught: 24,
    paymentHistory: [
      {
        id: 'pay-c1-1',
        date: '30/11/2026',
        amount: 1008.0,
        concept: 'Honorarios Escuela noviembre 2026 (24h)',
        method: 'Transferencia bancaria SEPA',
        reference: 'TR-NOV-2026-04',
      },
      {
        id: 'pay-c1-2',
        date: '31/10/2026',
        amount: 924.0,
        concept: 'Honorarios Escuela octubre 2026 (22h)',
        method: 'Transferencia bancaria SEPA',
        reference: 'TR-OCT-2026-11',
      },
    ],
  },
  'staff-2': {
    rating: 4.8,
    reviewsCount: 29,
    bio: 'Enfoque centrado en la lectura táctica del juego de paredes y control defensivo. Gran dinamismo metodológico para grupos de adultos.',
    assignedGroupIds: ['grp-2', 'grp-5'],
    paymentStatus: 'paid',
    accumulatedFees: 684.0,
    totalHoursTaught: 18,
    paymentHistory: [
      {
        id: 'pay-c2-1',
        date: '04/12/2026',
        amount: 684.0,
        concept: 'Liquidación Quincenal Docencia',
        method: 'Transferencia bancaria SEPA',
        reference: 'TR-DIC-2026-01',
      },
    ],
  },
  'staff-3': {
    rating: 4.85,
    reviewsCount: 19,
    bio: 'Dinamizador de clases grupales, clínicas de volea y grupos de iniciación y perfeccionamiento en A Coruña.',
    assignedGroupIds: ['grp-7'],
    paymentStatus: 'paid',
    accumulatedFees: 512.0,
    totalHoursTaught: 16,
    paymentHistory: [
      {
        id: 'pay-c3-1',
        date: '02/12/2026',
        amount: 512.0,
        concept: 'Honorarios Docencia noviembre 2026 (16h)',
        method: 'Transferencia bancaria SEPA',
        reference: 'TR-NOV-2026-06',
      },
    ],
  },
  'staff-6': {
    rating: 4.9,
    reviewsCount: 24,
    bio: 'Especializado en preparación técnica de menores, defensa de pared y táctica por parejas en Arena Rías Baixas (Vigo).',
    assignedGroupIds: ['grp-4', 'grp-8'],
    paymentStatus: 'pending',
    accumulatedFees: 560.0,
    totalHoursTaught: 16,
    paymentHistory: [
      {
        id: 'pay-c6-1',
        date: '30/11/2026',
        amount: 560.0,
        concept: 'Honorarios Competición noviembre 2026',
        method: 'Transferencia bancaria SEPA',
        reference: 'TR-NOV-2026-08',
      },
    ],
  },
};

function buildCoachesListFromStaff(
  staffMembers: StaffMember[],
  existingCoaches?: SchoolCoachItem[]
): SchoolCoachItem[] {
  return staffMembers
    .filter((s) => isCoachStaffRole(s.role as string))
    .map((s) => {
      const existing = existingCoaches?.find((c) => c.id === s.id || c.name === s.name);
      const meta = SCHOOL_COACH_META_BY_STAFF_ID[s.id];
      return {
        id: s.id,
        venueId: s.venueId,
        venueIds: s.venueIds,
        name: s.name,
        roleTitle: s.roleTitle,
        certification: s.certifications || existing?.certification || 'Monitor Titulado FEP / FGP',
        phone: s.phone,
        email: s.email,
        photoUrl: s.avatarUrl,
        hourlyRate: s.hourlyRate ?? existing?.hourlyRate ?? 32.0,
        rating: existing?.rating ?? meta?.rating ?? 4.9,
        reviewsCount: existing?.reviewsCount ?? meta?.reviewsCount ?? 12,
        bio: existing?.bio ?? meta?.bio ?? 'Entrenador oficial de la escuela del club.',
        weeklyHours: s.weeklyHours,
        assignedGroupIds: existing?.assignedGroupIds ?? meta?.assignedGroupIds ?? s.assignedGroupIds ?? [],
        paymentStatus: existing?.paymentStatus ?? meta?.paymentStatus ?? 'pending',
        accumulatedFees: existing?.accumulatedFees ?? meta?.accumulatedFees ?? 0,
        totalHoursTaught: existing?.totalHoursTaught ?? meta?.totalHoursTaught ?? s.weeklyHours,
        paymentHistory: existing?.paymentHistory ?? meta?.paymentHistory ?? [],
      };
    });
}

const INITIAL_STUDENTS_DATA: SchoolStudent[] = [
  {
    id: 'st-1',
    venueId: 'venue-san-mateo',
    name: 'Lucas Ramos',
    phone: '+34 611 11 22 33',
    email: 'lucas.ramos@email.es',
    level: '2.2',
    type: 'regular',
    groupName: 'Iniciación Técnica Adultos — Grupo Martes/Jueves',
    paymentStatus: 'paid',
    attendancesCount: 12,
    joinDate: '15/11/2026',
    individualNotes: [
      {
        id: 'sn-1',
        date: '09/10/2026',
        author: 'Mateo Varela',
        text: 'Mejorando armado corto de derecha; trabajar split-step al subir a la red.',
      },
    ],
  },
  { id: 'st-2', venueId: 'venue-san-mateo', name: 'Sonia Gómez', phone: '+34 622 22 33 44', email: 'sonia.g@email.es', level: '2.4', type: 'regular', groupName: 'Iniciación Técnica Adultos — Grupo Martes/Jueves', paymentStatus: 'paid', attendancesCount: 11, joinDate: '15/11/2026' },
  { id: 'st-3', venueId: 'venue-san-mateo', name: 'Pedro Míguez', phone: '+34 633 33 44 55', email: 'pedro.miguez@email.es', level: '2.0', type: 'regular', groupName: 'Iniciación Técnica Adultos — Grupo Martes/Jueves', paymentStatus: 'pending', attendancesCount: 9, joinDate: '20/11/2026' },
  { id: 'st-4', venueId: 'venue-san-mateo', name: 'Beatriz Castro', phone: '+34 644 44 55 66', email: 'b.castro@email.es', level: '2.5', type: 'regular', groupName: 'Iniciación Técnica Adultos — Grupo Martes/Jueves', paymentStatus: 'paid', attendancesCount: 12, joinDate: '15/11/2026' },
  {
    id: 'st-5',
    venueId: 'venue-coruna',
    name: 'Carlos Méndez',
    phone: '+34 611 22 33 44',
    email: 'carlos.mendez@galiciapadel.com',
    level: '3.85',
    type: 'regular',
    groupName: 'Perfeccionamiento y Táctica de Paredes',
    paymentStatus: 'paid',
    attendancesCount: 14,
    joinDate: '01/11/2026',
    individualNotes: [
      {
        id: 'sn-2',
        date: '08/10/2026',
        author: 'Laura Senra',
        text: 'Excelente bajada de pared. Lista para probar juego paralelo con cambio de ritmo.',
      },
    ],
  },
  { id: 'st-6', venueId: 'venue-coruna', name: 'Diego Soto', phone: '+34 622 33 44 55', email: 'diego.soto@email.es', level: '3.90', type: 'regular', groupName: 'Perfeccionamiento y Táctica de Paredes', paymentStatus: 'paid', attendancesCount: 13, joinDate: '01/11/2026' },
  { id: 'st-7', venueId: 'venue-coruna', name: 'Elena Permuy', phone: '+34 655 55 66 77', email: 'elena.permuy@email.es', level: '3.50', type: 'regular', groupName: 'Perfeccionamiento y Táctica de Paredes', paymentStatus: 'pending', attendancesCount: 10, joinDate: '05/11/2026' },
  { id: 'st-8', venueId: 'venue-santiago', name: 'Javier Fraga', phone: '+34 644 55 66 77', email: 'javi.fraga@email.es', level: '4.10', type: 'regular', groupName: 'Tecnificación Adultos — Sede Santiago', paymentStatus: 'paid', attendancesCount: 10, joinDate: '03/11/2026' },
  { id: 'st-9', venueId: 'venue-santiago', name: 'Ana Belén Vázquez', phone: '+34 677 77 88 99', email: 'anabelen.v@email.es', level: '3.60', type: 'single', groupName: 'Clase Suelta: Clínica de Salida de Pared & Bajada', paymentStatus: 'paid', attendancesCount: 2, joinDate: '04/12/2026' },
  { id: 'st-10', venueId: 'venue-vigo', name: 'Manuel Permuy Jr.', phone: '+34 688 88 99 00', email: 'm.permuy.jr@email.es', level: '4.80', type: 'regular', groupName: 'Escuela de Competición Juvenil Sub-16', paymentStatus: 'scholarship', attendancesCount: 16, joinDate: '10/11/2026' },
  { id: 'st-11', venueId: 'venue-vigo', name: 'Sara Fandiño', phone: '+34 699 99 00 11', email: 'sara.fandino@email.es', level: '4.50', type: 'regular', groupName: 'Escuela de Competición Juvenil Sub-16', paymentStatus: 'paid', attendancesCount: 15, joinDate: '12/11/2026' },
  { id: 'st-12', venueId: 'venue-vigo', name: 'Lucas Dopico', phone: '+34 640 12 34 56', email: 'lucas.dopico@email.es', level: '4.40', type: 'regular', groupName: 'Escuela de Competición Juvenil Sub-16', paymentStatus: 'paid', attendancesCount: 14, joinDate: '12/11/2026' },
  { id: 'st-13', venueId: 'venue-vigo', name: 'Alejandro Ramos', phone: '+34 641 23 45 67', email: 'alejandro.ramos@email.es', level: '4.25', type: 'regular', groupName: 'Escuela de Competición Juvenil Sub-16', paymentStatus: 'paid', attendancesCount: 13, joinDate: '14/11/2026' },
  { id: 'st-14', venueId: 'venue-vigo', name: 'Lucas Piñeiro', phone: '+34 642 34 56 78', email: 'lucas.pineiro@email.es', level: '3.40', type: 'single', groupName: 'Clase Suelta: Defensa & Globo en Vigo', paymentStatus: 'paid', attendancesCount: 3, joinDate: '06/12/2026' },
  { id: 'st-15', venueId: 'venue-vigo', name: 'Noelia Prado', phone: '+34 643 45 67 89', email: 'noelia.prado@email.es', level: '3.20', type: 'single', groupName: 'Clase Suelta: Defensa & Globo en Vigo', paymentStatus: 'pending', attendancesCount: 1, joinDate: '10/12/2026' },
  { id: 'st-16', venueId: 'venue-san-mateo', name: 'Roberto Loureiro', phone: '+34 645 56 78 90', email: 'roberto.loureiro@email.es', level: '4.20', type: 'single', groupName: 'Clase Suelta: Masterclass de Víbora y Remate por 3', paymentStatus: 'paid', attendancesCount: 2, joinDate: '08/12/2026' },
  { id: 'st-17', venueId: 'venue-san-mateo', name: 'Antón Ferreiro', phone: '+34 646 67 89 01', email: 'anton.ferreiro@email.es', level: '4.10', type: 'single', groupName: 'Clase Suelta: Masterclass de Víbora y Remate por 3', paymentStatus: 'paid', attendancesCount: 1, joinDate: '09/12/2026' },
  { id: 'st-18', venueId: 'venue-san-mateo', name: 'Patricia Seoane', phone: '+34 647 78 90 12', email: 'patricia.seoane@email.es', level: '4.05', type: 'single', groupName: 'Clase Suelta: Masterclass de Víbora y Remate por 3', paymentStatus: 'paid', attendancesCount: 2, joinDate: '10/12/2026' },
  { id: 'st-19', venueId: 'venue-santiago', name: 'Carla Noche', phone: '+34 648 89 01 23', email: 'carla.noche@email.es', level: '3.10', type: 'regular', groupName: 'Tecnificación Adultos — Sede Santiago', paymentStatus: 'paid', attendancesCount: 8, joinDate: '05/11/2026' },
  { id: 'st-20', venueId: 'venue-santiago', name: 'Brais Quintana', phone: '+34 649 90 12 34', email: 'brais.quintana@email.es', level: '2.95', type: 'regular', groupName: 'Tecnificación Adultos — Sede Santiago', paymentStatus: 'paid', attendancesCount: 7, joinDate: '06/11/2026' },
  { id: 'st-21', venueId: 'venue-santiago', name: 'Nuria Blanco', phone: '+34 650 01 23 45', email: 'nuria.blanco@email.es', level: '3.25', type: 'regular', groupName: 'Tecnificación Adultos — Sede Santiago', paymentStatus: 'pending', attendancesCount: 6, joinDate: '08/11/2026' },
];

export const AdminSchool: React.FC = () => {
  const {
    coaches,
    courts,
    customers,
    navigateToPlayerProfile,
    triggerDemoToast,
    currentTenant,
    playerGroups,
    sendGroupConvocatoria,
    venues,
    isMultiVenue,
    selectedVenueId,
    isConsolidatedView,
    saveScrollSnapshot,
    consumeScrollSnapshot,
    t,
  } = useApp();

  const realVenues = (venues || []).filter((v) => v.id !== 'all');
  const isMultiVenueActive = Boolean(isMultiVenue) && realVenues.length > 1;
  const isAllVenues =
    !isMultiVenueActive || isConsolidatedView || !selectedVenueId || selectedVenueId === 'all';
  const effectiveVenueId = isAllVenues ? 'all' : selectedVenueId;

  const getVenueLabelByCourtName = (courtName?: string, explicitVenueId?: string) => {
    if (explicitVenueId) {
      const matchedExplicit = realVenues.find((v) => v.id === explicitVenueId);
      if (matchedExplicit) {
        return cleanVenueShortName(matchedExplicit.shortName || matchedExplicit.name, explicitVenueId);
      }
    }
    if (!courtName && realVenues[0]) {
      return cleanVenueShortName(realVenues[0].shortName || realVenues[0].name, realVenues[0].id);
    }
    const matchedCourt = courts.find((c) => c.name === courtName);
    const vId = matchedCourt?.venueId || realVenues[0]?.id;
    const matchedVenue = realVenues.find((v) => v.id === vId);
    return cleanVenueShortName(matchedVenue?.shortName || matchedVenue?.name || matchedCourt?.venueName, vId);
  };

  const venueCourts = React.useMemo(() => {
    if (isAllVenues) return courts;
    const defaultVenueId = realVenues[0]?.id || 'venue-san-mateo';
    const scoped = courts.filter((c) => (c.venueId || defaultVenueId) === effectiveVenueId);
    return scoped.length > 0 ? scoped : courts;
  }, [courts, effectiveVenueId, isAllVenues, realVenues]);

  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);
  const actionMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isActionMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(e.target as Node)) {
        setIsActionMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isActionMenuOpen]);

  const [groups, setGroups] = useState<SchoolGroupItem[]>(INITIAL_GROUPS);
  const [coachesList, setCoachesList] = useState<SchoolCoachItem[]>(() =>
    buildCoachesListFromStaff(readStoredStaffList())
  );
  const [studentsList, setStudentsList] = useState<SchoolStudent[]>(INITIAL_STUDENTS_DATA);

  useEffect(() => {
    const syncCoachesFromStaff = () => {
      const storedStaff = readStoredStaffList();
      setCoachesList((prev) => buildCoachesListFromStaff(storedStaff, prev));
    };
    window.addEventListener('setmio:staff-updated', syncCoachesFromStaff);
    window.addEventListener('storage', syncCoachesFromStaff);
    return () => {
      window.removeEventListener('setmio:staff-updated', syncCoachesFromStaff);
      window.removeEventListener('storage', syncCoachesFromStaff);
    };
  }, []);

  // Main Tabs: Cursos | Clases | Alumnos | Profesores
  const [activeMainTab, setActiveMainTab] = useState<'courses' | 'classes' | 'students' | 'coaches'>('courses');
  const [studentFilter, setStudentFilter] = useState<'all' | 'regular' | 'single'>('all');
  const [search, setSearch] = useState('');

  // Selected Detail Views
  const [selectedGroupDetail, setSelectedGroupDetail] = useState<SchoolGroupItem | null>(null);
  const [selectedCoachDetail, setSelectedCoachDetail] = useState<SchoolCoachItem | null>(null);
  useScrollResetOnOpen(Boolean(selectedGroupDetail || selectedCoachDetail));

  const [isDetailActionsMenuOpen, setIsDetailActionsMenuOpen] = useState(false);
  const detailActionsMenuRef = useRef<HTMLDivElement>(null);
  const schoolDetailTitleRef = useRef<HTMLHeadingElement>(null);
  const schoolDetailOwnerRef = useRef<symbol | null>(null);
  if (!schoolDetailOwnerRef.current) schoolDetailOwnerRef.current = Symbol('AdminSchoolGroupDetail');
  const schoolDetailOwner = schoolDetailOwnerRef.current;
  const { setHeaderSync, clearHeaderSync } = useAdminShell();

  useEffect(() => {
    if (!isDetailActionsMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (detailActionsMenuRef.current && !detailActionsMenuRef.current.contains(e.target as Node)) {
        setIsDetailActionsMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsDetailActionsMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isDetailActionsMenuOpen]);

  // Group Details Sub-tabs: 'sessions' | 'students' | 'notices' | 'rates'
  const [activeGroupTab, setActiveGroupTab] = useState<'sessions' | 'students' | 'notices' | 'rates'>('sessions');
  const [sessionHistoryFilter, setSessionHistoryFilter] = useState<'all' | 'history' | 'in_progress' | 'upcoming'>('all');
  const [selectedSessionDetailId, setSelectedSessionDetailId] = useState<string | null>(null);

  const selectedSessionDetail = useMemo<SchoolGroupSession | null>(() => {
    if (!selectedGroupDetail || !selectedSessionDetailId) return null;
    return (selectedGroupDetail.sessions || []).find((s) => s.id === selectedSessionDetailId) || null;
  }, [selectedGroupDetail, selectedSessionDetailId]);

  const openSessionDetail = (session: SchoolGroupSession) => {
    saveScrollSnapshot('origin:school_session_detail');
    setSelectedSessionDetailId(session.id);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const closeSessionDetail = () => {
    setSelectedSessionDetailId(null);
    setActiveGroupTab('sessions');
    if (typeof window !== 'undefined') {
      window.requestAnimationFrame(() => {
        const y = consumeScrollSnapshot('origin:school_session_detail');
        if (y !== null) {
          window.scrollTo({ top: y, left: 0, behavior: 'instant' as ScrollBehavior });
        }
      });
    }
  };

  const openGroupDetail = (group: SchoolGroupItem) => {
    saveScrollSnapshot('origin:school_detail');
    setIsDetailActionsMenuOpen(false);
    setSelectedSessionDetailId(null);
    setSessionHistoryFilter('all');
    setActiveGroupTab(group.type === 'single_class' ? 'students' : 'sessions');
    setSelectedGroupDetail(group);
  };

  const closeGroupDetail = () => {
    setIsDetailActionsMenuOpen(false);
    setSelectedSessionDetailId(null);
    setSelectedGroupDetail(null);
    if (typeof window !== 'undefined') {
      window.requestAnimationFrame(() => {
        const y = consumeScrollSnapshot('origin:school_detail');
        if (y !== null) {
          window.scrollTo({ top: y, left: 0, behavior: 'instant' as ScrollBehavior });
        }
      });
    }
  };

  const closeGroupDetailRef = useRef(closeGroupDetail);
  closeGroupDetailRef.current = closeGroupDetail;
  const closeSessionDetailRef = useRef(closeSessionDetail);
  closeSessionDetailRef.current = closeSessionDetail;

  useEffect(() => {
    if (selectedGroupDetail?.type === 'single_class' && activeGroupTab === 'sessions') {
      setActiveGroupTab('students');
    }
  }, [selectedGroupDetail?.id, selectedGroupDetail?.type, activeGroupTab]);

  useLayoutEffect(() => {
    if (!selectedGroupDetail) {
      clearHeaderSync(schoolDetailOwner);
      return;
    }
    if (selectedSessionDetail) {
      const effStatus = getEffectiveSessionStatus(selectedSessionDetail);
      const statusLabel =
        effStatus === 'completed'
          ? 'Impartida'
          : effStatus === 'in_progress'
          ? 'En curso'
          : effStatus === 'cancelled'
          ? 'Cancelada'
          : 'Programada';
      const statusBadgeClass =
        effStatus === 'completed'
          ? 'bg-[#B7F229] text-[#0B1A2D]'
          : effStatus === 'in_progress'
          ? 'bg-[#8B5CF6] text-white'
          : 'bg-[#0B1A2D] text-white dark:bg-[#0E2239] dark:text-slate-100 border border-[#1A314D]';
      setHeaderSync(
        {
          pageArchetypeOverride: 'detalle',
          heroOverlayHeader: true,
          stickyTitle: `Sesión #${selectedSessionDetail.sessionNumber}`,
          isTitleCollapsed: computeIsHeaderTitleCollapsed(schoolDetailTitleRef.current),
          backAction: () => closeSessionDetailRef.current(),
          statusBadge: (
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide shrink-0 whitespace-nowrap ${statusBadgeClass}`}
            >
              {statusLabel}
            </span>
          ),
        },
        schoolDetailOwner
      );
      return;
    }
    const kind = getSchoolConceptKind(selectedGroupDetail);
    const conceptLabel =
      kind === 'single_class' ? 'Clase suelta' : kind === 'group' ? 'Grupo' : 'Curso';
    const badgeClass =
      kind === 'group'
        ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
        : kind === 'single_class'
        ? 'bg-[#B7F229] text-[#0B1A2D]'
        : 'bg-[#8B5CF6]/15 text-[#0B1A2D] dark:bg-[#8B5CF6]/25 dark:text-white border border-[#8B5CF6]/30';
    setHeaderSync(
      {
        pageArchetypeOverride: 'detalle',
        heroOverlayHeader: true,
        stickyTitle: selectedGroupDetail.name,
        isTitleCollapsed: computeIsHeaderTitleCollapsed(schoolDetailTitleRef.current),
        backAction: () => closeGroupDetailRef.current(),
        statusBadge: (
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide shrink-0 whitespace-nowrap ${badgeClass}`}
          >
            {conceptLabel}
          </span>
        ),
      },
      schoolDetailOwner
    );
  }, [
    selectedGroupDetail?.id,
    selectedGroupDetail?.name,
    selectedGroupDetail?.type,
    selectedSessionDetail?.id,
    selectedSessionDetail?.sessionNumber,
    selectedSessionDetail?.date,
    selectedSessionDetail?.status,
    setHeaderSync,
    clearHeaderSync,
    schoolDetailOwner,
  ]);

  const handleSchoolDetailCollapse = useCallback(
    (collapsed: boolean) => {
      if (!selectedGroupDetail) return;
      setHeaderSync({ isTitleCollapsed: collapsed }, schoolDetailOwner);
    },
    [selectedGroupDetail, setHeaderSync, schoolDetailOwner]
  );

  useHeaderCollapseObserver(
    schoolDetailTitleRef,
    Boolean(selectedGroupDetail),
    handleSchoolDetailCollapse,
    selectedGroupDetail?.id || ''
  );

  useLayoutEffect(() => {
    return () => {
      clearHeaderSync(schoolDetailOwner);
    };
  }, [clearHeaderSync, schoolDetailOwner]);

  const openCoachDetail = (coach: SchoolCoachItem) => {
    saveScrollSnapshot('origin:school_detail');
    setSelectedCoachDetail(coach);
  };

  const closeCoachDetail = () => {
    setSelectedCoachDetail(null);
    if (typeof window !== 'undefined') {
      window.requestAnimationFrame(() => {
        const y = consumeScrollSnapshot('origin:school_detail');
        if (y !== null) {
          window.scrollTo({ top: y, left: 0, behavior: 'instant' as ScrollBehavior });
        }
      });
    }
  };

  // Notas grupales e individuales + Pasar Lista interactivo
  const [groupNoteDraft, setGroupNoteDraft] = useState('');
  const [editingStudentNoteName, setEditingStudentNoteName] = useState<string | null>(null);
  const [studentNoteDraft, setStudentNoteDraft] = useState('');
  const [activeStudentNotesModal, setActiveStudentNotesModal] = useState<string | null>(null);

  const [isRollCallModalOpen, setIsRollCallModalOpen] = useState(false);
  const [rollCallSessionId, setRollCallSessionId] = useState<string>('');
  const [rollCallRecords, setRollCallRecords] = useState<Record<string, 'present' | 'absent' | 'excused'>>({});
  const [rollCallNote, setRollCallNote] = useState('');

  // Coach Calendar View & Filter
  const [coachCalendarView, setCoachCalendarView] = useState(false);
  const [selectedCoachFilter, setSelectedCoachFilter] = useState<string>('all');

  // Modals
  const [isNewGroupModalOpen, setIsNewGroupModalOpen] = useState(false);
  const [isNewClassModalOpen, setIsNewClassModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<SchoolGroupItem | null>(null);
  const [editingSingleClass, setEditingSingleClass] = useState<SchoolGroupItem | null>(null);
  const [confirmDeleteGroup, setConfirmDeleteGroup] = useState<SchoolGroupItem | null>(null);
  const [confirmPublishClass, setConfirmPublishClass] = useState<SchoolGroupItem | null>(null);
  const [inviteModalGroup, setInviteModalGroup] = useState<SchoolGroupItem | null>(null);
  const [notifyGroupSchoolItem, setNotifyGroupSchoolItem] = useState<SchoolGroupItem | null>(null);

  // New Modals for Sessions, Absences, Club Notices & Coach Payments
  const [isReportAbsenceModalOpen, setIsReportAbsenceModalOpen] = useState(false);
  const [absenceStudentName, setAbsenceStudentName] = useState('');
  const [absenceReason, setAbsenceReason] = useState('Motivos de salud / Lesión muscular');
  const [absenceTargetSessionId, setAbsenceTargetSessionId] = useState<string>('');

  const [isClubNoticeModalOpen, setIsClubNoticeModalOpen] = useState(false);
  const [clubNoticeTitle, setClubNoticeTitle] = useState('');
  const [clubNoticeMessage, setClubNoticeMessage] = useState('');
  const [clubNoticeChannel, setClubNoticeChannel] = useState<'push' | 'whatsapp' | 'email'>('whatsapp');

  const [isCoachPaymentModalOpen, setIsCoachPaymentModalOpen] = useState(false);
  const [coachPaymentCoach, setCoachPaymentCoach] = useState<SchoolCoachItem | null>(null);
  const [coachPaymentAmount, setCoachPaymentAmount] = useState<number>(0);
  const [coachPaymentConcept, setCoachPaymentConcept] = useState('Liquidación honorarios de docencia');
  const [coachPaymentMethod, setCoachPaymentMethod] = useState('Transferencia bancaria SEPA');

  const [isAddSessionModalOpen, setIsAddSessionModalOpen] = useState(false);
  const [sessionFormData, setSessionFormData] = useState({
    topic: 'Clínica táctica de lectura y defensa en cruzado',
    date: '19/12/2026',
    time: '19:00 - 20:00',
    courtName: courts[0]?.name || 'Pista 1 — Panorámica WPT',
    coachName: coaches[0]?.name || 'Mateo Varela',
  });

  // Notificar a Grupo Form State
  const [selectedGroupIdForClass, setSelectedGroupIdForClass] = useState<string>('');
  const [classConvocatoriaSubject, setClassConvocatoriaSubject] = useState<string>('');
  const [classConvocatoriaMessage, setClassConvocatoriaMessage] = useState<string>('');
  const [classChannels, setClassChannels] = useState({ push: true, whatsapp: true, email: false });

  // Invitation Modal Form State
  const [inviteSelectedUser, setInviteSelectedUser] = useState('Carlos Méndez');
  const [inviteChannel, setInviteChannel] = useState<'push' | 'whatsapp' | 'email'>('push');
  const [inviteCustomNote, setInviteCustomNote] = useState('');

  // Group Form State (para Grupos y Cursos mensuales / trimestrales)
  const [groupFormData, setGroupFormData] = useState({
    name: '',
    periodicity: 'course_monthly' as 'group' | 'course_monthly' | 'course_quarterly',
    levelCategory: 'Nivel 2,50 - 3,50',
    coachName: coaches[0]?.name || 'Mateo Varela',
    schedule: '19:00 - 20:00',
    days: ['Martes', 'Jueves'],
    courtName: courts[0]?.name || 'Pista 1 — Panorámica WPT',
    registrationFee: 20.0,
    memberFee: 55.0,
    nonMemberFee: 75.0,
    maxStudents: 4,
    notes: '',
    classesPerWeek: 2,
    totalWeeks: 4,
  });

  // Class Form State (para Clases sueltas / clínicas puntuales)
  const [classFormData, setClassFormData] = useState({
    name: '',
    date: getUpcomingWeekdayIso(6),
    schedule: '11:00 - 12:30',
    levelCategory: 'Nivel Abierto (3,00+)',
    coachName: coaches[0]?.name || 'Mateo Varela',
    courtName: courts[1]?.name || 'Pista 2 Panorámica',
    memberFee: 18.0,
    nonMemberFee: 24.0,
    maxStudents: 4,
    notes: '',
    publishedAsOpen: true,
  });

  // Modals para Añadir Alumno y Añadir Profesor (Acciones Tarea 6)
  const [isNewStudentModalOpen, setIsNewStudentModalOpen] = useState(false);
  const [isNewCoachModalOpen, setIsNewCoachModalOpen] = useState(false);
  const [revealedSchoolPinKey, setRevealedSchoolPinKey] = useState<string | null>(null);

  useEffect(() => {
    if (!revealedSchoolPinKey) return;
    const timer = window.setTimeout(() => setRevealedSchoolPinKey(null), 8000);
    return () => window.clearTimeout(timer);
  }, [revealedSchoolPinKey]);

  const [studentFormData, setStudentFormData] = useState({
    name: '',
    phone: '',
    email: '',
    level: '3.0',
    type: 'regular' as 'regular' | 'single',
    groupName: groups[0]?.name || 'Iniciación Técnica Adultos',
    paymentStatus: 'paid' as 'paid' | 'pending' | 'scholarship',
  });

  const [coachFormData, setCoachFormData] = useState({
    name: '',
    roleTitle: 'Monitor de Pistas & Tecnificación',
    certification: 'Monitor Titulado FEP / FGP',
    phone: '+34 600 00 00 00',
    email: '',
    hourlyRate: 30.0,
    weeklyHours: 20,
    bio: 'Entrenador oficial con experiencia en iniciación y competición escolar.',
  });

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentFormData.name.trim()) return;
    const assignedGroup = groups.find((g) => g.name === studentFormData.groupName);
    const resolvedStudentVenueId =
      assignedGroup?.venueId ||
      (effectiveVenueId !== 'all' ? effectiveVenueId : realVenues[0]?.id || 'venue-san-mateo');
    const newStudent: SchoolStudent = {
      id: `st-${Date.now()}`,
      venueId: resolvedStudentVenueId,
      name: studentFormData.name.trim(),
      phone: studentFormData.phone || '+34 600 00 00 00',
      email: studentFormData.email || `${studentFormData.name.toLowerCase().replace(/\s+/g, '.')}@email.es`,
      level: studentFormData.level || '3.0',
      type: studentFormData.type,
      groupName: studentFormData.groupName,
      paymentStatus: studentFormData.paymentStatus,
      attendancesCount: 0,
      joinDate: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }),
    };

    setStudentsList((prev) => [newStudent, ...prev]);

    // Si se asigna a un grupo regular, actualizar los alumnos inscritos
    if (studentFormData.type === 'regular' && studentFormData.groupName) {
      setGroups((prev) =>
        prev.map((g) =>
          g.name === studentFormData.groupName
            ? {
                ...g,
                currentStudents: Math.min(g.maxStudents, g.students.length + 1),
                students: [...g.students, newStudent.name],
              }
            : g
        )
      );

      if (selectedGroupDetail && selectedGroupDetail.name === studentFormData.groupName) {
        setSelectedGroupDetail((prev) =>
          prev
            ? {
                ...prev,
                currentStudents: Math.min(prev.maxStudents, prev.students.length + 1),
                students: [...prev.students, newStudent.name],
              }
            : null
        );
      }
    }

    triggerDemoToast(
      'Alumno Matriculado',
      `${newStudent.name} ha sido inscrito en ${studentFormData.groupName || 'la escuela'}.`,
      'success'
    );
    setStudentFormData({
      name: '',
      phone: '',
      email: '',
      level: '3.0',
      type: 'regular',
      groupName: groups[0]?.name || 'Iniciación Técnica Adultos — Grupo Martes/Jueves',
      paymentStatus: 'paid',
    });
    setIsNewStudentModalOpen(false);
  };

  const handleCoachSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!coachFormData.name.trim()) return;
    const assignedVenueId =
      effectiveVenueId && effectiveVenueId !== 'all'
        ? effectiveVenueId
        : realVenues[0]?.id || 'venue-san-mateo';
    const assignedVenue = realVenues.find((v) => v.id === assignedVenueId);
    const staffId = `staff-${Date.now()}`;
    const email =
      coachFormData.email ||
      `${coachFormData.name.toLowerCase().replace(/\s+/g, '.')}@padelsanmateo.es`;
    const photoUrl =
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80';
    const newCoach: SchoolCoachItem = {
      id: staffId,
      venueId: assignedVenueId,
      venueIds: [assignedVenueId],
      name: coachFormData.name.trim(),
      roleTitle: coachFormData.roleTitle,
      certification: coachFormData.certification,
      phone: coachFormData.phone,
      email,
      photoUrl,
      hourlyRate: Number(coachFormData.hourlyRate) || 30.0,
      rating: 5.0,
      reviewsCount: 1,
      bio: coachFormData.bio,
      weeklyHours: Number(coachFormData.weeklyHours) || 20,
      assignedGroupIds: [],
      paymentStatus: 'pending',
      accumulatedFees: 0,
      totalHoursTaught: 0,
      paymentHistory: [],
    };

    try {
      const currentStaff = readStoredStaffList();
      const newStaffEntry: StaffMember = {
        id: staffId,
        name: newCoach.name,
        email,
        phone: coachFormData.phone,
        role: 'COACH',
        roleTitle: coachFormData.roleTitle,
        venueId: assignedVenueId,
        venueIds: [assignedVenueId],
        venueName: assignedVenue?.shortName || assignedVenue?.name || 'Sede Narón',
        status: 'active',
        avatarUrl: photoUrl,
        hourlyRate: newCoach.hourlyRate,
        contractType: 'indefinido',
        weeklyHours: newCoach.weeklyHours,
        assignedGroupIds: [],
        certifications: coachFormData.certification,
      };
      window.localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify([...currentStaff, newStaffEntry]));
      window.dispatchEvent(new CustomEvent('setmio:staff-updated'));
    } catch {
      // Ignore storage error
    }

    setCoachesList((prev) => [...prev, newCoach]);
    triggerDemoToast(
      'Profesor Dado de Alta',
      `${newCoach.name} ha sido registrado como ${newCoach.roleTitle} en el club y sincronizado con Personal.`,
      'success'
    );
    setCoachFormData({
      name: '',
      roleTitle: 'Monitor de Pistas & Tecnificación',
      certification: 'Monitor Titulado FEP / FGP',
      phone: '+34 600 00 00 00',
      email: '',
      hourlyRate: 30.0,
      weeklyHours: 20,
      bio: 'Entrenador oficial con experiencia en iniciación y competición escolar.',
    });
    setIsNewCoachModalOpen(false);
  };

  const openEditGroupOrCourse = (group: SchoolGroupItem) => {
    if (group.type === 'single_class') {
      const info = getSingleClassDisplayInfo(group);
      setEditingSingleClass(group);
      setClassFormData({
        name: group.name,
        date: info.isoDate || getUpcomingWeekdayIso(6),
        schedule: info.timeRange || group.schedule,
        levelCategory: group.levelCategory,
        coachName: group.coachName,
        courtName: group.courtName,
        memberFee: group.memberFee,
        nonMemberFee: group.nonMemberFee,
        maxStudents: group.maxStudents,
        notes: group.notes || '',
        publishedAsOpen: Boolean(group.publishedAsOpen),
      });
      setIsNewClassModalOpen(true);
      return;
    }

    setEditingGroup(group);
    setGroupFormData({
      name: group.name,
      periodicity: group.type,
      levelCategory: group.levelCategory,
      coachName: group.coachName,
      schedule: group.schedule,
      days: group.days,
      courtName: group.courtName,
      registrationFee: group.registrationFee || 0,
      memberFee: group.memberFee,
      nonMemberFee: group.nonMemberFee,
      maxStudents: group.maxStudents,
      notes: group.notes || '',
      classesPerWeek: group.classesPerWeek || group.days.length || 2,
      totalWeeks: group.totalWeeks || (group.type === 'course_quarterly' ? 12 : 4),
    });
    setIsNewGroupModalOpen(true);
  };

  // Submit New or Edited Group / Course
  const handleGroupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupFormData.name.trim()) return;

    const totalWeeksCalc = groupFormData.totalWeeks || (groupFormData.periodicity === 'course_quarterly' ? 12 : 4);
    const classesPerWeekCalc = groupFormData.classesPerWeek || groupFormData.days.length || 2;
    const totalClassesCount = totalWeeksCalc * classesPerWeekCalc;
    const isEditingAsGroup = groupFormData.periodicity === 'group';
    const computedDurationLabel = isEditingAsGroup
      ? `Grupo continuo · ${groupFormData.days.join(' y ')}`
      : groupFormData.periodicity === 'course_quarterly'
      ? `Trimestral (3 meses · ${totalClassesCount} clases)`
      : `Mensual (1 mes · ${totalClassesCount} clases)`;

    if (editingGroup) {
      const generatedSessions =
        editingGroup.sessions && editingGroup.sessions.length > 0
          ? editingGroup.sessions.map((s) => ({
              ...s,
              time: groupFormData.schedule,
              courtName: groupFormData.courtName,
              coachName: groupFormData.coachName,
            }))
          : generateSessionsForGroup(
              groupFormData.name,
              groupFormData.periodicity,
              groupFormData.days,
              groupFormData.schedule,
              groupFormData.courtName,
              groupFormData.coachName,
              classesPerWeekCalc,
              totalWeeksCalc
            );

      const updatedGroup: SchoolGroupItem = {
        ...editingGroup,
        name: groupFormData.name,
        type: groupFormData.periodicity,
        durationLabel: computedDurationLabel,
        levelCategory: groupFormData.levelCategory,
        coachName: groupFormData.coachName,
        schedule: groupFormData.schedule,
        days: groupFormData.days,
        courtName: groupFormData.courtName,
        registrationFee: Number(groupFormData.registrationFee),
        memberFee: Number(groupFormData.memberFee),
        nonMemberFee: Number(groupFormData.nonMemberFee),
        maxStudents: Number(groupFormData.maxStudents),
        classesPerWeek: classesPerWeekCalc,
        totalWeeks: totalWeeksCalc,
        sessions: generatedSessions,
      };

      setGroups((prev) => prev.map((g) => (g.id === editingGroup.id ? updatedGroup : g)));

      if (selectedGroupDetail && selectedGroupDetail.id === editingGroup.id) {
        setSelectedGroupDetail(updatedGroup);
      }

      triggerDemoToast(
        isEditingAsGroup ? 'Grupo Actualizado' : t('school.groupUpdated', 'Curso Actualizado'),
        `${isEditingAsGroup ? 'El grupo' : 'El curso'} "${groupFormData.name}" ha sido actualizado con éxito.`,
        'success'
      );
    } else {
      const generatedSessions = generateSessionsForGroup(
        groupFormData.name,
        groupFormData.periodicity,
        groupFormData.days,
        groupFormData.schedule,
        groupFormData.courtName,
        groupFormData.coachName,
        classesPerWeekCalc,
        totalWeeksCalc
      );

      const newGroup: SchoolGroupItem = {
        id: `grp-${Date.now()}`,
        name: groupFormData.name,
        type: groupFormData.periodicity,
        durationLabel: computedDurationLabel,
        levelCategory: groupFormData.levelCategory,
        coachName: groupFormData.coachName,
        schedule: groupFormData.schedule,
        days: groupFormData.days,
        courtName: groupFormData.courtName,
        courtAvailable: true,
        registrationFee: Number(groupFormData.registrationFee),
        memberFee: Number(groupFormData.memberFee),
        nonMemberFee: Number(groupFormData.nonMemberFee),
        currentStudents: 0,
        maxStudents: Number(groupFormData.maxStudents),
        waitingList: [],
        students: [],
        classesPerWeek: classesPerWeekCalc,
        totalWeeks: totalWeeksCalc,
        holdClassAnywayGlobal: true,
        sessions: generatedSessions,
        clubNotices: [],
      };

      setGroups((prev) => [newGroup, ...prev]);
      triggerDemoToast(
        isEditingAsGroup ? 'Grupo Creado' : t('school.groupCreated', 'Curso Creado'),
        `${isEditingAsGroup ? 'Nuevo grupo' : 'Nuevo curso'} "${groupFormData.name}" programado con ${totalClassesCount} sesiones.`,
        'success'
      );
    }

    setIsNewGroupModalOpen(false);
    setEditingGroup(null);
  };

  // Helper to toggle holdClassAnyway on session
  const handleToggleSessionHold = (sessionId: string) => {
    if (!selectedGroupDetail) return;
    const updatedSessions = (selectedGroupDetail.sessions || []).map((s) => {
      if (s.id === sessionId) {
        const next = !s.holdClassAnyway;
        triggerDemoToast(
          next ? 'Clase Confirmada' : 'Aviso de Ausencias Activo',
          next
            ? 'La sesión se impartirá con normalidad aunque haya alumnos con falta de asistencia.'
            : 'Se notificará al monitor y a secretaría para gestionar las ausencias pendientes.',
          next ? 'success' : 'info'
        );
        return { ...s, holdClassAnyway: next };
      }
      return s;
    });

    const updatedGroup = { ...selectedGroupDetail, sessions: updatedSessions };
    setSelectedGroupDetail(updatedGroup);
    setGroups((prev) => prev.map((g) => (g.id === updatedGroup.id ? updatedGroup : g)));
  };

  // Helper to toggle global holdClassAnyway
  const handleToggleGlobalHold = () => {
    if (!selectedGroupDetail) return;
    const next = !selectedGroupDetail.holdClassAnywayGlobal;
    const updatedGroup = {
      ...selectedGroupDetail,
      holdClassAnywayGlobal: next,
      sessions: (selectedGroupDetail.sessions || []).map((s) => ({ ...s, holdClassAnyway: next })),
    };
    setSelectedGroupDetail(updatedGroup);
    setGroups((prev) => prev.map((g) => (g.id === updatedGroup.id ? updatedGroup : g)));
    triggerDemoToast(
      'Política de Impartición Actualizada',
      next
        ? 'Todas las clases del grupo se imparten siempre con los alumnos que asistan.'
        : 'Las clases requerirán confirmación si hay más de 2 ausencias.',
      'info'
    );
  };

  // Helper to regenerate course sessions
  const handleRegenerateSessions = () => {
    if (!selectedGroupDetail) return;
    const sessions = generateSessionsForGroup(
      selectedGroupDetail.name,
      selectedGroupDetail.type,
      selectedGroupDetail.days,
      selectedGroupDetail.schedule,
      selectedGroupDetail.courtName,
      selectedGroupDetail.coachName,
      selectedGroupDetail.classesPerWeek || selectedGroupDetail.days.length || 2,
      selectedGroupDetail.totalWeeks || (selectedGroupDetail.type === 'course_quarterly' ? 12 : 4),
      selectedGroupDetail.students.length,
      undefined,
      selectedGroupDetail.students
    );
    const updated = { ...selectedGroupDetail, sessions };
    setSelectedGroupDetail(updated);
    setGroups((prev) => prev.map((g) => (g.id === updated.id ? updated : g)));
    triggerDemoToast(
      'Calendario de Clases Regenerado',
      `Se han recalculado automáticamente ${sessions.length} clases con fechas correlativas.`,
      'success'
    );
  };

  // Helper to submit student absence
  const handleSubmitAbsence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroupDetail || !absenceStudentName) return;

    const notice: SchoolAbsenceNotice = {
      id: `abs-${Date.now()}`,
      studentName: absenceStudentName,
      reason: absenceReason,
      notifiedAt: formatTime24h(new Date()),
      status: 'accepted',
      notifiedBy: 'student',
    };

    const targetId = absenceTargetSessionId || selectedGroupDetail.sessions?.[0]?.id || '';
    const updatedSessions = (selectedGroupDetail.sessions || []).map((s) => {
      if (s.id === targetId || (!targetId && s.status === 'scheduled')) {
        const nextAbsences = [...(s.absences || []), notice];
        const nextRecords = s.attendanceRecords
          ? { ...s.attendanceRecords, [absenceStudentName]: 'excused' as const }
          : undefined;
        const nextAttendedCount = nextRecords
          ? selectedGroupDetail.students.filter((name) => nextRecords[name] === 'present').length
          : s.attendedCount !== undefined
          ? Math.max(
              0,
              selectedGroupDetail.students.length -
                new Set(
                  nextAbsences
                    .filter((ab) =>
                      selectedGroupDetail.students.some(
                        (st) => st.toLowerCase() === ab.studentName.toLowerCase()
                      )
                    )
                    .map((ab) => ab.studentName.toLowerCase())
                ).size
            )
          : undefined;
        return {
          ...s,
          absences: nextAbsences,
          ...(nextRecords ? { attendanceRecords: nextRecords } : {}),
          ...(nextAttendedCount !== undefined ? { attendedCount: nextAttendedCount } : {}),
        };
      }
      return s;
    });

    const updatedGroup = { ...selectedGroupDetail, sessions: updatedSessions };
    setSelectedGroupDetail(updatedGroup);
    setGroups((prev) => prev.map((g) => (g.id === updatedGroup.id ? updatedGroup : g)));

    triggerDemoToast(
      'Ausencia Notificada',
      `Falta de ${absenceStudentName} registrada para la sesión. Motivo: ${absenceReason}.`,
      'info'
    );
    setIsReportAbsenceModalOpen(false);
    setAbsenceStudentName('');
  };

  // Helper to submit club notice to students
  const handleSubmitClubNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroupDetail || !clubNoticeTitle.trim()) return;

    const newNotice: SchoolClubNotice = {
      id: `notice-${Date.now()}`,
      date: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }),
      title: clubNoticeTitle,
      message: clubNoticeMessage,
      channel: clubNoticeChannel,
    };

    const updatedNotices = [newNotice, ...(selectedGroupDetail.clubNotices || [])];
    const updatedGroup = { ...selectedGroupDetail, clubNotices: updatedNotices };
    setSelectedGroupDetail(updatedGroup);
    setGroups((prev) => prev.map((g) => (g.id === updatedGroup.id ? updatedGroup : g)));

    triggerDemoToast(
      'Comunicado Emitido a los Alumnos',
      `Notificación enviada a los ${selectedGroupDetail.students.length} alumnos de ${selectedGroupDetail.name} vía ${clubNoticeChannel.toUpperCase()}.`,
      'success'
    );
    setIsClubNoticeModalOpen(false);
    setClubNoticeTitle('');
    setClubNoticeMessage('');
  };

  // Helper to add manual session
  const handleSubmitAddSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroupDetail) return;

    const nextNumber = (selectedGroupDetail.sessions?.length || 0) + 1;
    const newSession: SchoolGroupSession = {
      id: `sess-${Date.now()}`,
      sessionNumber: nextNumber,
      date: sessionFormData.date,
      dayOfWeek: 'Día Extra',
      time: sessionFormData.time,
      courtName: sessionFormData.courtName,
      coachName: sessionFormData.coachName,
      topic: sessionFormData.topic,
      status: 'scheduled',
      absences: [],
      holdClassAnyway: true,
    };

    const updatedSessions = [...(selectedGroupDetail.sessions || []), newSession];
    const updatedGroup = { ...selectedGroupDetail, sessions: updatedSessions };
    setSelectedGroupDetail(updatedGroup);
    setGroups((prev) => prev.map((g) => (g.id === updatedGroup.id ? updatedGroup : g)));

    triggerDemoToast(
      'Clase Adicional Creada',
      `Sesión #${nextNumber} agregada manualmente al calendario del grupo.`,
      'success'
    );
    setIsAddSessionModalOpen(false);
  };

  // Helper to register payment to coach
  const handleOpenCoachPayment = (coach: SchoolCoachItem) => {
    setCoachPaymentCoach(coach);
    setCoachPaymentAmount(coach.accumulatedFees || (coach.weeklyHours * coach.hourlyRate));
    setCoachPaymentConcept(`Liquidación honorarios docencia (${coach.weeklyHours}h)`);
    setIsCoachPaymentModalOpen(true);
  };

  const handleSubmitCoachPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!coachPaymentCoach) return;

    const paymentRecord: CoachPaymentRecord = {
      id: `pay-${Date.now()}`,
      date: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }),
      amount: Number(coachPaymentAmount),
      concept: coachPaymentConcept,
      method: coachPaymentMethod,
      reference: `LIQ-${Date.now().toString().slice(-6)}`,
    };

    const updatedCoaches = coachesList.map((c) => {
      if (c.id === coachPaymentCoach.id) {
        return {
          ...c,
          paymentStatus: 'paid' as const,
          accumulatedFees: 0,
          paymentHistory: [paymentRecord, ...(c.paymentHistory || [])],
        };
      }
      return c;
    });

    setCoachesList(updatedCoaches);

    if (selectedCoachDetail && selectedCoachDetail.id === coachPaymentCoach.id) {
      setSelectedCoachDetail({
        ...selectedCoachDetail,
        paymentStatus: 'paid',
        accumulatedFees: 0,
        paymentHistory: [paymentRecord, ...(selectedCoachDetail.paymentHistory || [])],
      });
    }

    triggerDemoToast(
      'Liquidación Registrada',
      `Se ha abonado ${formatEuro(coachPaymentAmount)} a ${coachPaymentCoach.name} mediante ${coachPaymentMethod}.`,
      'success'
    );
    setIsCoachPaymentModalOpen(false);
    setCoachPaymentCoach(null);
  };

  // Submit New or Edited Single Class
  const handleClassSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!classFormData.name.trim()) return;

    const parsedDate = parseFlexibleDate(classFormData.date);
    const isoStartDate = parsedDate
      ? `${parsedDate.getFullYear()}-${String(parsedDate.getMonth() + 1).padStart(2, '0')}-${String(parsedDate.getDate()).padStart(2, '0')}`
      : undefined;
    const weekdayRaw = parsedDate
      ? parsedDate.toLocaleDateString('es-ES', { weekday: 'long' })
      : 'Sesión Única';
    const weekdayCap = weekdayRaw.charAt(0).toUpperCase() + weekdayRaw.slice(1);
    const cleanTime = extractTimeRange(classFormData.schedule) || classFormData.schedule.trim();
    const formattedDdMmYyyy = parsedDate
      ? `${String(parsedDate.getDate()).padStart(2, '0')}/${String(parsedDate.getMonth() + 1).padStart(2, '0')}/${parsedDate.getFullYear()}`
      : undefined;

    if (editingSingleClass) {
      const updatedSessions = editingSingleClass.sessions?.map((s, idx) =>
        idx === 0
          ? {
              ...s,
              date: formattedDdMmYyyy || s.date,
              dayOfWeek: weekdayCap,
              time: cleanTime,
              courtName: classFormData.courtName,
              coachName: classFormData.coachName,
            }
          : s
      );
      const updatedClass: SchoolGroupItem = {
        ...editingSingleClass,
        name: classFormData.name.trim(),
        type: 'single_class',
        durationLabel: editingSingleClass.durationLabel || 'Clase Suelta',
        levelCategory: classFormData.levelCategory,
        coachName: classFormData.coachName,
        startDate: isoStartDate || editingSingleClass.startDate,
        schedule: cleanTime,
        days: [weekdayCap],
        courtName: classFormData.courtName,
        memberFee: Number(classFormData.memberFee),
        nonMemberFee: Number(classFormData.nonMemberFee),
        maxStudents: Number(classFormData.maxStudents),
        notes: classFormData.notes.trim() || undefined,
        publishedAsOpen: classFormData.publishedAsOpen,
        sessions: updatedSessions,
      };
      setGroups((prev) => prev.map((g) => (g.id === editingSingleClass.id ? updatedClass : g)));
      if (selectedGroupDetail && selectedGroupDetail.id === editingSingleClass.id) {
        setSelectedGroupDetail(updatedClass);
      }
      setEditingSingleClass(null);
      setIsNewClassModalOpen(false);
      triggerDemoToast(
        'Clase actualizada',
        `Los datos de "${updatedClass.name}" se han guardado correctamente.`,
        'success'
      );
      return;
    }

    const newClass: SchoolGroupItem = {
      id: `cls-${Date.now()}`,
      name: classFormData.name.trim(),
      type: 'single_class',
      durationLabel: 'Clase Suelta',
      levelCategory: classFormData.levelCategory,
      coachName: classFormData.coachName,
      startDate: isoStartDate,
      schedule: cleanTime,
      days: [weekdayCap],
      courtName: classFormData.courtName,
      courtAvailable: true,
      memberFee: Number(classFormData.memberFee),
      nonMemberFee: Number(classFormData.nonMemberFee),
      currentStudents: 0,
      maxStudents: Number(classFormData.maxStudents),
      notes: classFormData.notes.trim() || undefined,
      waitingList: [],
      students: [],
      publishedAsOpen: classFormData.publishedAsOpen,
      sessions: generateSessionsForGroup(
        classFormData.name.trim(),
        'single_class',
        [weekdayCap],
        cleanTime,
        classFormData.courtName,
        classFormData.coachName,
        1,
        1,
        0,
        isoStartDate
      ),
    };

    setGroups((prev) => [newClass, ...prev]);
    setIsNewClassModalOpen(false);
    triggerDemoToast(
      t('school.classCreated', 'Clase Suelta Creada'),
      `La sesión "${classFormData.name}" está disponible para reservas.`,
      'success'
    );
  };

  // Execute Direct Invitation
  const handleSendDirectInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteModalGroup) return;

    const channelName =
      inviteChannel === 'whatsapp'
        ? t('school.inviteChannelWhatsApp', 'WhatsApp')
        : inviteChannel === 'email'
        ? t('school.inviteChannelEmail', 'Correo Electrónico')
        : t('school.inviteChannelPush', 'Notificación Push');

    triggerDemoToast(
      t('school.inviteSent', 'Invitación Enviada'),
      `Invitación enviada a ${inviteSelectedUser} mediante ${channelName} para el grupo "${inviteModalGroup.name}".`,
      'success'
    );
    setInviteModalGroup(null);
  };

  // Execute Public Spot Publishing
  const executePublishClass = () => {
    if (!confirmPublishClass) return;
    setGroups((prev) =>
      prev.map((g) =>
        g.id === confirmPublishClass.id ? { ...g, publishedAsOpen: true } : g
      )
    );
    triggerDemoToast(
      t('school.publishedSpots', 'Plazas Publicadas'),
      `Hueco libre ofertado en la app para jugadores externos y notificado a la lista de espera.`,
      'success'
    );
    setConfirmPublishClass(null);
  };

  // Open Notification to Player Group for Class with open spots
  const handleOpenNotifyGroupForClass = (group: SchoolGroupItem) => {
    setNotifyGroupSchoolItem(group);
    const vacantCount = Math.max(1, group.maxStudents - group.currentStudents);

    // Auto find best matching player group by category / name
    const bestMatchingGroup =
      playerGroups.find((g) =>
        group.levelCategory.toLowerCase().includes(g.category) ||
        g.name.toLowerCase().includes('escuela') ||
        g.name.toLowerCase().includes(group.levelCategory.toLowerCase())
      ) || playerGroups[0];

    const targetGroupId = bestMatchingGroup ? bestMatchingGroup.id : playerGroups[0]?.id || '';
    const scheduleLabel =
      group.type === 'single_class' ? getSingleClassDisplayInfo(group).fullDateTime : group.schedule;
    setSelectedGroupIdForClass(targetGroupId);
    setClassConvocatoriaSubject(`Plaza disponible en ${group.name} (${scheduleLabel})`);
    setClassConvocatoriaMessage(
      `¡Hola! Quedan ${vacantCount} plaza(s) disponible(s) en la sesión "${group.name}" impartida por ${group.coachName} en ${group.courtName}. Horario: ${scheduleLabel}. Reserva tu plaza y gestiona el pago de forma inmediata:`
    );
    setClassChannels({ push: true, whatsapp: true, email: false });
  };

  const handleSendClassConvocatoria = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifyGroupSchoolItem) return;

    const targetGroup =
      playerGroups.find((g) => g.id === selectedGroupIdForClass) || playerGroups[0];
    const vacantCount = Math.max(1, notifyGroupSchoolItem.maxStudents - notifyGroupSchoolItem.currentStudents);

    const activeChannels = (Object.entries(classChannels)
      .filter(([, v]) => v)
      .map(([k]) => k) as ('push' | 'whatsapp' | 'email')[]);

    const clubHostname =
      currentTenant.domains?.find((d) => d.isPrimary)?.hostname ||
      currentTenant.domains?.[0]?.hostname ||
      `${currentTenant.slug || 'club'}.es`;

    sendGroupConvocatoria({
      groupId: targetGroup.id,
      groupName: targetGroup.name,
      type: 'class',
      relatedId: notifyGroupSchoolItem.id,
      title: classConvocatoriaSubject.trim(),
      message: classConvocatoriaMessage.trim(),
      actionUrl: `https://${clubHostname}/clase/${notifyGroupSchoolItem.id}`,
      recipientsCount: targetGroup.memberCount,
      channels: activeChannels.length > 0 ? activeChannels : ['push'],
    });

    setNotifyGroupSchoolItem(null);
    triggerDemoToast(
      'Convocatoria Enviada',
      `Notificación enviada a los ${targetGroup.memberCount} socios de "${targetGroup.name}" vía ${activeChannels.map((c) => c.toUpperCase()).join(' + ') || 'Push'}. ${vacantCount} plaza(s) convocada(s).`,
      'success'
    );
  };

  // Execute Delete Course / Class
  const executeDelete = () => {
    if (!confirmDeleteGroup) return;
    const isSingle = confirmDeleteGroup.type === 'single_class';
    setGroups((prev) => prev.filter((g) => g.id !== confirmDeleteGroup.id));
    if (selectedGroupDetail?.id === confirmDeleteGroup.id) {
      setSelectedGroupDetail(null);
    }
    triggerDemoToast(
      t('school.groupDeleted', isSingle ? 'Clase Eliminada' : 'Curso Eliminado'),
      `${isSingle ? 'La clase' : 'El curso'} "${confirmDeleteGroup.name}" ha sido eliminad${isSingle ? 'a' : 'o'}.`,
      'info'
    );
    setConfirmDeleteGroup(null);
  };

  // Añadir nota técnica al grupo / curso / clase seleccionada
  const handleAddGroupNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroupDetail || !groupNoteDraft.trim()) return;
    const kind = getSchoolConceptKind(selectedGroupDetail);
    const entry: SchoolNoteEntry = {
      id: `gn-${Date.now()}`,
      date: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }),
      author: selectedGroupDetail.coachName,
      text: groupNoteDraft.trim(),
    };
    const updatedGroup: SchoolGroupItem = {
      ...selectedGroupDetail,
      groupNotes: [entry, ...(selectedGroupDetail.groupNotes || [])],
    };
    setSelectedGroupDetail(updatedGroup);
    setGroups((prev) => prev.map((g) => (g.id === updatedGroup.id ? updatedGroup : g)));
    setGroupNoteDraft('');
    triggerDemoToast(
      kind === 'single_class'
        ? 'Nota de la clase guardada'
        : kind === 'group'
        ? 'Nota del grupo guardada'
        : 'Nota del curso guardada',
      `Nota añadida al seguimiento de ${selectedGroupDetail.name}.`,
      'success'
    );
  };

  // Guardar nota individual de un alumno (creando entrada si el alumno aún no está en studentsList)
  const handleSaveStudentIndividualNote = (studentName: string, noteText: string) => {
    const clean = noteText.trim();
    if (!clean) return;
    const entry: SchoolNoteEntry = {
      id: `sn-${Date.now()}`,
      date: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }),
      author: selectedGroupDetail?.coachName || 'Dirección Técnica',
      text: clean,
    };

    setStudentsList((prev) => {
      const exists = prev.some((st) => st.name.toLowerCase() === studentName.toLowerCase());
      if (exists) {
        return prev.map((st) =>
          st.name.toLowerCase() === studentName.toLowerCase()
            ? {
                ...st,
                notes: clean,
                individualNotes: [entry, ...(st.individualNotes || [])],
              }
            : st
        );
      }
      const fallbackStudent: SchoolStudent = {
        id: `st-${Date.now()}`,
        name: studentName,
        phone: '+34 600 00 00 00',
        email: `${studentName.toLowerCase().replace(/\s+/g, '.')}@email.es`,
        level: '3.0',
        type: 'regular',
        groupName: selectedGroupDetail?.name || 'Escuela Club',
        paymentStatus: 'paid',
        attendancesCount: 1,
        joinDate: entry.date,
        notes: clean,
        individualNotes: [entry],
      };
      return [fallbackStudent, ...prev];
    });

    setStudentNoteDraft('');
    setEditingStudentNoteName(null);
    triggerDemoToast('Nota individual guardada', `Seguimiento actualizado para ${studentName}.`, 'success');
  };

  // Abrir hoja interactiva de Pasar Lista para una sesión o la sesión activa del grupo
  const openRollCallModal = (targetSessionId?: string) => {
    if (!selectedGroupDetail) return;
    const sessions = selectedGroupDetail.sessions || [];
    const chosenSession =
      sessions.find((s) => s.id === targetSessionId) ||
      sessions.find((s) => s.status === 'in_progress') ||
      sessions.find((s) => s.status === 'scheduled') ||
      sessions[0];

    const sessionId = chosenSession?.id || '';
    const initialRecords: Record<string, 'present' | 'absent' | 'excused'> = {};
    selectedGroupDetail.students.forEach((studentName) => {
      if (chosenSession?.attendanceRecords?.[studentName]) {
        initialRecords[studentName] = chosenSession.attendanceRecords[studentName];
      } else if (
        (chosenSession?.absences || []).some(
          (ab) => ab.studentName.toLowerCase() === studentName.toLowerCase()
        )
      ) {
        initialRecords[studentName] = 'excused';
      } else {
        initialRecords[studentName] = 'present';
      }
    });

    setRollCallSessionId(sessionId);
    setRollCallRecords(initialRecords);
    setRollCallNote(chosenSession?.notes || '');
    setIsRollCallModalOpen(true);
  };

  const handleSelectRollCallSession = (sessionId: string) => {
    if (!selectedGroupDetail) return;
    const chosenSession = (selectedGroupDetail.sessions || []).find((s) => s.id === sessionId);
    const nextRecords: Record<string, 'present' | 'absent' | 'excused'> = {};
    selectedGroupDetail.students.forEach((studentName) => {
      if (chosenSession?.attendanceRecords?.[studentName]) {
        nextRecords[studentName] = chosenSession.attendanceRecords[studentName];
      } else if (
        (chosenSession?.absences || []).some(
          (ab) => ab.studentName.toLowerCase() === studentName.toLowerCase()
        )
      ) {
        nextRecords[studentName] = 'excused';
      } else {
        nextRecords[studentName] = 'present';
      }
    });
    setRollCallSessionId(sessionId);
    setRollCallRecords(nextRecords);
    setRollCallNote(chosenSession?.notes || '');
  };

  const handleSubmitRollCall = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroupDetail) return;

    const presentNames = selectedGroupDetail.students.filter((st) => rollCallRecords[st] === 'present');
    const presentCount = presentNames.length;
    const cleanNote = rollCallNote.trim();

    let targetSessionLabel = 'Sesión del grupo';
    let wasAlreadyCompleted = false;

    const existingSessions = selectedGroupDetail.sessions || [];
    const updatedSessions: SchoolGroupSession[] =
      existingSessions.length > 0
        ? existingSessions.map((sess) => {
            if (sess.id === rollCallSessionId) {
              targetSessionLabel = `Clase #${sess.sessionNumber} (${sess.date})`;
              wasAlreadyCompleted = sess.status === 'completed';
              return {
                ...sess,
                status: 'completed' as const,
                attendedCount: presentCount,
                attendanceRecords: { ...rollCallRecords },
                notes: cleanNote || sess.notes,
              };
            }
            return sess;
          })
        : [
            {
              id: `sess-roll-${Date.now()}`,
              sessionNumber: 1,
              date: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }),
              dayOfWeek: selectedGroupDetail.days[0] || 'Sesión',
              time: selectedGroupDetail.schedule,
              courtName: selectedGroupDetail.courtName,
              coachName: selectedGroupDetail.coachName,
              topic: selectedGroupDetail.name,
              status: 'completed',
              attendedCount: presentCount,
              attendanceRecords: { ...rollCallRecords },
              notes: cleanNote || undefined,
            },
          ];

    const updatedGroupNotes = cleanNote
      ? [
          {
            id: `gn-roll-${Date.now()}`,
            date: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }),
            author: selectedGroupDetail.coachName,
            text: cleanNote,
            sessionLabel: targetSessionLabel,
          },
          ...(selectedGroupDetail.groupNotes || []),
        ]
      : selectedGroupDetail.groupNotes;

    const updatedGroup: SchoolGroupItem = {
      ...selectedGroupDetail,
      sessions: updatedSessions,
      groupNotes: updatedGroupNotes,
    };

    setSelectedGroupDetail(updatedGroup);
    setGroups((prev) => prev.map((g) => (g.id === updatedGroup.id ? updatedGroup : g)));

    if (!wasAlreadyCompleted && presentNames.length > 0) {
      setStudentsList((prev) =>
        prev.map((st) =>
          presentNames.some((n) => n.toLowerCase() === st.name.toLowerCase())
            ? { ...st, attendancesCount: st.attendancesCount + 1 }
            : st
        )
      );
    }

    setIsRollCallModalOpen(false);
    triggerDemoToast(
      'Asistencia Registrada',
      `${targetSessionLabel}: ${presentCount} presente(s) de ${selectedGroupDetail.students.length}.`,
      'success'
    );
  };

  // Venue-scoped groups, courses, coaches & students
  const defaultVenueId = realVenues[0]?.id || 'venue-san-mateo';
  const venueScopedGroups = groups.filter((g) => {
    if (isAllVenues) return true;
    const resolvedVenueId =
      g.venueId ||
      courts.find((c) => c.name === g.courtName)?.venueId ||
      defaultVenueId;
    return resolvedVenueId === effectiveVenueId;
  });

  const venueScopedCourses = venueScopedGroups.filter((g) => g.type !== 'single_class');
  const freeCourseSpotsCount = venueScopedCourses.reduce(
    (acc, g) => acc + Math.max(0, g.maxStudents - g.students.length),
    0
  );

  const venueScopedCoaches = isAllVenues
    ? coachesList
    : coachesList.filter((coach) => {
        const assigned = coach.venueIds?.length
          ? coach.venueIds
          : coach.venueId
          ? [coach.venueId]
          : [];
        if (assigned.length > 0) {
          return assigned.includes('all') || assigned.includes(effectiveVenueId);
        }
        return venueScopedGroups.some((g) => g.coachName === coach.name);
      });

  const venueScopedStudents = isAllVenues
    ? studentsList
    : studentsList.filter((st) => {
        if (st.venueId) return st.venueId === effectiveVenueId;
        const matchedGroup = groups.find(
          (g) =>
            g.name.toLowerCase() === st.groupName.toLowerCase() ||
            g.name.toLowerCase().includes(st.groupName.toLowerCase())
        );
        if (matchedGroup) {
          const gVenueId =
            matchedGroup.venueId ||
            courts.find((c) => c.name === matchedGroup.courtName)?.venueId ||
            defaultVenueId;
          return gVenueId === effectiveVenueId;
        }
        return venueScopedGroups.some((g) => g.students.includes(st.name));
      });

  // Filter groups / classes
  const filteredGroups = venueScopedGroups.filter((g) => {
    const matchesSearch =
      g.name.toLowerCase().includes(search.toLowerCase()) ||
      g.coachName.toLowerCase().includes(search.toLowerCase()) ||
      g.levelCategory.toLowerCase().includes(search.toLowerCase()) ||
      g.courtName.toLowerCase().includes(search.toLowerCase());

    if (activeMainTab === 'courses') {
      return matchesSearch && g.type !== 'single_class';
    }
    if (activeMainTab === 'classes') {
      return matchesSearch && g.type === 'single_class';
    }
    return matchesSearch;
  });

  // Filter students
  const filteredStudents = venueScopedStudents.filter((st) => {
    const matchesSearch =
      st.name.toLowerCase().includes(search.toLowerCase()) ||
      st.phone.includes(search) ||
      st.email.toLowerCase().includes(search.toLowerCase()) ||
      st.groupName.toLowerCase().includes(search.toLowerCase());

    if (studentFilter === 'regular') return matchesSearch && st.type === 'regular';
    if (studentFilter === 'single') return matchesSearch && st.type === 'single';
    return matchesSearch;
  });

  return (
    <div className="space-y-7 sm:space-y-8 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased max-w-7xl mx-auto pb-24 sm:pb-16">
      {/* =====================================================================
          DETALLE DE CURSO / CLASE (SUBVISTA INDEPENDIENTE)
          ===================================================================== */}
      {selectedGroupDetail ? (() => {
        const conceptKind = getSchoolConceptKind(selectedGroupDetail);
        const isSingleClass = conceptKind === 'single_class';
        const isGroup = conceptKind === 'group';
        const isCourse = conceptKind === 'course';
        const singleClassInfo = isSingleClass ? getSingleClassDisplayInfo(selectedGroupDetail) : null;
        const conceptBadgeLabel = isSingleClass ? 'Clase suelta' : isGroup ? 'Grupo' : 'Curso';
        const detailVenueLabel = getVenueLabelByCourtName(selectedGroupDetail.courtName, selectedGroupDetail.venueId);
        const openSpotsCount = Math.max(
          0,
          selectedGroupDetail.maxStudents - selectedGroupDetail.students.length
        );
        const allSessions = selectedGroupDetail.sessions || [];
        const completedSessionsCount = allSessions.filter((s) => getEffectiveSessionStatus(s) === 'completed').length;
        const inProgressSessionsCount = allSessions.filter((s) => getEffectiveSessionStatus(s) === 'in_progress').length;
        const upcomingSessionsCount = allSessions.filter((s) => getEffectiveSessionStatus(s) === 'scheduled').length;
        const effectiveGroupTab =
          isSingleClass && activeGroupTab === 'sessions' ? 'students' : activeGroupTab;

        const allSessionAbsences = allSessions.flatMap((sess) => {
          const summary = getSessionAttendanceSummary(sess, selectedGroupDetail.students);
          return summary.enrolledAbsences.map((ab) => ({
            ...ab,
            sessionId: sess.id,
            sessionNumber: sess.sessionNumber,
            sessionDate: sess.date,
            sessionDayOfWeek: sess.dayOfWeek,
            sessionTime: sess.time,
          }));
        });
        const totalNoticesCount =
          (selectedGroupDetail.clubNotices?.length || 0) + allSessionAbsences.length;

        const conceptBadgeStyle = isGroup
          ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
          : isSingleClass
          ? 'bg-[#B7F229]/35 text-[#0B1A2D] dark:bg-[#B7F229]/20 dark:text-[#B7F229]'
          : 'bg-[#8B5CF6]/15 text-[#0B1A2D] dark:bg-[#8B5CF6]/25 dark:text-white border border-[#8B5CF6]/30';

        // VISTA DEDICADA: DETALLE DE SESIÓN / CLASE DENTRO DE UN CURSO O GRUPO
        if (selectedSessionDetail) {
          const sessionStatus = getEffectiveSessionStatus(selectedSessionDetail);
          const sessionStatusLabel =
            sessionStatus === 'completed'
              ? 'Impartida'
              : sessionStatus === 'in_progress'
              ? 'En curso'
              : sessionStatus === 'cancelled'
              ? 'Cancelada'
              : 'Programada';
          const sessionStatusBadgeClass =
            sessionStatus === 'completed'
              ? 'bg-[#B7F229]/30 text-[#0B1A2D] dark:bg-[#B7F229]/20 dark:text-[#B7F229]'
              : sessionStatus === 'in_progress'
              ? 'bg-[#8B5CF6] text-white'
              : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]';
          const attendanceSummary = getSessionAttendanceSummary(
            selectedSessionDetail,
            selectedGroupDetail.students
          );
          const sessionAbsences = attendanceSummary.enrolledAbsences;
          const parentKindLabel = isGroup ? 'Grupo' : 'Curso';

          return (
            <div className="space-y-5 sm:space-y-6 animate-in fade-in duration-150 motion-reduce:animate-none">
              <header className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={closeSessionDetail}
                    aria-label="Volver al curso"
                    title="Volver"
                    className="min-h-[44px] px-3.5 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] inline-flex items-center gap-2 transition active:scale-95 cursor-pointer shrink-0 shadow-2xs text-xs font-bold"
                  >
                    <ArrowLeft className="w-4 h-4 stroke-[2.2]" />
                    <span>Volver</span>
                  </button>

                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${sessionStatusBadgeClass}`}
                  >
                    {sessionStatusLabel}
                  </span>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={closeSessionDetail}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[11.5px] font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:border-[#0B1A2D]/35 dark:hover:border-[#B7F229]/50 transition cursor-pointer max-w-full"
                  >
                    <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {parentKindLabel}: {selectedGroupDetail.name}
                    </span>
                  </button>

                  <h1
                    ref={schoolDetailTitleRef}
                    className="text-[22px] sm:text-[26px] leading-[1.2] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white"
                  >
                    Sesión #{selectedSessionDetail.sessionNumber}
                  </h1>

                  <p className="text-[13px] font-medium text-[#64748B] dark:text-slate-300 leading-snug tabular-nums">
                    {selectedSessionDetail.dayOfWeek} · {selectedSessionDetail.date} · {selectedSessionDetail.time} · {selectedSessionDetail.courtName}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => openRollCallModal(selectedSessionDetail.id)}
                    className="min-h-[46px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-extrabold text-[13.5px] shadow-xs transition inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Pasar lista</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleSessionHold(selectedSessionDetail.id)}
                    className={`min-h-[46px] px-5 py-2.5 rounded-full border text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                      selectedSessionDetail.holdClassAnyway
                        ? 'bg-white dark:bg-[#0E2239] border-[#B7F229] text-[#0B1A2D] dark:text-[#B7F229]'
                        : 'bg-white dark:bg-[#0E2239] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                    }`}
                  >
                    {selectedSessionDetail.holdClassAnyway ? 'Confirmada' : 'Confirmar sesión'}
                  </button>
                </div>
              </header>

              {/* Segunda sección sin contenedor envolvente: tarjetas blancas directamente sobre el fondo */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1`}>
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    Fecha y hora
                  </div>
                  <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                    {selectedSessionDetail.dayOfWeek} · <span className="tabular-nums">{selectedSessionDetail.date}</span>
                  </div>
                  <div className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                    {selectedSessionDetail.time}
                  </div>
                </div>

                <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1.5`}>
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    Pista y acceso
                  </div>
                  <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white break-words">
                    {selectedSessionDetail.courtName}
                  </div>
                  <div className="text-[11px] text-[#0B1A2D] dark:text-[#B7F229] inline-flex items-center gap-2 font-mono font-bold flex-wrap">
                    <span>PIN: {revealedSchoolPinKey === selectedSessionDetail.id ? '4821#' : '••••'}</span>{' '}
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedSchoolPinKey(
                          revealedSchoolPinKey === selectedSessionDetail.id ? null : selectedSessionDetail.id
                        )
                      }
                      className="font-sans text-[11px] font-semibold underline cursor-pointer inline-flex items-center gap-1"
                    >
                      {revealedSchoolPinKey === selectedSessionDetail.id ? (
                        <>
                          <EyeOff className="w-3 h-3" />
                          <span>Ocultar</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3 h-3" />
                          <span>Mostrar</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1`}>
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    {isFemalePlayerName(selectedSessionDetail.coachName) ? 'Profesora' : 'Profesor'}
                  </div>
                  <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white break-words">
                    {selectedSessionDetail.coachName}
                  </div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                    {detailVenueLabel || 'Sede activa'}
                  </div>
                </div>

                <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1`}>
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    Asistencia
                  </div>
                  <div className="text-base font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                    {attendanceSummary.attendingCount} / {attendanceSummary.total}
                  </div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                    {attendanceSummary.notifiedAbsencesCount > 0
                      ? `${attendanceSummary.notifiedAbsencesCount} ${
                          attendanceSummary.notifiedAbsencesCount === 1
                            ? 'ausencia notificada'
                            : 'ausencias notificadas'
                        }`
                      : 'Sin ausencias notificadas'}
                  </div>
                </div>
              </div>

              {/* Contenido y notas */}
              <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 shadow-2xs space-y-2`}>
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Contenido de la sesión
                </h2>
                <p className="text-sm font-bold text-[#0B1A2D] dark:text-white leading-snug break-words">
                  {selectedSessionDetail.topic}
                </p>
                {selectedSessionDetail.notes && (
                  <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed pt-1 border-t border-[#E5E7EB]/80 dark:border-[#1A314D]">
                    Nota: {selectedSessionDetail.notes}
                  </p>
                )}
              </div>

              {/* Alumnos de la sesión sin tarjeta envolvente, con divisiones de línea */}
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    Alumnos de la sesión
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setAbsenceStudentName(selectedGroupDetail.students[0] || '');
                      setAbsenceTargetSessionId(selectedSessionDetail.id);
                      setIsReportAbsenceModalOpen(true);
                    }}
                    className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#8B5CF6]/12 hover:bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 text-[#0B1A2D] dark:text-white font-bold text-xs transition cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <UserMinus className="w-3.5 h-3.5 text-[#8B5CF6]" />
                    <span>Registrar ausencia</span>
                  </button>
                </div>

                <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] text-xs">
                  {selectedGroupDetail.students.map((studentName, sIdx) => {
                    const customerMatch = customers.find(
                      (c) => c.name.toLowerCase() === studentName.toLowerCase()
                    );
                    const studentRecord = studentsList.find(
                      (s) => s.name.toLowerCase() === studentName.toLowerCase()
                    );
                    const attState = selectedSessionDetail.attendanceRecords?.[studentName];
                    const absenceMatch = sessionAbsences.find(
                      (ab) => ab.studentName.toLowerCase() === studentName.toLowerCase()
                    );
                    const hasAbsence = Boolean(absenceMatch);
                    const statusText =
                      attState === 'present'
                        ? 'Presente'
                        : attState === 'absent'
                        ? 'Ausente'
                        : attState === 'excused'
                        ? 'Justificado'
                        : hasAbsence
                        ? 'Ausencia notificada'
                        : sessionStatus === 'completed'
                        ? 'Asistió'
                        : 'Confirmado';
                    const pillClass =
                      attState === 'absent'
                        ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        : attState === 'excused' || hasAbsence
                        ? 'bg-[#8B5CF6]/15 text-[#0B1A2D] dark:text-white'
                        : 'bg-[#B7F229]/25 text-[#0B1A2D] dark:bg-[#B7F229]/15 dark:text-[#B7F229]';

                    return (
                      <div
                        key={sIdx}
                        className="py-3.5 flex items-center justify-between gap-3"
                      >
                        <button
                          type="button"
                          onClick={() => navigateToPlayerProfile(studentName, 'academy')}
                          className="flex items-center gap-3 text-left cursor-pointer min-w-0"
                        >
                          <SchoolStudentAvatar
                            name={studentName}
                            src={customerMatch?.avatarUrl || studentRecord?.avatarUrl}
                          />
                          <div className="min-w-0 space-y-0.5">
                            <div className="font-bold text-sm text-[#0B1A2D] dark:text-white break-words">
                              {studentName}
                            </div>
                            <div className="text-[11px] text-[#64748B] dark:text-slate-400 inline-flex items-baseline gap-1 [word-spacing:0.08em]">
                              <span>Nivel</span>{' '}
                              <span className="tabular-nums">
                                {formatLevelEs(customerMatch?.level ?? studentRecord?.level ?? 3.5)}
                              </span>
                            </div>
                            {absenceMatch?.reason && (
                              <div className="text-[11px] text-[#8B5CF6] dark:text-violet-300 break-words leading-snug">
                                {absenceMatch.reason}
                              </div>
                            )}
                          </div>
                        </button>
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 ${pillClass}`}>
                          {statusText}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        }

        return (
        <div className="space-y-5 sm:space-y-6">
          {/* CABECERA MÓVIL PRIMERO · ESTILO SETMIO */}
          <header className="space-y-3.5">
            {/* Fila superior: Volver a la izquierda · Solo Editar + Menú secundario (⋯) a la derecha */}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={closeGroupDetail}
                aria-label="Volver"
                title="Volver"
                className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] inline-flex items-center justify-center transition active:scale-95 cursor-pointer shrink-0 shadow-2xs"
              >
                <ArrowLeft className="w-4.5 h-4.5 stroke-[2.2]" />
              </button>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditGroupOrCourse(selectedGroupDetail)}
                  title={isSingleClass ? 'Editar clase' : isGroup ? 'Editar grupo' : 'Editar curso'}
                  aria-label={isSingleClass ? 'Editar clase' : isGroup ? 'Editar grupo' : 'Editar curso'}
                  className="min-h-[42px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] font-bold text-xs inline-flex items-center gap-1.5 transition cursor-pointer shadow-2xs whitespace-nowrap"
                >
                  <Edit2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{isSingleClass ? 'Editar clase' : 'Editar'}</span>
                </button>

                <div className="relative" ref={detailActionsMenuRef}>
                  <button
                    type="button"
                    onClick={() => setIsDetailActionsMenuOpen((prev) => !prev)}
                    aria-label="Más acciones"
                    title="Más acciones"
                    aria-haspopup="menu"
                    aria-expanded={isDetailActionsMenuOpen}
                    className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] inline-flex items-center justify-center transition cursor-pointer shadow-2xs shrink-0"
                  >
                    <MoreHorizontal className="w-5 h-5" />
                  </button>

                  {isDetailActionsMenuOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 top-full mt-2 w-56 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-xl p-1.5 z-40"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setIsDetailActionsMenuOpen(false);
                          setAbsenceStudentName(selectedGroupDetail.students[0] || '');
                          setAbsenceTargetSessionId(selectedGroupDetail.sessions?.[0]?.id || '');
                          setIsReportAbsenceModalOpen(true);
                        }}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[14px] text-left text-xs font-bold text-[#0B1A2D] dark:text-slate-100 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] flex items-center gap-2.5 transition cursor-pointer"
                      >
                        <UserMinus className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                        <span>Registrar ausencia</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setIsDetailActionsMenuOpen(false);
                          setClubNoticeTitle(`Aviso sobre ${selectedGroupDetail.name}`);
                          setClubNoticeMessage(
                            isSingleClass
                              ? 'Recordatorio importante para los alumnos apuntados a esta clase: '
                              : 'Recordatorio importante para el alumnado: '
                          );
                          setIsClubNoticeModalOpen(true);
                        }}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[14px] text-left text-xs font-bold text-[#0B1A2D] dark:text-slate-100 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] flex items-center gap-2.5 transition cursor-pointer"
                      >
                        <Send className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                        <span>Enviar aviso</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bloque de identidad a ancho completo */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap ${conceptBadgeStyle}`}>
                  {conceptBadgeLabel}
                </span>
                {detailVenueLabel && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[11px] font-bold whitespace-nowrap">
                    <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                    <span>{detailVenueLabel}</span>
                  </span>
                )}
                <span className="px-2.5 py-0.5 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 text-[11px] font-semibold whitespace-nowrap [word-spacing:0.08em]">
                  {normalizeSchoolLevelLabel(selectedGroupDetail.levelCategory)}
                </span>
              </div>

              <h1
                ref={schoolDetailTitleRef}
                className="text-[22px] sm:text-[26px] leading-[1.2] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white line-clamp-2 break-words"
              >
                {selectedGroupDetail.name}
              </h1>

              <p className="text-[13px] font-medium text-[#64748B] dark:text-slate-300 leading-snug tabular-nums">
                {isSingleClass && singleClassInfo
                  ? `${selectedGroupDetail.coachName} · ${singleClassInfo.fullDateTime} · ${selectedGroupDetail.courtName}`
                  : `${selectedGroupDetail.coachName} · ${selectedGroupDetail.schedule} · ${selectedGroupDetail.courtName}`}
              </p>
            </div>

            {/* CTA principal destacado debajo de la cabecera */}
            <div>
              <button
                type="button"
                onClick={() => openRollCallModal()}
                className="w-full sm:w-auto min-h-[48px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-extrabold text-[14px] shadow-xs transition inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap active:scale-[0.99]"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Pasar lista</span>
              </button>
            </div>
          </header>

          {/* BLOQUE PRINCIPAL DE INFORMACIÓN (sin contenedor blanco envolvente; tarjetas blancas sobre el fondo) */}
          <div className="space-y-3">
            {isGroup ? (
              /* CONCEPTO GRUPO: primero alumnos y ocupación, horario habitual, nivel y cuota mensual */
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-2`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                        Alumnos y ocupación
                      </span>
                      <span className="text-[11px] font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums whitespace-nowrap">
                        {openSpotsCount > 0
                          ? `${openSpotsCount} ${openSpotsCount === 1 ? 'plaza libre' : 'plazas libres'}`
                          : 'Completo'}
                      </span>
                    </div>
                    <div className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                      {selectedGroupDetail.students.length} / {selectedGroupDetail.maxStudents} plazas
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#E5E7EB] dark:bg-[#132A45] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          openSpotsCount === 0 ? 'bg-[#0B1A2D] dark:bg-[#B7F229]' : 'bg-[#B7F229]'
                        }`}
                        style={{
                          width: `${Math.min(
                            100,
                            (selectedGroupDetail.students.length / Math.max(1, selectedGroupDetail.maxStudents)) * 100
                          )}%`,
                        }}
                      />
                    </div>
                    {selectedGroupDetail.waitingList.length > 0 && (
                      <div className="text-[11px] font-semibold text-[#8B5CF6] tabular-nums">
                        {selectedGroupDetail.waitingList.length} en lista de espera
                      </div>
                    )}
                  </div>

                  <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1`}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Horario habitual
                    </div>
                    <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                      {selectedGroupDetail.days.join(', ')}
                    </div>
                    <div className="text-xs font-bold tabular-nums text-[#0B1A2D] dark:text-[#B7F229]">
                      {selectedGroupDetail.schedule}
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                      {selectedGroupDetail.classesPerWeek || selectedGroupDetail.days.length} clases por semana
                    </div>
                  </div>

                  <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1`}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Nivel del grupo
                    </div>
                    <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white [word-spacing:0.08em]">
                      {normalizeSchoolLevelLabel(selectedGroupDetail.levelCategory)}
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                      Grupo estable con seguimiento continuo
                    </div>
                  </div>

                  <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1`}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Cuota mensual
                    </div>
                    <div className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white whitespace-nowrap">
                      {formatEuro(selectedGroupDetail.memberFee)} / mes
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-300 tabular-nums whitespace-nowrap">
                      No socio: {formatEuro(selectedGroupDetail.nonMemberFee)} / mes
                    </div>
                    {selectedGroupDetail.registrationFee !== undefined && selectedGroupDetail.registrationFee > 0 && (
                      <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums whitespace-nowrap">
                        Matrícula: {formatEuro(selectedGroupDetail.registrationFee)}
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : isCourse ? (
              /* CONCEPTO CURSO: primero programa (duración y fechas), sesiones totales, precio y plazas */
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1`}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Programa
                    </div>
                    <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white leading-snug">
                      {selectedGroupDetail.durationLabel}
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                      {selectedGroupDetail.days.join(' · ')} · {selectedGroupDetail.schedule}
                    </div>
                  </div>

                  <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1`}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Sesiones totales
                    </div>
                    <div className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                      {allSessions.length} sesiones
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums leading-relaxed">
                      {completedSessionsCount} impartidas · {inProgressSessionsCount} en curso · {upcomingSessionsCount} programadas
                    </div>
                  </div>

                  <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1`}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Precio del curso
                    </div>
                    <div className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white whitespace-nowrap">
                      {formatEuro(selectedGroupDetail.memberFee)} <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">socio</span>
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-300 tabular-nums whitespace-nowrap">
                      No socio: {formatEuro(selectedGroupDetail.nonMemberFee)}
                    </div>
                    {selectedGroupDetail.registrationFee !== undefined && selectedGroupDetail.registrationFee > 0 && (
                      <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums whitespace-nowrap">
                        Matrícula: {formatEuro(selectedGroupDetail.registrationFee)}
                      </div>
                    )}
                  </div>

                  <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-2`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                        Plazas
                      </span>
                      <span className="text-[11px] font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums whitespace-nowrap">
                        {openSpotsCount > 0
                          ? `${openSpotsCount} ${openSpotsCount === 1 ? 'libre' : 'libres'}`
                          : 'Completo'}
                      </span>
                    </div>
                    <div className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                      {selectedGroupDetail.students.length} / {selectedGroupDetail.maxStudents} plazas
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#E5E7EB] dark:bg-[#132A45] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          openSpotsCount === 0 ? 'bg-[#0B1A2D] dark:bg-[#B7F229]' : 'bg-[#B7F229]'
                        }`}
                        style={{
                          width: `${Math.min(
                            100,
                            (selectedGroupDetail.students.length / Math.max(1, selectedGroupDetail.maxStudents)) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </>
            ) : (
              /* CONCEPTO CLASE SUELTA: fecha y hora, pista y precio (plazas mostradas una sola vez en el filtro) */
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1`}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Fecha y hora
                    </div>
                    <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white leading-snug">
                      {singleClassInfo?.fullDate || selectedGroupDetail.days[0]}
                    </div>
                    <div className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                      {singleClassInfo?.timeRange || selectedGroupDetail.schedule}
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                      {selectedGroupDetail.durationLabel}
                    </div>
                  </div>

                  <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1.5`}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Pista
                    </div>
                    <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                      {selectedGroupDetail.courtName}
                    </div>
                    <div className="text-[11px] text-[#0B1A2D] dark:text-[#B7F229] flex items-center gap-2 font-mono font-bold flex-wrap">
                      <span>PIN: {revealedSchoolPinKey === `group-${selectedGroupDetail.id}` ? '4821#' : '••••'}</span>{' '}
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedSchoolPinKey(
                            revealedSchoolPinKey === `group-${selectedGroupDetail.id}`
                              ? null
                              : `group-${selectedGroupDetail.id}`
                          )
                        }
                        className="font-sans text-[10.5px] font-semibold underline cursor-pointer inline-flex items-center gap-1"
                      >
                        {revealedSchoolPinKey === `group-${selectedGroupDetail.id}` ? (
                          <>
                            <EyeOff className="w-3 h-3" />
                            <span>Ocultar</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3" />
                            <span>Mostrar</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1`}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Precio de la clase
                    </div>
                    <div className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white whitespace-nowrap">
                      {formatEuro(selectedGroupDetail.memberFee)} <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">socio</span>
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-300 tabular-nums whitespace-nowrap">
                      No socio: {formatEuro(selectedGroupDetail.nonMemberFee)}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Fila secundaria operativa: Profesor y Pista y PIN (sin duplicar la pista en Clase suelta) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div
                onClick={() => {
                  const coachFound = coachesList.find((c) => c.name === selectedGroupDetail.coachName);
                  if (coachFound) {
                    setSelectedCoachDetail(coachFound);
                    setSelectedGroupDetail(null);
                    setActiveMainTab('coaches');
                  }
                }}
                className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs flex items-center justify-between gap-3 cursor-pointer hover:border-[#0B1A2D]/30 dark:hover:border-[#B7F229]/50 transition group`}
                title={isFemalePlayerName(selectedGroupDetail.coachName) ? 'Ver perfil de la profesora' : 'Ver perfil del profesor'}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] font-bold flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold uppercase">
                      {isFemalePlayerName(selectedGroupDetail.coachName) ? 'Profesora' : 'Profesor'}
                    </div>
                    <div className="font-bold text-[#0B1A2D] dark:text-white group-hover:text-[#8B5CF6] dark:group-hover:text-[#B7F229] transition truncate">
                      {selectedGroupDetail.coachName}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
              </div>

              {isSingleClass ? (
                <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs flex items-center gap-3`}>
                  <div className="w-10 h-10 rounded-xl bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#8B5CF6] font-bold flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold uppercase">Nivel recomendado</div>
                    <div className="font-bold text-[#0B1A2D] dark:text-white break-words [word-spacing:0.08em]">
                      {normalizeSchoolLevelLabel(selectedGroupDetail.levelCategory)}
                    </div>
                  </div>
                </div>
              ) : (
                <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs flex items-center gap-3`}>
                  <div className="w-10 h-10 rounded-xl bg-[#0B1A2D]/8 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] font-bold flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold uppercase">Pista y control de acceso</div>
                    <div className="font-bold text-[#0B1A2D] dark:text-white truncate">{selectedGroupDetail.courtName}</div>
                    <div className="text-[10.5px] text-[#0B1A2D] dark:text-[#B7F229] flex items-center gap-2 font-mono font-bold flex-wrap">
                      <span>PIN: {revealedSchoolPinKey === `group-${selectedGroupDetail.id}` ? '4821#' : '••••'}</span>{' '}
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedSchoolPinKey(
                            revealedSchoolPinKey === `group-${selectedGroupDetail.id}`
                              ? null
                              : `group-${selectedGroupDetail.id}`
                          )
                        }
                        className="font-sans text-[10.5px] font-semibold underline cursor-pointer inline-flex items-center gap-1"
                      >
                        {revealedSchoolPinKey === `group-${selectedGroupDetail.id}` ? (
                          <>
                            <EyeOff className="w-3 h-3" />
                            <span>Ocultar</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3" />
                            <span>Mostrar</span>
                          </>
                        )}
                      </button>{' '}
                      <span className="text-[9.5px] font-sans bg-[#0B1A2D]/10 dark:bg-[#B7F229]/15 px-1.5 py-0.5 rounded-xs">Domótica Activa</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Notas técnicas (título y copy adaptados a Grupo, Curso o Clase suelta) */}
          <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-6 shadow-xs space-y-4`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E5E7EB] dark:border-[#1A314D] pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                <div>
                  <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                    {isSingleClass
                      ? 'Notas de la clase'
                      : isGroup
                      ? 'Notas del grupo'
                      : 'Notas del curso'}
                  </h3>
                  <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                    {isSingleClass
                      ? 'Objetivos de la sesión, material necesario y observaciones técnicas'
                      : isGroup
                      ? 'Evolución técnica del grupo, objetivos semanales y anotaciones del profesorado'
                      : 'Objetivos del programa, seguimiento y anotaciones del profesorado'}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-bold tabular-nums text-[#64748B] dark:text-slate-400">
                {(selectedGroupDetail.groupNotes || []).length} nota(s) registrada(s)
              </span>
            </div>

            {isSingleClass && selectedGroupDetail.notes && (
              <p className="text-xs text-[#64748B] dark:text-slate-300 bg-[#F5F7F8] dark:bg-[#071220] px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#1A314D]">
                {selectedGroupDetail.notes}
              </p>
            )}

            <form onSubmit={handleAddGroupNote} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={groupNoteDraft}
                onChange={(e) => setGroupNoteDraft(e.target.value)}
                placeholder={
                  isSingleClass
                    ? 'Añadir nota técnica de esta clase...'
                    : isGroup
                    ? 'Añadir nota técnica del grupo...'
                    : 'Añadir nota técnica del curso...'
                }
                className={`${ADMIN_INPUT_CLASS} flex-1`}
              />
              <button
                type="submit"
                disabled={!groupNoteDraft.trim()}
                className="min-h-[44px] px-5 py-2 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] font-bold text-xs transition cursor-pointer whitespace-nowrap disabled:opacity-45 shrink-0"
              >
                Guardar nota
              </button>
            </form>

            {(selectedGroupDetail.groupNotes || []).length > 0 ? (
              <div className="space-y-2">
                {(selectedGroupDetail.groupNotes || []).map((gn) => (
                  <div
                    key={gn.id}
                    className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex flex-col sm:flex-row sm:items-start justify-between gap-2 text-xs"
                  >
                    <p className="text-[#0B1A2D] dark:text-slate-200 leading-relaxed">{gn.text}</p>
                    <div className="flex items-center gap-2 shrink-0 text-[10px] font-bold text-[#64748B] dark:text-slate-400 tabular-nums">
                      {!isSingleClass && gn.sessionLabel && (
                        <span className="px-2 py-0.5 rounded-full bg-[#0B1A2D]/8 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]">
                          {gn.sessionLabel}
                        </span>
                      )}
                      <span>{gn.author}</span>
                      <span>·</span>
                      <span>{gn.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                {isSingleClass
                  ? 'Todavía no hay notas registradas para esta clase.'
                  : isGroup
                  ? 'Todavía no hay notas registradas para este grupo.'
                  : 'Todavía no hay notas registradas para este curso.'}
              </p>
            )}
          </div>

          {/* Sub-navegador de Pestañas (Clase suelta NO tiene pestaña ni historial de sesiones) */}
          <AdminHorizontalScroll
            fadeSurface="page"
            bleedOnMobile
            activeKey={effectiveGroupTab}
            trackClassName="flex items-center gap-2"
          >
            {!isSingleClass && (
              <button
                type="button"
                role="tab"
                aria-selected={effectiveGroupTab === 'sessions'}
                onClick={() => setActiveGroupTab('sessions')}
                className={`${ADMIN_CHIP_BASE} ${
                  effectiveGroupTab === 'sessions' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                <span>Sesiones ({allSessions.length})</span>
              </button>
            )}
            <button
              type="button"
              role="tab"
              aria-selected={effectiveGroupTab === 'students'}
              onClick={() => setActiveGroupTab('students')}
              className={`${ADMIN_CHIP_BASE} ${
                effectiveGroupTab === 'students' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
              }`}
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isSingleClass ? 'Alumnos apuntados' : 'Alumnos'} ({selectedGroupDetail.students.length}/{selectedGroupDetail.maxStudents})
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={effectiveGroupTab === 'notices'}
              onClick={() => setActiveGroupTab('notices')}
              className={`${ADMIN_CHIP_BASE} ${
                effectiveGroupTab === 'notices' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
              }`}
            >
              <Bell className="w-3.5 h-3.5 shrink-0" />
              <span>Avisos ({totalNoticesCount})</span>
            </button>
          </AdminHorizontalScroll>

          {/* CONTENIDO SUBPESTAÑA 1: SESIONES (Solo Grupo y Curso; nunca Clase suelta) */}
          {!isSingleClass && effectiveGroupTab === 'sessions' && (() => {
            const completedSessions = allSessions.filter((s) => getEffectiveSessionStatus(s) === 'completed');
            const inProgressSessions = allSessions.filter((s) => getEffectiveSessionStatus(s) === 'in_progress');
            const upcomingSessions = allSessions.filter((s) => getEffectiveSessionStatus(s) === 'scheduled');
            const inProgressCount = inProgressSessions.length;
            const upcomingCount = upcomingSessions.length;
            const totalStudentsCount = selectedGroupDetail.students.length;
            const getBoundedPresent = (sess: SchoolGroupSession) =>
              getSessionAttendanceSummary(sess, selectedGroupDetail.students).attendingCount;
            const avgAttendancePct =
              completedSessions.length > 0 && totalStudentsCount > 0
                ? Math.min(
                    100,
                    Math.round(
                      (completedSessions.reduce((acc, s) => acc + getBoundedPresent(s), 0) /
                        (completedSessions.length * totalStudentsCount)) *
                        100
                    )
                  )
                : 100;
            const visibleSessions = allSessions.filter((s) => {
              const effStatus = getEffectiveSessionStatus(s);
              if (sessionHistoryFilter === 'history') return effStatus === 'completed';
              if (sessionHistoryFilter === 'in_progress') return effStatus === 'in_progress';
              if (sessionHistoryFilter === 'upcoming') return effStatus === 'scheduled';
              return true;
            });

            return (
            <div className="space-y-4">
              <div className={`${ADMIN_CARD_CLASS} p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs`}>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]">
                    <History className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-[#0B1A2D] dark:text-white block">
                      {isGroup
                        ? `Sesiones del grupo (${completedSessions.length} de ${allSessions.length} impartidas)`
                        : `Historial del curso y sesiones (${completedSessions.length} de ${allSessions.length} impartidas)`}
                    </span>
                    <span className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                      {completedSessions.length} impartidas · {inProgressCount} en curso · {upcomingCount} programadas · Asistencia media {avgAttendancePct}%
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={handleToggleGlobalHold}
                    className={`min-h-[38px] px-3.5 py-2 rounded-full border text-[11px] font-bold transition flex items-center gap-1.5 cursor-pointer ${
                      selectedGroupDetail.holdClassAnywayGlobal
                        ? 'bg-[#B7F229]/20 border-[#B7F229] text-[#0B1A2D] dark:text-[#B7F229]'
                        : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-400'
                    }`}
                    title="Permite que el monitor imparta la sesión con los alumnos que asistan"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Impartir si faltan alumnos: {selectedGroupDetail.holdClassAnywayGlobal ? 'SÍ' : 'NO'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleRegenerateSessions}
                    className="min-h-[38px] px-3.5 py-2 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-bold text-[11px] transition flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                    <span>Regenerar fechas</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsAddSessionModalOpen(true)}
                    className="min-h-[38px] px-3.5 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-[11px] transition flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Añadir sesión manual</span>
                  </button>
                </div>
              </div>

              <AdminHorizontalScroll fadeSurface="page" bleedOnMobile activeKey={sessionHistoryFilter} trackClassName="flex items-center gap-2">
                <button
                  type="button"
                  aria-pressed={sessionHistoryFilter === 'all'}
                  onClick={() => setSessionHistoryFilter('all')}
                  className={`${ADMIN_CHIP_BASE} ${
                    sessionHistoryFilter === 'all' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  Todas ({allSessions.length})
                </button>
                <button
                  type="button"
                  aria-pressed={sessionHistoryFilter === 'history'}
                  onClick={() => setSessionHistoryFilter('history')}
                  className={`${ADMIN_CHIP_BASE} ${
                    sessionHistoryFilter === 'history' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  Historial impartidas ({completedSessions.length})
                </button>
                <button
                  type="button"
                  aria-pressed={sessionHistoryFilter === 'in_progress'}
                  onClick={() => setSessionHistoryFilter('in_progress')}
                  className={`${ADMIN_CHIP_BASE} ${
                    sessionHistoryFilter === 'in_progress' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  En curso ({inProgressCount})
                </button>
                <button
                  type="button"
                  aria-pressed={sessionHistoryFilter === 'upcoming'}
                  onClick={() => setSessionHistoryFilter('upcoming')}
                  className={`${ADMIN_CHIP_BASE} ${
                    sessionHistoryFilter === 'upcoming' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  Programadas ({upcomingCount})
                </button>
              </AdminHorizontalScroll>

              {/* Lista de sesiones: cada sesión en su propia tarjeta blanca separada sobre el fondo de la página */}
              {visibleSessions.length === 0 ? (
                <div className={`${ADMIN_CARD_CLASS} p-8 text-center text-xs text-[#64748B] dark:text-slate-400 shadow-2xs`}>
                  No hay sesiones en este estado.
                </div>
              ) : (
                <div className="space-y-3">
                  {visibleSessions.map((session) => {
                    const effStatus = getEffectiveSessionStatus(session);
                    const attendanceSummary = getSessionAttendanceSummary(
                      session,
                      selectedGroupDetail.students
                    );
                    const hasAbsences = attendanceSummary.notifiedAbsencesCount > 0;
                    const statusLabel =
                      effStatus === 'completed'
                        ? 'Impartida'
                        : effStatus === 'in_progress'
                        ? 'En curso'
                        : 'Programada';

                    return (
                      <div
                        key={session.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => openSessionDetail(session)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            openSessionDetail(session);
                          }
                        }}
                        className={`${ADMIN_CARD_CLASS} p-4 space-y-3 text-xs shadow-2xs transition cursor-pointer hover:border-[#0B1A2D]/35 dark:hover:border-[#B7F229]/50 ${
                          effStatus === 'in_progress' ? 'border-[#8B5CF6] ring-1 ring-[#8B5CF6]/20' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-8 h-8 rounded-xl bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] font-bold tabular-nums text-xs flex items-center justify-center shrink-0">
                              #{session.sessionNumber}
                            </span>
                            <div className="min-w-0 space-y-0.5">
                              <div className="font-bold text-sm text-[#0B1A2D] dark:text-white leading-snug">
                                {session.dayOfWeek} · <span className="tabular-nums">{session.date}</span>
                              </div>
                              <div className="text-[11.5px] font-medium tabular-nums text-[#64748B] dark:text-slate-400 break-words">
                                {session.time} · {session.courtName}
                              </div>
                            </div>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold shrink-0 whitespace-nowrap ${
                              effStatus === 'completed'
                                ? 'bg-[#B7F229]/25 text-[#0B1A2D] dark:bg-[#B7F229]/15 dark:text-[#B7F229]'
                                : effStatus === 'in_progress'
                                ? 'bg-[#8B5CF6] text-white'
                                : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                            }`}
                          >
                            {statusLabel}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <div className="font-semibold text-[13px] text-[#0B1A2D] dark:text-slate-100 leading-snug break-words">
                            {session.topic}
                          </div>
                          {session.notes && (
                            <p className="text-[11.5px] text-[#64748B] dark:text-slate-300 break-words">
                              Nota: {session.notes}
                            </p>
                          )}
                        </div>

                        <div
                          className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              const coachFound = coachesList.find((c) => c.name === session.coachName);
                              if (coachFound) {
                                setSelectedCoachDetail(coachFound);
                                setSelectedGroupDetail(null);
                                setActiveMainTab('coaches');
                              }
                            }}
                            className="font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
                          >
                            {session.coachName}
                          </button>

                          <div className="inline-flex items-center gap-2 font-mono text-[11px] text-[#0B1A2D] dark:text-[#B7F229]">
                            <span>PIN: {revealedSchoolPinKey === session.id ? '4821#' : '••••'}</span>{' '}
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedSchoolPinKey(
                                  revealedSchoolPinKey === session.id ? null : session.id
                                )
                              }
                              className="font-sans font-semibold underline cursor-pointer"
                            >
                              {revealedSchoolPinKey === session.id ? 'Ocultar' : 'Mostrar'}
                            </button>
                          </div>
                        </div>

                        <div
                          className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#E5E7EB]/80 dark:border-[#1A314D]"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="text-[11.5px] font-bold min-w-0 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 tabular-nums">
                            <span className="text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
                              {attendanceSummary.attendingCount} / {attendanceSummary.total} asistentes
                            </span>
                            {hasAbsences && (
                              <span className="text-[#8B5CF6] whitespace-nowrap">
                                · {attendanceSummary.notifiedAbsencesCount}{' '}
                                {attendanceSummary.notifiedAbsencesCount === 1
                                  ? 'ausencia'
                                  : 'ausencias'}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleToggleSessionHold(session.id)}
                              className={`min-h-[36px] px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer border whitespace-nowrap ${
                                session.holdClassAnyway
                                  ? 'bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229] border-[#B7F229]'
                                  : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
                              }`}
                            >
                              {session.holdClassAnyway ? 'Confirmada' : 'Confirmar'}
                            </button>
                            <button
                              type="button"
                              onClick={() => openRollCallModal(session.id)}
                              className="min-h-[36px] px-3 py-1 rounded-full inline-flex items-center gap-1 bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#B7F229]/25 text-[#0B1A2D] dark:text-slate-200 text-[11px] font-bold border border-[#E5E7EB] dark:border-[#1A314D] cursor-pointer whitespace-nowrap"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Lista</span>
                            </button>
                            <button
                              type="button"
                              aria-label={`Ver detalle de sesión ${session.sessionNumber}`}
                              onClick={() => openSessionDetail(session)}
                              className="w-8 h-8 rounded-full inline-flex items-center justify-center text-[#64748B] dark:text-slate-400 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] cursor-pointer"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            );
          })()}

          {/* CONTENIDO SUBPESTAÑA 2: ALUMNOS (sin contenedor envolvente; plazas mostradas solo en la pestaña) */}
          {effectiveGroupTab === 'students' && (
            <div className="space-y-3">
              <div className="flex items-center justify-end gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setAbsenceStudentName(selectedGroupDetail.students[0] || '');
                    setAbsenceTargetSessionId(selectedGroupDetail.sessions?.[0]?.id || '');
                    setIsReportAbsenceModalOpen(true);
                  }}
                  className="min-h-[40px] px-4 py-2 rounded-full bg-[#8B5CF6]/12 hover:bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 text-[#0B1A2D] dark:text-white font-bold text-xs transition cursor-pointer flex items-center gap-1.5"
                >
                  <UserMinus className="w-3.5 h-3.5 text-[#8B5CF6]" />
                  <span>Registrar ausencia</span>
                </button>
              </div>

              <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] text-xs">
                {selectedGroupDetail.students.map((studentName, idx) => {
                  const customerMatch = customers.find(
                    (c) => c.name.toLowerCase() === studentName.toLowerCase()
                  );
                  const studentRecord = studentsList.find(
                    (s) => s.name.toLowerCase() === studentName.toLowerCase()
                  );
                  const individualNotes = studentRecord?.individualNotes || [];
                  const latestNote = individualNotes[0]?.text || studentRecord?.notes;
                  const isEditingNote = editingStudentNoteName === studentName;

                  return (
                    <div key={idx} className="py-3.5 sm:py-4 space-y-2.5 group">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => navigateToPlayerProfile(studentName, 'academy')}
                          className="flex items-center gap-3 text-left cursor-pointer transition min-w-0"
                          title="Ver Perfil de Usuario en CRM"
                        >
                          <SchoolStudentAvatar
                            name={studentName}
                            src={customerMatch?.avatarUrl || studentRecord?.avatarUrl}
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-[#0B1A2D] dark:text-white group-hover:text-[#8B5CF6] dark:group-hover:text-[#B7F229] transition flex items-center gap-1.5 flex-wrap">
                              <span className="break-words">{studentName}</span>
                              {individualNotes.length > 0 && (
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#0B1A2D]/8 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] tabular-nums shrink-0">
                                  {individualNotes.length} nota{individualNotes.length > 1 ? 's' : ''}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[#64748B] dark:text-slate-400 flex flex-wrap items-baseline gap-x-1 gap-y-0.5 [word-spacing:0.08em]">
                              <span>
                                {customerMatch?.isMember
                                  ? `${getMemberRoleLabel(studentName)} oficial`
                                  : isFemalePlayerName(studentName)
                                    ? 'Alumna regular'
                                    : 'Alumno regular'}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-baseline gap-1">
                                <span>Nivel</span>{' '}
                                <span className="tabular-nums">
                                  {formatLevelEs(customerMatch?.level ?? studentRecord?.level ?? 3.5)}
                                </span>
                              </span>
                              {!isSingleClass && studentRecord && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums">{studentRecord.attendancesCount} asistencias</span>
                                </>
                              )}
                            </div>
                          </div>
                        </button>

                        <div className="flex items-center gap-2 flex-wrap sm:justify-end">
                          {isSingleClass &&
                          allSessionAbsences.some(
                            (ab) => ab.studentName.toLowerCase() === studentName.toLowerCase()
                          ) ? (
                            <span className="text-[10px] font-bold text-[#0B1A2D] dark:text-white bg-[#8B5CF6]/15 px-2.5 py-1 rounded-full whitespace-nowrap">
                              Ausencia notificada
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-[#0B1A2D] dark:text-[#B7F229] bg-[#B7F229]/25 dark:bg-[#B7F229]/15 px-2.5 py-1 rounded-full whitespace-nowrap">
                              {isSingleClass ? 'Plaza confirmada' : t('school.studentPaid', 'Al Día')}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              if (isEditingNote) {
                                setEditingStudentNoteName(null);
                                setStudentNoteDraft('');
                              } else {
                                setEditingStudentNoteName(studentName);
                                setStudentNoteDraft('');
                              }
                            }}
                            className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold transition flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          >
                            <FileText className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                            <span>Nota individual</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAbsenceStudentName(studentName);
                              setAbsenceTargetSessionId(selectedGroupDetail.sessions?.[0]?.id || '');
                              setIsReportAbsenceModalOpen(true);
                            }}
                            className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#8B5CF6]/12 hover:bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 text-[#0B1A2D] dark:text-white text-[11px] font-bold transition cursor-pointer whitespace-nowrap"
                          >
                            Avisar ausencia
                          </button>
                          <button
                            type="button"
                            onClick={() => navigateToPlayerProfile(studentName, 'academy')}
                            className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold transition flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          >
                            <span>Perfil</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {latestNote && !isEditingNote && (
                        <div className="pl-12 text-[11px] text-[#64748B] dark:text-slate-300">
                          <span className="font-bold text-[#0B1A2D] dark:text-white">Última nota: </span>
                          {latestNote}
                        </div>
                      )}

                      {isEditingNote && (
                        <div className="pl-0 sm:pl-12 pt-1 space-y-2.5">
                          {individualNotes.length > 0 && (
                            <div className="space-y-1.5">
                              {individualNotes.map((entry) => (
                                <div
                                  key={entry.id}
                                  className="px-3 py-2 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] flex items-start justify-between gap-2"
                                >
                                  <span className="text-[#0B1A2D] dark:text-slate-200">{entry.text}</span>
                                  <span className="text-[10px] text-[#64748B] dark:text-slate-400 shrink-0 tabular-nums">
                                    {entry.date}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              value={studentNoteDraft}
                              onChange={(e) => setStudentNoteDraft(e.target.value)}
                              placeholder={`Escribe una nota individual para ${studentName}...`}
                              className={`${ADMIN_INPUT_CLASS} flex-1`}
                            />
                            <button
                              type="button"
                              disabled={!studentNoteDraft.trim()}
                              onClick={() => handleSaveStudentIndividualNote(studentName, studentNoteDraft)}
                              className="min-h-[40px] px-4 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-[11px] transition cursor-pointer whitespace-nowrap disabled:opacity-45 shrink-0"
                            >
                              Guardar nota
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {selectedGroupDetail.waitingList.length > 0 && (
                <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-2">
                  <span className="text-xs font-bold text-[#8B5CF6] flex items-center gap-1.5 tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    {t('school.waitingListCount', 'En Lista de Espera')} ({selectedGroupDetail.waitingList.length})
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {selectedGroupDetail.waitingList.map((waitStudent, wIdx) => (
                      <div
                        key={wIdx}
                        className="px-3 py-1.5 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-xs flex items-center gap-2"
                      >
                        <span>{waitStudent}</span>
                        <button
                          type="button"
                          onClick={() =>
                            triggerDemoToast(
                              'Alumno Admitido',
                              `${waitStudent} ha sido incorporado al grupo.`,
                              'success'
                            )
                          }
                          className="text-[10px] font-bold uppercase text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
                        >
                          Admitir
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* CONTENIDO SUBPESTAÑA 3: AVISOS Y COMUNICADOS DEL CLUB */}
          {effectiveGroupTab === 'notices' && (
            <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-6 shadow-xs space-y-4`}>
              <div className="flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#1A314D] pb-3 gap-3">
                <div>
                  <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                    Historial de avisos
                  </h3>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    {isSingleClass
                      ? 'Mensajes enviados a los alumnos apuntados sobre pista o material'
                      : 'Mensajes enviados a los alumnos sobre cambios de pista, material o convocatorias'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setClubNoticeTitle(`Aviso sobre ${selectedGroupDetail.name}`);
                    setClubNoticeMessage(
                      isSingleClass
                        ? 'Recordatorio importante para los alumnos apuntados a esta clase: '
                        : 'Recordatorio importante para el alumnado: '
                    );
                    setIsClubNoticeModalOpen(true);
                  }}
                  className="min-h-[40px] px-4 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs transition flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Enviar aviso</span>
                </button>
              </div>

              <div className="space-y-3">
                {allSessionAbsences.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#8B5CF6]">
                      Ausencias notificadas ({allSessionAbsences.length})
                    </div>
                    {allSessionAbsences.map((ab) => (
                      <div
                        key={ab.id}
                        className="p-4 rounded-2xl bg-[#8B5CF6]/8 dark:bg-[#8B5CF6]/15 border border-[#8B5CF6]/25 space-y-1 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-[#0B1A2D] dark:text-white">
                            {ab.studentName} · Sesión #{ab.sessionNumber}
                          </span>
                          <span className="text-[10.5px] font-semibold tabular-nums text-[#64748B] dark:text-slate-300">
                            {ab.sessionDate} · {ab.notifiedAt}
                          </span>
                        </div>
                        <p className="text-[#64748B] dark:text-slate-200 leading-relaxed">
                          {ab.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {(selectedGroupDetail.clubNotices || []).length > 0 ? (
                  (selectedGroupDetail.clubNotices || []).map((notice) => (
                    <div
                      key={notice.id}
                      className="p-4 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#0B1A2D] dark:text-white">{notice.title}</span>
                        <span className="text-[10px] tabular-nums text-[#64748B] dark:text-slate-400">
                          {notice.date} · Vía {notice.channel.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-[#64748B] dark:text-slate-300 leading-relaxed">{notice.message}</p>
                    </div>
                  ))
                ) : allSessionAbsences.length === 0 ? (
                  <div className="text-center py-8 text-[#64748B] dark:text-slate-400 text-xs">
                    {isSingleClass
                      ? 'No se han emitido avisos para esta clase todavía.'
                      : 'No se han emitido avisos todavía.'}
                  </div>
                ) : null}
              </div>
            </div>
          )}
        </div>
        );
      })() : selectedCoachDetail ? (
        /* =====================================================================
           DETALLE / PERFIL DEL PROFESOR (CON CALENDARIO Y CONTROL DE PAGOS)
           ===================================================================== */
        <div className="space-y-5">
          <AdminCollapsibleTitle
            variant="detalle"
            eyebrow={isFemalePlayerName(selectedCoachDetail.name) ? 'Profesoras' : 'Profesores'}
            title={selectedCoachDetail.name}
            compactTitle={selectedCoachDetail.name}
            onBack={closeCoachDetail}
            badge={
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 inline-flex items-center gap-1 ${
                  selectedCoachDetail.paymentStatus === 'paid'
                    ? 'bg-[#B7F229] text-[#0B1A2D]'
                    : 'bg-[#8B5CF6]/15 text-[#0B1A2D] dark:bg-[#8B5CF6]/20 dark:text-white border border-[#8B5CF6]/30'
                }`}
              >
                {selectedCoachDetail.paymentStatus === 'paid' ? <Check className="w-3 h-3" /> : <Clock className="w-3 h-3 text-[#8B5CF6]" />}
                {selectedCoachDetail.paymentStatus === 'paid' ? 'Honorarios al Día' : 'Pendiente de Liquidar'}
              </span>
            }
            rightSlot={
              <button
                type="button"
                onClick={() => handleOpenCoachPayment(selectedCoachDetail)}
                className="min-h-[40px] px-4 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs transition flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <DollarSign className="w-4 h-4" />
                <span>Registrar Liquidación</span>
              </button>
            }
          />

          <div className={`${ADMIN_CARD_CLASS} p-5 sm:p-6 shadow-xs space-y-6`}>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <img
                src={selectedCoachDetail.photoUrl}
                alt={selectedCoachDetail.name}
                className="w-20 h-20 rounded-2xl object-cover ring-2 ring-[#E5E7EB] dark:ring-[#1A314D]"
              />
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#0B1A2D] dark:text-[#B7F229] bg-[#B7F229]/25 dark:bg-[#B7F229]/15 px-2.5 py-0.5 rounded-md inline-block">
                  {selectedCoachDetail.roleTitle}
                </span>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  {selectedCoachDetail.certification}
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B] dark:text-slate-400 pt-1">
                  <span className="flex items-center gap-1 tabular-nums">
                    <Phone className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                    {selectedCoachDetail.phone}
                  </span>
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                    {selectedCoachDetail.email}
                  </span>
                </div>
              </div>
            </div>

            <AdminKPIStrip
              density="compact"
              items={[
                {
                  label: 'Tarifa hora',
                  value: formatEuro(selectedCoachDetail.hourlyRate),
                  hint: 'Base docencia',
                  icon: Euro,
                },
                {
                  label: 'Horas semanales',
                  value: `${selectedCoachDetail.weeklyHours}h`,
                  hint: 'Carga asignada',
                  icon: Clock,
                },
                {
                  label: 'Honorarios',
                  value: formatEuro(
                    selectedCoachDetail.accumulatedFees ||
                      selectedCoachDetail.weeklyHours * selectedCoachDetail.hourlyRate
                  ),
                  hint: 'Acumulados',
                  icon: Wallet,
                },
                {
                  label: 'Valoración',
                  value: `${formatNumberEs(selectedCoachDetail.rating, 1)} ★`,
                  hint: `${selectedCoachDetail.reviewsCount} reseñas`,
                  icon: Award,
                  accent: true,
                },
              ]}
            />

            <div className="space-y-3 pt-4 border-t border-[#E5E7EB] dark:border-[#1A314D]">
              <h3 className="font-bold text-sm text-[#0B1A2D] dark:text-white">
                Cursos y Clases a su Cargo
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {groups
                  .filter((g) => g.coachName === selectedCoachDetail.name)
                  .map((grp) => (
                    <div
                      key={grp.id}
                      onClick={() => {
                        openGroupDetail(grp);
                        setSelectedCoachDetail(null);
                      }}
                      className="p-4 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] hover:border-[#0B1A2D]/30 dark:hover:border-[#B7F229]/50 transition cursor-pointer flex items-center justify-between group"
                    >
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#B7F229]">
                          {grp.type === 'single_class' ? 'Clase suelta' : grp.type === 'group' ? 'Grupo' : 'Curso'}
                        </div>
                        <div className="text-xs font-bold text-[#0B1A2D] dark:text-white group-hover:text-[#8B5CF6] dark:group-hover:text-[#B7F229] transition break-words">
                          {grp.name}
                        </div>
                        <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                          {grp.type === 'single_class' ? getSingleClassDisplayInfo(grp).fullDateTime : grp.schedule} · {grp.courtName} · {grp.students.length} alumnos
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                    </div>
                  ))}
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#E5E7EB] dark:border-[#1A314D]">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="font-bold text-sm text-[#0B1A2D] dark:text-white">
                  Calendario de Sesiones Programadas
                </h3>
                <span className="text-xs text-[#64748B] dark:text-slate-400">Sesiones asignadas en la academia</span>
              </div>

              <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden text-xs">
                {/* Móvil: Tarjetas de sesiones del profesor */}
                <div className="md:hidden divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
                  {groups
                    .filter((g) => g.coachName === selectedCoachDetail.name)
                    .flatMap((g) => (g.sessions || []).slice(0, 5))
                    .map((sess, sIdx) => (
                      <div key={sIdx} className="p-3.5 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-white">
                            {sess.date} · {sess.time}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#B7F229]/25 text-[#0B1A2D] dark:bg-[#B7F229]/15 dark:text-[#B7F229] shrink-0">
                            Confirmada
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-semibold text-[#0B1A2D] dark:text-slate-200">{sess.dayOfWeek}</span>
                          <span className="text-[#0B1A2D] dark:text-[#B7F229] font-bold">{sess.courtName}</span>
                        </div>
                        <p className="text-[11px] text-[#64748B] dark:text-slate-400 leading-snug break-words">
                          {sess.topic}
                        </p>
                      </div>
                    ))}
                </div>

                {/* Escritorio: Tabla */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-400 font-bold border-b border-[#E5E7EB] dark:border-[#1A314D] text-[10px] uppercase">
                      <tr>
                        <th className="py-2.5 px-3">Fecha</th>
                        <th className="py-2.5 px-3">Horario</th>
                        <th className="py-2.5 px-3">Día</th>
                        <th className="py-2.5 px-3">Pista</th>
                        <th className="py-2.5 px-3">Tema Técnico</th>
                        <th className="py-2.5 px-3 text-right">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] font-medium">
                      {groups
                        .filter((g) => g.coachName === selectedCoachDetail.name)
                        .flatMap((g) => (g.sessions || []).slice(0, 5))
                        .map((sess, sIdx) => (
                          <tr key={sIdx} className="hover:bg-[#F5F7F8] dark:hover:bg-white/[0.03]">
                            <td className="py-2.5 px-3 tabular-nums font-bold text-[#0B1A2D] dark:text-white">{sess.date}</td>
                            <td className="py-2.5 px-3 tabular-nums text-[#64748B] dark:text-slate-300">{sess.time}</td>
                            <td className="py-2.5 px-3 font-bold text-[#0B1A2D] dark:text-white">{sess.dayOfWeek}</td>
                            <td className="py-2.5 px-3 text-[#0B1A2D] dark:text-[#B7F229] font-bold">{sess.courtName}</td>
                            <td className="py-2.5 px-3 text-[#64748B] dark:text-slate-400 max-w-xs line-clamp-2 break-words">{sess.topic}</td>
                            <td className="py-2.5 px-3 text-right">
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#B7F229]/25 text-[#0B1A2D] dark:bg-[#B7F229]/15 dark:text-[#B7F229]">
                                Confirmada
                              </span>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#E5E7EB] dark:border-[#1A314D]">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <h3 className="font-bold text-sm text-[#0B1A2D] dark:text-white">
                    Historial de Liquidaciones y Pagos
                  </h3>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">Registro contable de transferencias y pagos devengados</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenCoachPayment(selectedCoachDetail)}
                  className="min-h-[40px] px-4 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs transition flex items-center gap-1.5 cursor-pointer"
                >
                  <DollarSign className="w-3.5 h-3.5" />
                  <span>Abonar Liquidación</span>
                </button>
              </div>

              <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden text-xs">
                {/* Móvil: Tarjetas de historial de pagos */}
                <div className="md:hidden divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
                  {(selectedCoachDetail.paymentHistory || []).map((pay) => (
                    <div key={pay.id} className="p-3.5 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-bold text-[#0B1A2D] dark:text-white leading-snug break-words">
                          {pay.concept}
                        </div>
                        <span className="tabular-nums font-extrabold text-[#0B1A2D] dark:text-[#B7F229] shrink-0">
                          {formatEuro(pay.amount)}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                        <span>{pay.date} · {pay.method}</span>
                        <span>Ref. {pay.reference}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Escritorio: Tabla */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-400 font-bold border-b border-[#E5E7EB] dark:border-[#1A314D] text-[10px] uppercase">
                      <tr>
                        <th className="py-2.5 px-3">Fecha</th>
                        <th className="py-2.5 px-3">Concepto</th>
                        <th className="py-2.5 px-3">Método</th>
                        <th className="py-2.5 px-3">Referencia</th>
                        <th className="py-2.5 px-3 text-right">Importe Abonado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] font-medium">
                      {(selectedCoachDetail.paymentHistory || []).map((pay) => (
                        <tr key={pay.id} className="hover:bg-[#F5F7F8] dark:hover:bg-white/[0.03]">
                          <td className="py-2.5 px-3 tabular-nums font-bold text-[#0B1A2D] dark:text-white">{pay.date}</td>
                          <td className="py-2.5 px-3 text-[#0B1A2D] dark:text-slate-200">{pay.concept}</td>
                          <td className="py-2.5 px-3 text-[#64748B] dark:text-slate-400">{pay.method}</td>
                          <td className="py-2.5 px-3 tabular-nums text-[11px] text-[#64748B] dark:text-slate-400">{pay.reference}</td>
                          <td className="py-2.5 px-3 text-right tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                            {formatEuro(pay.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* =====================================================================
           VISTA PRINCIPAL: CURSOS, CLASES, ALUMNOS Y PROFESORES
           ===================================================================== */
        <>
          <AdminSectionHeader
            title="Escuela"
            allowAllVenues={true}
            rightSlot={
              <div className="relative shrink-0" ref={actionMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsActionMenuOpen((prev) => !prev)}
                  className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
                  title="Añadir curso, clase suelta, alumno o profesor"
                  aria-label="Añadir curso, clase suelta, alumno o profesor"
                  aria-expanded={isActionMenuOpen}
                >
                  <Plus className="w-5 h-5 stroke-[2.5]" />
                </button>

                {isActionMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-xl p-1.5 z-40">
                    <button
                      type="button"
                      onClick={() => {
                        setIsActionMenuOpen(false);
                        setEditingGroup(null);
                        setIsNewGroupModalOpen(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-[14px] text-left text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] dark:hover:text-[#B7F229] flex items-center gap-2.5 transition cursor-pointer"
                    >
                      <span>Nuevo Curso</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsActionMenuOpen(false);
                        setEditingSingleClass(null);
                        setClassFormData({
                          name: '',
                          date: getUpcomingWeekdayIso(6),
                          schedule: '11:00 - 12:30',
                          levelCategory: 'Nivel Abierto (3,00+)',
                          coachName: coaches[0]?.name || 'Mateo Varela',
                          courtName: courts[1]?.name || 'Pista 2 Panorámica',
                          memberFee: 18.0,
                          nonMemberFee: 24.0,
                          maxStudents: 4,
                          notes: '',
                          publishedAsOpen: true,
                        });
                        setIsNewClassModalOpen(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-[14px] text-left text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] dark:hover:text-[#B7F229] flex items-center gap-2.5 transition cursor-pointer"
                    >
                      <span>Nueva Clase Suelta</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsActionMenuOpen(false);
                        setIsNewStudentModalOpen(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-[14px] text-left text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] dark:hover:text-[#B7F229] flex items-center gap-2.5 transition cursor-pointer"
                    >
                      <span>Nuevo Alumno</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsActionMenuOpen(false);
                        setIsNewCoachModalOpen(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-[14px] text-left text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] dark:hover:text-[#B7F229] flex items-center gap-2.5 transition cursor-pointer"
                    >
                      <span>Nuevo Profesor</span>
                    </button>
                  </div>
                )}
              </div>
            }
          />

          <AdminKPIStrip
            mobileColumns={3}
            items={[
              {
                label: 'Cursos',
                value: venueScopedCourses.length,
                hint: isAllVenues ? 'Todas las sedes' : realVenues.find((v) => v.id === effectiveVenueId)?.shortName || 'Sede activa',
                icon: GraduationCap,
              },
              {
                label: 'Alumnos',
                value: venueScopedStudents.length,
                hint: `${freeCourseSpotsCount} ${freeCourseSpotsCount === 1 ? 'plaza libre' : 'plazas libres'}`,
                icon: Users,
                accent: true,
              },
              {
                label: 'Profesores',
                value: venueScopedCoaches.length,
                hint: 'Equipo técnico',
                icon: UserCheck,
              },
            ]}
          />

          {/* Buscador y Segmented Control Unificado */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Buscar nombre, profe o pista"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={ADMIN_SEARCH_INPUT_CLASS}
              />
            </div>

            <AdminHorizontalScroll
              fadeSurface="page"
              bleedOnMobile
              activeKey={activeMainTab}
              trackClassName="flex items-center gap-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeMainTab === 'courses'}
                onClick={() => setActiveMainTab('courses')}
                className={`${ADMIN_CHIP_BASE} ${
                  activeMainTab === 'courses' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                }`}
              >
                {t('school.tabs.courses', 'Cursos')}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeMainTab === 'classes'}
                onClick={() => setActiveMainTab('classes')}
                className={`${ADMIN_CHIP_BASE} ${
                  activeMainTab === 'classes' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                }`}
              >
                {t('school.tabs.classes', 'Clases')}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeMainTab === 'students'}
                onClick={() => setActiveMainTab('students')}
                className={`${ADMIN_CHIP_BASE} ${
                  activeMainTab === 'students' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                }`}
              >
                {t('school.tabs.students', 'Alumnos')}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeMainTab === 'coaches'}
                onClick={() => setActiveMainTab('coaches')}
                className={`${ADMIN_CHIP_BASE} ${
                  activeMainTab === 'coaches' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                }`}
              >
                {t('school.tabs.coaches', 'Profesores')}
              </button>
            </AdminHorizontalScroll>
          </div>

          {/* =====================================================================
              PESTAÑA: CURSOS Y CLASES
              ===================================================================== */}
          {(activeMainTab === 'courses' || activeMainTab === 'classes') && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 mb-8">
              {filteredGroups.map((group) => {
                const isFull = group.currentStudents >= group.maxStudents;
                const openSpots = Math.max(0, group.maxStudents - group.currentStudents);
                const isSingleClass = group.type === 'single_class';
                const courseTypeLabel =
                  group.type === 'group'
                    ? 'Grupo'
                    : group.type === 'course_quarterly'
                    ? 'Trimestral'
                    : group.type === 'course_monthly'
                    ? 'Mensual'
                    : 'Clase suelta';

                return (
                  <div
                    key={group.id}
                    className={`${ADMIN_CARD_CLASS} p-5 sm:p-6 shadow-2xs hover:border-[#0B1A2D]/25 dark:hover:border-white/20 transition flex flex-col justify-between gap-4`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#64748B] dark:text-slate-400 flex-wrap">
                            <span className="text-[#0B1A2D] dark:text-[#B7F229] font-bold">
                              {courseTypeLabel}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="whitespace-nowrap [word-spacing:0.08em]">{normalizeSchoolLevelLabel(group.levelCategory)}</span>
                            {isMultiVenueActive && isAllVenues && getVenueLabelByCourtName(group.courtName, group.venueId) && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap shrink-0">
                                <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                                <span>{getVenueLabelByCourtName(group.courtName, group.venueId)}</span>
                              </span>
                            )}
                          </div>
                          <h2
                            onClick={() => openGroupDetail(group)}
                            className="text-base sm:text-[17px] font-bold text-[#0B1A2D] dark:text-white leading-snug hover:text-[#8B5CF6] dark:hover:text-[#B7F229] cursor-pointer transition"
                          >
                            {group.name}
                          </h2>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-lg font-extrabold tabular-nums text-[#0B1A2D] dark:text-white leading-none whitespace-nowrap">
                            {formatEuro(group.memberFee)}
                          </div>
                          <div className="text-xs sm:text-[13px] text-[#64748B] dark:text-slate-400 tabular-nums mt-1.5 whitespace-nowrap">
                            Socio · {formatEuro(group.nonMemberFee)} ext.
                          </div>
                        </div>
                      </div>

                      {isSingleClass ? (
                        (() => {
                          const singleInfo = getSingleClassDisplayInfo(group);
                          return (
                            <div className="py-3 border-y border-[#E5E7EB] dark:border-[#1A314D] space-y-2 text-xs">
                              <div className="flex items-start gap-2 font-semibold text-[#0B1A2D] dark:text-slate-100">
                                <CalendarDays className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
                                <span className="tabular-nums leading-snug break-words">
                                  {singleInfo.fullDateTime}
                                </span>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div className="flex items-center gap-2 min-w-0 font-semibold text-[#0B1A2D] dark:text-slate-200">
                                  <GraduationCap className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                                  <span className="truncate">{group.coachName}</span>
                                </div>
                                <div className="flex items-center gap-2 min-w-0 font-medium text-[#64748B] dark:text-slate-300">
                                  <MapPin className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                                  <span className="truncate">{group.courtName}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })()
                      ) : (
                        <div className="py-3 border-y border-[#E5E7EB] dark:border-[#1A314D] grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                          <div className="flex items-center gap-2 min-w-0 font-semibold text-[#0B1A2D] dark:text-slate-200">
                            <GraduationCap className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                            <span className="truncate">{group.coachName}</span>
                          </div>
                          <div className="flex items-center gap-2 min-w-0 font-medium text-[#64748B] dark:text-slate-300">
                            <Clock className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                            <span className="truncate tabular-nums">{group.schedule}</span>
                          </div>
                          <div className="flex items-center gap-2 min-w-0 font-medium text-[#64748B] dark:text-slate-300">
                            <MapPin className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                            <span className="truncate">{group.courtName}</span>
                          </div>
                        </div>
                      )}

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#64748B] dark:text-slate-400 font-medium tabular-nums">
                            Alumnos: <strong className="text-[#0B1A2D] dark:text-white">{group.currentStudents}</strong>/{group.maxStudents}
                          </span>
                          <span
                            className={`text-[11px] font-bold tabular-nums ${
                              openSpots > 0
                                ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                                : 'text-[#64748B] dark:text-slate-500'
                            }`}
                          >
                            {openSpots > 0
                              ? `${openSpots} ${openSpots === 1 ? 'plaza libre' : 'plazas libres'}`
                              : 'Completo'}
                          </span>
                        </div>

                        <div className="w-full h-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isFull ? 'bg-[#0B1A2D] dark:bg-slate-400' : 'bg-[#B7F229]'
                            }`}
                            style={{ width: `${Math.min(100, (group.currentStudents / Math.max(1, group.maxStudents)) * 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 pt-1">
                      {openSpots > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenNotifyGroupForClass(group)}
                            className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 font-semibold text-[11px] flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                            title="Convocatoria instantánea a grupos de jugadores"
                          >
                            <Megaphone className="w-3 h-3 text-[#0B1A2D] dark:text-[#B7F229]" />
                            <span>Notificar Grupo</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmPublishClass(group)}
                            className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] text-[#64748B] dark:text-slate-300 font-semibold text-[11px] flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                            title="Ofertar hueco a jugadores externos"
                          >
                            <Bell className="w-3 h-3" />
                            <span>{group.publishedAsOpen ? t('school.publishedSpots', 'Plaza Publicada') : t('school.publishSpots', 'Publicar')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setInviteModalGroup(group)}
                            className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] text-[#64748B] dark:text-slate-300 font-semibold text-[11px] flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                            title="Invitar a socios registrados"
                          >
                            <UserPlus className="w-3 h-3" />
                            <span>{t('school.inviteToCover', 'Invitar')}</span>
                          </button>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditGroupOrCourse(group)}
                            className="w-11 h-11 rounded-full inline-flex items-center justify-center shrink-0 bg-[#F5F7F8] hover:bg-[#E5E7EB]/60 dark:bg-[#071220] dark:hover:bg-[#132A45] text-[#64748B] dark:text-slate-300 transition cursor-pointer"
                            title={isSingleClass ? 'Editar clase' : group.type === 'group' ? 'Editar grupo' : 'Editar curso'}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteGroup(group)}
                            className="w-11 h-11 rounded-full inline-flex items-center justify-center shrink-0 bg-[#F5F7F8] hover:bg-[#E5E7EB]/60 dark:bg-[#071220] dark:hover:bg-[#132A45] text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition cursor-pointer"
                            title="Eliminar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => openGroupDetail(group)}
                          className="min-h-[44px] px-4 py-2 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] hover:bg-[#132A45] dark:hover:brightness-95 text-white dark:text-[#0B1A2D] font-bold text-xs transition flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                          title={`Ver detalles de ${isSingleClass ? 'la clase suelta' : group.type === 'group' ? 'este grupo' : 'este curso'}`}
                        >
                          <span>{isSingleClass ? 'Ver Clase' : group.type === 'group' ? 'Ver Grupo' : 'Ver Curso'}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-[#B7F229] dark:text-[#0B1A2D]" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* =====================================================================
              PESTAÑA: LISTA DE ALUMNOS (FILTRABLE CURSO VS CLASES SUELTAS)
              ===================================================================== */}
          {activeMainTab === 'students' && (
            <div className="space-y-4 mb-8">
              <AdminHorizontalScroll fadeSurface="page" bleedOnMobile activeKey={studentFilter} trackClassName="flex items-center gap-2">
                <button
                  type="button"
                  aria-pressed={studentFilter === 'all'}
                  onClick={() => setStudentFilter('all')}
                  className={`${ADMIN_CHIP_BASE} ${
                    studentFilter === 'all' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  {t('school.filterAllStudents', 'Todos los Alumnos')} ({venueScopedStudents.length})
                </button>
                <button
                  type="button"
                  aria-pressed={studentFilter === 'regular'}
                  onClick={() => setStudentFilter('regular')}
                  className={`${ADMIN_CHIP_BASE} ${
                    studentFilter === 'regular' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  {t('school.filterGroupStudents', 'Alumnos en Cursos')}
                </button>
                <button
                  type="button"
                  aria-pressed={studentFilter === 'single'}
                  onClick={() => setStudentFilter('single')}
                  className={`${ADMIN_CHIP_BASE} ${
                    studentFilter === 'single' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  {t('school.filterSingleStudents', 'Alumnos Clases Sueltas')}
                </button>
              </AdminHorizontalScroll>

              <div className={`${ADMIN_CARD_CLASS} overflow-hidden shadow-xs`}>
                {/* Móvil: Tarjetas de alumnos */}
                <div className="md:hidden divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
                  {filteredStudents.map((st) => {
                    const studentCustomer = customers.find(
                      (c) =>
                        c.name.toLowerCase() === st.name.toLowerCase() ||
                        c.email.toLowerCase() === st.email.toLowerCase()
                    );
                    const avatarUrl = st.avatarUrl || studentCustomer?.avatarUrl;

                    return (
                      <div key={st.id} className="p-4 space-y-3 text-xs">
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => navigateToPlayerProfile(st.name, 'academy')}
                            className="flex items-center gap-3 text-left min-w-0 cursor-pointer"
                          >
                            <SchoolStudentAvatar name={st.name} src={avatarUrl} />
                            <div className="min-w-0">
                              <div className="font-bold text-sm text-[#0B1A2D] dark:text-white break-words">
                                {st.name}
                              </div>
                              <div className="text-[11px] text-[#64748B] dark:text-slate-400 flex flex-wrap items-baseline gap-x-1 gap-y-0.5 [word-spacing:0.08em]">
                                <span className="inline-flex items-baseline gap-1">
                                  <span>Nivel</span>{' '}
                                  <span className="tabular-nums">{formatLevelEs(st.level)}</span>
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">{st.attendancesCount} sesiones</span>
                              </div>
                            </div>
                          </button>
                          {st.paymentStatus === 'paid' ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#B7F229]/25 text-[#0B1A2D] dark:bg-[#B7F229]/15 dark:text-[#B7F229] shrink-0 inline-flex items-center gap-1">
                              <Check className="w-3 h-3" />
                              {t('school.studentPaid', 'Al Día')}
                            </span>
                          ) : st.paymentStatus === 'pending' ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#8B5CF6]/15 text-[#0B1A2D] dark:bg-[#8B5CF6]/20 dark:text-white border border-[#8B5CF6]/30 shrink-0 inline-flex items-center gap-1">
                              <Clock className="w-3 h-3 text-[#8B5CF6]" />
                              {t('school.studentPending', 'Cuota Pendiente')}
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D] shrink-0">
                              {isFemalePlayerName(st.name) ? 'Becada' : 'Becado'}
                            </span>
                          )}
                        </div>

                        <div className="text-[11px] text-[#64748B] dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-[#0B1A2D] dark:text-slate-200">{st.groupName}</span>
                          <span>· {st.type === 'regular' ? 'Curso Regular' : 'Clase Suelta'}</span>
                          {isMultiVenueActive && isAllVenues && (() => {
                            const matchedGroup = groups.find((g) => g.name.toLowerCase() === st.groupName.toLowerCase() || g.students.includes(st.name));
                            const vLabel = getVenueLabelByCourtName(matchedGroup?.courtName, matchedGroup?.venueId);
                            return vLabel ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap shrink-0">
                                <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                                <span>{vLabel}</span>
                              </span>
                            ) : null;
                          })()}
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveStudentNotesModal(st.name);
                                setStudentNoteDraft('');
                              }}
                              className="min-h-[34px] px-3 py-1 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold text-[#0B1A2D] dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                              <span>Notas ({st.individualNotes?.length || 0})</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                triggerDemoToast(
                                  'Contacto WhatsApp',
                                  `Enviando mensaje a ${st.name} (${st.phone}).`,
                                  'info'
                                )
                              }
                              className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-[#B7F229] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] cursor-pointer"
                              title="Contactar"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => navigateToPlayerProfile(st.name, 'academy')}
                            className="min-h-[34px] px-3 py-1 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold text-[#0B1A2D] dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>Perfil</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Escritorio: Tabla */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs text-[#0B1A2D] dark:text-slate-200">
                    <thead className="bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-400 font-bold border-b border-[#E5E7EB] dark:border-[#1A314D] text-[11px] uppercase tracking-wider">
                      <tr>
                        <th className="py-3 px-4">Alumno</th>
                        <th className="py-3 px-4">Nivel</th>
                        <th className="py-3 px-4">Modalidad & Curso</th>
                        <th className="py-3 px-4">Estado Cuota</th>
                        <th className="py-3 px-4">Asistencias</th>
                        <th className="py-3 px-4 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] font-medium">
                      {filteredStudents.map((st) => {
                        const studentCustomer = customers.find(
                          (c) =>
                            c.name.toLowerCase() === st.name.toLowerCase() ||
                            c.email.toLowerCase() === st.email.toLowerCase()
                        );
                        const avatarUrl = st.avatarUrl || studentCustomer?.avatarUrl;

                        return (
                          <tr
                            key={st.id}
                            className="hover:bg-[#F5F7F8] dark:hover:bg-white/[0.03] transition group"
                          >
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() => navigateToPlayerProfile(st.name, 'academy')}
                                className="flex items-center gap-3 text-left cursor-pointer transition"
                                title="Ver Perfil de Usuario"
                              >
                                <SchoolStudentAvatar name={st.name} src={avatarUrl} />
                                <div>
                                  <div className="font-bold text-[#0B1A2D] dark:text-white group-hover:text-[#8B5CF6] dark:group-hover:text-[#B7F229] transition">
                                    {st.name}
                                  </div>
                                  <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">{st.phone}</div>
                                </div>
                              </button>
                            </td>
                            <td className="py-3 px-4">
                              <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                                {formatLevelEs(st.level)}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <div className="text-[#0B1A2D] dark:text-white font-medium">{st.groupName}</div>
                              <div className="text-[10px] text-[#64748B] dark:text-slate-400 flex flex-wrap items-center gap-1.5 mt-0.5">
                                <span>{st.type === 'regular' ? 'Curso Regular' : 'Clase Suelta'}</span>
                                {isMultiVenueActive && isAllVenues && (() => {
                                  const matchedGroup = groups.find((g) => g.name.toLowerCase() === st.groupName.toLowerCase() || g.students.includes(st.name));
                                  const vLabel = getVenueLabelByCourtName(matchedGroup?.courtName, matchedGroup?.venueId);
                                  return vLabel ? (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap shrink-0">
                                      <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                                      <span>{vLabel}</span>
                                    </span>
                                  ) : null;
                                })()}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              {st.paymentStatus === 'paid' ? (
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#B7F229]/25 text-[#0B1A2D] dark:bg-[#B7F229]/15 dark:text-[#B7F229] inline-flex items-center gap-1">
                                  <Check className="w-3 h-3" />
                                  {t('school.studentPaid', 'Al Día')}
                                </span>
                              ) : st.paymentStatus === 'pending' ? (
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#8B5CF6]/15 text-[#0B1A2D] dark:bg-[#8B5CF6]/20 dark:text-white border border-[#8B5CF6]/30 inline-flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-[#8B5CF6]" />
                                  {t('school.studentPending', 'Cuota Pendiente')}
                                </span>
                              ) : (
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]">
                                  {isFemalePlayerName(st.name) ? 'Becada' : 'Becado'}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 tabular-nums font-bold text-[#0B1A2D] dark:text-white">
                              {st.attendancesCount} sesiones
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveStudentNotesModal(st.name);
                                    setStudentNoteDraft('');
                                  }}
                                  className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 text-[11px] font-bold transition flex items-center gap-1 cursor-pointer border border-[#E5E7EB] dark:border-[#1A314D] whitespace-nowrap"
                                  title="Ver y añadir notas individuales"
                                >
                                  <FileText className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                                  <span>Notas ({st.individualNotes?.length || 0})</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => navigateToPlayerProfile(st.name, 'academy')}
                                  className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 text-[11px] font-bold transition flex items-center gap-1 cursor-pointer border border-[#E5E7EB] dark:border-[#1A314D] whitespace-nowrap"
                                  title="Ver Perfil de Usuario"
                                >
                                  <span>Perfil</span>
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    triggerDemoToast(
                                      'Contacto WhatsApp',
                                      `Enviando mensaje a ${st.name} (${st.phone}).`,
                                      'info'
                                    )
                                  }
                                  className="w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0 text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-[#B7F229] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                                  title="Contactar"
                                >
                                  <MessageCircle className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =====================================================================
              PESTAÑA: GESTIÓN DE PROFESORES / ENTRENADORES
              ===================================================================== */}
          {activeMainTab === 'coaches' && (
            <div className="space-y-4 mb-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <AdminHorizontalScroll
                  fadeSurface="page"
                  bleedOnMobile
                  activeKey={coachCalendarView ? 'cal' : 'list'}
                  className="sm:min-w-0 sm:flex-1"
                  trackClassName="flex items-center gap-2"
                >
                  <button
                    type="button"
                    aria-pressed={!coachCalendarView}
                    onClick={() => setCoachCalendarView(false)}
                    className={`${ADMIN_CHIP_BASE} ${
                      !coachCalendarView ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                    }`}
                  >
                    Fichas de Profesores ({venueScopedCoaches.length})
                  </button>
                  <button
                    type="button"
                    aria-pressed={coachCalendarView}
                    onClick={() => setCoachCalendarView(true)}
                    className={`${ADMIN_CHIP_BASE} ${
                      coachCalendarView ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                    }`}
                  >
                    <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                    <span>Calendario General por Profesor</span>
                  </button>
                </AdminHorizontalScroll>

                {coachCalendarView && (
                  <div className="flex items-center gap-2 pr-1">
                    <span className="font-bold text-[#64748B] dark:text-slate-400">Profesor:</span>{' '}
                    <select
                      value={selectedCoachFilter}
                      onChange={(e) => setSelectedCoachFilter(e.target.value)}
                      className="min-h-[40px] px-3.5 py-2 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] font-bold text-[#0B1A2D] dark:text-white"
                    >
                      <option value="all">Todos los Profesores</option>
                      {venueScopedCoaches.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {!coachCalendarView ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
                  {venueScopedCoaches.map((coach) => (
                    <div
                      key={coach.id}
                      className={`${ADMIN_CARD_CLASS} p-5 sm:p-6 shadow-2xs space-y-4 hover:border-[#0B1A2D]/25 dark:hover:border-white/20 transition flex flex-col justify-between`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={coach.photoUrl}
                            alt={coach.name}
                            referrerPolicy="no-referrer"
                            className="w-12 h-12 rounded-2xl object-cover border border-[#E5E7EB] dark:border-[#1A314D] shrink-0"
                          />
                          <div className="min-w-0">
                            <h3 className="font-bold text-sm text-[#0B1A2D] dark:text-white leading-snug break-words">{coach.name}</h3>
                            <p className="text-xs text-[#64748B] dark:text-[#B7F229] font-semibold truncate">
                              {coach.roleTitle}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#64748B] dark:text-slate-400 font-semibold mt-0.5 tabular-nums">
                              <Star className="w-3 h-3 fill-[#B7F229] text-[#0B1A2D] dark:text-[#B7F229]" />
                              <span className="text-[#0B1A2D] dark:text-white">{formatNumberEs(coach.rating, 1)}</span>
                              <span>({coach.reviewsCount})</span>
                              {isMultiVenueActive && isAllVenues && (() => {
                                const assigned = coach.venueIds?.length
                                  ? coach.venueIds
                                  : coach.venueId
                                  ? [coach.venueId]
                                  : [];
                                let vLabel = '';
                                if (assigned.includes('all')) {
                                  vLabel = 'Todas las sedes';
                                } else if (assigned.length > 0) {
                                  vLabel = assigned
                                    .map((vId) => {
                                      const v = realVenues.find((item) => item.id === vId);
                                      return cleanVenueShortName(v?.shortName || v?.name, vId);
                                    })
                                    .filter(Boolean)
                                    .join(' · ');
                                } else {
                                  const matchedGroup = venueScopedGroups.find((g) => g.coachName === coach.name);
                                  vLabel = getVenueLabelByCourtName(matchedGroup?.courtName, matchedGroup?.venueId) || '';
                                }
                                return vLabel ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap shrink-0">
                                    <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                                    <span>{vLabel}</span>
                                  </span>
                                ) : null;
                              })()}
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-[#64748B] dark:text-slate-400 line-clamp-2">
                          {coach.certification}
                        </p>

                        <div className="py-2.5 border-y border-[#E5E7EB] dark:border-[#1A314D] grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <span className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold uppercase block">Tarifa</span>
                            <span className="font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                              {formatEuro(coach.hourlyRate)}/h
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold uppercase block">Carga Semanal</span>
                            <span className="font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                              {coach.weeklyHours}h
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openCoachDetail(coach)}
                          className="flex-1 min-h-[44px] px-4 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:brightness-95 text-white dark:text-[#0B1A2D] font-bold text-xs transition cursor-pointer text-center whitespace-nowrap"
                        >
                          {t('school.coachProfile', 'Ver Perfil y Cursos')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenCoachPayment(coach)}
                          className="w-11 h-11 rounded-full inline-flex items-center justify-center shrink-0 bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold transition cursor-pointer"
                          title="Abonar liquidación"
                        >
                          <DollarSign className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className={`${ADMIN_CARD_CLASS} overflow-hidden shadow-xs`}>
                  <div className="p-4 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                        Agenda de Sesiones de la Escuela {selectedCoachFilter !== 'all' ? `· ${selectedCoachFilter}` : '· Todos los Profesores'}
                      </h3>
                      <p className="text-xs text-[#64748B] dark:text-slate-400">Sesiones asignadas por profesor y pista</p>
                    </div>
                  </div>
                  {/* Móvil: Tarjetas de agenda por profesor */}
                  <div className="md:hidden divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
                    {venueScopedGroups
                      .flatMap((grp) =>
                        (grp.sessions || []).map((s) => ({
                          ...s,
                          groupName: grp.name,
                          groupItem: grp,
                        }))
                      )
                      .filter((sess) =>
                        selectedCoachFilter === 'all' ? true : sess.coachName === selectedCoachFilter
                      )
                      .slice(0, 15)
                      .map((sess, idx) => (
                        <div key={idx} className="p-4 space-y-2 text-xs">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="font-bold text-[#0B1A2D] dark:text-white flex items-center gap-1.5">
                                <GraduationCap className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                                <span>{sess.coachName}</span>
                              </div>
                              <div className="font-bold text-[#0B1A2D] dark:text-[#B7F229] mt-0.5 break-words">
                                {sess.groupName}
                              </div>
                            </div>
                            <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-white shrink-0">
                              {sess.date}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                            {sess.time} · {sess.courtName}
                          </div>
                          <p className="text-[11px] text-[#64748B] dark:text-slate-300 leading-snug break-words">
                            {sess.topic}
                          </p>
                          <div className="pt-1 flex justify-end">
                            <button
                              type="button"
                              onClick={() => openGroupDetail(sess.groupItem)}
                              className="min-h-[34px] px-3 py-1 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold text-[#0B1A2D] dark:text-slate-200 cursor-pointer"
                            >
                              {sess.groupItem.type === 'single_class' ? 'Ver Clase' : 'Ver Curso'}
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>

                  {/* Escritorio: Tabla */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left text-xs text-[#0B1A2D] dark:text-slate-200">
                      <thead className="bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-400 font-bold border-b border-[#E5E7EB] dark:border-[#1A314D] text-[11px] uppercase tracking-wider">
                        <tr>
                          <th className="py-3 px-4">Profesor</th>
                          <th className="py-3 px-4">Fecha & Hora</th>
                          <th className="py-3 px-4">Curso / Clase</th>
                          <th className="py-3 px-4">Pista</th>
                          <th className="py-3 px-4">Tema Pedagógico</th>
                          <th className="py-3 px-4 text-right">Acción</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] font-medium">
                        {venueScopedGroups
                          .flatMap((grp) =>
                            (grp.sessions || []).map((s) => ({
                              ...s,
                              groupName: grp.name,
                              groupItem: grp,
                            }))
                          )
                          .filter((sess) =>
                            selectedCoachFilter === 'all' ? true : sess.coachName === selectedCoachFilter
                          )
                          .slice(0, 15)
                          .map((sess, idx) => (
                            <tr key={idx} className="hover:bg-[#F5F7F8] dark:hover:bg-white/[0.03] transition">
                              <td className="py-3 px-4 font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                                <GraduationCap className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                                <span>{sess.coachName}</span>
                              </td>
                              <td className="py-3 px-4">
                                <div className="tabular-nums font-bold text-[#0B1A2D] dark:text-white">{sess.date}</div>
                                <div className="text-[11px] tabular-nums text-[#64748B] dark:text-slate-400">{sess.time}</div>
                              </td>
                              <td className="py-3 px-4 font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                                {sess.groupName}
                              </td>
                              <td className="py-3 px-4">{sess.courtName}</td>
                              <td className="py-3 px-4 text-[#64748B] dark:text-slate-400 max-w-xs line-clamp-2 break-words">{sess.topic}</td>
                              <td className="py-3 px-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => {
                                    openGroupDetail(sess.groupItem);
                                  }}
                                  className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold transition cursor-pointer"
                                >
                                  {sess.groupItem.type === 'single_class' ? 'Ver Clase' : 'Ver Curso'}
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* =====================================================================
          SHEET: NUEVO / EDITAR GRUPO O CURSO
          ===================================================================== */}
      <AdminFormSheet
        isOpen={isNewGroupModalOpen}
        onClose={() => {
          setIsNewGroupModalOpen(false);
          setEditingGroup(null);
        }}
        title={
          editingGroup
            ? groupFormData.periodicity === 'group'
              ? 'Editar grupo'
              : t('school.modals.editGroupTitle', 'Editar Curso de Escuela')
            : t('school.modals.newGroupTitle', 'Crear Nuevo Curso de Escuela')
        }
        eyebrow={groupFormData.periodicity === 'group' ? 'Escuela · Grupo' : 'Escuela · Cursos'}
        formId="school-group-form"
        summaryLeft={groupFormData.name.trim() || 'Nuevo curso'}
        summaryRight={`${formatEuro(groupFormData.memberFee)}/mes · ${groupFormData.maxStudents} plazas`}
        submitLabel={editingGroup ? 'Guardar Cambios' : 'Crear Curso'}
        maxWidthClass="sm:max-w-xl"
      >
        <form id="school-group-form" onSubmit={handleGroupSubmit} className="space-y-4">
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              {groupFormData.periodicity === 'group' ? 'Nombre del Grupo *' : 'Nombre del Curso *'}
            </label>
            <input
              type="text"
              required
              placeholder="Ej: Iniciación Técnica Adultos Nivel 2,50"
              value={groupFormData.name}
              onChange={(e) => setGroupFormData({ ...groupFormData, name: e.target.value })}
              className={`${ADMIN_INPUT_CLASS} font-bold`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Tipo / Periodicidad
              </label>
              <select
                value={groupFormData.periodicity}
                onChange={(e) =>
                  setGroupFormData({
                    ...groupFormData,
                    periodicity: e.target.value as 'group' | 'course_monthly' | 'course_quarterly',
                  })
                }
                className={ADMIN_INPUT_CLASS}
              >
                <option value="group">Grupo continuo (cuota mensual)</option>
                <option value="course_monthly">Curso mensual (1 mes)</option>
                <option value="course_quarterly">Curso trimestral (3 meses)</option>
              </select>
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Nivel Recomendado
              </label>
              <input
                type="text"
                value={groupFormData.levelCategory}
                onChange={(e) => setGroupFormData({ ...groupFormData, levelCategory: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Profesor Asignado
              </label>
              <select
                value={groupFormData.coachName}
                onChange={(e) => setGroupFormData({ ...groupFormData, coachName: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              >
                {coachesList.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name} ({c.roleTitle})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Pista Asignada
              </label>
              <select
                value={groupFormData.courtName}
                onChange={(e) => setGroupFormData({ ...groupFormData, courtName: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              >
                {venueCourts.map((court) => (
                  <option key={court.id} value={court.name}>
                    {court.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Horario de Clase
              </label>
              <input
                type="text"
                placeholder="19:00 - 20:00"
                value={groupFormData.schedule}
                onChange={(e) => setGroupFormData({ ...groupFormData, schedule: e.target.value })}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              />
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Cupo Máximo Alumnos
              </label>
              <input
                type="number"
                min="1"
                max="8"
                value={groupFormData.maxStudents}
                onChange={(e) => setGroupFormData({ ...groupFormData, maxStudents: Number(e.target.value) })}
                className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
              />
            </div>
          </div>

          <div className="p-3.5 rounded-[18px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-2.5">
            <span className="font-bold text-[12px] text-[#64748B] dark:text-slate-400 block">
              Matrícula y Cuotas Periódicas
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block font-semibold text-[#64748B] dark:text-slate-400 mb-1 text-[12px]">
                  Matrícula (€)
                </label>
                <input
                  type="number"
                  step="1"
                  value={groupFormData.registrationFee}
                  onChange={(e) => setGroupFormData({ ...groupFormData, registrationFee: Number(e.target.value) })}
                  className={`${ADMIN_INPUT_CLASS} min-h-[42px] px-2.5 py-1.5 bg-white dark:bg-[#0E2239] tabular-nums`}
                />
              </div>
              <div>
                <label className="block font-semibold text-[#64748B] dark:text-slate-400 mb-1 text-[12px]">
                  Cuota Socio (€)
                </label>
                <input
                  type="number"
                  step="1"
                  value={groupFormData.memberFee}
                  onChange={(e) => setGroupFormData({ ...groupFormData, memberFee: Number(e.target.value) })}
                  className={`${ADMIN_INPUT_CLASS} min-h-[42px] px-2.5 py-1.5 bg-white dark:bg-[#0E2239] tabular-nums font-bold`}
                />
              </div>
              <div>
                <label className="block font-semibold text-[#64748B] dark:text-slate-400 mb-1 text-[12px]">
                  Cuota No Socio (€)
                </label>
                <input
                  type="number"
                  step="1"
                  value={groupFormData.nonMemberFee}
                  onChange={(e) => setGroupFormData({ ...groupFormData, nonMemberFee: Number(e.target.value) })}
                  className={`${ADMIN_INPUT_CLASS} min-h-[42px] px-2.5 py-1.5 bg-white dark:bg-[#0E2239] tabular-nums`}
                />
              </div>
            </div>
          </div>
        </form>
      </AdminFormSheet>

      {/* =====================================================================
          SHEET: NUEVA / EDITAR CLASE SUELTA
          ===================================================================== */}
      <AdminFormSheet
        isOpen={isNewClassModalOpen}
        onClose={() => {
          setIsNewClassModalOpen(false);
          setEditingSingleClass(null);
        }}
        title={
          editingSingleClass
            ? 'Editar clase'
            : t('school.modals.newClassTitle', 'Crear Nueva Clase Suelta')
        }
        eyebrow="Escuela · Clase suelta"
        formId="school-class-form"
        summaryLeft={classFormData.name.trim() || (editingSingleClass ? 'Editar clase' : 'Nueva clase suelta')}
        summaryRight={`${formatEuro(classFormData.memberFee)} socio`}
        submitLabel={editingSingleClass ? 'Guardar cambios' : 'Publicar Clase Suelta'}
        maxWidthClass="sm:max-w-xl"
      >
        <form id="school-class-form" onSubmit={handleClassSubmit} className="space-y-4">
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              Temática o Título de la Clase *
            </label>
            <input
              type="text"
              required
              placeholder="Ej: Clínica de víbora y remate"
              value={classFormData.name}
              onChange={(e) => setClassFormData({ ...classFormData, name: e.target.value })}
              className={`${ADMIN_INPUT_CLASS} font-bold`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Fecha de la clase *
              </label>
              <input
                type="date"
                required
                value={classFormData.date}
                onChange={(e) => setClassFormData({ ...classFormData, date: e.target.value })}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              />
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Horario
              </label>
              <input
                type="text"
                value={classFormData.schedule}
                onChange={(e) => setClassFormData({ ...classFormData, schedule: e.target.value })}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Nivel recomendado
              </label>
              <input
                type="text"
                value={classFormData.levelCategory}
                onChange={(e) => setClassFormData({ ...classFormData, levelCategory: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Plazas máximas
              </label>
              <input
                type="number"
                min="1"
                max="12"
                value={classFormData.maxStudents}
                onChange={(e) => setClassFormData({ ...classFormData, maxStudents: Number(e.target.value) })}
                className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Profesor Asignado
              </label>
              <select
                value={classFormData.coachName}
                onChange={(e) => setClassFormData({ ...classFormData, coachName: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              >
                {coachesList.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Pista Asignada
              </label>
              <select
                value={classFormData.courtName}
                onChange={(e) => setClassFormData({ ...classFormData, courtName: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              >
                {venueCourts.map((court) => (
                  <option key={court.id} value={court.name}>
                    {court.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="p-3.5 rounded-[18px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] grid grid-cols-2 gap-3.5">
            <div>
              <label className="block font-semibold text-[#64748B] dark:text-slate-400 mb-1 text-[12px]">
                Precio de la clase Socio (€)
              </label>
              <input
                type="number"
                step="0.5"
                value={classFormData.memberFee}
                onChange={(e) => setClassFormData({ ...classFormData, memberFee: Number(e.target.value) })}
                className={`${ADMIN_INPUT_CLASS} min-h-[42px] px-3 py-2 bg-white dark:bg-[#0E2239] tabular-nums font-bold`}
              />
            </div>

            <div>
              <label className="block font-semibold text-[#64748B] dark:text-slate-400 mb-1 text-[12px]">
                Precio de la clase No Socio (€)
              </label>
              <input
                type="number"
                step="0.5"
                value={classFormData.nonMemberFee}
                onChange={(e) => setClassFormData({ ...classFormData, nonMemberFee: Number(e.target.value) })}
                className={`${ADMIN_INPUT_CLASS} min-h-[42px] px-3 py-2 bg-white dark:bg-[#0E2239] tabular-nums`}
              />
            </div>
          </div>

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              Notas de la clase
            </label>
            <input
              type="text"
              placeholder="Ej: Llevar pala habitual, enfoque en bandeja y salida de pared"
              value={classFormData.notes}
              onChange={(e) => setClassFormData({ ...classFormData, notes: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="pt-1">
            <label className="flex items-center gap-2.5 cursor-pointer text-[#0B1A2D] dark:text-slate-300">
              <AdminCheckbox
                checked={classFormData.publishedAsOpen}
                onChange={(e) => setClassFormData({ ...classFormData, publishedAsOpen: e.target.checked })}
                size="sm"
              />
              <span className="font-semibold text-[13px]">Publicar plazas abiertas en la app para jugadores externos</span>
            </label>
          </div>
        </form>
      </AdminFormSheet>

      {/* =====================================================================
          SHEET: ENVIAR INVITACIÓN DIRECTA PARA CUBRIR HUECOS
          ===================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(inviteModalGroup)}
        onClose={() => setInviteModalGroup(null)}
        title={t('school.inviteModalTitle', 'Enviar Invitación para Cubrir Plaza')}
        subtitle={
          inviteModalGroup
            ? `${inviteModalGroup.name} · ${inviteModalGroup.maxStudents - inviteModalGroup.currentStudents} huecos libres (${
                inviteModalGroup.type === 'single_class'
                  ? getSingleClassDisplayInfo(inviteModalGroup).fullDateTime
                  : inviteModalGroup.schedule
              })`
            : undefined
        }
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setInviteModalGroup(null)}
              className={ADMIN_BTN_SECONDARY}
            >
              Cancelar
            </button>
            <button type="submit" form="school-invite-form" className={ADMIN_BTN_PRIMARY}>
              <Send className="w-3.5 h-3.5" />
              <span>{t('school.sendDirectInvite', 'Enviar Invitación')}</span>
            </button>
          </div>
        }
      >
        <form id="school-invite-form" onSubmit={handleSendDirectInvite} className="space-y-4">
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              Seleccionar Socio / Cliente Registrado
            </label>
            <select
              value={inviteSelectedUser}
              onChange={(e) => setInviteSelectedUser(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            >
              <option value="Carlos Méndez">Carlos Méndez (Nivel 3,85 · Socio)</option>
              <option value="Diego Soto">Diego Soto (Nivel 3,90 · Socio)</option>
              <option value="Javier Fraga">Javier Fraga (Nivel 4,10 · No Socio)</option>
              <option value="Elena Permuy">Elena Permuy (Nivel 3,50 · Socia)</option>
              <option value="Rodrigo Suárez">Rodrigo Suárez (En Lista de Espera)</option>
              <option value="Marta Carballo">Marta Carballo (En Lista de Espera)</option>
            </select>
          </div>

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              Canal de Envío
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setInviteChannel('push')}
                className={`min-h-[42px] py-2 px-2 rounded-[16px] text-[12px] font-bold border transition text-center cursor-pointer ${
                  inviteChannel === 'push'
                    ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                }`}
              >
                App Push
              </button>
              <button
                type="button"
                onClick={() => setInviteChannel('whatsapp')}
                className={`min-h-[42px] py-2 px-2 rounded-[16px] text-[12px] font-bold border transition text-center cursor-pointer ${
                  inviteChannel === 'whatsapp'
                    ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                }`}
              >
                WhatsApp
              </button>
              <button
                type="button"
                onClick={() => setInviteChannel('email')}
                className={`min-h-[42px] py-2 px-2 rounded-[16px] text-[12px] font-bold border transition text-center cursor-pointer ${
                  inviteChannel === 'email'
                    ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                }`}
              >
                Email
              </button>
            </div>
          </div>
        </form>
      </AdminTaskSheet>

      {/* =====================================================================
          MODAL CONFIRMACIÓN: PUBLICAR PLAZA ABIERTA A EXTERNOS
          ===================================================================== */}
      <AdminConfirmModal
        isOpen={Boolean(confirmPublishClass)}
        onClose={() => setConfirmPublishClass(null)}
        onConfirm={executePublishClass}
        tone="primary"
        title={t('school.publishSpots', 'Publicar Plazas Libres')}
        description={
          confirmPublishClass
            ? `El grupo ${confirmPublishClass.name} tiene ${confirmPublishClass.maxStudents - confirmPublishClass.currentStudents} huecos libres. Al publicarlo, cualquier jugador registrado o externo podrá contratar la plaza suelta desde la app de reservas.`
            : ''
        }
        confirmLabel="Confirmar y Publicar"
      />

      {/* =====================================================================
          SHEET: NOTIFICAR A GRUPO DE JUGADORES
          ===================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(notifyGroupSchoolItem)}
        onClose={() => setNotifyGroupSchoolItem(null)}
        title="Notificar a Grupo de Jugadores"
        subtitle="Sustituto oficial de WhatsApp con enlace directo a la inscripción y cobro"
        maxWidthClass="sm:max-w-lg"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setNotifyGroupSchoolItem(null)}
              className={ADMIN_BTN_SECONDARY}
            >
              Cancelar
            </button>
            <button type="submit" form="school-notify-group-form" className={ADMIN_BTN_PRIMARY}>
              <Megaphone className="w-4 h-4" />
              <span>Enviar Convocatoria</span>
            </button>
          </div>
        }
      >
        {notifyGroupSchoolItem && (
          <form id="school-notify-group-form" onSubmit={handleSendClassConvocatoria} className="space-y-4">
            <div className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[13px] space-y-2">
              <div className="flex items-center justify-between gap-2 font-bold text-[#0B1A2D] dark:text-white">
                <span className="flex items-center gap-1.5 min-w-0 truncate">
                  <Clock className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                  <span className="truncate">
                    {notifyGroupSchoolItem.name} ·{' '}
                    {notifyGroupSchoolItem.type === 'single_class'
                      ? getSingleClassDisplayInfo(notifyGroupSchoolItem).fullDateTime
                      : notifyGroupSchoolItem.schedule}
                  </span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#B7F229]/25 text-[#0B1A2D] dark:text-[#B7F229] font-bold text-[10px] tabular-nums shrink-0">
                  {notifyGroupSchoolItem.maxStudents - notifyGroupSchoolItem.currentStudents} plazas libres
                </span>
              </div>

              <div className="flex items-center justify-between text-[12px] text-[#64748B] dark:text-slate-300 pt-1.5 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                <span>Profesor: <strong className="text-[#0B1A2D] dark:text-white">{notifyGroupSchoolItem.coachName}</strong> ({notifyGroupSchoolItem.courtName})</span>
                <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-white">
                  {formatEuro(notifyGroupSchoolItem.memberFee)}/sesión
                </span>
              </div>
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Seleccionar Grupo de Jugadores Destinatario *
              </label>
              <select
                value={selectedGroupIdForClass}
                onChange={(e) => setSelectedGroupIdForClass(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} font-bold`}
              >
                {playerGroups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.memberCount} socios · {g.category.toUpperCase()})
                  </option>
                ))}
              </select>
              <span className={`${ADMIN_FORM_HELPER_CLASS} mt-1 block`}>
                El sistema pre-selecciona automáticamente la lista más afín a la escuela o nivel de la clase.
              </span>
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Asunto de la Notificación *
              </label>
              <input
                type="text"
                required
                value={classConvocatoriaSubject}
                onChange={(e) => setClassConvocatoriaSubject(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Mensaje para los Alumnos / Socios *
              </label>
              <textarea
                rows={3}
                required
                value={classConvocatoriaMessage}
                onChange={(e) => setClassConvocatoriaMessage(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} min-h-[84px]`}
              />
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Enlace Directo de Inscripción / Pago
              </label>
              <input
                type="text"
                readOnly
                value={`https://${currentTenant.domains?.find((d) => d.isPrimary)?.hostname || currentTenant.domains?.[0]?.hostname || `${currentTenant.slug || 'club'}.es`}/clase/${notifyGroupSchoolItem.id}`}
                className={`${ADMIN_INPUT_CLASS} font-mono text-[13px] select-all`}
              />
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Canales de Envío Simultáneos
              </label>
              <div className="grid grid-cols-3 gap-2">
                <label className="flex items-center gap-2 min-h-[42px] p-2 rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] cursor-pointer text-[11px] font-bold">
                  <AdminCheckbox
                    checked={classChannels.push}
                    onChange={(e) => setClassChannels({ ...classChannels, push: e.target.checked })}
                    size="sm"
                  />
                  <span>Notificación Push</span>
                </label>
                <label className="flex items-center gap-2 min-h-[42px] p-2 rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] cursor-pointer text-[11px] font-bold">
                  <AdminCheckbox
                    checked={classChannels.whatsapp}
                    onChange={(e) => setClassChannels({ ...classChannels, whatsapp: e.target.checked })}
                    size="sm"
                  />
                  <span>WhatsApp SMS</span>
                </label>
                <label className="flex items-center gap-2 min-h-[42px] p-2 rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] cursor-pointer text-[11px] font-bold">
                  <AdminCheckbox
                    checked={classChannels.email}
                    onChange={(e) => setClassChannels({ ...classChannels, email: e.target.checked })}
                    size="sm"
                  />
                  <span>Email Club</span>
                </label>
              </div>
            </div>
          </form>
        )}
      </AdminTaskSheet>

      {/* =====================================================================
          MODAL CONFIRMACIÓN: ELIMINAR GRUPO
          ===================================================================== */}
      <AdminConfirmModal
        isOpen={Boolean(confirmDeleteGroup)}
        onClose={() => setConfirmDeleteGroup(null)}
        onConfirm={executeDelete}
        tone="danger"
        title="Confirmar Eliminación de Grupo"
        description={
          confirmDeleteGroup
            ? `¿Estás seguro de que deseas eliminar permanentemente el grupo ${confirmDeleteGroup.name}? Esta acción no se puede deshacer.`
            : ''
        }
        confirmLabel={confirmDeleteGroup?.type === 'single_class' ? 'Sí, Eliminar Clase' : 'Sí, Eliminar Curso'}
      />

      {/* =====================================================================
          SHEET: NUEVO ALUMNO / MATRICULACIÓN
          ===================================================================== */}
      <AdminFormSheet
        isOpen={isNewStudentModalOpen}
        onClose={() => setIsNewStudentModalOpen(false)}
        title="Matricular Nuevo Alumno"
        eyebrow="Escuela · Alumnos"
        formId="school-student-form"
        summaryLeft={studentFormData.name.trim() || 'Nuevo alumno'}
        summaryRight={`Nivel ${formatLevelEs(studentFormData.level)}`}
        submitLabel="Matricular Alumno"
        maxWidthClass="sm:max-w-lg"
      >
        <form id="school-student-form" onSubmit={handleStudentSubmit} className="space-y-4">
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              Nombre Completo *
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Carlos Martínez Alarcón"
              value={studentFormData.name}
              onChange={(e) => setStudentFormData({ ...studentFormData, name: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Teléfono / WhatsApp
              </label>
              <input
                type="text"
                placeholder="+34 600 000 000"
                value={studentFormData.phone}
                onChange={(e) => setStudentFormData({ ...studentFormData, phone: e.target.value })}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              />
            </div>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Correo Electrónico
              </label>
              <input
                type="email"
                placeholder="carlos@email.com"
                value={studentFormData.email}
                onChange={(e) => setStudentFormData({ ...studentFormData, email: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Nivel de Juego (Escala ELO)
              </label>
              <select
                value={studentFormData.level}
                onChange={(e) => setStudentFormData({ ...studentFormData, level: e.target.value })}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              >
                {[1.0, 1.5, 2.0, 2.5, 3.0, 3.25, 3.5, 3.75, 4.0, 4.25, 4.5, 5.0, 5.5, 6.0].map((lvl) => (
                  <option key={lvl} value={lvl.toFixed(1)}>
                    Nivel {formatLevelEs(lvl)} {lvl <= 2.5 ? '· Iniciación' : lvl <= 4.0 ? '· Intermedio' : '· Avanzado / Competición'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Modalidad
              </label>
              <select
                value={studentFormData.type}
                onChange={(e) =>
                  setStudentFormData({
                    ...studentFormData,
                    type: e.target.value as 'regular' | 'single',
                  })
                }
                className={ADMIN_INPUT_CLASS}
              >
                <option value="regular">Curso Regular (Cuota Mensual / Trimestral)</option>
                <option value="single">Clase Suelta / Sesión Individual</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Curso o Clase Asignada
              </label>
              <select
                value={studentFormData.groupName}
                onChange={(e) => setStudentFormData({ ...studentFormData, groupName: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              >
                {groups.map((g) => (
                  <option key={g.id} value={g.name}>
                    {g.name} ({g.students.length}/{g.maxStudents} plazas)
                  </option>
                ))}
                <option value="Clases Particulares">Clases Particulares (Sin grupo)</option>
              </select>
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Estado de Cuota
              </label>
              <select
                value={studentFormData.paymentStatus}
                onChange={(e) =>
                  setStudentFormData({
                    ...studentFormData,
                    paymentStatus: e.target.value as 'paid' | 'pending' | 'scholarship',
                  })
                }
                className={ADMIN_INPUT_CLASS}
              >
                <option value="paid">Al Día / Pagado</option>
                <option value="pending">Cuota Pendiente</option>
                <option value="scholarship">Beca Deportiva Club (0€)</option>
              </select>
            </div>
          </div>
        </form>
      </AdminFormSheet>

      {/* =====================================================================
          SHEET: NUEVO PROFESOR / ENTRENADOR
          ===================================================================== */}
      <AdminFormSheet
        isOpen={isNewCoachModalOpen}
        onClose={() => setIsNewCoachModalOpen(false)}
        title="Alta de Nuevo Profesor"
        eyebrow="Escuela · Profesores"
        formId="school-coach-form"
        summaryLeft={coachFormData.name.trim() || 'Nuevo profesor'}
        summaryRight={`${formatEuro(coachFormData.hourlyRate)}/h`}
        submitLabel="Dar de Alta Profesor"
        maxWidthClass="sm:max-w-lg"
      >
        <form id="school-coach-form" onSubmit={handleCoachSubmit} className="space-y-4">
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              Nombre Completo del Profesor *
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Lucas Domínguez"
              value={coachFormData.name}
              onChange={(e) => setCoachFormData({ ...coachFormData, name: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Cargo / Especialidad
              </label>
              <input
                type="text"
                placeholder="Ej. Monitor de Tecnificación"
                value={coachFormData.roleTitle}
                onChange={(e) => setCoachFormData({ ...coachFormData, roleTitle: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Titulación Oficial
              </label>
              <input
                type="text"
                placeholder="Ej. Monitor Nacional Nivel 2 FEP"
                value={coachFormData.certification}
                onChange={(e) => setCoachFormData({ ...coachFormData, certification: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Teléfono de Contacto
              </label>
              <input
                type="text"
                placeholder="+34 655 000 000"
                value={coachFormData.phone}
                onChange={(e) => setCoachFormData({ ...coachFormData, phone: e.target.value })}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              />
            </div>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Correo Electrónico
              </label>
              <input
                type="email"
                placeholder="lucas@padelsanmateo.es"
                value={coachFormData.email}
                onChange={(e) => setCoachFormData({ ...coachFormData, email: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Tarifa Horaria (€/hora)
              </label>
              <input
                type="number"
                step="0.5"
                min="10"
                value={coachFormData.hourlyRate}
                onChange={(e) => setCoachFormData({ ...coachFormData, hourlyRate: parseFloat(e.target.value) || 0 })}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              />
            </div>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Horas Semanales Asignadas
              </label>
              <input
                type="number"
                min="1"
                max="60"
                value={coachFormData.weeklyHours}
                onChange={(e) => setCoachFormData({ ...coachFormData, weeklyHours: parseInt(e.target.value) || 0 })}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              />
            </div>
          </div>

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              Biografía & Trayectoria
            </label>
            <textarea
              rows={2}
              placeholder="Breve reseña sobre experiencia docente y torneos..."
              value={coachFormData.bio}
              onChange={(e) => setCoachFormData({ ...coachFormData, bio: e.target.value })}
              className={`${ADMIN_INPUT_CLASS} min-h-[72px] resize-none`}
            />
          </div>
        </form>
      </AdminFormSheet>

      {/* =====================================================================
          SHEET: NOTIFICAR AUSENCIA DE ALUMNO
          ===================================================================== */}
      <AdminTaskSheet
        isOpen={isReportAbsenceModalOpen}
        onClose={() => setIsReportAbsenceModalOpen(false)}
        title="Notificar Ausencia de Alumno"
        subtitle="Registra la falta con antelación para que el profesor organice la sesión"
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setIsReportAbsenceModalOpen(false)}
              className={ADMIN_BTN_SECONDARY}
            >
              Cancelar
            </button>
            <button type="submit" form="school-absence-form" className={ADMIN_BTN_PRIMARY}>
              <Check className="w-3.5 h-3.5" />
              <span>Registrar Notificación</span>
            </button>
          </div>
        }
      >
        <form id="school-absence-form" onSubmit={handleSubmitAbsence} className="space-y-4">
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              Alumno que no asistirá *
            </label>
            <select
              value={absenceStudentName}
              onChange={(e) => setAbsenceStudentName(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} font-bold`}
            >
              {selectedGroupDetail?.students.map((st, sIdx) => (
                <option key={sIdx} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {selectedGroupDetail?.type !== 'single_class' ? (
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Sesión afectada *
              </label>
              <select
                value={absenceTargetSessionId}
                onChange={(e) => setAbsenceTargetSessionId(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              >
                {(selectedGroupDetail?.sessions || []).slice(0, 8).map((sess) => (
                  <option key={sess.id} value={sess.id}>
                    Clase #{sess.sessionNumber} · {sess.date} ({sess.dayOfWeek} {sess.time})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="p-3 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 tabular-nums">
              Clase: {getSingleClassDisplayInfo(selectedGroupDetail).fullDateTime} · {selectedGroupDetail.courtName}
            </div>
          )}

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              Motivo de la Ausencia *
            </label>
            <select
              value={absenceReason}
              onChange={(e) => setAbsenceReason(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            >
              <option value="Motivos de salud / Lesión muscular">Motivos de salud / Lesión muscular</option>
              <option value="Compromiso laboral / Viaje de empresa">Compromiso laboral / Viaje de empresa</option>
              <option value="Cuestiones familiares / Personales">Cuestiones familiares / Personales</option>
              <option value="Aviso preventivo con más de 24h">Aviso preventivo con más de 24h</option>
            </select>
          </div>

          <div className={`${ADMIN_FORM_HELPER_CLASS} p-3 bg-[#F5F7F8] dark:bg-[#071220] rounded-2xl border border-[#E5E7EB] dark:border-[#1A314D]`}>
            Al registrar la ausencia, la clase permanecerá activa y el monitor podrá dictar la clase con los alumnos restantes.
          </div>
        </form>
      </AdminTaskSheet>

      {/* =====================================================================
          SHEET: AVISO DEL CLUB A ALUMNOS
          ===================================================================== */}
      <AdminTaskSheet
        isOpen={isClubNoticeModalOpen}
        onClose={() => setIsClubNoticeModalOpen(false)}
        title="Enviar aviso a alumnos"
        subtitle={
          selectedGroupDetail?.type === 'single_class'
            ? 'Aviso directo a los alumnos apuntados a esta clase'
            : selectedGroupDetail?.type === 'group'
            ? 'Aviso directo a los alumnos de este grupo'
            : 'Aviso directo a los alumnos matriculados en este curso'
        }
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setIsClubNoticeModalOpen(false)}
              className={ADMIN_BTN_SECONDARY}
            >
              Cancelar
            </button>
            <button type="submit" form="school-notice-form" className={ADMIN_BTN_PRIMARY}>
              <Send className="w-3.5 h-3.5" />
              <span>Enviar aviso</span>
            </button>
          </div>
        }
      >
        <form id="school-notice-form" onSubmit={handleSubmitClubNotice} className="space-y-4">
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              Título del aviso *
            </label>
            <input
              type="text"
              required
              placeholder="Ej: Cambio de pista para la clase"
              value={clubNoticeTitle}
              onChange={(e) => setClubNoticeTitle(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} font-bold`}
            />
          </div>

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              Mensaje *
            </label>
            <textarea
              rows={3}
              required
              placeholder={
                selectedGroupDetail?.type === 'single_class'
                  ? 'Escribe el mensaje que recibirán los alumnos apuntados...'
                  : 'Escribe el mensaje que recibirán los alumnos...'
              }
              value={clubNoticeMessage}
              onChange={(e) => setClubNoticeMessage(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} min-h-[84px]`}
            />
          </div>

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              Canal de Notificación
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setClubNoticeChannel('whatsapp')}
                className={`min-h-[42px] py-2 px-2 rounded-[16px] text-[11px] font-bold border transition text-center cursor-pointer ${
                  clubNoticeChannel === 'whatsapp'
                    ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                }`}
              >
                WhatsApp SMS
              </button>
              <button
                type="button"
                onClick={() => setClubNoticeChannel('push')}
                className={`min-h-[42px] py-2 px-2 rounded-[16px] text-[11px] font-bold border transition text-center cursor-pointer ${
                  clubNoticeChannel === 'push'
                    ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                }`}
              >
                App Push
              </button>
              <button
                type="button"
                onClick={() => setClubNoticeChannel('email')}
                className={`min-h-[42px] py-2 px-2 rounded-[16px] text-[11px] font-bold border transition text-center cursor-pointer ${
                  clubNoticeChannel === 'email'
                    ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                }`}
              >
                Email
              </button>
            </div>
          </div>
        </form>
      </AdminTaskSheet>

      {/* =====================================================================
          SHEET: REGISTRAR LIQUIDACIÓN / PAGO A PROFESOR
          ===================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(isCoachPaymentModalOpen && coachPaymentCoach)}
        onClose={() => setIsCoachPaymentModalOpen(false)}
        title="Liquidar Honorarios a Profesor"
        subtitle={
          coachPaymentCoach
            ? `${coachPaymentCoach.name} · ${formatEuro(coachPaymentCoach.hourlyRate)}/h`
            : undefined
        }
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setIsCoachPaymentModalOpen(false)}
              className={ADMIN_BTN_SECONDARY}
            >
              Cancelar
            </button>
            <button type="submit" form="school-coach-payment-form" className={ADMIN_BTN_PRIMARY}>
              <Check className="w-3.5 h-3.5" />
              <span>Confirmar y Abonar</span>
            </button>
          </div>
        }
      >
        <form id="school-coach-payment-form" onSubmit={handleSubmitCoachPayment} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-300 mb-1.5">
              Importe a Liquidar (€) *
            </label>
            <input
              type="number"
              step="0.5"
              required
              value={coachPaymentAmount}
              onChange={(e) => setCoachPaymentAmount(Number(e.target.value))}
              className={`${ADMIN_INPUT_CLASS} text-lg font-black tabular-nums text-[#0B1A2D] dark:text-[#B7F229]`}
            />
          </div>

          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-300 mb-1.5">
              Concepto Contable *
            </label>
            <input
              type="text"
              required
              value={coachPaymentConcept}
              onChange={(e) => setCoachPaymentConcept(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-300 mb-1.5">
              Método de Pago *
            </label>
            <select
              value={coachPaymentMethod}
              onChange={(e) => setCoachPaymentMethod(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} font-bold`}
            >
              <option value="Transferencia bancaria SEPA">Transferencia bancaria SEPA</option>
              <option value="Remesa Nómina / Proveedores">Remesa Nómina / Proveedores</option>
              <option value="Efectivo en Caja Club">Efectivo en Caja Club</option>
              <option value="Cheque / Pagaré">Cheque / Pagaré</option>
            </select>
          </div>
        </form>
      </AdminTaskSheet>

      {/* =====================================================================
          SHEET: AÑADIR CLASE MANUAL AL GRUPO
          ===================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(isAddSessionModalOpen && selectedGroupDetail)}
        onClose={() => setIsAddSessionModalOpen(false)}
        title="Añadir Clase Manual al Grupo"
        subtitle={selectedGroupDetail?.name}
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setIsAddSessionModalOpen(false)}
              className={ADMIN_BTN_SECONDARY}
            >
              Cancelar
            </button>
            <button type="submit" form="school-add-session-form" className={ADMIN_BTN_PRIMARY}>
              <Plus className="w-3.5 h-3.5" />
              <span>Añadir Clase</span>
            </button>
          </div>
        }
      >
        <form id="school-add-session-form" onSubmit={handleSubmitAddSession} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-300 mb-1.5">
              Temática de la Sesión *
            </label>
            <input
              type="text"
              required
              value={sessionFormData.topic}
              onChange={(e) => setSessionFormData({ ...sessionFormData, topic: e.target.value })}
              className={`${ADMIN_INPUT_CLASS} font-bold`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-300 mb-1.5">
                Fecha (DD/MM/YYYY) *
              </label>
              <input
                type="text"
                required
                value={sessionFormData.date}
                onChange={(e) => setSessionFormData({ ...sessionFormData, date: e.target.value })}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              />
            </div>
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-300 mb-1.5">
                Horario *
              </label>
              <input
                type="text"
                required
                value={sessionFormData.time}
                onChange={(e) => setSessionFormData({ ...sessionFormData, time: e.target.value })}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-300 mb-1.5">
                Pista Asignada *
              </label>
              <select
                value={sessionFormData.courtName}
                onChange={(e) => setSessionFormData({ ...sessionFormData, courtName: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              >
                {venueCourts.map((court) => (
                  <option key={court.id} value={court.name}>
                    {court.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-300 mb-1.5">
                Profesor / Sustituto *
              </label>
              <select
                value={sessionFormData.coachName}
                onChange={(e) => setSessionFormData({ ...sessionFormData, coachName: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              >
                {coachesList.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </form>
      </AdminTaskSheet>

      {/* =====================================================================
          SHEET: PASAR LISTA DE ASISTENCIA INTERACTIVO
          ===================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(isRollCallModalOpen && selectedGroupDetail)}
        onClose={() => setIsRollCallModalOpen(false)}
        title="Pasar Lista de Asistencia"
        subtitle={selectedGroupDetail ? `${selectedGroupDetail.name} · ${selectedGroupDetail.coachName}` : undefined}
        maxWidthClass="sm:max-w-lg"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setIsRollCallModalOpen(false)}
              className={ADMIN_BTN_SECONDARY}
            >
              Cancelar
            </button>
            <button type="submit" form="school-roll-call-form" className={ADMIN_BTN_PRIMARY}>
              <CheckCircle2 className="w-4 h-4" />
              <span>Guardar Lista</span>
            </button>
          </div>
        }
      >
        <form id="school-roll-call-form" onSubmit={handleSubmitRollCall} className="space-y-4 text-xs">
          {selectedGroupDetail?.type !== 'single_class' && (selectedGroupDetail?.sessions || []).length > 0 ? (
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-300 mb-1.5">
                {selectedGroupDetail?.type === 'group' ? 'Sesión del Grupo' : 'Sesión del Curso'}
              </label>
              <select
                value={rollCallSessionId}
                onChange={(e) => handleSelectRollCallSession(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
              >
                {(selectedGroupDetail?.sessions || []).slice(0, 12).map((sess) => {
                  const eff = getEffectiveSessionStatus(sess);
                  return (
                    <option key={sess.id} value={sess.id}>
                      Clase #{sess.sessionNumber} · {sess.date} ({sess.time}) — {eff === 'completed' ? 'Impartida' : eff === 'in_progress' ? 'En curso' : 'Programada'}
                    </option>
                  );
                })}
              </select>
            </div>
          ) : selectedGroupDetail?.type === 'single_class' ? (
            <div className="p-3 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] font-semibold text-[#0B1A2D] dark:text-slate-200 tabular-nums">
              {getSingleClassDisplayInfo(selectedGroupDetail).fullDateTime} · {selectedGroupDetail.courtName}
            </div>
          ) : null}

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#0B1A2D] dark:text-slate-200">
                {selectedGroupDetail?.type === 'single_class' ? 'Alumnos apuntados' : 'Alumnado'} ({selectedGroupDetail?.students.length || 0})
              </span>
              <span className="text-[11px] font-bold tabular-nums text-[#64748B] dark:text-slate-400">
                Presentes: {selectedGroupDetail?.students.filter((st) => rollCallRecords[st] === 'present').length || 0}
              </span>
            </div>

            <div className="space-y-2">
              {(selectedGroupDetail?.students || []).map((studentName) => {
                const status = rollCallRecords[studentName] || 'present';
                return (
                  <div
                    key={studentName}
                    className="p-3 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <span className="font-bold text-[#0B1A2D] dark:text-white">{studentName}</span>
                    <div className="flex items-center gap-1.5">
                      {(
                        [
                          { id: 'present', label: 'Presente' },
                          { id: 'absent', label: 'Falta' },
                          { id: 'excused', label: 'Justificada' },
                        ] as const
                      ).map((opt) => {
                        const active = status === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setRollCallRecords((prev) => ({
                                ...prev,
                                [studentName]: opt.id,
                              }))
                            }
                            className={`min-h-[34px] px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                              active
                                ? opt.id === 'present'
                                  ? 'bg-[#B7F229] text-[#0B1A2D]'
                                  : opt.id === 'excused'
                                  ? 'bg-[#8B5CF6] text-white'
                                  : 'bg-[#0B1A2D] text-white dark:bg-white/15 dark:text-white'
                                : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-300 mb-1.5">
              Nota de clase / observaciones (opcional)
            </label>
            <textarea
              rows={2}
              value={rollCallNote}
              onChange={(e) => setRollCallNote(e.target.value)}
              placeholder="Ej. Excelente ritmo en volea; repasar salida de pared lateral en la próxima clase."
              className={`${ADMIN_INPUT_CLASS} min-h-[72px]`}
            />
          </div>
        </form>
      </AdminTaskSheet>

      {/* =====================================================================
          SHEET: NOTAS INDIVIDUALES DEL ALUMNO (DESDE DIRECTORIO)
          ===================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(activeStudentNotesModal)}
        onClose={() => {
          setActiveStudentNotesModal(null);
          setStudentNoteDraft('');
        }}
        title={activeStudentNotesModal ? `Notas individuales · ${activeStudentNotesModal}` : 'Notas del alumno'}
        subtitle="Seguimiento técnico y observaciones privadas del profesorado"
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setActiveStudentNotesModal(null);
                setStudentNoteDraft('');
              }}
              className={ADMIN_BTN_SECONDARY}
            >
              Cerrar
            </button>
            <button
              type="button"
              disabled={!studentNoteDraft.trim() || !activeStudentNotesModal}
              onClick={() => {
                if (activeStudentNotesModal) {
                  handleSaveStudentIndividualNote(activeStudentNotesModal, studentNoteDraft);
                }
              }}
              className={`${ADMIN_BTN_PRIMARY} disabled:opacity-45`}
            >
              <Check className="w-4 h-4" />
              <span>Guardar nota</span>
            </button>
          </div>
        }
      >
        {activeStudentNotesModal && (() => {
          const st = studentsList.find(
            (s) => s.name.toLowerCase() === activeStudentNotesModal.toLowerCase()
          );
          const entries = st?.individualNotes || [];
          return (
            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-[#0B1A2D] dark:text-slate-300 mb-1.5">
                  Nueva nota individual
                </label>
                <textarea
                  rows={3}
                  value={studentNoteDraft}
                  onChange={(e) => setStudentNoteDraft(e.target.value)}
                  placeholder="Progreso técnico, objetivos individuales, material recomendado..."
                  className={`${ADMIN_INPUT_CLASS} min-h-[84px]`}
                />
              </div>

              <div className="space-y-2">
                <span className="font-bold text-[#0B1A2D] dark:text-white block">
                  Historial de notas ({entries.length})
                </span>
                {entries.length > 0 ? (
                  entries.map((entry) => (
                    <div
                      key={entry.id}
                      className="p-3 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-1"
                    >
                      <div className="flex items-center justify-between text-[10px] font-bold text-[#64748B] dark:text-slate-400 tabular-nums">
                        <span>{entry.author}</span>
                        <span>{entry.date}</span>
                      </div>
                      <p className="text-[#0B1A2D] dark:text-slate-200 leading-relaxed">{entry.text}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-[#64748B] dark:text-slate-400">
                    Este alumno todavía no tiene notas individuales registradas.
                  </p>
                )}
              </div>
            </div>
          );
        })()}
      </AdminTaskSheet>
    </div>
  );
};
