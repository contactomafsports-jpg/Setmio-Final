import { getRelativeMonthMeta, getTodayIso } from '../lib/format';
import {
  formatScheduleHoursSummary,
  formatSessionDate,
  isSessionPast,
  normalizeCoachCourtName,
  parseTimeRangeMinutes,
  slugifyStudentKey,
  type AssignedSchoolGroup,
  type ClubCoachSession,
  type ClubCoachStudent,
  type CoachMonitor,
  type CoachPayrollRecord,
  type CoachProfileInfo,
  type CoachScheduleDay,
  type CoachScope,
} from '../components/coach/clubCoachData';
import type { SchoolGroupItem, SchoolSessionItem } from '../components/player/WhiteLabelDetailViews';

export type AcademyGroupCategory = 'menores' | 'adultos' | 'competicion';

export type AcademyVenueType = 'setmio_club' | 'external_manual' | 'own_court';
export type AcademyCourtFeePayer = 'student' | 'academy' | 'included';
export type AcademyCourtStatus = 'confirmed' | 'pending_court';

export interface AcademyVenue {
  id: string;
  name: string;
  type: AcademyVenueType;
  address: string;
  city: string;
  courts: string[];
  contactPhone: string;
  courtCostPerSession: number;
  courtCostPayer: AcademyCourtFeePayer;
  courtCancellationHours: number;
  linkedClubSlug?: string;
  notes?: string;
}

export function academyVenueTypeLabel(type: AcademyVenueType): string {
  switch (type) {
    case 'setmio_club':
      return 'Club Setmio vinculado';
    case 'external_manual':
      return 'Sede externa manual';
    case 'own_court':
      return 'Pista propia';
  }
}

export function academyCourtFeePayerLabel(payer: AcademyCourtFeePayer): string {
  switch (payer) {
    case 'student':
      return 'La paga el alumno';
    case 'academy':
      return 'La paga la academia';
    case 'included':
      return 'Incluida en la cuota';
  }
}

export function academyCourtStatusLabel(status: AcademyCourtStatus): string {
  return status === 'confirmed' ? 'Pista confirmada' : 'Pendiente de pista';
}

export function academyPublicCourtStatusLabel(status: AcademyCourtStatus): string {
  return status === 'confirmed' ? 'Pista confirmada' : 'Pendiente de pista en la sede';
}

export function defaultCourtStatusForVenueType(type: AcademyVenueType): AcademyCourtStatus {
  return type === 'external_manual' ? 'pending_court' : 'confirmed';
}

export function formatAcademyVenueCostSummary(venue: Pick<AcademyVenue, 'courtCostPerSession' | 'courtCostPayer'>): string {
  if (venue.courtCostPerSession <= 0) {
    return venue.courtCostPayer === 'included' ? 'Incluida en la cuota (0 €/sesión)' : 'Sin coste adicional';
  }
  const formatted = `${venue.courtCostPerSession.toFixed(venue.courtCostPerSession % 1 === 0 ? 0 : 2).replace('.', ',')} €/sesión`;
  return `${formatted} · ${academyCourtFeePayerLabel(venue.courtCostPayer)}`;
}

export function formatAcademyDoubleCancellationPolicy(
  recoveryNoticeHours: number,
  venue: Pick<AcademyVenue, 'type' | 'courtCancellationHours' | 'name'>
): { classPolicy: string; courtPolicy: string } {
  const classPolicy = `Clase: avisa con al menos ${recoveryNoticeHours} h de antelación para justificar la ausencia y poder recuperarla en un grupo compatible con tu nivel.`;
  const courtHours = venue.courtCancellationHours || 24;
  const courtPolicy =
    venue.type === 'setmio_club'
      ? `Pista (${venue.name}): club Setmio vinculado con reserva directa; cancelación o cambio de pista hasta ${courtHours} h antes.`
      : venue.type === 'own_court'
        ? `Pista (${venue.name}): pista propia de la academia; reprogramación o cancelación hasta ${courtHours} h antes.`
        : `Pista (${venue.name}): sede externa manual sujeta a confirmación del centro; cambios o bajas de pista según su plazo de ${courtHours} h.`;
  return { classPolicy, courtPolicy };
}

export interface AcademyMonitor extends CoachMonitor {
  initials: string;
  certification: string;
  experienceYears: number;
  summary: string;
}

export interface AcademyGroup extends AssignedSchoolGroup {
  category: AcademyGroupCategory;
  categoryLabel: string;
  levelRange: string;
  monthlyFee: number;
  daysLabel: string;
  hoursLabel: string;
  description: string;
  nextTopic: string;
}

export interface AcademyProgramItem {
  index: string;
  category: AcademyGroupCategory;
  title: string;
  meta: string;
  description: string;
  highlights: string[];
}

export interface PersistedAcademyState {
  scope: CoachScope;
  selectedMonitorId: string;
  venues: AcademyVenue[];
  sessions: ClubCoachSession[];
  groups: AcademyGroup[];
  students: ClubCoachStudent[];
  payrolls: CoachPayrollRecord[];
  schedulesByCoach: Record<string, CoachScheduleDay[]>;
  profile: CoachProfileInfo;
  directorProfile: CoachProfileInfo;
}

export const ACADEMY_DEFAULT_DIRECTOR_ID = 'mon-1';
export const ACADEMY_DEFAULT_COACH_ID = 'mon-2';

export const ACADEMY_STORAGE_KEY = 'setmio_academy_elite_state_v2';
export const ACADEMY_STATE_EVENT = 'setmio_academy_state_updated';

export const ACADEMY_ELITE_COURTS: string[] = [
  'Pista 1 — Tecnificación Indoor',
  'Pista 2 — Central Indoor',
  'Pista 3 — Cristal Norte',
  'Pista 4 — Polivalente Sur',
];

export const ACADEMY_ELITE_VENUES: AcademyVenue[] = [
  {
    id: 'venue-ctd-naron',
    name: 'Centro de Tecnificación Deportiva',
    type: 'setmio_club',
    address: 'Rúa do Pádel 10, Narón',
    city: 'Narón',
    courts: [ACADEMY_ELITE_COURTS[0], ACADEMY_ELITE_COURTS[1]],
    contactPhone: '+34 981 39 10 20',
    courtCostPerSession: 14,
    courtCostPayer: 'included',
    courtCancellationHours: 12,
    linkedClubSlug: 'padel-naron',
    notes: 'Club Setmio vinculado con reserva directa de bloques semanales para la escuela.',
  },
  {
    id: 'venue-cristal-norte',
    name: 'Club Externo Cristal Norte',
    type: 'external_manual',
    address: 'Av. de Castelao 88, Ferrol',
    city: 'Ferrol',
    courts: [ACADEMY_ELITE_COURTS[2]],
    contactPhone: '+34 981 35 44 10',
    courtCostPerSession: 16,
    courtCostPayer: 'student',
    courtCancellationHours: 24,
    notes: 'Sede externa con confirmación manual de pista por parte de la recepción del club.',
  },
  {
    id: 'venue-pista-sur',
    name: 'Pista Propia Polivalente Sur',
    type: 'own_court',
    address: 'Estrada de Castilla 142, Narón',
    city: 'Narón',
    courts: [ACADEMY_ELITE_COURTS[3]],
    contactPhone: '+34 622 39 40 50',
    courtCostPerSession: 0,
    courtCostPayer: 'included',
    courtCancellationHours: 24,
    notes: 'Instalación propia de la academia reservada para sesiones tácticas y por parejas.',
  },
];

