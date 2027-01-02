import {
  getRelativeIsoDate,
  getRelativeTimeSlotFromNow,
  getTemporalPhase,
  getTodayIso,
  parseLocalDateTimeMs,
} from '../../lib/format';

export type IndependentCoachNavTab = 'home' | 'classes' | 'students' | 'passes' | 'more';

export type IndependentCoachRoute =
  | { view: 'home' }
  | { view: 'classes' }
  | { view: 'new_class' }
  | { view: 'class_detail'; id: string }
  | { view: 'edit_class'; id: string }
  | { view: 'students' }
  | { view: 'new_student' }
  | { view: 'student_detail'; id: string }
  | { view: 'edit_student'; id: string }
  | { view: 'passes' }
  | { view: 'new_pass' }
  | { view: 'pass_detail'; id: string }
  | { view: 'more' }
  | { view: 'venues' }
  | { view: 'new_venue' }
  | { view: 'venue_detail'; id: string }
  | { view: 'edit_venue'; id: string }
  | { view: 'profile' }
  | { view: 'schedule' }
  | { view: 'web' }
  | { view: 'settings' };

export type CoachClassMode = 'individual' | 'pair' | 'group';
export type CoachClassStatus = 'confirmed' | 'completed' | 'canceled';
export type CoachClassPaymentStatus = 'paid' | 'pending' | 'pass';
export type CoachPaymentMethod = 'bizum' | 'transferencia' | 'efectivo' | 'tarjeta';
export type CoachVenueType = 'setmio_club' | 'external_manual' | 'own_court';
export type CoachCourtFeePayer = 'student' | 'coach' | 'included';
export type CoachCourtStatus = 'confirmed' | 'pending_court';

export interface IndependentCoachVenue {
  id: string;
  name: string;
  type: CoachVenueType;
  address: string;
  city: string;
  courts: string[];
  courtCostPerSession: number;
  courtCostPayer: CoachCourtFeePayer;
  courtCancellationHours: number;
  linkedClubSlug?: string;
  contactPhone?: string;
  notes?: string;
}

export interface CoachScheduleSlot {
  time: string; // HH:mm
  venueId: string;
}

export interface CoachClassConflict {
  kind: 'class_overlap' | 'schedule_block_other_venue';
  message: string;
  relatedClassId?: string;
  relatedVenueId?: string;
}

export interface IndependentCoachClass {
  id: string;
  title: string;
  mode: CoachClassMode;
  studentIds: string[];
  venueId: string;
  courtName: string;
  courtStatus?: CoachCourtStatus;
  location: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  durationMinutes: number;
  price: number;
  status: CoachClassStatus;
  paymentStatus: CoachClassPaymentStatus;
  paymentMethod?: CoachPaymentMethod;
  passId?: string;
  focusTopic: string;
  notes?: string;
}

export interface IndependentCoachStudent {
  id: string;
  name: string;
  phone: string;
  email: string;
  level: number;
  hand: 'Diestro' | 'Zurdo';
  position: 'Drive' | 'Revés' | 'Polivalente';
  status: 'active' | 'paused';
  goal: string;
  notes: string;
  joinedAt: string; // YYYY-MM-DD
}

export interface IndependentCoachPass {
  id: string;
  studentId: string;
  name: string;
  totalSessions: number;
  usedSessions: number;
  priorUsedSessions?: number;
  price: number;
  paymentStatus: 'paid' | 'pending';
  paymentMethod: CoachPaymentMethod;
  purchasedAt: string; // YYYY-MM-DD
  expiresAt: string; // YYYY-MM-DD
  notes?: string;
}

export interface PassDerivedSummary {
  completedLinkedClasses: IndependentCoachClass[];
  scheduledLinkedClasses: IndependentCoachClass[];
  completedLinkedCount: number;
  scheduledLinkedCount: number;
  priorUsedSessions: number;
  usedSessions: number;
  remainingSessions: number;
  unitPrice: number;
  consumedAmount: number;
  paidAmount: number;
  pendingAmount: number;
  status: 'paid' | 'pending';
  isExhausted: boolean;
  usagePct: number;
}

export interface CoachScheduleDay {
  dayKey: 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
  dayLabel: string;
  shortLabel: string;
  enabled: boolean;
  slots: CoachScheduleSlot[];
}

export interface IndependentCoachProfile {
  name: string;
  title: string;
  phone: string;
  email: string;
  city: string;
  certification: string;
  specialty: string;
  bio: string;
}

export interface IndependentCoachWebConfig {
  customDomain: string;
  heroTitle: string;
  heroSubtitle: string;
  badgeText: string;
  whatsappEnabled: boolean;
  whatsappGreeting: string;
  showRatesPublic: boolean;
  showPassesPublic: boolean;
}

export interface IndependentCoachSettings {
  individualRate: number;
  pairRate: number;
  groupRate: number;
  pass5Rate: number;
  pass10Rate: number;
  cancellationHours: number;
  autoConsumePass: boolean;
  remindStudentBeforeHours: number;
  notifyWhatsapp: boolean;
  notifyEmail: boolean;
}

export interface IndependentCoachPaymentRow {
  id: string;
  sourceType: 'pass' | 'class';
  sourceId: string;
  studentId?: string;
  studentName: string;
  concept: string;
  date: string;
  amount: number;
  status: 'paid' | 'pending';
  method?: CoachPaymentMethod;
}

export interface IndependentCoachState {
  venues: IndependentCoachVenue[];
  classes: IndependentCoachClass[];
  students: IndependentCoachStudent[];
  passes: IndependentCoachPass[];
  schedule: CoachScheduleDay[];
  profile: IndependentCoachProfile;
  webConfig: IndependentCoachWebConfig;
  settings: IndependentCoachSettings;
  seedDate?: string;
}

export const INDEPENDENT_COACH_STORAGE_KEY = 'setmio_independent_coach_v4';

export function roundCurrency(amount: number): number {
  return Math.round((Number.isFinite(amount) ? amount : 0) * 100) / 100;
}

export function resolveCoachClassStatus(
  cls: Pick<IndependentCoachClass, 'status' | 'date' | 'time' | 'durationMinutes'>,
  nowMs: number = Date.now()
): CoachClassStatus {
  if (cls.status === 'canceled') return 'canceled';
  const phase = getTemporalPhase(cls.date, cls.time, cls.durationMinutes || 60, nowMs);
  if (phase === 'completed') return 'completed';
  return cls.status === 'completed' ? 'completed' : 'confirmed';
}

