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
import { cleanVenueShortName, localizeCourtName, localizeVenueName } from '../../lib/bookingStatus';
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
  AdminFormSection,
  AdminFormSheet,
  AdminHorizontalScroll,
  AdminKPIStrip,
  AdminTaskSheet,
  computeIsHeaderTitleCollapsed,
  useAdminShell,
  useHeaderCollapseObserver,
  useScrollResetOnOpen,
} from './AdminUI';
import {
  formatDateDdMmYyyy,
  formatTime24h,
  getRelativeIsoDate,
  getRelativeMonthMeta,
} from '../../lib/format';
import { getAdminMemberRoleLabel, isFemalePlayerName } from '../../lib/demoMetrics';
import {
  adminT,
  formatAdminCurrency,
  formatAdminDate,
  formatAdminDateFull,
  formatAdminLevel,
  formatAdminNumber,
  formatAdminPercent,
  getAdminLocaleTag,
} from '../../lib/adminI18n';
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

const formatSchoolDate = (raw: string | undefined, lang: string): string => {
  if (!raw) return '';
  const dt = parseFlexibleDate(raw);
  return dt ? formatAdminDate(lang, dt) : raw.trim();
};

const translateSchoolWeekday = (raw: string | undefined, lang: string): string => {
  if (!raw) return '';
  const clean = raw.trim().toLowerCase();
  const keyMap: Record<string, string> = {
    lunes: 'school.day.monday',
    martes: 'school.day.tuesday',
    miércoles: 'school.day.wednesday',
    miercoles: 'school.day.wednesday',
    jueves: 'school.day.thursday',
    viernes: 'school.day.friday',
    sábado: 'school.day.saturday',
    sabado: 'school.day.saturday',
    domingo: 'school.day.sunday',
    'día extra': 'school.day.extra',
    'dia extra': 'school.day.extra',
    'sesión única': 'school.day.single',
    'sesion unica': 'school.day.single',
    sesión: 'school.day.session',
    sesion: 'school.day.session',
  };
  const key = keyMap[clean];
  return key ? adminT(lang, key) : raw;
};

const translateSchoolLevelLabel = (raw: string | undefined, lang: string): string => {
  if (!raw) return '';
  let text = normalizeSchoolLevelLabel(raw);
  text = text
    .replace(/\bCompetición FEP\b/gi, adminT(lang, 'school.level.competition'))
    .replace(/\bMedio-Alto\b/gi, adminT(lang, 'school.level.midHigh'))
    .replace(/\bAbierto\b/gi, adminT(lang, 'school.level.open'))
    .replace(/\b(Nivel|Nivell)\b/gi, adminT(lang, 'school.level.label'));
  text = text.replace(/\d+[.,]\d+/g, (m) => {
    const num = parseFloat(m.replace(',', '.'));
    return Number.isFinite(num) ? formatAdminLevel(lang, num, 2) : m;
  });
  return text;
};

const translateSchoolDurationLabel = (
  group: Pick<SchoolGroupItem, 'type' | 'durationLabel' | 'days' | 'sessions' | 'classesPerWeek' | 'totalWeeks'>,
  lang: string
): string => {
  if (group.type === 'single_class') {
    return adminT(lang, 'school.duration.singleClass');
  }
  const totalCount =
    group.sessions?.length ||
    (group.totalWeeks || (group.type === 'course_quarterly' ? 12 : 4)) *
      (group.classesPerWeek || group.days.length || 2);
  if (group.type === 'group') {
    const localizedDays = group.days.map((d) => translateSchoolWeekday(d, lang));
    const andWord = adminT(lang, 'school.duration.and');
    const daysJoined =
      localizedDays.length > 1
        ? `${localizedDays.slice(0, -1).join(', ')} ${andWord} ${localizedDays[localizedDays.length - 1]}`
        : localizedDays[0] || '';
    return adminT(lang, 'school.duration.groupContinuous', { days: daysJoined });
  }
  if (group.type === 'course_quarterly') {
    return adminT(lang, 'school.duration.quarterly', { count: totalCount });
  }
  return adminT(lang, 'school.duration.monthly', { count: totalCount });
};

