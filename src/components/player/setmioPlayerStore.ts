import carlosAvatar from '../../assets/images/carlos_mendez_avatar_1797932677208.jpg';
import {
  formatDateRangeEsShort,
  formatDateShortWithYearEs,
  getRelativeIsoDate,
  getRelativeMonthMeta,
  getTemporalPhase,
  getTodayIso,
  parseLocalDateTimeMs,
} from '../../lib/format';

export type SetmioPlayerPrimaryTab =
  | 'inicio'
  | 'datos'
  | 'entrenamientos'
  | 'analisis'
  | 'mas';

export type SetmioPlayerRoute =
  | { kind: 'inicio' }
  | { kind: 'datos' }
  | { kind: 'datos_edit' }
  | { kind: 'datos_privacy_edit' }
  | { kind: 'datos_search' }
  | { kind: 'datos_new' }
  | { kind: 'match_detail'; id: string; from?: 'inicio' | 'datos' | 'analisis' }
  | { kind: 'entrenamientos' }
  | { kind: 'entrenamientos_search' }
  | { kind: 'entrenamientos_new' }
  | { kind: 'training_detail'; id: string; from?: 'inicio' | 'entrenamientos' }
  | { kind: 'analisis'; filters?: AnalysisFilterState }
  | { kind: 'analisis_filters' }
  | { kind: 'analisis_search' }
  | { kind: 'insight_detail'; id: string; from?: 'inicio' | 'analisis' }
  | { kind: 'partner_detail'; id: string; from?: 'inicio' | 'datos' | 'analisis' | 'amigos' }
  | { kind: 'mas' }
  | { kind: 'reservar' }
  | { kind: 'mis_reservas' }
  | { kind: 'monedero' }
  | { kind: 'ayuda' }
  | { kind: 'amigos' }
  | { kind: 'torneos' }
  | { kind: 'torneo_detail'; id: string }
  | { kind: 'perfil' }
  | { kind: 'notificaciones' }
  | { kind: 'ajustes' };

export interface PlayerProfileData {
  name: string;
  email: string;
  phone: string;
  city: string;
  dominantHand: 'Diestro' | 'Zurdo';
  preferredSide: 'Revés' | 'Drive' | 'Ambas';
  racket: string;
  clubs: string[];
  memberCode: string;
  memberSince: string;
}

export interface PlayerPrivacyPreferences {
  profileVisibility: 'Público' | 'Solo amigos' | 'Privado';
  showLevel: boolean;
  showClubs: boolean;
  showMatchHistory: boolean;
  notifyMatches: boolean;
  notifyTrainings: boolean;
  notifyWeeklySummary: boolean;
  preferredSchedule: 'Mañanas' | 'Mediodía' | 'Tardes' | 'Noches';
  preferredSurface: 'Indoor' | 'Outdoor' | 'Indistinto';
  preferredFormat: 'Competitivo' | 'Amistoso' | 'Torneo';
}

export const SETMIO_PLAYER_PERSONA = {
  id: 'player-carlos-mendez',
  name: 'Carlos Méndez',
  firstName: 'Carlos',
  initials: 'CM',
  email: 'carlos.mendez@setmio.app',
  phone: '+34 622 418 905',
  city: 'A Coruña',
  roleLabel: 'Jugador · Setmio Player',
  dominantHand: 'Diestro',
  preferredSide: 'Revés',
  baseLevel: 3.72,
  targetLevel: 4.10,
  avatarUrl: carlosAvatar,
  memberSince: '2024',
} as const;

export interface PlayerMatchItem {
  id: string;
  dateIso: string; // YYYY-MM-DD
  timeHm: string; // HH:mm
  clubName: string;
  courtLabel: string;
  surface: 'Indoor Cristal' | 'Outdoor Panorámica';
  format: 'Competitivo' | 'Amistoso' | 'Torneo';
  partnerName: string;
  opponents: string;
  score: string;
  result: 'win' | 'loss';
  levelDelta: number; // e.g. +0.04 or -0.02
  durationMinutes: number;
  unforcedErrors: number;
  winners: number;
  goldenPointsWon: number;
  goldenPointsTotal: number;
  imageUrl: string;
  notes?: string;
}

export interface PlayerTrainingDrill {
  id: string;
  label: string;
  durationMinutes?: number;
  done: boolean;
}

export interface PlayerTrainingItem {
  id: string;
  dateIso: string;
  timeHm: string;
  title: string;
  focus: 'Técnica' | 'Táctica' | 'Físico' | 'Remate';
  coachName: string;
  clubName: string;
  courtLabel: string;
  durationMinutes: number;
  status: 'completed' | 'scheduled' | 'missed';
  attendanceConfirmed?: boolean;
  intensity: 'Alta' | 'Media' | 'Baja';
  objective?: string;
  partners?: string[];
  coachNote?: string;
  drills: PlayerTrainingDrill[];
  imageUrl: string;
  notes?: string;
}

export interface PlayerInsightItem {
  id: string;
  title: string;
  category: 'Ataque' | 'Defensa' | 'Táctica' | 'Físico';
  summary: string;
  detail: string;
  impactLabel: string;
  metricLabel: string;
  metricValue: string;
  recommendedTrainingId?: string;
  actionItems: string[];
  imageUrl: string;
}

export interface PlayerPartnerItem {
  id: string;
  name: string;
  initials: string;
  preferredSide: 'Drive' | 'Revés' | 'Ambas';
  level: number;
  city: string;
  usualClub: string;
  avatarUrl?: string;
  status: 'Disponible' | 'En partido' | 'Fuera de línea';
  isFriend: boolean;
}

export interface PlayerTournamentItem {
  id: string;
  title: string;
  clubName: string;
  city: string;
  dateLabel: string;
  startDateIso?: string;
  endDateIso?: string;
  registrationDeadlineIso?: string;
  category: string;
  format: string;
  status: 'Inscrito' | 'Inscripción abierta' | 'Finalizado';
  partnerName: string;
  entryFee: number;
  imageUrl: string;
  notes: string;
}

export function resolvePlayerTrainingStatus(
  training: Pick<PlayerTrainingItem, 'dateIso' | 'timeHm' | 'durationMinutes' | 'status'>,
  nowMs: number = Date.now()
): PlayerTrainingItem['status'] {
  if (training.status === 'missed') return 'missed';
  const phase = getTemporalPhase(
    training.dateIso,
    training.timeHm,
    training.durationMinutes || 60,
    nowMs
  );
  if (phase === 'completed') return 'completed';
  return 'scheduled';
}

export function resolvePlayerTournamentStatus(
  tournament: Pick<PlayerTournamentItem, 'startDateIso' | 'endDateIso' | 'status'>,
  nowMs: number = Date.now()
): PlayerTournamentItem['status'] {
  if (tournament.endDateIso || tournament.startDateIso) {
    const endIso = tournament.endDateIso || tournament.startDateIso!;
    const endMs = parseLocalDateTimeMs(endIso, '23:59');
    if (endMs < nowMs) return 'Finalizado';
  }
  return tournament.status;
}

export interface PlayerReservationItem {
  id: string;
  clubName: string;
  city: string;
  courtLabel: string;
  dateIso: string;
  timeHm: string;
  durationMinutes: 60 | 90;
  priceTotal: number;
  status: 'Confirmada' | 'Cancelada';
  accessPin: string;
}

export interface PlayerAvailableSlot {
  id: string;
  clubName: string;
  city: string;
  courtLabel: string;
  surface: string;
  dateIso: string;
  timeHm: string;
  durationMinutes: 60 | 90;
  priceTotal: number;
}

export interface PlayerWalletTransaction {
  id: string;
  dateIso: string;
  title: string;
  clubName?: string;
  category: 'recarga' | 'reserva' | 'torneo' | 'devolucion';
  amount: number; // positivo = entrada, negativo = cargo
}

export interface SetmioPlayerState {
  profile: PlayerProfileData;
  privacy: PlayerPrivacyPreferences;
  matches: PlayerMatchItem[];
  trainings: PlayerTrainingItem[];
  insights: PlayerInsightItem[];
  partners: PlayerPartnerItem[];
  tournaments: PlayerTournamentItem[];
  reservations: PlayerReservationItem[];
  walletTransactions: PlayerWalletTransaction[];
  weeklyGoalSessions: number;
  notificationsEnabled: boolean;
  reminderHoursBefore: number;
  seedDate?: string;
}

export interface LevelEvolutionPoint {
  id: string;
  dateIso: string;
  dateLabel: string;
  level: number;
  delta: number;
  result?: 'win' | 'loss';
  isBase?: boolean;
}

export interface DerivedPlayerStats {
  matchesPlayed: number;
  wins: number;
  losses: number;
  winRatePct: number;
  currentLevel: number;
  levelFormatted: string;
  recentDelta: number;
  recentDeltaFormatted: string;
  currentStreakLabel: string;
  currentStreakCount: number;
  currentStreakType: 'win' | 'loss' | 'none';
  trainingsTotal: number;
  trainingsCompleted: number;
  trainingsScheduled: number;
  trainingsMissed: number;
  trainingsConfirmed: number;
  attendancePct: number;
  hoursOnCourt: number;
  avgWinners: number;
  avgErrors: number;
  goldenPointPct: number;
  completedThisWeek: number;
  upcomingTraining: PlayerTrainingItem | null;
  latestMatch: PlayerMatchItem | null;
  partnerStats: Array<{
    partnerName: string;
    partnerId: string | null;
    matches: number;
    wins: number;
    losses: number;
    winRatePct: number;
  }>;
  monthlyEvolution: Array<{
    month: string;
    level: number;
    wins: number;
    losses: number;
  }>;
  levelEvolutionPoints: LevelEvolutionPoint[];
}

