import { getRelativeIsoDate, getTodayIso } from '../../lib/format';

export type OrganizerNavTab = 'home' | 'competitions' | 'registrations' | 'sponsors' | 'more';

export type CompetitionDetailTab = 'resumen' | 'inscritos' | 'cuadros' | 'partidos';

export type OrganizerRoute =
  | { view: 'home' }
  | { view: 'competitions' }
  | { view: 'new_competition' }
  | { view: 'competition_detail'; id: string; tab?: CompetitionDetailTab; category?: string }
  | { view: 'edit_competition'; id: string }
  | { view: 'registrations' }
  | { view: 'new_registration' }
  | { view: 'registration_detail'; id: string }
  | { view: 'sponsors' }
  | { view: 'new_sponsor' }
  | { view: 'sponsor_detail'; id: string }
  | { view: 'more' }
  | { view: 'profile' }
  | { view: 'web' };

export type CompetitionStatus = 'open' | 'live' | 'upcoming' | 'closed' | 'finished';
export type RegistrationStatus = 'confirmed' | 'pending' | 'withdrawn';
export type OrgSponsorStatus = 'active' | 'negotiation' | 'completed';

export interface CompetitionPrizeItem {
  label: string;
  amount: number;
}

export interface OrganizerCompetition {
  id: string;
  name: string;
  category: string;
  city: string;
  venue: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  registrationOpenDate?: string; // YYYY-MM-DD
  registrationDeadline?: string; // YYYY-MM-DD
  maxPairs: number;
  entryFeePerPair: number;
  prizePool: number;
  status: CompetitionStatus;
  format: string;
  description: string;
  refereeName?: string;
  refereeLicense?: string;
  refereePhone?: string;
  rulesSummary?: string;
  prizeBreakdown?: CompetitionPrizeItem[];
  welcomePack?: string[];
  courts?: string[];
}

export interface OrganizerRegistration {
  id: string;
  competitionId: string;
  pairNames: string;
  category: string;
  city: string;
  contactPhone: string;
  contactEmail: string;
  registeredAt: string; // YYYY-MM-DD
  feePaid: boolean;
  amount: number;
  status: RegistrationStatus;
  notes?: string;
}

export interface OrganizerSponsor {
  id: string;
  brand: string;
  tier: 'Principal' | 'Oro' | 'Oficial';
  category: string;
  status: OrgSponsorStatus;
  contribution: number;
  renewalDate: string; // YYYY-MM-DD
  contactName: string;
  contactEmail: string;
  benefits: string;
  notes?: string;
}

export interface OrganizerProfile {
  name: string;
  shortName: string;
  directorName: string;
  email: string;
  phone: string;
  region: string;
  description: string;
}

export interface OrganizerWebConfig {
  hostname: string;
  heroTitle: string;
  heroSubtitle: string;
  badgeText: string;
  showPrizePool: boolean;
  showRegistrationsOpen: boolean;
  showSponsors: boolean;
  whatsappGreeting: string;
}

export interface OrganizerMatchSet {
  a: number;
  b: number;
}

export interface OrganizerMatchResultEntry {
  sets: OrganizerMatchSet[];
  winnerPairId: string | null;
  isLive?: boolean;
}

export type OrganizerMatchStatus = 'live' | 'pending_result' | 'scheduled' | 'finished';

export interface OrganizerMatch {
  id: string;
  competitionId: string;
  category: string;
  roundIndex: number;
  roundName: string;
  slotIndex: number;
  isBye: boolean;
  courtName: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  pairAId: string | null;
  pairANames: string;
  seedA: number | null;
  pairBId: string | null;
  pairBNames: string;
  seedB: number | null;
  sets: OrganizerMatchSet[];
  winnerPairId: string | null;
  isLive: boolean;
  status: OrganizerMatchStatus;
  sourceLabelA?: string;
  sourceLabelB?: string;
}

export interface OrganizerBracketRound {
  roundIndex: number;
  name: string;
  matches: OrganizerMatch[];
}

export interface OrganizerBracketSeed {
  pairId: string;
  pairNames: string;
  seed: number;
  city: string;
  status: RegistrationStatus;
}

export interface OrganizerBracketCategory {
  category: string;
  totalSlots: number;
  pairCount: number;
  seeds: OrganizerBracketSeed[];
  rounds: OrganizerBracketRound[];
  championPairId: string | null;
  championPairNames: string | null;
}

export interface OrganizerScheduleOverlap {
  matchAId: string;
  matchBId: string;
  date: string;
  courtName?: string;
  pairId?: string;
  pairNames?: string;
  timeRangeA: string;
  timeRangeB: string;
}

export interface OrganizerScheduleValidation {
  courtOverlaps: OrganizerScheduleOverlap[];
  pairOverlaps: OrganizerScheduleOverlap[];
  roundOrderIssues: Array<{ matchId: string; feederId: string }>;
}

export interface OrganizerRankingEntry {
  playerName: string;
  matchesPlayed: number;
  matchesWon: number;
  matchesLost: number;
  setsWon: number;
  setsLost: number;
  titles: number;
  finals: number;
  points: number;
  categories: string[];
}

export interface OrganizerState {
  competitions: OrganizerCompetition[];
  registrations: OrganizerRegistration[];
  sponsors: OrganizerSponsor[];
  profile: OrganizerProfile;
  webConfig: OrganizerWebConfig;
  matchResults: Record<string, OrganizerMatchResultEntry>;
}

export const ORGANIZER_STORAGE_KEY = 'setmio_organizer_portal_v2';
export const ORGANIZER_STATE_EVENT = 'setmio_organizer_state_updated';

export const ORGANIZER_ROUTE_TITLES: Record<OrganizerRoute['view'], string> = {
  home: 'Inicio',
  competitions: 'Competiciones',
  new_competition: 'Nueva competición',
  competition_detail: 'Detalle de competición',
  edit_competition: 'Editar competición',
  registrations: 'Inscripciones',
  new_registration: 'Nueva inscripción',
  registration_detail: 'Detalle de inscripción',
  sponsors: 'Patrocinadores',
  new_sponsor: 'Nuevo patrocinador',
  sponsor_detail: 'Detalle de patrocinador',
  more: 'Más',
  profile: 'Perfil del circuito',
  web: 'Web marca blanca',
};

function stripBasePrefix(pathname: string): string {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const match = clean.match(/^(?:\/(?:club|p)\/[^/]+)?\/(?:gestion|admin|organizador)(?:\/(.*))?$/);
  if (match) return match[1] ? `/${match[1]}` : '/';
  return '/';
}

export function resolveOrganizerBasePath(pathname: string, slug: string): string {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean.startsWith('/p/')) return `/p/${slug}/gestion`;
  return `/club/${slug}/gestion`;
}

function parseCompetitionTab(segment?: string): CompetitionDetailTab | undefined {
  if (segment === 'resumen' || segment === 'inscritos' || segment === 'cuadros' || segment === 'partidos') {
    return segment;
  }
  return undefined;
}

export function resolveOrganizerRoute(pathname: string, search: string = ''): OrganizerRoute {
  const sub = stripBasePrefix(pathname);
  const parts = sub
    .split('/')
    .filter(Boolean)
    .map((p) => {
      try {
        return decodeURIComponent(p);
      } catch {
        return p;
      }
    });
  if (parts.length === 0) return { view: 'home' };
  const [first, second, third] = parts;

  if (first === 'competiciones' || first === 'torneos') {
    if (!second) return { view: 'competitions' };
    if (second === 'nueva') return { view: 'new_competition' };
    if (third === 'editar') return { view: 'edit_competition', id: second };
    let category: string | undefined;
    if (search) {
      try {
        const params = new URLSearchParams(search);
        const cat = params.get('cat');
        if (cat && cat.trim()) category = cat.trim();
      } catch {
        // Ignore malformed query strings
      }
    }
    return {
      view: 'competition_detail',
      id: second,
      tab: parseCompetitionTab(third),
      category,
    };
  }
  if (first === 'inscripciones') {
    if (!second) return { view: 'registrations' };
    if (second === 'nueva') return { view: 'new_registration' };
    return { view: 'registration_detail', id: second };
  }
  if (first === 'patrocinadores') {
    if (!second) return { view: 'sponsors' };
    if (second === 'nuevo') return { view: 'new_sponsor' };
    return { view: 'sponsor_detail', id: second };
  }
  if (first === 'mas') return { view: 'more' };
  if (first === 'perfil') return { view: 'profile' };
  if (first === 'web') return { view: 'web' };

  return { view: 'home' };
}

