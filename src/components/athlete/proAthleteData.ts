import { getRelativeIsoDate, getTodayIso } from '../../lib/format';

export type AthleteNavTab = 'home' | 'calendar' | 'results' | 'sponsors' | 'more';

export type AthleteRoute =
  | { view: 'home' }
  | { view: 'calendar' }
  | { view: 'new_event' }
  | { view: 'event_detail'; id: string }
  | { view: 'edit_event'; id: string }
  | { view: 'results' }
  | { view: 'new_result' }
  | { view: 'result_detail'; id: string }
  | { view: 'sponsors' }
  | { view: 'new_sponsor' }
  | { view: 'sponsor_detail'; id: string }
  | { view: 'more' }
  | { view: 'profile' }
  | { view: 'team' }
  | { view: 'web' };

export type AthleteEventType = 'tournament' | 'training' | 'exhibition';
export type AthleteEventStatus = 'upcoming' | 'completed' | 'canceled';

export interface AthleteCalendarEvent {
  id: string;
  title: string;
  type: AthleteEventType;
  status: AthleteEventStatus;
  startDate: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  time?: string; // HH:mm
  city: string;
  venue: string;
  category?: string;
  partner?: string;
  goal?: string;
  notes?: string;
}

export interface AthleteMatchResult {
  id: string;
  tournamentName: string;
  round: string;
  date: string; // YYYY-MM-DD
  city: string;
  partner: string;
  opponents: string;
  score: string;
  outcome: 'win' | 'loss';
  rankingPoints: number;
  notes?: string;
}

export type SponsorStatus = 'active' | 'negotiation' | 'completed';

export interface AthleteSponsor {
  id: string;
  brand: string;
  category: string;
  status: SponsorStatus;
  annualValue: number;
  renewalDate: string; // YYYY-MM-DD
  contactName: string;
  contactEmail: string;
  deliverables: string;
  nextMilestone?: string;
  notes?: string;
}

export interface AthleteTeamMember {
  id: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  location: string;
  focus: string;
}

export interface AthleteProfile {
  name: string;
  tagline: string;
  fipRanking: number;
  premierRanking: number;
  titlesCareer: number;
  position: string;
  dominantHand: 'Diestro' | 'Zurdo';
  racketModel: string;
  partnerName: string;
  homeBase: string;
  email: string;
  phone: string;
  bio: string;
}

export interface AthleteWebConfig {
  hostname: string;
  heroTitle: string;
  heroSubtitle: string;
  badgeText: string;
  showRanking: boolean;
  showCalendar: boolean;
  showSponsors: boolean;
  pressGreeting: string;
}

export interface ProAthleteState {
  events: AthleteCalendarEvent[];
  results: AthleteMatchResult[];
  sponsors: AthleteSponsor[];
  team: AthleteTeamMember[];
  profile: AthleteProfile;
  webConfig: AthleteWebConfig;
}

export const PRO_ATHLETE_STORAGE_KEY = 'setmio_pro_athlete_v1';

export const ATHLETE_ROUTE_TITLES: Record<AthleteRoute['view'], string> = {
  home: 'Inicio',
  calendar: 'Calendario',
  new_event: 'Nuevo evento',
  event_detail: 'Detalle del evento',
  edit_event: 'Editar evento',
  results: 'Resultados',
  new_result: 'Nuevo resultado',
  result_detail: 'Detalle de resultado',
  sponsors: 'Patrocinadores',
  new_sponsor: 'Nuevo patrocinador',
  sponsor_detail: 'Detalle de acuerdo',
  more: 'Más',
  profile: 'Perfil deportivo',
  team: 'Equipo técnico',
  web: 'Web marca blanca',
};

function stripBasePrefix(pathname: string): string {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const match = clean.match(/^(?:\/(?:club|p)\/[^/]+)?\/(?:gestion|admin|atleta)(?:\/(.*))?$/);
  if (match) return match[1] ? `/${match[1]}` : '/';
  return '/';
}

export function resolveAthleteBasePath(pathname: string, slug: string): string {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean.startsWith('/p/')) return `/p/${slug}/gestion`;
  return `/club/${slug}/gestion`;
}