export const INITIAL_PLAYER_PROFILE: PlayerProfileData = {
  name: SETMIO_PLAYER_PERSONA.name,
  email: SETMIO_PLAYER_PERSONA.email,
  phone: SETMIO_PLAYER_PERSONA.phone,
  city: SETMIO_PLAYER_PERSONA.city,
  dominantHand: SETMIO_PLAYER_PERSONA.dominantHand,
  preferredSide: SETMIO_PLAYER_PERSONA.preferredSide,
  racket: 'Bullpadel Vertex 04 Comfort',
  clubs: [
    'Club Norte Indoor',
    'Atlantic Pádel Club',
    'Ría Sport Center',
    'Complejo O Burgo',
  ],
  memberCode: 'SP-2024-CM01',
  memberSince: SETMIO_PLAYER_PERSONA.memberSince,
};

export const INITIAL_PLAYER_PRIVACY: PlayerPrivacyPreferences = {
  profileVisibility: 'Solo amigos',
  showLevel: true,
  showClubs: true,
  showMatchHistory: true,
  notifyMatches: true,
  notifyTrainings: true,
  notifyWeeklySummary: false,
  preferredSchedule: 'Tardes',
  preferredSurface: 'Indoor',
  preferredFormat: 'Competitivo',
};

export const INITIAL_PLAYER_STATE: SetmioPlayerState = {
  profile: INITIAL_PLAYER_PROFILE,
  privacy: INITIAL_PLAYER_PRIVACY,
  matches: [
    {
      id: 'm-12',
      dateIso: getRelativeIsoDate(-2),
      timeHm: '19:30',
      clubName: 'Club Norte Indoor',
      courtLabel: 'Pista Central 1',
      surface: 'Indoor Cristal',
      format: 'Competitivo',
      partnerName: 'Diego Soto',
      opponents: 'J. Morales / A. Prieto',
      score: '6-4, 7-5',
      result: 'win',
      levelDelta: 0.04,
      durationMinutes: 90,
      unforcedErrors: 9,
      winners: 16,
      goldenPointsWon: 5,
      goldenPointsTotal: 7,
      imageUrl: '/media/player-court.jpg',
      notes: 'Buen ritmo de víbora cruzada al revés. Cerramos el segundo set defendiendo tres bolas de break.',
    },
    {
      id: 'm-11',
      dateIso: getRelativeIsoDate(-5),
      timeHm: '20:00',
      clubName: 'Atlantic Pádel Club',
      courtLabel: 'Pista 3',
      surface: 'Indoor Cristal',
      format: 'Torneo',
      partnerName: 'Elena Permuy',
      opponents: 'M. Gil / S. Roldán',
      score: '6-2, 6-4',
      result: 'win',
      levelDelta: 0.03,
      durationMinutes: 75,
      unforcedErrors: 7,
      winners: 14,
      goldenPointsWon: 4,
      goldenPointsTotal: 6,
      imageUrl: '/media/cap-tournament-court.jpg',
      notes: 'Excelente coordinación en red con Elena. Muy pocos errores en globo alto.',
    },
    {
      id: 'm-10',
      dateIso: getRelativeIsoDate(-8),
      timeHm: '18:00',
      clubName: 'Ría Sport Center',
      courtLabel: 'Pista Panorámica 2',
      surface: 'Outdoor Panorámica',
      format: 'Competitivo',
      partnerName: 'Lucas Piñeiro',
      opponents: 'R. Vázquez / P. Castro',
      score: '4-6, 6-4, 3-6',
      result: 'loss',
      levelDelta: -0.02,
      durationMinutes: 105,
      unforcedErrors: 15,
      winners: 11,
      goldenPointsWon: 2,
      goldenPointsTotal: 6,
      imageUrl: '/media/para-jugadores.jpg',
      notes: 'El viento condicionó el globo en el tercer set. Toca trabajar la salida de pared de revés.',
    },
    {
      id: 'm-09',
      dateIso: getRelativeIsoDate(-11),
      timeHm: '19:00',
      clubName: 'Club Norte Indoor',
      courtLabel: 'Pista 4',
      surface: 'Indoor Cristal',
      format: 'Competitivo',
      partnerName: 'Diego Soto',
      opponents: 'D. Núñez / F. León',
      score: '6-3, 6-3',
      result: 'win',
      levelDelta: 0.03,
      durationMinutes: 75,
      unforcedErrors: 8,
      winners: 15,
      goldenPointsWon: 3,
      goldenPointsTotal: 4,
      imageUrl: '/media/jugador-inicio.jpg',
      notes: 'Dominamos desde el resto bajo al centro. Primera vez sin ceder ningún saque.',
    },
    {
      id: 'm-08',
      dateIso: getRelativeIsoDate(-16),
      timeHm: '11:30',
      clubName: 'Complejo O Burgo',
      courtLabel: 'Pista 2',
      surface: 'Outdoor Panorámica',
      format: 'Amistoso',
      partnerName: 'Elena Permuy',
      opponents: 'C. Pardo / I. Blanco',
      score: '7-5, 6-4',
      result: 'win',
      levelDelta: 0.02,
      durationMinutes: 90,
      unforcedErrors: 10,
      winners: 13,
      goldenPointsWon: 4,
      goldenPointsTotal: 6,
      imageUrl: '/media/setmio-player-fondo.jpg',
      notes: 'Partido equilibrado con muchos intercambios largos de fondo.',
    },
    {
      id: 'm-07',
      dateIso: getRelativeIsoDate(-20),
      timeHm: '21:00',
      clubName: 'Atlantic Pádel Club',
      courtLabel: 'Pista 1',
      surface: 'Indoor Cristal',
      format: 'Competitivo',
      partnerName: 'Lucas Piñeiro',
      opponents: 'H. Ramos / J. Alonso',
      score: '6-7, 4-6',
      result: 'loss',
      levelDelta: -0.02,
      durationMinutes: 90,
      unforcedErrors: 14,
      winners: 10,
      goldenPointsWon: 2,
      goldenPointsTotal: 5,
      imageUrl: '/media/player-court.jpg',
      notes: 'Perdimos el tie-break por dos bandejas demasiado cortas.',
    },
    {
      id: 'm-06',
      dateIso: getRelativeIsoDate(-28),
      timeHm: '19:30',
      clubName: 'Club Norte Indoor',
      courtLabel: 'Pista 2',
      surface: 'Indoor Cristal',
      format: 'Competitivo',
      partnerName: 'Diego Soto',
      opponents: 'A. Domínguez / L. Rivas',
      score: '6-4, 6-2',
      result: 'win',
      levelDelta: 0.03,
      durationMinutes: 80,
      unforcedErrors: 9,
      winners: 14,
      goldenPointsWon: 3,
      goldenPointsTotal: 5,
      imageUrl: '/media/cap-team-huddle.jpg',
    },
    {
      id: 'm-05',
      dateIso: getRelativeIsoDate(-36),
      timeHm: '18:30',
      clubName: 'Ría Sport Center',
      courtLabel: 'Pista 5',
      surface: 'Indoor Cristal',
      format: 'Amistoso',
      partnerName: 'Lucas Piñeiro',
      opponents: 'S. Campos / M. Torres',
      score: '7-6, 3-6, 6-4',
      result: 'win',
      levelDelta: 0.02,
      durationMinutes: 105,
      unforcedErrors: 12,
      winners: 15,
      goldenPointsWon: 4,
      goldenPointsTotal: 7,
      imageUrl: '/media/para-jugadores.jpg',
    },
  ],
  trainings: [
    {
      id: 't-08',
      dateIso: getRelativeIsoDate(1),
      timeHm: '18:30',
      title: 'Bandeja profunda y transición a red',
      focus: 'Táctica',
      coachName: 'Laura Domínguez',
      clubName: 'Club Norte Indoor',
      courtLabel: 'Pista 3',
      durationMinutes: 60,
      status: 'scheduled',
      attendanceConfirmed: false,
      intensity: 'Media',
      objective: 'Ganar profundidad en la bandeja al cristal lateral sin perder la posición en red.',
      partners: ['Diego Soto', 'Elena Permuy'],
      coachNote: 'Priorizar peso hacia adelante y colocación al ángulo de cristal. Llevar pala de partido para sentir el control real.',
      imageUrl: '/media/cap-coach-session.jpg',
      notes: 'Priorizar peso hacia adelante y colocación al ángulo de cristal.',
      drills: [
        { id: 'd-1', label: 'Calentamiento cruzado de derechas', durationMinutes: 10, done: false },
        { id: 'd-2', label: 'Bandeja a reja con recuperación al centro', durationMinutes: 20, done: false },
        { id: 'd-3', label: 'Puntos condicionados desde globo corto', durationMinutes: 20, done: false },
        { id: 'd-4', label: 'Descarga y revisión de vídeo', durationMinutes: 10, done: false },
      ],
    },
    {
      id: 't-07',
      dateIso: getRelativeIsoDate(4),
      timeHm: '11:00',
      title: 'Potencia de piernas y desplazamientos laterales',
      focus: 'Físico',
      coachName: 'Javier Ortega',
      clubName: 'Atlantic Pádel Club',
      courtLabel: 'Zona Funcional',
      durationMinutes: 60,
      status: 'scheduled',
      attendanceConfirmed: false,
      intensity: 'Alta',
      objective: 'Mejorar la explosividad en el primer paso lateral y la estabilidad en frenadas de pista.',
      partners: ['Lucas Piñeiro'],
      coachNote: 'Bloque corto explosivo para llegar antes a la red tras el saque. Hidratación ligera cada 15 min.',
      imageUrl: '/media/cap-academy-group.jpg',
      notes: 'Bloque corto explosivo para mejorar llegada al primer paso en red.',
      drills: [
        { id: 'd-5', label: 'Movilidad de cadera y tobillo', durationMinutes: 10, done: false },
        { id: 'd-6', label: 'Frenadas y cambios de dirección', durationMinutes: 25, done: false },
        { id: 'd-7', label: 'Circuitos de pliometría baja', durationMinutes: 15, done: false },
        { id: 'd-8', label: 'Estiramiento guiado', durationMinutes: 10, done: false },
      ],
    },
    {
      id: 't-06',
      dateIso: getRelativeIsoDate(-3),
      timeHm: '18:30',
      title: 'Víbora al cuerpo y cierre de volea',
      focus: 'Técnica',
      coachName: 'Laura Domínguez',
      clubName: 'Club Norte Indoor',
      courtLabel: 'Pista 3',
      durationMinutes: 60,
      status: 'completed',
      attendanceConfirmed: true,
      intensity: 'Media',
      objective: 'Adelantar el punto de impacto en la víbora y cerrar ángulos en la volea posterior.',
      partners: ['Diego Soto'],
      coachNote: 'Mejora notable en el punto de impacto adelantado en el lado de revés. Mantén la muñeca firme al bloquear bolas rápidas.',
      imageUrl: '/media/cap-coach-session.jpg',
      notes: 'Mejora notable en el punto de impacto adelantado en el lado de revés.',
      drills: [
        { id: 'd-9', label: 'Secuencia globo y víbora a pared lateral', durationMinutes: 20, done: true },
        { id: 'd-10', label: 'Volea de bloqueo ante bajada rápida', durationMinutes: 20, done: true },
        { id: 'd-11', label: 'Tie-breaks a 7 con punto de oro', durationMinutes: 20, done: true },
      ],
    },
    {
      id: 't-05',
      dateIso: getRelativeIsoDate(-6),
      timeHm: '19:00',
      title: 'Salida de pared de revés y globo tenso',
      focus: 'Técnica',
      coachName: 'Laura Domínguez',
      clubName: 'Club Norte Indoor',
      courtLabel: 'Pista 1',
      durationMinutes: 60,
      status: 'completed',
      attendanceConfirmed: true,
      intensity: 'Media',
      objective: 'Leer antes el rebote en doble pared y responder con globo alto y profundo.',
      partners: ['Elena Permuy', 'Paula Rivas'],
      coachNote: 'Gran evolución en paciencia de fondo. Evita acelerar la muñeca cuando la bola cae por debajo de la rodilla.',
      imageUrl: '/media/player-court.jpg',
      drills: [
        { id: 'd-12', label: 'Lectura de doble pared baja', durationMinutes: 30, done: true },
        { id: 'd-13', label: 'Globo defensivo tras chiquita', durationMinutes: 30, done: true },
      ],
    },
    {
      id: 't-04',
      dateIso: getRelativeIsoDate(-12),
      timeHm: '20:00',
      title: 'Remate x3 desde zona media',
      focus: 'Remate',
      coachName: 'Miguel Herrero',
      clubName: 'Ría Sport Center',
      courtLabel: 'Pista 2',
      durationMinutes: 60,
      status: 'completed',
      attendanceConfirmed: true,
      intensity: 'Alta',
      objective: 'Ejecutar remate liftado con salida x3 eligiendo solo bolas cómodas a la altura del hombro.',
      partners: ['Diego Soto', 'Lucas Piñeiro'],
      coachNote: 'Muy buena rotación de hombro. Recuerda no forzar el x3 cuando el globo rival queda muy cerca del cristal.',
      imageUrl: '/media/cap-tournament-court.jpg',
      drills: [
        { id: 'd-14', label: 'Armado rápido y arqueo de espalda', durationMinutes: 25, done: true },
        { id: 'd-15', label: 'Efecto liftado contra cristal lateral', durationMinutes: 35, done: true },
      ],
    },
    {
      id: 't-03',
      dateIso: getRelativeIsoDate(-18),
      timeHm: '18:30',
      title: 'Juego aéreo en pareja y coberturas',
      focus: 'Táctica',
      coachName: 'Laura Domínguez',
      clubName: 'Club Norte Indoor',
      courtLabel: 'Pista 3',
      durationMinutes: 60,
      status: 'missed',
      attendanceConfirmed: false,
      intensity: 'Media',
      objective: 'Coordinar el desplazamiento en bloque ante globos cruzados y defender remates rivales.',
      partners: ['Elena Permuy'],
      coachNote: 'Sesión aplazada por molestia leve en el gemelo. La recuperamos tras la próxima revisión física.',
      imageUrl: '/media/cap-academy-group.jpg',
      notes: 'Sesión aplazada por molestia leve en el gemelo.',
      drills: [
        { id: 'd-16', label: 'Desplazamiento espejo en red', durationMinutes: 30, done: false },
        { id: 'd-17', label: 'Defensa cruzada ante remate rival', durationMinutes: 30, done: false },
      ],
    },
  ],
  insights: [
    {
      id: 'ins-01',
      title: 'Sólido en puntos de oro',
      category: 'Táctica',
      summary: 'Has ganado el 59 % de los puntos decisivos en tus últimos 8 partidos.',
      detail: 'En los puntos de oro cuando restas en el lado del revés, priorizar el resto bajo al centro está forzando voleas defensivas de los rivales y abriendo huecos claros para tu pareja.',
      impactLabel: 'Fortaleza',
      metricLabel: 'Efectividad',
      metricValue: '59 %',
      recommendedTrainingId: 't-08',
      imageUrl: '/media/cap-tournament-court.jpg',
      actionItems: [
        'Mantener el resto bloqueado al centro en ventajas rivales.',
        'Acordar señal de cambio de lado con Diego en bolas clave.',
        'Evitar globos cortos con ventaja 40-40.',
      ],
    },
    {
      id: 'ins-02',
      title: 'Reduce errores en pista exterior',
      category: 'Defensa',
      summary: 'En outdoor tus errores no forzados suben un 36 % frente a indoor.',
      detail: 'Tus dos partidos más irregulares se jugaron en pistas panorámicas exteriores. Ajustar la altura del globo y usar más chiquitas al pie reduce el riesgo cuando cambia el viento.',
      impactLabel: 'Área de mejora',
      metricLabel: 'Errores outdoor',
      metricValue: '12,5 / partido',
      recommendedTrainingId: 't-05',
      imageUrl: '/media/para-jugadores.jpg',
      actionItems: [
        'Bajar medio metro la altura del globo cuando hay racha frontal.',
        'Priorizar bandeja segura con margen al centro.',
        'Calentar 5 minutos más las salidas de pared antes del primer set.',
      ],
    },
    {
      id: 'ins-03',
      title: 'Química alta con Diego Soto',
      category: 'Ataque',
      summary: 'Invictos en los 3 últimos partidos disputados juntos.',
      detail: 'La combinación de tu revés agresivo con la estabilidad de Diego en el drive equilibra la red. Producís más winners por partido que con cualquier otra pareja del trimestre.',
      impactLabel: 'Pareja destacada',
      metricLabel: 'Balance',
      metricValue: '3 - 0',
      recommendedTrainingId: 't-08',
      imageUrl: '/media/cap-team-huddle.jpg',
      actionItems: [
        'Reservar un entrenamiento conjunto semanal de transiciones.',
        'Inscribir la pareja en el próximo Open del club.',
      ],
    },
  ],
  partners: [
    {
      id: 'p-diego',
      name: 'Diego Soto',
      initials: 'DS',
      preferredSide: 'Drive',
      level: 3.90,
      city: 'A Coruña',
      usualClub: 'Club Norte Indoor',
      status: 'Disponible',
      isFriend: true,
    },
    {
      id: 'p-elena',
      name: 'Elena Permuy',
      initials: 'EP',
      preferredSide: 'Drive',
      level: 3.82,
      city: 'A Coruña',
      usualClub: 'Atlantic Pádel Club',
      status: 'Disponible',
      isFriend: true,
    },
    {
      id: 'p-lucas',
      name: 'Lucas Piñeiro',
      initials: 'LP',
      preferredSide: 'Ambas',
      level: 3.78,
      city: 'Oleiros',
      usualClub: 'Ría Sport Center',
      status: 'En partido',
      isFriend: true,
    },
    {
      id: 'p-paula',
      name: 'Paula Rivas',
      initials: 'PR',
      preferredSide: 'Revés',
      level: 3.95,
      city: 'A Coruña',
      usualClub: 'Complejo O Burgo',
      status: 'Disponible',
      isFriend: true,
    },
  ],
  tournaments: [
    {
      id: 'tor-01',
      title: 'Open de Temporada Ciudad de A Coruña',
      clubName: 'Club Norte Indoor',
      city: 'A Coruña',
      startDateIso: getRelativeIsoDate(14),
      endDateIso: getRelativeIsoDate(16),
      registrationDeadlineIso: getRelativeIsoDate(11),
      dateLabel: formatDateRangeEsShort(getRelativeIsoDate(14), getRelativeIsoDate(16)),
      category: '2ª Categoría Masculina',
      format: 'Cuadro + Consolación',
      status: 'Inscrito',
      partnerName: 'Diego Soto',
      entryFee: 24,
      imageUrl: '/media/cap-tournament-court.jpg',
      notes: 'Mínimo dos partidos garantizados. Bola oficial Head Pro S.',
    },
    {
      id: 'tor-02',
      title: 'Americano Mixto Nocturno',
      clubName: 'Atlantic Pádel Club',
      city: 'A Coruña',
      startDateIso: getRelativeIsoDate(7),
      endDateIso: getRelativeIsoDate(7),
      registrationDeadlineIso: getRelativeIsoDate(6),
      dateLabel: formatDateShortWithYearEs(getRelativeIsoDate(7)),
      category: 'Nivel 3.5 – 4.2',
      format: 'Liguilla de 6 rondas',
      status: 'Inscripción abierta',
      partnerName: 'Elena Permuy',
      entryFee: 18,
      imageUrl: '/media/player-court.jpg',
      notes: 'Incluye hidratación y cena ligera tras la final.',
    },
    {
      id: 'tor-03',
      title: 'Copa Ría de Clubes',
      clubName: 'Ría Sport Center',
      city: 'Oleiros',
      startDateIso: getRelativeIsoDate(-28),
      endDateIso: getRelativeIsoDate(-26),
      dateLabel: formatDateShortWithYearEs(getRelativeIsoDate(-26)),
      category: '2ª Categoría Masculina',
      format: 'Semifinalistas',
      status: 'Finalizado',
      partnerName: 'Lucas Piñeiro',
      entryFee: 22,
      imageUrl: '/media/cap-team-huddle.jpg',
      notes: 'Buen torneo alcanzando semifinales tras vencer dos cruces duros.',
    },
  ],
  reservations: [
    {
      id: 'res-01',
      clubName: 'Club Norte Indoor',
      city: 'A Coruña',
      courtLabel: 'Pista Central 1',
      dateIso: getRelativeIsoDate(5),
      timeHm: '19:00',
      durationMinutes: 90,
      priceTotal: 36,
      status: 'Confirmada',
      accessPin: '7412#',
    },
  ],
  walletTransactions: [
    {
      id: 'wt-06',
      dateIso: getRelativeIsoDate(-1),
      title: 'Devolución por cambio de pista',
      clubName: 'Club Norte Indoor',
      category: 'devolucion',
      amount: 4.5,
    },
    {
      id: 'wt-05',
      dateIso: getRelativeIsoDate(-2),
      title: 'Parte de pista (4 jugadores)',
      clubName: 'Club Norte Indoor',
      category: 'reserva',
      amount: -9.0,
    },
    {
      id: 'wt-04',
      dateIso: getRelativeIsoDate(-5),
      title: 'Inscripción Open de Temporada',
      clubName: 'Club Norte Indoor',
      category: 'torneo',
      amount: -24.0,
    },
    {
      id: 'wt-03',
      dateIso: getRelativeIsoDate(-8),
      title: 'Parte de pista panorámica',
      clubName: 'Ría Sport Center',
      category: 'reserva',
      amount: -8.5,
    },
    {
      id: 'wt-02',
      dateIso: getRelativeIsoDate(-12),
      title: 'Parte de pista indoor',
      clubName: 'Atlantic Pádel Club',
      category: 'reserva',
      amount: -7.5,
    },
    {
      id: 'wt-01',
      dateIso: getRelativeIsoDate(-21),
      title: 'Recarga de saldo con tarjeta',
      category: 'recarga',
      amount: 80.0,
    },
  ],
  weeklyGoalSessions: 3,
  notificationsEnabled: true,
  reminderHoursBefore: 2,
  seedDate: getTodayIso(),
};