export function isCoachClassCompleted(
  cls: Pick<IndependentCoachClass, 'status' | 'date' | 'time' | 'durationMinutes'>,
  nowMs: number = Date.now()
): boolean {
  return resolveCoachClassStatus(cls, nowMs) === 'completed';
}

export function isCoachClassUpcoming(
  cls: Pick<IndependentCoachClass, 'status' | 'date' | 'time' | 'durationMinutes'>,
  nowMs: number = Date.now()
): boolean {
  if (resolveCoachClassStatus(cls, nowMs) !== 'confirmed') return false;
  const endMs = parseLocalDateTimeMs(cls.date, cls.time) + (cls.durationMinutes || 60) * 60_000;
  return endMs > nowMs;
}

export function isCoachClassLive(
  cls: Pick<IndependentCoachClass, 'status' | 'date' | 'time' | 'durationMinutes'>,
  nowMs: number = Date.now()
): boolean {
  if (cls.status === 'canceled') return false;
  return getTemporalPhase(cls.date, cls.time, cls.durationMinutes || 60, nowMs) === 'in_progress';
}

export function getStudentShareOfClassPrice(
  cls: Pick<IndependentCoachClass, 'price' | 'studentIds'>,
  studentId: string
): number {
  const count = cls.studentIds.length;
  const idx = cls.studentIds.indexOf(studentId);
  if (count === 0 || idx === -1) return 0;
  if (count === 1) return roundCurrency(cls.price);
  const baseShare = roundCurrency(cls.price / count);
  if (idx === count - 1) {
    return roundCurrency(cls.price - baseShare * (count - 1));
  }
  return baseShare;
}

export function computePassSummary(
  pass: IndependentCoachPass,
  classes: IndependentCoachClass[],
  nowMs: number = Date.now()
): PassDerivedSummary {
  const linkedPassClasses = classes.filter(
    (c) => c.status !== 'canceled' && c.paymentStatus === 'pass' && c.passId === pass.id
  );
  const completedLinkedClasses = linkedPassClasses.filter((c) =>
    isCoachClassCompleted(c, nowMs)
  );
  const scheduledLinkedClasses = linkedPassClasses.filter((c) =>
    resolveCoachClassStatus(c, nowMs) === 'confirmed'
  );
  const priorUsedSessions = Math.max(
    0,
    pass.priorUsedSessions !== undefined
      ? pass.priorUsedSessions
      : Math.max(0, pass.usedSessions - completedLinkedClasses.length)
  );
  const usedSessions = Math.min(pass.totalSessions, priorUsedSessions + completedLinkedClasses.length);
  const remainingSessions = Math.max(0, pass.totalSessions - usedSessions);
  const unitPrice = pass.totalSessions > 0 ? roundCurrency(pass.price / pass.totalSessions) : 0;
  const consumedAmount = roundCurrency(usedSessions * unitPrice);
  const paidAmount = pass.paymentStatus === 'paid' ? roundCurrency(pass.price) : 0;
  const pendingAmount = pass.paymentStatus === 'pending' ? roundCurrency(pass.price) : 0;
  const usagePct =
    pass.totalSessions > 0 ? Math.min(100, (usedSessions / pass.totalSessions) * 100) : 0;

  return {
    completedLinkedClasses,
    scheduledLinkedClasses,
    completedLinkedCount: completedLinkedClasses.length,
    scheduledLinkedCount: scheduledLinkedClasses.length,
    priorUsedSessions,
    usedSessions,
    remainingSessions,
    unitPrice,
    consumedAmount,
    paidAmount,
    pendingAmount,
    status: pass.paymentStatus,
    isExhausted: remainingSessions === 0,
    usagePct,
  };
}

function toLocalDateIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function toLocalTimeHm(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function buildFutureCoachSlots(nowMs: number = Date.now()): {
  slot1: { dateIso: string; timeHm: string };
  slot2: { dateIso: string; timeHm: string };
} {
  const now = new Date(nowMs);
  const todayIso = toLocalDateIso(now);
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const tomorrowIso = toLocalDateIso(tomorrow);

  // Round +120m up to the next 30-minute boundary
  const raw1 = new Date(nowMs + 120 * 60_000);
  raw1.setSeconds(0, 0);
  const rem = raw1.getMinutes() % 30;
  if (rem !== 0) {
    raw1.setMinutes(raw1.getMinutes() + (30 - rem));
  }

  if (toLocalDateIso(raw1) !== todayIso || raw1.getHours() >= 21) {
    return {
      slot1: { dateIso: tomorrowIso, timeHm: '10:00' },
      slot2: { dateIso: tomorrowIso, timeHm: '12:00' },
    };
  }

  if (raw1.getHours() < 9) {
    return {
      slot1: { dateIso: todayIso, timeHm: '09:30' },
      slot2: { dateIso: todayIso, timeHm: '11:30' },
    };
  }

  const raw2 = new Date(raw1.getTime() + 120 * 60_000);
  const slot1 = { dateIso: toLocalDateIso(raw1), timeHm: toLocalTimeHm(raw1) };
  if (toLocalDateIso(raw2) !== todayIso || raw2.getHours() > 21) {
    return {
      slot1,
      slot2: { dateIso: tomorrowIso, timeHm: '10:30' },
    };
  }

  return {
    slot1,
    slot2: { dateIso: toLocalDateIso(raw2), timeHm: toLocalTimeHm(raw2) },
  };
}

export const INDEPENDENT_COACH_LOCATIONS = [
  'Pista cubierta · Complejo Ferrolterra',
  'Pista exterior · O Castiñeiro',
  'Pista 2 · Rúa do Porto',
  'Pista central · Centro Atlántico',
  'Pista panorámica · Parque Norte',
];

export const INDEPENDENT_COACH_TIME_SLOTS = [
  '08:00', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '13:00', '16:00', '16:30', '17:00', '17:30', '18:00',
  '18:30', '19:00', '19:30', '20:00', '20:30', '21:00',
];

export const INDEPENDENT_ROUTE_TITLES: Record<IndependentCoachRoute['view'], string> = {
  home: 'Inicio',
  classes: 'Clases',
  new_class: 'Nueva clase',
  class_detail: 'Detalle de clase',
  edit_class: 'Editar clase',
  students: 'Alumnos',
  new_student: 'Nuevo alumno',
  student_detail: 'Ficha de alumno',
  edit_student: 'Editar alumno',
  passes: 'Bonos y pagos',
  new_pass: 'Nuevo bono',
  pass_detail: 'Detalle de bono',
  more: 'Más',
  venues: 'Sedes',
  new_venue: 'Nueva sede',
  venue_detail: 'Detalle de sede',
  edit_venue: 'Editar sede',
  profile: 'Perfil profesional',
  schedule: 'Horarios y disponibilidad',
  web: 'Web marca blanca',
  settings: 'Ajustes',
};

const SEGMENT_TO_VIEW: Record<string, IndependentCoachRoute['view']> = {
  '': 'home',
  inicio: 'home',
  clases: 'classes',
  agenda: 'classes',
  alumnos: 'students',
  bonos: 'passes',
  pagos: 'passes',
  mas: 'more',
  sedes: 'venues',
  perfil: 'profile',
  horarios: 'schedule',
  disponibilidad: 'schedule',
  web: 'web',
  ajustes: 'settings',
  configuracion: 'settings',
};

function stripCoachBasePrefix(pathname: string): string {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const match = clean.match(/^(?:\/(?:club|p)\/[^/]+)?\/(?:profesor|coach)(?:\/(.*))?$/);
  if (match) {
    return match[1] ? `/${match[1]}` : '/';
  }
  return '/';
}

export function resolveIndependentCoachBasePath(pathname: string, slug: string): string {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean.startsWith('/p/')) {
    return `/p/${slug}/profesor`;
  }
  if (clean.startsWith('/club/')) {
    return `/club/${slug}/profesor`;
  }
  return `/club/${slug}/profesor`;
}

