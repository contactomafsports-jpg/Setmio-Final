import { formatDateDdMmYyyy, getRelativeIsoDate, getTodayIso } from '../../lib/format';

export type CoachProClassType = 'individual' | 'pair' | 'small_group';
export type CoachProPaymentMethod = 'Bizum' | 'Tarjeta' | 'Efectivo' | 'Transferencia';

export interface CoachProStudent {
  id: string;
  name: string;
  phone: string;
  email?: string;
  level: number;
  hand: 'Diestro' | 'Diestra' | 'Zurdo' | 'Zurda';
  position: 'Drive' | 'Revés' | 'Ambas';
  goal: string;
  notes: string;
  joinedDate: string;
}

export interface CoachProClass {
  id: string;
  type: CoachProClassType;
  studentIds: string[];
  studentName: string;
  studentPhone: string;
  venue: string;
  date: string;
  time: string;
  durationMinutes: number;
  price: number;
  paymentSource: 'bono' | 'single';
  bonoId?: string;
  status: 'confirmed' | 'completed';
  focusTopic: string;
  sessionNote?: string;
}

export interface CoachProBono {
  id: string;
  studentId: string;
  studentName: string;
  title: string;
  totalSessions: number;
  usedSessions: number;
  price: number;
  purchasedDate: string;
  expiresDate: string;
  status: 'active' | 'exhausted';
  notes?: string;
}

export interface CoachProPayment {
  id: string;
  studentId: string;
  studentName: string;
  concept: string;
  kind: 'bono' | 'single_class';
  relatedId?: string;
  date: string;
  amount: number;
  method: CoachProPaymentMethod;
  status: 'paid' | 'pending';
  reference: string;
  notes?: string;
}

export interface CoachProScheduleDay {
  day: string;
  active: boolean;
  morningStart: string;
  morningEnd: string;
  afternoonEnabled: boolean;
  afternoonStart: string;
  afternoonEnd: string;
}

export interface CoachProProfile {
  name: string;
  title: string;
  phone: string;
  email: string;
  city: string;
  certification: string;
  specialties: string;
  bio: string;
}

export interface CoachProWebConfig {
  slug: string;
  customDomain: string;
  published: boolean;
  headline: string;
  subtitle: string;
  ctaLabel: string;
  accentTone: 'lime' | 'navy';
  showRates: boolean;
  showTestimonials: boolean;
  showWhatsApp: boolean;
}

export interface CoachProSettings {
  individualRate: number;
  pairRate: number;
  smallGroupRate: number;
  bono5Rate: number;
  bono10Rate: number;
  defaultDurationMinutes: number;
  cancellationWindowHours: number;
  autoWhatsAppReminder: boolean;
  acceptOnlineBookings: boolean;
  sendPaymentReceipts: boolean;
}

export type CoachProRoute =
  | { view: 'home' }
  | { view: 'classes' }
  | { view: 'new_class' }
  | { view: 'class_detail'; id: string }
  | { view: 'edit_class'; id: string }
  | { view: 'students' }
  | { view: 'new_student' }
  | { view: 'student_detail'; id: string }
  | { view: 'bonos' }
  | { view: 'new_bono' }
  | { view: 'bono_detail'; id: string }
  | { view: 'new_payment' }
  | { view: 'payment_detail'; id: string }
  | { view: 'more' }
  | { view: 'profile' }
  | { view: 'schedule' }
  | { view: 'web' }
  | { view: 'settings' };

export type CoachProNavTab = 'home' | 'classes' | 'students' | 'bonos' | 'more';

export const COACH_PRO_ROUTE_TITLES: Record<CoachProRoute['view'], string> = {
  home: 'Inicio',
  classes: 'Clases',
  new_class: 'Nueva clase',
  class_detail: 'Detalle de clase',
  edit_class: 'Editar clase',
  students: 'Alumnos',
  new_student: 'Nuevo alumno',
  student_detail: 'Ficha de alumno',
  bonos: 'Bonos y pagos',
  new_bono: 'Nuevo bono',
  bono_detail: 'Detalle de bono',
  new_payment: 'Registrar pago',
  payment_detail: 'Detalle de pago',
  more: 'Más',
  profile: 'Mi perfil',
  schedule: 'Horarios',
  web: 'Web marca blanca',
  settings: 'Ajustes',
};