export function buildOrganizerPath(basePath: string, route: OrganizerRoute): string {
  const clean = basePath.replace(/\/+$/, '');
  switch (route.view) {
    case 'home':
      return clean;
    case 'competitions':
      return `${clean}/competiciones`;
    case 'new_competition':
      return `${clean}/competiciones/nueva`;
    case 'competition_detail': {
      const base = `${clean}/competiciones/${encodeURIComponent(route.id)}`;
      const path = route.tab && route.tab !== 'resumen' ? `${base}/${route.tab}` : base;
      if (route.category && route.category.trim()) {
        return `${path}?cat=${encodeURIComponent(slugifyCategoryKey(route.category))}`;
      }
      return path;
    }
    case 'edit_competition':
      return `${clean}/competiciones/${encodeURIComponent(route.id)}/editar`;
    case 'registrations':
      return `${clean}/inscripciones`;
    case 'new_registration':
      return `${clean}/inscripciones/nueva`;
    case 'registration_detail':
      return `${clean}/inscripciones/${encodeURIComponent(route.id)}`;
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
    case 'web':
      return `${clean}/web`;
  }
}

export function getOrganizerActiveTab(route: OrganizerRoute): OrganizerNavTab {
  switch (route.view) {
    case 'home':
      return 'home';
    case 'competitions':
    case 'new_competition':
    case 'competition_detail':
    case 'edit_competition':
      return 'competitions';
    case 'registrations':
    case 'new_registration':
    case 'registration_detail':
      return 'registrations';
    case 'sponsors':
    case 'new_sponsor':
    case 'sponsor_detail':
      return 'sponsors';
    case 'more':
    case 'profile':
    case 'web':
      return 'more';
  }
}