export function resolveIndependentCoachRoute(pathname: string): IndependentCoachRoute {
  const sub = stripCoachBasePrefix(pathname);
  const parts = sub.split('/').filter(Boolean).map((p) => {
    try {
      return decodeURIComponent(p);
    } catch {
      return p;
    }
  });

  if (parts.length === 0) return { view: 'home' };

  const [first, second, third] = parts;

  if (first === 'clases' || first === 'agenda') {
    if (!second) return { view: 'classes' };
    if (second === 'nueva') return { view: 'new_class' };
    if (third === 'editar') return { view: 'edit_class', id: second };
    return { view: 'class_detail', id: second };
  }

  if (first === 'alumnos') {
    if (!second) return { view: 'students' };
    if (second === 'nuevo') return { view: 'new_student' };
    if (third === 'editar') return { view: 'edit_student', id: second };
    return { view: 'student_detail', id: second };
  }

  if (first === 'bonos' || first === 'pagos') {
    if (!second) return { view: 'passes' };
    if (second === 'nuevo') return { view: 'new_pass' };
    return { view: 'pass_detail', id: second };
  }

  if (first === 'sedes') {
    if (!second) return { view: 'venues' };
    if (second === 'nueva') return { view: 'new_venue' };
    if (third === 'editar') return { view: 'edit_venue', id: second };
    return { view: 'venue_detail', id: second };
  }

  const directView = SEGMENT_TO_VIEW[first];
  if (
    directView === 'home' ||
    directView === 'more' ||
    directView === 'profile' ||
    directView === 'schedule' ||
    directView === 'web' ||
    directView === 'settings'
  ) {
    return { view: directView };
  }

  return { view: 'home' };
}

export function buildIndependentCoachPath(basePath: string, route: IndependentCoachRoute): string {
  const cleanBase = basePath.replace(/\/+$/, '');
  switch (route.view) {
    case 'home':
      return cleanBase;
    case 'classes':
      return `${cleanBase}/clases`;
    case 'new_class':
      return `${cleanBase}/clases/nueva`;
    case 'class_detail':
      return `${cleanBase}/clases/${encodeURIComponent(route.id)}`;
    case 'edit_class':
      return `${cleanBase}/clases/${encodeURIComponent(route.id)}/editar`;
    case 'students':
      return `${cleanBase}/alumnos`;
    case 'new_student':
      return `${cleanBase}/alumnos/nuevo`;
    case 'student_detail':
      return `${cleanBase}/alumnos/${encodeURIComponent(route.id)}`;
    case 'edit_student':
      return `${cleanBase}/alumnos/${encodeURIComponent(route.id)}/editar`;
    case 'passes':
      return `${cleanBase}/bonos`;
    case 'new_pass':
      return `${cleanBase}/bonos/nuevo`;
    case 'pass_detail':
      return `${cleanBase}/bonos/${encodeURIComponent(route.id)}`;
    case 'more':
      return `${cleanBase}/mas`;
    case 'venues':
      return `${cleanBase}/sedes`;
    case 'new_venue':
      return `${cleanBase}/sedes/nueva`;
    case 'venue_detail':
      return `${cleanBase}/sedes/${encodeURIComponent(route.id)}`;
    case 'edit_venue':
      return `${cleanBase}/sedes/${encodeURIComponent(route.id)}/editar`;
    case 'profile':
      return `${cleanBase}/perfil`;
    case 'schedule':
      return `${cleanBase}/horarios`;
    case 'web':
      return `${cleanBase}/web`;
    case 'settings':
      return `${cleanBase}/ajustes`;
  }
}

export function getActiveNavTab(route: IndependentCoachRoute): IndependentCoachNavTab | null {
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
    case 'edit_student':
      return 'students';
    case 'passes':
    case 'new_pass':
    case 'pass_detail':
      return 'passes';
    case 'more':
    case 'venues':
    case 'new_venue':
    case 'venue_detail':
    case 'edit_venue':
    case 'profile':
    case 'schedule':
    case 'web':
    case 'settings':
      return 'more';
    default:
      return null;
  }
}