export function resolveAthleteRoute(pathname: string): AthleteRoute {
  const sub = stripBasePrefix(pathname);
  const parts = sub.split('/').filter(Boolean).map((p) => {
    try {
      return decodeURIComponent(p);
    } catch {
      return p;
    }
  });
  if (parts.length === 0) return { view: 'home' };
  const [first, second, third] = parts;

  if (first === 'calendario' || first === 'torneos') {
    if (!second) return { view: 'calendar' };
    if (second === 'nuevo') return { view: 'new_event' };
    if (third === 'editar') return { view: 'edit_event', id: second };
    return { view: 'event_detail', id: second };
  }
  if (first === 'resultados') {
    if (!second) return { view: 'results' };
    if (second === 'nuevo') return { view: 'new_result' };
    return { view: 'result_detail', id: second };
  }
  if (first === 'patrocinadores') {
    if (!second) return { view: 'sponsors' };
    if (second === 'nuevo') return { view: 'new_sponsor' };
    return { view: 'sponsor_detail', id: second };
  }
  if (first === 'mas') return { view: 'more' };
  if (first === 'perfil') return { view: 'profile' };
  if (first === 'equipo') return { view: 'team' };
  if (first === 'web') return { view: 'web' };

  return { view: 'home' };
}

export function buildAthletePath(basePath: string, route: AthleteRoute): string {
  const clean = basePath.replace(/\/+$/, '');
  switch (route.view) {
    case 'home':
      return clean;
    case 'calendar':
      return `${clean}/calendario`;
    case 'new_event':
      return `${clean}/calendario/nuevo`;
    case 'event_detail':
      return `${clean}/calendario/${encodeURIComponent(route.id)}`;
    case 'edit_event':
      return `${clean}/calendario/${encodeURIComponent(route.id)}/editar`;
    case 'results':
      return `${clean}/resultados`;
    case 'new_result':
      return `${clean}/resultados/nuevo`;
    case 'result_detail':
      return `${clean}/resultados/${encodeURIComponent(route.id)}`;
    case 'sponsors':
      return `${clean}/patrocinadores`;
    case 'new_sponsor':
      return `${clean}/patrocinadores/nuevo`;
    case 'sponsor_detail':
      return `${clean}/patrocinadores/${encodeURIComponent(route.id)}`;
    case 'more':
      return `${clean}/mas`;
    case 'profile':
      return `${clean}/perfil`;
    case 'team':
      return `${clean}/equipo`;
    case 'web':
      return `${clean}/web`;
  }
}

export function getAthleteActiveTab(route: AthleteRoute): AthleteNavTab {
  switch (route.view) {
    case 'home':
      return 'home';
    case 'calendar':
    case 'new_event':
    case 'event_detail':
    case 'edit_event':
      return 'calendar';
    case 'results':
    case 'new_result':
    case 'result_detail':
      return 'results';
    case 'sponsors':
    case 'new_sponsor':
    case 'sponsor_detail':
      return 'sponsors';
    case 'more':
    case 'profile':
    case 'team':
    case 'web':
      return 'more';
  }
}

