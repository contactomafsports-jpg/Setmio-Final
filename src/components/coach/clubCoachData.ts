import { formatDateDdMmYyyy, getRelativeIsoDate, getTodayIso } from '../../lib/format';
import type { CustomerItem, OpenMatch } from '../../types/database';

export interface ClubCoachSession {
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
  groupId?: string;
}

export interface ClubCoachStudent {
  id: string;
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
  hours: string;
  active: boolean;
}

export type ClubCoachRoute =
  | { view: 'home' }
  | { view: 'agenda' }
  | { view: 'new_session' }
  | { view: 'session_detail'; id: string }
  | { view: 'edit_session'; id: string }
  | { view: 'groups' }
  | { view: 'group_detail'; id: string }
  | { view: 'students' }
  | { view: 'student_detail'; id: string }
  | { view: 'matches' }
  | { view: 'match_detail'; id: string }
  | { view: 'availability' };

export type ClubCoachNavTab = 'home' | 'agenda' | 'groups' | 'students' | 'matches' | 'availability';

export const COACH_LIST_SUBPATHS: Record<ClubCoachNavTab, string> = {
  home: '',
  agenda: '/agenda',
  groups: '/grupos',
  students: '/alumnos',
  matches: '/partidas',
  availability: '/horarios',
};

export const COACH_ROUTE_TITLES: Record<ClubCoachRoute['view'], string> = {
  home: 'Inicio',
  agenda: 'Agenda y clases',
  new_session: 'Nueva clase',
  session_detail: 'Detalle de clase',
  edit_session: 'Editar clase',
  groups: 'Grupos de escuela',
  group_detail: 'Detalle de grupo',
  students: 'Alumnos',
  student_detail: 'Ficha de alumno',
  matches: 'Partidas',
  match_detail: 'Detalle de partida',
  availability: 'Horarios',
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

export const INITIAL_CLUB_SESSIONS: ClubCoachSession[] = [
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
    studentName: 'Perfeccionamiento y Táctica de Paredes',
    studentPhone: '+34 600 00 00 00',
    courtName: 'Pista 3 — Panorámica Pro',
    date: 'Mañana',
    time: '19:30 - 20:30',
    durationMinutes: 60,
    status: 'confirmed',
    focusTopic: 'Salida de pared con rebote alto y bajada agresiva.',
    groupNote: 'El grupo domina la salida plana; iniciar bajada agresiva en cruzado.',
    groupId: 'grp-2',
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
    studentName: 'Curso Iniciación Mañanas',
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

export const INITIAL_CLUB_STUDENTS: ClubCoachStudent[] = [
  {
    id: 'st-1',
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
    name: 'Marcos Seijo',
    level: 3.9,
    sessionsCount: 15,
    hand: 'Zurdo',
    position: 'Drive',
    phone: '+34 611 99 88 77',
    email: 'marcos.seijo@setmio.app',
    notes: 'Remate por 3 metros potente. Ajustando selección de tiro en defensa.',
  },
];

export const INITIAL_ASSIGNED_SCHOOL_GROUPS: AssignedSchoolGroup[] = [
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

export const INITIAL_WEEKLY_SCHEDULE: CoachScheduleDay[] = [
  { day: 'Lunes', hours: '09:00 - 13:00 · 16:30 - 21:30', active: true },
  { day: 'Martes', hours: '09:00 - 13:00 · 16:30 - 21:30', active: true },
  { day: 'Miércoles', hours: '09:00 - 13:00 · 16:30 - 21:30', active: true },
  { day: 'Jueves', hours: '09:00 - 13:00 · 16:30 - 21:30', active: true },
  { day: 'Viernes', hours: '09:00 - 14:00 · 16:00 - 20:00', active: true },
  { day: 'Sábado', hours: '09:30 - 14:00 · Clinics intensivos', active: true },
  { day: 'Domingo', hours: 'Descanso / Competición', active: false },
];

export const CLUB_COACH_COURTS = [
  'Pista 1 — Panorámica WPT',
  'Pista 2 — Panorámica Pro',
  'Pista 3 — Panorámica Pro',
  'Pista 1 — A Grela WPT',
  'Pista 7 — Individual 1 vs 1',
];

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

export function sessionSortKey(session: ClubCoachSession): string {
  const todayIso = getTodayIso();
  const clean = session.date.trim().toLowerCase();
  let iso = todayIso;
  if (clean === 'hoy') iso = todayIso;
  else if (clean === 'mañana' || clean === 'manana') iso = getRelativeIsoDate(1);
  else if (clean === 'ayer') iso = getRelativeIsoDate(-1);
  else if (/^\d{4}-\d{2}-\d{2}/.test(session.date)) iso = session.date.slice(0, 10);
  const startHm = (session.time.match(/(\d{1,2}:\d{2})/) || [])[1] || '00:00';
  return `${iso}T${startHm.padStart(5, '0')}`;
}

export function normalizeSessionDateForInput(dateStr: string): string {
  const clean = dateStr.trim().toLowerCase();
  if (clean === 'hoy') return getTodayIso();
  if (clean === 'mañana' || clean === 'manana') return getRelativeIsoDate(1);
  if (clean === 'ayer') return getRelativeIsoDate(-1);
  if (/^\d{4}-\d{2}-\d{2}/.test(dateStr)) return dateStr.slice(0, 10);
  return getTodayIso();
}

export function buildCoachRoutePath(basePath: string, route: ClubCoachRoute): string {
  switch (route.view) {
    case 'home':
      return basePath;
    case 'agenda':
      return `${basePath}/agenda`;
    case 'new_session':
      return `${basePath}/agenda/nueva`;
    case 'session_detail':
      return `${basePath}/agenda/${encodeURIComponent(route.id)}`;
    case 'edit_session':
      return `${basePath}/agenda/${encodeURIComponent(route.id)}/editar`;
    case 'groups':
      return `${basePath}/grupos`;
    case 'group_detail':
      return `${basePath}/grupos/${encodeURIComponent(route.id)}`;
    case 'students':
      return `${basePath}/alumnos`;
    case 'student_detail':
      return `${basePath}/alumnos/${encodeURIComponent(route.id)}`;
    case 'matches':
      return `${basePath}/partidas`;
    case 'match_detail':
      return `${basePath}/partidas/${encodeURIComponent(route.id)}`;
    case 'availability':
      return `${basePath}/horarios`;
  }
}

export function resolveCoachRouteFromPath(pathname: string): ClubCoachRoute {
  const clean = pathname.replace(/\/+$/, '');
  const idx = clean.toLowerCase().indexOf('/profesor');
  const sub = idx >= 0 ? clean.slice(idx + '/profesor'.length) : '';
  if (!sub || sub === '/' || sub.toLowerCase() === '/inicio') {
    return { view: 'home' };
  }

  const parts = sub.split('/').filter(Boolean);
  const seg0 = (parts[0] || '').toLowerCase();
  const seg1 = parts[1] ? decodeURIComponent(parts[1]) : '';
  const seg2 = (parts[2] || '').toLowerCase();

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
  if (seg0 === 'partidas') {
    if (!seg1) return { view: 'matches' };
    return { view: 'match_detail', id: seg1 };
  }
  if (seg0 === 'horarios') {
    return { view: 'availability' };
  }
  return { view: 'home' };
}

export function getActiveNavTabForRoute(route: ClubCoachRoute): ClubCoachNavTab {
  switch (route.view) {
    case 'home':
      return 'home';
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
    case 'matches':
    case 'match_detail':
      return 'matches';
    case 'availability':
      return 'availability';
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

const STORAGE_KEY = 'setmio_club_coach_state_v1';

export interface PersistedClubCoachState {
  sessions: ClubCoachSession[];
  groups: AssignedSchoolGroup[];
  students: ClubCoachStudent[];
  schedule: CoachScheduleDay[];
}

export function loadPersistedCoachState(): PersistedClubCoachState {
  const fallback: PersistedClubCoachState = {
    sessions: INITIAL_CLUB_SESSIONS,
    groups: INITIAL_ASSIGNED_SCHOOL_GROUPS,
    students: INITIAL_CLUB_STUDENTS,
    schedule: INITIAL_WEEKLY_SCHEDULE,
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedClubCoachState>;
    return {
      sessions: Array.isArray(parsed.sessions) && parsed.sessions.length > 0 ? parsed.sessions : fallback.sessions,
      groups: Array.isArray(parsed.groups) && parsed.groups.length > 0 ? parsed.groups : fallback.groups,
      students: Array.isArray(parsed.students) && parsed.students.length > 0 ? parsed.students : fallback.students,
      schedule: Array.isArray(parsed.schedule) && parsed.schedule.length > 0 ? parsed.schedule : fallback.schedule,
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