export function slugifyCategoryKey(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function buildMatchId(
  competitionId: string,
  category: string,
  roundIndex: number,
  slotIndex: number
): string {
  return `m:${competitionId}:${slugifyCategoryKey(category)}:r${roundIndex}:s${slotIndex}`;
}

export function deriveCompetitionStatus(
  comp: OrganizerCompetition,
  todayIso: string = getTodayIso()
): CompetitionStatus {
  if (todayIso > comp.endDate) return 'finished';
  if (todayIso >= comp.startDate && todayIso <= comp.endDate) return 'live';
  if (comp.registrationOpenDate && todayIso < comp.registrationOpenDate) return 'upcoming';
  if (comp.registrationDeadline && todayIso > comp.registrationDeadline) return 'closed';
  if (!comp.registrationOpenDate && !comp.registrationDeadline) {
    if (comp.status === 'upcoming') return 'upcoming';
    if (comp.status === 'closed') return 'closed';
    if (comp.status === 'finished') return 'finished';
  }
  return 'open';
}

export function isRegistrationOpenByDate(
  comp: OrganizerCompetition,
  registrations: OrganizerRegistration[],
  todayIso: string = getTodayIso()
): boolean {
  const effectiveStatus = deriveCompetitionStatus(comp, todayIso);
  if (effectiveStatus !== 'open') return false;
  const activePairs = countCompetitionRegistrations(comp.id, registrations);
  return activePairs < comp.maxPairs;
}

export function computeCompetitionPrizePool(
  comp: Pick<OrganizerCompetition, 'prizePool' | 'prizeBreakdown'>
): number {
  if (comp.prizeBreakdown && comp.prizeBreakdown.length > 0) {
    return comp.prizeBreakdown.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  }
  return Number.isFinite(comp.prizePool) ? comp.prizePool : 0;
}

function defaultCompetitionMeta(comp: OrganizerCompetition): OrganizerCompetition {
  const prizeBreakdown =
    comp.prizeBreakdown && comp.prizeBreakdown.length > 0
      ? comp.prizeBreakdown
      : comp.prizePool > 0
      ? [
          { label: 'Campeones', amount: Math.round(comp.prizePool * 0.5) },
          { label: 'Finalistas', amount: Math.round(comp.prizePool * 0.3) },
          { label: 'Semifinalistas', amount: Math.round(comp.prizePool * 0.2) },
        ]
      : [];

  return {
    ...comp,
    prizePool: computeCompetitionPrizePool({ prizePool: comp.prizePool, prizeBreakdown }),
    refereeName: comp.refereeName || 'Manuel Pardo Vázquez',
    refereeLicense: comp.refereeLicense || 'FGP-J-418',
    refereePhone: comp.refereePhone || '+34 981 77 88 99',
    rulesSummary:
      comp.rulesSummary ||
      'Reglamento oficial FGP/FEP: partidos al mejor de 3 sets con tie-break a 7 en cada set (6-6). Calentamiento de 5 minutos y presentación obligatoria 15 minutos antes en mesa de control.',
    prizeBreakdown,
    welcomePack:
      comp.welcomePack && comp.welcomePack.length > 0
        ? comp.welcomePack
        : ['Camiseta técnica oficial', 'Bote de bolas nuevas', 'Agua e isotónico en pista'],
    courts:
      comp.courts && comp.courts.length > 0
        ? comp.courts
        : ['Pista Central', 'Pista 2', 'Pista 3', 'Pista 4'],
  };
}

export function createInitialOrganizerState(): OrganizerState {
  const today = getTodayIso();
  const cmp1Start = getRelativeIsoDate(18);
  const cmp1End = getRelativeIsoDate(21);
  const cmp2Start = getRelativeIsoDate(42);
  const cmp2End = getRelativeIsoDate(45);
  const cmp3Start = getRelativeIsoDate(74);
  const cmp3End = getRelativeIsoDate(77);
  const cmp4Start = getRelativeIsoDate(-24);
  const cmp4End = getRelativeIsoDate(-21);
  const cmp5Start = getRelativeIsoDate(-1);
  const cmp5End = getRelativeIsoDate(1);

  return {
    competitions: [
      {
        id: 'cmp-5',
        name: 'Torneo de Año Nuevo Vigo 2027',
        category: '1ª Masculina / 1ª Femenina / Mixto A',
        city: 'Vigo',
        venue: 'Complejo Deportivo Navia',
        startDate: cmp5Start,
        endDate: cmp5End,
        registrationOpenDate: getRelativeIsoDate(-20),
        registrationDeadline: getRelativeIsoDate(-3),
        maxPairs: 32,
        entryFeePerPair: 50,
        prizePool: 1600,
        status: 'live',
        format: 'Eliminación directa con punto de oro',
        description:
          'Prueba puntuable de apertura de año con semifinales en directo hoy y finales mañana en Pista Central.',
        refereeName: 'Beatriz Salgado Ríos',
        refereeLicense: 'FGP-J-302',
        refereePhone: '+34 986 44 12 09',
        rulesSummary:
          'Partidos al mejor de 3 sets con punto de oro en iguales. Tie-break a 7 en 6-6. Tiempo máximo de cortesía: 10 minutos desde el llamamiento por megafonía.',
        prizeBreakdown: [
          { label: 'Campeones (por categoría)', amount: 900 },
          { label: 'Finalistas', amount: 450 },
          { label: 'Semifinalistas', amount: 250 },
        ],
        welcomePack: [
          'Camiseta técnica PádelPro',
          'Overgrip oficial y muñequera',
          'Avituallamiento en carpa de jugadores',
          'Acceso a zona de fisioterapia',
        ],
        courts: ['Pista Central', 'Pista 2', 'Pista 3', 'Pista 4'],
      },
      {
        id: 'cmp-1',
        name: 'Open Rías Baixas 2027',
        category: 'Masculino / Femenino / Mixto',
        city: 'Pontevedra',
        venue: 'Recinto Ferial Pazo da Cultura',
        startDate: cmp1Start,
        endDate: cmp1End,
        registrationOpenDate: getRelativeIsoDate(-10),
        registrationDeadline: getRelativeIsoDate(15),
        maxPairs: 48,
        entryFeePerPair: 50,
        prizePool: 4000,
        status: 'open',
        format: 'Eliminación directa + consolación',
        description:
          'Primera gran prueba puntuable del calendario autonómico con cobertura audiovisual de semifinales y finales.',
        refereeName: 'Manuel Pardo Vázquez',
        refereeLicense: 'FGP-J-418',
        refereePhone: '+34 986 85 20 11',
        rulesSummary:
          'Reglamento homologado FGP/FEP: eliminatoria al mejor de 3 sets completos y cuadro de consolación a 2 sets + super tie-break a 10. Obligatoria licencia federativa o seguro de prueba.',
        prizeBreakdown: [
          { label: 'Campeones', amount: 2000 },
          { label: 'Finalistas', amount: 1200 },
          { label: 'Semifinalistas', amount: 800 },
        ],
        welcomePack: [
          'Sudadera técnica conmemorativa',
          'Bote de bolas presurizadas',
          'Pack de hidratación Estrella Atlántica',
          'Sorteo de palas en la entrega de trofeos',
        ],
        courts: ['Pista Central', 'Pista 2', 'Pista 3', 'Pista 4'],
      },
      {
        id: 'cmp-2',
        name: 'Prueba Ciudad de A Coruña',
        category: '1ª a 4ª categoría',
        city: 'A Coruña',
        venue: 'Pabellón Deportivo Riazor',
        startDate: cmp2Start,
        endDate: cmp2End,
        registrationOpenDate: getRelativeIsoDate(10),
        registrationDeadline: getRelativeIsoDate(38),
        maxPairs: 64,
        entryFeePerPair: 45,
        prizePool: 3500,
        status: 'upcoming',
        format: 'Fase de grupos + cuadro final',
        description: 'Etapa clásica de interior con tres partidos garantizados por pareja.',
        refereeName: 'Carlos Méndez Loureiro',
        refereeLicense: 'FGP-J-289',
        refereePhone: '+34 981 24 77 31',
        rulesSummary:
          'Fase de grupos a 9 juegos con tie-break en 8-8; cuadro final al mejor de 3 sets con super tie-break en el tercero.',
        prizeBreakdown: [
          { label: 'Campeones', amount: 1750 },
          { label: 'Finalistas', amount: 1050 },
          { label: 'Semifinalistas', amount: 700 },
        ],
        welcomePack: ['Camiseta oficial', 'Gym bag del circuito', 'Agua y fruta en pista'],
        courts: ['Pista Central', 'Pista 2', 'Pista 3', 'Pista 4'],
      },
      {
        id: 'cmp-3',
        name: 'Copa Interior de Lugo',
        category: 'Masculino y Femenino',
        city: 'Lugo',
        venue: 'Complejo Polideportivo As Pedreiras',
        startDate: cmp3Start,
        endDate: cmp3End,
        registrationOpenDate: getRelativeIsoDate(40),
        registrationDeadline: getRelativeIsoDate(70),
        maxPairs: 32,
        entryFeePerPair: 40,
        prizePool: 2500,
        status: 'upcoming',
        format: 'Cuadro eliminatorio con consolación',
        description: 'Prueba oficial con ranking unificado autonómico y zona de jugadores.',
        refereeName: 'Lucía Fernández Seijas',
        refereeLicense: 'FGP-J-511',
        refereePhone: '+34 982 21 60 44',
        rulesSummary:
          'Eliminación directa al mejor de 3 sets con punto de oro. Consolación garantizada para parejas derrotadas en primera ronda.',
        prizeBreakdown: [
          { label: 'Campeones', amount: 1250 },
          { label: 'Finalistas', amount: 750 },
          { label: 'Semifinalistas', amount: 500 },
        ],
        welcomePack: ['Camiseta oficial', 'Overgrip PádelPro', 'Vale bebida post-partido'],
        courts: ['Pista Central', 'Pista 2', 'Pista 3'],
      },
      {
        id: 'cmp-4',
        name: 'Master Fin de Circuito Ourense',
        category: 'Top 8 por categoría',
        city: 'Ourense',
        venue: 'Pazo dos Deportes Paco Paz',
        startDate: cmp4Start,
        endDate: cmp4End,
        registrationOpenDate: getRelativeIsoDate(-45),
        registrationDeadline: getRelativeIsoDate(-27),
        maxPairs: 16,
        entryFeePerPair: 60,
        prizePool: 6000,
        status: 'finished',
        format: 'Round robin + finales',
        description: 'Clausura de la edición anterior con ceremonia oficial de trofeos.',
        refereeName: 'Manuel Pardo Vázquez',
        refereeLicense: 'FGP-J-418',
        refereePhone: '+34 988 38 19 04',
        rulesSummary:
          'Prueba de cierre reservada a las mejores parejas del ranking autonómico. Partidos al mejor de 3 sets completos sin super tie-break.',
        prizeBreakdown: [
          { label: 'Campeones Master', amount: 3000 },
          { label: 'Finalistas', amount: 1800 },
          { label: 'Semifinalistas', amount: 1200 },
        ],
        welcomePack: [
          'Polo oficial de finalista Master',
          'Toalla microfibra edición limitada',
          'Invitación cena de gala de clausura',
        ],
        courts: ['Pista Central', 'Pista 2', 'Pista 3'],
      },
    ],
    registrations: [
      // --- Existing reg-1..reg-8 preserved ---
      {
        id: 'reg-1',
        competitionId: 'cmp-1',
        pairNames: 'Álvaro Gómez / Sergio Vila',
        category: '1ª Masculina',
        city: 'Vigo',
        contactPhone: '+34 612 34 56 78',
        contactEmail: 'alvaro.gomez@mail.es',
        registeredAt: getRelativeIsoDate(-3),
        feePaid: true,
        amount: 50,
        status: 'confirmed',
      },
      {
        id: 'reg-2',
        competitionId: 'cmp-1',
        pairNames: 'Laura Rivas / Marta Seoane',
        category: '1ª Femenina',
        city: 'A Coruña',
        contactPhone: '+34 622 44 10 92',
        contactEmail: 'laura.rivas@mail.es',
        registeredAt: getRelativeIsoDate(-2),
        feePaid: true,
        amount: 50,
        status: 'confirmed',
      },
      {
        id: 'reg-3',
        competitionId: 'cmp-1',
        pairNames: 'Pablo Torres / Iago Castro',
        category: '2ª Masculina',
        city: 'Santiago',
        contactPhone: '+34 635 81 90 12',
        contactEmail: 'pablo.torres@mail.es',
        registeredAt: getRelativeIsoDate(-1),
        feePaid: false,
        amount: 50,
        status: 'pending',
        notes: 'Pendiente de confirmar transferencia de inscripción.',
      },
      {
        id: 'reg-4',
        competitionId: 'cmp-1',
        pairNames: 'Claudia Paz / Dani Otero',
        category: 'Mixto A',
        city: 'Pontevedra',
        contactPhone: '+34 699 22 41 03',
        contactEmail: 'claudia.paz@mail.es',
        registeredAt: today,
        feePaid: true,
        amount: 50,
        status: 'confirmed',
      },
      {
        id: 'reg-5',
        competitionId: 'cmp-2',
        pairNames: 'Rubén Blanco / Hugo Rey',
        category: '2ª Masculina',
        city: 'A Coruña',
        contactPhone: '+34 648 90 11 45',
        contactEmail: 'ruben.blanco@mail.es',
        registeredAt: getRelativeIsoDate(-4),
        feePaid: false,
        amount: 45,
        status: 'pending',
      },
      {
        id: 'reg-6',
        competitionId: 'cmp-2',
        pairNames: 'Noelia Vidal / Alba Ferreiro',
        category: '2ª Femenina',
        city: 'Ferrol',
        contactPhone: '+34 677 12 30 88',
        contactEmail: 'noelia.vidal@mail.es',
        registeredAt: getRelativeIsoDate(-5),
        feePaid: true,
        amount: 45,
        status: 'confirmed',
      },
      {
        id: 'reg-7',
        competitionId: 'cmp-4',
        pairNames: 'Brais Lema / Óscar Nogueira',
        category: '1ª Masculina',
        city: 'Ourense',
        contactPhone: '+34 655 09 73 21',
        contactEmail: 'brais.lema@mail.es',
        registeredAt: getRelativeIsoDate(-36),
        feePaid: true,
        amount: 60,
        status: 'confirmed',
      },
      {
        id: 'reg-8',
        competitionId: 'cmp-4',
        pairNames: 'Sara Mourón / Elena Fraga',
        category: '1ª Femenina',
        city: 'Lugo',
        contactPhone: '+34 619 88 45 10',
        contactEmail: 'sara.mouron@mail.es',
        registeredAt: getRelativeIsoDate(-34),
        feePaid: true,
        amount: 60,
        status: 'confirmed',
      },

      // --- cmp-1 extra pairs for full 4-pair brackets (1ª Masc & 1ª Fem) ---
      {
        id: 'reg-9',
        competitionId: 'cmp-1',
        pairNames: 'Brais Lema / Óscar Nogueira',
        category: '1ª Masculina',
        city: 'Ourense',
        contactPhone: '+34 655 09 73 21',
        contactEmail: 'brais.lema@mail.es',
        registeredAt: getRelativeIsoDate(-6),
        feePaid: true,
        amount: 50,
        status: 'confirmed',
      },
      {
        id: 'reg-10',
        competitionId: 'cmp-1',
        pairNames: 'Mateo Díaz / Roi Vázquez',
        category: '1ª Masculina',
        city: 'Pontevedra',
        contactPhone: '+34 610 22 33 44',
        contactEmail: 'mateo.diaz@mail.es',
        registeredAt: getRelativeIsoDate(-5),
        feePaid: true,
        amount: 50,
        status: 'confirmed',
      },
      {
        id: 'reg-11',
        competitionId: 'cmp-1',
        pairNames: 'Adrián Lois / Iván Suárez',
        category: '1ª Masculina',
        city: 'A Coruña',
        contactPhone: '+34 611 55 66 77',
        contactEmail: 'adrian.lois@mail.es',
        registeredAt: getRelativeIsoDate(-4),
        feePaid: true,
        amount: 50,
        status: 'confirmed',
      },
      {
        id: 'reg-12',
        competitionId: 'cmp-1',
        pairNames: 'Sara Mourón / Elena Fraga',
        category: '1ª Femenina',
        city: 'Lugo',
        contactPhone: '+34 619 88 45 10',
        contactEmail: 'sara.mouron@mail.es',
        registeredAt: getRelativeIsoDate(-6),
        feePaid: true,
        amount: 50,
        status: 'confirmed',
      },
      {
        id: 'reg-13',
        competitionId: 'cmp-1',
        pairNames: 'Andrea Couso / Sofía Pérez',
        category: '1ª Femenina',
        city: 'Vigo',
        contactPhone: '+34 628 71 22 90',
        contactEmail: 'andrea.couso@mail.es',
        registeredAt: getRelativeIsoDate(-5),
        feePaid: true,
        amount: 50,
        status: 'confirmed',
      },
      {
        id: 'reg-14',
        competitionId: 'cmp-1',
        pairNames: 'Nuria Castro / Paula Rey',
        category: '1ª Femenina',
        city: 'Santiago',
        contactPhone: '+34 644 90 12 31',
        contactEmail: 'nuria.castro@mail.es',
        registeredAt: getRelativeIsoDate(-4),
        feePaid: true,
        amount: 50,
        status: 'confirmed',
      },

      // --- cmp-4 extra pairs for complete finished Master brackets ---
      {
        id: 'reg-15',
        competitionId: 'cmp-4',
        pairNames: 'Álvaro Gómez / Sergio Vila',
        category: '1ª Masculina',
        city: 'Vigo',
        contactPhone: '+34 612 34 56 78',
        contactEmail: 'alvaro.gomez@mail.es',
        registeredAt: getRelativeIsoDate(-35),
        feePaid: true,
        amount: 60,
        status: 'confirmed',
      },
      {
        id: 'reg-16',
        competitionId: 'cmp-4',
        pairNames: 'Mateo Díaz / Roi Vázquez',
        category: '1ª Masculina',
        city: 'Pontevedra',
        contactPhone: '+34 610 22 33 44',
        contactEmail: 'mateo.diaz@mail.es',
        registeredAt: getRelativeIsoDate(-33),
        feePaid: true,
        amount: 60,
        status: 'confirmed',
      },
      {
        id: 'reg-17',
        competitionId: 'cmp-4',
        pairNames: 'Adrián Lois / Iván Suárez',
        category: '1ª Masculina',
        city: 'A Coruña',
        contactPhone: '+34 611 55 66 77',
        contactEmail: 'adrian.lois@mail.es',
        registeredAt: getRelativeIsoDate(-32),
        feePaid: true,
        amount: 60,
        status: 'confirmed',
      },
      {
        id: 'reg-18',
        competitionId: 'cmp-4',
        pairNames: 'Laura Rivas / Marta Seoane',
        category: '1ª Femenina',
        city: 'A Coruña',
        contactPhone: '+34 622 44 10 92',
        contactEmail: 'laura.rivas@mail.es',
        registeredAt: getRelativeIsoDate(-35),
        feePaid: true,
        amount: 60,
        status: 'confirmed',
      },
      {
        id: 'reg-19',
        competitionId: 'cmp-4',
        pairNames: 'Andrea Couso / Sofía Pérez',
        category: '1ª Femenina',
        city: 'Vigo',
        contactPhone: '+34 628 71 22 90',
        contactEmail: 'andrea.couso@mail.es',
        registeredAt: getRelativeIsoDate(-33),
        feePaid: true,
        amount: 60,
        status: 'confirmed',
      },
      {
        id: 'reg-20',
        competitionId: 'cmp-4',
        pairNames: 'Nuria Castro / Paula Rey',
        category: '1ª Femenina',
        city: 'Santiago',
        contactPhone: '+34 644 90 12 31',
        contactEmail: 'nuria.castro@mail.es',
        registeredAt: getRelativeIsoDate(-32),
        feePaid: true,
        amount: 60,
        status: 'confirmed',
      },

      // --- cmp-5 LIVE tournament (Vigo Año Nuevo 2027) ---
      {
        id: 'reg-21',
        competitionId: 'cmp-5',
        pairNames: 'Brais Lema / Óscar Nogueira',
        category: '1ª Masculina',
        city: 'Ourense',
        contactPhone: '+34 655 09 73 21',
        contactEmail: 'brais.lema@mail.es',
        registeredAt: getRelativeIsoDate(-16),
        feePaid: true,
        amount: 50,
        status: 'confirmed',
      },
      {
        id: 'reg-22',
        competitionId: 'cmp-5',
        pairNames: 'Álvaro Gómez / Sergio Vila',
        category: '1ª Masculina',
        city: 'Vigo',
        contactPhone: '+34 612 34 56 78',
        contactEmail: 'alvaro.gomez@mail.es',
        registeredAt: getRelativeIsoDate(-15),
        feePaid: true,
        amount: 50,
        status: 'confirmed',
      },
      {
        id: 'reg-23',
        competitionId: 'cmp-5',
        pairNames: 'Mateo Díaz / Roi Vázquez',
        category: '1ª Masculina',
        city: 'Pontevedra',
        contactPhone: '+34 610 22 33 44',
        contactEmail: 'mateo.diaz@mail.es',
        registeredAt: getRelativeIsoDate(-14),
        feePaid: true,
        amount: 50,
        status: 'confirmed',
      },
      {
        id: 'reg-24',
        competitionId: 'cmp-5',
        pairNames: 'Adrián Lois / Iván Suárez',
        category: '1ª Masculina',
        city: 'A Coruña',
        contactPhone: '+34 611 55 66 77',
        contactEmail: 'adrian.lois@mail.es',
        registeredAt: getRelativeIsoDate(-13),
        feePaid: true,
        amount: 50,
        status: 'confirmed',
      },
      {
        id: 'reg-25',
        competitionId: 'cmp-5',
        pairNames: 'Sara Mourón / Elena Fraga',
        category: '1ª Femenina',
        city: 'Lugo',
        contactPhone: '+34 619 88 45 10',
        contactEmail: 'sara.mouron@mail.es',
        registeredAt: getRelativeIsoDate(-16),
        feePaid: true,
        amount: 50,
        status: 'confirmed',
      },
      {
        id: 'reg-26',
        competitionId: 'cmp-5',
        pairNames: 'Laura Rivas / Marta Seoane',
        category: '1ª Femenina',
        city: 'A Coruña',
        contactPhone: '+34 622 44 10 92',
        contactEmail: 'laura.rivas@mail.es',
        registeredAt: getRelativeIsoDate(-15),
        feePaid: true,
        amount: 50,
        status: 'confirmed',
      },
      {
        id: 'reg-27',
        competitionId: 'cmp-5',
        pairNames: 'Andrea Couso / Sofía Pérez',
        category: '1ª Femenina',
        city: 'Vigo',
        contactPhone: '+34 628 71 22 90',
        contactEmail: 'andrea.couso@mail.es',
        registeredAt: getRelativeIsoDate(-14),
        feePaid: true,
        amount: 50,
        status: 'confirmed',
      },
      {
        id: 'reg-28',
        competitionId: 'cmp-5',
        pairNames: 'Nuria Castro / Paula Rey',
        category: '1ª Femenina',
        city: 'Santiago',
        contactPhone: '+34 644 90 12 31',
        contactEmail: 'nuria.castro@mail.es',
        registeredAt: getRelativeIsoDate(-13),
        feePaid: true,
        amount: 50,
        status: 'confirmed',
      },
      {
        id: 'reg-29',
        competitionId: 'cmp-5',
        pairNames: 'Claudia Paz / Dani Otero',
        category: 'Mixto A',
        city: 'Pontevedra',
        contactPhone: '+34 699 22 41 03',
        contactEmail: 'claudia.paz@mail.es',
        registeredAt: getRelativeIsoDate(-12),
        feePaid: true,
        amount: 50,
        status: 'confirmed',
      },
      {
        id: 'reg-30',
        competitionId: 'cmp-5',
        pairNames: 'Noelia Vidal / Rubén Blanco',
        category: 'Mixto A',
        city: 'A Coruña',
        contactPhone: '+34 677 12 30 88',
        contactEmail: 'noelia.vidal@mail.es',
        registeredAt: getRelativeIsoDate(-11),
        feePaid: true,
        amount: 50,
        status: 'confirmed',
      },
    ],
    sponsors: [
      {
        id: 'osp-1',
        brand: 'Estrella Atlántica',
        tier: 'Principal',
        category: 'Bebida oficial',
        status: 'active',
        contribution: 18000,
        renewalDate: getRelativeIsoDate(240),
        contactName: 'Diego Salgado',
        contactEmail: 'patrocinios@atlantica.example',
        benefits: 'Naming de pista central, photocall oficial y carpa de hospitalidad.',
      },
      {
        id: 'osp-2',
        brand: 'Banca Norte',
        tier: 'Oro',
        category: 'Entidad financiera',
        status: 'active',
        contribution: 12000,
        renewalDate: getRelativeIsoDate(180),
        contactName: 'Beatriz Pardo',
        contactEmail: 'eventos@bancanorte.example',
        benefits: 'Presencia en cuadros digitales, premios económicos y comunicación oficial.',
      },
      {
        id: 'osp-3',
        brand: 'PádelPro Textil',
        tier: 'Oficial',
        category: 'Indumentaria y welcome pack',
        status: 'active',
        contribution: 6500,
        renewalDate: getRelativeIsoDate(120),
        contactName: 'Óscar Varela',
        contactEmail: 'clubes@padelprotextil.example',
        benefits: 'Camiseta oficial para todas las parejas inscritas en el circuito.',
      },
      {
        id: 'osp-4',
        brand: 'AutoGalicia Móvil',
        tier: 'Oro',
        category: 'Vehículo oficial',
        status: 'negotiation',
        contribution: 9000,
        renewalDate: getRelativeIsoDate(28),
        contactName: 'Lucía Rúa',
        contactEmail: 'marketing@autogalicia.example',
        benefits: 'Exposición en entradas de recinto y traslados en finales.',
      },
    ],
    profile: {
      name: 'Circuito Galego Pádel Tour',
      shortName: 'Circuito Galego',
      directorName: 'Nacho Castro',
      email: 'torneos@circuitogalegopadel.com',
      phone: '+34 981 77 88 99',
      region: 'A Coruña · Pontevedra · Lugo · Ourense',
      description:
        'Circuito oficial autonómico con pruebas puntuables, ranking unificado y organización integral de competiciones.',
    },
    webConfig: {
      hostname: 'circuitogalegopadel.com',
      heroTitle: 'Circuito Oficial de Torneos de Galicia',
      heroSubtitle:
        'Pruebas federadas, inscripciones online, cuadros en directo y patrocinadores oficiales en toda Galicia.',
      badgeText: 'CIRCUITO OFICIAL HOMOLOGADO',
      showPrizePool: true,
      showRegistrationsOpen: true,
      showSponsors: true,
      whatsappGreeting:
        '¡Hola! Escribo a la secretaría del Circuito Galego para consultar inscripciones o cuadros.',
    },
    matchResults: {
      // --- cmp-4 Master Fin de Circuito Ourense (completed) ---
      [buildMatchId('cmp-4', '1ª Masculina', 0, 0)]: {
        sets: [
          { a: 6, b: 3 },
          { a: 6, b: 4 },
        ],
        winnerPairId: 'reg-7', // Brais/Óscar (seed 1) vs Adrián/Iván (seed 4)
      },
      [buildMatchId('cmp-4', '1ª Masculina', 0, 1)]: {
        sets: [
          { a: 7, b: 5 },
          { a: 4, b: 6 },
          { a: 6, b: 3 },
        ],
        winnerPairId: 'reg-15', // Álvaro/Sergio (seed 2) vs Mateo/Roi (seed 3)
      },
      [buildMatchId('cmp-4', '1ª Masculina', 1, 0)]: {
        sets: [
          { a: 6, b: 4 },
          { a: 3, b: 6 },
          { a: 7, b: 6 },
        ],
        winnerPairId: 'reg-7', // Champions: Brais/Óscar
      },
      [buildMatchId('cmp-4', '1ª Femenina', 0, 0)]: {
        sets: [
          { a: 6, b: 2 },
          { a: 6, b: 4 },
        ],
        winnerPairId: 'reg-18', // Laura/Marta (seed 1) vs Nuria/Paula (seed 4)
      },
      [buildMatchId('cmp-4', '1ª Femenina', 0, 1)]: {
        sets: [
          { a: 6, b: 4 },
          { a: 7, b: 5 },
        ],
        winnerPairId: 'reg-8', // Sara/Elena (seed 2) vs Andrea/Sofía (seed 3)
      },
      [buildMatchId('cmp-4', '1ª Femenina', 1, 0)]: {
        sets: [
          { a: 4, b: 6 },
          { a: 6, b: 3 },
          { a: 6, b: 4 },
        ],
        winnerPairId: 'reg-8', // Champions: Sara/Elena
      },

      // --- cmp-5 Torneo de Año Nuevo Vigo 2027 (LIVE TODAY!) ---
      [buildMatchId('cmp-5', '1ª Masculina', 0, 0)]: {
        sets: [
          { a: 6, b: 2 },
          { a: 6, b: 3 },
        ],
        winnerPairId: 'reg-21', // Brais/Óscar (seed 1) advances to Final
      },
      [buildMatchId('cmp-5', '1ª Masculina', 0, 1)]: {
        sets: [
          { a: 6, b: 4 },
          { a: 3, b: 2 },
        ],
        winnerPairId: null,
        isLive: true, // LIVE SF2!
      },
      [buildMatchId('cmp-5', '1ª Femenina', 0, 0)]: {
        sets: [
          { a: 6, b: 3 },
          { a: 7, b: 5 },
        ],
        winnerPairId: 'reg-25', // Sara/Elena (seed 1) advances to Final
      },
      [buildMatchId('cmp-5', '1ª Femenina', 0, 1)]: {
        sets: [
          { a: 4, b: 6 },
          { a: 6, b: 3 },
          { a: 2, b: 1 },
        ],
        winnerPairId: null,
        isLive: true, // LIVE SF2!
      },
    },
  };
}

export function loadOrganizerState(): OrganizerState {
  if (typeof window === 'undefined') return createInitialOrganizerState();
  try {
    const raw = window.localStorage.getItem(ORGANIZER_STORAGE_KEY);
    if (!raw) return createInitialOrganizerState();
    const parsed = JSON.parse(raw) as Partial<OrganizerState>;
    const fb = createInitialOrganizerState();
    const competitions = Array.isArray(parsed.competitions)
      ? parsed.competitions.map((c) => defaultCompetitionMeta(c))
      : fb.competitions;
    return {
      competitions,
      registrations: Array.isArray(parsed.registrations) ? parsed.registrations : fb.registrations,
      sponsors: Array.isArray(parsed.sponsors) ? parsed.sponsors : fb.sponsors,
      profile: parsed.profile ? { ...fb.profile, ...parsed.profile } : fb.profile,
      webConfig: parsed.webConfig ? { ...fb.webConfig, ...parsed.webConfig } : fb.webConfig,
      matchResults:
        parsed.matchResults && typeof parsed.matchResults === 'object'
          ? parsed.matchResults
          : fb.matchResults,
    };
  } catch {
    return createInitialOrganizerState();
  }
}

export function saveOrganizerState(state: OrganizerState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ORGANIZER_STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent(ORGANIZER_STATE_EVENT));
  } catch {
    // Ignore quota errors
  }
}