export const AVAILABLE_MULTI_CLUB_SLOTS: PlayerAvailableSlot[] = [
  {
    id: 'slot-01',
    clubName: 'Club Norte Indoor',
    city: 'A Coruña',
    courtLabel: 'Pista 2 · Cristal',
    surface: 'Indoor',
    dateIso: getRelativeIsoDate(1),
    timeHm: '20:30',
    durationMinutes: 90,
    priceTotal: 36,
  },
  {
    id: 'slot-02',
    clubName: 'Atlantic Pádel Club',
    city: 'A Coruña',
    courtLabel: 'Pista 4 · Panorámica',
    surface: 'Indoor',
    dateIso: getRelativeIsoDate(2),
    timeHm: '11:00',
    durationMinutes: 90,
    priceTotal: 32,
  },
  {
    id: 'slot-03',
    clubName: 'Ría Sport Center',
    city: 'Oleiros',
    courtLabel: 'Pista 1 · Exterior',
    surface: 'Outdoor',
    dateIso: getRelativeIsoDate(2),
    timeHm: '17:30',
    durationMinutes: 90,
    priceTotal: 24,
  },
  {
    id: 'slot-04',
    clubName: 'Complejo O Burgo',
    city: 'Culleredo',
    courtLabel: 'Pista 3 · Cristal',
    surface: 'Indoor',
    dateIso: getRelativeIsoDate(4),
    timeHm: '18:00',
    durationMinutes: 60,
    priceTotal: 22,
  },
];