export const COACH_PRO_VENUES = [
  'Complejo Deportivo Ferrolterra · Pista 2',
  'Pádel Ría Alto · Pista Cubierta 1',
  'Polideportivo Narón · Pista Cristal 4',
  'Pistas O Montón · Exterior 1',
];

export const COACH_PRO_TIME_SLOTS = [
  '09:00 - 10:00',
  '10:00 - 11:00',
  '11:00 - 12:00',
  '12:00 - 13:00',
  '16:00 - 17:00',
  '17:00 - 18:00',
  '18:00 - 19:00',
  '19:00 - 20:00',
  '20:00 - 21:00',
];

export const COACH_PRO_PAYMENT_METHODS: CoachProPaymentMethod[] = [
  'Bizum',
  'Transferencia',
  'Tarjeta',
  'Efectivo',
];

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatMoneyEur(amount: number): string {
  const fixed = roundMoney(amount).toFixed(2);
  const isNeg = fixed.startsWith('-');
  const abs = isNeg ? fixed.slice(1) : fixed;
  const [intPart, decPart] = abs.split('.');
  const groupedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${isNeg ? '-' : ''}${groupedInt},${decPart} €`;
}

export function formatProLevel(lvl: number): string {
  return lvl.toFixed(2).replace('.', ',');
}

export function pluralEs(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function classTypeLabel(type: CoachProClassType): string {
  if (type === 'pair') return 'Pareja';
  if (type === 'small_group') return 'Grupo reducido';
  return 'Individual';
}

export function normalizeProDateIso(dateStr: string): string {
  const clean = dateStr.trim().toLowerCase();
  if (clean === 'hoy') return getTodayIso();
  if (clean === 'mañana' || clean === 'manana') return getRelativeIsoDate(1);
  if (clean === 'ayer') return getRelativeIsoDate(-1);
  if (/^\d{4}-\d{2}-\d{2}/.test(dateStr)) return dateStr.slice(0, 10);
  return getTodayIso();
}

export function formatProDate(dateStr: string): string {
  const iso = normalizeProDateIso(dateStr);
  const todayIso = getTodayIso();
  if (iso === todayIso) return 'Hoy';
  if (iso === getRelativeIsoDate(1)) return 'Mañana';
  if (iso === getRelativeIsoDate(-1)) return 'Ayer';
  return formatDateDdMmYyyy(iso);
}

export function isProDateToday(dateStr: string): boolean {
  return normalizeProDateIso(dateStr) === getTodayIso();
}

export function isProDateFuture(dateStr: string): boolean {
  return normalizeProDateIso(dateStr) > getTodayIso();
}

export function proClassSortKey(cls: CoachProClass): string {
  const iso = normalizeProDateIso(cls.date);
  const startHm = (cls.time.match(/(\d{1,2}:\d{2})/) || [])[1] || '00:00';
  return `${iso}T${startHm.padStart(5, '0')}`;
}

export function formatProScheduleSummary(day: CoachProScheduleDay): string {
  if (!day.active) return 'Día libre';
  const morning = `${day.morningStart} - ${day.morningEnd}`;
  if (!day.afternoonEnabled) return morning;
  return `${morning} · ${day.afternoonStart} - ${day.afternoonEnd}`;
}

export const INITIAL_PRO_PROFILE: CoachProProfile = {
  name: 'Carlos Varela',
  title: 'Entrenador Nacional de Pádel',
  phone: '+34 607 88 99 00',
  email: 'clases@varelacoach.com',
  city: 'A Coruña / Ferrolterra',
  certification: 'Nivel II FEP · Preparación táctica',
  specialties: 'Tecnificación individual, parejas de competición y biomecánica del golpeo',
  bio: 'Clases privadas y seguimiento técnico personalizado en Ferrolterra y A Coruña, con bonos flexibles y vídeo-análisis puntual.',
};

export const INITIAL_PRO_WEB_CONFIG: CoachProWebConfig = {
  slug: 'varelacoach',
  customDomain: 'varelacoach.com',
  published: true,
  headline: 'Tecnificación y Alto Rendimiento de Pádel',
  subtitle: 'Clases individuales, pareja y grupos reducidos con planificación mensual y bonos sin permanencia.',
  ctaLabel: 'Reservar sesión de prueba',
  accentTone: 'lime',
  showRates: true,
  showTestimonials: true,
  showWhatsApp: true,
};

export const INITIAL_PRO_SETTINGS: CoachProSettings = {
  individualRate: 45,
  pairRate: 56,
  smallGroupRate: 68,
  bono5Rate: 210,
  bono10Rate: 390,
  defaultDurationMinutes: 60,
  cancellationWindowHours: 24,
  autoWhatsAppReminder: true,
  acceptOnlineBookings: true,
  sendPaymentReceipts: true,
};

export const INITIAL_PRO_STUDENTS: CoachProStudent[] = [
  {
    id: 'sp-marti',
    name: 'Martín Rial',
    phone: '+34 644 12 38 90',
    email: 'martin.rial@correo.es',
    level: 3.9,
    hand: 'Diestro',
    position: 'Drive',
    goal: 'Subir a 2ª categoría y mejorar la bandeja cruzada.',
    notes: 'Muy consistente desde fondo. Trabajar aceleración de muñeca en víbora y cierre en paralelo.',
    joinedDate: getRelativeIsoDate(-95),
  },
  {
    id: 'sp-nuria',
    name: 'Nuria Fernández',
    phone: '+34 652 74 11 03',
    email: 'nuria.fernandez@correo.es',
    level: 3.45,
    hand: 'Diestra',
    position: 'Revés',
    goal: 'Ganar seguridad en salidas de pared y globo defensivo.',
    notes: 'Gran lectura táctica. Ajustar posición de espera tras resto y flexión en doble pared.',
    joinedDate: getRelativeIsoDate(-70),
  },
  {
    id: 'sp-pablo',
    name: 'Pablo Otero',
    phone: '+34 619 33 56 22',
    email: 'pablo.otero@correo.es',
    level: 4.1,
    hand: 'Zurdo',
    position: 'Revés',
    goal: 'Perfeccionar remate por tres y chiquita al pie.',
    notes: 'Buen juego aéreo. Controlar la selección de tiro cuando le juegan al cuerpo.',
    joinedDate: getRelativeIsoDate(-120),
  },
  {
    id: 'sp-irene',
    name: 'Irene Vázquez',
    phone: '+34 688 90 14 55',
    email: 'irene.vazquez@correo.es',
    level: 2.85,
    hand: 'Diestra',
    position: 'Drive',
    goal: 'Consolidar empuñadura continental y volea firme.',
    notes: 'Progresión muy rápida. Iniciar bandeja defensiva con orientación de hombros.',
    joinedDate: getRelativeIsoDate(-42),
  },
  {
    id: 'sp-sergio',
    name: 'Sergio Domínguez',
    phone: '+34 633 21 47 88',
    email: 'sergio.dominguez@correo.es',
    level: 3.65,
    hand: 'Diestro',
    position: 'Drive',
    goal: 'Coordinar transiciones en pareja de torneo.',
    notes: 'Entrena en pareja con Martín. Reforzar cobertura del centro en bolas rápidas.',
    joinedDate: getRelativeIsoDate(-64),
  },
  {
    id: 'sp-valeria',
    name: 'Valeria Castro',
    phone: '+34 671 58 29 14',
    email: 'valeria.castro@correo.es',
    level: 3.2,
    hand: 'Diestra',
    position: 'Revés',
    goal: 'Aumentar regularidad en defensa con globo alto.',
    notes: 'Muy buena actitud en pista. Priorizar colocación frente a potencia en volea.',
    joinedDate: getRelativeIsoDate(-30),
  },
  {
    id: 'sp-david',
    name: 'David Rey',
    phone: '+34 699 42 75 61',
    email: 'david.rey@correo.es',
    level: 4.25,
    hand: 'Diestro',
    position: 'Drive',
    goal: 'Preparar cuadro final circuito gallego.',
    notes: 'Excelente condición física. Pulir resto profundo contra saque abierto al cristal.',
    joinedDate: getRelativeIsoDate(-150),
  },
];

export const INITIAL_PRO_BONOS: CoachProBono[] = [
  {
    id: 'bn-1',
    studentId: 'sp-marti',
    studentName: 'Martín Rial',
    title: 'Bono 10 clases individuales',
    totalSessions: 10,
    usedSessions: 6,
    price: 390,
    purchasedDate: getRelativeIsoDate(-28),
    expiresDate: getRelativeIsoDate(62),
    status: 'active',
    notes: 'Incluye revisión en vídeo al completar la sesión 8.',
  },
  {
    id: 'bn-2',
    studentId: 'sp-nuria',
    studentName: 'Nuria Fernández',
    title: 'Bono 5 clases individuales',
    totalSessions: 5,
    usedSessions: 3,
    price: 210,
    purchasedDate: getRelativeIsoDate(-16),
    expiresDate: getRelativeIsoDate(44),
    status: 'active',
  },
  {
    id: 'bn-3',
    studentId: 'sp-pablo',
    studentName: 'Pablo Otero',
    title: 'Bono 10 tecnificación competición',
    totalSessions: 10,
    usedSessions: 7,
    price: 390,
    purchasedDate: getRelativeIsoDate(-40),
    expiresDate: getRelativeIsoDate(50),
    status: 'active',
  },
  {
    id: 'bn-4',
    studentId: 'sp-sergio',
    studentName: 'Sergio Domínguez',
    title: 'Bono 5 sesiones pareja',
    totalSessions: 5,
    usedSessions: 2,
    price: 260,
    purchasedDate: getRelativeIsoDate(-12),
    expiresDate: getRelativeIsoDate(48),
    status: 'active',
    notes: 'Sesiones compartidas con Martín Rial.',
  },
  {
    id: 'bn-5',
    studentId: 'sp-david',
    studentName: 'David Rey',
    title: 'Bono 5 clases alto rendimiento',
    totalSessions: 5,
    usedSessions: 5,
    price: 210,
    purchasedDate: getRelativeIsoDate(-60),
    expiresDate: getRelativeIsoDate(-5),
    status: 'exhausted',
    notes: 'Renovación pendiente para enero.',
  },
];

export const INITIAL_PRO_CLASSES: CoachProClass[] = [
  {
    id: 'cl-1',
    type: 'individual',
    studentIds: ['sp-marti'],
    studentName: 'Martín Rial',
    studentPhone: '+34 644 12 38 90',
    venue: 'Complejo Deportivo Ferrolterra · Pista 2',
    date: getTodayIso(),
    time: '10:00 - 11:00',
    durationMinutes: 60,
    price: 45,
    paymentSource: 'bono',
    bonoId: 'bn-1',
    status: 'completed',
    focusTopic: 'Bandeja cruzada con control de altura y bajada de pared.',
    sessionNote: 'Muy buen ritmo de pies. Próxima clase: transición tras chiquita.',
  },
  {
    id: 'cl-2',
    type: 'individual',
    studentIds: ['sp-nuria'],
    studentName: 'Nuria Fernández',
    studentPhone: '+34 652 74 11 03',
    venue: 'Pádel Ría Alto · Pista Cubierta 1',
    date: getTodayIso(),
    time: '17:00 - 18:00',
    durationMinutes: 60,
    price: 45,
    paymentSource: 'bono',
    bonoId: 'bn-2',
    status: 'confirmed',
    focusTopic: 'Globo defensivo profundo y salida de doble pared lateral.',
  },
  {
    id: 'cl-3',
    type: 'pair',
    studentIds: ['sp-marti', 'sp-sergio'],
    studentName: 'Martín Rial & Sergio Domínguez',
    studentPhone: '+34 633 21 47 88',
    venue: 'Complejo Deportivo Ferrolterra · Pista 2',
    date: getTodayIso(),
    time: '19:00 - 20:00',
    durationMinutes: 60,
    price: 56,
    paymentSource: 'bono',
    bonoId: 'bn-4',
    status: 'confirmed',
    focusTopic: 'Cobertura del centro y subida coordinada a la red.',
  },
  {
    id: 'cl-4',
    type: 'individual',
    studentIds: ['sp-irene'],
    studentName: 'Irene Vázquez',
    studentPhone: '+34 688 90 14 55',
    venue: 'Polideportivo Narón · Pista Cristal 4',
    date: getRelativeIsoDate(1),
    time: '11:00 - 12:00',
    durationMinutes: 60,
    price: 45,
    paymentSource: 'single',
    status: 'confirmed',
    focusTopic: 'Empuñadura continental y volea de revés sin muñequeo.',
  },
  {
    id: 'cl-5',
    type: 'small_group',
    studentIds: ['sp-pablo', 'sp-david', 'sp-valeria'],
    studentName: 'Grupo Táctica (Pablo, David y Valeria)',
    studentPhone: '+34 619 33 56 22',
    venue: 'Pádel Ría Alto · Pista Cubierta 1',
    date: getRelativeIsoDate(1),
    time: '18:00 - 19:00',
    durationMinutes: 60,
    price: 68,
    paymentSource: 'single',
    status: 'confirmed',
    focusTopic: 'Defensa en bloque bajo presión y contra-ataque al medio.',
  },
  {
    id: 'cl-6',
    type: 'individual',
    studentIds: ['sp-pablo'],
    studentName: 'Pablo Otero',
    studentPhone: '+34 619 33 56 22',
    venue: 'Pistas O Montón · Exterior 1',
    date: getRelativeIsoDate(2),
    time: '17:00 - 18:00',
    durationMinutes: 60,
    price: 45,
    paymentSource: 'bono',
    bonoId: 'bn-3',
    status: 'confirmed',
    focusTopic: 'Remate por tres y definición tras globo corto.',
  },
  {
    id: 'cl-7',
    type: 'individual',
    studentIds: ['sp-valeria'],
    studentName: 'Valeria Castro',
    studentPhone: '+34 671 58 29 14',
    venue: 'Polideportivo Narón · Pista Cristal 4',
    date: getRelativeIsoDate(-2),
    time: '16:00 - 17:00',
    durationMinutes: 60,
    price: 45,
    paymentSource: 'single',
    status: 'completed',
    focusTopic: 'Colocación de derecha profunda y lectura de rebote.',
    sessionNote: 'Excelente constancia en los últimos 15 minutos de pelota viva.',
  },
  {
    id: 'cl-8',
    type: 'individual',
    studentIds: ['sp-david'],
    studentName: 'David Rey',
    studentPhone: '+34 699 42 75 61',
    venue: 'Pádel Ría Alto · Pista Cubierta 1',
    date: getRelativeIsoDate(-4),
    time: '12:00 - 13:00',
    durationMinutes: 60,
    price: 45,
    paymentSource: 'bono',
    bonoId: 'bn-5',
    status: 'completed',
    focusTopic: 'Resto agresivo paralelo frente a saque abierto.',
    sessionNote: 'Última sesión del bono consumida. Interesado en renovar bono 10.',
  },
];

export const INITIAL_PRO_PAYMENTS: CoachProPayment[] = [
  {
    id: 'pg-1',
    studentId: 'sp-irene',
    studentName: 'Irene Vázquez',
    concept: 'Clase individual suelta (60 min)',
    kind: 'single_class',
    relatedId: 'cl-4',
    date: getTodayIso(),
    amount: 45,
    method: 'Bizum',
    status: 'paid',
    reference: 'PG-2026-101',
  },
  {
    id: 'pg-2',
    studentId: 'sp-sergio',
    studentName: 'Sergio Domínguez',
    concept: 'Bono 5 sesiones pareja',
    kind: 'bono',
    relatedId: 'bn-4',
    date: getTodayIso(),
    amount: 260,
    method: 'Transferencia',
    status: 'paid',
    reference: 'PG-2026-102',
  },
  {
    id: 'pg-3',
    studentId: 'sp-valeria',
    studentName: 'Valeria Castro',
    concept: 'Clase individual suelta (60 min)',
    kind: 'single_class',
    relatedId: 'cl-7',
    date: getRelativeIsoDate(-2),
    amount: 45,
    method: 'Efectivo',
    status: 'paid',
    reference: 'PG-2026-103',
  },
  {
    id: 'pg-4',
    studentId: 'sp-marti',
    studentName: 'Martín Rial',
    concept: 'Bono 10 clases individuales',
    kind: 'bono',
    relatedId: 'bn-1',
    date: getRelativeIsoDate(-6),
    amount: 390,
    method: 'Tarjeta',
    status: 'paid',
    reference: 'PG-2026-104',
  },
  {
    id: 'pg-5',
    studentId: 'sp-nuria',
    studentName: 'Nuria Fernández',
    concept: 'Bono 5 clases individuales',
    kind: 'bono',
    relatedId: 'bn-2',
    date: getRelativeIsoDate(-9),
    amount: 210,
    method: 'Bizum',
    status: 'paid',
    reference: 'PG-2026-105',
  },
  {
    id: 'pg-6',
    studentId: 'sp-pablo',
    studentName: 'Pablo Otero',
    concept: 'Bono 10 tecnificación competición',
    kind: 'bono',
    relatedId: 'bn-3',
    date: getRelativeIsoDate(-14),
    amount: 390,
    method: 'Transferencia',
    status: 'paid',
    reference: 'PG-2026-106',
  },
  {
    id: 'pg-7',
    studentId: 'sp-david',
    studentName: 'David Rey',
    concept: 'Grupo táctica (plaza pendiente)',
    kind: 'single_class',
    relatedId: 'cl-5',
    date: getTodayIso(),
    amount: 68,
    method: 'Bizum',
    status: 'pending',
    reference: 'PG-2026-107',
    notes: 'Pendiente de confirmar antes de la sesión de mañana.',
  },
];

export const INITIAL_PRO_SCHEDULE: CoachProScheduleDay[] = [
  { day: 'Lunes', active: true, morningStart: '09:30', morningEnd: '13:30', afternoonEnabled: true, afternoonStart: '16:30', afternoonEnd: '21:00' },
  { day: 'Martes', active: true, morningStart: '09:30', morningEnd: '13:30', afternoonEnabled: true, afternoonStart: '16:30', afternoonEnd: '21:00' },
  { day: 'Miércoles', active: true, morningStart: '09:30', morningEnd: '13:30', afternoonEnabled: true, afternoonStart: '16:30', afternoonEnd: '21:00' },
  { day: 'Jueves', active: true, morningStart: '09:30', morningEnd: '13:30', afternoonEnabled: true, afternoonStart: '16:30', afternoonEnd: '21:00' },
  { day: 'Viernes', active: true, morningStart: '09:30', morningEnd: '14:00', afternoonEnabled: true, afternoonStart: '16:00', afternoonEnd: '20:00' },
  { day: 'Sábado', active: true, morningStart: '10:00', morningEnd: '13:30', afternoonEnabled: false, afternoonStart: '16:00', afternoonEnd: '19:00' },
  { day: 'Domingo', active: false, morningStart: '10:00', morningEnd: '13:00', afternoonEnabled: false, afternoonStart: '16:00', afternoonEnd: '19:00' },
];

export function buildProRoutePath(basePath: string, route: CoachProRoute): string {
  switch (route.view) {
    case 'home':
      return basePath;
    case 'classes':
      return `${basePath}/clases`;
    case 'new_class':
      return `${basePath}/clases/nueva`;
    case 'class_detail':
      return `${basePath}/clases/${encodeURIComponent(route.id)}`;
    case 'edit_class':
      return `${basePath}/clases/${encodeURIComponent(route.id)}/editar`;
    case 'students':
      return `${basePath}/alumnos`;
    case 'new_student':
      return `${basePath}/alumnos/nuevo`;
    case 'student_detail':
      return `${basePath}/alumnos/${encodeURIComponent(route.id)}`;
    case 'bonos':
      return `${basePath}/bonos`;
    case 'new_bono':
      return `${basePath}/bonos/nuevo`;
    case 'bono_detail':
      return `${basePath}/bonos/${encodeURIComponent(route.id)}`;
    case 'new_payment':
      return `${basePath}/pagos/nuevo`;
    case 'payment_detail':
      return `${basePath}/pagos/${encodeURIComponent(route.id)}`;
    case 'more':
      return `${basePath}/mas`;
    case 'profile':
      return `${basePath}/perfil`;
    case 'schedule':
      return `${basePath}/horarios`;
    case 'web':
      return `${basePath}/web`;
    case 'settings':
      return `${basePath}/ajustes`;
  }
}

export function resolveProRouteFromPath(pathname: string): CoachProRoute {
  const clean = pathname.replace(/\/+$/, '');
  const lower = clean.toLowerCase();
  let sub = '';
  const coachIdx = lower.indexOf('/coach');
  const profIdx = lower.indexOf('/profesor');
  if (coachIdx >= 0) {
    sub = clean.slice(coachIdx + '/coach'.length);
  } else if (profIdx >= 0) {
    sub = clean.slice(profIdx + '/profesor'.length);
  }

  if (!sub || sub === '/' || sub.toLowerCase() === '/inicio') {
    return { view: 'home' };
  }

  const parts = sub.split('/').filter(Boolean);
  const seg0 = (parts[0] || '').toLowerCase();
  const seg1 = parts[1] ? decodeURIComponent(parts[1]) : '';
  const seg2 = (parts[2] || '').toLowerCase();

  if (seg0 === 'clases' || seg0 === 'agenda') {
    if (!seg1) return { view: 'classes' };
    if (seg1.toLowerCase() === 'nueva') return { view: 'new_class' };
    if (seg2 === 'editar') return { view: 'edit_class', id: seg1 };
    return { view: 'class_detail', id: seg1 };
  }
  if (seg0 === 'alumnos') {
    if (!seg1) return { view: 'students' };
    if (seg1.toLowerCase() === 'nuevo') return { view: 'new_student' };
    return { view: 'student_detail', id: seg1 };
  }
  if (seg0 === 'bonos') {
    if (!seg1) return { view: 'bonos' };
    if (seg1.toLowerCase() === 'nuevo') return { view: 'new_bono' };
    return { view: 'bono_detail', id: seg1 };
  }
  if (seg0 === 'pagos') {
    if (!seg1) return { view: 'bonos' };
    if (seg1.toLowerCase() === 'nuevo') return { view: 'new_payment' };
    return { view: 'payment_detail', id: seg1 };
  }
  if (seg0 === 'mas') return { view: 'more' };
  if (seg0 === 'perfil') return { view: 'profile' };
  if (seg0 === 'horarios') return { view: 'schedule' };
  if (seg0 === 'web') return { view: 'web' };
  if (seg0 === 'ajustes' || seg0 === 'tarifas') return { view: 'settings' };
  return { view: 'home' };
}

export function getActiveProNavTab(route: CoachProRoute): CoachProNavTab {
  switch (route.view) {
    case 'home':
      return 'home';
    case 'classes':
    case 'new_class':
    case 'class_detail':
    case 'edit_class':
      return 'classes';
    case 'students':
    case 'new_student':
    case 'student_detail':
      return 'students';
    case 'bonos':
    case 'new_bono':
    case 'bono_detail':
    case 'new_payment':
    case 'payment_detail':
      return 'bonos';
    case 'more':
    case 'profile':
    case 'schedule':
    case 'web':
    case 'settings':
      return 'more';
  }
}

export interface PersistedCoachProState {
  students: CoachProStudent[];
  classes: CoachProClass[];
  bonos: CoachProBono[];
  payments: CoachProPayment[];
  schedule: CoachProScheduleDay[];
  profile: CoachProProfile;
  webConfig: CoachProWebConfig;
  settings: CoachProSettings;
}

const PRO_STORAGE_KEY = 'setmio_pro_coach_state_v1';

export function getInitialCoachProState(): PersistedCoachProState {
  return {
    students: INITIAL_PRO_STUDENTS,
    classes: INITIAL_PRO_CLASSES,
    bonos: INITIAL_PRO_BONOS,
    payments: INITIAL_PRO_PAYMENTS,
    schedule: INITIAL_PRO_SCHEDULE,
    profile: INITIAL_PRO_PROFILE,
    webConfig: INITIAL_PRO_WEB_CONFIG,
    settings: INITIAL_PRO_SETTINGS,
  };
}

export function loadCoachProState(): PersistedCoachProState {
  const fallback = getInitialCoachProState();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(PRO_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedCoachProState>;
    return {
      students: Array.isArray(parsed.students) && parsed.students.length > 0 ? parsed.students : fallback.students,
      classes: Array.isArray(parsed.classes) ? parsed.classes : fallback.classes,
      bonos: Array.isArray(parsed.bonos) ? parsed.bonos : fallback.bonos,
      payments: Array.isArray(parsed.payments) ? parsed.payments : fallback.payments,
      schedule: Array.isArray(parsed.schedule) && parsed.schedule.length === 7 ? parsed.schedule : fallback.schedule,
      profile: parsed.profile ? { ...fallback.profile, ...parsed.profile } : fallback.profile,
      webConfig: parsed.webConfig ? { ...fallback.webConfig, ...parsed.webConfig } : fallback.webConfig,
      settings: parsed.settings ? { ...fallback.settings, ...parsed.settings } : fallback.settings,
    };
  } catch {
    return fallback;
  }
}

export function saveCoachProState(state: PersistedCoachProState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PRO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}