/* ============================================================================
   BRACKET, SCHEDULE, VALIDATION & RANKING ENGINE (SINGLE SOURCE OF TRUTH)
   ============================================================================ */

function roundNameFor(roundIndex: number, totalRounds: number): string {
  const remaining = totalRounds - roundIndex;
  if (remaining === 1) return 'Final';
  if (remaining === 2) return 'Semifinales';
  if (remaining === 3) return 'Cuartos';
  if (remaining === 4) return 'Octavos';
  return `Ronda ${roundIndex + 1}`;
}

function nextPowerOfTwo(n: number): number {
  let p = 2;
  while (p < n) p *= 2;
  return p;
}

function buildSeedOrder(bracketSize: number): number[] {
  let order = [1, 2];
  while (order.length < bracketSize) {
    const sum = order.length * 2 + 1;
    const next: number[] = [];
    for (const s of order) {
      next.push(s, sum - s);
    }
    order = next;
  }
  return order;
}

function isoDateRange(startIso: string, endIso: string): string[] {
  const out: string[] = [];
  const [sy, sm, sd] = startIso.split('-').map(Number);
  const [ey, em, ed] = endIso.split('-').map(Number);
  if (!sy || !sm || !sd) return [startIso];
  const cur = new Date(sy, sm - 1, sd);
  const end = ey && em && ed ? new Date(ey, em - 1, ed) : new Date(sy, sm - 1, sd);
  let guard = 0;
  while (cur <= end && guard < 14) {
    const y = cur.getFullYear();
    const m = String(cur.getMonth() + 1).padStart(2, '0');
    const d = String(cur.getDate()).padStart(2, '0');
    out.push(`${y}-${m}-${d}`);
    cur.setDate(cur.getDate() + 1);
    guard += 1;
  }
  return out.length > 0 ? out : [startIso];
}

