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
  avatarUrl?: string;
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
  venueId?: string;
  courtStatus?: 'confirmed' | 'pending_court';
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
  isMinor?: boolean;
  birthDate?: string;
  guardianName?: string;
  guardianRelation?: string;
  guardianPhone?: string;
  guardianEmail?: string;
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
  monthlyFee?: number;
  category?: 'menores' | 'adultos' | 'competicion';
  categoryLabel?: string;
  levelRange?: string;
  venueId?: string;
  courtStatus?: 'confirmed' | 'pending_court';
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
  | { view: 'new_group' }
  | { view: 'edit_group'; id: string }
  | { view: 'group_detail'; id: string }
  | { view: 'students' }
  | { view: 'new_student' }
  | { view: 'student_detail'; id: string }
  | { view: 'monitors' }
  | { view: 'monitor_detail'; id: string }
  | { view: 'matches' }
  | { view: 'match_detail'; id: string }
  | { view: 'payrolls' }
  | { view: 'payroll_detail'; id: string }
  | { view: 'fees' }
  | { view: 'venues' }
  | { view: 'new_venue' }
  | { view: 'venue_detail'; id: string }
  | { view: 'edit_venue'; id: string }
  | { view: 'web_editor' }
  | { view: 'settings' }
  | { view: 'more' }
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
  | 'fees'
  | 'more'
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
  fees: '/cuotas',
  more: '/mas',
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
  new_group: 'Nuevo grupo',
  edit_group: 'Editar grupo',
  group_detail: 'Detalle de grupo',
  students: 'Alumnos',
  new_student: 'Alta de alumno',
  student_detail: 'Ficha de alumno',
  monitors: 'Monitores',
  monitor_detail: 'Ficha de monitor',
  matches: 'Partidas',
  match_detail: 'Detalle de partida',
  payrolls: 'Nóminas y pagos',
  payroll_detail: 'Detalle de nómina',
  fees: 'Cuotas y facturación',
  venues: 'Sedes',
  new_venue: 'Nueva sede',
  venue_detail: 'Detalle de sede',
  edit_venue: 'Editar sede',
  web_editor: 'Web de la academia',
  settings: 'Ajustes y apariencia',
  more: 'Más',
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

export const DEFAULT_COACH_ID = 'staff-2';

export const INITIAL_COACH_MONITORS: CoachMonitor[] = [
  {
    id: 'staff-1',
    name: 'Mateo Varela',
    roleTitle: 'Director Deportivo & Head Coach',
    specialty: 'Competición y tecnificación',
    phone: '+34 611 44 55 66',
    email: 'mateo.varela@padelsanmateo.es',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'staff-2',
    name: 'Laura Senra',
    roleTitle: 'Entrenadora de Competición & Menores',
    specialty: 'Competición y menores',
    phone: '+34 622 55 66 77',
    email: 'laura.senra@padelsanmateo.es',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'staff-3',
    name: 'David Freire',
    roleTitle: 'Instructor de Iniciación y Adultos',
    specialty: 'Iniciación y adultos',
    phone: '+34 633 66 77 88',
    email: 'david.freire@padelsanmateo.es',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'staff-6',
    name: 'Gonzalo Barreiro',
    roleTitle: 'Profesor y Coordinador Deportivo',
    specialty: 'Táctica y competición juvenil',
    phone: '+34 666 99 00 11',
    email: 'gonzalo.barreiro@padelsanmateo.es',
    avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80',
  },
];