export function resolveAcademyVenueById(
  venueId: string | undefined,
  venues: AcademyVenue[] = ACADEMY_ELITE_VENUES
): AcademyVenue | null {
  if (!venueId) return null;
  return venues.find((v) => v.id === venueId) || null;
}

function normCourtLookup(name?: string): string {
  return (name || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function resolveAcademyVenueForEntity(
  entity: { venueId?: string; courtName?: string } | undefined | null,
  venues: AcademyVenue[] = ACADEMY_ELITE_VENUES
): AcademyVenue | null {
  if (!entity || venues.length === 0) return null;
  if (entity.venueId) {
    const byId = venues.find((v) => v.id === entity.venueId);
    if (byId) return byId;
  }
  const targetCourt = normCourtLookup(entity.courtName);
  if (targetCourt) {
    const byCourt = venues.find((v) =>
      v.courts.some((c) => normCourtLookup(c) === targetCourt)
    );
    if (byCourt) return byCourt;
    const byPartial = venues.find((v) =>
      v.courts.some((c) => {
        const nc = normCourtLookup(c);
        return nc && (nc.includes(targetCourt) || targetCourt.includes(nc));
      })
    );
    if (byPartial) return byPartial;
  }
  return venues[0] || null;
}

export function resolveAcademyCourtStatus(
  entity: { courtStatus?: AcademyCourtStatus; venueId?: string; courtName?: string } | undefined | null,
  venue: AcademyVenue | null
): AcademyCourtStatus {
  if (!venue) return entity?.courtStatus === 'pending_court' ? 'pending_court' : 'confirmed';
  if (venue.type === 'external_manual') {
    return entity?.courtStatus === 'confirmed' ? 'confirmed' : 'pending_court';
  }
  return 'confirmed';
}

export function resolveAcademyRecoveryNoticeHours(): number {
  if (typeof window === 'undefined') return 24;
  try {
    const raw = window.localStorage.getItem('setmio_academy_director_extras_v1');
    if (!raw) return 24;
    const parsed = JSON.parse(raw) as { settings?: { recoveryNoticeHours?: number } };
    const hours = Number(parsed?.settings?.recoveryNoticeHours);
    return Number.isFinite(hours) && hours > 0 ? hours : 24;
  } catch {
    return 24;
  }
}

export interface AcademyVenueStats {
  groupsCount: number;
  totalEnrolled: number;
  totalCapacity: number;
  openSpots: number;
  weeklySessions: number;
  weeklyCourtCost: number;
  monthlyCourtCostApprox: number;
}

export function computeAcademyVenueStats(
  venue: AcademyVenue,
  groups: AssignedSchoolGroup[],
  allVenues: AcademyVenue[] = ACADEMY_ELITE_VENUES
): AcademyVenueStats {
  const linked = groups.filter((g) => resolveAcademyVenueForEntity(g, allVenues)?.id === venue.id);
  const totalEnrolled = linked.reduce((sum, g) => sum + g.students.length, 0);
  const totalCapacity = linked.reduce((sum, g) => sum + g.maxStudents, 0);
  const weeklySessions = linked.reduce((sum, g) => sum + Math.max(1, g.days.length), 0);
  const weeklyCourtCost = Math.round(weeklySessions * Math.max(0, venue.courtCostPerSession) * 100) / 100;
  return {
    groupsCount: linked.length,
    totalEnrolled,
    totalCapacity,
    openSpots: Math.max(0, totalCapacity - totalEnrolled),
    weeklySessions,
    weeklyCourtCost,
    monthlyCourtCostApprox: Math.round(weeklyCourtCost * 4 * 100) / 100,
  };
}

export function computeAcademyGroupCourtCost(
  group: Pick<AssignedSchoolGroup, 'days' | 'venueId' | 'courtName'>,
  venue: AcademyVenue | null
): { perSession: number; weekly: number; monthlyApprox: number } {
  const perSession = venue ? Math.max(0, venue.courtCostPerSession) : 0;
  const sessionsPerWeek = Math.max(1, group.days.length);
  const weekly = Math.round(perSession * sessionsPerWeek * 100) / 100;
  return {
    perSession,
    weekly,
    monthlyApprox: Math.round(weekly * 4 * 100) / 100,
  };
}

export function getAllAcademyCourtsFromVenues(venues: AcademyVenue[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const v of venues) {
    for (const c of v.courts) {
      const clean = c.trim();
      if (clean && !seen.has(clean)) {
        seen.add(clean);
        out.push(clean);
      }
    }
  }
  return out.length > 0 ? out : [...ACADEMY_ELITE_COURTS];
}

export const ACADEMY_ELITE_MONITORS: AcademyMonitor[] = [
  {
    id: 'mon-1',
    name: 'Iago Barreiro',
    initials: 'IB',
    roleTitle: 'Director técnico y competición',
    certification: 'Entrenador Nacional Nivel 2 FEP',
    specialty: 'Biomecánica de bandeja, víbora y planificación federada',
    summary: 'Biomecánica de bandeja, víbora y planificación federada.',
    experienceYears: 11,
    phone: '+34 622 39 40 51',
    email: 'iago.barreiro@academiapadelelite.es',
  },
  {
    id: 'mon-2',
    name: 'Sabela Vázquez',
    initials: 'SV',
    roleTitle: 'Coordinadora de menores',
    certification: 'Monitora Nacional FEP · CAFYD',
    specialty: 'Formación base, psicomotricidad y etapas juveniles',
    summary: 'Formación base, psicomotricidad y etapas juveniles.',
    experienceYears: 8,
    phone: '+34 622 39 40 52',
    email: 'sabela.vazquez@academiapadelelite.es',
  },
  {
    id: 'mon-3',
    name: 'Noelia Ferreiro',
    initials: 'NF',
    roleTitle: 'Entrenadora de adultos',
    certification: 'Monitora Autonómica FGP',
    specialty: 'Defensa de pared, transiciones y juego en pareja',
    summary: 'Defensa de pared, transiciones y juego en pareja.',
    experienceYears: 6,
    phone: '+34 622 39 40 53',
    email: 'noelia.ferreiro@academiapadelelite.es',
  },
  {
    id: 'mon-4',
    name: 'Brais Nogueira',
    initials: 'BN',
    roleTitle: 'Preparador físico y técnica',
    certification: 'Grado CAFYD · Técnico Nivel 1 FEP',
    specialty: 'Prevención articular, desplazamientos y grupos de iniciación',
    summary: 'Prevención articular, desplazamientos y grupos de iniciación.',
    experienceYears: 5,
    phone: '+34 622 39 40 54',
    email: 'brais.nogueira@academiapadelelite.es',
  },
];

export const ACADEMY_DIRECTOR_PROFILE: CoachProfileInfo = {
  name: 'Iago Barreiro',
  phone: '+34 622 39 40 51',
  email: 'iago.barreiro@academiapadelelite.es',
  specialty: 'Dirección técnica, biomecánica de bandeja y competición federada',
  certification: 'Entrenador Nacional Nivel 2 FEP',
  bio: 'Coordinación académica, ratios de grupos, seguimiento de monitores y planificación de competición.',
};

export const ACADEMY_COACH_PROFILE: CoachProfileInfo = {
  name: 'Sabela Vázquez',
  phone: '+34 622 39 40 52',
  email: 'sabela.vazquez@academiapadelelite.es',
  specialty: 'Formación base, psicomotricidad y etapas juveniles',
  certification: 'Monitora Nacional FEP · CAFYD',
  bio: 'Responsable de cantera e iniciación por edades con seguimiento trimestral para familias.',
};

export const ACADEMY_DIRECTOR_USER_PROFILE = {
  id: 'mon-1',
  name: 'Iago Barreiro (Director de escuela)',
  email: 'iago.barreiro@academiapadelelite.es',
  role: 'ACADEMY_MANAGER' as const,
  avatarUrl: '',
  playLevel: 5.5,
};

export const ACADEMY_COACH_USER_PROFILE = {
  id: 'mon-2',
  name: 'Sabela Vázquez (Profesor)',
  email: 'sabela.vazquez@academiapadelelite.es',
  role: 'COACH' as const,
  avatarUrl: '',
  playLevel: 4.5,
};

export const ACADEMY_DEFAULT_STUDENT_GROUP_ID = 'ag-4';
export const ACADEMY_DEFAULT_STUDENT_ID = 'marcos-pardo';

export const ACADEMY_STUDENT_USER_PROFILE = {
  id: ACADEMY_DEFAULT_STUDENT_ID,
  name: 'Marcos Pardo',
  email: 'marcos.pardo@correo.es',
  role: 'PLAYER' as const,
  avatarUrl: '',
  playLevel: 3.5,
};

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

export const ACADEMY_DEFAULT_WEEKLY_SCHEDULE: CoachScheduleDay[] = [
  buildDay('Lunes', true, '09:30', '13:00', true, '17:00', '21:00'),
  buildDay('Martes', true, '09:30', '13:00', true, '17:00', '21:00'),
  buildDay('Miércoles', true, '09:30', '13:00', true, '17:00', '21:00'),
  buildDay('Jueves', true, '09:30', '13:00', true, '17:00', '21:00'),
  buildDay('Viernes', true, '09:30', '13:30', true, '17:30', '20:45'),
  buildDay('Sábado', true, '10:00', '13:30', false, '16:00', '19:00'),
  buildDay('Domingo', false, '10:00', '13:00', false, '16:00', '19:00'),
];

const SPANISH_WEEKDAYS_ORDER = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
] as const;

const JS_DAY_TO_SPANISH_WEEKDAY = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
] as const;

function normalizeWeekdayKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function formatMinutesHm(minutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(minutes)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function deriveAcademySchedulesFromGroups(
  groups: AssignedSchoolGroup[],
  monitors: CoachMonitor[] = ACADEMY_ELITE_MONITORS
): Record<string, CoachScheduleDay[]> {
  const result: Record<string, CoachScheduleDay[]> = {};

  for (const monitor of monitors) {
    const assigned = groups.filter((g) => g.coachId === monitor.id);
    result[monitor.id] = SPANISH_WEEKDAYS_ORDER.map((dayName) => {
      const targetKey = normalizeWeekdayKey(dayName);
      const ranges = assigned
        .filter((g) => g.days.some((d) => normalizeWeekdayKey(d) === targetKey))
        .map((g) => parseTimeRangeMinutes(g.schedule, parseDurationMinutes(g.durationLabel)))
        .sort((a, b) => a.start - b.start);

      if (ranges.length === 0) {
        return buildDay(dayName, false, '09:30', '13:00', false, '17:00', '20:00');
      }

      if (ranges.length === 1) {
        return buildDay(
          dayName,
          true,
          formatMinutesHm(ranges[0].start),
          formatMinutesHm(ranges[0].end),
          false,
          '17:00',
          '20:00'
        );
      }

      const morning = ranges.filter((r) => r.start < 14 * 60);
      const afternoon = ranges.filter((r) => r.start >= 14 * 60);
      if (morning.length > 0 && afternoon.length > 0) {
        return buildDay(
          dayName,
          true,
          formatMinutesHm(morning[0].start),
          formatMinutesHm(Math.max(...morning.map((r) => r.end))),
          true,
          formatMinutesHm(afternoon[0].start),
          formatMinutesHm(Math.max(...afternoon.map((r) => r.end)))
        );
      }

      const first = ranges[0];
      const rest = ranges.slice(1);
      return buildDay(
        dayName,
        true,
        formatMinutesHm(first.start),
        formatMinutesHm(first.end),
        true,
        formatMinutesHm(rest[0].start),
        formatMinutesHm(Math.max(...rest.map((r) => r.end)))
      );
    });
  }

  return result;
}

interface RawAcademyStudentSeed {
  groupId: string;
  coachId: string;
  name: string;
  level: number;
  sessionsCount: number;
  hand: string;
  position: string;
  phone: string;
  email: string;
  notes: string;
}

const ACADEMY_STUDENT_SEEDS: RawAcademyStudentSeed[] = [
  // ag-1: Cantera iniciación (8–12 años) — 4/4 (COMPLETO) · Sabela Vázquez (mon-2)
  { groupId: 'ag-1', coachId: 'mon-2', name: 'Lucía Penedo', level: 1.5, sessionsCount: 12, hand: 'Diestro/a', position: 'Drive', phone: '+34 610 21 01 01', email: 'familia.penedo@correo.es', notes: 'Buena coordinación ojo-mano. Refuerza empuñadura continental en el bote.' },
  { groupId: 'ag-1', coachId: 'mon-2', name: 'Mateo Cacheda', level: 1.4, sessionsCount: 10, hand: 'Diestro/a', position: 'Revés', phone: '+34 610 21 01 02', email: 'familia.cacheda@correo.es', notes: 'Muy participativo en juegos de desplazamiento lateral y remate fácil.' },
  { groupId: 'ag-1', coachId: 'mon-2', name: 'Aroa Seoane', level: 1.6, sessionsCount: 14, hand: 'Zurdo/a', position: 'Drive', phone: '+34 610 21 01 03', email: 'familia.seoane@correo.es', notes: 'Progresa rápido en derecha plana y lectura de rebote en cristal de fondo.' },
  { groupId: 'ag-1', coachId: 'mon-2', name: 'Biel Dopico', level: 1.3, sessionsCount: 9, hand: 'Diestro/a', position: 'Ambas posiciones', phone: '+34 610 21 01 04', email: 'familia.dopico@correo.es', notes: 'Trabajando posición de espera y control de altura en peloteo suave.' },

  // ag-2: Escuela juvenil competición (13–17 años) — 5/6 (1 libre) · Iago Barreiro (mon-1)
  { groupId: 'ag-2', coachId: 'mon-1', name: 'Xiana Bouza', level: 3.1, sessionsCount: 18, hand: 'Diestro/a', position: 'Drive', phone: '+34 610 22 02 01', email: 'xiana.bouza@correo.es', notes: 'Buena consistencia de fondo. Próximo bloque: dirección de bandeja cruzada.' },
  { groupId: 'ag-2', coachId: 'mon-1', name: 'Antón Regueira', level: 3.25, sessionsCount: 20, hand: 'Zurdo/a', position: 'Drive', phone: '+34 610 22 02 02', email: 'anton.regueira@correo.es', notes: 'Excelente cobertura de red y aceleración en remate por tres.' },
  { groupId: 'ag-2', coachId: 'mon-1', name: 'Martín Lema', level: 3.0, sessionsCount: 16, hand: 'Diestro/a', position: 'Revés', phone: '+34 610 22 02 03', email: 'martin.lema@correo.es', notes: 'Mejorando la pausa antes de la volea y la recuperación tras globo rival.' },
  { groupId: 'ag-2', coachId: 'mon-1', name: 'Uxía Calvo', level: 3.15, sessionsCount: 17, hand: 'Diestro/a', position: 'Revés', phone: '+34 610 22 02 04', email: 'uxia.calvo@correo.es', notes: 'Firmeza en resto a los pies y buena toma de decisiones en punto de oro.' },
  { groupId: 'ag-2', coachId: 'mon-1', name: 'Leo Fraga', level: 2.9, sessionsCount: 15, hand: 'Diestro/a', position: 'Ambas posiciones', phone: '+34 610 22 02 05', email: 'leo.fraga@correo.es', notes: 'En fase de ajuste del juego de pared doble y colocación defensiva.' },

  // ag-3: Adultos iniciación mañanas — 3/4 (1 libre) · Brais Nogueira (mon-4)
  { groupId: 'ag-3', coachId: 'mon-4', name: 'Carmen Rúa', level: 1.9, sessionsCount: 11, hand: 'Diestro/a', position: 'Drive', phone: '+34 610 23 03 01', email: 'carmen.rua@correo.es', notes: 'Segura en saque y derecha. Practicar salida de pared de fondo sin precipitarse.' },
  { groupId: 'ag-3', coachId: 'mon-4', name: 'Diego Carballo', level: 2.1, sessionsCount: 13, hand: 'Diestro/a', position: 'Revés', phone: '+34 610 23 03 02', email: 'diego.carballo@correo.es', notes: 'Buen desplazamiento lateral. Ajustar empuñadura para volea de revés.' },
  { groupId: 'ag-3', coachId: 'mon-4', name: 'Pilar Louzao', level: 2.25, sessionsCount: 14, hand: 'Diestro/a', position: 'Drive', phone: '+34 610 23 03 03', email: 'pilar.louzao@correo.es', notes: 'Consistente en globo alto desde zona defensiva y control de ritmo.' },

  // ag-4: Adultos perfeccionamiento tardes — 4/4 (COMPLETO) · Noelia Ferreiro (mon-3)
  { groupId: 'ag-4', coachId: 'mon-3', name: 'Marcos Pardo', level: 3.5, sessionsCount: 19, hand: 'Diestro/a', position: 'Revés', phone: '+34 610 24 04 01', email: 'marcos.pardo@correo.es', notes: 'Sólido en bloqueo en red. Pulir bandeja profunda hacia la esquina de revés.' },
  { groupId: 'ag-4', coachId: 'mon-3', name: 'Elena Cendán', level: 3.4, sessionsCount: 16, hand: 'Diestro/a', position: 'Drive', phone: '+34 610 24 04 02', email: 'elena.cendan@correo.es', notes: 'Buena lectura táctica en paralelo y transición ordenada junto a la red.' },
  { groupId: 'ag-4', coachId: 'mon-3', name: 'Roi Vázquez', level: 3.6, sessionsCount: 21, hand: 'Zurdo/a', position: 'Drive', phone: '+34 610 24 04 03', email: 'roi.vazquez@correo.es', notes: 'Destaca en víbora corta y chiquita al medio. Reforzar defensa baja.' },
  { groupId: 'ag-4', coachId: 'mon-3', name: 'Alba Guede', level: 3.35, sessionsCount: 15, hand: 'Diestro/a', position: 'Revés', phone: '+34 610 24 04 04', email: 'alba.guede@correo.es', notes: 'Progresión clara en salida de pared de revés y control de profundidad.' },

  // ag-5: Grupo táctico parejas — 2/4 (2 libres) · Brais Nogueira (mon-4)
  { groupId: 'ag-5', coachId: 'mon-4', name: 'Sofía Teijeiro', level: 3.65, sessionsCount: 12, hand: 'Diestro/a', position: 'Drive', phone: '+34 610 25 05 01', email: 'sofia.teijeiro@correo.es', notes: 'Trabaja sincronización en subidas escalonadas y ocupación de espacios.' },
  { groupId: 'ag-5', coachId: 'mon-4', name: 'Hugo Manso', level: 3.75, sessionsCount: 12, hand: 'Diestro/a', position: 'Revés', phone: '+34 610 25 05 02', email: 'hugo.manso@correo.es', notes: 'Buen juego de transición con chiquita. Afinando comunicación en el medio.' },

  // ag-6: Tecnificación alto rendimiento — 3/4 (1 libre) · Iago Barreiro (mon-1)
  { groupId: 'ag-6', coachId: 'mon-1', name: 'Adrián Otero', level: 4.6, sessionsCount: 26, hand: 'Diestro/a', position: 'Revés', phone: '+34 610 26 06 01', email: 'adrian.otero@correo.es', notes: 'Ciclo federado autonómico. Énfasis en víbora a la reja y recuperación rápida.' },
  { groupId: 'ag-6', coachId: 'mon-1', name: 'Clara Bermúdez', level: 4.45, sessionsCount: 24, hand: 'Diestro/a', position: 'Drive', phone: '+34 610 26 06 02', email: 'clara.bermudez@correo.es', notes: 'Gran estabilidad defensiva. Análisis en vídeo de primera volea cruzada.' },
  { groupId: 'ag-6', coachId: 'mon-1', name: 'Nicolás Fontán', level: 4.75, sessionsCount: 28, hand: 'Zurdo/a', position: 'Drive', phone: '+34 610 26 06 03', email: 'nicolas.fontan@correo.es', notes: 'Preparación física integrada y patrones de presión tras globo corto.' },
];

export const ACADEMY_ELITE_STUDENTS: ClubCoachStudent[] = ACADEMY_STUDENT_SEEDS.map((s) => ({
  id: slugifyStudentKey(s.name),
  coachIds: [s.coachId],
  name: s.name,
  level: s.level,
  sessionsCount: s.sessionsCount,
  hand: s.hand,
  position: s.position,
  phone: s.phone,
  email: s.email,
  notes: s.notes,
}));

function studentsInGroup(groupId: string): string[] {
  return ACADEMY_STUDENT_SEEDS.filter((s) => s.groupId === groupId).map((s) => s.name);
}

export const ACADEMY_ELITE_GROUPS: AcademyGroup[] = [
  {
    id: 'ag-1',
    coachId: 'mon-2',
    name: 'Cantera iniciación (8–12 años)',
    type: 'course_monthly',
    category: 'menores',
    categoryLabel: 'Menores',
    levelCategory: 'Base y coordinación',
    levelRange: 'Base y coordinación',
    days: ['Lunes', 'Miércoles'],
    daysLabel: 'Lunes y miércoles',
    schedule: '17:30 - 18:30',
    hoursLabel: '17:30 – 18:30',
    durationLabel: '60 min',
    courtName: ACADEMY_ELITE_COURTS[2],
    venueId: 'venue-cristal-norte',
    courtStatus: 'pending_court',
    maxStudents: 4,
    students: studentsInGroup('ag-1'),
    currentStudents: studentsInGroup('ag-1').length,
    monthlyFee: 55,
    description: 'Grupo de iniciación para niños y niñas centrado en coordinación, empuñaduras básicas y dinámicas de juego en equipo.',
    nextTopic: 'Control de derecha y rebote sencillo en cristal de fondo.',
    lastNote: 'Excelente asistencia del grupo esta quincena. Mantener dinámicas cortas de precisión.',
  },
  {
    id: 'ag-2',
    coachId: 'mon-1',
    name: 'Escuela juvenil competición (13–17 años)',
    type: 'course_monthly',
    category: 'menores',
    categoryLabel: 'Menores',
    levelCategory: 'Federado menores',
    levelRange: 'Federado menores',
    days: ['Martes', 'Jueves'],
    daysLabel: 'Martes y jueves',
    schedule: '17:30 - 18:45',
    hoursLabel: '17:30 – 18:45',
    durationLabel: '75 min',
    courtName: ACADEMY_ELITE_COURTS[0],
    venueId: 'venue-ctd-naron',
    courtStatus: 'confirmed',
    maxStudents: 6,
    students: studentsInGroup('ag-2'),
    currentStudents: studentsInGroup('ag-2').length,
    monthlyFee: 68,
    description: 'Formación competitiva para jugadores juveniles con calendario autonómico, trabajo de pared y situaciones de partido real.',
    nextTopic: 'Bandeja cruzada y transición escalonada hacia la red.',
    lastNote: 'Ritmo alto de balón. Preparar simulacros de set corto con punto de oro.',
  },
  {
    id: 'ag-3',
    coachId: 'mon-4',
    name: 'Adultos iniciación mañanas',
    type: 'course_monthly',
    category: 'adultos',
    categoryLabel: 'Adultos',
    levelCategory: 'Nivel 1,5 – 2,5',
    levelRange: 'Nivel 1,5 – 2,5',
    days: ['Lunes', 'Miércoles'],
    daysLabel: 'Lunes y miércoles',
    schedule: '10:00 - 11:00',
    hoursLabel: '10:00 – 11:00',
    durationLabel: '60 min',
    courtName: ACADEMY_ELITE_COURTS[1],
    venueId: 'venue-ctd-naron',
    courtStatus: 'confirmed',
    maxStudents: 4,
    students: studentsInGroup('ag-3'),
    currentStudents: studentsInGroup('ag-3').length,
    monthlyFee: 65,
    description: 'Sesiones de mañana para consolidar golpes base, movilidad segura y primeros intercambios desde el fondo y la red.',
    nextTopic: 'Saque, resto controlado y primera volea de derecha.',
    lastNote: 'Buen progreso en continuidad de peloteo y colocación inicial.',
  },
  {
    id: 'ag-4',
    coachId: 'mon-3',
    name: 'Adultos perfeccionamiento tardes',
    type: 'course_monthly',
    category: 'adultos',
    categoryLabel: 'Adultos',
    levelCategory: 'Nivel 3,0 – 3,75',
    levelRange: 'Nivel 3,0 – 3,75',
    days: ['Martes', 'Jueves'],
    daysLabel: 'Martes y jueves',
    schedule: '19:30 - 20:45',
    hoursLabel: '19:30 – 20:45',
    durationLabel: '75 min',
    courtName: ACADEMY_ELITE_COURTS[1],
    venueId: 'venue-ctd-naron',
    courtStatus: 'confirmed',
    maxStudents: 4,
    students: studentsInGroup('ag-4'),
    currentStudents: studentsInGroup('ag-4').length,
    monthlyFee: 70,
    description: 'Grupo reducido orientado a consolidar defensa de pared, transiciones controladas a la red y lectura táctica en partido.',
    nextTopic: 'Salida de pared y bloqueo de volea al medio.',
    lastNote: 'Grupo muy compensado en ritmo. Reforzar profundidad del globo defensivo.',
  },
  {
    id: 'ag-5',
    coachId: 'mon-4',
    name: 'Grupo táctico parejas',
    type: 'course_monthly',
    category: 'adultos',
    categoryLabel: 'Adultos',
    levelCategory: 'Nivel 3,25 – 4,0',
    levelRange: 'Nivel 3,25 – 4,0',
    days: ['Viernes'],
    daysLabel: 'Viernes',
    schedule: '18:00 - 19:30',
    hoursLabel: '18:00 – 19:30',
    durationLabel: '90 min',
    courtName: ACADEMY_ELITE_COURTS[3],
    venueId: 'venue-pista-sur',
    courtStatus: 'confirmed',
    maxStudents: 4,
    students: studentsInGroup('ag-5'),
    currentStudents: studentsInGroup('ag-5').length,
    monthlyFee: 60,
    description: 'Entrenamiento táctico específico por parejas centrado en ocupación de pista, chiquitas y coordinación en el centro.',
    nextTopic: 'Subidas escalonadas y cierre de ángulos en red.',
    lastNote: 'Plazas abiertas para completar la segunda pareja fija.',
  },
  {
    id: 'ag-6',
    coachId: 'mon-1',
    name: 'Tecnificación alto rendimiento',
    type: 'course_monthly',
    category: 'competicion',
    categoryLabel: 'Competición',
    levelCategory: 'Nivel 4,25+',
    levelRange: 'Nivel 4,25+',
    days: ['Lunes', 'Miércoles', 'Viernes'],
    daysLabel: 'Lunes, miércoles y viernes',
    schedule: '19:00 - 20:30',
    hoursLabel: '19:00 – 20:30',
    durationLabel: '90 min',
    courtName: ACADEMY_ELITE_COURTS[0],
    venueId: 'venue-ctd-naron',
    courtStatus: 'confirmed',
    maxStudents: 4,
    students: studentsInGroup('ag-6'),
    currentStudents: studentsInGroup('ag-6').length,
    monthlyFee: 95,
    description: 'Entrenamiento intensivo orientado a calendario autonómico y nacional, con grabación táctica y preparación física integrada.',
    nextTopic: 'Víbora a la reja, chiquita de contraataque y vídeo táctico.',
    lastNote: 'Bloque de carga media esta semana con revisión de secuencias de transición.',
  },
];

function parseDurationMinutes(durationLabel: string): number {
  const m = durationLabel.match(/(\d+)/);
  return m ? Number(m[1]) : 60;
}

const SESSION_PREV_TOPICS: Record<string, string> = {
  'ag-1': 'Desplazamientos básicos y primer peloteo en paralelo.',
  'ag-2': 'Defensa de pared de fondo y recuperación de la red.',
  'ag-3': 'Empuñadura continental y control de altura con globo.',
  'ag-4': 'Volea de derecha y transición ordenada tras rebote.',
  'ag-5': 'Comunicación en el medio y cobertura de esquina.',
  'ag-6': 'Análisis en vídeo de primera volea y bandeja profunda.',
};

export const ACADEMY_SCHEDULES_BY_COACH: Record<string, CoachScheduleDay[]> =
  deriveAcademySchedulesFromGroups(ACADEMY_ELITE_GROUPS, ACADEMY_ELITE_MONITORS);

export function buildInitialAcademySessions(groups: AcademyGroup[] = ACADEMY_ELITE_GROUPS): ClubCoachSession[] {
  const todayIso = getTodayIso();
  const [yearStr, monthStr] = todayIso.split('-');
  const year = Number(yearStr) || new Date().getFullYear();
  const monthIdx = (Number(monthStr) || new Date().getMonth() + 1) - 1;
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  const monthPadded = String(monthIdx + 1).padStart(2, '0');

  const list: ClubCoachSession[] = [];

  for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
    const iso = `${year}-${monthPadded}-${String(dayNum).padStart(2, '0')}`;
    const weekdayKey = normalizeWeekdayKey(
      JS_DAY_TO_SPANISH_WEEKDAY[new Date(year, monthIdx, dayNum).getDay()]
    );

    for (const grp of groups) {
      const hasDay = grp.days.some((d) => normalizeWeekdayKey(d) === weekdayKey);
      if (!hasDay) continue;

      const monitor = ACADEMY_ELITE_MONITORS.find((m) => m.id === grp.coachId);
      const phone = monitor?.phone || '+34 622 39 40 50';
      const durationMinutes = parseDurationMinutes(grp.durationLabel);

      const session: ClubCoachSession = {
        id: `acad-ses-${grp.id}-${iso}`,
        coachId: grp.coachId,
        type: 'group_monthly',
        studentName: grp.name,
        studentPhone: phone,
        courtName: grp.courtName,
        venueId: grp.venueId,
        courtStatus: grp.courtStatus,
        date: iso,
        time: grp.schedule,
        durationMinutes,
        status: 'confirmed',
        focusTopic: grp.nextTopic,
        groupNote: grp.lastNote,
        groupId: grp.id,
      };
      if (isSessionPast(session)) {
        session.status = 'completed';
        session.focusTopic = SESSION_PREV_TOPICS[grp.id] || grp.nextTopic;
      }
      list.push(session);
    }
  }

  return list.sort((a, b) => {
    const byDate = a.date.localeCompare(b.date);
    if (byDate !== 0) return byDate;
    return (
      parseTimeRangeMinutes(a.time, a.durationMinutes).start -
      parseTimeRangeMinutes(b.time, b.durationMinutes).start
    );
  });
}