function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function minutesToTime(total: number): string {
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatMatchScore(sets: OrganizerMatchSet[]): string {
  if (!sets || sets.length === 0) return '';
  return sets.map((s) => `${s.a}-${s.b}`).join(' · ');
}

export function getCompetitionCategories(
  competitionId: string,
  registrations: OrganizerRegistration[]
): string[] {
  const active = registrations.filter(
    (r) => r.competitionId === competitionId && r.status !== 'withdrawn'
  );
  const seen = new Set<string>();
  const ordered: string[] = [];
  for (const r of active) {
    if (!seen.has(r.category)) {
      seen.add(r.category);
      ordered.push(r.category);
    }
  }
  return ordered;
}

export function generateCompetitionBrackets(
  competition: OrganizerCompetition,
  registrations: OrganizerRegistration[],
  matchResults: Record<string, OrganizerMatchResultEntry> = {},
  todayIso: string = getTodayIso(),
  nowDate: Date = new Date()
): OrganizerBracketCategory[] {
  const nowMinutes = nowDate.getHours() * 60 + nowDate.getMinutes();
  const categories = getCompetitionCategories(competition.id, registrations);
  const brackets: OrganizerBracketCategory[] = [];
  const courts =
    competition.courts && competition.courts.length > 0
      ? competition.courts
      : ['Pista Central', 'Pista 2', 'Pista 3', 'Pista 4'];

  const days = isoDateRange(competition.startDate, competition.endDate);
  const dailySlots = ['09:30', '11:00', '12:30', '16:00', '17:30', '19:00', '20:30'];
  const durationMin = 90;

  // Build structural brackets per category first
  for (const category of categories) {
    const activeRegs = registrations
      .filter(
        (r) =>
          r.competitionId === competition.id &&
          r.category === category &&
          r.status !== 'withdrawn'
      )
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === 'confirmed' ? -1 : 1;
        const dateCmp = a.registeredAt.localeCompare(b.registeredAt);
        return dateCmp !== 0 ? dateCmp : a.id.localeCompare(b.id);
      });

    const seeds: OrganizerBracketSeed[] = activeRegs.map((r, idx) => ({
      pairId: r.id,
      pairNames: r.pairNames,
      seed: idx + 1,
      city: r.city,
      status: r.status,
    }));

    const seedById = new Map<string, OrganizerBracketSeed>();
    for (const s of seeds) seedById.set(s.pairId, s);

    if (activeRegs.length === 1) {
      // Single pair enrolled so far: show 1-match placeholder round cleanly
      const lone = seeds[0];
      const matchId = buildMatchId(competition.id, category, 0, 0);
      brackets.push({
        category,
        totalSlots: 2,
        pairCount: 1,
        seeds,
        rounds: [
          {
            roundIndex: 0,
            name: 'Final (por completar)',
            matches: [
              {
                id: matchId,
                competitionId: competition.id,
                category,
                roundIndex: 0,
                roundName: 'Final (por completar)',
                slotIndex: 0,
                isBye: false,
                courtName: courts[0],
                date: competition.startDate,
                startTime: '10:00',
                endTime: '11:30',
                pairAId: lone.pairId,
                pairANames: lone.pairNames,
                seedA: lone.seed,
                pairBId: null,
                pairBNames: 'Esperando rival',
                seedB: null,
                sets: [],
                winnerPairId: null,
                isLive: false,
                status: 'scheduled',
              },
            ],
          },
        ],
        championPairId: null,
        championPairNames: null,
      });
      continue;
    }

    const totalSlots = nextPowerOfTwo(activeRegs.length);
    const totalRounds = Math.round(Math.log2(totalSlots));
    const seedOrder = buildSeedOrder(totalSlots);
    const rounds: OrganizerBracketRound[] = [];

    for (let r = 0; r < totalRounds; r++) {
      const matchesInRound = totalSlots / Math.pow(2, r + 1);
      const rName = roundNameFor(r, totalRounds);
      const matches: OrganizerMatch[] = [];

      for (let s = 0; s < matchesInRound; s++) {
        const id = buildMatchId(competition.id, category, r, s);
        let pairAId: string | null = null;
        let pairANames = 'Por definir';
        let seedA: number | null = null;
        let pairBId: string | null = null;
        let pairBNames = 'Por definir';
        let seedB: number | null = null;
        let sourceLabelA: string | undefined;
        let sourceLabelB: string | undefined;
        let isBye = false;

        if (r === 0) {
          const seedNumA = seedOrder[s * 2];
          const seedNumB = seedOrder[s * 2 + 1];
          const entryA = seeds[seedNumA - 1];
          const entryB = seeds[seedNumB - 1];
          if (entryA) {
            pairAId = entryA.pairId;
            pairANames = entryA.pairNames;
            seedA = entryA.seed;
          } else {
            pairANames = 'BYE';
          }
          if (entryB) {
            pairBId = entryB.pairId;
            pairBNames = entryB.pairNames;
            seedB = entryB.seed;
          } else {
            pairBNames = 'BYE';
          }
          if (!pairAId || !pairBId) isBye = true;
        } else {
          const prevRound = rounds[r - 1];
          const feederA = prevRound.matches[s * 2];
          const feederB = prevRound.matches[s * 2 + 1];
          sourceLabelA = `Ganador ${prevRound.name} ${s * 2 + 1}`;
          sourceLabelB = `Ganador ${prevRound.name} ${s * 2 + 2}`;

          if (feederA.winnerPairId) {
            const info = seedById.get(feederA.winnerPairId);
            if (info) {
              pairAId = info.pairId;
              pairANames = info.pairNames;
              seedA = info.seed;
            }
          } else {
            pairANames = sourceLabelA;
          }

          if (feederB.winnerPairId) {
            const info = seedById.get(feederB.winnerPairId);
            if (info) {
              pairBId = info.pairId;
              pairBNames = info.pairNames;
              seedB = info.seed;
            }
          } else {
            pairBNames = sourceLabelB;
          }
        }

        const stored = matchResults[id];
        let winnerPairId: string | null = null;
        let sets: OrganizerMatchSet[] = [];
        let isLive = false;

        if (isBye) {
          winnerPairId = pairAId || pairBId;
        } else if (stored) {
          sets = Array.isArray(stored.sets) ? stored.sets : [];
          if (
            stored.winnerPairId &&
            (stored.winnerPairId === pairAId || stored.winnerPairId === pairBId)
          ) {
            winnerPairId = stored.winnerPairId;
          } else if (stored.isLive && pairAId && pairBId) {
            isLive = true;
          }
        }

        matches.push({
          id,
          competitionId: competition.id,
          category,
          roundIndex: r,
          roundName: rName,
          slotIndex: s,
          isBye,
          courtName: courts[0],
          date: competition.startDate,
          startTime: '09:30',
          endTime: '11:00',
          pairAId,
          pairANames,
          seedA,
          pairBId,
          pairBNames,
          seedB,
          sets,
          winnerPairId,
          isLive,
          status: winnerPairId ? 'finished' : isLive ? 'live' : 'scheduled',
          sourceLabelA,
          sourceLabelB,
        });
      }

      rounds.push({ roundIndex: r, name: rName, matches });
    }

    const finalMatch = rounds[rounds.length - 1]?.matches[0];
    const championInfo = finalMatch?.winnerPairId ? seedById.get(finalMatch.winnerPairId) : undefined;

    brackets.push({
      category,
      totalSlots,
      pairCount: activeRegs.length,
      seeds,
      rounds,
      championPairId: championInfo?.pairId || null,
      championPairNames: championInfo?.pairNames || null,
    });
  }

  // Conflict-free court & pair scheduler across ALL categories of the competition
  const allRealMatches: OrganizerMatch[] = [];
  const matchLookup = new Map<string, OrganizerMatch>();
  for (const br of brackets) {
    for (const rd of br.rounds) {
      for (const m of rd.matches) {
        matchLookup.set(m.id, m);
        if (!m.isBye) allRealMatches.push(m);
      }
    }
  }

  // Sort by roundIndex ascending so feeders always schedule strictly before later rounds
  allRealMatches.sort((a, b) => {
    if (a.roundIndex !== b.roundIndex) return a.roundIndex - b.roundIndex;
    if (a.isLive !== b.isLive) return a.isLive ? -1 : 1;
    const catCmp = a.category.localeCompare(b.category);
    if (catCmp !== 0) return catCmp;
    return a.slotIndex - b.slotIndex;
  });

  // Track occupied intervals per court and per pair
  const courtOccupied = new Map<string, Array<{ start: number; end: number }>>();
  const pairOccupied = new Map<string, Array<{ start: number; end: number }>>();
  const matchEndAbs = new Map<string, number>();

  const toAbsMin = (dayIdx: number, hhmm: string) => dayIdx * 1440 + timeToMinutes(hhmm);
  const overlaps = (list: Array<{ start: number; end: number }>, start: number, end: number) =>
    list.some((iv) => start < iv.end && iv.start < end);

  const dayIndexByIso = new Map<string, number>();
  days.forEach((iso, idx) => dayIndexByIso.set(iso, idx));
  const todayIdx = dayIndexByIso.get(todayIso);

  for (const m of allRealMatches) {
    // Earliest allowed absolute minute based on feeder matches in previous round
    let minStartAbs = 0;
    if (m.roundIndex > 0) {
      const fAId = buildMatchId(competition.id, m.category, m.roundIndex - 1, m.slotIndex * 2);
      const fBId = buildMatchId(competition.id, m.category, m.roundIndex - 1, m.slotIndex * 2 + 1);
      const endA = matchEndAbs.get(fAId);
      const endB = matchEndAbs.get(fBId);
      if (endA !== undefined) minStartAbs = Math.max(minStartAbs, endA);
      if (endB !== undefined) minStartAbs = Math.max(minStartAbs, endB);
    }

    // Prefer realistic day placement:
    // - Live matches MUST land on todayIso (when today is inside competition range)
    // - Finished rounds prefer earlier days (before today if possible)
    // - Future Finals prefer the last day of the tournament
    const candidateDayOrder: number[] = [];
    const totalDays = days.length;
    if (m.isLive && todayIdx !== undefined) {
      candidateDayOrder.push(todayIdx);
      for (let i = 0; i < totalDays; i++) {
        if (i !== todayIdx) candidateDayOrder.push(i);
      }
    } else if (m.roundName === 'Final' && totalDays > 1 && m.status !== 'finished') {
      candidateDayOrder.push(totalDays - 1);
      for (let i = 0; i < totalDays - 1; i++) candidateDayOrder.push(i);
    } else if (m.status === 'finished' && todayIdx !== undefined) {
      for (let i = 0; i <= todayIdx; i++) candidateDayOrder.push(i);
      for (let i = todayIdx + 1; i < totalDays; i++) candidateDayOrder.push(i);
    } else {
      const startPref = Math.min(m.roundIndex, totalDays - 1);
      for (let i = startPref; i < totalDays; i++) candidateDayOrder.push(i);
      for (let i = 0; i < startPref; i++) candidateDayOrder.push(i);
    }

    let assigned = false;
    for (const dayIdx of candidateDayOrder) {
      const dateIso = days[dayIdx];
      const slotOrder = m.isLive ? ['12:30', '11:00', '16:00', ...dailySlots] : dailySlots;
      for (const hhmm of slotOrder) {
        const startAbs = toAbsMin(dayIdx, hhmm);
        const endAbs = startAbs + durationMin;
        if (startAbs < minStartAbs) continue;

        // Check pair availability first
        const pAList = m.pairAId ? pairOccupied.get(m.pairAId) || [] : [];
        const pBList = m.pairBId ? pairOccupied.get(m.pairBId) || [] : [];
        if (m.pairAId && overlaps(pAList, startAbs, endAbs)) continue;
        if (m.pairBId && overlaps(pBList, startAbs, endAbs)) continue;

        // Prefer Pista Central for Finals and Live matches
        const courtOrder =
          m.roundName === 'Final' || m.isLive ? courts : [...courts.slice(1), courts[0]];

        for (const court of courtOrder) {
          const cKey = `${court}`;
          const cList = courtOccupied.get(cKey) || [];
          if (overlaps(cList, startAbs, endAbs)) continue;

          // Assign!
          m.date = dateIso;
          m.startTime = hhmm;
          m.endTime = minutesToTime(timeToMinutes(hhmm) + durationMin);
          m.courtName = court;

          cList.push({ start: startAbs, end: endAbs });
          courtOccupied.set(cKey, cList);
          if (m.pairAId) {
            pAList.push({ start: startAbs, end: endAbs });
            pairOccupied.set(m.pairAId, pAList);
          }
          if (m.pairBId) {
            pBList.push({ start: startAbs, end: endAbs });
            pairOccupied.set(m.pairBId, pBList);
          }
          matchEndAbs.set(m.id, endAbs);
          assigned = true;
          break;
        }
        if (assigned) break;
      }
      if (assigned) break;
    }

    // Safety fallback if tournament has very few days/courts: overflow cleanly onto next day slots
    if (!assigned) {
      const extraDayOffset = days.length + Math.floor(allRealMatches.indexOf(m) / Math.max(1, courts.length));
      const [sy, sm, sd] = competition.startDate.split('-').map(Number);
      const overflowDate = new Date(sy, sm - 1, sd + extraDayOffset);
      const y = overflowDate.getFullYear();
      const mo = String(overflowDate.getMonth() + 1).padStart(2, '0');
      const da = String(overflowDate.getDate()).padStart(2, '0');
      const court = courts[allRealMatches.indexOf(m) % courts.length];
      m.date = `${y}-${mo}-${da}`;
      m.startTime = dailySlots[0];
      m.endTime = minutesToTime(timeToMinutes(dailySlots[0]) + durationMin);
      m.courtName = court;
      matchEndAbs.set(m.id, toAbsMin(extraDayOffset, dailySlots[0]) + durationMin);
    }

    // Derive final status strictly by result + date + actual time slot
    const startMin = timeToMinutes(m.startTime);
    const endMin = timeToMinutes(m.endTime);
    const hasBothPairs = Boolean(m.pairAId && m.pairBId);
    const isCurrentSlot = m.date === todayIso && nowMinutes >= startMin && nowMinutes < endMin;
    const isPastSlot = m.date < todayIso || (m.date === todayIso && nowMinutes >= endMin);

    if (m.winnerPairId) {
      m.status = 'finished';
      m.isLive = false;
    } else if (isCurrentSlot && hasBothPairs) {
      m.status = 'live';
      m.isLive = true;
    } else if (isPastSlot && hasBothPairs) {
      m.status = 'pending_result';
      m.isLive = false;
    } else {
      m.status = 'scheduled';
      m.isLive = false;
    }
  }

  return brackets;
}