export const INITIAL_COACH_PROFILE: CoachProfileInfo = {
  name: 'Laura Senra',
  phone: '+34 622 55 66 77',
  email: 'laura.senra@padelsanmateo.es',
  specialty: 'Competición, menores y táctica de pared',
  certification: 'Monitora Nacional FEP / Grado CCAFYD',
  bio: 'Enfoque centrado en la lectura táctica del juego de paredes y control defensivo. Gran dinamismo metodológico para grupos de adultos.',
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
    coachId: 'staff-2',
    type: 'group_monthly',
    studentName: 'Perfeccionamiento y Táctica de Paredes',
    studentPhone: '+34 622 55 66 77',
    courtName: 'Pista 1 — A Grela WPT',
    date: getUpcomingIsoForWeekdays(['Lunes', 'Miércoles'], true),
    time: '18:30 - 19:30',
    durationMinutes: 60,
    status: 'confirmed',
    focusTopic: 'Salida de pared con rebote alto y bajada agresiva.',
    groupNote: 'El grupo domina la salida plana; iniciar bajada agresiva en cruzado.',
    groupId: 'grp-2',
  },
  {
    id: 'cc-2',
    coachId: 'staff-2',
    type: 'group_monthly',
    studentName: 'Clase Suelta: Masterclass de Víbora y Remate por 3',
    studentPhone: '+34 622 55 66 77',
    courtName: 'Pista 1 — Panorámica WPT',
    date: getUpcomingIsoForWeekdays(['Domingo'], false),
    time: '10:30 - 12:00',
    durationMinutes: 90,
    status: 'confirmed',
    focusTopic: 'Víbora al pico de cristal y selección de remate por 3 metros.',
    groupId: 'grp-5',
  },
  {
    id: 'cc-3',
    coachId: 'staff-2',
    type: 'individual',
    studentName: 'Carlos Méndez',
    studentPhone: '+34 644 55 66 77',
    courtName: 'Pista 1 — A Grela WPT',
    date: getRelativeIsoDate(1),
    time: '17:00 - 18:00',
    durationMinutes: 60,
    status: 'confirmed',
    focusTopic: 'Transición defensa-ataque y bandeja cruzada con efecto lateral.',
  },
  {
    id: 'cc-past-1',
    coachId: 'staff-2',
    type: 'group_monthly',
    studentName: 'Perfeccionamiento y Táctica de Paredes',
    studentPhone: '+34 622 55 66 77',
    courtName: 'Pista 1 — A Grela WPT',
    date: getPrevIsoForWeekdays(['Lunes', 'Miércoles']),
    time: '18:30 - 19:30',
    durationMinutes: 60,
    status: 'completed',
    focusTopic: 'Lectura de salida de doble pared lateral.',
    groupNote: 'Buena coordinación en salida de doble pared. Reforzar chiquita en parejas cruzadas.',
    groupId: 'grp-2',
  },
  {
    id: 'cc-mateo-1',
    coachId: 'staff-1',
    type: 'group_monthly',
    studentName: 'Iniciación Técnica Adultos — Grupo Martes/Jueves',
    studentPhone: '+34 611 44 55 66',
    courtName: 'Pista 2 — Panorámica Pro',
    date: getUpcomingIsoForWeekdays(['Martes', 'Jueves'], true),
    time: '19:00 - 20:00',
    durationMinutes: 60,
    status: 'confirmed',
    focusTopic: 'Posición de espera en la red y bandeja de control.',
    groupId: 'grp-1',
  },
  {
    id: 'cc-mateo-2',
    coachId: 'staff-1',
    type: 'group_monthly',
    studentName: 'Tecnificación Adultos — Sede Santiago',
    studentPhone: '+34 611 44 55 66',
    courtName: 'Pista 2 — Tambre Pro',
    date: getUpcomingIsoForWeekdays(['Lunes', 'Miércoles'], true),
    time: '19:30 - 20:30',
    durationMinutes: 60,
    status: 'confirmed',
    focusTopic: 'Transición tras globo profundo y cierre en volea.',
    groupId: 'grp-6',
  },
  {
    id: 'cc-mateo-3',
    coachId: 'staff-1',
    type: 'group_monthly',
    studentName: 'Clase Suelta: Clínica de Salida de Pared & Bajada',
    studentPhone: '+34 611 44 55 66',
    courtName: 'Pista 1 — Compostela Pro',
    date: getUpcomingWeekdayIso(6),
    time: '11:00 - 12:30',
    durationMinutes: 90,
    status: 'confirmed',
    focusTopic: 'Lectura de rebote alto y bajada de pared ofensiva.',
    groupId: 'grp-3',
  },
  {
    id: 'cc-david-1',
    coachId: 'staff-3',
    type: 'group_monthly',
    studentName: 'Clase Suelta: Táctica de Red y Volea en A Coruña',
    studentPhone: '+34 633 66 77 88',
    courtName: 'Pista 2 — Cristal Matogrande',
    date: getUpcomingWeekdayIso(5),
    time: '18:00 - 19:30',
    durationMinutes: 90,
    status: 'confirmed',
    focusTopic: 'Volea de bloqueo, posicionamiento paralelo y cobertura al centro.',
    groupId: 'grp-7',
  },
  {
    id: 'cc-gonzalo-1',
    coachId: 'staff-6',
    type: 'group_monthly',
    studentName: 'Escuela de Competición Juvenil Sub-16',
    studentPhone: '+34 666 99 00 11',
    courtName: 'Pista 1 — Rías Baixas Pro',
    date: getUpcomingIsoForWeekdays(['Lunes', 'Miércoles', 'Viernes'], true),
    time: '17:00 - 18:30',
    durationMinutes: 90,
    status: 'confirmed',
    focusTopic: 'Ritmo de partido FEP, saque y resto agresivo.',
    groupId: 'grp-4',
  },
  {
    id: 'cc-gonzalo-2',
    coachId: 'staff-6',
    type: 'group_monthly',
    studentName: 'Clase Suelta: Defensa & Globo en Vigo',
    studentPhone: '+34 666 99 00 11',
    courtName: 'Pista 2 — Indoor Samil',
    date: getUpcomingWeekdayIso(6),
    time: '12:00 - 13:30',
    durationMinutes: 90,
    status: 'confirmed',
    focusTopic: 'Defensa de pared de fondo y globo profundo en recuperación.',
    groupId: 'grp-8',
  },
];