export function createInitialProAthleteState(): ProAthleteState {
  return {
    events: [
      {
        id: 'ath-ev-1',
        title: 'Bloque físico y víbora de ataque',
        type: 'training',
        status: 'upcoming',
        startDate: getRelativeIsoDate(2),
        time: '10:30',
        city: 'Madrid',
        venue: 'Centro de Alto Rendimiento Sur',
        goal: 'Aumentar velocidad de salida de piernas en transiciones ofensivas.',
        notes: 'Sesión doble con preparador físico antes del viaje a Milán.',
      },
      {
        id: 'ath-ev-2',
        title: 'FIP Platinum Milano',
        type: 'tournament',
        status: 'upcoming',
        startDate: getRelativeIsoDate(12),
        endDate: getRelativeIsoDate(17),
        city: 'Milán, Italia',
        venue: 'Allianz Cloud Arena',
        category: 'FIP Platinum · Cuadro principal',
        partner: 'Juan Tello Jr.',
        goal: 'Alcanzar semifinales y consolidar posición Top 16.',
        notes: 'Vuelo reservado dos días antes para adaptación a pista indoor.',
      },
      {
        id: 'ath-ev-3',
        title: 'Exhibición benéfica Vigo Pro',
        type: 'exhibition',
        status: 'upcoming',
        startDate: getRelativeIsoDate(26),
        time: '19:00',
        city: 'Vigo',
        venue: 'Pabellón As Travesas',
        partner: 'Juan Tello Jr.',
        goal: 'Activación presencial con Bullpadel y Audi Galicia.',
      },
      {
        id: 'ath-ev-4',
        title: 'Premier Padel P2 Lisboa',
        type: 'tournament',
        status: 'upcoming',
        startDate: getRelativeIsoDate(38),
        endDate: getRelativeIsoDate(44),
        city: 'Lisboa, Portugal',
        venue: 'MEO Arena Indoor',
        category: 'Premier Padel P2',
        partner: 'Juan Tello Jr.',
        goal: 'Llegar a cuartos de final y sumar puntos para el ranking race.',
      },
      {
        id: 'ath-ev-5',
        title: 'Sesión táctica con pareja',
        type: 'training',
        status: 'upcoming',
        startDate: getRelativeIsoDate(5),
        time: '17:00',
        city: 'Madrid',
        venue: 'Pista cubierta técnica Norte',
        partner: 'Juan Tello Jr.',
        goal: 'Ajustes de cobertura central y resto agresivo al paralelo.',
      },
      {
        id: 'ath-ev-6',
        title: 'Premier Padel P1 Málaga',
        type: 'tournament',
        status: 'completed',
        startDate: getRelativeIsoDate(-20),
        endDate: getRelativeIsoDate(-14),
        city: 'Málaga',
        venue: 'Palacio Martín Carpena',
        category: 'Premier Padel P1',
        partner: 'Juan Tello Jr.',
        goal: 'Superar octavos de final.',
      },
    ],
    results: [
      {
        id: 'res-1',
        tournamentName: 'Premier Padel P1 Málaga',
        round: 'Cuartos de final',
        date: getRelativeIsoDate(-15),
        city: 'Málaga',
        partner: 'Juan Tello Jr.',
        opponents: 'G. Alonso / M. Garrido',
        score: '6-7, 7-5, 4-6',
        outcome: 'loss',
        rankingPoints: 180,
        notes: 'Muy alto nivel en el segundo set; ajustar selección de globo en tie-break.',
      },
      {
        id: 'res-2',
        tournamentName: 'Premier Padel P1 Málaga',
        round: 'Octavos de final',
        date: getRelativeIsoDate(-16),
        city: 'Málaga',
        partner: 'Juan Tello Jr.',
        opponents: 'L. Bergamini / V. Ruiz',
        score: '6-4, 6-3',
        outcome: 'win',
        rankingPoints: 90,
        notes: 'Dominio claro en el resto y buena consistencia de bandeja.',
      },
      {
        id: 'res-3',
        tournamentName: 'FIP Gold Oporto',
        round: 'Final',
        date: getRelativeIsoDate(-38),
        city: 'Oporto',
        partner: 'Juan Tello Jr.',
        opponents: 'J. Leal / P. Cardona',
        score: '7-5, 6-4',
        outcome: 'win',
        rankingPoints: 250,
        notes: 'Título en pista rápida con 82 % de primeros servicios ganados.',
      },
      {
        id: 'res-4',
        tournamentName: 'FIP Gold Oporto',
        round: 'Semifinal',
        date: getRelativeIsoDate(-39),
        city: 'Oporto',
        partner: 'Juan Tello Jr.',
        opponents: 'F. Chingotto / D. Brea',
        score: '4-6, 7-6, 6-3',
        outcome: 'win',
        rankingPoints: 140,
      },
      {
        id: 'res-5',
        tournamentName: 'Premier Padel P2 Valladolid',
        round: 'Octavos de final',
        date: getRelativeIsoDate(-56),
        city: 'Valladolid',
        partner: 'Juan Tello Jr.',
        opponents: 'A. Ruiz / M. Arroyo',
        score: '5-7, 6-7',
        outcome: 'loss',
        rankingPoints: 90,
      },
    ],
    sponsors: [
      {
        id: 'asp-1',
        brand: 'Bullpadel',
        category: 'Pala y equipamiento oficial',
        status: 'active',
        annualValue: 85000,
        renewalDate: getRelativeIsoDate(210),
        contactName: 'Sofía Herrera',
        contactEmail: 'pro@bullpadel.example',
        deliverables: 'Uso de Vertex Custom, 2 clínicas anuales y contenido en redes.',
        nextMilestone: 'Presentación de nueva pala en Milán',
      },
      {
        id: 'asp-2',
        brand: 'Red Bull',
        category: 'Rendimiento e hidratación',
        status: 'active',
        annualValue: 55000,
        renewalDate: getRelativeIsoDate(160),
        contactName: 'Marco Vidal',
        contactEmail: 'athletes@redbull.example',
        deliverables: 'Presencia en gorra, sesión documental y eventos de marca.',
        nextMilestone: 'Rodaje de pretemporada en Madrid',
      },
      {
        id: 'asp-3',
        brand: 'Audi Galicia',
        category: 'Automoción oficial',
        status: 'active',
        annualValue: 28000,
        renewalDate: getRelativeIsoDate(95),
        contactName: 'Carmen López',
        contactEmail: 'marketing@audigalicia.example',
        deliverables: 'Cesión de vehículo en España y exhibición en Vigo.',
        nextMilestone: 'Exhibición benéfica Vigo Pro',
      },
      {
        id: 'asp-4',
        brand: 'Nortec Nutrition',
        category: 'Suplementación deportiva',
        status: 'negotiation',
        annualValue: 18000,
        renewalDate: getRelativeIsoDate(30),
        contactName: 'Álvaro Núñez',
        contactEmail: 'partners@nortec.example',
        deliverables: 'Propuesta de contrato anual para temporada completa.',
        nextMilestone: 'Revisión final de cláusulas con representante',
      },
    ],
    team: [
      {
        id: 'tm-1',
        name: 'Juan Tello Jr.',
        role: 'Compañero de circuito',
        phone: '+34 644 10 22 31',
        email: 'juan.tello@proteam.example',
        location: 'Madrid',
        focus: 'Drive agresivo · Pareja actual en torneos FIP y Premier.',
      },
      {
        id: 'tm-2',
        name: 'Héctor Salgado',
        role: 'Entrenador principal',
        phone: '+34 611 32 45 98',
        email: 'hector.salgado@proteam.example',
        location: 'Madrid',
        focus: 'Dirección táctica, scouting de rivales y acompañamiento en gira.',
      },
      {
        id: 'tm-3',
        name: 'Nuria Domínguez',
        role: 'Preparadora física',
        phone: '+34 622 77 19 04',
        email: 'nuria.fisico@proteam.example',
        location: 'Madrid',
        focus: 'Fuerza explosiva, prevención articular y cargas por torneo.',
      },
      {
        id: 'tm-4',
        name: 'Sergio Pazos',
        role: 'Mánager y patrocinios',
        phone: '+34 650 11 22 33',
        email: 'management@martinsanchezpadel.com',
        location: 'Vigo / Madrid',
        focus: 'Negociación de marcas, agenda comercial y relación con prensa.',
      },
    ],
    profile: {
      name: 'Martín Sánchez',
      tagline: 'Jugador profesional FIP & Premier Padel',
      fipRanking: 18,
      premierRanking: 14,
      titlesCareer: 4,
      position: 'Revés ofensivo',
      dominantHand: 'Diestro',
      racketModel: 'Bullpadel Vertex 04 Custom',
      partnerName: 'Juan Tello Jr.',
      homeBase: 'Madrid / Vigo',
      email: 'management@martinsanchezpadel.com',
      phone: '+34 650 11 22 33',
      bio: 'Jugador profesional del circuito internacional FIP y Premier Padel. Cuatro títulos en carrera y enfoque táctico agresivo en la red.',
    },
    webConfig: {
      hostname: 'martinsanchez.setmio.com',
      heroTitle: 'Martín Sánchez · Jugador Profesional FIP',
      heroSubtitle: 'Top 18 FIP World Ranking · 4 títulos internacionales · Agenda oficial, resultados y patrocinios.',
      badgeText: 'FIP TOP 20 PRO ATHLETE',
      showRanking: true,
      showCalendar: true,
      showSponsors: true,
      pressGreeting: 'Contacto directo para prensa, exhibiciones y propuestas de patrocinio.',
    },
  };
}