const ACAD_M0 = getRelativeMonthMeta(0);
const ACAD_M1 = getRelativeMonthMeta(-1);

export const ACADEMY_ELITE_PAYROLLS: CoachPayrollRecord[] = [
  {
    id: `acad-nom-iago-${ACAD_M0.isoPrefix}`,
    coachId: 'mon-1',
    coachName: 'Iago Barreiro',
    periodLabel: ACAD_M0.labelEs,
    periodSortKey: ACAD_M0.isoPrefix,
    issueDate: `${ACAD_M0.isoPrefix}-25`,
    status: 'pending',
    paymentMethod: 'Transferencia bancaria SEPA',
    ibanMask: 'ES48 ···· ···· ···· 5109',
    reference: `ACAD-${ACAD_M0.isoPrefix}-IB`,
    baseSalary: 1400,
    sessionsCount: 20,
    hourlyRate: 40,
    extraBonus: 180,
    bonusConcept: 'Dirección técnica y tecnificación',
    irpfRetention: 309.4,
    socialSecurity: 151.96,
    notes: `Liquidación prevista antes del día ${ACAD_M0.lastDayIso.slice(8, 10)} de ${ACAD_M0.monthNameEs}.`,
  },
  {
    id: `acad-nom-sabela-${ACAD_M0.isoPrefix}`,
    coachId: 'mon-2',
    coachName: 'Sabela Vázquez',
    periodLabel: ACAD_M0.labelEs,
    periodSortKey: ACAD_M0.isoPrefix,
    issueDate: `${ACAD_M0.isoPrefix}-25`,
    status: 'pending',
    paymentMethod: 'Transferencia bancaria SEPA',
    ibanMask: 'ES21 ···· ···· ···· 7342',
    reference: `ACAD-${ACAD_M0.isoPrefix}-SV`,
    baseSalary: 1180,
    sessionsCount: 16,
    hourlyRate: 34,
    extraBonus: 90,
    bonusConcept: 'Coordinación de menores',
    irpfRetention: 217.68,
    socialSecurity: 115.65,
  },
  {
    id: `acad-nom-noelia-${ACAD_M0.isoPrefix}`,
    coachId: 'mon-3',
    coachName: 'Noelia Ferreiro',
    periodLabel: ACAD_M0.labelEs,
    periodSortKey: ACAD_M0.isoPrefix,
    issueDate: `${ACAD_M0.isoPrefix}-25`,
    status: 'pending',
    paymentMethod: 'Transferencia bancaria SEPA',
    ibanMask: 'ES76 ···· ···· ···· 4815',
    reference: `ACAD-${ACAD_M0.isoPrefix}-NF`,
    baseSalary: 980,
    sessionsCount: 14,
    hourlyRate: 32,
    extraBonus: 0,
    irpfRetention: 171.36,
    socialSecurity: 91.39,
  },
  {
    id: `acad-nom-brais-${ACAD_M0.isoPrefix}`,
    coachId: 'mon-4',
    coachName: 'Brais Nogueira',
    periodLabel: ACAD_M0.labelEs,
    periodSortKey: ACAD_M0.isoPrefix,
    issueDate: `${ACAD_M0.isoPrefix}-25`,
    status: 'pending',
    paymentMethod: 'Transferencia bancaria SEPA',
    ibanMask: 'ES83 ···· ···· ···· 9064',
    reference: `ACAD-${ACAD_M0.isoPrefix}-BN`,
    baseSalary: 960,
    sessionsCount: 12,
    hourlyRate: 30,
    extraBonus: 0,
    irpfRetention: 158.4,
    socialSecurity: 84.48,
  },
  {
    id: `acad-nom-iago-${ACAD_M1.isoPrefix}`,
    coachId: 'mon-1',
    coachName: 'Iago Barreiro',
    periodLabel: ACAD_M1.labelEs,
    periodSortKey: ACAD_M1.isoPrefix,
    issueDate: ACAD_M1.lastDayIso,
    paidDate: ACAD_M1.lastDayIso,
    status: 'paid',
    paymentMethod: 'Transferencia bancaria SEPA',
    ibanMask: 'ES48 ···· ···· ···· 5109',
    reference: `ACAD-${ACAD_M1.isoPrefix}-IB`,
    baseSalary: 1400,
    sessionsCount: 18,
    hourlyRate: 40,
    extraBonus: 180,
    bonusConcept: 'Dirección técnica y tecnificación',
    irpfRetention: 299.0,
    socialSecurity: 146.85,
  },
  {
    id: `acad-nom-sabela-${ACAD_M1.isoPrefix}`,
    coachId: 'mon-2',
    coachName: 'Sabela Vázquez',
    periodLabel: ACAD_M1.labelEs,
    periodSortKey: ACAD_M1.isoPrefix,
    issueDate: ACAD_M1.lastDayIso,
    paidDate: ACAD_M1.lastDayIso,
    status: 'paid',
    paymentMethod: 'Transferencia bancaria SEPA',
    ibanMask: 'ES21 ···· ···· ···· 7342',
    reference: `ACAD-${ACAD_M1.isoPrefix}-SV`,
    baseSalary: 1180,
    sessionsCount: 15,
    hourlyRate: 34,
    extraBonus: 90,
    bonusConcept: 'Coordinación de menores',
    irpfRetention: 213.6,
    socialSecurity: 113.48,
  },
];