export function flattenCompetitionMatches(brackets: OrganizerBracketCategory[]): OrganizerMatch[] {
  const list: OrganizerMatch[] = [];
  for (const br of brackets) {
    for (const rd of br.rounds) {
      for (const m of rd.matches) {
        if (!m.isBye) list.push(m);
      }
    }
  }
  const statusRank: Record<OrganizerMatchStatus, number> = {
    live: 0,
    pending_result: 1,
    scheduled: 2,
    finished: 3,
  };
  return list.sort((a, b) => {
    const rankDiff = statusRank[a.status] - statusRank[b.status];
    if (rankDiff !== 0) return rankDiff;
    const dateCmp = a.date.localeCompare(b.date);
    if (dateCmp !== 0) return dateCmp;
    const timeCmp = a.startTime.localeCompare(b.startTime);
    if (timeCmp !== 0) return timeCmp;
    return a.courtName.localeCompare(b.courtName);
  });
}

export function validateCompetitionScheduleOverlaps(
  matches: OrganizerMatch[]
): OrganizerScheduleValidation {
  const real = matches.filter((m) => !m.isBye);
  const courtOverlaps: OrganizerScheduleOverlap[] = [];
  const pairOverlaps: OrganizerScheduleOverlap[] = [];
  const roundOrderIssues: Array<{ matchId: string; feederId: string }> = [];

  for (let i = 0; i < real.length; i++) {
    for (let j = i + 1; j < real.length; j++) {
      const a = real[i];
      const b = real[j];
      if (a.date !== b.date) continue;
      const startA = timeToMinutes(a.startTime);
      const endA = timeToMinutes(a.endTime);
      const startB = timeToMinutes(b.startTime);
      const endB = timeToMinutes(b.endTime);
      if (!(startA < endB && startB < endA)) continue;

      if (a.courtName === b.courtName) {
        courtOverlaps.push({
          matchAId: a.id,
          matchBId: b.id,
          date: a.date,
          courtName: a.courtName,
          timeRangeA: `${a.startTime}-${a.endTime}`,
          timeRangeB: `${b.startTime}-${b.endTime}`,
        });
      }

      const pairsA = [
        a.pairAId ? { id: a.pairAId, name: a.pairANames } : null,
        a.pairBId ? { id: a.pairBId, name: a.pairBNames } : null,
      ].filter(Boolean) as Array<{ id: string; name: string }>;
      const pairsB = new Set([a.pairAId ? '' : '', b.pairAId, b.pairBId].filter(Boolean));
      for (const p of pairsA) {
        if (pairsB.has(p.id)) {
          pairOverlaps.push({
            matchAId: a.id,
            matchBId: b.id,
            date: a.date,
            pairId: p.id,
            pairNames: p.name,
            timeRangeA: `${a.startTime}-${a.endTime}`,
            timeRangeB: `${b.startTime}-${b.endTime}`,
          });
        }
      }
    }
  }

  // Round causality check
  const byId = new Map(real.map((m) => [m.id, m]));
  for (const m of real) {
    if (m.roundIndex <= 0) continue;
    for (const fSlot of [m.slotIndex * 2, m.slotIndex * 2 + 1]) {
      const fid = buildMatchId(m.competitionId, m.category, m.roundIndex - 1, fSlot);
      const feeder = byId.get(fid);
      if (!feeder) continue;
      const cmp = feeder.date.localeCompare(m.date);
      if (cmp > 0 || (cmp === 0 && timeToMinutes(feeder.endTime) > timeToMinutes(m.startTime))) {
        roundOrderIssues.push({ matchId: m.id, feederId: fid });
      }
    }
  }

  return { courtOverlaps, pairOverlaps, roundOrderIssues };
}

