import {
  formatDateDdMmYyyy,
  getRelativeIsoDate,
  getRelativeMonthMeta,
  getTodayIso,
} from '../../lib/format';
import type { CustomerItem, OpenMatch } from '../../types/database';

export type CoachScope = 'professor' | 'director';

export interface CoachMonitor {
  id: string;
  name: string;
  roleTitle: string;
  specialty: string;
  phone: string;
  email: string;
}

export interface CoachProfileInfo {
  name: string;
  phone: string;
  email: string;
  specialty: string;
  certification: string;
  bio: string;
}

export interface ClubCoachSession {
  id: string;
  coachId: string;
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
  groupId?: string;
}

export interface ClubCoachStudent {
  id: string;
  coachIds: string[];
  name: string;
  level: number;
  sessionsCount: number;
  hand: string;
  position: string;
  phone: string;
  email?: string;
  notes: string;
}

export interface AssignedSchoolGroup {
  id: string;
  coachId: string;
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

export interface CoachScheduleDay {
  day: string;
  active: boolean;
  morningStart: string;
  morningEnd: string;
  afternoonEnabled: boolean;
  afternoonStart: string;
  afternoonEnd: string;
  hours: string;
}

export interface CoachPayrollRecord {
  id: string;
  coachId: string;
  coachName: string;
  periodLabel: string;
  periodSortKey: string;
  issueDate: string;
  paidDate?: string;
  status: 'paid' | 'pending';
  paymentMethod: string;
  ibanMask: string;
  reference: string;
  baseSalary: number;
  sessionsCount: number;
  hourlyRate: number;
  extraBonus: number;
  bonusConcept?: string;
  irpfRetention: number;
  socialSecurity: number;
  notes?: string;
}

export interface ComputedPayrollTotals {
  classesAmount: number;
  gross: number;
  deductions: number;
  net: number;
}

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function computePayrollTotals(record: CoachPayrollRecord): ComputedPayrollTotals {
  const classesAmount = roundCurrency(record.sessionsCount * record.hourlyRate);
  const gross = roundCurrency(record.baseSalary + classesAmount + record.extraBonus);
  const deductions = roundCurrency(record.irpfRetention + record.socialSecurity);
  const net = roundCurrency(gross - deductions);
  return { classesAmount, gross, deductions, net };
}

export function formatEur(amount: number): string {
  const fixed = roundCurrency(amount).toFixed(2);
  const isNeg = fixed.startsWith('-');
  const abs = isNeg ? fixed.slice(1) : fixed;
  const [intPart, decPart] = abs.split('.');
  const groupedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${isNeg ? '-' : ''}${groupedInt},${decPart} €`;
}

export function formatScheduleHoursSummary(day: Pick<
  CoachScheduleDay,
  'active' | 'morningStart' | 'morningEnd' | 'afternoonEnabled' | 'afternoonStart' | 'afternoonEnd'
>): string {
  if (!day.active) return 'Descanso / No disponible';
  const morning = `${day.morningStart} - ${day.morningEnd}`;
  if (!day.afternoonEnabled) return morning;
  return `${morning} · ${day.afternoonStart} - ${day.afternoonEnd}`;
}

export type ClubCoachRoute =
  | { view: 'home' }
  | { view: 'calendar' }
  | { view: 'agenda' }
  | { view: 'new_session' }
  | { view: 'session_detail'; id: string }
  | { view: 'edit_session'; id: string }
  | { view: 'groups' }
  | { view: 'group_detail'; id: string }
  | { view: 'students' }
  | { view: 'student_detail'; id: string }
  | { view: 'monitors' }
  | { view: 'monitor_detail'; id: string }
  | { view: 'matches' }
  | { view: 'match_detail'; id: string }
  | { view: 'payrolls' }
  | { view: 'payroll_detail'; id: string }
  | { view: 'availability' }
  | { view: 'profile' }
  | { view: 'not_found'; path: string };

export type ClubCoachNavTab =
  | 'home'
  | 'calendar'
  | 'agenda'
  | 'groups'
  | 'students'
  | 'monitors'
  | 'matches'
  | 'payrolls'
  | 'availability';

export const COACH_LIST_SUBPATHS: Record<ClubCoachNavTab, string> = {
  home: '',
  calendar: '/calendario',
  agenda: '/agenda',
  groups: '/grupos',
  students: '/alumnos',
  monitors: '/monitores',
  matches: '/partidas',
  payrolls: '/nominas',
  availability: '/horarios',
};

export const COACH_ROUTE_TITLES: Record<ClubCoachRoute['view'], string> = {
  home: 'Inicio',
  calendar: 'Calendario de clases',
  agenda: 'Clases',
  new_session: 'Nueva clase',
  session_detail: 'Detalle de clase',
  edit_session: 'Editar clase',
  groups: 'Grupos de escuela',
  group_detail: 'Detalle de grupo',
  students: 'Alumnos',
  student_detail: 'Ficha de alumno',
  monitors: 'Monitores',
  monitor_detail: 'Ficha de monitor',
  matches: 'Partidas',
  match_detail: 'Detalle de partida',
  payrolls: 'Nóminas y pagos',
  payroll_detail: 'Detalle de nómina',
  availability: 'Horarios',
  profile: 'Mi perfil',
  not_found: 'Página no encontrada',
};

export const RESTRICTED_CLUB_COACH_SEGMENTS = [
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

export const DEFAULT_COACH_ID = 'coach-laura';

export const INITIAL_COACH_MONITORS: CoachMonitor[] = [
  {
    id: 'coach-laura',
    name: 'Laura Senra',
    roleTitle: 'Entrenadora principal',
    specialty: 'Competición y menores',
    phone: '+34 610 44 22 18',
    email: 'laura.senra@setmio.app',
  },
  {
    id: 'coach-diego',
    name: 'Diego Ferreiro',
    roleTitle: 'Monitor de escuela',
    specialty: 'Iniciación y adultos',
    phone: '+34 620 88 15 42',
    email: 'diego.ferreiro@setmio.app',
  },
  {
    id: 'coach-alba',
    name: 'Alba Vázquez',
    roleTitle: 'Monitora de tecnificación',
    specialty: 'Táctica de paredes y volea',
    phone: '+34 633 71 90 25',
    email: 'alba.vazquez@setmio.app',
  },
];

export const INITIAL_COACH_PROFILE: CoachProfileInfo = {
  name: 'Laura Senra',
  phone: '+34 610 44 22 18',
  email: 'laura.senra@setmio.app',
  specialty: 'Competición, menores y táctica de pared',
  certification: 'Entrenadora Nacional FEP Nivel II',
  bio: 'Responsable de grupos de perfeccionamiento y preparación física en pista dentro de la escuela del club.',
};

export const COACH_TIME_SLOTS = [
  '09:00 - 10:00',
  '10:00 - 11:00',
  '11:00 - 12:00',
  '12:00 - 13:00',
  '16:00 - 17:00',
  '17:00 - 18:00',
  '18:00 - 19:00',
  '18:30 - 19:30',
  '19:30 - 20:30',
  '20:30 - 21:30',
];

const WEEKDAY_NAME_TO_INDEX: Record<string, number> = {
  domingo: 0,
  lunes: 1,
  martes: 2,
  miercoles: 3,
  miércoles: 3,
  jueves: 4,
  viernes: 5,
  sabado: 6,
  sábado: 6,
};

function parseIsoDayIndex(iso: string): number {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1).getDay();
}

function getAllowedWeekdaySet(days: string[]): Set<number> {
  const set = new Set<number>();
  for (const raw of days) {
    const idx = WEEKDAY_NAME_TO_INDEX[raw.trim().toLowerCase()];
    if (typeof idx === 'number') set.add(idx);
  }
  return set;
}

export function getUpcomingIsoForWeekdays(days: string[], includeToday = true): string {
  const allowed = getAllowedWeekdaySet(days);
  if (allowed.size === 0) return getRelativeIsoDate(includeToday ? 0 : 1);
  const start = includeToday ? 0 : 1;
  for (let offset = start; offset <= 14; offset += 1) {
    const iso = getRelativeIsoDate(offset);
    if (allowed.has(parseIsoDayIndex(iso))) return iso;
  }
  return getRelativeIsoDate(1);
}

export function getPrevIsoForWeekdays(days: string[]): string {
  const allowed = getAllowedWeekdaySet(days);
  if (allowed.size === 0) return getRelativeIsoDate(-1);
  for (let offset = -1; offset >= -14; offset -= 1) {
    const iso = getRelativeIsoDate(offset);
    if (allowed.has(parseIsoDayIndex(iso))) return iso;
  }
  return getRelativeIsoDate(-1);
}

export const INITIAL_CLUB_SESSIONS: ClubCoachSession[] = [
  {
    id: 'cc-1',
    coachId: 'coach-laura',
    type: 'individual',
    studentName: 'Carlos Méndez',
    studentPhone: '+34 644 55 66 77',
    courtName: 'Pista 1 — Panorámica WPT',
    date: getTodayIso(),
    time: '17:00 - 18:00',
    durationMinutes: 60,
    status: 'confirmed',
    focusTopic: 'Transición defensa-ataque y bandeja cruzada con efecto lateral.',
    groupNote: 'Insistir en armado corto tras primer globo.',
  },
  {
    id: 'cc-2',
    coachId: 'coach-laura',
    type: 'pair',
    studentName: 'Brais Quintana & Marcos Seijo',
    studentPhone: '+34 622 11 00 99',
    courtName: 'Pista 2 — Panorámica Pro',
    date: getRelativeIsoDate(1),
    time: '17:00 - 18:00',
    durationMinutes: 60,
    status: 'confirmed',
    focusTopic: 'Compenetración en la red y cobertura del centro en juego rápido.',
    groupNote: 'Comunicar quién cierra la volea cruzada al medio.',
  },
  {
    id: 'cc-3',
    coachId: 'coach-laura',
    type: 'group_monthly',
    studentName: 'Perfeccionamiento y Táctica de Paredes',
    studentPhone: '+34 610 44 22 18',
    courtName: 'Pista 1 — Panorámica WPT',
    date: getUpcomingIsoForWeekdays(['Lunes', 'Miércoles'], true),
    time: '18:30 - 19:30',
    durationMinutes: 60,
    status: 'confirmed',
    focusTopic: 'Salida de pared con rebote alto y bajada agresiva.',
    groupNote: 'El grupo domina la salida plana; iniciar bajada agresiva en cruzado.',
    groupId: 'grp-2',
  },
  {
    id: 'cc-4',
    coachId: 'coach-laura',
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
    id: 'cc-5',
    coachId: 'coach-laura',
    type: 'group_monthly',
    studentName: 'Masterclass de Víbora y Remate por 3',
    studentPhone: '+34 610 44 22 18',
    courtName: 'Pista 1 — Panorámica WPT',
    date: getUpcomingIsoForWeekdays(['Domingo'], false),
    time: '10:30 - 12:00',
    durationMinutes: 90,
    status: 'confirmed',
    focusTopic: 'Víbora al pico de cristal y selección de remate por 3 metros.',
    groupId: 'grp-5',
  },
  {
    id: 'cc-past-1',
    coachId: 'coach-laura',
    type: 'group_monthly',
    studentName: 'Curso Iniciación Mañanas',
    studentPhone: '+34 610 44 22 18',
    courtName: 'Pista 2 — Panorámica Pro',
    date: getPrevIsoForWeekdays(['Martes', 'Jueves']),
    time: '10:30 - 11:30',
    durationMinutes: 60,
    status: 'completed',
    focusTopic: 'Posicionamiento en la red y bandeja defensiva de control.',
    groupNote: 'Grupo presente · Se consolidó la transición tras resto paralelo.',
    groupId: 'grp-iniciacion-mananas',
  },
  {
    id: 'cc-past-2',
    coachId: 'coach-laura',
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
  // Sesiones de otros monitores (visibles en modo Director de escuela)
  {
    id: 'cc-diego-1',
    coachId: 'coach-diego',
    type: 'group_monthly',
    studentName: 'Iniciación Adultos Tarde',
    studentPhone: '+34 620 88 15 42',
    courtName: 'Pista 3 — Panorámica Pro',
    date: getUpcomingIsoForWeekdays(['Martes', 'Jueves'], true),
    time: '19:30 - 20:30',
    durationMinutes: 60,
    status: 'confirmed',
    focusTopic: 'Control de derecha y globo profundo desde fondo de pista.',
    groupId: 'grp-diego-1',
  },
  {
    id: 'cc-diego-2',
    coachId: 'coach-diego',
    type: 'individual',
    studentName: 'Sofía Pardo',
    studentPhone: '+34 655 31 44 10',
    courtName: 'Pista 7 — Individual 1 vs 1',
    date: getRelativeIsoDate(-1),
    time: '16:00 - 17:00',
    durationMinutes: 60,
    status: 'completed',
    focusTopic: 'Empuñadura continental y devolución de saque.',
    groupNote: 'Muy buena consistencia en el último juego de control.',
  },
  {
    id: 'cc-alba-1',
    coachId: 'coach-alba',
    type: 'pair',
    studentName: 'Noelia Rivas & Hugo Castro',
    studentPhone: '+34 677 12 34 56',
    courtName: 'Pista 2 — Panorámica Pro',
    date: getRelativeIsoDate(1),
    time: '18:00 - 19:00',
    durationMinutes: 60,
    status: 'confirmed',
    focusTopic: 'Volea bloqueada y transición defensiva tras chiquita.',
  },
  {
    id: 'cc-alba-2',
    coachId: 'coach-alba',
    type: 'group_monthly',
    studentName: 'Tecnificación Femenina 3,5+',
    studentPhone: '+34 633 71 90 25',
    courtName: 'Pista 2 — Panorámica Pro',
    date: getPrevIsoForWeekdays(['Lunes', 'Miércoles']),
    time: '18:30 - 19:30',
    durationMinutes: 60,
    status: 'completed',
    focusTopic: 'Víbora al pico de cristal y cierre en paralelo.',
    groupNote: 'Asistencia completa · Subir intensidad en bloqueos la próxima sesión.',
    groupId: 'grp-alba-1',
  },
];

export const INITIAL_CLUB_STUDENTS: ClubCoachStudent[] = [
  {
    id: 'st-1',
    coachIds: ['coach-laura'],
    name: 'Carlos Méndez',
    level: 3.85,
    sessionsCount: 12,
    hand: 'Diestro',
    position: 'Drive',
    phone: '+34 644 55 66 77',
    email: 'carlos.mendez@setmio.app',
    notes: 'Excelente volea. Flexionar más las piernas en salida de pared de fondo.',
  },
  {
    id: 'st-2',
    coachIds: ['coach-laura'],
    name: 'Brais Quintana',
    level: 3.6,
    sessionsCount: 8,
    hand: 'Diestro',
    position: 'Revés',
    phone: '+34 622 11 00 99',
    email: 'brais.quintana@setmio.app',
    notes: 'Muy rápido en la red. Trabajando la paciencia en los intercambios largos.',
  },
  {
    id: 'st-3',
    coachIds: ['coach-laura'],
    name: 'Lucía Casal',
    level: 2.9,
    sessionsCount: 6,
    hand: 'Diestra',
    position: 'Drive',
    phone: '+34 688 22 33 44',
    email: 'lucia.casal@setmio.app',
    notes: 'Iniciando juego aéreo (bandeja y remate de colocación). Buena progresión.',
  },
  {
    id: 'st-4',
    coachIds: ['coach-laura'],
    name: 'Marcos Seijo',
    level: 3.9,
    sessionsCount: 15,
    hand: 'Zurdo',
    position: 'Drive',
    phone: '+34 611 99 88 77',
    email: 'marcos.seijo@setmio.app',
    notes: 'Remate por 3 metros potente. Ajustando selección de tiro en defensa.',
  },
  {
    id: 'st-diego-soto',
    coachIds: ['coach-laura'],
    name: 'Diego Soto',
    level: 3.45,
    sessionsCount: 7,
    hand: 'Diestro',
    position: 'Drive',
    phone: '+34 618 24 70 11',
    email: 'diego.soto@setmio.app',
    notes: 'Alumno del grupo de perfeccionamiento. Trabajando salida de doble pared.',
  },
  {
    id: 'st-roberto-loureiro',
    coachIds: ['coach-laura'],
    name: 'Roberto Loureiro',
    level: 4.15,
    sessionsCount: 4,
    hand: 'Diestro',
    position: 'Revés',
    phone: '+34 641 72 09 33',
    email: 'roberto.loureiro@setmio.app',
    notes: 'Inscrito en Masterclass de Víbora y Remate por 3.',
  },
  {
    id: 'st-anton-ferreiro',
    coachIds: ['coach-laura'],
    name: 'Antón Ferreiro',
    level: 4.05,
    sessionsCount: 3,
    hand: 'Zurdo',
    position: 'Drive',
    phone: '+34 652 80 14 27',
    email: 'anton.ferreiro@setmio.app',
    notes: 'Buena víbora profunda. Mejorar selección del remate por 3.',
  },
  {
    id: 'st-patricia-seoane',
    coachIds: ['coach-laura'],
    name: 'Patricia Seoane',
    level: 4.1,
    sessionsCount: 5,
    hand: 'Diestra',
    position: 'Drive',
    phone: '+34 663 44 61 95',
    email: 'patricia.seoane@setmio.app',
    notes: 'Muy sólida en volea. Ajustando armado corto en bandeja rápida.',
  },
  {
    id: 'st-5',
    coachIds: ['coach-diego'],
    name: 'Sofía Pardo',
    level: 2.45,
    sessionsCount: 5,
    hand: 'Diestra',
    position: 'Drive',
    phone: '+34 655 31 44 10',
    email: 'sofia.pardo@setmio.app',
    notes: 'Iniciación rápida. Reforzar orientación de hombros en globo defensivo.',
  },
  {
    id: 'st-manuel-torres',
    coachIds: ['coach-diego'],
    name: 'Manuel Torres',
    level: 2.15,
    sessionsCount: 4,
    hand: 'Diestro',
    position: 'Revés',
    phone: '+34 648 91 20 14',
    email: 'manuel.torres@setmio.app',
    notes: 'Alumno de Iniciación Adultos Tarde. Mejorando regularidad en derecha.',
  },
  {
    id: 'st-iria-gomez',
    coachIds: ['coach-diego'],
    name: 'Iria Gómez',
    level: 2.3,
    sessionsCount: 6,
    hand: 'Diestra',
    position: 'Drive',
    phone: '+34 639 55 18 72',
    email: 'iria.gomez@setmio.app',
    notes: 'Gran progreso en lectura de pared de fondo y posición de espera.',
  },
  {
    id: 'st-adrian-lopez',
    coachIds: ['coach-diego'],
    name: 'Adrián López',
    level: 2.0,
    sessionsCount: 3,
    hand: 'Zurdo',
    position: 'Drive',
    phone: '+34 672 08 43 61',
    email: 'adrian.lopez@setmio.app',
    notes: 'Foco en empuñadura continental y devolución de saque suave.',
  },
  {
    id: 'st-6',
    coachIds: ['coach-alba'],
    name: 'Noelia Rivas',
    level: 3.55,
    sessionsCount: 9,
    hand: 'Diestra',
    position: 'Revés',
    phone: '+34 677 12 34 56',
    email: 'noelia.rivas@setmio.app',
    notes: 'Muy agresiva al resto. Trabajar lectura de bajada cruzada.',
  },
  {
    id: 'st-7',
    coachIds: ['coach-alba'],
    name: 'Hugo Castro',
    level: 3.4,
    sessionsCount: 7,
    hand: 'Diestro',
    position: 'Drive',
    phone: '+34 666 45 21 89',
    email: 'hugo.castro@setmio.app',
    notes: 'Buena defensa de fondo. Ajustar altura de la volea de bloqueo.',
  },
  {
    id: 'st-clara-dominguez',
    coachIds: ['coach-alba'],
    name: 'Clara Domínguez',
    level: 3.7,
    sessionsCount: 8,
    hand: 'Diestra',
    position: 'Drive',
    phone: '+34 684 37 12 50',
    email: 'clara.dominguez@setmio.app',
    notes: 'Tecnificación Femenina 3,5+. Muy buena volea de bloqueo en paralelo.',
  },
  {
    id: 'st-marta-seoane',
    coachIds: ['coach-alba'],
    name: 'Marta Seoane',
    level: 3.85,
    sessionsCount: 10,
    hand: 'Diestra',
    position: 'Revés',
    phone: '+34 695 16 88 23',
    email: 'marta.seoane@setmio.app',
    notes: 'Gran salida de pared lateral. Consolidar bandeja profunda al centro.',
  },
];

export const INITIAL_ASSIGNED_SCHOOL_GROUPS: AssignedSchoolGroup[] = [
  {
    id: 'grp-2',
    coachId: 'coach-laura',
    name: 'Perfeccionamiento y Táctica de Paredes',
    type: 'course_monthly',
    durationLabel: 'Mensual · 8 clases',
    levelCategory: 'Nivel 3,00 - 4,00',
    days: ['Lunes', 'Miércoles'],
    schedule: '18:30 - 19:30',
    courtName: 'Pista 1 — Panorámica WPT',
    currentStudents: 3,
    maxStudents: 4,
    students: ['Carlos Méndez', 'Diego Soto', 'Lucía Casal'],
    lastNote: 'Buena coordinación en salida de doble pared. Reforzar chiquita cruzada.',
  },
  {
    id: 'grp-iniciacion-mananas',
    coachId: 'coach-laura',
    name: 'Curso Iniciación Mañanas',
    type: 'course_monthly',
    durationLabel: 'Mensual · 8 clases',
    levelCategory: 'Nivel 2,50 - 3,50',
    days: ['Martes', 'Jueves'],
    schedule: '10:30 - 11:30',
    courtName: 'Pista 2 — Panorámica Pro',
    currentStudents: 2,
    maxStudents: 4,
    students: ['Lucía Casal', 'Diego Soto'],
    lastNote: 'Consolidación de red y bandeja defensiva en turno de mañana.',
  },
  {
    id: 'grp-5',
    coachId: 'coach-laura',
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
  {
    id: 'grp-diego-1',
    coachId: 'coach-diego',
    name: 'Iniciación Adultos Tarde',
    type: 'course_monthly',
    durationLabel: 'Mensual · 8 clases',
    levelCategory: 'Nivel 1,50 - 2,50',
    days: ['Martes', 'Jueves'],
    schedule: '19:30 - 20:30',
    courtName: 'Pista 3 — Panorámica Pro',
    currentStudents: 4,
    maxStudents: 4,
    students: ['Sofía Pardo', 'Manuel Torres', 'Iria Gómez', 'Adrián López'],
    lastNote: 'Grupo completo y muy participativo. Avanzan bien con la pared de fondo.',
  },
  {
    id: 'grp-alba-1',
    coachId: 'coach-alba',
    name: 'Tecnificación Femenina 3,5+',
    type: 'course_monthly',
    durationLabel: 'Mensual · 8 clases',
    levelCategory: 'Nivel 3,50 - 4,25',
    days: ['Lunes', 'Miércoles'],
    schedule: '18:30 - 19:30',
    courtName: 'Pista 2 — Panorámica Pro',
    currentStudents: 3,
    maxStudents: 4,
    students: ['Noelia Rivas', 'Clara Domínguez', 'Marta Seoane'],
    lastNote: 'Gran evolución en el bloqueo de volea y juego paralelo.',
  },
];

function buildDay(
  day: string,
  active: boolean,
  morningStart: string,
  morningEnd: string,
  afternoonEnabled: boolean,
  afternoonStart: string,
  afternoonEnd: string
): CoachScheduleDay {
  const base: CoachScheduleDay = {
    day,
    active,
    morningStart,
    morningEnd,
    afternoonEnabled,
    afternoonStart,
    afternoonEnd,
    hours: '',
  };
  base.hours = formatScheduleHoursSummary(base);
  return base;
}

export const INITIAL_WEEKLY_SCHEDULE: CoachScheduleDay[] = [
  buildDay('Lunes', true, '09:00', '13:00', true, '16:30', '21:30'),
  buildDay('Martes', true, '09:00', '13:00', true, '16:30', '21:30'),
  buildDay('Miércoles', true, '09:00', '13:00', true, '16:30', '21:30'),
  buildDay('Jueves', true, '09:00', '13:00', true, '16:30', '21:30'),
  buildDay('Viernes', true, '09:00', '14:00', true, '16:00', '20:00'),
  buildDay('Sábado', true, '09:30', '14:00', false, '16:00', '19:00'),
  buildDay('Domingo', true, '10:00', '13:30', false, '16:00', '19:00'),
];

export const INITIAL_SCHEDULES_BY_COACH: Record<string, CoachScheduleDay[]> = {
  'coach-laura': INITIAL_WEEKLY_SCHEDULE,
  'coach-diego': [
    buildDay('Lunes', false, '10:00', '13:00', false, '17:00', '21:00'),
    buildDay('Martes', true, '10:00', '13:00', true, '17:00', '21:00'),
    buildDay('Miércoles', true, '10:00', '13:00', true, '17:00', '21:00'),
    buildDay('Jueves', true, '10:00', '13:00', true, '17:00', '21:00'),
    buildDay('Viernes', true, '10:00', '14:00', true, '16:30', '20:30'),
    buildDay('Sábado', true, '09:30', '13:30', false, '16:00', '19:00'),
    buildDay('Domingo', false, '10:00', '13:00', false, '16:00', '19:00'),
  ],
  'coach-alba': [
    buildDay('Lunes', true, '09:30', '13:00', true, '16:30', '20:30'),
    buildDay('Martes', true, '09:30', '13:00', false, '16:30', '20:30'),
    buildDay('Miércoles', true, '09:30', '13:00', true, '16:30', '20:30'),
    buildDay('Jueves', true, '09:30', '13:00', true, '17:00', '21:00'),
    buildDay('Viernes', true, '09:30', '13:30', false, '16:00', '19:30'),
    buildDay('Sábado', false, '10:00', '13:30', false, '16:00', '19:00'),
    buildDay('Domingo', false, '10:00', '13:30', false, '16:00', '19:00'),
  ],
};

const PAYROLL_M0 = getRelativeMonthMeta(0);
const PAYROLL_M1 = getRelativeMonthMeta(-1);
const PAYROLL_M2 = getRelativeMonthMeta(-2);

export const INITIAL_COACH_PAYROLLS: CoachPayrollRecord[] = [
  {
    id: `nom-laura-${PAYROLL_M0.isoPrefix}`,
    coachId: 'coach-laura',
    coachName: 'Laura Senra',
    periodLabel: PAYROLL_M0.labelEs,
    periodSortKey: PAYROLL_M0.isoPrefix,
    issueDate: `${PAYROLL_M0.isoPrefix}-23`,
    status: 'pending',
    paymentMethod: 'Transferencia bancaria SEPA',
    ibanMask: 'ES48 ···· ···· ···· 4821',
    reference: `NOM-${PAYROLL_M0.isoPrefix}-LS`,
    baseSalary: 1150,
    sessionsCount: 38,
    hourlyRate: 18,
    extraBonus: 120,
    bonusConcept: 'Coordinación de tecnificación',
    irpfRetention: 234.48,
    socialSecurity: 124.16,
    notes: `Liquidación prevista antes del día ${PAYROLL_M0.lastDayIso.slice(8, 10)} de ${PAYROLL_M0.monthNameEs}.`,
  },
  {
    id: `nom-laura-${PAYROLL_M1.isoPrefix}`,
    coachId: 'coach-laura',
    coachName: 'Laura Senra',
    periodLabel: PAYROLL_M1.labelEs,
    periodSortKey: PAYROLL_M1.isoPrefix,
    issueDate: `${PAYROLL_M1.isoPrefix}-28`,
    paidDate: PAYROLL_M1.lastDayIso,
    status: 'paid',
    paymentMethod: 'Transferencia bancaria SEPA',
    ibanMask: 'ES48 ···· ···· ···· 4821',
    reference: `NOM-${PAYROLL_M1.isoPrefix}-LS`,
    baseSalary: 1150,
    sessionsCount: 42,
    hourlyRate: 18,
    extraBonus: 90,
    bonusConcept: 'Plus asistencia grupos completos',
    irpfRetention: 239.52,
    socialSecurity: 126.85,
  },
  {
    id: `nom-laura-${PAYROLL_M2.isoPrefix}`,
    coachId: 'coach-laura',
    coachName: 'Laura Senra',
    periodLabel: PAYROLL_M2.labelEs,
    periodSortKey: PAYROLL_M2.isoPrefix,
    issueDate: `${PAYROLL_M2.isoPrefix}-28`,
    paidDate: PAYROLL_M2.lastDayIso,
    status: 'paid',
    paymentMethod: 'Transferencia bancaria SEPA',
    ibanMask: 'ES48 ···· ···· ···· 4821',
    reference: `NOM-${PAYROLL_M2.isoPrefix}-LS`,
    baseSalary: 1150,
    sessionsCount: 36,
    hourlyRate: 18,
    extraBonus: 0,
    irpfRetention: 215.76,
    socialSecurity: 114.26,
  },
  {
    id: `nom-diego-${PAYROLL_M0.isoPrefix}`,
    coachId: 'coach-diego',
    coachName: 'Diego Ferreiro',
    periodLabel: PAYROLL_M0.labelEs,
    periodSortKey: PAYROLL_M0.isoPrefix,
    issueDate: `${PAYROLL_M0.isoPrefix}-23`,
    status: 'pending',
    paymentMethod: 'Transferencia bancaria SEPA',
    ibanMask: 'ES71 ···· ···· ···· 9104',
    reference: `NOM-${PAYROLL_M0.isoPrefix}-DF`,
    baseSalary: 950,
    sessionsCount: 28,
    hourlyRate: 16,
    extraBonus: 60,
    bonusConcept: 'Clinic iniciación sábado',
    irpfRetention: 174.96,
    socialSecurity: 92.66,
  },
  {
    id: `nom-diego-${PAYROLL_M1.isoPrefix}`,
    coachId: 'coach-diego',
    coachName: 'Diego Ferreiro',
    periodLabel: PAYROLL_M1.labelEs,
    periodSortKey: PAYROLL_M1.isoPrefix,
    issueDate: `${PAYROLL_M1.isoPrefix}-28`,
    paidDate: PAYROLL_M1.lastDayIso,
    status: 'paid',
    paymentMethod: 'Transferencia bancaria SEPA',
    ibanMask: 'ES71 ···· ···· ···· 9104',
    reference: `NOM-${PAYROLL_M1.isoPrefix}-DF`,
    baseSalary: 950,
    sessionsCount: 31,
    hourlyRate: 16,
    extraBonus: 0,
    irpfRetention: 173.52,
    socialSecurity: 91.9,
  },
  {
    id: `nom-alba-${PAYROLL_M0.isoPrefix}`,
    coachId: 'coach-alba',
    coachName: 'Alba Vázquez',
    periodLabel: PAYROLL_M0.labelEs,
    periodSortKey: PAYROLL_M0.isoPrefix,
    issueDate: `${PAYROLL_M0.isoPrefix}-23`,
    status: 'pending',
    paymentMethod: 'Transferencia bancaria SEPA',
    ibanMask: 'ES29 ···· ···· ···· 3317',
    reference: `NOM-${PAYROLL_M0.isoPrefix}-AV`,
    baseSalary: 980,
    sessionsCount: 26,
    hourlyRate: 17,
    extraBonus: 80,
    bonusConcept: 'Jornada de tecnificación femenina',
    irpfRetention: 180.24,
    socialSecurity: 95.46,
  },
  {
    id: `nom-alba-${PAYROLL_M1.isoPrefix}`,
    coachId: 'coach-alba',
    coachName: 'Alba Vázquez',
    periodLabel: PAYROLL_M1.labelEs,
    periodSortKey: PAYROLL_M1.isoPrefix,
    issueDate: `${PAYROLL_M1.isoPrefix}-28`,
    paidDate: PAYROLL_M1.lastDayIso,
    status: 'paid',
    paymentMethod: 'Transferencia bancaria SEPA',
    ibanMask: 'ES29 ···· ···· ···· 3317',
    reference: `NOM-${PAYROLL_M1.isoPrefix}-AV`,
    baseSalary: 980,
    sessionsCount: 24,
    hourlyRate: 17,
    extraBonus: 0,
    irpfRetention: 166.56,
    socialSecurity: 88.21,
  },
];

export const CLUB_COACH_COURTS = [
  'Pista 1 — Panorámica WPT',
  'Pista 2 — Panorámica Pro',
  'Pista 3 — Panorámica Pro',
  'Pista 7 — Individual 1 vs 1',
];

export function normalizeCoachCourtName(courtName: string): string {
  const clean = courtName.trim();
  if (clean === 'Pista 1 — A Grela WPT') return 'Pista 1 — Panorámica WPT';
  return clean;
}

export function getMonitorNameById(coachId: string, monitors: CoachMonitor[] = INITIAL_COACH_MONITORS): string {
  return monitors.find((m) => m.id === coachId)?.name || 'Laura Senra';
}

export function formatCoachLevel(lvl: number): string {
  return lvl.toFixed(2).replace('.', ',');
}

export function formatSessionDate(dateStr: string): string {
  if (/^\d{4}-\d{2}-\d{2}/.test(dateStr)) {
    const todayIso = getTodayIso();
    const tomorrowIso = getRelativeIsoDate(1);
    const yesterdayIso = getRelativeIsoDate(-1);
    const iso = dateStr.slice(0, 10);
    if (iso === todayIso) return 'Hoy';
    if (iso === tomorrowIso) return 'Mañana';
    if (iso === yesterdayIso) return 'Ayer';
    return formatDateDdMmYyyy(iso);
  }
  return dateStr;
}

export function isSessionToday(dateStr: string): boolean {
  const clean = dateStr.trim().toLowerCase();
  if (clean === 'hoy') return true;
  if (/^\d{4}-\d{2}-\d{2}/.test(dateStr)) {
    return dateStr.slice(0, 10) === getTodayIso();
  }
  return false;
}

export function normalizeSessionDateForInput(dateStr: string): string {
  const clean = dateStr.trim().toLowerCase();
  if (clean === 'hoy') return getTodayIso();
  if (clean === 'mañana' || clean === 'manana') return getRelativeIsoDate(1);
  if (clean === 'ayer') return getRelativeIsoDate(-1);
  if (/^\d{4}-\d{2}-\d{2}/.test(dateStr)) return dateStr.slice(0, 10);
  return getTodayIso();
}

export function isSessionFutureDay(dateStr: string): boolean {
  return normalizeSessionDateForInput(dateStr) > getTodayIso();
}

export function sessionSortKey(session: ClubCoachSession): string {
  const iso = normalizeSessionDateForInput(session.date);
  const startHm = (session.time.match(/(\d{1,2}:\d{2})/) || [])[1] || '00:00';
  return `${iso}T${startHm.padStart(5, '0')}`;
}

function hmToMinutes(hm: string): number {
  const [h, m] = hm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function parseTimeRangeMinutes(
  timeStr: string,
  durationMinutes = 60
): { start: number; end: number } {
  const matches = timeStr.match(/\d{1,2}:\d{2}/g) || [];
  const start = matches[0] ? hmToMinutes(matches[0]) : 9 * 60;
  const end = matches[1] ? hmToMinutes(matches[1]) : start + Math.max(15, durationMinutes);
  return { start, end: end > start ? end : start + Math.max(15, durationMinutes) };
}

export function isSessionPast(session: Pick<ClubCoachSession, 'date' | 'time' | 'durationMinutes'>): boolean {
  const iso = normalizeSessionDateForInput(session.date);
  const todayIso = getTodayIso();
  if (iso < todayIso) return true;
  if (iso > todayIso) return false;
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const { end } = parseTimeRangeMinutes(session.time, session.durationMinutes);
  return end <= nowMinutes;
}

export function getSessionsForStudent(
  studentName: string,
  sessions: ClubCoachSession[],
  groups: AssignedSchoolGroup[]
): ClubCoachSession[] {
  const target = studentName.trim().toLowerCase();
  if (!target) return [];
  const memberGroups = groups.filter((g) =>
    g.students.some((n) => n.trim().toLowerCase() === target)
  );
  const memberGroupIds = new Set(memberGroups.map((g) => g.id));
  const memberGroupNames = new Set(memberGroups.map((g) => g.name.trim().toLowerCase()));

  return sessions.filter((s) => {
    const sName = s.studentName.trim().toLowerCase();
    if (sName.includes(target)) return true;
    if (s.type === 'group_monthly') {
      if (s.groupId && memberGroupIds.has(s.groupId)) return true;
      if (memberGroupNames.has(sName)) return true;
    }
    return false;
  });
}

export function findCourtConflict(
  sessions: ClubCoachSession[],
  dateStr: string,
  timeStr: string,
  durationMinutes: number,
  courtName: string,
  excludeSessionId?: string
): ClubCoachSession | null {
  const targetIso = normalizeSessionDateForInput(dateStr);
  const targetCourt = normalizeCoachCourtName(courtName).toLowerCase();
  const targetRange = parseTimeRangeMinutes(timeStr, durationMinutes);

  for (const s of sessions) {
    if (excludeSessionId && s.id === excludeSessionId) continue;
    if (normalizeSessionDateForInput(s.date) !== targetIso) continue;
    if (normalizeCoachCourtName(s.courtName).toLowerCase() !== targetCourt) continue;
    const sRange = parseTimeRangeMinutes(s.time, s.durationMinutes);
    if (targetRange.start < sRange.end && targetRange.end > sRange.start) {
      return s;
    }
  }
  return null;
}

export function findFirstFreeCourtAndSlot(
  sessions: ClubCoachSession[],
  dateStr: string,
  preferredCourt?: string,
  preferredTime?: string,
  durationMinutes = 60
): { courtName: string; time: string } {
  const normPreferredCourt = preferredCourt ? normalizeCoachCourtName(preferredCourt) : undefined;
  const courts = normPreferredCourt
    ? [normPreferredCourt, ...CLUB_COACH_COURTS.filter((c) => c !== normPreferredCourt)]
    : CLUB_COACH_COURTS;
  const times = preferredTime
    ? [preferredTime, ...COACH_TIME_SLOTS.filter((t) => t !== preferredTime)]
    : [COACH_TIME_SLOTS[5], ...COACH_TIME_SLOTS.filter((_, i) => i !== 5)];

  for (const t of times) {
    for (const c of courts) {
      if (!findCourtConflict(sessions, dateStr, t, durationMinutes, c)) {
        return { courtName: c, time: t };
      }
    }
  }
  return { courtName: courts[0] || CLUB_COACH_COURTS[0], time: times[0] || COACH_TIME_SLOTS[5] };
}

export function buildCoachRoutePath(basePath: string, route: ClubCoachRoute): string {
  const isDirectorBase = basePath.endsWith('/director');
  const sessionsSegment = isDirectorBase ? 'clases' : 'agenda';
  switch (route.view) {
    case 'home':
      return basePath;
    case 'calendar':
      return `${basePath}/calendario`;
    case 'agenda':
      return `${basePath}/${sessionsSegment}`;
    case 'new_session':
      return `${basePath}/${sessionsSegment}/nueva`;
    case 'session_detail':
      return `${basePath}/${sessionsSegment}/${encodeURIComponent(route.id)}`;
    case 'edit_session':
      return `${basePath}/${sessionsSegment}/${encodeURIComponent(route.id)}/editar`;
    case 'groups':
      return `${basePath}/grupos`;
    case 'group_detail':
      return `${basePath}/grupos/${encodeURIComponent(route.id)}`;
    case 'students':
      return `${basePath}/alumnos`;
    case 'student_detail':
      return `${basePath}/alumnos/${encodeURIComponent(route.id)}`;
    case 'monitors':
      return `${basePath}/monitores`;
    case 'monitor_detail':
      return `${basePath}/monitores/${encodeURIComponent(route.id)}`;
    case 'matches':
      return `${basePath}/partidas`;
    case 'match_detail':
      return `${basePath}/partidas/${encodeURIComponent(route.id)}`;
    case 'payrolls':
      return `${basePath}/nominas`;
    case 'payroll_detail':
      return `${basePath}/nominas/${encodeURIComponent(route.id)}`;
    case 'availability':
      return `${basePath}/horarios`;
    case 'profile':
      return `${basePath}/perfil`;
    case 'not_found':
      return route.path || basePath;
  }
}

export function resolveCoachRouteFromPath(pathname: string): ClubCoachRoute {
  const clean = pathname.replace(/\/+$/, '');
  const lower = clean.toLowerCase();
  let sub = '';
  const dirIdx = lower.indexOf('/director');
  const profIdx = lower.indexOf('/profesor');
  const coachIdx = lower.indexOf('/coach');
  if (dirIdx >= 0) {
    sub = clean.slice(dirIdx + '/director'.length);
  } else if (profIdx >= 0) {
    sub = clean.slice(profIdx + '/profesor'.length);
  } else if (coachIdx >= 0) {
    sub = clean.slice(coachIdx + '/coach'.length);
  }

  if (!sub || sub === '/' || sub.toLowerCase() === '/inicio') {
    return { view: 'home' };
  }

  const parts = sub.split('/').filter(Boolean);
  const seg0 = (parts[0] || '').toLowerCase();
  const seg1 = parts[1] ? decodeURIComponent(parts[1]) : '';
  const seg2 = (parts[2] || '').toLowerCase();

  if (seg0 === 'calendario') {
    return { view: 'calendar' };
  }
  if (seg0 === 'agenda' || seg0 === 'clases') {
    if (!seg1) return { view: 'agenda' };
    if (seg1.toLowerCase() === 'nueva') return { view: 'new_session' };
    if (seg2 === 'editar') return { view: 'edit_session', id: seg1 };
    return { view: 'session_detail', id: seg1 };
  }
  if (seg0 === 'grupos') {
    if (!seg1) return { view: 'groups' };
    return { view: 'group_detail', id: seg1 };
  }
  if (seg0 === 'alumnos') {
    if (!seg1) return { view: 'students' };
    return { view: 'student_detail', id: seg1 };
  }
  if (seg0 === 'monitores') {
    if (!seg1) return { view: 'monitors' };
    return { view: 'monitor_detail', id: seg1 };
  }
  if (seg0 === 'partidas') {
    if (!seg1) return { view: 'matches' };
    return { view: 'match_detail', id: seg1 };
  }
  if (seg0 === 'nominas') {
    if (!seg1) return { view: 'payrolls' };
    return { view: 'payroll_detail', id: seg1 };
  }
  if (seg0 === 'horarios') {
    return { view: 'availability' };
  }
  if (seg0 === 'perfil') {
    return { view: 'profile' };
  }
  return { view: 'not_found', path: clean || '/' };
}

export function pluralizeEs(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function formatCoachMatchSchedule(match: Pick<OpenMatch, 'startTime' | 'durationMinutes'>): {
  isoDate: string;
  dateLabel: string;
  timeLabel: string;
  durationMinutes: number;
  dateTimeLine: string;
} {
  const isoDate = match.startTime.includes('T')
    ? match.startTime.split('T')[0]
    : match.startTime.slice(0, 10);
  const timeLabel = match.startTime.includes('T')
    ? match.startTime.replace('Z', '').split('T')[1]?.slice(0, 5) || ''
    : '';
  const dateLabel = formatSessionDate(isoDate);
  const durationMinutes = match.durationMinutes || 90;
  const dateTimeLine = timeLabel ? `${dateLabel} · ${timeLabel}` : dateLabel;
  return { isoDate, dateLabel, timeLabel, durationMinutes, dateTimeLine };
}

export function getActiveNavTabForRoute(route: ClubCoachRoute): ClubCoachNavTab | null {
  switch (route.view) {
    case 'home':
      return 'home';
    case 'calendar':
      return 'calendar';
    case 'profile':
      return null;
    case 'agenda':
    case 'new_session':
    case 'session_detail':
    case 'edit_session':
      return 'agenda';
    case 'groups':
    case 'group_detail':
      return 'groups';
    case 'students':
    case 'student_detail':
      return 'students';
    case 'monitors':
    case 'monitor_detail':
      return 'monitors';
    case 'matches':
    case 'match_detail':
      return 'matches';
    case 'payrolls':
    case 'payroll_detail':
      return 'payrolls';
    case 'availability':
      return 'availability';
    case 'not_found':
      return null;
  }
}

export function sessionTypeLabel(type: ClubCoachSession['type']): string {
  if (type === 'group_monthly') return 'Curso grupal';
  if (type === 'pair') return 'Pareja';
  return 'Individual';
}

export function resolveStudentByNameOrId(
  idOrName: string,
  students: ClubCoachStudent[],
  customers: CustomerItem[]
): ClubCoachStudent | null {
  const clean = idOrName.trim().toLowerCase();
  if (!clean) return null;
  const direct =
    students.find((s) => s.id.toLowerCase() === clean) ||
    students.find((s) => s.name.toLowerCase() === clean) ||
    students.find((s) => clean.includes(s.name.toLowerCase()) || s.name.toLowerCase().includes(clean));
  if (direct) return direct;

  const cust =
    customers.find((c) => c.id.toLowerCase() === clean) ||
    customers.find((c) => c.name.toLowerCase() === clean);
  if (cust) {
    const rawHand = (cust.hand || '').toLowerCase();
    const rawPos = (cust.position || '').toLowerCase();
    return {
      id: cust.id,
      coachIds: [DEFAULT_COACH_ID],
      name: cust.name,
      level: typeof cust.level === 'number' ? cust.level : 3.5,
      sessionsCount: 0,
      hand: rawHand.includes('left') || rawHand.includes('zurd') ? 'Zurdo/a' : (cust.hand || 'Diestro/a'),
      position: rawPos.includes('back') || rawPos.includes('rev')
        ? 'Revés'
        : rawPos.includes('both') || rawPos.includes('amb')
          ? 'Ambas posiciones'
          : (cust.position || 'Drive'),
      phone: cust.phone || '+34 600 00 00 00',
      email: cust.email,
      notes: cust.internalNotes || 'Jugador registrado en el club. Sin notas técnicas todavía.',
    };
  }
  return null;
}

export function slugifyStudentKey(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function resolveAnyCoachStudent(
  id: string,
  students: ClubCoachStudent[],
  customers: CustomerItem[],
  groups: AssignedSchoolGroup[],
  matches: OpenMatch[]
): ClubCoachStudent | null {
  const direct = resolveStudentByNameOrId(id, students, customers);
  if (direct) return direct;

  const target = id.trim().toLowerCase();
  for (const g of groups) {
    const foundName = g.students.find((n) => slugifyStudentKey(n) === target || n.toLowerCase() === target);
    if (foundName) {
      return {
        id: slugifyStudentKey(foundName),
        coachIds: [g.coachId || DEFAULT_COACH_ID],
        name: foundName,
        level: 3.5,
        sessionsCount: 1,
        hand: 'Diestro/a',
        position: 'Drive',
        phone: '+34 600 00 00 00',
        notes: `Alumno asignado al grupo «${g.name}».`,
      };
    }
  }
  for (const m of matches) {
    const pl = m.players.find(
      (p) =>
        (p.id && p.id.toLowerCase() === target) ||
        slugifyStudentKey(p.name) === target ||
        p.name.toLowerCase() === target
    );
    if (pl) {
      return {
        id: pl.id || slugifyStudentKey(pl.name),
        coachIds: [DEFAULT_COACH_ID],
        name: pl.name,
        level: typeof pl.level === 'number' ? pl.level : 3.5,
        sessionsCount: 0,
        hand: 'Diestro/a',
        position: 'Drive',
        phone: '+34 600 00 00 00',
        notes: 'Jugador participante en partida del club.',
      };
    }
  }
  return null;
}

const STORAGE_KEY = 'setmio_club_coach_state_v4';

export interface PersistedClubCoachState {
  scope: CoachScope;
  selectedMonitorId: string;
  sessions: ClubCoachSession[];
  groups: AssignedSchoolGroup[];
  students: ClubCoachStudent[];
  payrolls: CoachPayrollRecord[];
  schedulesByCoach: Record<string, CoachScheduleDay[]>;
  profile: CoachProfileInfo;
}

function normalizeScheduleList(raw: unknown, fallback: CoachScheduleDay[]): CoachScheduleDay[] {
  if (!Array.isArray(raw) || raw.length === 0) return fallback;
  return raw.map((item, idx) => {
    const def = fallback[idx] || fallback[0];
    const obj = item as Partial<CoachScheduleDay>;
    const normalized: CoachScheduleDay = {
      day: typeof obj.day === 'string' && obj.day ? obj.day : def.day,
      active: typeof obj.active === 'boolean' ? obj.active : def.active,
      morningStart: typeof obj.morningStart === 'string' && /^\d{2}:\d{2}$/.test(obj.morningStart) ? obj.morningStart : def.morningStart,
      morningEnd: typeof obj.morningEnd === 'string' && /^\d{2}:\d{2}$/.test(obj.morningEnd) ? obj.morningEnd : def.morningEnd,
      afternoonEnabled: typeof obj.afternoonEnabled === 'boolean' ? obj.afternoonEnabled : def.afternoonEnabled,
      afternoonStart: typeof obj.afternoonStart === 'string' && /^\d{2}:\d{2}$/.test(obj.afternoonStart) ? obj.afternoonStart : def.afternoonStart,
      afternoonEnd: typeof obj.afternoonEnd === 'string' && /^\d{2}:\d{2}$/.test(obj.afternoonEnd) ? obj.afternoonEnd : def.afternoonEnd,
      hours: '',
    };
    normalized.hours = formatScheduleHoursSummary(normalized);
    return normalized;
  });
}

export function loadPersistedCoachState(): PersistedClubCoachState {
  const fallback: PersistedClubCoachState = {
    scope: 'professor',
    selectedMonitorId: 'all',
    sessions: INITIAL_CLUB_SESSIONS,
    groups: INITIAL_ASSIGNED_SCHOOL_GROUPS,
    students: INITIAL_CLUB_STUDENTS,
    payrolls: INITIAL_COACH_PAYROLLS,
    schedulesByCoach: INITIAL_SCHEDULES_BY_COACH,
    profile: INITIAL_COACH_PROFILE,
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedClubCoachState>;

    const sessions: ClubCoachSession[] =
      Array.isArray(parsed.sessions) && parsed.sessions.length > 0
        ? parsed.sessions.map((s) => {
            const normalized: ClubCoachSession = {
              ...s,
              coachId: s.coachId || DEFAULT_COACH_ID,
              courtName: normalizeCoachCourtName(s.courtName || CLUB_COACH_COURTS[0]),
            };
            return isSessionPast(normalized) ? { ...normalized, status: 'completed' } : normalized;
          })
        : fallback.sessions;

    const groups: AssignedSchoolGroup[] =
      Array.isArray(parsed.groups) && parsed.groups.length > 0
        ? parsed.groups.map((g) => {
            const cleanedStudents = (Array.isArray(g.students) ? g.students : []).filter(
              (n) => n.trim().toLowerCase() !== 'elena permuy'
            );
            return {
              ...g,
              coachId: g.coachId || DEFAULT_COACH_ID,
              courtName: normalizeCoachCourtName(g.courtName || CLUB_COACH_COURTS[0]),
              students: cleanedStudents,
              currentStudents: cleanedStudents.length,
            };
          })
        : fallback.groups;

    const students: ClubCoachStudent[] =
      Array.isArray(parsed.students) && parsed.students.length > 0
        ? parsed.students
            .filter((st) => st.name.trim().toLowerCase() !== 'elena permuy')
            .map((st) => ({
              ...st,
              coachIds: Array.isArray(st.coachIds) && st.coachIds.length > 0 ? st.coachIds : [DEFAULT_COACH_ID],
            }))
        : fallback.students;

    const payrolls: CoachPayrollRecord[] =
      Array.isArray(parsed.payrolls) && parsed.payrolls.length > 0
        ? parsed.payrolls
        : fallback.payrolls;

    const schedulesByCoach: Record<string, CoachScheduleDay[]> = {
      ...INITIAL_SCHEDULES_BY_COACH,
    };
    if (parsed.schedulesByCoach && typeof parsed.schedulesByCoach === 'object') {
      for (const monitor of INITIAL_COACH_MONITORS) {
        if (parsed.schedulesByCoach[monitor.id]) {
          schedulesByCoach[monitor.id] = normalizeScheduleList(
            parsed.schedulesByCoach[monitor.id],
            INITIAL_SCHEDULES_BY_COACH[monitor.id] || INITIAL_WEEKLY_SCHEDULE
          );
        }
      }
    }

    const profile: CoachProfileInfo = parsed.profile
      ? { ...INITIAL_COACH_PROFILE, ...parsed.profile }
      : INITIAL_COACH_PROFILE;

    const validMonitorIds = new Set(['all', ...INITIAL_COACH_MONITORS.map((m) => m.id)]);
    const scope: CoachScope = parsed.scope === 'director' ? 'director' : 'professor';
    const selectedMonitorId =
      scope === 'director' &&
      typeof parsed.selectedMonitorId === 'string' &&
      validMonitorIds.has(parsed.selectedMonitorId)
        ? parsed.selectedMonitorId
        : 'all';

    return {
      scope,
      selectedMonitorId,
      sessions,
      groups,
      students,
      payrolls,
      schedulesByCoach,
      profile,
    };
  } catch {
    return fallback;
  }
}

export function savePersistedCoachState(state: PersistedClubCoachState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}