export function formatAcademyDaysLabel(days: string[]): string {
  const lowered = days.map((d, idx) => (idx === 0 ? d : d.toLowerCase()));
  if (lowered.length <= 1) return lowered[0] || '';
  if (lowered.length === 2) return `${lowered[0]} y ${lowered[1]}`;
  return `${lowered.slice(0, -1).join(', ')} y ${lowered[lowered.length - 1]}`;
}

export function formatAcademyHoursLabel(schedule: string): string {
  return schedule.replace(/\s*-\s*/, ' – ');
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

function normalizeAcademyVenue(raw: Partial<AcademyVenue>, fallbackIdx: number): AcademyVenue {
  const validTypes: AcademyVenueType[] = ['setmio_club', 'external_manual', 'own_court'];
  const validPayers: AcademyCourtFeePayer[] = ['student', 'academy', 'included'];
  const type: AcademyVenueType =
    raw.type && validTypes.includes(raw.type) ? raw.type : 'external_manual';
  const courtCostPayer: AcademyCourtFeePayer =
    raw.courtCostPayer && validPayers.includes(raw.courtCostPayer)
      ? raw.courtCostPayer
      : type === 'own_court'
        ? 'included'
        : 'student';
  const courts =
    Array.isArray(raw.courts) && raw.courts.length > 0
      ? raw.courts.map((c) => normalizeCoachCourtName(String(c))).filter(Boolean)
      : ['Pista principal'];
  const cost =
    typeof raw.courtCostPerSession === 'number' && Number.isFinite(raw.courtCostPerSession)
      ? Math.max(0, raw.courtCostPerSession)
      : type === 'own_court'
        ? 0
        : 14;
  const cancelHours =
    typeof raw.courtCancellationHours === 'number' && Number.isFinite(raw.courtCancellationHours)
      ? Math.max(1, raw.courtCancellationHours)
      : 24;
  return {
    id: raw.id || `venue-${fallbackIdx + 1}`,
    name: raw.name?.trim() || 'Sede de la academia',
    type,
    address: raw.address?.trim() || 'Dirección pendiente',
    city: raw.city?.trim() || 'Narón',
    courts,
    contactPhone: raw.contactPhone?.trim() || '+34 622 39 40 50',
    courtCostPerSession: cost,
    courtCostPayer,
    courtCancellationHours: cancelHours,
    linkedClubSlug: raw.linkedClubSlug?.trim() || undefined,
    notes: raw.notes?.trim() || undefined,
  };
}

export function getInitialAcademyState(): PersistedAcademyState {
  const venues = ACADEMY_ELITE_VENUES.map((v) => ({ ...v, courts: [...v.courts] }));
  const groups = ACADEMY_ELITE_GROUPS.map((g) => ({
    ...g,
    students: [...g.students],
    currentStudents: g.students.length,
  }));
  return {
    scope: 'director',
    selectedMonitorId: 'all',
    venues,
    sessions: buildInitialAcademySessions(groups),
    groups,
    students: ACADEMY_ELITE_STUDENTS.map((s) => ({ ...s, coachIds: [...s.coachIds] })),
    payrolls: ACADEMY_ELITE_PAYROLLS.map((p) => ({ ...p })),
    schedulesByCoach: deriveAcademySchedulesFromGroups(groups, ACADEMY_ELITE_MONITORS),
    profile: { ...ACADEMY_COACH_PROFILE },
    directorProfile: { ...ACADEMY_DIRECTOR_PROFILE },
  };
}

export function loadPersistedAcademyState(): PersistedAcademyState {
  const fallback = getInitialAcademyState();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(ACADEMY_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedAcademyState>;

    const hasTypedVenues =
      Array.isArray(parsed.venues) &&
      parsed.venues.length > 0 &&
      parsed.venues.some((v) => v && typeof v.type === 'string');
    const venues: AcademyVenue[] = hasTypedVenues
      ? parsed.venues!.map((v, idx) => normalizeAcademyVenue(v, idx))
      : fallback.venues;

    const baseGroupById = new Map(ACADEMY_ELITE_GROUPS.map((g) => [g.id, g]));
    const groups: AcademyGroup[] =
      Array.isArray(parsed.groups) && parsed.groups.length > 0
        ? parsed.groups.map((g) => {
            const base = baseGroupById.get(g.id);
            const studentsList = Array.isArray(g.students) ? g.students : base?.students || [];
            const days = Array.isArray(g.days) && g.days.length > 0 ? g.days : base?.days || [];
            const schedule = g.schedule || base?.schedule || '17:30 - 18:30';
            const courtName = normalizeCoachCourtName(g.courtName || base?.courtName || ACADEMY_ELITE_COURTS[0]);
            const resolvedVenue = resolveAcademyVenueForEntity(
              { venueId: g.venueId || base?.venueId, courtName },
              venues
            );
            const resolvedStatus = resolveAcademyCourtStatus(
              {
                venueId: resolvedVenue?.id,
                courtName,
                courtStatus: g.courtStatus || base?.courtStatus,
              },
              resolvedVenue
            );
            return {
              ...base,
              ...g,
              coachId: g.coachId || base?.coachId || ACADEMY_DEFAULT_DIRECTOR_ID,
              courtName,
              venueId: resolvedVenue?.id,
              courtStatus: resolvedStatus,
              days,
              daysLabel: g.daysLabel || base?.daysLabel || formatAcademyDaysLabel(days),
              schedule,
              hoursLabel: g.hoursLabel || base?.hoursLabel || formatAcademyHoursLabel(schedule),
              category: g.category || base?.category || 'adultos',
              categoryLabel: g.categoryLabel || base?.categoryLabel || 'Adultos',
              levelRange: g.levelRange || base?.levelRange || g.levelCategory || '',
              monthlyFee: typeof g.monthlyFee === 'number' ? g.monthlyFee : (base?.monthlyFee ?? 65),
              description: g.description || base?.description || '',
              nextTopic: g.nextTopic || base?.nextTopic || '',
              students: studentsList,
              currentStudents: studentsList.length,
            } as AcademyGroup;
          })
        : fallback.groups;

    const groupById = new Map(groups.map((g) => [g.id, g]));
    const sessions: ClubCoachSession[] =
      Array.isArray(parsed.sessions) && parsed.sessions.length > 0
        ? parsed.sessions.map((s) => {
            const courtName = normalizeCoachCourtName(s.courtName || ACADEMY_ELITE_COURTS[0]);
            const linkedGroup = s.groupId ? groupById.get(s.groupId) : undefined;
            const resolvedVenue = resolveAcademyVenueForEntity(
              { venueId: s.venueId || linkedGroup?.venueId, courtName },
              venues
            );
            const resolvedStatus = resolveAcademyCourtStatus(
              {
                venueId: resolvedVenue?.id,
                courtName,
                courtStatus: s.courtStatus || linkedGroup?.courtStatus,
              },
              resolvedVenue
            );
            const normalized: ClubCoachSession = {
              ...s,
              coachId: s.coachId || ACADEMY_DEFAULT_DIRECTOR_ID,
              courtName,
              venueId: resolvedVenue?.id,
              courtStatus: resolvedStatus,
            };
            return isSessionPast(normalized) ? { ...normalized, status: 'completed' } : normalized;
          })
        : buildInitialAcademySessions(groups);

    const students: ClubCoachStudent[] =
      Array.isArray(parsed.students) && parsed.students.length > 0
        ? parsed.students.map((st) => ({
            ...st,
            coachIds:
              Array.isArray(st.coachIds) && st.coachIds.length > 0
                ? st.coachIds
                : [ACADEMY_DEFAULT_COACH_ID],
          }))
        : fallback.students;

    const payrolls: CoachPayrollRecord[] =
      Array.isArray(parsed.payrolls) && parsed.payrolls.length > 0
        ? parsed.payrolls
        : fallback.payrolls;

    const derivedSchedules = deriveAcademySchedulesFromGroups(groups, ACADEMY_ELITE_MONITORS);
    const schedulesByCoach: Record<string, CoachScheduleDay[]> = {
      ...derivedSchedules,
    };
    if (parsed.schedulesByCoach && typeof parsed.schedulesByCoach === 'object') {
      for (const monitor of ACADEMY_ELITE_MONITORS) {
        if (parsed.schedulesByCoach[monitor.id]) {
          schedulesByCoach[monitor.id] = normalizeScheduleList(
            parsed.schedulesByCoach[monitor.id],
            derivedSchedules[monitor.id] || ACADEMY_DEFAULT_WEEKLY_SCHEDULE
          );
        }
      }
    }

    const validMonitorIds = new Set(['all', ...ACADEMY_ELITE_MONITORS.map((m) => m.id)]);
    const scope: CoachScope = parsed.scope === 'professor' ? 'professor' : 'director';
    const selectedMonitorId =
      scope === 'director' &&
      typeof parsed.selectedMonitorId === 'string' &&
      validMonitorIds.has(parsed.selectedMonitorId)
        ? parsed.selectedMonitorId
        : 'all';

    return {
      scope,
      selectedMonitorId,
      venues,
      sessions,
      groups,
      students,
      payrolls,
      schedulesByCoach,
      profile: parsed.profile ? { ...ACADEMY_COACH_PROFILE, ...parsed.profile } : fallback.profile,
      directorProfile: parsed.directorProfile
        ? { ...ACADEMY_DIRECTOR_PROFILE, ...parsed.directorProfile }
        : fallback.directorProfile,
    };
  } catch {
    return fallback;
  }
}

export function savePersistedAcademyState(state: PersistedAcademyState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACADEMY_STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent(ACADEMY_STATE_EVENT));
  } catch {
    // ignore storage quota errors
  }
}