function getUpcomingWeekdayIso(weekday: number): string {
  const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  return getUpcomingIsoForWeekdays([days[weekday] || 'Sábado'], false);
}

export const INITIAL_CLUB_STUDENTS: ClubCoachStudent[] = [
  { id: 'st-1', coachIds: ['staff-1'], name: 'Lucas Ramos', level: 2.15, sessionsCount: 12, hand: 'Diestro', position: 'Drive', phone: '+34 611 11 22 33', email: 'lucas.ramos@email.es', notes: 'Iniciación Técnica Adultos — Grupo Martes/Jueves.' },
  { id: 'st-2', coachIds: ['staff-1'], name: 'Sonia Gómez', level: 2.0, sessionsCount: 11, hand: 'Diestra', position: 'Revés', phone: '+34 612 22 33 44', email: 'sonia.gomez@email.es', notes: 'Buena regularidad en derecha desde fondo de pista.' },
  { id: 'st-3', coachIds: ['staff-1'], name: 'Pedro Míguez', level: 2.25, sessionsCount: 10, hand: 'Diestro', position: 'Drive', phone: '+34 613 33 44 55', email: 'pedro.miguez@email.es', notes: 'Trabajando bandeja defensiva y recuperación.' },
  { id: 'st-4', coachIds: ['staff-1'], name: 'Beatriz Castro', level: 1.9, sessionsCount: 9, hand: 'Diestra', position: 'Drive', phone: '+34 614 44 55 66', email: 'beatriz.castro@email.es', notes: 'Evolución constante en el resto.' },
  { id: 'st-5', coachIds: ['staff-2', 'staff-3'], name: 'Carlos Méndez', level: 3.85, sessionsCount: 18, hand: 'Diestro', position: 'Drive', phone: '+34 644 55 66 77', email: 'carlos.mendez@email.es', notes: 'Excelente volea. Flexionar más en salida de pared.' },
  { id: 'st-6', coachIds: ['staff-2', 'staff-3'], name: 'Diego Soto', level: 3.9, sessionsCount: 16, hand: 'Diestro', position: 'Revés', phone: '+34 644 44 55 66', email: 'diego.soto@email.es', notes: 'Sólido en salida de doble pared.' },
  { id: 'st-7', coachIds: ['staff-2'], name: 'Elena Permuy', level: 3.5, sessionsCount: 10, hand: 'Diestra', position: 'Drive', phone: '+34 655 55 66 77', email: 'elena.permuy@email.es', notes: 'Perfeccionamiento y Táctica de Paredes.' },
  { id: 'st-8', coachIds: ['staff-1'], name: 'Javier Fraga', level: 4.1, sessionsCount: 20, hand: 'Zurdo', position: 'Drive', phone: '+34 666 66 77 88', email: 'javier.fraga@email.es', notes: 'Inscrito en Tecnificación Santiago y Clínica de Pared.' },
  { id: 'st-9', coachIds: ['staff-1'], name: 'Ana Belén Vázquez', level: 3.7, sessionsCount: 3, hand: 'Diestra', position: 'Revés', phone: '+34 677 77 88 99', email: 'anabelen.v@email.es', notes: 'Clase Suelta: Clínica de Salida de Pared & Bajada.' },
  { id: 'st-10', coachIds: ['staff-6'], name: 'Manuel Permuy Jr.', level: 3.8, sessionsCount: 24, hand: 'Diestro', position: 'Revés', phone: '+34 600 11 22 33', email: 'manuel.jr@email.es', notes: 'Escuela de Competición Juvenil Sub-16.' },
  { id: 'st-11', coachIds: ['staff-6'], name: 'Lucas Dopico', level: 3.6, sessionsCount: 22, hand: 'Diestro', position: 'Drive', phone: '+34 600 22 33 44', email: 'lucas.dopico@email.es', notes: 'Buen ritmo físico y lectura táctica.' },
  { id: 'st-12', coachIds: ['staff-6'], name: 'Sara Fandiño', level: 3.75, sessionsCount: 23, hand: 'Diestra', position: 'Drive', phone: '+34 600 33 44 55', email: 'sara.fandino@email.es', notes: 'Sub-16 y clase de Defensa & Globo en Vigo.' },
  { id: 'st-13', coachIds: ['staff-6'], name: 'Alejandro Ramos', level: 3.5, sessionsCount: 20, hand: 'Zurdo', position: 'Drive', phone: '+34 600 44 55 66', email: 'alejandro.ramos@email.es', notes: 'Competición juvenil FEP.' },
  { id: 'st-14', coachIds: ['staff-2'], name: 'Roberto Loureiro', level: 4.15, sessionsCount: 4, hand: 'Diestro', position: 'Revés', phone: '+34 641 72 09 33', email: 'roberto.loureiro@email.es', notes: 'Masterclass de Víbora y Remate por 3.' },
  { id: 'st-15', coachIds: ['staff-2'], name: 'Antón Ferreiro', level: 4.05, sessionsCount: 3, hand: 'Zurdo', position: 'Drive', phone: '+34 652 80 14 27', email: 'anton.ferreiro@email.es', notes: 'Buena víbora profunda.' },
  { id: 'st-16', coachIds: ['staff-2'], name: 'Patricia Seoane', level: 4.1, sessionsCount: 5, hand: 'Diestra', position: 'Drive', phone: '+34 663 44 61 95', email: 'patricia.seoane@email.es', notes: 'Muy sólida en volea.' },
  { id: 'st-17', coachIds: ['staff-1'], name: 'Carla Noche', level: 3.1, sessionsCount: 8, hand: 'Diestra', position: 'Drive', phone: '+34 681 12 34 56', email: 'carla.noche@email.es', notes: 'Tecnificación Adultos — Sede Santiago.' },
  { id: 'st-18', coachIds: ['staff-1'], name: 'Brais Quintana', level: 3.6, sessionsCount: 9, hand: 'Diestro', position: 'Revés', phone: '+34 622 11 00 99', email: 'brais.quintana@email.es', notes: 'Muy rápido en la red.' },
  { id: 'st-19', coachIds: ['staff-1'], name: 'Nuria Blanco', level: 2.95, sessionsCount: 7, hand: 'Diestra', position: 'Drive', phone: '+34 685 20 31 42', email: 'nuria.blanco@email.es', notes: 'Constancia en juego de fondo.' },
  { id: 'st-20', coachIds: ['staff-6'], name: 'Lucas Piñeiro', level: 3.4, sessionsCount: 4, hand: 'Diestro', position: 'Revés', phone: '+34 691 30 40 50', email: 'lucas.pineiro@email.es', notes: 'Defensa & Globo en Vigo.' },
  { id: 'st-21', coachIds: ['staff-6'], name: 'Noelia Prado', level: 3.25, sessionsCount: 3, hand: 'Diestra', position: 'Drive', phone: '+34 692 40 50 60', email: 'noelia.prado@email.es', notes: 'Defensa & Globo en Vigo.' },
];