const translateSchoolSessionLabel = (raw: string | undefined, lang: string): string => {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (/^clase única$/i.test(trimmed)) {
    return adminT(lang, 'school.session.singleClassLabel');
  }
  const sesMatch = trimmed.match(/^sesión\s*#(\d+)$/i);
  if (sesMatch) {
    return adminT(lang, 'school.session.title', { num: sesMatch[1] });
  }
  const clsMatch = trimmed.match(/^clase\s*#(\d+)\s*\(([^)]+)\)$/i);
  if (clsMatch) {
    return `${adminT(lang, 'school.session.title', { num: clsMatch[1] })} (${formatSchoolDate(clsMatch[2], lang)})`;
  }
  return raw;
};

const translateSchoolPaymentMethod = (raw: string | undefined, lang: string): string => {
  if (!raw) return '';
  const clean = raw.trim();
  const map: Record<string, string> = {
    'Transferencia bancaria SEPA': 'school.coachPay.methodSepa',
    'Remesa Nómina / Proveedores': 'school.coachPay.methodPayroll',
    'Efectivo en Caja Club': 'school.coachPay.methodCash',
    'Cheque / Pagaré': 'school.coachPay.methodCheck',
  };
  return map[clean] ? adminT(lang, map[clean]) : clean;
};

const translateSchoolGroupName = (raw: string | undefined, lang: string): string => {
  if (!raw) return '';
  const trimmed = raw.trim();
  const keys = [
    'school.demo.grp-1.name',
    'school.demo.grp-2.name',
    'school.demo.grp-3.name',
    'school.demo.grp-4.name',
    'school.demo.grp-5.name',
    'school.demo.grp-6.name',
    'school.demo.grp-7.name',
    'school.demo.grp-8.name',
  ];
  for (const key of keys) {
    if (trimmed === adminT('es', key).trim()) {
      return adminT(lang, key);
    }
  }
  return raw;
};

const translateSchoolCoachRole = (raw: string | undefined, lang: string): string => {
  if (!raw) return '';
  const trimmed = raw.trim();
  const map: Record<string, string> = {
    'Director Deportivo & Head Coach': 'school.coachRole.director',
    'Entrenadora de Competición & Menores': 'school.coachRole.compYouth',
    'Instructor de Iniciación y Adultos': 'school.coachRole.adults',
    'Profesor y Coordinador Deportivo': 'school.coachRole.coordinator',
    'Monitor de Pistas & Tecnificación': 'school.coachForm.defaultRole',
  };
  return map[trimmed] ? adminT(lang, map[trimmed]) : raw;
};

const translateSchoolCoachCert = (raw: string | undefined, lang: string): string => {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (trimmed === adminT('es', 'school.coachForm.defaultCert').trim()) {
    return adminT(lang, 'school.coachForm.defaultCert');
  }
  return raw;
};

const extractTimeRange = (raw?: string): string => {
  if (!raw) return '';
  const match = raw.match(/\d{1,2}:\d{2}(?:\s*-\s*\d{1,2}:\d{2})?/);
  return match ? match[0].replace(/\s*-\s*/, ' - ') : raw.trim();
};

const getSingleClassDisplayInfo = (
  group: Pick<SchoolGroupItem, 'startDate' | 'schedule' | 'days' | 'sessions'>,
  lang = 'es'
): { fullDate: string; timeRange: string; fullDateTime: string; isoDate: string } => {
  const rawDate = group.startDate || group.sessions?.[0]?.date || '';
  const parsed = parseFlexibleDate(rawDate);
  const isoDate = parsed
    ? `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`
    : '';
  const fullDate = parsed ? formatAdminDateFull(lang, parsed) : translateSchoolWeekday(group.days?.[0] || '', lang);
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
    coachId: 'staff-1',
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
        date: formatDateDdMmYyyy(getRelativeIsoDate(-16)),
        author: 'Mateo Varela',
        text: 'El grupo consolida la posición de espera en la red. Próxima semana pasamos a bandeja de control y lectura de globo.',
        sessionLabel: 'Sesión #2',
      },
    ],
    clubNotices: [
      {
        id: 'not-1',
        date: formatDateDdMmYyyy(getRelativeIsoDate(-15)),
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
    coachId: 'staff-2',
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
        date: formatDateDdMmYyyy(getRelativeIsoDate(-18)),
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
    coachId: 'staff-1',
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
        date: formatDateDdMmYyyy(getRelativeIsoDate(-14)),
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
    days: ['Lunes', 'Miércoles'],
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
    sessions: generateSessionsForGroup('Tecnificación Adultos — Sede Santiago', 'course_monthly', ['Lunes', 'Miércoles'], '19:30 - 20:30', 'Pista 2 — Tambre Pro', 'Mateo Varela', 2, 4, 4, undefined, ['Javier Fraga', 'Carla Noche', 'Brais Quintana', 'Nuria Blanco']),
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
    paymentHistory: (() => {
      const m1 = getRelativeMonthMeta(-1);
      const m2 = getRelativeMonthMeta(-2);
      return [
        {
          id: 'pay-c1-1',
          date: formatDateDdMmYyyy(m1.lastDayIso),
          amount: 1008.0,
          concept: `Honorarios Escuela ${m1.monthNameEs} ${m1.year} (24h)`,
          method: 'Transferencia bancaria SEPA',
          reference: `TR-${m1.isoPrefix}-04`,
        },
        {
          id: 'pay-c1-2',
          date: formatDateDdMmYyyy(m2.lastDayIso),
          amount: 924.0,
          concept: `Honorarios Escuela ${m2.monthNameEs} ${m2.year} (22h)`,
          method: 'Transferencia bancaria SEPA',
          reference: `TR-${m2.isoPrefix}-11`,
        },
      ];
    })(),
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
        date: formatDateDdMmYyyy(getRelativeIsoDate(-8)),
        amount: 684.0,
        concept: 'Liquidación Quincenal Docencia',
        method: 'Transferencia bancaria SEPA',
        reference: `TR-${getRelativeMonthMeta(0).isoPrefix}-01`,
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
        date: formatDateDdMmYyyy(getRelativeIsoDate(-10)),
        amount: 512.0,
        concept: `Honorarios Docencia ${getRelativeMonthMeta(-1).monthNameEs} ${getRelativeMonthMeta(-1).year} (16h)`,
        method: 'Transferencia bancaria SEPA',
        reference: `TR-${getRelativeMonthMeta(-1).isoPrefix}-06`,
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
        date: formatDateDdMmYyyy(getRelativeMonthMeta(-1).lastDayIso),
        amount: 560.0,
        concept: `Honorarios Competición ${getRelativeMonthMeta(-1).monthNameEs} ${getRelativeMonthMeta(-1).year}`,
        method: 'Transferencia bancaria SEPA',
        reference: `TR-${getRelativeMonthMeta(-1).isoPrefix}-08`,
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
    joinDate: formatDateDdMmYyyy(getRelativeIsoDate(-36)),
    individualNotes: [
      {
        id: 'sn-1',
        date: formatDateDdMmYyyy(getRelativeIsoDate(-18)),
        author: 'Mateo Varela',
        text: 'Mejorando armado corto de derecha; trabajar split-step al subir a la red.',
      },
    ],
  },
  { id: 'st-2', venueId: 'venue-san-mateo', name: 'Sonia Gómez', phone: '+34 622 22 33 44', email: 'sonia.g@email.es', level: '2.4', type: 'regular', groupName: 'Iniciación Técnica Adultos — Grupo Martes/Jueves', paymentStatus: 'paid', attendancesCount: 11, joinDate: formatDateDdMmYyyy(getRelativeIsoDate(-36)) },
  { id: 'st-3', venueId: 'venue-san-mateo', name: 'Pedro Míguez', phone: '+34 633 33 44 55', email: 'pedro.miguez@email.es', level: '2.0', type: 'regular', groupName: 'Iniciación Técnica Adultos — Grupo Martes/Jueves', paymentStatus: 'pending', attendancesCount: 9, joinDate: formatDateDdMmYyyy(getRelativeIsoDate(-31)) },
  { id: 'st-4', venueId: 'venue-san-mateo', name: 'Beatriz Castro', phone: '+34 644 44 55 66', email: 'b.castro@email.es', level: '2.5', type: 'regular', groupName: 'Iniciación Técnica Adultos — Grupo Martes/Jueves', paymentStatus: 'paid', attendancesCount: 12, joinDate: formatDateDdMmYyyy(getRelativeIsoDate(-36)) },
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
    joinDate: formatDateDdMmYyyy(getRelativeIsoDate(-45)),
    individualNotes: [
      {
        id: 'sn-2',
        date: formatDateDdMmYyyy(getRelativeIsoDate(-20)),
        author: 'Laura Senra',
        text: 'Excelente bajada de pared. Lista para probar juego paralelo con cambio de ritmo.',
      },
    ],
  },
  { id: 'st-6', venueId: 'venue-coruna', name: 'Diego Soto', phone: '+34 622 33 44 55', email: 'diego.soto@email.es', level: '3.90', type: 'regular', groupName: 'Perfeccionamiento y Táctica de Paredes', paymentStatus: 'paid', attendancesCount: 13, joinDate: formatDateDdMmYyyy(getRelativeIsoDate(-45)) },
  { id: 'st-7', venueId: 'venue-coruna', name: 'Elena Permuy', phone: '+34 655 55 66 77', email: 'elena.permuy@email.es', level: '3.50', type: 'regular', groupName: 'Perfeccionamiento y Táctica de Paredes', paymentStatus: 'pending', attendancesCount: 10, joinDate: formatDateDdMmYyyy(getRelativeIsoDate(-41)) },
  { id: 'st-8', venueId: 'venue-santiago', name: 'Javier Fraga', phone: '+34 644 55 66 77', email: 'javi.fraga@email.es', level: '4.10', type: 'regular', groupName: 'Tecnificación Adultos — Sede Santiago', paymentStatus: 'paid', attendancesCount: 10, joinDate: formatDateDdMmYyyy(getRelativeIsoDate(-43)) },
  { id: 'st-9', venueId: 'venue-santiago', name: 'Ana Belén Vázquez', phone: '+34 677 77 88 99', email: 'anabelen.v@email.es', level: '3.60', type: 'single', groupName: 'Clase Suelta: Clínica de Salida de Pared & Bajada', paymentStatus: 'paid', attendancesCount: 2, joinDate: formatDateDdMmYyyy(getRelativeIsoDate(-12)) },
  { id: 'st-10', venueId: 'venue-vigo', name: 'Manuel Permuy Jr.', phone: '+34 688 88 99 00', email: 'm.permuy.jr@email.es', level: '4.80', type: 'regular', groupName: 'Escuela de Competición Juvenil Sub-16', paymentStatus: 'scholarship', attendancesCount: 16, joinDate: formatDateDdMmYyyy(getRelativeIsoDate(-38)) },
  { id: 'st-11', venueId: 'venue-vigo', name: 'Sara Fandiño', phone: '+34 699 99 00 11', email: 'sara.fandino@email.es', level: '4.50', type: 'regular', groupName: 'Escuela de Competición Juvenil Sub-16', paymentStatus: 'paid', attendancesCount: 15, joinDate: formatDateDdMmYyyy(getRelativeIsoDate(-36)) },
  { id: 'st-12', venueId: 'venue-vigo', name: 'Lucas Dopico', phone: '+34 640 12 34 56', email: 'lucas.dopico@email.es', level: '4.40', type: 'regular', groupName: 'Escuela de Competición Juvenil Sub-16', paymentStatus: 'paid', attendancesCount: 14, joinDate: formatDateDdMmYyyy(getRelativeIsoDate(-36)) },
  { id: 'st-13', venueId: 'venue-vigo', name: 'Alejandro Ramos', phone: '+34 641 23 45 67', email: 'alejandro.ramos@email.es', level: '4.25', type: 'regular', groupName: 'Escuela de Competición Juvenil Sub-16', paymentStatus: 'paid', attendancesCount: 13, joinDate: formatDateDdMmYyyy(getRelativeIsoDate(-34)) },
  { id: 'st-14', venueId: 'venue-vigo', name: 'Lucas Piñeiro', phone: '+34 642 34 56 78', email: 'lucas.pineiro@email.es', level: '3.40', type: 'single', groupName: 'Clase Suelta: Defensa & Globo en Vigo', paymentStatus: 'paid', attendancesCount: 3, joinDate: formatDateDdMmYyyy(getRelativeIsoDate(-10)) },
  { id: 'st-15', venueId: 'venue-vigo', name: 'Noelia Prado', phone: '+34 643 45 67 89', email: 'noelia.prado@email.es', level: '3.20', type: 'single', groupName: 'Clase Suelta: Defensa & Globo en Vigo', paymentStatus: 'pending', attendancesCount: 1, joinDate: formatDateDdMmYyyy(getRelativeIsoDate(-6)) },
  { id: 'st-16', venueId: 'venue-san-mateo', name: 'Roberto Loureiro', phone: '+34 645 56 78 90', email: 'roberto.loureiro@email.es', level: '4.20', type: 'single', groupName: 'Clase Suelta: Masterclass de Víbora y Remate por 3', paymentStatus: 'paid', attendancesCount: 2, joinDate: formatDateDdMmYyyy(getRelativeIsoDate(-8)) },
  { id: 'st-17', venueId: 'venue-san-mateo', name: 'Antón Ferreiro', phone: '+34 646 67 89 01', email: 'anton.ferreiro@email.es', level: '4.10', type: 'single', groupName: 'Clase Suelta: Masterclass de Víbora y Remate por 3', paymentStatus: 'paid', attendancesCount: 1, joinDate: formatDateDdMmYyyy(getRelativeIsoDate(-7)) },
  { id: 'st-18', venueId: 'venue-san-mateo', name: 'Patricia Seoane', phone: '+34 647 78 90 12', email: 'patricia.seoane@email.es', level: '4.05', type: 'single', groupName: 'Clase Suelta: Masterclass de Víbora y Remate por 3', paymentStatus: 'paid', attendancesCount: 2, joinDate: formatDateDdMmYyyy(getRelativeIsoDate(-6)) },
  { id: 'st-19', venueId: 'venue-santiago', name: 'Carla Noche', phone: '+34 648 89 01 23', email: 'carla.noche@email.es', level: '3.10', type: 'regular', groupName: 'Tecnificación Adultos — Sede Santiago', paymentStatus: 'paid', attendancesCount: 8, joinDate: formatDateDdMmYyyy(getRelativeIsoDate(-41)) },
  { id: 'st-20', venueId: 'venue-santiago', name: 'Brais Quintana', phone: '+34 649 90 12 34', email: 'brais.quintana@email.es', level: '2.95', type: 'regular', groupName: 'Tecnificación Adultos — Sede Santiago', paymentStatus: 'paid', attendancesCount: 7, joinDate: formatDateDdMmYyyy(getRelativeIsoDate(-40)) },
  { id: 'st-21', venueId: 'venue-santiago', name: 'Nuria Blanco', phone: '+34 650 01 23 45', email: 'nuria.blanco@email.es', level: '3.25', type: 'regular', groupName: 'Tecnificación Adultos — Sede Santiago', paymentStatus: 'pending', attendancesCount: 6, joinDate: formatDateDdMmYyyy(getRelativeIsoDate(-38)) },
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
    adminLanguage,
  } = useApp();

  const tt = useCallback(
    (key: string, params?: Record<string, string | number>, fallback?: string) =>
      adminT(adminLanguage, key, params, fallback),
    [adminLanguage]
  );
  const fmtMoney = useCallback(
    (amount: number | string | null | undefined, decimals = 2) =>
      formatAdminCurrency(adminLanguage, amount, 'EUR', decimals),
    [adminLanguage]
  );
  const fmtLevel = useCallback(
    (lvl: number | string | null | undefined, decimals = 2) =>
      formatAdminLevel(adminLanguage, lvl, decimals),
    [adminLanguage]
  );
  const fmtNum = useCallback(
    (val: number | string | null | undefined, decimals = 0) =>
      formatAdminNumber(adminLanguage, val, decimals),
    [adminLanguage]
  );
  const fmtPct = useCallback(
    (val: number | string | null | undefined, decimals = 0) =>
      formatAdminPercent(adminLanguage, val, decimals),
    [adminLanguage]
  );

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
  const [showAllCoachDetailSessions, setShowAllCoachDetailSessions] = useState(false);
  const [showAllCoachAgenda, setShowAllCoachAgenda] = useState(false);
  useEffect(() => {
    setShowAllCoachDetailSessions(false);
  }, [selectedCoachDetail?.id]);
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
          ? tt('school.sessionStatus.completed')
          : effStatus === 'in_progress'
          ? tt('school.sessionStatus.inProgress')
          : effStatus === 'cancelled'
          ? tt('school.sessionStatus.cancelled')
          : tt('school.sessionStatus.scheduled');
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
          stickyTitle: tt('school.session.title', { num: selectedSessionDetail.sessionNumber }),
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
      kind === 'single_class'
        ? tt('school.kind.singleClass')
        : kind === 'group'
        ? tt('school.kind.group')
        : tt('school.kind.course');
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
        stickyTitle: translateSchoolGroupName(selectedGroupDetail.name, adminLanguage),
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
    tt,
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
  const [absenceReason, setAbsenceReason] = useState(() => adminT(adminLanguage, 'school.absence.reasonHealth'));
  const [absenceTargetSessionId, setAbsenceTargetSessionId] = useState<string>('');

  const [isClubNoticeModalOpen, setIsClubNoticeModalOpen] = useState(false);
  const [clubNoticeTitle, setClubNoticeTitle] = useState('');
  const [clubNoticeMessage, setClubNoticeMessage] = useState('');
  const [clubNoticeChannel, setClubNoticeChannel] = useState<'push' | 'whatsapp' | 'email'>('whatsapp');

  const [isCoachPaymentModalOpen, setIsCoachPaymentModalOpen] = useState(false);
  const [coachPaymentCoach, setCoachPaymentCoach] = useState<SchoolCoachItem | null>(null);
  const [coachPaymentAmount, setCoachPaymentAmount] = useState<number>(0);
  const [coachPaymentConcept, setCoachPaymentConcept] = useState(() => adminT(adminLanguage, 'school.coachPay.defaultConcept'));
  const [coachPaymentMethod, setCoachPaymentMethod] = useState('Transferencia bancaria SEPA');

  const [isAddSessionModalOpen, setIsAddSessionModalOpen] = useState(false);
  const [sessionFormData, setSessionFormData] = useState({
    topic: adminT(adminLanguage, 'school.addSession.defaultTopic'),
    date: formatDateDdMmYyyy(getRelativeIsoDate(1)),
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
    levelCategory: adminT(adminLanguage, 'school.groupForm.defaultLevel'),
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
    levelCategory: adminT(adminLanguage, 'school.classForm.defaultLevel'),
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
    roleTitle: adminT(adminLanguage, 'school.coachForm.defaultRole'),
    certification: adminT(adminLanguage, 'school.coachForm.defaultCert'),
    phone: '+34 600 00 00 00',
    email: '',
    hourlyRate: 30.0,
    weeklyHours: 20,
    bio: adminT(adminLanguage, 'school.coachForm.defaultBio'),
  });

  useEffect(() => {
    const langs = ['es', 'es-AR', 'gl', 'en', 'it', 'pt', 'sv'];
    setGroupFormData((prev) => {
      const defaults = langs.map((l) => adminT(l, 'school.groupForm.defaultLevel'));
      return defaults.includes(prev.levelCategory)
        ? { ...prev, levelCategory: adminT(adminLanguage, 'school.groupForm.defaultLevel') }
        : prev;
    });
    setClassFormData((prev) => {
      const defaults = langs.map((l) => adminT(l, 'school.classForm.defaultLevel'));
      return defaults.includes(prev.levelCategory)
        ? { ...prev, levelCategory: adminT(adminLanguage, 'school.classForm.defaultLevel') }
        : prev;
    });
    setCoachFormData((prev) => {
      const roleDefaults = langs.map((l) => adminT(l, 'school.coachForm.defaultRole'));
      const certDefaults = langs.map((l) => adminT(l, 'school.coachForm.defaultCert'));
      const bioDefaults = langs.map((l) => adminT(l, 'school.coachForm.defaultBio'));
      const nextRole = roleDefaults.includes(prev.roleTitle)
        ? adminT(adminLanguage, 'school.coachForm.defaultRole')
        : prev.roleTitle;
      const nextCert = certDefaults.includes(prev.certification)
        ? adminT(adminLanguage, 'school.coachForm.defaultCert')
        : prev.certification;
      const nextBio = bioDefaults.includes(prev.bio)
        ? adminT(adminLanguage, 'school.coachForm.defaultBio')
        : prev.bio;
      if (nextRole === prev.roleTitle && nextCert === prev.certification && nextBio === prev.bio) {
        return prev;
      }
      return { ...prev, roleTitle: nextRole, certification: nextCert, bio: nextBio };
    });
  }, [adminLanguage]);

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
      joinDate: new Date().toLocaleDateString(getAdminLocaleTag(adminLanguage), { day: '2-digit', month: '2-digit', year: 'numeric' }),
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
      tt('school.toast.studentAddedTitle'),
      tt('school.toast.studentAddedDesc', {
        name: newStudent.name,
        group: studentFormData.groupName || tt('school.toast.schoolFallback'),
      }),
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
      tt('school.toast.coachAddedTitle'),
      tt('school.toast.coachAddedDesc', { name: newCoach.name, role: newCoach.roleTitle }),
      'success'
    );
    setCoachFormData({
      name: '',
      roleTitle: tt('school.coachForm.defaultRole'),
      certification: tt('school.coachForm.defaultCert'),
      phone: '+34 600 00 00 00',
      email: '',
      hourlyRate: 30.0,
      weeklyHours: 20,
      bio: tt('school.coachForm.defaultBio'),
    });
    setIsNewCoachModalOpen(false);
  };

  const openEditGroupOrCourse = (group: SchoolGroupItem) => {
    if (group.type === 'single_class') {
      const info = getSingleClassDisplayInfo(group, adminLanguage);
      setEditingSingleClass(group);
      setClassFormData({
        name: group.name,
        date: info.isoDate || getUpcomingWeekdayIso(6),
        schedule: info.timeRange || group.schedule,
        levelCategory: translateSchoolLevelLabel(group.levelCategory, adminLanguage),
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
      levelCategory: translateSchoolLevelLabel(group.levelCategory, adminLanguage),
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
        isEditingAsGroup ? tt('school.toast.groupUpdatedTitle') : tt('school.toast.courseUpdatedTitle'),
        tt(isEditingAsGroup ? 'school.toast.groupUpdatedDesc' : 'school.toast.courseUpdatedDesc', {
          name: groupFormData.name,
        }),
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
        isEditingAsGroup ? tt('school.toast.groupCreatedTitle') : tt('school.toast.courseCreatedTitle'),
        tt(isEditingAsGroup ? 'school.toast.groupCreatedDesc' : 'school.toast.courseCreatedDesc', {
          name: groupFormData.name,
          count: totalClassesCount,
        }),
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
          next ? tt('school.toast.holdOnTitle') : tt('school.toast.holdOffTitle'),
          next ? tt('school.toast.holdOnDesc') : tt('school.toast.holdOffDesc'),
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
      tt('school.toast.policyTitle'),
      next ? tt('school.toast.policyOnDesc') : tt('school.toast.policyOffDesc'),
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
      tt('school.toast.regenTitle'),
      tt('school.toast.regenDesc', { count: sessions.length }),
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
      tt('school.toast.absenceTitle'),
      tt('school.toast.absenceDesc', { name: absenceStudentName, reason: absenceReason }),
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
      date: formatAdminDate(adminLanguage, new Date()),
      title: clubNoticeTitle,
      message: clubNoticeMessage,
      channel: clubNoticeChannel,
    };

    const updatedNotices = [newNotice, ...(selectedGroupDetail.clubNotices || [])];
    const updatedGroup = { ...selectedGroupDetail, clubNotices: updatedNotices };
    setSelectedGroupDetail(updatedGroup);
    setGroups((prev) => prev.map((g) => (g.id === updatedGroup.id ? updatedGroup : g)));

    triggerDemoToast(
      tt('school.toast.noticeSentTitle'),
      tt('school.toast.noticeSentDesc', {
        count: selectedGroupDetail.students.length,
        name: selectedGroupDetail.name,
        channel: clubNoticeChannel.toUpperCase(),
      }),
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
      tt('school.toast.manualSessionTitle'),
      tt('school.toast.manualSessionDesc', { num: nextNumber }),
      'success'
    );
    setIsAddSessionModalOpen(false);
  };

  // Helper to register payment to coach
  const handleOpenCoachPayment = (coach: SchoolCoachItem) => {
    setCoachPaymentCoach(coach);
    setCoachPaymentAmount(coach.accumulatedFees || (coach.weeklyHours * coach.hourlyRate));
    setCoachPaymentConcept(tt('school.coachPay.defaultConceptHours', { hours: coach.weeklyHours }));
    setIsCoachPaymentModalOpen(true);
  };

  const handleSubmitCoachPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!coachPaymentCoach) return;

    const paymentRecord: CoachPaymentRecord = {
      id: `pay-${Date.now()}`,
      date: formatAdminDate(adminLanguage, new Date()),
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
      tt('school.toast.coachPaidTitle'),
      tt('school.toast.coachPaidDesc', {
        amount: fmtMoney(coachPaymentAmount),
        name: coachPaymentCoach.name,
        method: translateSchoolPaymentMethod(coachPaymentMethod, adminLanguage),
      }),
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
        tt('school.toast.classUpdatedTitle'),
        tt('school.toast.classUpdatedDesc', { name: updatedClass.name }),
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
      tt('school.toast.classCreatedTitle'),
      tt('school.toast.classCreatedDesc', { name: classFormData.name }),
      'success'
    );
  };

  // Execute Direct Invitation
  const handleSendDirectInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteModalGroup) return;

    const channelName =
      inviteChannel === 'whatsapp'
        ? tt('school.inviteChannelWhatsApp')
        : inviteChannel === 'email'
        ? tt('school.inviteChannelEmail')
        : tt('school.inviteChannelPush');

    triggerDemoToast(
      tt('school.toast.inviteSentTitle'),
      tt('school.toast.inviteSentDesc', {
        user: inviteSelectedUser,
        channel: channelName,
        group: inviteModalGroup.name,
      }),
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
      tt('school.toast.publishedTitle'),
      tt('school.toast.publishedDesc'),
      'success'
    );
    setConfirmPublishClass(null);
  };

  // Open Notification to Player Group for Class with open spots
  const handleOpenNotifyGroupForClass = (group: SchoolGroupItem) => {
    setNotifyGroupSchoolItem(group);
    const vacantCount = Math.max(1, group.maxStudents - group.students.length);

    // Auto find best matching player group by category / name
    const bestMatchingGroup =
      playerGroups.find((g) =>
        group.levelCategory.toLowerCase().includes(g.category) ||
        g.name.toLowerCase().includes('escuela') ||
        g.name.toLowerCase().includes(group.levelCategory.toLowerCase())
      ) || playerGroups[0];

    const targetGroupId = bestMatchingGroup ? bestMatchingGroup.id : playerGroups[0]?.id || '';
    const scheduleLabel =
      group.type === 'single_class' ? getSingleClassDisplayInfo(group, adminLanguage).fullDateTime : group.schedule;
    setSelectedGroupIdForClass(targetGroupId);
    setClassConvocatoriaSubject(tt('school.notify.defaultSubject', { name: group.name, schedule: scheduleLabel }));
    setClassConvocatoriaMessage(
      tt('school.notify.defaultMessage', {
        count: vacantCount,
        name: group.name,
        coach: group.coachName,
        court: localizeCourtName(group.courtName, adminLanguage),
        schedule: scheduleLabel,
      })
    );
    setClassChannels({ push: true, whatsapp: true, email: false });
  };

  const handleSendClassConvocatoria = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifyGroupSchoolItem) return;

    const targetGroup =
      playerGroups.find((g) => g.id === selectedGroupIdForClass) || playerGroups[0];
    const vacantCount = Math.max(1, notifyGroupSchoolItem.maxStudents - notifyGroupSchoolItem.students.length);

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
      tt('school.toast.convocatoriaTitle'),
      tt('school.toast.convocatoriaDesc', {
        count: targetGroup.memberCount,
        group: targetGroup.name,
        channels: activeChannels.map((c) => c.toUpperCase()).join(' + ') || 'Push',
        spots: vacantCount,
      }),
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
      isSingle ? tt('school.toast.classDeletedTitle') : tt('school.toast.courseDeletedTitle'),
      tt(isSingle ? 'school.toast.classDeletedDesc' : 'school.toast.courseDeletedDesc', {
        name: confirmDeleteGroup.name,
      }),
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
      date: formatAdminDate(adminLanguage, new Date()),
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
        ? tt('school.toast.groupNoteClassTitle')
        : kind === 'group'
        ? tt('school.toast.groupNoteGroupTitle')
        : tt('school.toast.groupNoteCourseTitle'),
      tt('school.toast.groupNoteDesc', { name: selectedGroupDetail.name }),
      'success'
    );
  };

  // Guardar nota individual de un alumno (creando entrada si el alumno aún no está en studentsList)
  const handleSaveStudentIndividualNote = (studentName: string, noteText: string) => {
    const clean = noteText.trim();
    if (!clean) return;
    const entry: SchoolNoteEntry = {
      id: `sn-${Date.now()}`,
      date: formatAdminDate(adminLanguage, new Date()),
      author: selectedGroupDetail?.coachName || tt('school.kpi.coachesHint'),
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
        groupName: selectedGroupDetail?.name || tt('school.title'),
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
    triggerDemoToast(
      tt('school.toast.studentNoteTitle'),
      tt('school.toast.studentNoteDesc', { name: studentName }),
      'success'
    );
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

    let targetSessionLabel = tt('school.rollCall.sessionGroupLabel');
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
              date: formatAdminDate(adminLanguage, new Date()),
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
            date: formatAdminDate(adminLanguage, new Date()),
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
      tt('school.toast.rollCallTitle'),
      tt('school.toast.rollCallDesc', {
        label: translateSchoolSessionLabel(targetSessionLabel, adminLanguage),
        present: presentCount,
        total: selectedGroupDetail.students.length,
      }),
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
  const venueScopedClasses = venueScopedGroups.filter((g) => g.type === 'single_class');
  const freeCourseSpotsCount = venueScopedCourses.reduce(
    (acc, g) => acc + Math.max(0, g.maxStudents - g.students.length),
    0
  );
  const freeClassSpotsCount = venueScopedClasses.reduce(
    (acc, g) => acc + Math.max(0, g.maxStudents - g.students.length),
    0
  );
  const totalOpenSpotsCount = freeCourseSpotsCount + freeClassSpotsCount;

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

  const getCoachStats = (coachName: string, scopeGroups: SchoolGroupItem[]) => {
    const owned = scopeGroups.filter((g) => g.coachName === coachName);
    const enrolledStudents = owned.reduce((acc, g) => acc + g.students.length, 0);
    const allCoachSessions = owned.flatMap((g) => g.sessions || []);
    const completedSessions = allCoachSessions.filter(
      (sess) => getEffectiveSessionStatus(sess) === 'completed'
    ).length;
    return {
      groupsCount: owned.length,
      enrolledStudents,
      completedSessions,
      totalSessions: allCoachSessions.length,
    };
  };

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
  const displayedGroups =
    activeMainTab === 'classes'
      ? [...filteredGroups].sort((a, b) => {
          const infoA = getSingleClassDisplayInfo(a, adminLanguage);
          const infoB = getSingleClassDisplayInfo(b, adminLanguage);
          const keyA = `${infoA.isoDate || '9999-12-31'}T${(infoA.timeRange || '').slice(0, 5) || '23:59'}`;
          const keyB = `${infoB.isoDate || '9999-12-31'}T${(infoB.timeRange || '').slice(0, 5) || '23:59'}`;
          return keyA.localeCompare(keyB);
        })
      : filteredGroups;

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
        const singleClassInfo = isSingleClass ? getSingleClassDisplayInfo(selectedGroupDetail, adminLanguage) : null;
        const conceptBadgeLabel = isSingleClass
          ? tt('school.kind.singleClass')
          : isGroup
          ? tt('school.kind.group')
          : tt('school.kind.course');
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
              ? tt('school.sessionStatus.completed')
              : sessionStatus === 'in_progress'
              ? tt('school.sessionStatus.inProgress')
              : sessionStatus === 'cancelled'
              ? tt('school.sessionStatus.cancelled')
              : tt('school.sessionStatus.scheduled');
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
          const parentKindLabel = isGroup ? tt('school.kind.group') : tt('school.kind.course');

          return (
            <div className="space-y-5 sm:space-y-6 animate-in fade-in duration-150 motion-reduce:animate-none">
              <header className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={closeSessionDetail}
                    aria-label={tt('school.action.backToCourse')}
                    title={tt('school.action.back')}
                    className="min-h-[44px] px-3.5 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] inline-flex items-center gap-2 transition active:scale-95 cursor-pointer shrink-0 shadow-2xs text-xs font-bold"
                  >
                    <ArrowLeft className="w-4 h-4 stroke-[2.2]" />
                    <span>{tt('school.action.back')}</span>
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
                      {parentKindLabel}: {translateSchoolGroupName(selectedGroupDetail.name, adminLanguage)}
                    </span>
                  </button>

                  <h1
                    ref={schoolDetailTitleRef}
                    className="text-[22px] sm:text-[26px] leading-[1.2] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white"
                  >
                    {tt('school.session.title', { num: selectedSessionDetail.sessionNumber })}
                  </h1>

                  <p className="text-[13px] font-medium text-[#64748B] dark:text-slate-300 leading-snug tabular-nums">
                    {translateSchoolWeekday(selectedSessionDetail.dayOfWeek, adminLanguage)} · {formatSchoolDate(selectedSessionDetail.date, adminLanguage)} · {selectedSessionDetail.time} · {localizeCourtName(selectedSessionDetail.courtName, adminLanguage)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => openRollCallModal(selectedSessionDetail.id)}
                    className="min-h-[46px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-extrabold text-[13.5px] shadow-xs transition inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{tt('school.action.rollCall')}</span>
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
                    {selectedSessionDetail.holdClassAnyway
                      ? tt('school.session.confirmed')
                      : tt('school.session.confirmSession')}
                  </button>
                </div>
              </header>

              {/* Segunda sección sin contenedor envolvente: tarjetas blancas directamente sobre el fondo */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1`}>
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    {tt('school.session.dateTime')}
                  </div>
                  <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                    {translateSchoolWeekday(selectedSessionDetail.dayOfWeek, adminLanguage)} ·{' '}
                    <span className="tabular-nums">{formatSchoolDate(selectedSessionDetail.date, adminLanguage)}</span>
                  </div>
                  <div className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                    {selectedSessionDetail.time}
                  </div>
                </div>

                <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1.5`}>
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    {tt('school.session.courtAccess')}
                  </div>
                  <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white break-words">
                    {localizeCourtName(selectedSessionDetail.courtName, adminLanguage)}
                  </div>
                  <div className="text-[11px] text-[#0B1A2D] dark:text-[#B7F229] inline-flex items-center gap-2 font-mono font-bold flex-wrap">
                    <span>{tt('school.session.pinLabel')} {revealedSchoolPinKey === selectedSessionDetail.id ? '4821#' : '••••'}</span>{' '}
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
                          <span>{tt('school.action.hide')}</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3 h-3" />
                          <span>{tt('school.action.show')}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1`}>
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    {isFemalePlayerName(selectedSessionDetail.coachName)
                      ? tt('school.session.coachFemale')
                      : tt('school.session.coachMale')}
                  </div>
                  <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white break-words">
                    {selectedSessionDetail.coachName}
                  </div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                    {detailVenueLabel || tt('school.kpi.activeVenue')}
                  </div>
                </div>

                <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1`}>
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    {tt('school.session.attendance')}
                  </div>
                  <div className="text-base font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                    {attendanceSummary.attendingCount} / {attendanceSummary.total}
                  </div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                    {attendanceSummary.notifiedAbsencesCount > 0
                      ? tt(
                          attendanceSummary.notifiedAbsencesCount === 1
                            ? 'school.session.absenceOne'
                            : 'school.session.absenceMany',
                          { count: attendanceSummary.notifiedAbsencesCount }
                        )
                      : tt('school.session.noAbsences')}
                  </div>
                </div>
              </div>

              {/* Contenido y notas */}
              <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 shadow-2xs space-y-2`}>
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  {tt('school.session.content')}
                </h2>
                <p className="text-sm font-bold text-[#0B1A2D] dark:text-white leading-snug break-words">
                  {selectedSessionDetail.topic}
                </p>
                {selectedSessionDetail.notes && (
                  <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed pt-1 border-t border-[#E5E7EB]/80 dark:border-[#1A314D]">
                    {tt('school.session.notePrefix', { note: selectedSessionDetail.notes })}
                  </p>
                )}
              </div>

              {/* Alumnos de la sesión sin tarjeta envolvente, con divisiones de línea */}
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    {tt('school.session.studentsTitle')}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setAbsenceStudentName(selectedGroupDetail.students[0] || '');
                      setAbsenceTargetSessionId(selectedSessionDetail.id);
                      setAbsenceReason(tt('school.absence.reasonHealth'));
                      setIsReportAbsenceModalOpen(true);
                    }}
                    className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#8B5CF6]/12 hover:bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 text-[#0B1A2D] dark:text-white font-bold text-xs transition cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <UserMinus className="w-3.5 h-3.5 text-[#8B5CF6]" />
                    <span>{tt('school.action.registerAbsence')}</span>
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
                        ? tt('school.att.present')
                        : attState === 'absent'
                        ? tt('school.att.absent')
                        : attState === 'excused'
                        ? tt('school.att.excused')
                        : hasAbsence
                        ? tt('school.att.notifiedAbsence')
                        : sessionStatus === 'completed'
                        ? tt('school.att.attended')
                        : tt('school.att.confirmed');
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
                              <span>{tt('school.level.label')}</span>{' '}
                              <span className="tabular-nums">
                                {fmtLevel(customerMatch?.level ?? studentRecord?.level ?? 3.5)}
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
                aria-label={tt('school.action.back')}
                title={tt('school.action.back')}
                className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] inline-flex items-center justify-center transition active:scale-95 cursor-pointer shrink-0 shadow-2xs"
              >
                <ArrowLeft className="w-4.5 h-4.5 stroke-[2.2]" />
              </button>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditGroupOrCourse(selectedGroupDetail)}
                  title={isSingleClass ? tt('school.card.editClass') : isGroup ? tt('school.card.editGroup') : tt('school.card.editCourse')}
                  aria-label={isSingleClass ? tt('school.card.editClass') : isGroup ? tt('school.card.editGroup') : tt('school.card.editCourse')}
                  className="min-h-[42px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] font-bold text-xs inline-flex items-center gap-1.5 transition cursor-pointer shadow-2xs whitespace-nowrap"
                >
                  <Edit2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{isSingleClass ? tt('school.card.editClass') : tt('school.card.editShort')}</span>
                </button>

                <div className="relative" ref={detailActionsMenuRef}>
                  <button
                    type="button"
                    onClick={() => setIsDetailActionsMenuOpen((prev) => !prev)}
                    aria-label={tt('school.action.moreActions')}
                    title={tt('school.action.moreActions')}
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
                          setAbsenceReason(tt('school.absence.reasonHealth'));
                          setIsReportAbsenceModalOpen(true);
                        }}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[14px] text-left text-xs font-bold text-[#0B1A2D] dark:text-slate-100 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] flex items-center gap-2.5 transition cursor-pointer"
                      >
                        <UserMinus className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                        <span>{tt('school.action.registerAbsence')}</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setIsDetailActionsMenuOpen(false);
                          setClubNoticeTitle(tt('school.notices.defaultTitle', { name: selectedGroupDetail.name }));
                          setClubNoticeMessage(
                            isSingleClass
                              ? tt('school.notices.defaultClassMsg')
                              : tt('school.notices.defaultGroupMsg')
                          );
                          setIsClubNoticeModalOpen(true);
                        }}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[14px] text-left text-xs font-bold text-[#0B1A2D] dark:text-slate-100 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] flex items-center gap-2.5 transition cursor-pointer"
                      >
                        <Send className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                        <span>{tt('school.action.sendNotice')}</span>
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
                  {translateSchoolLevelLabel(selectedGroupDetail.levelCategory, adminLanguage)}
                </span>
              </div>

              <h1
                ref={schoolDetailTitleRef}
                className="text-[22px] sm:text-[26px] leading-[1.2] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white line-clamp-2 break-words"
              >
                {translateSchoolGroupName(selectedGroupDetail.name, adminLanguage)}
              </h1>

              <p className="text-[13px] font-medium text-[#64748B] dark:text-slate-300 leading-snug tabular-nums">
                {isSingleClass && singleClassInfo
                  ? `${selectedGroupDetail.coachName} · ${singleClassInfo.fullDateTime} · ${localizeCourtName(selectedGroupDetail.courtName, adminLanguage)}`
                  : `${selectedGroupDetail.coachName} · ${selectedGroupDetail.schedule} · ${localizeCourtName(selectedGroupDetail.courtName, adminLanguage)}`}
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
                <span>{tt('school.action.rollCall')}</span>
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
                        {tt('school.detail.studentsOccupancy')}
                      </span>
                      <span className="text-[11px] font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums whitespace-nowrap">
                        {openSpotsCount > 0
                          ? tt(openSpotsCount === 1 ? 'school.spots.freeOne' : 'school.spots.freeMany', { count: openSpotsCount })
                          : tt('school.spots.full')}
                      </span>
                    </div>
                    <div className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                      {tt('school.spots.ofTotal', { current: selectedGroupDetail.students.length, max: selectedGroupDetail.maxStudents })}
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
                        {tt('school.detail.waitingCount', { count: selectedGroupDetail.waitingList.length })}
                      </div>
                    )}
                  </div>

                  <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1`}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      {tt('school.detail.regularSchedule')}
                    </div>
                    <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                      {selectedGroupDetail.days.map((d) => translateSchoolWeekday(d, adminLanguage)).join(', ')}
                    </div>
                    <div className="text-xs font-bold tabular-nums text-[#0B1A2D] dark:text-[#B7F229]">
                      {selectedGroupDetail.schedule}
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                      {tt('school.detail.classesPerWeek', { count: selectedGroupDetail.classesPerWeek || selectedGroupDetail.days.length })}
                    </div>
                  </div>

                  <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1`}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      {tt('school.detail.groupLevel')}
                    </div>
                    <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white [word-spacing:0.08em]">
                      {translateSchoolLevelLabel(selectedGroupDetail.levelCategory, adminLanguage)}
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                      {tt('school.detail.groupContinuousHint')}
                    </div>
                  </div>

                  <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1`}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      {tt('school.detail.monthlyFee')}
                    </div>
                    <div className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white whitespace-nowrap">
                      {tt('school.detail.perMonth', { price: fmtMoney(selectedGroupDetail.memberFee) })}
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-300 tabular-nums whitespace-nowrap">
                      {tt('school.detail.nonMemberPerMonth', { price: fmtMoney(selectedGroupDetail.nonMemberFee) })}
                    </div>
                    {selectedGroupDetail.registrationFee !== undefined && selectedGroupDetail.registrationFee > 0 && (
                      <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums whitespace-nowrap">
                        {tt('school.detail.registrationFee', { price: fmtMoney(selectedGroupDetail.registrationFee) })}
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
                      {tt('school.detail.program')}
                    </div>
                    <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white leading-snug">
                      {translateSchoolDurationLabel(selectedGroupDetail, adminLanguage)}
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                      {selectedGroupDetail.days.map((d) => translateSchoolWeekday(d, adminLanguage)).join(' · ')} · {selectedGroupDetail.schedule}
                    </div>
                  </div>

                  <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1`}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      {tt('school.detail.totalSessions')}
                    </div>
                    <div className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                      {tt('school.detail.totalSessionsCount', { count: allSessions.length })}
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums leading-relaxed">
                      {tt('school.detail.sessionsBreakdown', {
                        completed: completedSessionsCount,
                        inProgress: inProgressSessionsCount,
                        upcoming: upcomingSessionsCount,
                      })}
                    </div>
                  </div>

                  <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1`}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      {tt('school.detail.coursePrice')}
                    </div>
                    <div className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white whitespace-nowrap">
                      {fmtMoney(selectedGroupDetail.memberFee)}{' '}
                      <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">{tt('school.detail.memberWord')}</span>
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-300 tabular-nums whitespace-nowrap">
                      {tt('school.detail.nonMemberPrice', { price: fmtMoney(selectedGroupDetail.nonMemberFee) })}
                    </div>
                    {selectedGroupDetail.registrationFee !== undefined && selectedGroupDetail.registrationFee > 0 && (
                      <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums whitespace-nowrap">
                        {tt('school.detail.registrationFee', { price: fmtMoney(selectedGroupDetail.registrationFee) })}
                      </div>
                    )}
                  </div>

                  <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-2`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                        {tt('school.detail.spots')}
                      </span>
                      <span className="text-[11px] font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums whitespace-nowrap">
                        {openSpotsCount > 0
                          ? tt(openSpotsCount === 1 ? 'school.spots.shortFreeOne' : 'school.spots.shortFreeMany', { count: openSpotsCount })
                          : tt('school.spots.full')}
                      </span>
                    </div>
                    <div className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                      {tt('school.spots.ofTotal', { current: selectedGroupDetail.students.length, max: selectedGroupDetail.maxStudents })}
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
                      {tt('school.session.dateTime')}
                    </div>
                    <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white leading-snug">
                      {singleClassInfo?.fullDate || translateSchoolWeekday(selectedGroupDetail.days[0], adminLanguage)}
                    </div>
                    <div className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                      {singleClassInfo?.timeRange || selectedGroupDetail.schedule}
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                      {translateSchoolDurationLabel(selectedGroupDetail, adminLanguage)}
                    </div>
                  </div>

                  <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1.5`}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      {tt('school.session.court')}
                    </div>
                    <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                      {localizeCourtName(selectedGroupDetail.courtName, adminLanguage)}
                    </div>
                    <div className="text-[11px] text-[#0B1A2D] dark:text-[#B7F229] flex items-center gap-2 font-mono font-bold flex-wrap">
                      <span>{tt('school.session.pinLabel')} {revealedSchoolPinKey === `group-${selectedGroupDetail.id}` ? '4821#' : '••••'}</span>{' '}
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
                            <span>{tt('school.action.hide')}</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3" />
                            <span>{tt('school.action.show')}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs space-y-1`}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      {tt('school.detail.classPrice')}
                    </div>
                    <div className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white whitespace-nowrap">
                      {fmtMoney(selectedGroupDetail.memberFee)}{' '}
                      <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">{tt('school.detail.memberWord')}</span>
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-300 tabular-nums whitespace-nowrap">
                      {tt('school.detail.nonMemberPrice', { price: fmtMoney(selectedGroupDetail.nonMemberFee) })}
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
                title={
                  isFemalePlayerName(selectedGroupDetail.coachName)
                    ? tt('school.session.viewCoachFemale')
                    : tt('school.session.viewCoachMale')
                }
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] font-bold flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold uppercase">
                      {isFemalePlayerName(selectedGroupDetail.coachName)
                        ? tt('school.session.coachFemale')
                        : tt('school.session.coachMale')}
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
                    <div className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold uppercase">
                      {tt('school.detail.recommendedLevel')}
                    </div>
                    <div className="font-bold text-[#0B1A2D] dark:text-white break-words [word-spacing:0.08em]">
                      {translateSchoolLevelLabel(selectedGroupDetail.levelCategory, adminLanguage)}
                    </div>
                  </div>
                </div>
              ) : (
                <div className={`${ADMIN_CARD_CLASS} p-4 shadow-2xs flex items-center gap-3`}>
                  <div className="w-10 h-10 rounded-xl bg-[#0B1A2D]/8 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] font-bold flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold uppercase">
                      {tt('school.session.courtAccessFull')}
                    </div>
                    <div className="font-bold text-[#0B1A2D] dark:text-white truncate">{localizeCourtName(selectedGroupDetail.courtName, adminLanguage)}</div>
                    <div className="text-[10.5px] text-[#0B1A2D] dark:text-[#B7F229] flex items-center gap-2 font-mono font-bold flex-wrap">
                      <span>{tt('school.session.pinLabel')} {revealedSchoolPinKey === `group-${selectedGroupDetail.id}` ? '4821#' : '••••'}</span>{' '}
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
                            <span>{tt('school.action.hide')}</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3" />
                            <span>{tt('school.action.show')}</span>
                          </>
                        )}
                      </button>{' '}
                      <span className="text-[9.5px] font-sans bg-[#0B1A2D]/10 dark:bg-[#B7F229]/15 px-1.5 py-0.5 rounded-xs">
                        {tt('school.session.smartAccessActive')}
                      </span>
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
                      ? tt('school.notes.classTitle')
                      : isGroup
                      ? tt('school.notes.groupTitle')
                      : tt('school.notes.courseTitle')}
                  </h3>
                  <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                    {isSingleClass
                      ? tt('school.notes.classDesc')
                      : isGroup
                      ? tt('school.notes.groupDesc')
                      : tt('school.notes.courseDesc')}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-bold tabular-nums text-[#64748B] dark:text-slate-400">
                {tt('school.notes.count', { count: (selectedGroupDetail.groupNotes || []).length })}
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
                    ? tt('school.notes.classPlaceholder')
                    : isGroup
                    ? tt('school.notes.groupPlaceholder')
                    : tt('school.notes.coursePlaceholder')
                }
                className={`${ADMIN_INPUT_CLASS} flex-1`}
              />
              <button
                type="submit"
                disabled={!groupNoteDraft.trim()}
                className="min-h-[44px] px-5 py-2 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] font-bold text-xs transition cursor-pointer whitespace-nowrap disabled:opacity-45 shrink-0"
              >
                {tt('school.action.saveNote')}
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
                          {translateSchoolSessionLabel(gn.sessionLabel, adminLanguage)}
                        </span>
                      )}
                      <span>{gn.author}</span>
                      <span>·</span>
                      <span>{formatSchoolDate(gn.date, adminLanguage)}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                {isSingleClass
                  ? tt('school.notes.classEmpty')
                  : isGroup
                  ? tt('school.notes.groupEmpty')
                  : tt('school.notes.courseEmpty')}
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
                <span>{tt('school.subtab.sessions', { count: allSessions.length })}</span>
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
                {isSingleClass
                  ? tt('school.subtab.enrolled', { current: selectedGroupDetail.students.length, max: selectedGroupDetail.maxStudents })
                  : tt('school.subtab.students', { current: selectedGroupDetail.students.length, max: selectedGroupDetail.maxStudents })}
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
              <span>{tt('school.subtab.notices', { count: totalNoticesCount })}</span>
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
            const visibleSessions = allSessions
              .filter((s) => {
                const effStatus = getEffectiveSessionStatus(s);
                if (sessionHistoryFilter === 'history') return effStatus === 'completed';
                if (sessionHistoryFilter === 'in_progress') return effStatus === 'in_progress';
                if (sessionHistoryFilter === 'upcoming') return effStatus === 'scheduled';
                return true;
              })
              .sort((a, b) => {
                if (sessionHistoryFilter === 'all') return 0;
                const aDt = parseFlexibleDate(a.date)?.getTime() ?? 0;
                const bDt = parseFlexibleDate(b.date)?.getTime() ?? 0;
                if (aDt !== bDt) {
                  return sessionHistoryFilter === 'history' ? bDt - aDt : aDt - bDt;
                }
                const aTime = (a.time || '').slice(0, 5);
                const bTime = (b.time || '').slice(0, 5);
                return sessionHistoryFilter === 'history'
                  ? bTime.localeCompare(aTime)
                  : aTime.localeCompare(bTime);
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
                        ? tt('school.sessions.groupHeading', { completed: completedSessions.length, total: allSessions.length })
                        : tt('school.sessions.courseHeading', { completed: completedSessions.length, total: allSessions.length })}
                    </span>
                    <span className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                      {tt('school.sessions.stats', {
                        completed: completedSessions.length,
                        inProgress: inProgressCount,
                        upcoming: upcomingCount,
                        pct: fmtPct(avgAttendancePct),
                      })}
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
                    title={tt('school.sessions.holdAnywayTitle')}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {tt('school.sessions.holdAnywayLabel', {
                        value: selectedGroupDetail.holdClassAnywayGlobal
                          ? tt('school.sessions.yes')
                          : tt('school.sessions.no'),
                      })}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleRegenerateSessions}
                    className="min-h-[38px] px-3.5 py-2 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-bold text-[11px] transition flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                    <span>{tt('school.sessions.regenerate')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsAddSessionModalOpen(true)}
                    className="min-h-[38px] px-3.5 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-[11px] transition flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{tt('school.sessions.addManual')}</span>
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
                  {tt('school.sessions.filterAll', { count: allSessions.length })}
                </button>
                <button
                  type="button"
                  aria-pressed={sessionHistoryFilter === 'history'}
                  onClick={() => setSessionHistoryFilter('history')}
                  className={`${ADMIN_CHIP_BASE} ${
                    sessionHistoryFilter === 'history' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  {tt('school.sessions.filterCompleted', { count: completedSessions.length })}
                </button>
                <button
                  type="button"
                  aria-pressed={sessionHistoryFilter === 'in_progress'}
                  onClick={() => setSessionHistoryFilter('in_progress')}
                  className={`${ADMIN_CHIP_BASE} ${
                    sessionHistoryFilter === 'in_progress' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  {tt('school.sessions.filterInProgress', { count: inProgressCount })}
                </button>
                <button
                  type="button"
                  aria-pressed={sessionHistoryFilter === 'upcoming'}
                  onClick={() => setSessionHistoryFilter('upcoming')}
                  className={`${ADMIN_CHIP_BASE} ${
                    sessionHistoryFilter === 'upcoming' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  {tt('school.sessions.filterUpcoming', { count: upcomingCount })}
                </button>
              </AdminHorizontalScroll>

              {/* Lista de sesiones: cada sesión en su propia tarjeta blanca separada sobre el fondo de la página */}
              {visibleSessions.length === 0 ? (
                <div className={`${ADMIN_CARD_CLASS} p-8 text-center text-xs text-[#64748B] dark:text-slate-400 shadow-2xs`}>
                  {tt('school.sessions.empty')}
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
                        ? tt('school.sessionStatus.completed')
                        : effStatus === 'in_progress'
                        ? tt('school.sessionStatus.inProgress')
                        : tt('school.sessionStatus.scheduled');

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
                                {translateSchoolWeekday(session.dayOfWeek, adminLanguage)} ·{' '}
                                <span className="tabular-nums">{formatSchoolDate(session.date, adminLanguage)}</span>
                              </div>
                              <div className="text-[11.5px] font-medium tabular-nums text-[#64748B] dark:text-slate-400 break-words">
                                {session.time} · {localizeCourtName(session.courtName, adminLanguage)}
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
                              {tt('school.session.notePrefix', { note: session.notes })}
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
                            <span>{tt('school.session.pinLabel')} {revealedSchoolPinKey === session.id ? '4821#' : '••••'}</span>{' '}
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedSchoolPinKey(
                                  revealedSchoolPinKey === session.id ? null : session.id
                                )
                              }
                              className="font-sans font-semibold underline cursor-pointer"
                            >
                              {revealedSchoolPinKey === session.id ? tt('school.action.hide') : tt('school.action.show')}
                            </button>
                          </div>
                        </div>

                        <div
                          className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#E5E7EB]/80 dark:border-[#1A314D]"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="text-[11.5px] font-bold min-w-0 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 tabular-nums">
                            <span className="text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
                              {tt('school.session.attendingCount', {
                                attending: attendanceSummary.attendingCount,
                                total: attendanceSummary.total,
                              })}
                            </span>
                            {hasAbsences && (
                              <span className="text-[#8B5CF6] whitespace-nowrap">
                                ·{' '}
                                {tt(
                                  attendanceSummary.notifiedAbsencesCount === 1
                                    ? 'school.session.absenceShortOne'
                                    : 'school.session.absenceShortMany',
                                  { count: attendanceSummary.notifiedAbsencesCount }
                                )}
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
                              {session.holdClassAnyway ? tt('school.session.confirmed') : tt('school.session.confirm')}
                            </button>
                            <button
                              type="button"
                              onClick={() => openRollCallModal(session.id)}
                              className="min-h-[36px] px-3 py-1 rounded-full inline-flex items-center gap-1 bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#B7F229]/25 text-[#0B1A2D] dark:text-slate-200 text-[11px] font-bold border border-[#E5E7EB] dark:border-[#1A314D] cursor-pointer whitespace-nowrap"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>{tt('school.action.rollCallShort')}</span>
                            </button>
                            <button
                              type="button"
                              aria-label={tt('school.session.viewAria', { num: session.sessionNumber })}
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
                    setAbsenceReason(tt('school.absence.reasonHealth'));
                    setIsReportAbsenceModalOpen(true);
                  }}
                  className="min-h-[40px] px-4 py-2 rounded-full bg-[#8B5CF6]/12 hover:bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 text-[#0B1A2D] dark:text-white font-bold text-xs transition cursor-pointer flex items-center gap-1.5"
                >
                  <UserMinus className="w-3.5 h-3.5 text-[#8B5CF6]" />
                  <span>{tt('school.action.registerAbsence')}</span>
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
                          title={tt('school.student.viewProfileCrmTitle')}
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
                                  {tt(individualNotes.length === 1 ? 'school.notes.badgeOne' : 'school.notes.badgeMany', {
                                    count: individualNotes.length,
                                  })}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[#64748B] dark:text-slate-400 flex flex-wrap items-baseline gap-x-1 gap-y-0.5 [word-spacing:0.08em]">
                              <span>
                                {customerMatch?.isMember
                                  ? tt('school.studentMemberOfficial', { role: getAdminMemberRoleLabel(studentName, adminLanguage) })
                                  : isFemalePlayerName(studentName)
                                    ? tt('school.studentRegularFemale')
                                    : tt('school.studentRegularMale')}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-baseline gap-1">
                                <span>{tt('school.level.label')}</span>{' '}
                                <span className="tabular-nums">
                                  {fmtLevel(customerMatch?.level ?? studentRecord?.level ?? 3.5)}
                                </span>
                              </span>
                              {!isSingleClass && studentRecord && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums">
                                    {tt('school.studentAttendancesCount', { count: studentRecord.attendancesCount })}
                                  </span>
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
                              {tt('school.att.notifiedAbsence')}
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-[#0B1A2D] dark:text-[#B7F229] bg-[#B7F229]/25 dark:bg-[#B7F229]/15 px-2.5 py-1 rounded-full whitespace-nowrap">
                              {isSingleClass ? tt('school.studentConfirmedSpot') : tt('school.studentPaid')}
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
                            <span>{tt('school.notes.individual')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAbsenceStudentName(studentName);
                              setAbsenceTargetSessionId(selectedGroupDetail.sessions?.[0]?.id || '');
                              setAbsenceReason(tt('school.absence.reasonHealth'));
                              setIsReportAbsenceModalOpen(true);
                            }}
                            className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#8B5CF6]/12 hover:bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 text-[#0B1A2D] dark:text-white text-[11px] font-bold transition cursor-pointer whitespace-nowrap"
                          >
                            {tt('school.action.reportAbsence')}
                          </button>
                          <button
                            type="button"
                            onClick={() => navigateToPlayerProfile(studentName, 'academy')}
                            className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold transition flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          >
                            <span>{tt('school.action.profile')}</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {latestNote && !isEditingNote && (
                        <div className="pl-12 text-[11px] text-[#64748B] dark:text-slate-300">
                          <span className="font-bold text-[#0B1A2D] dark:text-white">{tt('school.notes.latest')} </span>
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
                                    {formatSchoolDate(entry.date, adminLanguage)}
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
                              placeholder={tt('school.notes.individualPlaceholder', { name: studentName })}
                              className={`${ADMIN_INPUT_CLASS} flex-1`}
                            />
                            <button
                              type="button"
                              disabled={!studentNoteDraft.trim()}
                              onClick={() => handleSaveStudentIndividualNote(studentName, studentNoteDraft)}
                              className="min-h-[40px] px-4 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-[11px] transition cursor-pointer whitespace-nowrap disabled:opacity-45 shrink-0"
                            >
                              {tt('school.action.saveNote')}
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
                    {tt('school.waitingListCount')} ({selectedGroupDetail.waitingList.length})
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
                              tt('school.toast.admittedTitle'),
                              tt('school.toast.admittedDesc', { name: waitStudent }),
                              'success'
                            )
                          }
                          className="text-[10px] font-bold uppercase text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
                        >
                          {tt('school.action.admit')}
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
                    {tt('school.notices.title')}
                  </h3>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    {isSingleClass ? tt('school.notices.classDesc') : tt('school.notices.groupDesc')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setClubNoticeTitle(tt('school.notices.defaultTitle', { name: selectedGroupDetail.name }));
                    setClubNoticeMessage(
                      isSingleClass
                        ? tt('school.notices.defaultClassMsg')
                        : tt('school.notices.defaultGroupMsg')
                    );
                    setIsClubNoticeModalOpen(true);
                  }}
                  className="min-h-[40px] px-4 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs transition flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>{tt('school.action.sendNotice')}</span>
                </button>
              </div>

              <div className="space-y-3">
                {allSessionAbsences.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#8B5CF6]">
                      {tt('school.notices.absencesTitle', { count: allSessionAbsences.length })}
                    </div>
                    {allSessionAbsences.map((ab) => (
                      <div
                        key={ab.id}
                        className="p-4 rounded-2xl bg-[#8B5CF6]/8 dark:bg-[#8B5CF6]/15 border border-[#8B5CF6]/25 space-y-1 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-[#0B1A2D] dark:text-white">
                            {tt('school.notices.absenceHeader', { name: ab.studentName, num: ab.sessionNumber })}
                          </span>
                          <span className="text-[10.5px] font-semibold tabular-nums text-[#64748B] dark:text-slate-300">
                            {formatSchoolDate(ab.sessionDate, adminLanguage)} · {ab.notifiedAt}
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
                          {tt('school.notices.viaChannel', {
                            date: formatSchoolDate(notice.date, adminLanguage),
                            channel: notice.channel.toUpperCase(),
                          })}
                        </span>
                      </div>
                      <p className="text-[#64748B] dark:text-slate-300 leading-relaxed">{notice.message}</p>
                    </div>
                  ))
                ) : allSessionAbsences.length === 0 ? (
                  <div className="text-center py-8 text-[#64748B] dark:text-slate-400 text-xs">
                    {isSingleClass ? tt('school.notices.classEmpty') : tt('school.notices.empty')}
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
            eyebrow={isFemalePlayerName(selectedCoachDetail.name) ? tt('school.coach.eyebrowFemale') : tt('school.coach.eyebrowMale')}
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
                {selectedCoachDetail.paymentStatus === 'paid' ? tt('school.coach.feesPaid') : tt('school.coach.feesPending')}
              </span>
            }
            rightSlot={
              <button
                type="button"
                onClick={() => handleOpenCoachPayment(selectedCoachDetail)}
                className="min-h-[40px] px-4 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs transition flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <DollarSign className="w-4 h-4" />
                <span>{tt('school.coach.registerPayment')}</span>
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
                  {translateSchoolCoachRole(selectedCoachDetail.roleTitle, adminLanguage)}
                </span>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  {translateSchoolCoachCert(selectedCoachDetail.certification, adminLanguage)}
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

            {(() => {
              const coachDerived = getCoachStats(selectedCoachDetail.name, groups);
              return (
                <AdminKPIStrip
                  density="compact"
                  items={[
                    {
                      label: tt('school.coach.hourlyRate'),
                      value: fmtMoney(selectedCoachDetail.hourlyRate),
                      hint: tt('school.coach.teachingBase'),
                      icon: Euro,
                    },
                    {
                      label: tt('school.coach.studentsEnrolledLabel'),
                      value: coachDerived.enrolledStudents,
                      hint: tt('school.coach.assignedLoad'),
                      icon: Users,
                    },
                    {
                      label: tt('school.coach.sessionsTaughtLabel'),
                      value: coachDerived.completedSessions,
                      hint: tt('school.detail.totalSessionsCount', { count: coachDerived.totalSessions }),
                      icon: CalendarDays,
                    },
                    {
                      label: tt('school.coach.rating'),
                      value: `${fmtNum(selectedCoachDetail.rating, 1)} ★`,
                      hint: tt('school.coach.reviewsCount', { count: selectedCoachDetail.reviewsCount }),
                      icon: Award,
                      accent: true,
                    },
                  ]}
                />
              );
            })()}

            <div className="space-y-3 pt-4 border-t border-[#E5E7EB] dark:border-[#1A314D]">
              <h3 className="font-bold text-sm text-[#0B1A2D] dark:text-white">
                {tt('school.coach.assignedGroups')}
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
                          {grp.type === 'single_class'
                            ? tt('school.kind.singleClass')
                            : grp.type === 'group'
                            ? tt('school.kind.group')
                            : tt('school.kind.course')}
                        </div>
                        <div className="text-xs font-bold text-[#0B1A2D] dark:text-white group-hover:text-[#8B5CF6] dark:group-hover:text-[#B7F229] transition break-words">
                          {grp.name}
                        </div>
                        <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                          {tt('school.coach.assignedMeta', {
                            schedule:
                              grp.type === 'single_class'
                                ? getSingleClassDisplayInfo(grp, adminLanguage).fullDateTime
                                : grp.schedule,
                            court: localizeCourtName(grp.courtName, adminLanguage),
                            count: grp.students.length,
                          })}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                    </div>
                  ))}
              </div>
            </div>

            {(() => {
              const allCoachSessions = groups
                .filter((g) => g.coachName === selectedCoachDetail.name)
                .flatMap((g) => g.sessions || [])
                .sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''));
              const COACH_DETAIL_LIMIT = 10;
              const visibleCoachSessions = showAllCoachDetailSessions
                ? allCoachSessions
                : allCoachSessions.slice(0, COACH_DETAIL_LIMIT);
              const hasMoreCoachSessions = allCoachSessions.length > COACH_DETAIL_LIMIT;

              return (
                <div className="space-y-3 pt-4 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="font-bold text-sm text-[#0B1A2D] dark:text-white">
                      {tt('school.coach.scheduledCalendar')}
                    </h3>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                        {tt('school.coach.agendaCount', {
                          shown: visibleCoachSessions.length,
                          total: allCoachSessions.length,
                        })}
                      </span>
                      {hasMoreCoachSessions && (
                        <button
                          type="button"
                          onClick={() => setShowAllCoachDetailSessions((prev) => !prev)}
                          className="min-h-[32px] px-3 py-1 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/70 dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold text-[#0B1A2D] dark:text-slate-200 cursor-pointer"
                        >
                          {showAllCoachDetailSessions
                            ? tt('school.coach.showLessSessions')
                            : tt('school.coach.showAllSessions', { total: allCoachSessions.length })}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden text-xs">
                    {/* Móvil: Tarjetas de sesiones del profesor */}
                    <div className="md:hidden divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
                      {visibleCoachSessions.map((sess, sIdx) => (
                        <div key={sess.id || sIdx} className="p-3.5 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-white">
                              {formatSchoolDate(sess.date, adminLanguage)} · {sess.time}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#B7F229]/25 text-[#0B1A2D] dark:bg-[#B7F229]/15 dark:text-[#B7F229] shrink-0">
                              {getEffectiveSessionStatus(sess) === 'completed'
                                ? tt('school.sessionStatus.completed')
                                : tt('school.session.confirmed')}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="font-semibold text-[#0B1A2D] dark:text-slate-200">
                              {translateSchoolWeekday(sess.dayOfWeek, adminLanguage)}
                            </span>
                            <span className="text-[#0B1A2D] dark:text-[#B7F229] font-bold">{localizeCourtName(sess.courtName, adminLanguage)}</span>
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
                            <th className="py-2.5 px-3">{tt('school.coach.tableDate')}</th>
                            <th className="py-2.5 px-3">{tt('school.coach.tableSchedule')}</th>
                            <th className="py-2.5 px-3">{tt('school.coach.tableDay')}</th>
                            <th className="py-2.5 px-3">{tt('school.coach.tableCourt')}</th>
                            <th className="py-2.5 px-3">{tt('school.coach.tableTopic')}</th>
                            <th className="py-2.5 px-3 text-right">{tt('school.coach.tableStatus')}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] font-medium">
                          {visibleCoachSessions.map((sess, sIdx) => (
                            <tr key={sess.id || sIdx} className="hover:bg-[#F5F7F8] dark:hover:bg-white/[0.03]">
                              <td className="py-2.5 px-3 tabular-nums font-bold text-[#0B1A2D] dark:text-white">
                                {formatSchoolDate(sess.date, adminLanguage)}
                              </td>
                              <td className="py-2.5 px-3 tabular-nums text-[#64748B] dark:text-slate-300">{sess.time}</td>
                              <td className="py-2.5 px-3 font-bold text-[#0B1A2D] dark:text-white">
                                {translateSchoolWeekday(sess.dayOfWeek, adminLanguage)}
                              </td>
                              <td className="py-2.5 px-3 text-[#0B1A2D] dark:text-[#B7F229] font-bold">{localizeCourtName(sess.courtName, adminLanguage)}</td>
                              <td className="py-2.5 px-3 text-[#64748B] dark:text-slate-400 max-w-xs line-clamp-2 break-words">{sess.topic}</td>
                              <td className="py-2.5 px-3 text-right">
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#B7F229]/25 text-[#0B1A2D] dark:bg-[#B7F229]/15 dark:text-[#B7F229]">
                                  {getEffectiveSessionStatus(sess) === 'completed'
                                    ? tt('school.sessionStatus.completed')
                                    : tt('school.session.confirmed')}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              );
            })()}

            <div className="space-y-3 pt-4 border-t border-[#E5E7EB] dark:border-[#1A314D]">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <h3 className="font-bold text-sm text-[#0B1A2D] dark:text-white">
                    {tt('school.coach.paymentHistory')}
                  </h3>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">{tt('school.coach.paymentHistoryDesc')}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenCoachPayment(selectedCoachDetail)}
                  className="min-h-[40px] px-4 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs transition flex items-center gap-1.5 cursor-pointer"
                >
                  <DollarSign className="w-3.5 h-3.5" />
                  <span>{tt('school.coach.paySettlement')}</span>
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
                          {fmtMoney(pay.amount)}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                        <span>
                          {formatSchoolDate(pay.date, adminLanguage)} · {translateSchoolPaymentMethod(pay.method, adminLanguage)}
                        </span>
                        <span>{tt('school.coach.refPrefix', { ref: pay.reference })}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Escritorio: Tabla */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-400 font-bold border-b border-[#E5E7EB] dark:border-[#1A314D] text-[10px] uppercase">
                      <tr>
                        <th className="py-2.5 px-3">{tt('school.coach.tableDate')}</th>
                        <th className="py-2.5 px-3">{tt('school.coach.tableConcept')}</th>
                        <th className="py-2.5 px-3">{tt('school.coach.tableMethod')}</th>
                        <th className="py-2.5 px-3">{tt('school.coach.tableReference')}</th>
                        <th className="py-2.5 px-3 text-right">{tt('school.coach.tableAmountPaid')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] font-medium">
                      {(selectedCoachDetail.paymentHistory || []).map((pay) => (
                        <tr key={pay.id} className="hover:bg-[#F5F7F8] dark:hover:bg-white/[0.03]">
                          <td className="py-2.5 px-3 tabular-nums font-bold text-[#0B1A2D] dark:text-white">
                            {formatSchoolDate(pay.date, adminLanguage)}
                          </td>
                          <td className="py-2.5 px-3 text-[#0B1A2D] dark:text-slate-200">{pay.concept}</td>
                          <td className="py-2.5 px-3 text-[#64748B] dark:text-slate-400">
                            {translateSchoolPaymentMethod(pay.method, adminLanguage)}
                          </td>
                          <td className="py-2.5 px-3 tabular-nums text-[11px] text-[#64748B] dark:text-slate-400">{pay.reference}</td>
                          <td className="py-2.5 px-3 text-right tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                            {fmtMoney(pay.amount)}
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
            title={tt('school.title')}
            allowAllVenues={true}
            rightSlot={
              <div className="relative shrink-0" ref={actionMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsActionMenuOpen((prev) => !prev)}
                  className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
                  title={tt('school.addMenuAria')}
                  aria-label={tt('school.addMenuAria')}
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
                        setGroupFormData((prev) => ({
                          ...prev,
                          levelCategory: tt('school.groupForm.defaultLevel'),
                        }));
                        setIsNewGroupModalOpen(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-[14px] text-left text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] dark:hover:text-[#B7F229] flex items-center gap-2.5 transition cursor-pointer"
                    >
                      <span>{tt('school.menu.newCourse')}</span>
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
                          levelCategory: tt('school.classForm.defaultLevel'),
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
                      <span>{tt('school.menu.newClass')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsActionMenuOpen(false);
                        setIsNewStudentModalOpen(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-[14px] text-left text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] dark:hover:text-[#B7F229] flex items-center gap-2.5 transition cursor-pointer"
                    >
                      <span>{tt('school.menu.newStudent')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsActionMenuOpen(false);
                        setIsNewCoachModalOpen(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-[14px] text-left text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] dark:hover:text-[#B7F229] flex items-center gap-2.5 transition cursor-pointer"
                    >
                      <span>{tt('school.menu.newCoach')}</span>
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
                label: tt('school.kpi.courses'),
                value: venueScopedCourses.length,
                hint: isAllVenues
                  ? tt('school.kpi.allVenues')
                  : realVenues.find((v) => v.id === effectiveVenueId)?.shortName
                    ? localizeVenueName(realVenues.find((v) => v.id === effectiveVenueId)?.shortName, adminLanguage)
                    : tt('school.kpi.activeVenue'),
                icon: GraduationCap,
              },
              {
                label: tt('school.kpi.students'),
                value: venueScopedStudents.length,
                hint: tt(totalOpenSpotsCount === 1 ? 'school.spots.freeOne' : 'school.spots.freeMany', { count: totalOpenSpotsCount }),
                icon: Users,
                accent: true,
              },
              {
                label: tt('school.kpi.coaches'),
                value: venueScopedCoaches.length,
                hint: tt('school.kpi.coachesHint'),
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
                placeholder={tt('school.searchPlaceholder')}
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
                {tt('school.tabs.courses')}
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
                {tt('school.tabs.classes')}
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
                {tt('school.tabs.students')}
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
                {tt('school.tabs.coaches')}
              </button>
            </AdminHorizontalScroll>
          </div>

          {/* =====================================================================
              PESTAÑA: CURSOS Y CLASES
              ===================================================================== */}
          {(activeMainTab === 'courses' || activeMainTab === 'classes') && (
            displayedGroups.length === 0 ? (
              <div className={`${ADMIN_CARD_CLASS} p-10 text-center space-y-3 mb-8`}>
                <div className="w-11 h-11 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-400 mx-auto flex items-center justify-center">
                  <Search className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                  {tt('school.empty.searchTitle')}
                </h3>
                <p className="text-xs text-[#64748B] dark:text-slate-400 max-w-sm mx-auto">
                  {tt('school.empty.searchDesc')}
                </p>
                {search.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="min-h-[40px] px-4 py-2 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/70 dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-slate-200 transition cursor-pointer"
                  >
                    {tt('school.empty.clearSearch')}
                  </button>
                )}
              </div>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 mb-8">
              {displayedGroups.map((group) => {
                const enrolledCount = group.students.length;
                const isFull = enrolledCount >= group.maxStudents;
                const openSpots = Math.max(0, group.maxStudents - enrolledCount);
                const isSingleClass = group.type === 'single_class';
                const courseTypeLabel =
                  group.type === 'group'
                    ? tt('school.type.group')
                    : group.type === 'course_quarterly'
                    ? tt('school.type.quarterly')
                    : group.type === 'course_monthly'
                    ? tt('school.type.monthly')
                    : tt('school.type.singleClass');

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
                            <span className="whitespace-nowrap [word-spacing:0.08em]">
                              {translateSchoolLevelLabel(group.levelCategory, adminLanguage)}
                            </span>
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
                            {translateSchoolGroupName(group.name, adminLanguage)}
                          </h2>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-lg font-extrabold tabular-nums text-[#0B1A2D] dark:text-white leading-none whitespace-nowrap">
                            {fmtMoney(group.memberFee)}
                            <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 ml-1">
                              / {tt(isSingleClass ? 'school.card.sessionUnit' : 'school.card.monthUnit')}
                            </span>
                          </div>
                          <div className="text-xs sm:text-[13px] text-[#64748B] dark:text-slate-400 tabular-nums mt-1.5 whitespace-nowrap">
                            {tt('school.card.memberExt', { price: fmtMoney(group.nonMemberFee) })}
                          </div>
                        </div>
                      </div>

                      {isSingleClass ? (
                        (() => {
                          const singleInfo = getSingleClassDisplayInfo(group, adminLanguage);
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
                                  <span className="truncate">{localizeCourtName(group.courtName, adminLanguage)}</span>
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
                            <span className="truncate">{localizeCourtName(group.courtName, adminLanguage)}</span>
                          </div>
                        </div>
                      )}

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#64748B] dark:text-slate-400 font-medium tabular-nums">
                            {tt('school.card.studentsRatio')}{' '}
                            <strong className="text-[#0B1A2D] dark:text-white">{enrolledCount}</strong>/{group.maxStudents}
                          </span>
                          <span
                            className={`text-[11px] font-bold tabular-nums ${
                              openSpots > 0
                                ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                                : 'text-[#64748B] dark:text-slate-500'
                            }`}
                          >
                            {openSpots > 0
                              ? tt(openSpots === 1 ? 'school.spots.freeOne' : 'school.spots.freeMany', { count: openSpots })
                              : tt('school.spots.full')}
                          </span>
                        </div>

                        <div className="w-full h-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isFull ? 'bg-[#0B1A2D] dark:bg-slate-400' : 'bg-[#B7F229]'
                            }`}
                            style={{ width: `${Math.min(100, (enrolledCount / Math.max(1, group.maxStudents)) * 100)}%` }}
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
                            title={tt('school.card.notifyGroupTitle')}
                          >
                            <Megaphone className="w-3 h-3 text-[#0B1A2D] dark:text-[#B7F229]" />
                            <span>{tt('school.card.notifyGroup')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmPublishClass(group)}
                            className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] text-[#64748B] dark:text-slate-300 font-semibold text-[11px] flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                            title={tt('school.card.publishTitle')}
                          >
                            <Bell className="w-3 h-3" />
                            <span>{group.publishedAsOpen ? tt('school.publishedSpots') : tt('school.publishSpots')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setInviteModalGroup(group)}
                            className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] text-[#64748B] dark:text-slate-300 font-semibold text-[11px] flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                            title={tt('school.card.inviteTitle')}
                          >
                            <UserPlus className="w-3 h-3" />
                            <span>{tt('school.inviteToCover')}</span>
                          </button>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditGroupOrCourse(group)}
                            className="w-11 h-11 rounded-full inline-flex items-center justify-center shrink-0 bg-[#F5F7F8] hover:bg-[#E5E7EB]/60 dark:bg-[#071220] dark:hover:bg-[#132A45] text-[#64748B] dark:text-slate-300 transition cursor-pointer"
                            title={
                              isSingleClass
                                ? tt('school.card.editClass')
                                : group.type === 'group'
                                ? tt('school.card.editGroup')
                                : tt('school.card.editCourse')
                            }
                            aria-label={
                              isSingleClass
                                ? tt('school.card.editClass')
                                : group.type === 'group'
                                ? tt('school.card.editGroup')
                                : tt('school.card.editCourse')
                            }
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteGroup(group)}
                            className="w-11 h-11 rounded-full inline-flex items-center justify-center shrink-0 bg-[#F5F7F8] hover:bg-[#E5E7EB]/60 dark:bg-[#071220] dark:hover:bg-[#132A45] text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition cursor-pointer"
                            title={tt('school.card.delete')}
                            aria-label={tt('school.card.delete')}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => openGroupDetail(group)}
                          className="min-h-[44px] px-4 py-2 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] hover:bg-[#132A45] dark:hover:brightness-95 text-white dark:text-[#0B1A2D] font-bold text-xs transition flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                          title={
                            isSingleClass
                              ? tt('school.card.viewClassTitle')
                              : group.type === 'group'
                              ? tt('school.card.viewGroupTitle')
                              : tt('school.card.viewCourseTitle')
                          }
                        >
                          <span>
                            {isSingleClass
                              ? tt('school.card.viewClass')
                              : group.type === 'group'
                              ? tt('school.card.viewGroup')
                              : tt('school.card.viewCourse')}
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-[#B7F229] dark:text-[#0B1A2D]" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            )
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
                  {tt('school.filterAllStudents')} ({venueScopedStudents.length})
                </button>
                <button
                  type="button"
                  aria-pressed={studentFilter === 'regular'}
                  onClick={() => setStudentFilter('regular')}
                  className={`${ADMIN_CHIP_BASE} ${
                    studentFilter === 'regular' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  {tt('school.filterGroupStudents')}
                </button>
                <button
                  type="button"
                  aria-pressed={studentFilter === 'single'}
                  onClick={() => setStudentFilter('single')}
                  className={`${ADMIN_CHIP_BASE} ${
                    studentFilter === 'single' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  {tt('school.filterSingleStudents')}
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
                                  <span>{tt('school.level.label')}</span>{' '}
                                  <span className="tabular-nums">{fmtLevel(st.level)}</span>
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">
                                  {tt('school.studentSessionsCount', { count: st.attendancesCount })}
                                </span>
                              </div>
                            </div>
                          </button>
                          {st.paymentStatus === 'paid' ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#B7F229]/25 text-[#0B1A2D] dark:bg-[#B7F229]/15 dark:text-[#B7F229] shrink-0 inline-flex items-center gap-1">
                              <Check className="w-3 h-3" />
                              {tt('school.studentPaid')}
                            </span>
                          ) : st.paymentStatus === 'pending' ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#8B5CF6]/15 text-[#0B1A2D] dark:bg-[#8B5CF6]/20 dark:text-white border border-[#8B5CF6]/30 shrink-0 inline-flex items-center gap-1">
                              <Clock className="w-3 h-3 text-[#8B5CF6]" />
                              {tt('school.studentPending')}
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D] shrink-0">
                              {isFemalePlayerName(st.name) ? tt('school.studentScholarshipFemale') : tt('school.studentScholarshipMale')}
                            </span>
                          )}
                        </div>

                        <div className="text-[11px] text-[#64748B] dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-[#0B1A2D] dark:text-slate-200">
                            {(() => {
                              const enrolledGroups = groups.filter((g) => g.students.includes(st.name));
                              if (enrolledGroups.length === 0) return translateSchoolGroupName(st.groupName, adminLanguage);
                              return enrolledGroups
                                .map((g) => translateSchoolGroupName(g.name, adminLanguage))
                                .join(' · ');
                            })()}
                          </span>
                          <span>
                            · {st.type === 'regular' ? tt('school.studentModalityRegular') : tt('school.studentModalitySingle')}
                          </span>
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
                              <span>{tt('school.notes.buttonCount', { count: st.individualNotes?.length || 0 })}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                triggerDemoToast(
                                  tt('school.toast.whatsappTitle'),
                                  tt('school.toast.whatsappDesc', { name: st.name, phone: st.phone }),
                                  'info'
                                )
                              }
                              className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-[#B7F229] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] cursor-pointer"
                              title={tt('school.action.contact')}
                              aria-label={tt('school.action.contact')}
                            >
                              <MessageCircle className="w-4 h-4" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => navigateToPlayerProfile(st.name, 'academy')}
                            className="min-h-[34px] px-3 py-1 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold text-[#0B1A2D] dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>{tt('school.action.profile')}</span>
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
                        <th className="py-3 px-4">{tt('school.table.student')}</th>
                        <th className="py-3 px-4">{tt('school.table.level')}</th>
                        <th className="py-3 px-4">{tt('school.table.modalityCourse')}</th>
                        <th className="py-3 px-4">{tt('school.table.feeStatus')}</th>
                        <th className="py-3 px-4">{tt('school.table.attendances')}</th>
                        <th className="py-3 px-4 text-right">{tt('school.table.actions')}</th>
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
                                title={tt('school.student.viewProfileTitle')}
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
                                {fmtLevel(st.level)}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <div className="text-[#0B1A2D] dark:text-white font-medium">
                                {(() => {
                                  const enrolledGroups = groups.filter((g) => g.students.includes(st.name));
                                  if (enrolledGroups.length === 0) return translateSchoolGroupName(st.groupName, adminLanguage);
                                  return enrolledGroups
                                    .map((g) => translateSchoolGroupName(g.name, adminLanguage))
                                    .join(' · ');
                                })()}
                              </div>
                              <div className="text-[10px] text-[#64748B] dark:text-slate-400 flex flex-wrap items-center gap-1.5 mt-0.5">
                                <span>
                                  {st.type === 'regular' ? tt('school.studentModalityRegular') : tt('school.studentModalitySingle')}
                                </span>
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
                                  {tt('school.studentPaid')}
                                </span>
                              ) : st.paymentStatus === 'pending' ? (
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#8B5CF6]/15 text-[#0B1A2D] dark:bg-[#8B5CF6]/20 dark:text-white border border-[#8B5CF6]/30 inline-flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-[#8B5CF6]" />
                                  {tt('school.studentPending')}
                                </span>
                              ) : (
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]">
                                  {isFemalePlayerName(st.name) ? tt('school.studentScholarshipFemale') : tt('school.studentScholarshipMale')}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 tabular-nums font-bold text-[#0B1A2D] dark:text-white">
                              {tt('school.studentSessionsCount', { count: st.attendancesCount })}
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
                                  title={tt('school.notes.buttonTitle')}
                                >
                                  <FileText className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                                  <span>{tt('school.notes.buttonCount', { count: st.individualNotes?.length || 0 })}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => navigateToPlayerProfile(st.name, 'academy')}
                                  className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 text-[11px] font-bold transition flex items-center gap-1 cursor-pointer border border-[#E5E7EB] dark:border-[#1A314D] whitespace-nowrap"
                                  title={tt('school.student.viewProfileTitle')}
                                >
                                  <span>{tt('school.action.profile')}</span>
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    triggerDemoToast(
                                      tt('school.toast.whatsappTitle'),
                                      tt('school.toast.whatsappDesc', { name: st.name, phone: st.phone }),
                                      'info'
                                    )
                                  }
                                  className="w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0 text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-[#B7F229] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                                  title={tt('school.action.contact')}
                                  aria-label={tt('school.action.contact')}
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
                    {tt('school.coach.cardsTab', { count: venueScopedCoaches.length })}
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
                    <span>{tt('school.coach.calendarTab')}</span>
                  </button>
                </AdminHorizontalScroll>

                {coachCalendarView && (
                  <div className="flex items-center gap-2 pr-1">
                    <span className="font-bold text-[#64748B] dark:text-slate-400">{tt('school.coach.filterLabel')}</span>{' '}
                    <select
                      value={selectedCoachFilter}
                      onChange={(e) => setSelectedCoachFilter(e.target.value)}
                      className="min-h-[40px] px-3.5 py-2 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] font-bold text-[#0B1A2D] dark:text-white"
                    >
                      <option value="all">{tt('school.coach.filterAll')}</option>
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
                              {translateSchoolCoachRole(coach.roleTitle, adminLanguage)}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#64748B] dark:text-slate-400 font-semibold mt-0.5 tabular-nums">
                              <Star className="w-3 h-3 fill-[#B7F229] text-[#0B1A2D] dark:text-[#B7F229]" />
                              <span className="text-[#0B1A2D] dark:text-white">{fmtNum(coach.rating, 1)}</span>
                              <span>({coach.reviewsCount})</span>
                              {isMultiVenueActive && isAllVenues && (() => {
                                const assigned = coach.venueIds?.length
                                  ? coach.venueIds
                                  : coach.venueId
                                  ? [coach.venueId]
                                  : [];
                                let vLabel = '';
                                if (assigned.includes('all')) {
                                  vLabel = tt('school.kpi.allVenues');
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
                          {translateSchoolCoachCert(coach.certification, adminLanguage)}
                        </p>

                        {(() => {
                          const cardStats = getCoachStats(coach.name, venueScopedGroups);
                          return (
                            <div className="py-2.5 border-y border-[#E5E7EB] dark:border-[#1A314D] grid grid-cols-2 gap-3 text-xs">
                              <div>
                                <span className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold uppercase block">
                                  {tt('school.coach.rateShort')}
                                </span>
                                <span className="font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                                  {fmtMoney(coach.hourlyRate)}/h
                                </span>
                              </div>
                              <div>
                                <span className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold uppercase block">
                                  {tt('school.coach.weeklyLoad')}
                                </span>
                                <span className="font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                                  {coach.weeklyHours}h
                                </span>
                              </div>
                              <div>
                                <span className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold uppercase block">
                                  {tt('school.coach.studentsEnrolledLabel')}
                                </span>
                                <span className="font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                                  {cardStats.enrolledStudents}
                                </span>
                              </div>
                              <div>
                                <span className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold uppercase block">
                                  {tt('school.coach.sessionsTaughtLabel')}
                                </span>
                                <span className="font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                                  {cardStats.completedSessions}
                                </span>
                              </div>
                            </div>
                          );
                        })()}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openCoachDetail(coach)}
                          className="flex-1 min-h-[44px] px-4 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:brightness-95 text-white dark:text-[#0B1A2D] font-bold text-xs transition cursor-pointer text-center whitespace-nowrap"
                        >
                          {tt('school.coachProfile')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenCoachPayment(coach)}
                          className="w-11 h-11 rounded-full inline-flex items-center justify-center shrink-0 bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold transition cursor-pointer"
                          title={tt('school.coach.paySettlementTitle')}
                          aria-label={tt('school.coach.paySettlementTitle')}
                        >
                          <DollarSign className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (() => {
                const allAgendaSessions = venueScopedGroups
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
                  .sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''));
                const AGENDA_LIMIT = 15;
                const visibleAgendaSessions = showAllCoachAgenda
                  ? allAgendaSessions
                  : allAgendaSessions.slice(0, AGENDA_LIMIT);
                const hasMoreAgenda = allAgendaSessions.length > AGENDA_LIMIT;

                return (
                <div className={`${ADMIN_CARD_CLASS} overflow-hidden shadow-xs`}>
                  <div className="p-4 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                        {tt('school.coach.agendaTitle', {
                          filter: selectedCoachFilter !== 'all' ? selectedCoachFilter : tt('school.coach.filterAll'),
                        })}
                      </h3>
                      <p className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                        {tt('school.coach.agendaCount', {
                          shown: visibleAgendaSessions.length,
                          total: allAgendaSessions.length,
                        })}
                      </p>
                    </div>
                    {hasMoreAgenda && (
                      <button
                        type="button"
                        onClick={() => setShowAllCoachAgenda((prev) => !prev)}
                        className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/70 dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold text-[#0B1A2D] dark:text-slate-200 cursor-pointer"
                      >
                        {showAllCoachAgenda
                          ? tt('school.coach.showLessSessions')
                          : tt('school.coach.showAllSessions', { total: allAgendaSessions.length })}
                      </button>
                    )}
                  </div>
                  {/* Móvil: Tarjetas de agenda por profesor */}
                  <div className="md:hidden divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
                    {visibleAgendaSessions.map((sess, idx) => (
                        <div key={sess.id || idx} className="p-4 space-y-2 text-xs">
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
                              {formatSchoolDate(sess.date, adminLanguage)}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                            {sess.time} · {localizeCourtName(sess.courtName, adminLanguage)}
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
                              {sess.groupItem.type === 'single_class' ? tt('school.card.viewClass') : tt('school.card.viewCourse')}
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
                          <th className="py-3 px-4">{tt('school.coach.agendaColCoach')}</th>
                          <th className="py-3 px-4">{tt('school.coach.agendaColDateTime')}</th>
                          <th className="py-3 px-4">{tt('school.coach.agendaColCourse')}</th>
                          <th className="py-3 px-4">{tt('school.coach.agendaColCourt')}</th>
                          <th className="py-3 px-4">{tt('school.coach.agendaColTopic')}</th>
                          <th className="py-3 px-4 text-right">{tt('school.coach.agendaColAction')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] font-medium">
                        {visibleAgendaSessions.map((sess, idx) => (
                            <tr key={sess.id || idx} className="hover:bg-[#F5F7F8] dark:hover:bg-white/[0.03] transition">
                              <td className="py-3 px-4 font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                                <GraduationCap className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                                <span>{sess.coachName}</span>
                              </td>
                              <td className="py-3 px-4">
                                <div className="tabular-nums font-bold text-[#0B1A2D] dark:text-white">
                                  {formatSchoolDate(sess.date, adminLanguage)}
                                </div>
                                <div className="text-[11px] tabular-nums text-[#64748B] dark:text-slate-400">{sess.time}</div>
                              </td>
                              <td className="py-3 px-4 font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                                {sess.groupName}
                              </td>
                              <td className="py-3 px-4">{localizeCourtName(sess.courtName, adminLanguage)}</td>
                              <td className="py-3 px-4 text-[#64748B] dark:text-slate-400 max-w-xs line-clamp-2 break-words">{sess.topic}</td>
                              <td className="py-3 px-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => {
                                    openGroupDetail(sess.groupItem);
                                  }}
                                  className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold transition cursor-pointer"
                                >
                                  {sess.groupItem.type === 'single_class' ? tt('school.card.viewClass') : tt('school.card.viewCourse')}
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                );
              })()}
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
              ? tt('school.modals.editGroupOnlyTitle')
              : tt('school.modals.editGroupTitle')
            : tt('school.modals.newGroupTitle')
        }
        eyebrow={groupFormData.periodicity === 'group' ? tt('school.groupForm.eyebrowGroup') : tt('school.groupForm.eyebrowCourse')}
        formId="school-group-form"
        summaryLeft={groupFormData.name.trim() || tt('school.groupForm.newPlaceholder')}
        summaryRight={tt('school.groupForm.summaryRight', {
          price: fmtMoney(groupFormData.memberFee),
          max: groupFormData.maxStudents,
        })}
        submitLabel={editingGroup ? tt('school.action.saveChanges') : tt('school.groupForm.submitCreate')}
        maxWidthClass="sm:max-w-xl"
      >
        <form id="school-group-form" onSubmit={handleGroupSubmit} className="space-y-4">
          <AdminFormSection>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {groupFormData.periodicity === 'group' ? tt('school.groupForm.nameGroup') : tt('school.groupForm.nameCourse')}
              </label>
              <input
                type="text"
                required
                placeholder={tt('school.groupForm.namePlaceholder')}
                value={groupFormData.name}
                onChange={(e) => setGroupFormData({ ...groupFormData, name: e.target.value })}
                className={`${ADMIN_INPUT_CLASS} font-bold`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.groupForm.periodicity')}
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
                  <option value="group">{tt('school.groupForm.optGroup')}</option>
                  <option value="course_monthly">{tt('school.groupForm.optMonthly')}</option>
                  <option value="course_quarterly">{tt('school.groupForm.optQuarterly')}</option>
                </select>
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.groupForm.level')}
                </label>
                <input
                  type="text"
                  value={groupFormData.levelCategory}
                  onChange={(e) => setGroupFormData({ ...groupFormData, levelCategory: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>
          </AdminFormSection>

          <AdminFormSection>
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.groupForm.coach')}
                </label>
                <select
                  value={groupFormData.coachName}
                  onChange={(e) => setGroupFormData({ ...groupFormData, coachName: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                >
                  {coachesList.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name} ({translateSchoolCoachRole(c.roleTitle, adminLanguage)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.groupForm.court')}
                </label>
                <select
                  value={groupFormData.courtName}
                  onChange={(e) => setGroupFormData({ ...groupFormData, courtName: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                >
                  {venueCourts.map((court) => (
                    <option key={court.id} value={court.name}>
                      {localizeCourtName(court.name, adminLanguage)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.groupForm.schedule')}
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
                  {tt('school.groupForm.maxStudents')}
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
          </AdminFormSection>

          <AdminFormSection title={tt('school.groupForm.feesSection')}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.groupForm.regFee')}
                </label>
                <input
                  type="number"
                  step="1"
                  value={groupFormData.registrationFee}
                  onChange={(e) => setGroupFormData({ ...groupFormData, registrationFee: Number(e.target.value) })}
                  className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                />
              </div>
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.groupForm.memberFee')}
                </label>
                <input
                  type="number"
                  step="1"
                  value={groupFormData.memberFee}
                  onChange={(e) => setGroupFormData({ ...groupFormData, memberFee: Number(e.target.value) })}
                  className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
                />
              </div>
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.groupForm.nonMemberFee')}
                </label>
                <input
                  type="number"
                  step="1"
                  value={groupFormData.nonMemberFee}
                  onChange={(e) => setGroupFormData({ ...groupFormData, nonMemberFee: Number(e.target.value) })}
                  className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                />
              </div>
            </div>
          </AdminFormSection>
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
            ? tt('school.classForm.editTitle')
            : tt('school.modals.newClassTitle')
        }
        eyebrow={tt('school.classForm.eyebrow')}
        formId="school-class-form"
        summaryLeft={
          classFormData.name.trim() ||
          (editingSingleClass ? tt('school.classForm.editTitle') : tt('school.classForm.newPlaceholder'))
        }
        summaryRight={tt('school.classForm.summaryRight', { price: fmtMoney(classFormData.memberFee) })}
        submitLabel={editingSingleClass ? tt('school.classForm.submitEdit') : tt('school.classForm.submitCreate')}
        maxWidthClass="sm:max-w-xl"
      >
        <form id="school-class-form" onSubmit={handleClassSubmit} className="space-y-4">
          <AdminFormSection>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('school.classForm.nameLabel')}
              </label>
              <input
                type="text"
                required
                placeholder={tt('school.classForm.namePlaceholder')}
                value={classFormData.name}
                onChange={(e) => setClassFormData({ ...classFormData, name: e.target.value })}
                className={`${ADMIN_INPUT_CLASS} font-bold`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.classForm.dateLabel')}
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
                  {tt('school.classForm.scheduleLabel')}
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
                  {tt('school.classForm.levelLabel')}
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
                  {tt('school.classForm.maxSpotsLabel')}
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
          </AdminFormSection>

          <AdminFormSection>
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.classForm.coachLabel')}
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
                  {tt('school.classForm.courtLabel')}
                </label>
                <select
                  value={classFormData.courtName}
                  onChange={(e) => setClassFormData({ ...classFormData, courtName: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                >
                  {venueCourts.map((court) => (
                    <option key={court.id} value={court.name}>
                      {localizeCourtName(court.name, adminLanguage)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </AdminFormSection>

          <AdminFormSection>
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.classForm.memberPriceLabel')}
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={classFormData.memberFee}
                  onChange={(e) => setClassFormData({ ...classFormData, memberFee: Number(e.target.value) })}
                  className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
                />
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.classForm.nonMemberPriceLabel')}
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={classFormData.nonMemberFee}
                  onChange={(e) => setClassFormData({ ...classFormData, nonMemberFee: Number(e.target.value) })}
                  className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                />
              </div>
            </div>
          </AdminFormSection>

          <AdminFormSection>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('school.classForm.notesLabel')}
              </label>
              <input
                type="text"
                placeholder={tt('school.classForm.notesPlaceholder')}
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
                <span className="font-semibold text-[13px]">{tt('school.classForm.publishOpenLabel')}</span>
              </label>
            </div>
          </AdminFormSection>
        </form>
      </AdminFormSheet>

      {/* =====================================================================
          SHEET: ENVIAR INVITACIÓN DIRECTA PARA CUBRIR HUECOS
          ===================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(inviteModalGroup)}
        onClose={() => setInviteModalGroup(null)}
        title={tt('school.inviteModalTitle')}
        subtitle={
          inviteModalGroup
            ? tt('school.inviteModalSubtitle', {
                name: inviteModalGroup.name,
                spots: Math.max(0, inviteModalGroup.maxStudents - inviteModalGroup.students.length),
                schedule:
                  inviteModalGroup.type === 'single_class'
                    ? getSingleClassDisplayInfo(inviteModalGroup, adminLanguage).fullDateTime
                    : inviteModalGroup.schedule,
              })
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
              {tt('school.action.cancel')}
            </button>
            <button type="submit" form="school-invite-form" className={ADMIN_BTN_PRIMARY}>
              <Send className="w-3.5 h-3.5" />
              <span>{tt('school.sendDirectInvite')}</span>
            </button>
          </div>
        }
      >
        <form id="school-invite-form" onSubmit={handleSendDirectInvite} className="space-y-4">
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              {tt('school.invite.selectUser')}
            </label>
            <select
              value={inviteSelectedUser}
              onChange={(e) => setInviteSelectedUser(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            >
              <option value="Carlos Méndez">
                Carlos Méndez ({tt('school.level.value', { level: fmtLevel(3.85) })} · {tt('school.invite.memberTag')})
              </option>
              <option value="Diego Soto">
                Diego Soto ({tt('school.level.value', { level: fmtLevel(3.9) })} · {tt('school.invite.memberTag')})
              </option>
              <option value="Javier Fraga">
                Javier Fraga ({tt('school.level.value', { level: fmtLevel(4.1) })} · {tt('school.invite.nonMemberTag')})
              </option>
              <option value="Elena Permuy">
                Elena Permuy ({tt('school.level.value', { level: fmtLevel(3.5) })} · {tt('school.invite.memberTagFem')})
              </option>
              <option value="Rodrigo Suárez">Rodrigo Suárez ({tt('school.invite.waitlistTag')})</option>
              <option value="Marta Carballo">Marta Carballo ({tt('school.invite.waitlistTag')})</option>
            </select>
          </div>

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              {tt('school.invite.channelLabel')}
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
                {tt('school.invite.channelAppPush')}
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
                {tt('school.inviteChannelWhatsApp')}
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
                {tt('school.invite.channelEmailShort')}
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
        title={tt('school.publishSpotsTitle')}
        description={
          confirmPublishClass
            ? tt('school.publish.desc', {
                name: confirmPublishClass.name,
                spots: Math.max(0, confirmPublishClass.maxStudents - confirmPublishClass.students.length),
              })
            : ''
        }
        confirmLabel={tt('school.publish.confirm')}
      />

      {/* =====================================================================
          SHEET: NOTIFICAR A GRUPO DE JUGADORES
          ===================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(notifyGroupSchoolItem)}
        onClose={() => setNotifyGroupSchoolItem(null)}
        title={tt('school.notify.title')}
        subtitle={tt('school.notify.subtitle')}
        maxWidthClass="sm:max-w-lg"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setNotifyGroupSchoolItem(null)}
              className={ADMIN_BTN_SECONDARY}
            >
              {tt('school.action.cancel')}
            </button>
            <button type="submit" form="school-notify-group-form" className={ADMIN_BTN_PRIMARY}>
              <Megaphone className="w-4 h-4" />
              <span>{tt('school.notify.submit')}</span>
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
                      ? getSingleClassDisplayInfo(notifyGroupSchoolItem, adminLanguage).fullDateTime
                      : notifyGroupSchoolItem.schedule}
                  </span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#B7F229]/25 text-[#0B1A2D] dark:text-[#B7F229] font-bold text-[10px] tabular-nums shrink-0">
                  {tt('school.notify.freeSpots', {
                    count: Math.max(0, notifyGroupSchoolItem.maxStudents - notifyGroupSchoolItem.students.length),
                  })}
                </span>
              </div>

              <div className="flex items-center justify-between text-[12px] text-[#64748B] dark:text-slate-300 pt-1.5 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                <span>
                  {tt('school.notify.coachPrefix')}{' '}
                  <strong className="text-[#0B1A2D] dark:text-white">{notifyGroupSchoolItem.coachName}</strong> ({localizeCourtName(notifyGroupSchoolItem.courtName, adminLanguage)})
                </span>
                <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-white">
                  {tt('school.notify.perSession', { price: fmtMoney(notifyGroupSchoolItem.memberFee) })}
                </span>
              </div>
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('school.notify.selectGroup')}
              </label>
              <select
                value={selectedGroupIdForClass}
                onChange={(e) => setSelectedGroupIdForClass(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} font-bold`}
              >
                {playerGroups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {tt('school.notify.groupOption', {
                      name: g.name,
                      count: g.memberCount,
                      category: g.category.toUpperCase(),
                    })}
                  </option>
                ))}
              </select>
              <span className={`${ADMIN_FORM_HELPER_CLASS} mt-1 block`}>
                {tt('school.notify.groupHelper')}
              </span>
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('school.notify.subjectLabel')}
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
                {tt('school.notify.messageLabel')}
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
                {tt('school.notify.linkLabel')}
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
                {tt('school.notify.channelsLabel')}
              </label>
              <div className="grid grid-cols-3 gap-2">
                <label className="flex items-center gap-2 min-h-[42px] p-2 rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] cursor-pointer text-[11px] font-bold">
                  <AdminCheckbox
                    checked={classChannels.push}
                    onChange={(e) => setClassChannels({ ...classChannels, push: e.target.checked })}
                    size="sm"
                  />
                  <span>{tt('school.notify.channelPush')}</span>
                </label>
                <label className="flex items-center gap-2 min-h-[42px] p-2 rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] cursor-pointer text-[11px] font-bold">
                  <AdminCheckbox
                    checked={classChannels.whatsapp}
                    onChange={(e) => setClassChannels({ ...classChannels, whatsapp: e.target.checked })}
                    size="sm"
                  />
                  <span>{tt('school.notify.channelWhatsapp')}</span>
                </label>
                <label className="flex items-center gap-2 min-h-[42px] p-2 rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] cursor-pointer text-[11px] font-bold">
                  <AdminCheckbox
                    checked={classChannels.email}
                    onChange={(e) => setClassChannels({ ...classChannels, email: e.target.checked })}
                    size="sm"
                  />
                  <span>{tt('school.notify.channelEmail')}</span>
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
        title={tt('school.delete.title')}
        description={
          confirmDeleteGroup
            ? tt('school.delete.desc', { name: confirmDeleteGroup.name })
            : ''
        }
        confirmLabel={
          confirmDeleteGroup?.type === 'single_class'
            ? tt('school.delete.confirmClass')
            : tt('school.delete.confirmCourse')
        }
      />

      {/* =====================================================================
          SHEET: NUEVO ALUMNO / MATRICULACIÓN
          ===================================================================== */}
      <AdminFormSheet
        isOpen={isNewStudentModalOpen}
        onClose={() => setIsNewStudentModalOpen(false)}
        title={tt('school.studentForm.title')}
        eyebrow={tt('school.studentForm.eyebrow')}
        formId="school-student-form"
        summaryLeft={studentFormData.name.trim() || tt('school.studentForm.newPlaceholder')}
        summaryRight={tt('school.level.value', { level: fmtLevel(studentFormData.level) })}
        submitLabel={tt('school.studentForm.submit')}
        maxWidthClass="sm:max-w-lg"
      >
        <form id="school-student-form" onSubmit={handleStudentSubmit} className="space-y-4">
          <AdminFormSection>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('school.studentForm.nameLabel')}
              </label>
              <input
                type="text"
                required
                placeholder={tt('school.studentForm.namePlaceholder')}
                value={studentFormData.name}
                onChange={(e) => setStudentFormData({ ...studentFormData, name: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.studentForm.phoneLabel')}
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
                  {tt('school.studentForm.emailLabel')}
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
          </AdminFormSection>

          <AdminFormSection>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.studentForm.levelLabel')}
                </label>
                <select
                  value={studentFormData.level}
                  onChange={(e) => setStudentFormData({ ...studentFormData, level: e.target.value })}
                  className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                >
                  {[1.0, 1.5, 2.0, 2.5, 3.0, 3.25, 3.5, 3.75, 4.0, 4.25, 4.5, 5.0, 5.5, 6.0].map((lvl) => (
                    <option key={lvl} value={lvl.toFixed(1)}>
                      {tt('school.level.value', { level: fmtLevel(lvl) })} ·{' '}
                      {lvl <= 2.5
                        ? tt('school.level.beginner')
                        : lvl <= 4.0
                        ? tt('school.level.intermediate')
                        : tt('school.level.advanced')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.studentForm.modalityLabel')}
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
                  <option value="regular">{tt('school.studentForm.optRegular')}</option>
                  <option value="single">{tt('school.studentForm.optSingle')}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.studentForm.groupLabel')}
                </label>
                <select
                  value={studentFormData.groupName}
                  onChange={(e) => setStudentFormData({ ...studentFormData, groupName: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                >
                  {groups.map((g) => (
                    <option key={g.id} value={g.name}>
                      {tt('school.studentForm.groupOption', {
                        name: translateSchoolGroupName(g.name, adminLanguage),
                        current: g.students.length,
                        max: g.maxStudents,
                      })}
                    </option>
                  ))}
                  <option value="Clases Particulares">{tt('school.studentForm.privateClasses')}</option>
                </select>
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.studentForm.feeStatusLabel')}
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
                  <option value="paid">{tt('school.studentForm.feePaid')}</option>
                  <option value="pending">{tt('school.studentForm.feePending')}</option>
                  <option value="scholarship">{tt('school.studentForm.feeScholarship')}</option>
                </select>
              </div>
            </div>
          </AdminFormSection>
        </form>
      </AdminFormSheet>

      {/* =====================================================================
          SHEET: NUEVO PROFESOR / ENTRENADOR
          ===================================================================== */}
      <AdminFormSheet
        isOpen={isNewCoachModalOpen}
        onClose={() => setIsNewCoachModalOpen(false)}
        title={tt('school.coachForm.title')}
        eyebrow={tt('school.coachForm.eyebrow')}
        formId="school-coach-form"
        summaryLeft={coachFormData.name.trim() || tt('school.coachForm.newPlaceholder')}
        summaryRight={`${fmtMoney(coachFormData.hourlyRate)}/h`}
        submitLabel={tt('school.coachForm.submit')}
        maxWidthClass="sm:max-w-lg"
      >
        <form id="school-coach-form" onSubmit={handleCoachSubmit} className="space-y-4">
          <AdminFormSection>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('school.coachForm.nameLabel')}
              </label>
              <input
                type="text"
                required
                placeholder={tt('school.coachForm.namePlaceholder')}
                value={coachFormData.name}
                onChange={(e) => setCoachFormData({ ...coachFormData, name: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.coachForm.roleLabel')}
                </label>
                <input
                  type="text"
                  placeholder={tt('school.coachForm.rolePlaceholder')}
                  value={coachFormData.roleTitle}
                  onChange={(e) => setCoachFormData({ ...coachFormData, roleTitle: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.coachForm.certLabel')}
                </label>
                <input
                  type="text"
                  placeholder={tt('school.coachForm.certPlaceholder')}
                  value={coachFormData.certification}
                  onChange={(e) => setCoachFormData({ ...coachFormData, certification: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.coachForm.phoneLabel')}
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
                  {tt('school.coachForm.emailLabel')}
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
          </AdminFormSection>

          <AdminFormSection>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.coachForm.rateLabel')}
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
                  {tt('school.coachForm.hoursLabel')}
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
                {tt('school.coachForm.bioLabel')}
              </label>
              <textarea
                rows={2}
                placeholder={tt('school.coachForm.bioPlaceholder')}
                value={coachFormData.bio}
                onChange={(e) => setCoachFormData({ ...coachFormData, bio: e.target.value })}
                className={`${ADMIN_INPUT_CLASS} min-h-[72px] resize-none`}
              />
            </div>
          </AdminFormSection>
        </form>
      </AdminFormSheet>

      {/* =====================================================================
          SHEET: NOTIFICAR AUSENCIA DE ALUMNO
          ===================================================================== */}
      <AdminTaskSheet
        isOpen={isReportAbsenceModalOpen}
        onClose={() => setIsReportAbsenceModalOpen(false)}
        title={tt('school.absence.title')}
        subtitle={tt('school.absence.subtitle')}
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setIsReportAbsenceModalOpen(false)}
              className={ADMIN_BTN_SECONDARY}
            >
              {tt('school.action.cancel')}
            </button>
            <button type="submit" form="school-absence-form" className={ADMIN_BTN_PRIMARY}>
              <Check className="w-3.5 h-3.5" />
              <span>{tt('school.absence.submit')}</span>
            </button>
          </div>
        }
      >
        <form id="school-absence-form" onSubmit={handleSubmitAbsence} className="space-y-4">
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              {tt('school.absence.studentLabel')}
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
                {tt('school.absence.sessionLabel')}
              </label>
              <select
                value={absenceTargetSessionId}
                onChange={(e) => setAbsenceTargetSessionId(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              >
                {(selectedGroupDetail?.sessions || []).map((sess) => (
                  <option key={sess.id} value={sess.id}>
                    {tt('school.session.absenceOptionLabel', {
                      num: sess.sessionNumber,
                      date: formatSchoolDate(sess.date, adminLanguage),
                      day: translateSchoolWeekday(sess.dayOfWeek, adminLanguage),
                      time: sess.time,
                    })}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="p-3 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 tabular-nums">
              {tt('school.absence.singleSummary', {
                datetime: getSingleClassDisplayInfo(selectedGroupDetail, adminLanguage).fullDateTime,
                court: localizeCourtName(selectedGroupDetail.courtName, adminLanguage),
              })}
            </div>
          )}

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              {tt('school.absence.reasonLabel')}
            </label>
            <select
              value={absenceReason}
              onChange={(e) => setAbsenceReason(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            >
              <option value={tt('school.absence.reasonHealth')}>{tt('school.absence.reasonHealth')}</option>
              <option value={tt('school.absence.reasonWork')}>{tt('school.absence.reasonWork')}</option>
              <option value={tt('school.absence.reasonFamily')}>{tt('school.absence.reasonFamily')}</option>
              <option value={tt('school.absence.reasonPreventive')}>{tt('school.absence.reasonPreventive')}</option>
            </select>
          </div>

          <div className={`${ADMIN_FORM_HELPER_CLASS} p-3 bg-[#F5F7F8] dark:bg-[#071220] rounded-2xl border border-[#E5E7EB] dark:border-[#1A314D]`}>
            {tt('school.absence.helper')}
          </div>
        </form>
      </AdminTaskSheet>

      {/* =====================================================================
          SHEET: AVISO DEL CLUB A ALUMNOS
          ===================================================================== */}
      <AdminTaskSheet
        isOpen={isClubNoticeModalOpen}
        onClose={() => setIsClubNoticeModalOpen(false)}
        title={tt('school.clubNotice.title')}
        subtitle={
          selectedGroupDetail?.type === 'single_class'
            ? tt('school.clubNotice.subClass')
            : selectedGroupDetail?.type === 'group'
            ? tt('school.clubNotice.subGroup')
            : tt('school.clubNotice.subCourse')
        }
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setIsClubNoticeModalOpen(false)}
              className={ADMIN_BTN_SECONDARY}
            >
              {tt('school.action.cancel')}
            </button>
            <button type="submit" form="school-notice-form" className={ADMIN_BTN_PRIMARY}>
              <Send className="w-3.5 h-3.5" />
              <span>{tt('school.action.sendNotice')}</span>
            </button>
          </div>
        }
      >
        <form id="school-notice-form" onSubmit={handleSubmitClubNotice} className="space-y-4">
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              {tt('school.clubNotice.headingLabel')}
            </label>
            <input
              type="text"
              required
              placeholder={tt('school.clubNotice.headingPlaceholder')}
              value={clubNoticeTitle}
              onChange={(e) => setClubNoticeTitle(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} font-bold`}
            />
          </div>

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              {tt('school.clubNotice.messageLabel')}
            </label>
            <textarea
              rows={3}
              required
              placeholder={
                selectedGroupDetail?.type === 'single_class'
                  ? tt('school.clubNotice.messagePlaceholderClass')
                  : tt('school.clubNotice.messagePlaceholder')
              }
              value={clubNoticeMessage}
              onChange={(e) => setClubNoticeMessage(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} min-h-[84px]`}
            />
          </div>

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              {tt('school.clubNotice.channelLabel')}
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
                {tt('school.notify.channelWhatsapp')}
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
                {tt('school.invite.channelAppPush')}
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
                {tt('school.invite.channelEmailShort')}
              </button>
            </div>
          </div>
        </form>
      </AdminTaskSheet>

      {/* =====================================================================
          SHEET: REGISTRAR LIQUIDACIÓN / PAGO A PROFESOR
          ===================================================================== */}
      <AdminFormSheet
        isOpen={Boolean(isCoachPaymentModalOpen && coachPaymentCoach)}
        onClose={() => setIsCoachPaymentModalOpen(false)}
        title={tt('school.coachPay.title')}
        eyebrow={
          coachPaymentCoach
            ? `${coachPaymentCoach.name} · ${fmtMoney(coachPaymentCoach.hourlyRate)}/h`
            : undefined
        }
        formId="school-coach-payment-form"
        cancelLabel={tt('school.action.cancel')}
        submitLabel={tt('school.coachPay.submit')}
        maxWidthClass="sm:max-w-lg"
      >
        <form id="school-coach-payment-form" onSubmit={handleSubmitCoachPayment} className="space-y-4">
          <AdminFormSection>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('school.coachPay.amountLabel')}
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
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('school.coachPay.conceptLabel')}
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
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('school.coachPay.methodLabel')}
              </label>
              <select
                value={coachPaymentMethod}
                onChange={(e) => setCoachPaymentMethod(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} font-bold`}
              >
                <option value="Transferencia bancaria SEPA">{tt('school.coachPay.methodSepa')}</option>
                <option value="Remesa Nómina / Proveedores">{tt('school.coachPay.methodPayroll')}</option>
                <option value="Efectivo en Caja Club">{tt('school.coachPay.methodCash')}</option>
                <option value="Cheque / Pagaré">{tt('school.coachPay.methodCheck')}</option>
              </select>
            </div>
          </AdminFormSection>
        </form>
      </AdminFormSheet>

      {/* =====================================================================
          SHEET: AÑADIR CLASE MANUAL AL GRUPO
          ===================================================================== */}
      <AdminFormSheet
        isOpen={Boolean(isAddSessionModalOpen && selectedGroupDetail)}
        onClose={() => setIsAddSessionModalOpen(false)}
        title={tt('school.addSession.title')}
        eyebrow={selectedGroupDetail?.name}
        formId="school-add-session-form"
        cancelLabel={tt('school.action.cancel')}
        submitLabel={tt('school.addSession.submit')}
        maxWidthClass="sm:max-w-lg"
      >
        <form id="school-add-session-form" onSubmit={handleSubmitAddSession} className="space-y-4">
          <AdminFormSection>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('school.addSession.topicLabel')}
              </label>
              <input
                type="text"
                required
                value={sessionFormData.topic}
                onChange={(e) => setSessionFormData({ ...sessionFormData, topic: e.target.value })}
                className={`${ADMIN_INPUT_CLASS} font-bold`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.addSession.dateLabel')}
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
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.addSession.timeLabel')}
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

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.addSession.courtLabel')}
                </label>
                <select
                  value={sessionFormData.courtName}
                  onChange={(e) => setSessionFormData({ ...sessionFormData, courtName: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                >
                  {venueCourts.map((court) => (
                    <option key={court.id} value={court.name}>
                      {localizeCourtName(court.name, adminLanguage)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('school.addSession.coachLabel')}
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
          </AdminFormSection>
        </form>
      </AdminFormSheet>

      {/* =====================================================================
          SHEET: PASAR LISTA DE ASISTENCIA INTERACTIVO
          ===================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(isRollCallModalOpen && selectedGroupDetail)}
        onClose={() => setIsRollCallModalOpen(false)}
        title={tt('school.rollCall.title')}
        subtitle={
          selectedGroupDetail
            ? `${translateSchoolGroupName(selectedGroupDetail.name, adminLanguage)} · ${selectedGroupDetail.coachName}`
            : undefined
        }
        maxWidthClass="sm:max-w-lg"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setIsRollCallModalOpen(false)}
              className={ADMIN_BTN_SECONDARY}
            >
              {tt('school.action.cancel')}
            </button>
            <button type="submit" form="school-roll-call-form" className={ADMIN_BTN_PRIMARY}>
              <CheckCircle2 className="w-4 h-4" />
              <span>{tt('school.rollCall.submit')}</span>
            </button>
          </div>
        }
      >
        <form id="school-roll-call-form" onSubmit={handleSubmitRollCall} className="space-y-4 text-xs">
          {selectedGroupDetail?.type !== 'single_class' && (selectedGroupDetail?.sessions || []).length > 0 ? (
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-300 mb-1.5">
                {selectedGroupDetail?.type === 'group' ? tt('school.rollCall.sessionGroupLabel') : tt('school.rollCall.sessionCourseLabel')}
              </label>
              <select
                value={rollCallSessionId}
                onChange={(e) => handleSelectRollCallSession(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
              >
                {(selectedGroupDetail?.sessions || []).map((sess) => {
                  const eff = getEffectiveSessionStatus(sess);
                  return (
                    <option key={sess.id} value={sess.id}>
                      {tt('school.session.optionLabel', {
                        num: sess.sessionNumber,
                        date: formatSchoolDate(sess.date, adminLanguage),
                        time: sess.time,
                        status:
                          eff === 'completed'
                            ? tt('school.sessionStatus.completed')
                            : eff === 'in_progress'
                            ? tt('school.sessionStatus.inProgress')
                            : tt('school.sessionStatus.scheduled'),
                      })}
                    </option>
                  );
                })}
              </select>
            </div>
          ) : selectedGroupDetail?.type === 'single_class' ? (
            <div className="p-3 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] font-semibold text-[#0B1A2D] dark:text-slate-200 tabular-nums">
              {getSingleClassDisplayInfo(selectedGroupDetail, adminLanguage).fullDateTime} · {localizeCourtName(selectedGroupDetail.courtName, adminLanguage)}
            </div>
          ) : null}

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#0B1A2D] dark:text-slate-200">
                {selectedGroupDetail?.type === 'single_class'
                  ? tt('school.rollCall.studentsEnrolled')
                  : tt('school.rollCall.studentsGroup')}{' '}
                ({selectedGroupDetail?.students.length || 0})
              </span>
              <span className="text-[11px] font-bold tabular-nums text-[#64748B] dark:text-slate-400">
                {tt('school.rollCall.presentCount', {
                  count: selectedGroupDetail?.students.filter((st) => rollCallRecords[st] === 'present').length || 0,
                })}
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
                          { id: 'present', label: tt('school.att.present') },
                          { id: 'absent', label: tt('school.att.absentShort') },
                          { id: 'excused', label: tt('school.att.excusedFem') },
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
              {tt('school.rollCall.noteLabel')}
            </label>
            <textarea
              rows={2}
              value={rollCallNote}
              onChange={(e) => setRollCallNote(e.target.value)}
              placeholder={tt('school.rollCall.notePlaceholder')}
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
        title={
          activeStudentNotesModal
            ? tt('school.studentNotes.title', { name: activeStudentNotesModal })
            : tt('school.studentNotes.titleFallback')
        }
        subtitle={tt('school.studentNotes.subtitle')}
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
              {tt('school.action.close')}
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
              <span>{tt('school.action.saveNote')}</span>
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
                  {tt('school.studentNotes.newLabel')}
                </label>
                <textarea
                  rows={3}
                  value={studentNoteDraft}
                  onChange={(e) => setStudentNoteDraft(e.target.value)}
                  placeholder={tt('school.studentNotes.placeholder')}
                  className={`${ADMIN_INPUT_CLASS} min-h-[84px]`}
                />
              </div>

              <div className="space-y-2">
                <span className="font-bold text-[#0B1A2D] dark:text-white block">
                  {tt('school.studentNotes.historyTitle', { count: entries.length })}
                </span>
                {entries.length > 0 ? (
                  entries.map((entry) => (
                    <div
                      key={entry.id}
                      className="p-3 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-1"
                    >
                      <div className="flex items-center justify-between text-[10px] font-bold text-[#64748B] dark:text-slate-400 tabular-nums">
                        <span>{entry.author}</span>
                        <span>{formatSchoolDate(entry.date, adminLanguage)}</span>
                      </div>
                      <p className="text-[#0B1A2D] dark:text-slate-200 leading-relaxed">{entry.text}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-[#64748B] dark:text-slate-400">
                    {tt('school.studentNotes.empty')}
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