const STORAGE_KEY = 'setmio_player_demo_state_v2';

export function getTrainingDrillDurationTotal(training: PlayerTrainingItem): number {
  return training.drills.reduce(
    (sum, drill) => sum + (Number.isFinite(drill.durationMinutes) ? (drill.durationMinutes as number) : 0),
    0
  );
}

function hydrateTrainingItem(raw: PlayerTrainingItem): PlayerTrainingItem {
  const seed = INITIAL_PLAYER_STATE.trainings.find((t) => t.id === raw.id);
  const rawDrills = Array.isArray(raw.drills) ? raw.drills : [];
  const totalDuration = Number.isFinite(raw.durationMinutes) && raw.durationMinutes > 0
    ? raw.durationMinutes
    : seed?.durationMinutes ?? 60;

  let drills: PlayerTrainingDrill[];
  if (rawDrills.length === 0) {
    drills = seed ? seed.drills.map((d) => ({ ...d })) : [];
  } else {
    drills = rawDrills.map((d) => {
      const seedDrill = seed?.drills.find((sd) => sd.id === d.id);
      const parsedMin = d.label.match(/\((\d+)\s*min\)\s*$/i);
      const cleanLabel = parsedMin ? d.label.replace(/\s*\(\d+\s*min\)\s*$/i, '').trim() : d.label;
      const inferredMin =
        Number.isFinite(d.durationMinutes) && (d.durationMinutes as number) > 0
          ? (d.durationMinutes as number)
          : seedDrill?.durationMinutes ?? (parsedMin ? Number(parsedMin[1]) : undefined);
      return {
        ...d,
        label: cleanLabel,
        durationMinutes: inferredMin,
      };
    });

    const missingAny = drills.some((d) => !d.durationMinutes || d.durationMinutes <= 0);
    const currentSum = drills.reduce((s, d) => s + (d.durationMinutes || 0), 0);
    if (missingAny || currentSum !== totalDuration) {
      const base = Math.floor(totalDuration / drills.length);
      let rem = totalDuration - base * drills.length;
      drills = drills.map((d) => {
        const extra = rem > 0 ? 1 : 0;
        if (rem > 0) rem -= 1;
        return { ...d, durationMinutes: base + extra };
      });
    }
  }

  return {
    ...raw,
    durationMinutes: totalDuration,
    attendanceConfirmed:
      typeof raw.attendanceConfirmed === 'boolean'
        ? raw.attendanceConfirmed
        : raw.status === 'completed',
    objective:
      raw.objective ||
      seed?.objective ||
      `Consolidar ${raw.focus.toLowerCase()} y toma de decisiones en pista.`,
    partners:
      Array.isArray(raw.partners) && raw.partners.length > 0
        ? raw.partners
        : seed?.partners || [],
    coachNote: raw.coachNote || seed?.coachNote || raw.notes,
    drills,
  };
}

export interface TrainingFocusProgress {
  focus: PlayerTrainingItem['focus'];
  sessions: number;
  completedSessions: number;
  completedDrills: number;
  totalDrills: number;
  pct: number;
}

export interface DerivedTrainingSummary {
  total: number;
  completed: number;
  scheduled: number;
  missed: number;
  confirmed: number;
  closed: number;
  attendancePct: number;
  completedDrills: number;
  totalDrills: number;
  technicalProgressPct: number;
  focusBreakdown: TrainingFocusProgress[];
}

export function deriveTrainingSummary(trainings: PlayerTrainingItem[]): DerivedTrainingSummary {
  const total = trainings.length;
  const completed = trainings.filter((t) => t.status === 'completed').length;
  const scheduled = trainings.filter((t) => t.status === 'scheduled').length;
  const missed = trainings.filter((t) => t.status === 'missed').length;
  const confirmed = trainings.filter(
    (t) => t.status === 'scheduled' && Boolean(t.attendanceConfirmed)
  ).length;
  const closed = completed + missed;
  const attendancePct = closed > 0 ? Math.round((completed / closed) * 100) : 0;

  let completedDrills = 0;
  let totalDrills = 0;
  const focusMap = new Map<
    PlayerTrainingItem['focus'],
    { sessions: number; completedSessions: number; completedDrills: number; totalDrills: number }
  >();

  for (const t of trainings) {
    const done = t.drills.filter((d) => d.done).length;
    const all = t.drills.length;
    completedDrills += done;
    totalDrills += all;

    const prev = focusMap.get(t.focus) || {
      sessions: 0,
      completedSessions: 0,
      completedDrills: 0,
      totalDrills: 0,
    };
    focusMap.set(t.focus, {
      sessions: prev.sessions + 1,
      completedSessions: prev.completedSessions + (t.status === 'completed' ? 1 : 0),
      completedDrills: prev.completedDrills + done,
      totalDrills: prev.totalDrills + all,
    });
  }

  const technicalProgressPct =
    totalDrills > 0 ? Math.round((completedDrills / totalDrills) * 100) : 0;

  const focusOrder: PlayerTrainingItem['focus'][] = ['Táctica', 'Técnica', 'Remate', 'Físico'];
  const focusBreakdown: TrainingFocusProgress[] = focusOrder
    .filter((f) => focusMap.has(f))
    .map((focus) => {
      const agg = focusMap.get(focus)!;
      return {
        focus,
        ...agg,
        pct: agg.totalDrills > 0 ? Math.round((agg.completedDrills / agg.totalDrills) * 100) : 0,
      };
    });

  return {
    total,
    completed,
    scheduled,
    missed,
    confirmed,
    closed,
    attendancePct,
    completedDrills,
    totalDrills,
    technicalProgressPct,
    focusBreakdown,
  };
}