export function loadProAthleteState(): ProAthleteState {
  if (typeof window === 'undefined') return createInitialProAthleteState();
  try {
    const raw = window.localStorage.getItem(PRO_ATHLETE_STORAGE_KEY);
    if (!raw) return createInitialProAthleteState();
    const parsed = JSON.parse(raw) as Partial<ProAthleteState>;
    const fb = createInitialProAthleteState();
    return {
      events: Array.isArray(parsed.events) ? parsed.events : fb.events,
      results: Array.isArray(parsed.results) ? parsed.results : fb.results,
      sponsors: Array.isArray(parsed.sponsors) ? parsed.sponsors : fb.sponsors,
      team: Array.isArray(parsed.team) ? parsed.team : fb.team,
      profile: parsed.profile ? { ...fb.profile, ...parsed.profile } : fb.profile,
      webConfig: parsed.webConfig ? { ...fb.webConfig, ...parsed.webConfig } : fb.webConfig,
    };
  } catch {
    return createInitialProAthleteState();
  }
}

export function saveProAthleteState(state: ProAthleteState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PRO_ATHLETE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function athleteEventTypeLabel(type: AthleteEventType): string {
  switch (type) {
    case 'tournament':
      return 'Torneo';
    case 'training':
      return 'Entrenamiento';
    case 'exhibition':
      return 'Exhibición';
  }
}

export function athleteEventStatusLabel(status: AthleteEventStatus): string {
  switch (status) {
    case 'upcoming':
      return 'Próximo';
    case 'completed':
      return 'Completado';
    case 'canceled':
      return 'Cancelado';
  }
}

export function sponsorStatusLabel(status: SponsorStatus): string {
  switch (status) {
    case 'active':
      return 'Activo';
    case 'negotiation':
      return 'En negociación';
    case 'completed':
      return 'Finalizado';
  }
}

export function formatRoleMoneyEs(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `${safe.toLocaleString('es-ES')}\u00A0€`;
}

export function formatRoleDateShort(isoDate: string): string {
  const today = getTodayIso();
  if (isoDate === today) return 'Hoy';
  if (isoDate === getRelativeIsoDate(1)) return 'Mañana';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return new Date(y, m - 1, d).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
  });
}