export function createInitialIndependentCoachState(): IndependentCoachState {
  const today = getTodayIso();
  const venues: IndependentCoachVenue[] = [
    {
      id: 'ven-1',
      name: 'Complejo Pádel Ferrolterra',
      type: 'setmio_club',
      address: 'Rúa da Industria 14',
      city: 'Narón',
      courts: ['Pista 1 Cubierta', 'Pista 2 Cubierta', 'Pista 3 Panorámica'],
      courtCostPerSession: 16,
      courtCostPayer: 'student',
      courtCancellationHours: 12,
      linkedClubSlug: 'ferrolterrapadel',
      contactPhone: '+34 981 38 40 12',
      notes: 'Club vinculado en Setmio: la reserva de pista se confirma automáticamente al agendar.',
    },
    {
      id: 'ven-2',
      name: 'Club Deportivo O Castiñeiro',
      type: 'external_manual',
      address: 'Estrada de Castela 210',
      city: 'Narón',
      courts: ['Pista Exterior 1', 'Pista Exterior 2'],
      courtCostPerSession: 14,
      courtCostPayer: 'student',
      courtCancellationHours: 24,
      contactPhone: '+34 981 39 11 45',
      notes: 'Sede externa sin integración automática: confirmar disponibilidad por teléfono con recepción.',
    },
    {
      id: 'ven-3',
      name: 'Pista Privada Rúa do Porto',
      type: 'own_court',
      address: 'Rúa do Porto 8',
      city: 'A Coruña',
      courts: ['Pista Propia'],
      courtCostPerSession: 0,
      courtCostPayer: 'included',
      courtCancellationHours: 24,
      contactPhone: '+34 607 88 99 00',
      notes: 'Pista privada cubierta con iluminación LED y material técnico fijo.',
    },
  ];
  return {
    venues,
    students: [
      {
        id: 'st-1',
        name: 'Lucía Fernández',
        phone: '+34 612 44 18 90',
        email: 'lucia.fernandez@mail.es',
        level: 3.45,
        hand: 'Diestro',
        position: 'Revés',
        status: 'active',
        goal: 'Ganar consistencia en bandeja y salida de doble pared.',
        notes: 'Aprende rápido con secuencias de 3 golpes. Evitar sobrecarga en hombro derecho.',
        joinedAt: getRelativeIsoDate(-74),
      },
      {
        id: 'st-2',
        name: 'Mateo Álvarez',
        phone: '+34 648 91 32 05',
        email: 'mateo.alvarez@mail.es',
        level: 4.1,
        hand: 'Zurdo',
        position: 'Drive',
        status: 'active',
        goal: 'Definición aérea y lectura táctica en juego de red.',
        notes: 'Preparando fase provincial. Buen ritmo físico en bloques intensivos.',
        joinedAt: getRelativeIsoDate(-112),
      },
      {
        id: 'st-3',
        name: 'Sofía Castro',
        phone: '+34 622 50 77 14',
        email: 'sofia.castro@mail.es',
        level: 2.8,
        hand: 'Diestro',
        position: 'Drive',
        status: 'active',
        goal: 'Afianzar globo profundo y restos al cuerpo.',
        notes: 'Prefiere horario de tarde entre semana. Muy regular con el bono.',
        joinedAt: getRelativeIsoDate(-45),
      },
      {
        id: 'st-4',
        name: 'Diego Pardo',
        phone: '+34 635 19 88 41',
        email: 'diego.pardo@mail.es',
        level: 3.65,
        hand: 'Diestro',
        position: 'Polivalente',
        status: 'active',
        goal: 'Control de ritmo en defensa y transiciones a la red.',
        notes: 'Viene en pareja habitualmente con Alba Ríos los martes.',
        joinedAt: getRelativeIsoDate(-60),
      },
      {
        id: 'st-5',
        name: 'Alba Ríos',
        phone: '+34 699 30 14 28',
        email: 'alba.rios@mail.es',
        level: 3.55,
        hand: 'Diestro',
        position: 'Revés',
        status: 'active',
        goal: 'Estabilizar volea bloqueada y bajar errores no forzados.',
        notes: 'Muy buena colocación. Trabajar chiquitas bajo presión.',
        joinedAt: getRelativeIsoDate(-58),
      },
      {
        id: 'st-6',
        name: 'Hugo Méndez',
        phone: '+34 671 82 40 11',
        email: 'hugo.mendez@mail.es',
        level: 3.2,
        hand: 'Diestro',
        position: 'Drive',
        status: 'paused',
        goal: 'Retomar ritmo tras lesión leve de tobillo.',
        notes: 'En pausa temporal hasta revisión del fisio la próxima semana.',
        joinedAt: getRelativeIsoDate(-130),
      },
    ],
    passes: [
      {
        id: 'bon-1',
        studentId: 'st-1',
        name: 'Bono 10 clases individuales',
        totalSessions: 10,
        priorUsedSessions: 5,
        usedSessions: 6,
        price: 360,
        paymentStatus: 'paid',
        paymentMethod: 'bizum',
        purchasedAt: getRelativeIsoDate(-28),
        expiresAt: getRelativeIsoDate(62),
        notes: 'Renovado tras completar el primer bloque de defensa.',
      },
      {
        id: 'bon-2',
        studentId: 'st-2',
        name: 'Bono 5 clases tecnificación',
        totalSessions: 5,
        priorUsedSessions: 1,
        usedSessions: 1,
        price: 190,
        paymentStatus: 'paid',
        paymentMethod: 'transferencia',
        purchasedAt: getRelativeIsoDate(-14),
        expiresAt: getRelativeIsoDate(46),
        notes: 'Incluye revisión en vídeo de víbora y bandeja.',
      },
      {
        id: 'bon-3',
        studentId: 'st-3',
        name: 'Bono 5 clases base',
        totalSessions: 5,
        priorUsedSessions: 0,
        usedSessions: 0,
        price: 190,
        paymentStatus: 'pending',
        paymentMethod: 'bizum',
        purchasedAt: getRelativeIsoDate(-4),
        expiresAt: getRelativeIsoDate(56),
        notes: 'Pendiente de confirmación de Bizum esta semana.',
      },
      {
        id: 'bon-4',
        studentId: 'st-4',
        name: 'Bono 4 sesiones pareja',
        totalSessions: 4,
        priorUsedSessions: 4,
        usedSessions: 4,
        price: 160,
        paymentStatus: 'paid',
        paymentMethod: 'efectivo',
        purchasedAt: getRelativeIsoDate(-36),
        expiresAt: getRelativeIsoDate(-2),
        notes: 'Agotado. Valorar renovación para el próximo mes.',
      },
      {
        id: 'bon-5',
        studentId: 'st-5',
        name: 'Bono 5 clases control',
        totalSessions: 5,
        priorUsedSessions: 2,
        usedSessions: 3,
        price: 190,
        paymentStatus: 'paid',
        paymentMethod: 'tarjeta',
        purchasedAt: getRelativeIsoDate(-21),
        expiresAt: getRelativeIsoDate(39),
      },
    ],
    classes: (() => {
      const pastSlot = getRelativeTimeSlotFromNow(95);
      const { slot1, slot2 } = buildFutureCoachSlots();
      return [
        {
          id: 'cls-1',
          title: 'Bandeja y salida de pared',
          mode: 'individual' as const,
          studentIds: ['st-1'],
          venueId: 'ven-1',
          courtName: 'Pista 1 Cubierta',
          courtStatus: 'confirmed' as const,
          location: 'Pista 1 Cubierta · Complejo Pádel Ferrolterra',
          date: pastSlot.dateIso,
          time: pastSlot.timeHm,
          durationMinutes: 60,
          price: 40,
          status: 'completed' as const,
          paymentStatus: 'pass' as const,
          passId: 'bon-1',
          focusTopic: 'Ajuste de pies en bandeja cruzada y defensa baja de doble pared.',
          notes: 'Excelente progresión en el segundo bloque de bolas rápidas.',
        },
        {
          id: 'cls-2',
          title: 'Volea ofensiva y remate',
          mode: 'individual' as const,
          studentIds: ['st-2'],
          venueId: 'ven-1',
          courtName: 'Pista 3 Panorámica',
          courtStatus: 'confirmed' as const,
          location: 'Pista 3 Panorámica · Complejo Pádel Ferrolterra',
          date: slot1.dateIso,
          time: slot1.timeHm,
          durationMinutes: 60,
          price: 40,
          status: 'confirmed' as const,
          paymentStatus: 'pass' as const,
          passId: 'bon-2',
          focusTopic: 'Preparación corta en volea de drive y transición tras globo corto.',
        },
        {
          id: 'cls-3',
          title: 'Táctica de pareja: juego de red',
          mode: 'pair' as const,
          studentIds: ['st-4', 'st-5'],
          venueId: 'ven-3',
          courtName: 'Pista Propia',
          courtStatus: 'confirmed' as const,
          location: 'Pista Propia · Pista Privada Rúa do Porto',
          date: slot2.dateIso,
          time: slot2.timeHm,
          durationMinutes: 90,
          price: 58,
          status: 'confirmed' as const,
          paymentStatus: 'pending' as const,
          focusTopic: 'Cobertura del medio en bloqueo y subida sincronizada tras chiquita.',
        },
        {
          id: 'cls-4',
          title: 'Globo defensivo y restos',
          mode: 'individual',
          studentIds: ['st-3'],
          venueId: 'ven-2',
          courtName: 'Pista Exterior 1',
          courtStatus: 'pending_court',
          location: 'Pista Exterior 1 · Club Deportivo O Castiñeiro',
          date: getRelativeIsoDate(1),
          time: '18:00',
          durationMinutes: 60,
          price: 40,
          status: 'confirmed',
          paymentStatus: 'pass',
          passId: 'bon-3',
          focusTopic: 'Altura controlada en globos al revés y resto por abajo al sacador.',
        },
        {
          id: 'cls-5',
          title: 'Transiciones 2 contra 1',
          mode: 'group',
          studentIds: ['st-1', 'st-3', 'st-5'],
          venueId: 'ven-2',
          courtName: 'Pista Exterior 2',
          courtStatus: 'pending_court',
          location: 'Pista Exterior 2 · Club Deportivo O Castiñeiro',
          date: getRelativeIsoDate(2),
          time: '19:30',
          durationMinutes: 90,
          price: 75,
          status: 'confirmed',
          paymentStatus: 'pending',
          focusTopic: 'Situaciones de 2 contra 1, comunicación verbal y elección de tiro.',
        },
        {
          id: 'cls-6',
          title: 'Sesión suelta de técnica',
          mode: 'individual',
          studentIds: ['st-6'],
          venueId: 'ven-1',
          courtName: 'Pista 2 Cubierta',
          courtStatus: 'confirmed',
          location: 'Pista 2 Cubierta · Complejo Pádel Ferrolterra',
          date: getRelativeIsoDate(-2),
          time: '11:00',
          durationMinutes: 60,
          price: 40,
          status: 'completed',
          paymentStatus: 'paid',
          paymentMethod: 'bizum',
          focusTopic: 'Movilidad lateral suave y control de derecha sin apoyos bruscos.',
          notes: 'Sin molestias tras la sesión; descanso recomendado de 7 días.',
        },
        {
          id: 'cls-7',
          title: 'Control de derecha y bajada',
          mode: 'individual',
          studentIds: ['st-5'],
          venueId: 'ven-3',
          courtName: 'Pista Propia',
          courtStatus: 'confirmed',
          location: 'Pista Propia · Pista Privada Rúa do Porto',
          date: getRelativeIsoDate(-4),
          time: '17:00',
          durationMinutes: 60,
          price: 40,
          status: 'completed',
          paymentStatus: 'pass',
          passId: 'bon-5',
          focusTopic: 'Lectura de altura antes de atacar la bajada de pared.',
        },
        {
          id: 'cls-8',
          title: 'Intensivo de pareja: saque y resto',
          mode: 'pair',
          studentIds: ['st-2', 'st-4'],
          venueId: 'ven-2',
          courtName: 'Pista Exterior 1',
          courtStatus: 'confirmed',
          location: 'Pista Exterior 1 · Club Deportivo O Castiñeiro',
          date: getRelativeIsoDate(-6),
          time: '18:30',
          durationMinutes: 90,
          price: 58,
          status: 'completed',
          paymentStatus: 'paid',
          paymentMethod: 'efectivo',
          focusTopic: 'Variación de saque al cristal y primer ataque sobre resto flotado.',
        },
      ];
    })(),
    schedule: [
      {
        dayKey: 'mon',
        dayLabel: 'Lunes',
        shortLabel: 'L',
        enabled: true,
        slots: [
          { time: '09:30', venueId: 'ven-1' },
          { time: '11:00', venueId: 'ven-1' },
          { time: '17:30', venueId: 'ven-2' },
          { time: '19:00', venueId: 'ven-2' },
        ],
      },
      {
        dayKey: 'tue',
        dayLabel: 'Martes',
        shortLabel: 'M',
        enabled: true,
        slots: [
          { time: '10:00', venueId: 'ven-3' },
          { time: '17:00', venueId: 'ven-1' },
          { time: '18:30', venueId: 'ven-1' },
          { time: '20:00', venueId: 'ven-3' },
        ],
      },
      {
        dayKey: 'wed',
        dayLabel: 'Miércoles',
        shortLabel: 'X',
        enabled: true,
        slots: [
          { time: '09:30', venueId: 'ven-1' },
          { time: '11:00', venueId: 'ven-1' },
          { time: '17:30', venueId: 'ven-2' },
          { time: '19:00', venueId: 'ven-2' },
        ],
      },
      {
        dayKey: 'thu',
        dayLabel: 'Jueves',
        shortLabel: 'J',
        enabled: true,
        slots: [
          { time: '10:00', venueId: 'ven-3' },
          { time: '18:00', venueId: 'ven-2' },
          { time: '19:30', venueId: 'ven-2' },
        ],
      },
      {
        dayKey: 'fri',
        dayLabel: 'Viernes',
        shortLabel: 'V',
        enabled: true,
        slots: [
          { time: '09:00', venueId: 'ven-1' },
          { time: '10:30', venueId: 'ven-1' },
          { time: '16:30', venueId: 'ven-3' },
          { time: '18:00', venueId: 'ven-3' },
        ],
      },
      {
        dayKey: 'sat',
        dayLabel: 'Sábado',
        shortLabel: 'S',
        enabled: true,
        slots: [
          { time: '10:00', venueId: 'ven-1' },
          { time: '11:30', venueId: 'ven-1' },
        ],
      },
      { dayKey: 'sun', dayLabel: 'Domingo', shortLabel: 'D', enabled: false, slots: [] },
    ],
    profile: {
      name: 'Carlos Varela',
      title: 'Entrenador Nacional Nivel 2',
      phone: '+34 607 88 99 00',
      email: 'clases@varelacoach.com',
      city: 'A Coruña / Narón',
      certification: 'Técnico Nacional FEP · Biomecánica aplicada',
      specialty: 'Tecnificación individual, parejas y planificación de competición',
      bio: 'Más de 10 años acompañando a jugadores amateur y de competición con sesiones prácticas, seguimiento de objetivos y bonos flexibles.',
    },
    webConfig: {
      customDomain: 'varelacoach.com',
      heroTitle: 'Tecnificación y Alto Rendimiento de Pádel',
      heroSubtitle: 'Entrenador Nacional Nivel 2 FEP. Clases individuales, parejas, grupos reducidos y bonos flexibles.',
      badgeText: 'ENTRENADOR CERTIFICADO FEP',
      whatsappEnabled: true,
      whatsappGreeting: '¡Hola Carlos! Quiero consultar disponibilidad para una clase o bono.',
      showRatesPublic: true,
      showPassesPublic: true,
    },
    settings: {
      individualRate: 40,
      pairRate: 58,
      groupRate: 75,
      pass5Rate: 190,
      pass10Rate: 360,
      cancellationHours: 24,
      autoConsumePass: true,
      remindStudentBeforeHours: 12,
      notifyWhatsapp: true,
      notifyEmail: false,
    },
    seedDate: today,
  };
}