export interface AcademyMetrics {
  totalEnrolled: number;
  totalCapacity: number;
  openSpots: number;
  groupsCount: number;
  monitorsCount: number;
  fullGroupsCount: number;
}

export function computeAcademyMetrics(
  groups: AssignedSchoolGroup[],
  monitors: CoachMonitor[] = ACADEMY_ELITE_MONITORS
): AcademyMetrics {
  const totalEnrolled = groups.reduce((sum, g) => sum + g.students.length, 0);
  const totalCapacity = groups.reduce((sum, g) => sum + g.maxStudents, 0);
  const openSpots = Math.max(0, totalCapacity - totalEnrolled);
  const fullGroupsCount = groups.filter((g) => g.students.length >= g.maxStudents).length;
  return {
    totalEnrolled,
    totalCapacity,
    openSpots,
    groupsCount: groups.length,
    monitorsCount: monitors.length,
    fullGroupsCount,
  };
}

export function buildAcademyPrograms(groups: AcademyGroup[]): AcademyProgramItem[] {
  const menores = groups.filter((g) => g.category === 'menores');
  const adultos = groups.filter((g) => g.category === 'adultos');
  const competicion = groups.filter((g) => g.category === 'competicion');

  const minFee = (list: AcademyGroup[], fallback: number) =>
    list.length > 0 ? Math.min(...list.map((g) => g.monthlyFee)) : fallback;
  const maxRatio = (list: AcademyGroup[], fallback: number) =>
    list.length > 0 ? Math.max(...list.map((g) => g.maxStudents)) : fallback;
  const minRatio = (list: AcademyGroup[], fallback: number) =>
    list.length > 0 ? Math.min(...list.map((g) => g.maxStudents)) : fallback;

  return [
    {
      index: '01.',
      category: 'menores',
      title: 'Escuela de menores',
      meta: `8 a 17 años · 2 sesiones / semana · desde ${minFee(menores, 55)} €/mes`,
      description:
        'Progresión técnica adaptada por edades con material específico, hábitos posturales correctos y seguimiento trimestral para familias.',
      highlights: [
        `Ratio máxima de ${minRatio(menores, 4)} a ${maxRatio(menores, 6)} alumnos según etapa`,
        'Evaluación técnica cada trimestre',
        'Coordinación y trabajo en equipo en cada bloque',
      ],
    },
    {
      index: '02.',
      category: 'adultos',
      title: 'Adultos por niveles',
      meta: `Desde 18 años · mañanas o tardes · desde ${minFee(adultos, 60)} €/mes`,
      description:
        'Grupos homogéneos configurados tras una prueba de nivel gratuita para consolidar golpes base, salidas de pared y lectura táctica.',
      highlights: [
        'Ubicación por nivel real de juego',
        'Corrección continua en situaciones reales',
        'Flexibilidad para recuperar clases avisando con 24 h',
      ],
    },
    {
      index: '03.',
      category: 'competicion',
      title: 'Tecnificación competición',
      meta: `Jugadores federados · 3 sesiones / semana · ${minFee(competicion, 95)} €/mes`,
      description:
        'Entrenamiento intensivo orientado a calendario autonómico y nacional, con grabación táctica y preparación física integrada.',
      highlights: [
        'Análisis en vídeo de golpes y posicionamiento',
        'Bloques físicos de agilidad y prevención',
        'Planificación individual de objetivos de temporada',
      ],
    },
  ];
}