function splitPairPlayers(pairNames: string): string[] {
  return pairNames
    .split('/')
    .map((p) => p.trim())
    .filter(Boolean);
}

export function computeCompetitionStats(
  competition: OrganizerCompetition,
  registrations: OrganizerRegistration[],
  matchResults: Record<string, OrganizerMatchResultEntry> = {},
  todayIso: string = getTodayIso(),
  nowDate: Date = new Date()
) {
  const brackets = generateCompetitionBrackets(
    competition,
    registrations,
    matchResults,
    todayIso,
    nowDate
  );
  const matches = flattenCompetitionMatches(brackets);
  const compRegs = registrations.filter(
    (r) => r.competitionId === competition.id && r.status !== 'withdrawn'
  );
  const uniquePlayers = new Set<string>();
  for (const r of compRegs) {
    for (const p of splitPairPlayers(r.pairNames)) uniquePlayers.add(p);
  }
  const playedMatches = matches.filter((m) => m.status === 'finished').length;
  const liveMatches = matches.filter((m) => m.status === 'live').length;
  const pendingResultMatches = matches.filter((m) => m.status === 'pending_result').length;
  const scheduledMatches = matches.filter((m) => m.status === 'scheduled').length;

  return {
    brackets,
    matches,
    categoriesCount: brackets.length,
    uniquePlayersCount: uniquePlayers.size,
    totalMatches: matches.length,
    playedMatches,
    liveMatches,
    pendingResultMatches,
    scheduledMatches,
  };
}