export function formatRoleDateFull(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return new Date(y, m - 1, d).toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function pluralizeRole(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function computeAthleteMetrics(state: ProAthleteState) {
  const today = getTodayIso();
  const upcomingEvents = state.events
    .filter((e) => e.status === 'upcoming' && e.startDate >= today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const upcomingTournaments = upcomingEvents.filter((e) => e.type === 'tournament');
  const upcomingTrainings = upcomingEvents.filter((e) => e.type === 'training');

  const wins = state.results.filter((r) => r.outcome === 'win').length;
  const losses = state.results.filter((r) => r.outcome === 'loss').length;
  const totalMatches = wins + losses;
  const winRate = totalMatches > 0 ? Math.round((wins / totalMatches) * 100) : 0;
  const rankingPoints = state.results.reduce((sum, r) => sum + r.rankingPoints, 0);

  const activeSponsors = state.sponsors.filter((s) => s.status === 'active');
  const sponsorsActiveTotal = activeSponsors.reduce((sum, s) => sum + s.annualValue, 0);
  const sponsorsPipelineTotal = state.sponsors
    .filter((s) => s.status === 'negotiation')
    .reduce((sum, s) => sum + s.annualValue, 0);

  return {
    nextEvent: upcomingEvents[0] || null,
    nextTournament: upcomingTournaments[0] || null,
    upcomingEvents,
    upcomingTournamentsCount: upcomingTournaments.length,
    upcomingTrainingsCount: upcomingTrainings.length,
    wins,
    losses,
    totalMatches,
    winRate,
    rankingPoints,
    activeSponsorsCount: activeSponsors.length,
    sponsorsActiveTotal,
    sponsorsPipelineTotal,
  };
}