export function buildAcademyMonitorNameById(
  coachId: string,
  monitors: CoachMonitor[] = ACADEMY_ELITE_MONITORS
): string {
  return monitors.find((m) => m.id === coachId)?.name || ACADEMY_ELITE_MONITORS[0].name;
}

export function buildAcademyStudentViewData(
  state: PersistedAcademyState,
  preferredGroupId = 'ag-4'
): { group: SchoolGroupItem; sessions: SchoolSessionItem[] } {
  const academyGroup =
    state.groups.find((g) => g.id === preferredGroupId) || state.groups[0];
  const coachName = buildAcademyMonitorNameById(academyGroup.coachId);
  const enrolledCount = academyGroup.students.length;
  const freeSpots = Math.max(0, academyGroup.maxStudents - enrolledCount);

  const groupSessions = state.sessions
    .filter(
      (s) =>
        s.groupId === academyGroup.id ||
        s.studentName.toLowerCase() === academyGroup.name.toLowerCase()
    )
    .sort((a, b) => a.date.localeCompare(b.date));

  const nextSession = groupSessions.find((s) => s.status !== 'completed' && !isSessionPast(s));
  const completedSessions = groupSessions.filter((s) => s.status === 'completed' || isSessionPast(s));

  const startHour = (academyGroup.schedule.match(/(\d{1,2}:\d{2})/) || ['19:30'])[0];
  const nextClassWhen = nextSession
    ? `${formatSessionDate(nextSession.date)} · ${startHour} h`
    : `${academyGroup.daysLabel} · ${startHour} h`;

  const group: SchoolGroupItem = {
    id: academyGroup.id,
    badge: freeSpots === 0 ? 'Grupo activo · Completo' : 'Grupo activo',
    title: academyGroup.name,
    level: academyGroup.levelRange,
    coach: coachName,
    schedule: `${academyGroup.daysLabel} · ${academyGroup.hoursLabel} h`,
    court: academyGroup.courtName,
    attended: completedSessions.length,
    totalSessions: Math.max(groupSessions.length, completedSessions.length),
    nextClassWhen,
    nextClassTopic: nextSession?.focusTopic || academyGroup.nextTopic,
    monthlyFee: academyGroup.monthlyFee,
    spotsUsed: enrolledCount,
    spotsTotal: academyGroup.maxStudents,
    description: academyGroup.description,
  };

  const sessions: SchoolSessionItem[] = groupSessions.map((ses) => {
    const done = ses.status === 'completed' || isSessionPast(ses);
    const sesStart = (ses.time.match(/(\d{1,2}:\d{2})/) || [startHour])[0];
    return {
      id: ses.id,
      title: ses.focusTopic,
      dateLabel: `${formatSessionDate(ses.date)} · ${sesStart} h`,
      duration: `${ses.durationMinutes} min`,
      coach: buildAcademyMonitorNameById(ses.coachId),
      court: ses.courtName,
      status: done ? 'Completada' : 'Programada',
      focus: ses.focusTopic,
      drills: [
        'Activación técnica y movilidad articular (10 min)',
        `Bloque principal: ${ses.focusTopic} (35 min)`,
        'Situaciones condicionadas 2v2 y cierre táctico (15 min)',
      ],
      coachNote:
        ses.groupNote ||
        academyGroup.lastNote ||
        'Sesión planificada dentro del ciclo mensual de la academia.',
    };
  });

  return { group, sessions };
}