export function loadIndependentCoachState(): IndependentCoachState {
  if (typeof window === 'undefined') {
    return createInitialIndependentCoachState();
  }
  try {
    const raw = window.localStorage.getItem(INDEPENDENT_COACH_STORAGE_KEY);
    if (!raw) return createInitialIndependentCoachState();
    const parsed = JSON.parse(raw) as Partial<IndependentCoachState>;
    const todayIso = getTodayIso();
    if (!parsed || parsed.seedDate !== todayIso) {
      return createInitialIndependentCoachState();
    }
    const fallback = createInitialIndependentCoachState();
    const rawVenues = Array.isArray(parsed.venues) && parsed.venues.length > 0 ? parsed.venues : fallback.venues;
    const validVenueIds = new Set(rawVenues.map((v) => v.id));
    const defaultVenue = rawVenues[0];
    const rawClasses = Array.isArray(parsed.classes) ? parsed.classes : fallback.classes;
    const normalizedClasses = rawClasses.map((c) => {
      const venue = rawVenues.find((v) => v.id === c.venueId) || defaultVenue;
      const courtName = c.courtName || venue?.courts[0] || 'Pista 1';
      return {
        ...c,
        venueId: venue?.id || defaultVenue.id,
        courtName,
        location: venue ? `${courtName} · ${venue.name}` : c.location,
        status: resolveCoachClassStatus(c),
        courtStatus: resolveClassCourtStatus(c, venue),
      };
    });
    const rawPasses = Array.isArray(parsed.passes) ? parsed.passes : fallback.passes;
    const normalizedPasses = rawPasses.map((p) => {
      const summary = computePassSummary(p, normalizedClasses);
      return {
        ...p,
        priorUsedSessions: summary.priorUsedSessions,
        usedSessions: summary.usedSessions,
      };
    });
    const normalizedSchedule: CoachScheduleDay[] =
      Array.isArray(parsed.schedule) && parsed.schedule.length === 7
        ? parsed.schedule.map((d) => ({
            ...d,
            slots: Array.isArray(d.slots)
              ? d.slots
                  .map((s) =>
                    typeof s === 'string'
                      ? { time: s, venueId: defaultVenue.id }
                      : {
                          time: s.time,
                          venueId: validVenueIds.has(s.venueId) ? s.venueId : defaultVenue.id,
                        }
                  )
                  .filter((s) => Boolean(s.time && s.venueId))
              : [],
          }))
        : fallback.schedule;
    return {
      venues: rawVenues,
      classes: normalizedClasses,
      students: Array.isArray(parsed.students) ? parsed.students : fallback.students,
      passes: normalizedPasses,
      schedule: normalizedSchedule,
      profile: parsed.profile ? { ...fallback.profile, ...parsed.profile } : fallback.profile,
      webConfig: parsed.webConfig ? { ...fallback.webConfig, ...parsed.webConfig } : fallback.webConfig,
      settings: parsed.settings ? { ...fallback.settings, ...parsed.settings } : fallback.settings,
      seedDate: todayIso,
    };
  } catch {
    return createInitialIndependentCoachState();
  }
}