export function loadSetmioPlayerState(): SetmioPlayerState {
  if (typeof window === 'undefined') return INITIAL_PLAYER_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PLAYER_STATE;
    const parsed = JSON.parse(raw) as Partial<SetmioPlayerState>;
    const todayIso = getTodayIso();
    if (
      !parsed ||
      !Array.isArray(parsed.matches) ||
      !Array.isArray(parsed.trainings) ||
      parsed.seedDate !== todayIso
    ) {
      return INITIAL_PLAYER_STATE;
    }
    return {
      ...INITIAL_PLAYER_STATE,
      ...parsed,
      seedDate: todayIso,
      profile: {
        ...INITIAL_PLAYER_PROFILE,
        ...(parsed.profile || {}),
        clubs: Array.isArray(parsed.profile?.clubs)
          ? parsed.profile.clubs
          : INITIAL_PLAYER_PROFILE.clubs,
      },
      privacy: {
        ...INITIAL_PLAYER_PRIVACY,
        ...(parsed.privacy || {}),
      },
      matches: parsed.matches,
      trainings: parsed.trainings.map((t) => {
        const hydrated = hydrateTrainingItem(t);
        return { ...hydrated, status: resolvePlayerTrainingStatus(hydrated) };
      }),
      insights: Array.isArray(parsed.insights) ? parsed.insights : INITIAL_PLAYER_STATE.insights,
      partners: Array.isArray(parsed.partners) ? parsed.partners : INITIAL_PLAYER_STATE.partners,
      tournaments: (Array.isArray(parsed.tournaments) ? parsed.tournaments : INITIAL_PLAYER_STATE.tournaments).map(
        (tr) => ({ ...tr, status: resolvePlayerTournamentStatus(tr) })
      ),
      reservations: Array.isArray(parsed.reservations) ? parsed.reservations : INITIAL_PLAYER_STATE.reservations,
      walletTransactions: Array.isArray(parsed.walletTransactions)
        ? parsed.walletTransactions
        : INITIAL_PLAYER_STATE.walletTransactions,
    };
  } catch {
    return INITIAL_PLAYER_STATE;
  }
}

export function saveSetmioPlayerState(state: SetmioPlayerState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues
  }
}

export function resetSetmioPlayerState(): SetmioPlayerState {
  saveSetmioPlayerState(INITIAL_PLAYER_STATE);
  return INITIAL_PLAYER_STATE;
}

export function formatLevelEs(level: number): string {
  return (Math.round(level * 100) / 100).toFixed(2).replace('.', ',');
}

export function formatDecimalEs(value: number, decimals = 1): string {
  const factor = Math.pow(10, decimals);
  return (Math.round(value * factor) / factor).toFixed(decimals).replace('.', ',');
}

export function formatEuroEs(amount: number, showPlus = false): string {
  const rounded = Math.round(amount * 100) / 100;
  const sign = rounded < 0 ? '−' : showPlus && rounded > 0 ? '+' : '';
  const absFormatted = Math.abs(rounded).toFixed(2).replace('.', ',');
  return `${sign}${absFormatted} €`;
}

export interface DerivedWalletSummary {
  balance: number;
  totalIn: number;
  totalOut: number;
  sortedTransactions: PlayerWalletTransaction[];
}

/**
 * Single source of truth for wallet balance and totals:
 * balance is ALWAYS computed strictly as the sum of walletTransactions.
 */
export function deriveWalletSummary(
  transactions: PlayerWalletTransaction[]
): DerivedWalletSummary {
  const sortedTransactions = [...transactions].sort((a, b) => {
    const byDate = b.dateIso.localeCompare(a.dateIso);
    if (byDate !== 0) return byDate;
    return b.id.localeCompare(a.id);
  });
  let totalInCents = 0;
  let totalOutCents = 0;
  for (const tx of sortedTransactions) {
    const cents = Math.round((Number.isFinite(tx.amount) ? tx.amount : 0) * 100);
    if (cents >= 0) totalInCents += cents;
    else totalOutCents += Math.abs(cents);
  }
  const balance = (totalInCents - totalOutCents) / 100;
  return {
    balance,
    totalIn: totalInCents / 100,
    totalOut: totalOutCents / 100,
    sortedTransactions,
  };
}

export function formatShortDateEs(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return isoDate;
  const [y, m, d] = parts;
  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  return `${d} ${months[(m - 1 + 12) % 12]}`;
}

export function formatLongDateEs(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return isoDate;
  const [y, m, d] = parts;
  const months = [
    'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
    'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
  ];
  return `${d} de ${months[(m - 1 + 12) % 12]} de ${y}`;
}

export type AnalysisPeriodId = 'all' | '30d' | '14d' | 'this_month' | 'prev_month';

export interface AnalysisFilterState {
  period: AnalysisPeriodId;
  result: 'all' | 'win' | 'loss';
  surface: 'all' | PlayerMatchItem['surface'];
  format: 'all' | PlayerMatchItem['format'];
  partner: string; // 'all' or exact partnerName
}

export const DEFAULT_ANALYSIS_FILTERS: AnalysisFilterState = {
  period: 'all',
  result: 'all',
  surface: 'all',
  format: 'all',
  partner: 'all',
};

export const ANALYSIS_PERIOD_OPTIONS: Array<{ id: AnalysisPeriodId; label: string }> = [
  { id: 'all', label: 'Todo el historial' },
  { id: '30d', label: 'Últimos 30 días' },
  { id: '14d', label: 'Últimos 14 días' },
  { id: 'this_month', label: getRelativeMonthMeta(0).labelEs },
  { id: 'prev_month', label: getRelativeMonthMeta(-1).labelEs },
];

const ANALYSIS_FILTERS_KEY = 'setmio_player_analysis_filters_v1';

export function loadAnalysisFilters(): AnalysisFilterState {
  if (typeof window === 'undefined') return DEFAULT_ANALYSIS_FILTERS;
  try {
    const raw = window.localStorage.getItem(ANALYSIS_FILTERS_KEY);
    if (!raw) return DEFAULT_ANALYSIS_FILTERS;
    const parsed = JSON.parse(raw) as Partial<AnalysisFilterState>;
    const validPeriods: AnalysisPeriodId[] = ['all', '30d', '14d', 'this_month', 'prev_month'];
    return {
      period: parsed.period && validPeriods.includes(parsed.period) ? parsed.period : 'all',
      result:
        parsed.result === 'win' || parsed.result === 'loss' ? parsed.result : 'all',
      surface:
        parsed.surface === 'Indoor Cristal' || parsed.surface === 'Outdoor Panorámica'
          ? parsed.surface
          : 'all',
      format:
        parsed.format === 'Competitivo' ||
        parsed.format === 'Amistoso' ||
        parsed.format === 'Torneo'
          ? parsed.format
          : 'all',
      partner: typeof parsed.partner === 'string' && parsed.partner.trim() ? parsed.partner : 'all',
    };
  } catch {
    return DEFAULT_ANALYSIS_FILTERS;
  }
}

export function saveAnalysisFilters(filters: AnalysisFilterState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ANALYSIS_FILTERS_KEY, JSON.stringify(filters));
  } catch {
    // ignore quota errors
  }
}