export function computeCircuitRanking(
  state: OrganizerState,
  todayIso: string = getTodayIso()
): OrganizerRankingEntry[] {
  const table = new Map<string, OrganizerRankingEntry>();

  const ensurePlayer = (name: string): OrganizerRankingEntry => {
    let entry = table.get(name);
    if (!entry) {
      entry = {
        playerName: name,
        matchesPlayed: 0,
        matchesWon: 0,
        matchesLost: 0,
        setsWon: 0,
        setsLost: 0,
        titles: 0,
        finals: 0,
        points: 0,
        categories: [],
      };
      table.set(name, entry);
    }
    return entry;
  };

  for (const comp of state.competitions) {
    const brackets = generateCompetitionBrackets(
      comp,
      state.registrations,
      state.matchResults,
      todayIso
    );
    for (const br of brackets) {
      for (const rd of br.rounds) {
        const isFinal = rd.name === 'Final';
        for (const m of rd.matches) {
          if (m.isBye || !m.winnerPairId || !m.pairAId || !m.pairBId) continue;
          const playersA = splitPairPlayers(m.pairANames);
          const playersB = splitPairPlayers(m.pairBNames);
          let setsA = 0;
          let setsB = 0;
          for (const s of m.sets) {
            if (s.a > s.b) setsA += 1;
            else if (s.b > s.a) setsB += 1;
          }
          const aWon = m.winnerPairId === m.pairAId;

          for (const p of playersA) {
            const e = ensurePlayer(p);
            e.matchesPlayed += 1;
            if (aWon) {
              e.matchesWon += 1;
              e.points += isFinal ? 250 : 100;
              if (isFinal) {
                e.titles += 1;
                e.finals += 1;
              }
            } else {
              e.matchesLost += 1;
              e.points += isFinal ? 80 : 25;
              if (isFinal) e.finals += 1;
            }
            e.setsWon += setsA;
            e.setsLost += setsB;
            if (!e.categories.includes(br.category)) e.categories.push(br.category);
          }

          for (const p of playersB) {
            const e = ensurePlayer(p);
            e.matchesPlayed += 1;
            if (!aWon) {
              e.matchesWon += 1;
              e.points += isFinal ? 250 : 100;
              if (isFinal) {
                e.titles += 1;
                e.finals += 1;
              }
            } else {
              e.matchesLost += 1;
              e.points += isFinal ? 80 : 25;
              if (isFinal) e.finals += 1;
            }
            e.setsWon += setsB;
            e.setsLost += setsA;
            if (!e.categories.includes(br.category)) e.categories.push(br.category);
          }
        }
      }
    }
  }

  return Array.from(table.values()).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.titles !== a.titles) return b.titles - a.titles;
    if (b.matchesWon !== a.matchesWon) return b.matchesWon - a.matchesWon;
    const diffA = a.setsWon - a.setsLost;
    const diffB = b.setsWon - b.setsLost;
    if (diffB !== diffA) return diffB - diffA;
    return a.playerName.localeCompare(b.playerName);
  });
}

/* ============================================================================
   LABELS & FORMATTING
   ============================================================================ */

export function competitionStatusLabel(status: CompetitionStatus): string {
  switch (status) {
    case 'open':
      return 'Inscripción abierta';
    case 'live':
      return 'En directo';
    case 'upcoming':
      return 'Próxima';
    case 'closed':
      return 'Inscripción cerrada';
    case 'finished':
      return 'Finalizada';
  }
}

export function matchStatusLabel(status: OrganizerMatchStatus): string {
  switch (status) {
    case 'live':
      return 'En directo';
    case 'pending_result':
      return 'Pendiente de resultado';
    case 'scheduled':
      return 'Programado';
    case 'finished':
      return 'Finalizado';
  }
}

export function registrationStatusLabel(status: RegistrationStatus): string {
  switch (status) {
    case 'confirmed':
      return 'Confirmada';
    case 'pending':
      return 'Pendiente';
    case 'withdrawn':
      return 'Baja';
  }
}

export function orgSponsorStatusLabel(status: OrgSponsorStatus): string {
  switch (status) {
    case 'active':
      return 'Activo';
    case 'negotiation':
      return 'En negociación';
    case 'completed':
      return 'Finalizado';
  }
}

export function formatOrgMoneyEs(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formatted = String(safe).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${formatted}\u00A0€`;
}

export function formatOrgDateShort(isoDate: string): string {
  const today = getTodayIso();
  if (isoDate === today) return 'Hoy';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return new Date(y, m - 1, d).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
  });
}

export function pluralizeOrg(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function countCompetitionRegistrations(
  competitionId: string,
  registrations: OrganizerRegistration[]
): number {
  return registrations.filter(
    (r) => r.competitionId === competitionId && r.status !== 'withdrawn'
  ).length;
}

export function computeOrganizerMetrics(
  state: OrganizerState,
  todayIso: string = getTodayIso()
) {
  const withStatus = state.competitions.map((c) => ({
    comp: c,
    status: deriveCompetitionStatus(c, todayIso),
  }));
  const activeCompetitions = withStatus.filter((x) => x.status !== 'finished');
  const openCompetitions = withStatus.filter((x) =>
    isRegistrationOpenByDate(x.comp, state.registrations, todayIso)
  );
  const liveCompetitions = withStatus.filter((x) => x.status === 'live');
  const nextCompetition =
    [...liveCompetitions, ...activeCompetitions.filter((x) => x.status !== 'live')].sort((a, b) =>
      a.comp.startDate.localeCompare(b.comp.startDate)
    )[0]?.comp || null;

  const activeRegs = state.registrations.filter((r) => r.status !== 'withdrawn');
  const confirmedRegs = activeRegs.filter((r) => r.status === 'confirmed');
  const pendingRegs = activeRegs.filter((r) => r.status === 'pending');

  const collectedEntryFees = activeRegs
    .filter((r) => r.feePaid)
    .reduce((sum, r) => sum + r.amount, 0);
  const pendingEntryFees = activeRegs
    .filter((r) => !r.feePaid)
    .reduce((sum, r) => sum + r.amount, 0);

  const activeSponsors = state.sponsors.filter((s) => s.status === 'active');
  const sponsorshipTotal = activeSponsors.reduce((sum, s) => sum + s.contribution, 0);
  const prizePoolTotal = state.competitions.reduce(
    (sum, c) => sum + computeCompetitionPrizePool(c),
    0
  );

  return {
    activeCompetitionsCount: activeCompetitions.length,
    openCompetitionsCount: openCompetitions.length,
    liveCompetitionsCount: liveCompetitions.length,
    nextCompetition,
    activeRegsCount: activeRegs.length,
    confirmedRegsCount: confirmedRegs.length,
    pendingRegsCount: pendingRegs.length,
    collectedEntryFees,
    pendingEntryFees,
    activeSponsorsCount: activeSponsors.length,
    sponsorshipTotal,
    prizePoolTotal,
  };
}