export function saveIndependentCoachState(state: IndependentCoachState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      INDEPENDENT_COACH_STORAGE_KEY,
      JSON.stringify({ ...state, seedDate: state.seedDate || getTodayIso() })
    );
  } catch {
    // Ignore quota errors in demo storage
  }
}

export function classModeLabel(mode: CoachClassMode): string {
  switch (mode) {
    case 'individual':
      return 'Individual';
    case 'pair':
      return 'Pareja';
    case 'group':
      return 'Grupo reducido';
  }
}

export function classStatusLabel(status: CoachClassStatus): string {
  switch (status) {
    case 'confirmed':
      return 'Programada';
    case 'completed':
      return 'Impartida';
    case 'canceled':
      return 'Cancelada';
  }
}

export function paymentMethodLabel(method?: CoachPaymentMethod): string {
  switch (method) {
    case 'bizum':
      return 'Bizum';
    case 'transferencia':
      return 'Transferencia';
    case 'efectivo':
      return 'Efectivo';
    case 'tarjeta':
      return 'Tarjeta';
    default:
      return 'Sin definir';
  }
}

export function formatMoneyEs(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount * 100) / 100 : 0;
  const formatted = safe.toLocaleString('es-ES', {
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `${formatted}\u00A0€`;
}

export function formatLevelEs(level: number): string {
  const safe = Number.isFinite(level) ? level : 3.0;
  return safe.toLocaleString('es-ES', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatCoachDateShort(isoDate: string): string {
  const today = getTodayIso();
  if (isoDate === today) return 'Hoy';
  if (isoDate === getRelativeIsoDate(1)) return 'Mañana';
  if (isoDate === getRelativeIsoDate(-1)) return 'Ayer';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function formatCoachDateFull(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function pluralEs(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function classSortValue(cls: IndependentCoachClass): string {
  return `${cls.date}T${cls.time}`;
}

export function getInitialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function buildPaymentsLedger(
  classes: IndependentCoachClass[],
  passes: IndependentCoachPass[],
  students: IndependentCoachStudent[],
  nowMs: number = Date.now()
): IndependentCoachPaymentRow[] {
  const studentMap = new Map(students.map((s) => [s.id, s]));
  const rows: IndependentCoachPaymentRow[] = [];

  for (const pass of passes) {
    const student = studentMap.get(pass.studentId);
    const summary = computePassSummary(pass, classes, nowMs);
    rows.push({
      id: `pay-pass-${pass.id}`,
      sourceType: 'pass',
      sourceId: pass.id,
      studentId: pass.studentId,
      studentName: student?.name || 'Alumno',
      concept: pass.name,
      date: pass.purchasedAt,
      amount: summary.status === 'paid' ? summary.paidAmount : summary.pendingAmount,
      status: summary.status,
      method: pass.paymentMethod,
    });
  }

  // Only non-pass, non-canceled classes represent standalone payments (avoid double counting pass sessions!)
  for (const cls of classes) {
    if (cls.status === 'canceled' || cls.paymentStatus === 'pass') continue;
    const names = cls.studentIds
      .map((id) => studentMap.get(id)?.name)
      .filter(Boolean)
      .join(', ');
    rows.push({
      id: `pay-cls-${cls.id}`,
      sourceType: 'class',
      sourceId: cls.id,
      studentId: cls.studentIds[0],
      studentName: names || 'Sin alumnos',
      concept: `${classModeLabel(cls.mode)} · ${cls.title}`,
      date: cls.date,
      amount: roundCurrency(cls.price),
      status: cls.paymentStatus === 'paid' ? 'paid' : 'pending',
      method: cls.paymentMethod,
    });
  }

  return rows.sort((a, b) => b.date.localeCompare(a.date));
}

export function computeDerivedMetrics(
  classes: IndependentCoachClass[],
  students: IndependentCoachStudent[],
  passes: IndependentCoachPass[],
  nowMs: number = Date.now()
) {
  const today = getTodayIso();
  const activeClasses = classes.filter((c) => c.status !== 'canceled');
  const todayClasses = activeClasses.filter((c) => c.date === today);
  const completedToday = todayClasses.filter((c) => isCoachClassCompleted(c, nowMs)).length;
  const completedClasses = activeClasses.filter((c) => isCoachClassCompleted(c, nowMs));
  const completedClassesCount = completedClasses.length;
  const upcomingClasses = activeClasses
    .filter((c) => isCoachClassUpcoming(c, nowMs))
    .sort((a, b) => classSortValue(a).localeCompare(classSortValue(b)));

  const totalParticipations = activeClasses.reduce((sum, c) => sum + c.studentIds.length, 0);
  const completedParticipations = completedClasses.reduce((sum, c) => sum + c.studentIds.length, 0);

  const activeStudents = students.filter((s) => s.status === 'active');
  const passSummaries = new Map<string, PassDerivedSummary>(
    passes.map((p) => [p.id, computePassSummary(p, classes, nowMs)])
  );

  const ledger = buildPaymentsLedger(classes, passes, students, nowMs);
  const collectedTotal = roundCurrency(
    ledger.filter((r) => r.status === 'paid').reduce((sum, r) => sum + r.amount, 0)
  );
  const pendingRows = ledger.filter((r) => r.status === 'pending');
  const pendingTotal = roundCurrency(pendingRows.reduce((sum, r) => sum + r.amount, 0));
  const pendingPassTotal = roundCurrency(
    pendingRows.filter((r) => r.sourceType === 'pass').reduce((sum, r) => sum + r.amount, 0)
  );
  const pendingClassTotal = roundCurrency(
    pendingRows.filter((r) => r.sourceType === 'class').reduce((sum, r) => sum + r.amount, 0)
  );
  const pendingPassCount = pendingRows.filter((r) => r.sourceType === 'pass').length;
  const pendingClassCount = pendingRows.filter((r) => r.sourceType === 'class').length;
  const pendingCount = pendingRows.length;

  const activePasses = passes.filter((p) => {
    const s = passSummaries.get(p.id);
    return Boolean(s && !s.isExhausted);
  });
  const remainingPassSessions = activePasses.reduce((sum, p) => {
    const s = passSummaries.get(p.id);
    return sum + (s ? s.remainingSessions : 0);
  }, 0);

  return {
    todayClasses,
    completedToday,
    activeClassesCount: activeClasses.length,
    completedClassesCount,
    upcomingClasses,
    upcomingClassesCount: upcomingClasses.length,
    totalParticipations,
    completedParticipations,
    nextClass: upcomingClasses[0] || null,
    activeStudentsCount: activeStudents.length,
    totalStudentsCount: students.length,
    passSummaries,
    ledger,
    collectedTotal,
    pendingTotal,
    pendingPassTotal,
    pendingClassTotal,
    pendingPassCount,
    pendingClassCount,
    pendingCount,
    activePassesCount: activePasses.length,
    remainingPassSessions,
  };
}

export function formatScheduleSummary(days: CoachScheduleDay[]): {
  activeDaysCount: number;
  totalSlotsCount: number;
} {
  const activeDays = days.filter((d) => d.enabled && d.slots.length > 0);
  return {
    activeDaysCount: activeDays.length,
    totalSlotsCount: activeDays.reduce((acc, d) => acc + d.slots.length, 0),
  };
}

export function venueTypeLabel(type: CoachVenueType): string {
  switch (type) {
    case 'setmio_club':
      return 'Club Setmio vinculado';
    case 'external_manual':
      return 'Sede externa manual';
    case 'own_court':
      return 'Pista propia';
  }
}

export function courtFeePayerLabel(payer: CoachCourtFeePayer): string {
  switch (payer) {
    case 'student':
      return 'La paga el alumno';
    case 'coach':
      return 'La paga el profesor';
    case 'included':
      return 'Incluida en la tarifa';
  }
}

export function courtStatusLabel(status: CoachCourtStatus): string {
  return status === 'confirmed' ? 'Pista confirmada' : 'Pendiente de pista';
}

export function publicCourtStatusText(type: CoachVenueType): {
  status: CoachCourtStatus;
  label: string;
  description: string;
} {
  if (type === 'setmio_club') {
    return {
      status: 'confirmed',
      label: 'Pista confirmada',
      description: 'Club Setmio vinculado: la pista queda confirmada automáticamente al reservar.',
    };
  }
  if (type === 'own_court') {
    return {
      status: 'confirmed',
      label: 'Pista confirmada',
      description: 'Pista propia del entrenador: disponibilidad confirmada al reservar.',
    };
  }
  return {
    status: 'pending_court',
    label: 'Pista a confirmar en el club',
    description: 'Sede externa manual: la pista se confirma directamente con el club tras recibir tu solicitud.',
  };
}

export function resolveClassCourtStatus(
  cls: Pick<IndependentCoachClass, 'courtStatus'>,
  venue?: IndependentCoachVenue
): CoachCourtStatus {
  if (!venue) return cls.courtStatus || 'pending_court';
  if (venue.type === 'setmio_club' || venue.type === 'own_court') return 'confirmed';
  return cls.courtStatus === 'confirmed' ? 'confirmed' : 'pending_court';
}

export function getVenueById(
  venueId: string | undefined,
  venues: IndependentCoachVenue[]
): IndependentCoachVenue | undefined {
  if (!venueId) return undefined;
  return venues.find((v) => v.id === venueId);
}

export function computeVenueStats(
  venue: IndependentCoachVenue,
  classes: IndependentCoachClass[],
  schedule: CoachScheduleDay[],
  nowMs: number = Date.now()
) {
  const venueClasses = classes.filter((c) => c.venueId === venue.id);
  const activeClasses = venueClasses.filter((c) => c.status !== 'canceled');
  const upcomingClasses = activeClasses.filter((c) => isCoachClassUpcoming(c, nowMs));
  const completedClasses = activeClasses.filter((c) => isCoachClassCompleted(c, nowMs));
  const pendingCourtClasses = activeClasses.filter(
    (c) => resolveClassCourtStatus(c, venue) === 'pending_court'
  );
  const weeklySlotsCount = schedule.reduce(
    (sum, day) =>
      sum + (day.enabled ? day.slots.filter((s) => s.venueId === venue.id).length : 0),
    0
  );
  const totalCourtCost = roundCurrency(activeClasses.length * (venue.courtCostPerSession || 0));

  return {
    venueClasses,
    activeClassesCount: activeClasses.length,
    upcomingClassesCount: upcomingClasses.length,
    completedClassesCount: completedClasses.length,
    pendingCourtCount: pendingCourtClasses.length,
    weeklySlotsCount,
    totalCourtCost,
  };
}

export function getDayKeyFromIsoDate(isoDate: string): CoachScheduleDay['dayKey'] | null {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return null;
  const jsDay = new Date(y, m - 1, d).getDay();
  const map: CoachScheduleDay['dayKey'][] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  return map[jsDay] || null;
}

export function findNextAvailableDateForVenue(
  venueId: string,
  schedule: CoachScheduleDay[],
  maxDaysAhead: number = 21
): { dateIso: string; dayKey: CoachScheduleDay['dayKey']; slotTime: string } | null {
  for (let offset = 0; offset <= maxDaysAhead; offset += 1) {
    const dateIso = getRelativeIsoDate(offset);
    const dayKey = getDayKeyFromIsoDate(dateIso);
    if (!dayKey) continue;
    const day = schedule.find((d) => d.dayKey === dayKey && d.enabled);
    if (!day) continue;
    const venueSlot = day.slots.find((s) => s.venueId === venueId);
    if (venueSlot) {
      return { dateIso, dayKey, slotTime: venueSlot.time };
    }
  }
  return null;
}

function hhmmToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function minutesToHhmm(total: number): string {
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function detectClassScheduleConflicts(params: {
  date: string;
  time: string;
  durationMinutes: number;
  venueId: string;
  excludeClassId?: string;
  allClasses: IndependentCoachClass[];
  venues: IndependentCoachVenue[];
  schedule: CoachScheduleDay[];
}): CoachClassConflict[] {
  const { date, time, durationMinutes, venueId, excludeClassId, allClasses, venues, schedule } =
    params;
  const conflicts: CoachClassConflict[] = [];
  const startMin = hhmmToMinutes(time);
  const endMin = startMin + (durationMinutes || 60);

  // 1. Check overlap against coach's other non-canceled classes on the same date
  for (const cls of allClasses) {
    if (cls.id === excludeClassId || cls.status === 'canceled' || cls.date !== date) continue;
    const otherStart = hhmmToMinutes(cls.time);
    const otherEnd = otherStart + (cls.durationMinutes || 60);
    if (startMin < otherEnd && otherStart < endMin) {
      const otherVenue = getVenueById(cls.venueId, venues);
      conflicts.push({
        kind: 'class_overlap',
        relatedClassId: cls.id,
        relatedVenueId: cls.venueId,
        message: `Solapa con «${cls.title}» (${cls.time}–${minutesToHhmm(otherEnd)}${
          otherVenue ? ` en ${otherVenue.name}` : ''
        }).`,
      });
    }
  }

  // 2. Check overlap against a schedule block assigned to a DIFFERENT venue on that weekday
  const dayKey = getDayKeyFromIsoDate(date);
  if (dayKey) {
    const day = schedule.find((d) => d.dayKey === dayKey && d.enabled);
    if (day) {
      for (const slot of day.slots) {
        if (slot.venueId === venueId) continue;
        const slotStart = hhmmToMinutes(slot.time);
        const slotEnd = slotStart + 60;
        if (startMin < slotEnd && slotStart < endMin) {
          const otherVenue = getVenueById(slot.venueId, venues);
          conflicts.push({
            kind: 'schedule_block_other_venue',
            relatedVenueId: slot.venueId,
            message: `Coincide con tu bloque horario de ${day.dayLabel} (${slot.time}–${minutesToHhmm(
              slotEnd
            )}) en ${otherVenue?.name || 'otra sede'}.`,
          });
        }
      }
    }
  }

  return conflicts;
}

export function getStudentNamesLabel(
  studentIds: string[],
  students: IndependentCoachStudent[]
): string {
  const map = new Map(students.map((s) => [s.id, s.name]));
  const names = studentIds.map((id) => map.get(id)).filter((n): n is string => Boolean(n));
  if (names.length === 0) return 'Sin alumno asignado';
  return names.join(', ');
}
