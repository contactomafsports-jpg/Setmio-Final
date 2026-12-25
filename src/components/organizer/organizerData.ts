import { getRelativeIsoDate, getTodayIso } from '../../lib/format';

export type OrganizerNavTab = 'home' | 'competitions' | 'registrations' | 'sponsors' | 'more';

export type OrganizerRoute =
  | { view: 'home' }
  | { view: 'competitions' }
  | { view: 'new_competition' }
  | { view: 'competition_detail'; id: string }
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

export type CompetitionStatus = 'open' | 'upcoming' | 'finished';
export type RegistrationStatus = 'confirmed' | 'pending' | 'withdrawn';
export type OrgSponsorStatus = 'active' | 'negotiation' | 'completed';

export interface OrganizerCompetition {
  id: string;
  name: string;
  category: string;
  city: string;
  venue: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  maxPairs: number;
  entryFeePerPair: number;
  prizePool: number;
  status: CompetitionStatus;
  format: string;
  description: string;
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

export interface OrganizerState {
  competitions: OrganizerCompetition[];
  registrations: OrganizerRegistration[];
  sponsors: OrganizerSponsor[];
  profile: OrganizerProfile;
  webConfig: OrganizerWebConfig;
}

export const ORGANIZER_STORAGE_KEY = 'setmio_organizer_portal_v1';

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

export function resolveOrganizerRoute(pathname: string): OrganizerRoute {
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

  if (first === 'competiciones' || first === 'torneos') {
    if (!second) return { view: 'competitions' };
    if (second === 'nueva') return { view: 'new_competition' };
    if (third === 'editar') return { view: 'edit_competition', id: second };
    return { view: 'competition_detail', id: second };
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
    case 'competition_detail':
      return `${clean}/competiciones/${encodeURIComponent(route.id)}`;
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

export function createInitialOrganizerState(): OrganizerState {
  return {
    competitions: [
      {
        id: 'cmp-1',
        name: 'Open Rías Baixas 2027',
        category: 'Masculino / Femenino / Mixto',
        city: 'Pontevedra',
        venue: 'Recinto Ferial Pazo da Cultura',
        startDate: getRelativeIsoDate(18),
        endDate: getRelativeIsoDate(21),
        maxPairs: 48,
        entryFeePerPair: 50,
        prizePool: 4000,
        status: 'open',
        format: 'Eliminación directa + consolación',
        description: 'Primera gran prueba puntuable del calendario autonómico con cobertura audiovisual de semifinales y finales.',
      },
      {
        id: 'cmp-2',
        name: 'Prueba Ciudad de A Coruña',
        category: '1ª a 4ª categoría',
        city: 'A Coruña',
        venue: 'Pabellón Deportivo Riazor',
        startDate: getRelativeIsoDate(42),
        endDate: getRelativeIsoDate(45),
        maxPairs: 64,
        entryFeePerPair: 45,
        prizePool: 3500,
        status: 'upcoming',
        format: 'Fase de grupos + cuadro final',
        description: 'Etapa clásica de interior con tres partidos garantizados por pareja.',
      },
      {
        id: 'cmp-3',
        name: 'Copa Interior de Lugo',
        category: 'Masculino y Femenino',
        city: 'Lugo',
        venue: 'Complejo Polideportivo As Pedreiras',
        startDate: getRelativeIsoDate(74),
        endDate: getRelativeIsoDate(77),
        maxPairs: 32,
        entryFeePerPair: 40,
        prizePool: 2500,
        status: 'upcoming',
        format: 'Cuadro eliminatorio con consolación',
        description: 'Prueba oficial con ranking unificado autonómico y zona de jugadores.',
      },
      {
        id: 'cmp-4',
        name: 'Master Fin de Circuito Ourense',
        category: 'Top 8 por categoría',
        city: 'Ourense',
        venue: 'Pazo dos Deportes Paco Paz',
        startDate: getRelativeIsoDate(-24),
        endDate: getRelativeIsoDate(-21),
        maxPairs: 16,
        entryFeePerPair: 60,
        prizePool: 6000,
        status: 'finished',
        format: 'Round robin + finales',
        description: 'Clausura de la edición anterior con ceremonia oficial de trofeos.',
      },
    ],
    registrations: [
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
        registeredAt: getTodayIso(),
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
      description: 'Circuito oficial autonómico con pruebas puntuables, ranking unificado y organización integral de competiciones.',
    },
    webConfig: {
      hostname: 'circuitogalegopadel.com',
      heroTitle: 'Circuito Oficial de Torneos de Galicia',
      heroSubtitle: 'Pruebas federadas, inscripciones online, cuadros en directo y patrocinadores oficiales en toda Galicia.',
      badgeText: 'CIRCUITO OFICIAL HOMOLOGADO',
      showPrizePool: true,
      showRegistrationsOpen: true,
      showSponsors: true,
      whatsappGreeting: '¡Hola! Escribo a la secretaría del Circuito Galego para consultar inscripciones o cuadros.',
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
    return {
      competitions: Array.isArray(parsed.competitions) ? parsed.competitions : fb.competitions,
      registrations: Array.isArray(parsed.registrations) ? parsed.registrations : fb.registrations,
      sponsors: Array.isArray(parsed.sponsors) ? parsed.sponsors : fb.sponsors,
      profile: parsed.profile ? { ...fb.profile, ...parsed.profile } : fb.profile,
      webConfig: parsed.webConfig ? { ...fb.webConfig, ...parsed.webConfig } : fb.webConfig,
    };
  } catch {
    return createInitialOrganizerState();
  }
}

export function saveOrganizerState(state: OrganizerState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ORGANIZER_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function competitionStatusLabel(status: CompetitionStatus): string {
  switch (status) {
    case 'open':
      return 'Inscripción abierta';
    case 'upcoming':
      return 'Próxima';
    case 'finished':
      return 'Finalizada';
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

export function computeOrganizerMetrics(state: OrganizerState) {
  const activeCompetitions = state.competitions.filter((c) => c.status !== 'finished');
  const openCompetitions = state.competitions.filter((c) => c.status === 'open');
  const nextCompetition = [...activeCompetitions].sort((a, b) =>
    a.startDate.localeCompare(b.startDate)
  )[0] || null;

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
  const prizePoolTotal = state.competitions.reduce((sum, c) => sum + c.prizePool, 0);

  return {
    activeCompetitionsCount: activeCompetitions.length,
    openCompetitionsCount: openCompetitions.length,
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