export function buildAnalysisQueryString(filters?: AnalysisFilterState): string {
  if (!filters) return '';
  const params = new URLSearchParams();
  if (filters.period !== 'all') params.set('periodo', filters.period);
  if (filters.result !== 'all') params.set('resultado', filters.result);
  if (filters.surface !== 'all') params.set('superficie', filters.surface);
  if (filters.format !== 'all') params.set('modalidad', filters.format);
  if (filters.partner !== 'all') params.set('pareja', filters.partner);
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export function parseAnalysisFiltersFromSearch(search = ''): AnalysisFilterState | null {
  const params = new URLSearchParams(search || '');
  const hasAny =
    params.has('periodo') ||
    params.has('resultado') ||
    params.has('superficie') ||
    params.has('modalidad') ||
    params.has('pareja');
  if (!hasAny) return null;

  const periodParam = params.get('periodo') as AnalysisPeriodId | null;
  const validPeriods: AnalysisPeriodId[] = ['all', '30d', '14d', 'this_month', 'prev_month'];
  const resultParam = params.get('resultado');
  const surfaceParam = params.get('superficie');
  const formatParam = params.get('modalidad');
  const partnerParam = params.get('pareja');

  return {
    period: periodParam && validPeriods.includes(periodParam) ? periodParam : 'all',
    result: resultParam === 'win' || resultParam === 'loss' ? resultParam : 'all',
    surface:
      surfaceParam === 'Indoor Cristal' || surfaceParam === 'Outdoor Panorámica'
        ? surfaceParam
        : 'all',
    format:
      formatParam === 'Competitivo' || formatParam === 'Amistoso' || formatParam === 'Torneo'
        ? formatParam
        : 'all',
    partner: partnerParam && partnerParam.trim() ? partnerParam : 'all',
  };
}

export function getAnalysisPeriodLabel(period: AnalysisPeriodId): string {
  return ANALYSIS_PERIOD_OPTIONS.find((p) => p.id === period)?.label || 'Todo el historial';
}

function addDaysIso(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return isoDate;
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function filterMatchesForAnalysis(
  matches: PlayerMatchItem[],
  filters: AnalysisFilterState
): PlayerMatchItem[] {
  const sorted = [...matches].sort((a, b) =>
    `${b.dateIso}T${b.timeHm}`.localeCompare(`${a.dateIso}T${a.timeHm}`)
  );
  const anchorIso = sorted[0]?.dateIso || getTodayIso();
  const min30d = addDaysIso(anchorIso, -29);
  const min14d = addDaysIso(anchorIso, -13);
  const thisMonthPrefix = getRelativeMonthMeta(0).isoPrefix;
  const prevMonthPrefix = getRelativeMonthMeta(-1).isoPrefix;

  return sorted.filter((m) => {
    if (filters.period === '30d' && m.dateIso < min30d) return false;
    if (filters.period === '14d' && m.dateIso < min14d) return false;
    if (filters.period === 'this_month' && !m.dateIso.startsWith(thisMonthPrefix)) return false;
    if (filters.period === 'prev_month' && !m.dateIso.startsWith(prevMonthPrefix)) return false;
    if (filters.result !== 'all' && m.result !== filters.result) return false;
    if (filters.surface !== 'all' && m.surface !== filters.surface) return false;
    if (filters.format !== 'all' && m.format !== filters.format) return false;
    if (filters.partner !== 'all' && m.partnerName !== filters.partner) return false;
    return true;
  });
}

export interface AnalysisRecommendation {
  id: string;
  label: string;
  title: string;
  detail: string;
}

export interface DerivedAnalysisData {
  matches: PlayerMatchItem[];
  matchesPlayed: number;
  wins: number;
  losses: number;
  winRatePct: number;
  currentStreakLabel: string;
  currentStreakCount: number;
  currentStreakType: 'win' | 'loss' | 'none';
  startLevel: number;
  endLevel: number;
  levelFormatted: string;
  deltaTotal: number;
  deltaFormatted: string;
  levelEvolutionPoints: LevelEvolutionPoint[];
  avgWinners: number;
  avgErrors: number;
  gpWon: number;
  gpTotal: number;
  goldenPointPct: number;
  partnerStats: Array<{
    partnerName: string;
    partnerId: string | null;
    matches: number;
    wins: number;
    losses: number;
    winRatePct: number;
  }>;
  rivalStats: Array<{
    opponents: string;
    matches: number;
    wins: number;
    losses: number;
    winRatePct: number;
  }>;
  surfaceStats: Array<{
    surface: PlayerMatchItem['surface'];
    matches: number;
    wins: number;
    losses: number;
    winRatePct: number;
    avgErrors: number;
  }>;
  tournamentMatches: PlayerMatchItem[];
  tournamentWins: number;
  tournamentWinRatePct: number;
  recommendations: AnalysisRecommendation[];
}

/**
 * Single consistent derivation engine for Análisis (/app/analisis).
 * Every metric is strictly computed from `visibleMatches`, while keeping each match's
 * true chronological level relative to the full history.
 */
export function deriveAnalysisData(
  allMatches: PlayerMatchItem[],
  visibleMatches: PlayerMatchItem[],
  partners: PlayerPartnerItem[],
  startLabel = 'Base'
): DerivedAnalysisData {
  // True running level per match across full chronological history
  const allChrono = [...allMatches].sort((a, b) =>
    `${a.dateIso}T${a.timeHm}`.localeCompare(`${b.dateIso}T${b.timeHm}`)
  );
  let histRunning: number = SETMIO_PLAYER_PERSONA.baseLevel;
  const levelByMatchId = new Map<string, { before: number; after: number }>();
  for (const m of allChrono) {
    const before = histRunning;
    const after = Math.round((histRunning + (Number.isFinite(m.levelDelta) ? m.levelDelta : 0)) * 100) / 100;
    levelByMatchId.set(m.id, { before, after });
    histRunning = after;
  }

  const sortedVisible = [...visibleMatches].sort((a, b) =>
    `${b.dateIso}T${b.timeHm}`.localeCompare(`${a.dateIso}T${a.timeHm}`)
  );
  const visibleChrono = [...sortedVisible].reverse();

  const matchesPlayed = sortedVisible.length;
  const wins = sortedVisible.filter((m) => m.result === 'win').length;
  const losses = matchesPlayed - wins;
  const winRatePct = matchesPlayed > 0 ? Math.round((wins / matchesPlayed) * 100) : 0;

  // Streak strictly from newest visible matches
  let currentStreakType: 'win' | 'loss' | 'none' = 'none';
  let currentStreakCount = 0;
  if (sortedVisible.length > 0) {
    currentStreakType = sortedVisible[0].result;
    for (const m of sortedVisible) {
      if (m.result === currentStreakType) currentStreakCount += 1;
      else break;
    }
  }
  const currentStreakLabel =
    currentStreakType === 'win'
      ? `Racha: ${currentStreakCount} ${currentStreakCount === 1 ? 'victoria' : 'victorias'}`
      : currentStreakType === 'loss'
      ? `Racha: ${currentStreakCount} ${currentStreakCount === 1 ? 'derrota' : 'derrotas'}`
      : 'Sin racha';

  // Level evolution over visible matches anchored to the real pre-slice level
  const firstMeta = visibleChrono[0] ? levelByMatchId.get(visibleChrono[0].id) : undefined;
  const startLevel = firstMeta ? firstMeta.before : SETMIO_PLAYER_PERSONA.baseLevel;
  let running = startLevel;
  const levelEvolutionPoints: LevelEvolutionPoint[] = [
    {
      id: 'slice-base',
      dateIso: visibleChrono[0]?.dateIso || getRelativeIsoDate(-45),
      dateLabel: startLabel,
      level: running,
      delta: 0,
      isBase: true,
    },
  ];
  let deltaTotal = 0;
  for (const m of visibleChrono) {
    const d = Number.isFinite(m.levelDelta) ? m.levelDelta : 0;
    deltaTotal = Math.round((deltaTotal + d) * 100) / 100;
    running = Math.round((running + d) * 100) / 100;
    levelEvolutionPoints.push({
      id: m.id,
      dateIso: m.dateIso,
      dateLabel: formatShortDateEs(m.dateIso),
      level: running,
      delta: d,
      result: m.result,
    });
  }
  const endLevel = running;
  const deltaFormatted = `${deltaTotal >= 0 ? '+' : ''}${formatLevelEs(deltaTotal)}`;

  const avgWinners =
    matchesPlayed > 0
      ? Math.round((sortedVisible.reduce((a, m) => a + m.winners, 0) / matchesPlayed) * 10) / 10
      : 0;
  const avgErrors =
    matchesPlayed > 0
      ? Math.round((sortedVisible.reduce((a, m) => a + m.unforcedErrors, 0) / matchesPlayed) * 10) / 10
      : 0;
  const gpWon = sortedVisible.reduce((a, m) => a + m.goldenPointsWon, 0);
  const gpTotal = sortedVisible.reduce((a, m) => a + m.goldenPointsTotal, 0);
  const goldenPointPct = gpTotal > 0 ? Math.round((gpWon / gpTotal) * 100) : 0;

  // Partners strictly from visibleMatches
  const partnerMap = new Map<string, { matches: number; wins: number }>();
  for (const m of sortedVisible) {
    const prev = partnerMap.get(m.partnerName) || { matches: 0, wins: 0 };
    partnerMap.set(m.partnerName, {
      matches: prev.matches + 1,
      wins: prev.wins + (m.result === 'win' ? 1 : 0),
    });
  }
  const partnerStats = Array.from(partnerMap.entries())
    .map(([partnerName, agg]) => ({
      partnerName,
      partnerId: partners.find((p) => p.name === partnerName)?.id ?? null,
      matches: agg.matches,
      wins: agg.wins,
      losses: agg.matches - agg.wins,
      winRatePct: agg.matches > 0 ? Math.round((agg.wins / agg.matches) * 100) : 0,
    }))
    .sort((a, b) => b.matches - a.matches || b.winRatePct - a.winRatePct);

  // Rivals strictly from visibleMatches
  const rivalMap = new Map<string, { matches: number; wins: number }>();
  for (const m of sortedVisible) {
    const prev = rivalMap.get(m.opponents) || { matches: 0, wins: 0 };
    rivalMap.set(m.opponents, {
      matches: prev.matches + 1,
      wins: prev.wins + (m.result === 'win' ? 1 : 0),
    });
  }
  const rivalStats = Array.from(rivalMap.entries())
    .map(([opponents, agg]) => ({
      opponents,
      matches: agg.matches,
      wins: agg.wins,
      losses: agg.matches - agg.wins,
      winRatePct: agg.matches > 0 ? Math.round((agg.wins / agg.matches) * 100) : 0,
    }))
    .sort((a, b) => b.matches - a.matches || b.winRatePct - a.winRatePct);

  // Surfaces strictly from visibleMatches
  const surfaceMap = new Map<
    PlayerMatchItem['surface'],
    { matches: number; wins: number; errors: number }
  >();
  for (const m of sortedVisible) {
    const prev = surfaceMap.get(m.surface) || { matches: 0, wins: 0, errors: 0 };
    surfaceMap.set(m.surface, {
      matches: prev.matches + 1,
      wins: prev.wins + (m.result === 'win' ? 1 : 0),
      errors: prev.errors + m.unforcedErrors,
    });
  }
  const surfaceStats = Array.from(surfaceMap.entries()).map(([surface, agg]) => ({
    surface,
    matches: agg.matches,
    wins: agg.wins,
    losses: agg.matches - agg.wins,
    winRatePct: agg.matches > 0 ? Math.round((agg.wins / agg.matches) * 100) : 0,
    avgErrors: agg.matches > 0 ? Math.round((agg.errors / agg.matches) * 10) / 10 : 0,
  }));

  // Tournaments strictly from visibleMatches
  const tournamentMatches = sortedVisible.filter((m) => m.format === 'Torneo');
  const tournamentWins = tournamentMatches.filter((m) => m.result === 'win').length;
  const tournamentWinRatePct =
    tournamentMatches.length > 0
      ? Math.round((tournamentWins / tournamentMatches.length) * 100)
      : 0;

  // Factual short recommendations strictly derived from visible numbers (zero invented text)
  const recommendations: AnalysisRecommendation[] = [];

  if (gpTotal > 0) {
    recommendations.push({
      id: 'rec-gp',
      label: 'Puntos de oro',
      title:
        goldenPointPct >= 55
          ? `Buen cierre en punto de oro (${goldenPointPct}%)`
          : `Margen de mejora en punto de oro (${goldenPointPct}%)`,
      detail: `Has ganado ${gpWon} de ${gpTotal} puntos decisivos en ${matchesPlayed === 1 ? 'el partido visible' : `los ${matchesPlayed} partidos visibles`}.`,
    });
  }

  const indoor = surfaceStats.find((s) => s.surface === 'Indoor Cristal');
  const outdoor = surfaceStats.find((s) => s.surface === 'Outdoor Panorámica');
  if (indoor && outdoor) {
    const moreErrorsSurface =
      outdoor.avgErrors > indoor.avgErrors ? outdoor : indoor.avgErrors > outdoor.avgErrors ? indoor : null;
    if (moreErrorsSurface) {
      const other = moreErrorsSurface === outdoor ? indoor : outdoor;
      recommendations.push({
        id: 'rec-surface',
        label: 'Superficie',
        title: `Más errores en ${moreErrorsSurface.surface === 'Outdoor Panorámica' ? 'exterior' : 'indoor'}`,
        detail: `${formatDecimalEs(moreErrorsSurface.avgErrors)} errores/partido en ${moreErrorsSurface.surface} frente a ${formatDecimalEs(other.avgErrors)} en ${other.surface}.`,
      });
    }
  }

  if (partnerStats.length > 0) {
    const topPartner = [...partnerStats].sort(
      (a, b) => b.winRatePct - a.winRatePct || b.matches - a.matches
    )[0];
    recommendations.push({
      id: 'rec-partner',
      label: 'Pareja',
      title: `Mejor balance con ${topPartner.partnerName}`,
      detail: `${topPartner.wins} ${topPartner.wins === 1 ? 'victoria' : 'victorias'} en ${topPartner.matches} ${topPartner.matches === 1 ? 'partido' : 'partidos'} (${topPartner.winRatePct}%).`,
    });
  }

  if (matchesPlayed > 0 && avgErrors > avgWinners) {
    recommendations.push({
      id: 'rec-ratio',
      label: 'Consistencia',
      title: 'Errores por encima de ganadores',
      detail: `Promedio de ${formatDecimalEs(avgErrors)} errores no forzados frente a ${formatDecimalEs(avgWinners)} winners por partido.`,
    });
  }

  if (tournamentMatches.length > 0) {
    recommendations.push({
      id: 'rec-tournament',
      label: 'Torneos',
      title: `Balance en torneos: ${tournamentWins} de ${tournamentMatches.length}`,
      detail: `${tournamentWinRatePct}% de victorias en los partidos de torneo incluidos en este filtro.`,
    });
  }

  return {
    matches: sortedVisible,
    matchesPlayed,
    wins,
    losses,
    winRatePct,
    currentStreakLabel,
    currentStreakCount,
    currentStreakType,
    startLevel,
    endLevel,
    levelFormatted: formatLevelEs(endLevel),
    deltaTotal,
    deltaFormatted,
    levelEvolutionPoints,
    avgWinners,
    avgErrors,
    gpWon,
    gpTotal,
    goldenPointPct,
    partnerStats,
    rivalStats,
    surfaceStats,
    tournamentMatches,
    tournamentWins,
    tournamentWinRatePct,
    recommendations,
  };
}

/**
 * Single source of truth for EVERY numeric indicator across Inicio, Datos, Entrenamientos, Análisis and Más.
 */
export function derivePlayerStats(state: SetmioPlayerState): DerivedPlayerStats {
  const sortedMatches = [...state.matches].sort((a, b) => {
    const ka = `${a.dateIso}T${a.timeHm}`;
    const kb = `${b.dateIso}T${b.timeHm}`;
    return kb.localeCompare(ka);
  });

  const matchesPlayed = sortedMatches.length;
  const wins = sortedMatches.filter((m) => m.result === 'win').length;
  const losses = matchesPlayed - wins;
  const winRatePct = matchesPlayed > 0 ? Math.round((wins / matchesPlayed) * 100) : 0;

  const totalDelta = sortedMatches.reduce((acc, m) => acc + (Number.isFinite(m.levelDelta) ? m.levelDelta : 0), 0);
  const currentLevel = Math.round((SETMIO_PLAYER_PERSONA.baseLevel + totalDelta) * 100) / 100;
  const recentDelta = Math.round(totalDelta * 100) / 100;
  const recentDeltaFormatted = `${recentDelta >= 0 ? '+' : ''}${formatLevelEs(recentDelta)}`;

  // Streak strictly from newest chronological matches
  let currentStreakType: 'win' | 'loss' | 'none' = 'none';
  let currentStreakCount = 0;
  if (sortedMatches.length > 0) {
    currentStreakType = sortedMatches[0].result;
    for (const m of sortedMatches) {
      if (m.result === currentStreakType) currentStreakCount += 1;
      else break;
    }
  }
  const currentStreakLabel =
    currentStreakType === 'win'
      ? `Racha: ${currentStreakCount} ${currentStreakCount === 1 ? 'victoria' : 'victorias'}`
      : currentStreakType === 'loss'
      ? `Racha: ${currentStreakCount} ${currentStreakCount === 1 ? 'derrota' : 'derrotas'}`
      : 'Sin racha';

  // Trainings & attendance strictly derived from state.trainings
  const trainingsTotal = state.trainings.length;
  const trainingsCompleted = state.trainings.filter((t) => t.status === 'completed').length;
  const trainingsScheduled = state.trainings.filter((t) => t.status === 'scheduled').length;
  const trainingsMissed = state.trainings.filter((t) => t.status === 'missed').length;
  const trainingsConfirmed = state.trainings.filter(
    (t) => t.status === 'scheduled' && Boolean(t.attendanceConfirmed)
  ).length;
  const closedTrainings = trainingsCompleted + trainingsMissed;
  const attendancePct =
    closedTrainings > 0 ? Math.round((trainingsCompleted / closedTrainings) * 100) : 0;

  const matchMinutes = sortedMatches.reduce((acc, m) => acc + m.durationMinutes, 0);
  const trainingMinutes = state.trainings
    .filter((t) => t.status === 'completed')
    .reduce((acc, t) => acc + t.durationMinutes, 0);
  const hoursOnCourt = Math.round(((matchMinutes + trainingMinutes) / 60) * 10) / 10;

  const avgWinners =
    matchesPlayed > 0
      ? Math.round((sortedMatches.reduce((a, m) => a + m.winners, 0) / matchesPlayed) * 10) / 10
      : 0;
  const avgErrors =
    matchesPlayed > 0
      ? Math.round((sortedMatches.reduce((a, m) => a + m.unforcedErrors, 0) / matchesPlayed) * 10) / 10
      : 0;
  const gpWon = sortedMatches.reduce((a, m) => a + m.goldenPointsWon, 0);
  const gpTotal = sortedMatches.reduce((a, m) => a + m.goldenPointsTotal, 0);
  const goldenPointPct = gpTotal > 0 ? Math.round((gpWon / gpTotal) * 100) : 0;

  const nowMs = Date.now();
  // Upcoming trainings strictly in the future / still in progress
  const upcomingTraining =
    [...state.trainings]
      .filter((t) => {
        if (resolvePlayerTrainingStatus(t, nowMs) !== 'scheduled') return false;
        const endMs = parseLocalDateTimeMs(t.dateIso, t.timeHm) + (t.durationMinutes || 60) * 60_000;
        return endMs > nowMs;
      })
      .sort((a, b) => `${a.dateIso}T${a.timeHm}`.localeCompare(`${b.dateIso}T${b.timeHm}`))[0] ||
    null;
  const sevenDaysAgoIso = getRelativeIsoDate(-6);
  const completedThisWeek = state.trainings.filter(
    (t) => resolvePlayerTrainingStatus(t, nowMs) === 'completed' && t.dateIso >= sevenDaysAgoIso
  ).length;

  // Partner stats strictly derived from matches
  const partnerMap = new Map<string, { matches: number; wins: number }>();
  for (const m of sortedMatches) {
    const prev = partnerMap.get(m.partnerName) || { matches: 0, wins: 0 };
    partnerMap.set(m.partnerName, {
      matches: prev.matches + 1,
      wins: prev.wins + (m.result === 'win' ? 1 : 0),
    });
  }
  const partnerStats = Array.from(partnerMap.entries())
    .map(([partnerName, agg]) => {
      const matchedPartner = state.partners.find((p) => p.name === partnerName);
      return {
        partnerName,
        partnerId: matchedPartner?.id ?? null,
        matches: agg.matches,
        wins: agg.wins,
        losses: agg.matches - agg.wins,
        winRatePct: agg.matches > 0 ? Math.round((agg.wins / agg.matches) * 100) : 0,
      };
    })
    .sort((a, b) => b.matches - a.matches || b.winRatePct - a.winRatePct);

  // Evolution timeline by month & exact date points strictly derived from matches
  const chronological = [...sortedMatches].reverse();
  let running = SETMIO_PLAYER_PERSONA.baseLevel;
  const monthAgg = new Map<string, { level: number; wins: number; losses: number }>();
  const levelEvolutionPoints: LevelEvolutionPoint[] = [
    {
      id: 'base',
      dateIso: chronological[0]?.dateIso || getRelativeIsoDate(-45),
      dateLabel: 'Inicio',
      level: running,
      delta: 0,
      isBase: true,
    },
  ];
  const monthLabels: Record<string, string> = {
    '01': 'Ene',
    '02': 'Feb',
    '03': 'Mar',
    '04': 'Abr',
    '05': 'May',
    '06': 'Jun',
    '07': 'Jul',
    '08': 'Ago',
    '09': 'Sep',
    '10': 'Oct',
    '11': 'Nov',
    '12': 'Dic',
  };
  for (const m of chronological) {
    running = Math.round((running + m.levelDelta) * 100) / 100;
    levelEvolutionPoints.push({
      id: m.id,
      dateIso: m.dateIso,
      dateLabel: formatShortDateEs(m.dateIso),
      level: running,
      delta: m.levelDelta,
      result: m.result,
    });
    const key = m.dateIso.slice(5, 7);
    const label = monthLabels[key] || m.dateIso.slice(5, 7);
    const prev = monthAgg.get(label) || { level: running, wins: 0, losses: 0 };
    monthAgg.set(label, {
      level: running,
      wins: prev.wins + (m.result === 'win' ? 1 : 0),
      losses: prev.losses + (m.result === 'loss' ? 1 : 0),
    });
  }
  const monthlyEvolution = Array.from(monthAgg.entries()).map(([month, data]) => ({
    month,
    ...data,
  }));

  return {
    matchesPlayed,
    wins,
    losses,
    winRatePct,
    currentLevel,
    levelFormatted: formatLevelEs(currentLevel),
    recentDelta,
    recentDeltaFormatted,
    currentStreakLabel,
    currentStreakCount,
    currentStreakType,
    trainingsTotal,
    trainingsCompleted,
    trainingsScheduled,
    trainingsMissed,
    trainingsConfirmed,
    attendancePct,
    hoursOnCourt,
    avgWinners,
    avgErrors,
    goldenPointPct,
    completedThisWeek,
    upcomingTraining,
    latestMatch: sortedMatches[0] || null,
    partnerStats,
    monthlyEvolution,
    levelEvolutionPoints,
  };
}

/* ============================================================================
   CANONICAL URL ROUTER (/app/...) — SURVIVES RELOAD & DIRECT ENTRY
   ============================================================================ */

export function parseSetmioPlayerLocation(pathname: string, search = ''): SetmioPlayerRoute {
  const clean = (pathname || '/app').replace(/\/+$/, '') || '/app';
  const params = new URLSearchParams(search || '');
  const fromParam = params.get('from');

  // Legacy player aliases cleanly mapped inside Setmio Player
  const normalized = clean
    .replace(/^\/app\/reservas$/, '/app/mas/reservar')
    .replace(/^\/app\/partidos$/, '/app/datos')
    .replace(/^\/app\/estadisticas$/, '/app/datos')
    .replace(/^\/app\/escuela$/, '/app/entrenamientos')
    .replace(/^\/app\/entrenador$/, '/app/analisis')
    .replace(/^\/app\/favoritos$/, '/app/mas/amigos');

  if (normalized === '/app' || normalized === '/app/inicio') {
    return { kind: 'inicio' };
  }

  // Datos
  if (normalized === '/app/datos') return { kind: 'datos' };
  if (normalized === '/app/datos/editar') return { kind: 'datos_edit' };
  if (normalized === '/app/datos/privacidad') return { kind: 'datos_privacy_edit' };
  if (normalized === '/app/datos/buscar') return { kind: 'datos_search' };
  if (normalized === '/app/datos/registrar') return { kind: 'datos_new' };
  const datosPartnerMatch = normalized.match(/^\/app\/datos\/companeros\/([^/]+)$/);
  if (datosPartnerMatch) {
    return {
      kind: 'partner_detail',
      id: decodeURIComponent(datosPartnerMatch[1]),
      from: 'datos',
    };
  }
  const matchMatch = normalized.match(/^\/app\/datos\/partidos\/([^/]+)$/);
  if (matchMatch) {
    return {
      kind: 'match_detail',
      id: decodeURIComponent(matchMatch[1]),
      from:
        fromParam === 'inicio' || fromParam === 'analisis' ? fromParam : 'datos',
    };
  }

  // Entrenamientos
  if (normalized === '/app/entrenamientos') return { kind: 'entrenamientos' };
  if (normalized === '/app/entrenamientos/buscar') return { kind: 'entrenamientos_search' };
  if (normalized === '/app/entrenamientos/nuevo') return { kind: 'entrenamientos_new' };
  const trainMatch = normalized.match(/^\/app\/entrenamientos\/([^/]+)$/);
  if (trainMatch) {
    return {
      kind: 'training_detail',
      id: decodeURIComponent(trainMatch[1]),
      from: fromParam === 'inicio' ? 'inicio' : 'entrenamientos',
    };
  }

  // Análisis
  if (normalized === '/app/analisis') {
    const urlFilters = parseAnalysisFiltersFromSearch(search);
    return urlFilters ? { kind: 'analisis', filters: urlFilters } : { kind: 'analisis' };
  }
  if (normalized === '/app/analisis/filtros') return { kind: 'analisis_filters' };
  if (normalized === '/app/analisis/buscar') return { kind: 'analisis_search' };
  const partnerMatch = normalized.match(/^\/app\/analisis\/parejas\/([^/]+)$/);
  if (partnerMatch) {
    return {
      kind: 'partner_detail',
      id: decodeURIComponent(partnerMatch[1]),
      from:
        fromParam === 'inicio' || fromParam === 'amigos' || fromParam === 'datos'
          ? fromParam
          : 'analisis',
    };
  }
  const insightMatch = normalized.match(/^\/app\/analisis\/([^/]+)$/);
  if (insightMatch) {
    return {
      kind: 'insight_detail',
      id: decodeURIComponent(insightMatch[1]),
      from: fromParam === 'inicio' ? 'inicio' : 'analisis',
    };
  }

  // Más & secondary pages
  if (normalized === '/app/mas') return { kind: 'mas' };
  if (normalized === '/app/mas/reservar') return { kind: 'reservar' };
  if (normalized === '/app/mas/reservas') return { kind: 'mis_reservas' };
  if (normalized === '/app/mas/monedero') return { kind: 'monedero' };
  if (normalized === '/app/mas/ayuda') return { kind: 'ayuda' };
  if (normalized === '/app/mas/amigos') return { kind: 'amigos' };
  if (normalized === '/app/mas/torneos') return { kind: 'torneos' };
  const torMatch = normalized.match(/^\/app\/mas\/torneos\/([^/]+)$/);
  if (torMatch) {
    return { kind: 'torneo_detail', id: decodeURIComponent(torMatch[1]) };
  }
  if (normalized === '/app/mas/perfil') return { kind: 'perfil' };
  if (normalized === '/app/mas/notificaciones') return { kind: 'notificaciones' };
  if (normalized === '/app/mas/ajustes') return { kind: 'ajustes' };

  return { kind: 'inicio' };
}

export function buildSetmioPlayerUrl(route: SetmioPlayerRoute): string {
  switch (route.kind) {
    case 'inicio':
      return '/app';
    case 'datos':
      return '/app/datos';
    case 'datos_edit':
      return '/app/datos/editar';
    case 'datos_privacy_edit':
      return '/app/datos/privacidad';
    case 'datos_search':
      return '/app/datos/buscar';
    case 'datos_new':
      return '/app/datos/registrar';
    case 'match_detail':
      return `/app/datos/partidos/${encodeURIComponent(route.id)}${
        route.from && route.from !== 'datos' ? `?from=${route.from}` : ''
      }`;
    case 'entrenamientos':
      return '/app/entrenamientos';
    case 'entrenamientos_search':
      return '/app/entrenamientos/buscar';
    case 'entrenamientos_new':
      return '/app/entrenamientos/nuevo';
    case 'training_detail':
      return `/app/entrenamientos/${encodeURIComponent(route.id)}${
        route.from === 'inicio' ? '?from=inicio' : ''
      }`;
    case 'analisis':
      return `/app/analisis${buildAnalysisQueryString(route.filters)}`;
    case 'analisis_filters':
      return '/app/analisis/filtros';
    case 'analisis_search':
      return '/app/analisis/buscar';
    case 'insight_detail':
      return `/app/analisis/${encodeURIComponent(route.id)}${
        route.from === 'inicio' ? '?from=inicio' : ''
      }`;
    case 'partner_detail':
      if (route.from === 'datos') {
        return `/app/datos/companeros/${encodeURIComponent(route.id)}`;
      }
      return `/app/analisis/parejas/${encodeURIComponent(route.id)}${
        route.from && route.from !== 'analisis' ? `?from=${route.from}` : ''
      }`;
    case 'mas':
      return '/app/mas';
    case 'reservar':
      return '/app/mas/reservar';
    case 'mis_reservas':
      return '/app/mas/reservas';
    case 'monedero':
      return '/app/mas/monedero';
    case 'ayuda':
      return '/app/mas/ayuda';
    case 'amigos':
      return '/app/mas/amigos';
    case 'torneos':
      return '/app/mas/torneos';
    case 'torneo_detail':
      return `/app/mas/torneos/${encodeURIComponent(route.id)}`;
    case 'perfil':
      return '/app/mas/perfil';
    case 'notificaciones':
      return '/app/mas/notificaciones';
    case 'ajustes':
      return '/app/mas/ajustes';
  }
}

export function getPrimaryTabForRoute(route: SetmioPlayerRoute): SetmioPlayerPrimaryTab {
  switch (route.kind) {
    case 'inicio':
      return 'inicio';
    case 'datos':
    case 'datos_edit':
    case 'datos_privacy_edit':
    case 'datos_search':
    case 'datos_new':
    case 'match_detail':
      return 'datos';
    case 'entrenamientos':
    case 'entrenamientos_search':
    case 'entrenamientos_new':
    case 'training_detail':
      return 'entrenamientos';
    case 'analisis':
    case 'analisis_filters':
    case 'analisis_search':
    case 'insight_detail':
      return 'analisis';
    case 'partner_detail':
      return route.from === 'datos' ? 'datos' : 'analisis';
    default:
      return 'mas';
  }
}

export function isPrincipalPlayerRoute(route: SetmioPlayerRoute): boolean {
  return (
    route.kind === 'inicio' ||
    route.kind === 'datos' ||
    route.kind === 'entrenamientos' ||
    route.kind === 'analisis' ||
    route.kind === 'mas'
  );
}