export const INITIAL_ASSIGNED_SCHOOL_GROUPS: AssignedSchoolGroup[] = [
  {
    id: 'grp-1',
    coachId: 'staff-1',
    name: 'Iniciación Técnica Adultos — Grupo Martes/Jueves',
    type: 'course_monthly',
    durationLabel: 'Grupo continuo · Martes y Jueves',
    levelCategory: 'Nivel 1,50 - 2,50',
    days: ['Martes', 'Jueves'],
    schedule: '19:00 - 20:00',
    courtName: 'Pista 2 — Panorámica Pro',
    currentStudents: 4,
    maxStudents: 4,
    students: ['Lucas Ramos', 'Sonia Gómez', 'Pedro Míguez', 'Beatriz Castro'],
    lastNote: 'El grupo consolida la posición de espera en la red. Próxima semana bandeja de control y lectura de globo.',
  },
  {
    id: 'grp-2',
    coachId: 'staff-2',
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
    lastNote: 'Buena coordinación en salida de doble pared. Reforzar chiquita en parejas cruzadas.',
  },
  {
    id: 'grp-3',
    coachId: 'staff-1',
    name: 'Clase Suelta: Clínica de Salida de Pared & Bajada',
    type: 'single_class',
    durationLabel: 'Clase Suelta · 90 min',
    levelCategory: 'Nivel Abierto (3,50+)',
    days: ['Sábado'],
    schedule: '11:00 - 12:30',
    courtName: 'Pista 1 — Compostela Pro',
    currentStudents: 2,
    maxStudents: 4,
    students: ['Javier Fraga', 'Ana Belén Vázquez'],
  },
  {
    id: 'grp-4',
    coachId: 'staff-6',
    name: 'Escuela de Competición Juvenil Sub-16',
    type: 'course_monthly',
    durationLabel: 'Trimestral · 36 clases',
    levelCategory: 'Competición FEP',
    days: ['Lunes', 'Miércoles', 'Viernes'],
    schedule: '17:00 - 18:30',
    courtName: 'Pista 1 — Rías Baixas Pro',
    currentStudents: 4,
    maxStudents: 4,
    students: ['Manuel Permuy Jr.', 'Lucas Dopico', 'Sara Fandiño', 'Alejandro Ramos'],
  },
  {
    id: 'grp-5',
    coachId: 'staff-2',
    name: 'Clase Suelta: Masterclass de Víbora y Remate por 3',
    type: 'single_class',
    durationLabel: 'Clase Suelta · 90 min',
    levelCategory: 'Nivel Medio-Alto (4,00+)',
    days: ['Domingo'],
    schedule: '10:30 - 12:00',
    courtName: 'Pista 1 — Panorámica WPT',
    currentStudents: 3,
    maxStudents: 4,
    students: ['Roberto Loureiro', 'Antón Ferreiro', 'Patricia Seoane'],
  },
  {
    id: 'grp-6',
    coachId: 'staff-1',
    name: 'Tecnificación Adultos — Sede Santiago',
    type: 'course_monthly',
    durationLabel: 'Mensual · 8 clases',
    levelCategory: 'Nivel 2,50 - 3,50',
    days: ['Lunes', 'Miércoles'],
    schedule: '19:30 - 20:30',
    courtName: 'Pista 2 — Tambre Pro',
    currentStudents: 4,
    maxStudents: 4,
    students: ['Javier Fraga', 'Carla Noche', 'Brais Quintana', 'Nuria Blanco'],
  },
  {
    id: 'grp-7',
    coachId: 'staff-3',
    name: 'Clase Suelta: Táctica de Red y Volea en A Coruña',
    type: 'single_class',
    durationLabel: 'Clase Suelta · 90 min',
    levelCategory: 'Nivel 3,00+',
    days: ['Viernes'],
    schedule: '18:00 - 19:30',
    courtName: 'Pista 2 — Cristal Matogrande',
    currentStudents: 2,
    maxStudents: 4,
    students: ['Carlos Méndez', 'Diego Soto'],
  },
  {
    id: 'grp-8',
    coachId: 'staff-6',
    name: 'Clase Suelta: Defensa & Globo en Vigo',
    type: 'single_class',
    durationLabel: 'Clase Suelta · 90 min',
    levelCategory: 'Nivel 2,75 - 4,00',
    days: ['Sábado'],
    schedule: '12:00 - 13:30',
    courtName: 'Pista 2 — Indoor Samil',
    currentStudents: 3,
    maxStudents: 4,
    students: ['Lucas Piñeiro', 'Noelia Prado', 'Sara Fandiño'],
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
  'staff-1': INITIAL_WEEKLY_SCHEDULE,
  'staff-2': INITIAL_WEEKLY_SCHEDULE,
  'staff-3': [
    buildDay('Lunes', false, '10:00', '13:00', false, '17:00', '21:00'),
    buildDay('Martes', true, '10:00', '13:00', true, '17:00', '21:00'),
    buildDay('Miércoles', true, '10:00', '13:00', true, '17:00', '21:00'),
    buildDay('Jueves', true, '10:00', '13:00', true, '17:00', '21:00'),
    buildDay('Viernes', true, '10:00', '14:00', true, '16:30', '20:30'),
    buildDay('Sábado', true, '09:30', '13:30', false, '16:00', '19:00'),
    buildDay('Domingo', false, '10:00', '13:00', false, '16:00', '19:00'),
  ],
  'staff-6': [
    buildDay('Lunes', true, '09:30', '13:00', true, '16:30', '20:30'),
    buildDay('Martes', true, '09:30', '13:00', false, '16:30', '20:30'),
    buildDay('Miércoles', true, '09:30', '13:00', true, '16:30', '20:30'),
    buildDay('Jueves', true, '09:30', '13:00', true, '17:00', '21:00'),
    buildDay('Viernes', true, '09:30', '13:30', false, '16:00', '19:30'),
    buildDay('Sábado', true, '10:00', '14:00', false, '16:00', '19:00'),
    buildDay('Domingo', false, '10:00', '13:30', false, '16:00', '19:00'),
  ],
};

const PAYROLL_M0 = getRelativeMonthMeta(0);
const PAYROLL_M1 = getRelativeMonthMeta(-1);
const PAYROLL_M2 = getRelativeMonthMeta(-2);

export const INITIAL_COACH_PAYROLLS: CoachPayrollRecord[] = [
  {
    id: `nom-mateo-${PAYROLL_M0.isoPrefix}`,
    coachId: 'staff-1',
    coachName: 'Mateo Varela',
    periodLabel: PAYROLL_M0.labelEs,
    periodSortKey: PAYROLL_M0.isoPrefix,
    issueDate: `${PAYROLL_M0.isoPrefix}-23`,
    status: 'pending',
    paymentMethod: 'Transferencia bancaria SEPA',
    ibanMask: 'ES12 ···· ···· ···· 2041',
    reference: `NOM-${PAYROLL_M0.isoPrefix}-MV`,
    baseSalary: 1450,
    sessionsCount: 24,
    hourlyRate: 42,
    extraBonus: 150,
    bonusConcept: 'Dirección deportiva y escuela',
    irpfRetention: 312.96,
    socialSecurity: 165.74,
    notes: `Liquidación prevista antes del día ${PAYROLL_M0.lastDayIso.slice(8, 10)} de ${PAYROLL_M0.monthNameEs}.`,
  },
  {
    id: `nom-mateo-${PAYROLL_M1.isoPrefix}`,
    coachId: 'staff-1',
    coachName: 'Mateo Varela',
    periodLabel: PAYROLL_M1.labelEs,
    periodSortKey: PAYROLL_M1.isoPrefix,
    issueDate: `${PAYROLL_M1.isoPrefix}-28`,
    paidDate: PAYROLL_M1.lastDayIso,
    status: 'paid',
    paymentMethod: 'Transferencia bancaria SEPA',
    ibanMask: 'ES12 ···· ···· ···· 2041',
    reference: `NOM-${PAYROLL_M1.isoPrefix}-MV`,
    baseSalary: 1450,
    sessionsCount: 22,
    hourlyRate: 42,
    extraBonus: 0,
    irpfRetention: 284.88,
    socialSecurity: 150.86,
  },
  {
    id: `nom-laura-${PAYROLL_M0.isoPrefix}`,
    coachId: 'staff-2',
    coachName: 'Laura Senra',
    periodLabel: PAYROLL_M0.labelEs,
    periodSortKey: PAYROLL_M0.isoPrefix,
    issueDate: `${PAYROLL_M0.isoPrefix}-23`,
    status: 'pending',
    paymentMethod: 'Transferencia bancaria SEPA',
    ibanMask: 'ES48 ···· ···· ···· 4821',
    reference: `NOM-${PAYROLL_M0.isoPrefix}-LS`,
    baseSalary: 1150,
    sessionsCount: 18,
    hourlyRate: 38,
    extraBonus: 120,
    bonusConcept: 'Coordinación de tecnificación',
    irpfRetention: 234.48,
    socialSecurity: 124.16,
    notes: `Liquidación prevista antes del día ${PAYROLL_M0.lastDayIso.slice(8, 10)} de ${PAYROLL_M0.monthNameEs}.`,
  },
  {
    id: `nom-laura-${PAYROLL_M1.isoPrefix}`,
    coachId: 'staff-2',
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
    sessionsCount: 20,
    hourlyRate: 38,
    extraBonus: 90,
    bonusConcept: 'Plus asistencia grupos completos',
    irpfRetention: 240.0,
    socialSecurity: 127.1,
  },
  {
    id: `nom-laura-${PAYROLL_M2.isoPrefix}`,
    coachId: 'staff-2',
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
    sessionsCount: 16,
    hourlyRate: 38,
    extraBonus: 0,
    irpfRetention: 210.96,
    socialSecurity: 111.72,
  },
  {
    id: `nom-david-${PAYROLL_M0.isoPrefix}`,
    coachId: 'staff-3',
    coachName: 'David Freire',
    periodLabel: PAYROLL_M0.labelEs,
    periodSortKey: PAYROLL_M0.isoPrefix,
    issueDate: `${PAYROLL_M0.isoPrefix}-23`,
    status: 'pending',
    paymentMethod: 'Transferencia bancaria SEPA',
    ibanMask: 'ES71 ···· ···· ···· 9104',
    reference: `NOM-${PAYROLL_M0.isoPrefix}-DF`,
    baseSalary: 950,
    sessionsCount: 14,
    hourlyRate: 32,
    extraBonus: 60,
    bonusConcept: 'Clinic iniciación viernes',
    irpfRetention: 174.96,
    socialSecurity: 92.66,
  },
  {
    id: `nom-david-${PAYROLL_M1.isoPrefix}`,
    coachId: 'staff-3',
    coachName: 'David Freire',
    periodLabel: PAYROLL_M1.labelEs,
    periodSortKey: PAYROLL_M1.isoPrefix,
    issueDate: `${PAYROLL_M1.isoPrefix}-28`,
    paidDate: PAYROLL_M1.lastDayIso,
    status: 'paid',
    paymentMethod: 'Transferencia bancaria SEPA',
    ibanMask: 'ES71 ···· ···· ···· 9104',
    reference: `NOM-${PAYROLL_M1.isoPrefix}-DF`,
    baseSalary: 950,
    sessionsCount: 16,
    hourlyRate: 32,
    extraBonus: 0,
    irpfRetention: 175.44,
    socialSecurity: 92.92,
  },
  {
    id: `nom-gonzalo-${PAYROLL_M0.isoPrefix}`,
    coachId: 'staff-6',
    coachName: 'Gonzalo Barreiro',
    periodLabel: PAYROLL_M0.labelEs,
    periodSortKey: PAYROLL_M0.isoPrefix,
    issueDate: `${PAYROLL_M0.isoPrefix}-23`,
    status: 'pending',
    paymentMethod: 'Transferencia bancaria SEPA',
    ibanMask: 'ES29 ···· ···· ···· 3317',
    reference: `NOM-${PAYROLL_M0.isoPrefix}-GB`,
    baseSalary: 980,
    sessionsCount: 18,
    hourlyRate: 35,
    extraBonus: 80,
    bonusConcept: 'Coordinación competición juvenil',
    irpfRetention: 202.8,
    socialSecurity: 107.4,
  },
  {
    id: `nom-gonzalo-${PAYROLL_M1.isoPrefix}`,
    coachId: 'staff-6',
    coachName: 'Gonzalo Barreiro',
    periodLabel: PAYROLL_M1.labelEs,
    periodSortKey: PAYROLL_M1.isoPrefix,
    issueDate: `${PAYROLL_M1.isoPrefix}-28`,
    paidDate: PAYROLL_M1.lastDayIso,
    status: 'paid',
    paymentMethod: 'Transferencia bancaria SEPA',
    ibanMask: 'ES29 ···· ···· ···· 3317',
    reference: `NOM-${PAYROLL_M1.isoPrefix}-GB`,
    baseSalary: 980,
    sessionsCount: 16,
    hourlyRate: 35,
    extraBonus: 0,
    irpfRetention: 184.8,
    socialSecurity: 97.87,
  },
];

export const CLUB_COACH_COURTS = [
  'Pista 1 — Panorámica WPT',
  'Pista 2 — Panorámica Pro',
  'Pista 1 — A Grela WPT',
  'Pista 2 — Cristal Matogrande',
  'Pista 1 — Compostela Pro',
  'Pista 2 — Tambre Pro',
  'Pista 1 — Rías Baixas Pro',
  'Pista 2 — Indoor Samil',
];

export function normalizeCoachCourtName(courtName: string): string {
  return courtName.trim();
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
  durationMinutes = 60,
  availableCourts: string[] = CLUB_COACH_COURTS
): { courtName: string; time: string } {
  const normPreferredCourt = preferredCourt ? normalizeCoachCourtName(preferredCourt) : undefined;
  const courts = normPreferredCourt
    ? [normPreferredCourt, ...availableCourts.filter((c) => c !== normPreferredCourt)]
    : availableCourts;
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
  return { courtName: courts[0] || availableCourts[0], time: times[0] || COACH_TIME_SLOTS[5] };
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
    case 'new_group':
      return `${basePath}/grupos/nuevo`;
    case 'edit_group':
      return `${basePath}/grupos/${encodeURIComponent(route.id)}/editar`;
    case 'group_detail':
      return `${basePath}/grupos/${encodeURIComponent(route.id)}`;
    case 'students':
      return `${basePath}/alumnos`;
    case 'new_student':
      return `${basePath}/alumnos/nuevo`;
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
    case 'fees':
      return `${basePath}/cuotas`;
    case 'venues':
      return `${basePath}/sedes`;
    case 'new_venue':
      return `${basePath}/sedes/nueva`;
    case 'venue_detail':
      return `${basePath}/sedes/${encodeURIComponent(route.id)}`;
    case 'edit_venue':
      return `${basePath}/sedes/${encodeURIComponent(route.id)}/editar`;
    case 'web_editor':
      return `${basePath}/web`;
    case 'settings':
      return `${basePath}/ajustes`;
    case 'more':
      return `${basePath}/mas`;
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
    if (seg1.toLowerCase() === 'nuevo') return { view: 'new_group' };
    if (seg2 === 'editar') return { view: 'edit_group', id: seg1 };
    return { view: 'group_detail', id: seg1 };
  }
  if (seg0 === 'alumnos') {
    if (!seg1) return { view: 'students' };
    if (seg1.toLowerCase() === 'nuevo') return { view: 'new_student' };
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
  if (seg0 === 'cuotas' || seg0 === 'facturacion') {
    return { view: 'fees' };
  }
  if (seg0 === 'sedes') {
    if (!seg1) return { view: 'venues' };
    if (seg1.toLowerCase() === 'nueva') return { view: 'new_venue' };
    if (seg2 === 'editar') return { view: 'edit_venue', id: seg1 };
    return { view: 'venue_detail', id: seg1 };
  }
  if (seg0 === 'web' || seg0 === 'editor-web') {
    return { view: 'web_editor' };
  }
  if (seg0 === 'ajustes' || seg0 === 'configuracion') {
    return { view: 'settings' };
  }
  if (seg0 === 'mas') {
    return { view: 'more' };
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
      return 'more';
    case 'agenda':
    case 'new_session':
    case 'session_detail':
    case 'edit_session':
      return 'agenda';
    case 'groups':
    case 'new_group':
    case 'edit_group':
    case 'group_detail':
      return 'groups';
    case 'students':
    case 'new_student':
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
    case 'fees':
      return 'fees';
    case 'venues':
    case 'new_venue':
    case 'venue_detail':
    case 'edit_venue':
    case 'web_editor':
    case 'settings':
    case 'more':
      return 'more';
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

const STORAGE_KEY = 'setmio_club_coach_state_v5';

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
            const studentsList = Array.isArray(g.students) ? g.students : [];
            return {
              ...g,
              coachId: g.coachId || DEFAULT_COACH_ID,
              courtName: normalizeCoachCourtName(g.courtName || CLUB_COACH_COURTS[0]),
              students: studentsList,
              currentStudents: studentsList.length,
            };
          })
        : fallback.groups;

    const students: ClubCoachStudent[] =
      Array.isArray(parsed.students) && parsed.students.length > 0
        ? parsed.students.map((st) => ({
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
