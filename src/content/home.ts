export interface HomeModuleItem {
  id: string;
  title: string;
  description: string;
}

export interface HomeRoleItem {
  id: string;
  title: string;
  description: string;
  path: string;
  pageKey:
    | 'solution_clubs'
    | 'solution_schools'
    | 'solution_coaches'
    | 'solution_pro_players'
    | 'solution_federations'
    | 'solution_councils';
}

export interface HomeContent {
  introBrand: {
    enabled: boolean;
    label: string;
  };
  hero: {
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    imageUrl: string;
    imageAlt: string;
    videoUrl: string;
  };
  splitCards: {
    pro: {
      prefix: string;
      highlight: string;
      subtitle: string;
      imageUrl: string;
      imageAlt: string;
    };
    player: {
      prefix: string;
      highlight: string;
      subtitle: string;
      imageUrl: string;
      imageAlt: string;
    };
  };
  proSection: {
    title: string;
    modules: HomeModuleItem[];
    laptopMockup: {
      imageUrl: string;
      clubName: string;
      title: string;
      bookingsTodayLabel: string;
      bookingsTodayValue: string;
      activePlayersLabel: string;
      activePlayersValue: string;
      monthlyRevenueLabel: string;
      monthlyRevenueValue: string;
      recentActivityTitle: string;
      recentActivity: string[];
    };
    mobileMockup: {
      imageUrl: string;
      matchesTitle: string;
      bookingTitle: string;
      nextMatchCourt: string;
      nextMatchTime: string;
      availableSlot: string;
    };
    rolesTitle: string;
    roles: HomeRoleItem[];
  };
  platformSection: {
    title: string;
    whiteLabel: {
      title: string;
      description: string;
      adminLabel: string;
      clubViewLabel: string;
      sampleClubName: string;
    };
    publicWeb: {
      title: string;
      description: string;
      domainPreview: string;
      sampleHeading: string;
    };
    aiAgent: {
      title: string;
      description: string;
      whatsappQuestion: string;
      whatsappAnswer: string;
    };
  };
  playerSection: {
    title: string;
    points: HomeModuleItem[];
    ctaLabel: string;
    mockup: {
      imageUrl: string;
      matchesTab: string;
      statsTab: string;
      nextMatchLabel: string;
      nextMatchDate: string;
      confirmLabel: string;
    };
  };
  secondaryRolesSection: {
    title: string;
    items: HomeRoleItem[];
  };
  ctaSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    primaryLabel: string;
    secondaryLabel: string;
    contactEmail: string;
  };
}

export const DEFAULT_HOME_CONTENT: HomeContent = {
  introBrand: {
    enabled: true,
    label: 'SETMIO',
  },
  hero: {
    title: 'Todo el pádel, en un solo lugar.',
    subtitle: 'Setmio Pro para profesionales del pádel. Setmio Player para jugadores.',
    primaryCta: 'Solicitar alta',
    secondaryCta: 'Explorar demo por perfil',
    imageUrl: '/media/hero.jpg',
    imageAlt: 'Pista de pádel contemporánea gestionada con Setmio Pro',
    videoUrl: '/media/hero.mp4',
  },
  splitCards: {
    pro: {
      prefix: 'Setmio',
      highlight: 'Pro',
      subtitle: 'Una herramienta para profesionales del pádel. Todo tu negocio en una sola plataforma',
      imageUrl: '/media/setmio-pro-fondo.jpg',
      imageAlt: 'Club de pádel al atardecer con pistas de cristal y focos encendidos',
    },
    player: {
      prefix: 'Setmio',
      highlight: 'Player',
      subtitle: 'Juega, reserva y mejora tu juego',
      imageUrl: '/media/setmio-player-fondo.jpg',
      imageAlt: 'Jugador de pádel de frente en pista azul con pelota en juego',
    },
  },
  proSection: {
    title: 'Setmio Pro. Todo lo que necesita tu club, en una plataforma.',
    modules: [
      {
        id: 'reservas-pistas',
        title: 'Reservas y pistas',
        description: 'Cuadrante en tiempo real, tarifas por franja y pagos divididos sin comisiones.',
      },
      {
        id: 'escuela-entrenamientos',
        title: 'Escuela y entrenamientos',
        description: 'Grupos por nivel, asistencia móvil, recuperaciones y remesas automáticas.',
      },
      {
        id: 'torneos-partidas',
        title: 'Torneos y partidas',
        description: 'Cuadros automáticos, ligas, partidas abiertas y resultados al instante.',
      },
      {
        id: 'cobros-tpv',
        title: 'Cobros y TPV',
        description: 'Caja de bar y tienda pro-shop conectada con la factura de cada pista.',
      },
      {
        id: 'clientes-personal',
        title: 'Clientes y personal',
        description: 'Fichas de socios, saldos de monedero, turnos y permisos por rol.',
      },
      {
        id: 'domotica-accesos',
        title: 'Domótica y accesos',
        description: 'Apertura con PIN temporal y encendido automático de luces LED.',
      },
      {
        id: 'tienda-equipos',
        title: 'Tienda y equipos',
        description: 'Catálogo online con prueba de palas, plantillas y convocatorias de liga.',
      },
      {
        id: 'web-marca-blanca',
        title: 'Web pública y marca blanca',
        description: 'Tu web, tu dominio y tu app sin rastro de plataformas intermediarias.',
      },
    ],
    laptopMockup: {
      imageUrl: '',
      clubName: 'Club Pádel San Mateo',
      title: 'Resumen del club',
      bookingsTodayLabel: 'Reservas hoy',
      bookingsTodayValue: '42',
      activePlayersLabel: 'Jugadores activos',
      activePlayersValue: '1.280',
      monthlyRevenueLabel: 'Ingresos del mes',
      monthlyRevenueValue: '18.450,00 €',
      recentActivityTitle: 'Actividad reciente',
      recentActivity: [
        'Pista Central · 19:00 h · Pago dividido completado',
        'Escuela Sub-16 · 18:00 h · Asistencia confirmada',
        'Acceso PIN #4829 · Puerta Norte activada',
      ],
    },
    mobileMockup: {
      imageUrl: '',
      matchesTitle: 'Mis partidas',
      bookingTitle: 'Reserva tu pista',
      nextMatchCourt: 'Pista 2 · Indoor Cristal',
      nextMatchTime: 'Hoy · 19:30 h',
      availableSlot: 'Pista 4 · 20:00 h · Libre',
    },
    rolesTitle: 'Diseñado para cada estructura profesional',
    roles: [
      {
        id: 'clubes',
        title: 'Clubes',
        description: 'Gestión integral de pistas, cobros directos, domótica, escuela y marca blanca propia.',
        path: '/soluciones/clubes',
        pageKey: 'solution_clubs',
      },
      {
        id: 'escuelas',
        title: 'Escuelas',
        description: 'Grupos, niveles, profesores, recuperaciones y cobros recurrentes ordenados.',
        path: '/soluciones/escuelas',
        pageKey: 'solution_schools',
      },
      {
        id: 'profesores',
        title: 'Profesores / Entrenadores',
        description: 'Agenda personal, bonos de clases y seguimiento técnico de cada alumno.',
        path: '/soluciones/profesores',
        pageKey: 'solution_coaches',
      },
      {
        id: 'profesionales',
        title: 'Jugador Profesional',
        description: 'Espacio oficial del atleta con calendario de gira, clinics y patrocinadores.',
        path: '/soluciones/jugadores-profesionales',
        pageKey: 'solution_pro_players',
      },
    ],
  },
  platformSection: {
    title: 'Todo lo necesario, en una plataforma.',
    whiteLabel: {
      title: 'Marca blanca',
      description:
        'El administrador del club ve Setmio. Su personal y sus clientes solo ven la marca de su club, nunca Setmio.',
      adminLabel: 'Vista Administrador',
      clubViewLabel: 'Personal y Clientes',
      sampleClubName: 'Club Pádel San Mateo',
    },
    publicWeb: {
      title: 'Web pública',
      description: 'Tu club o tu perfil con su propia web pública, con tus colores y tu dominio.',
      domainPreview: 'clubpadelsanmateo.es',
      sampleHeading: 'Reserva tu pista sin intermediarios',
    },
    aiAgent: {
      title: 'Agente IA',
      description: 'Un agente de IA conectado a tu web propia y a tus canales.',
      whatsappQuestion: '¿Hay pista libre hoy a las 19:00?',
      whatsappAnswer: 'Sí, tenemos Pista 2 y Pista 4 disponibles de 19:00 a 20:30 h. ¿Quieres que te reserve una?',
    },
  },
  playerSection: {
    title: 'Setmio Player. Tu pádel, siempre contigo.',
    points: [
      {
        id: 'datos-estadisticas',
        title: 'Gestión de datos y estadísticas',
        description: 'Registro claro de partidos, sets, rachas y evolución de nivel.',
      },
      {
        id: 'entrenamientos',
        title: 'Entrenamientos',
        description: 'Seguimiento de objetivos técnicos, sesiones y carga semanal.',
      },
      {
        id: 'analisis-rivales',
        title: 'Análisis de rivales',
        description: 'Histórico de enfrentamientos y tendencias antes de entrar a pista.',
      },
      {
        id: 'analisis-parejas',
        title: 'Análisis de parejas',
        description: 'Porcentaje de victorias y compatibilidad por lado de juego.',
      },
      {
        id: 'analisis-video',
        title: 'Análisis de vídeo',
        description: 'Revisión de jugadas clave y puntos de mejora junto a tu entrenador.',
      },
      {
        id: 'reserva-partidas',
        title: 'Reserva de pistas y partidas',
        description: 'Acceso directo a huecos libres y partidas abiertas por nivel.',
      },
      {
        id: 'conexion-clubes',
        title: 'Conexión con tus clubes',
        description: 'Tu monedero, bonos y códigos PIN de acceso en un solo sitio.',
      },
    ],
    ctaLabel: 'Conocer Setmio Player',
    mockup: {
      imageUrl: '',
      matchesTab: 'Mis partidas',
      statsTab: 'Estadísticas',
      nextMatchLabel: 'Próximo partido',
      nextMatchDate: 'Sáb 26 Abr 19:00 h',
      confirmLabel: 'Confirmar',
    },
  },
  secondaryRolesSection: {
    title: 'También para federaciones y administraciones públicas.',
    items: [
      {
        id: 'federaciones',
        title: 'Federaciones',
        description: 'Licencias, circuitos oficiales, actas arbitrales y rankings conectados en tiempo real.',
        path: '/soluciones/federaciones',
        pageKey: 'solution_federations',
      },
      {
        id: 'administraciones',
        title: 'Administraciones Públicas y Ayuntamientos',
        description: 'Pistas municipales con validación de empadronados, tasas públicas y acceso autónomo por PIN.',
        path: '/soluciones/administraciones',
        pageKey: 'solution_councils',
      },
    ],
  },
  ctaSection: {
    eyebrow: 'Setmio Pro · Suscripción modular con alta guiada',
    title: '¿Quieres incorporar Setmio en tu club, academia o equipo?',
    subtitle:
      'Configuramos tu entorno de marca blanca bajo tu dominio con migración asistida de datos y sin comisiones por pista.',
    primaryLabel: 'Solicitar alta',
    secondaryLabel: 'Explorar demo por perfil',
    contactEmail: 'contacto@setmio.com',
  },
};

export const HOME_CONTENT_STORAGE_KEY = 'setmio_public_home_content_v1';
export const HOME_CONTENT_UPDATED_EVENT = 'setmio:home-content-updated';

function cloneDefault(): HomeContent {
  return JSON.parse(JSON.stringify(DEFAULT_HOME_CONTENT)) as HomeContent;
}

function mergeHomeContent(partial: Partial<HomeContent> | null | undefined): HomeContent {
  const base = cloneDefault();
  if (!partial || typeof partial !== 'object') return base;

  return {
    introBrand: { ...base.introBrand, ...(partial.introBrand || {}) },
    hero: { ...base.hero, ...(partial.hero || {}) },
    splitCards: {
      pro: { ...base.splitCards.pro, ...(partial.splitCards?.pro || {}) },
      player: { ...base.splitCards.player, ...(partial.splitCards?.player || {}) },
    },
    proSection: {
      ...base.proSection,
      ...(partial.proSection || {}),
      modules: Array.isArray(partial.proSection?.modules) && partial.proSection.modules.length > 0
        ? partial.proSection.modules
        : base.proSection.modules,
      laptopMockup: {
        ...base.proSection.laptopMockup,
        ...(partial.proSection?.laptopMockup || {}),
        recentActivity:
          Array.isArray(partial.proSection?.laptopMockup?.recentActivity) &&
          partial.proSection.laptopMockup.recentActivity.length > 0
            ? partial.proSection.laptopMockup.recentActivity
            : base.proSection.laptopMockup.recentActivity,
      },
      mobileMockup: {
        ...base.proSection.mobileMockup,
        ...(partial.proSection?.mobileMockup || {}),
      },
      roles: Array.isArray(partial.proSection?.roles) && partial.proSection.roles.length > 0
        ? partial.proSection.roles
        : base.proSection.roles,
    },
    platformSection: {
      ...base.platformSection,
      ...(partial.platformSection || {}),
      whiteLabel: { ...base.platformSection.whiteLabel, ...(partial.platformSection?.whiteLabel || {}) },
      publicWeb: { ...base.platformSection.publicWeb, ...(partial.platformSection?.publicWeb || {}) },
      aiAgent: { ...base.platformSection.aiAgent, ...(partial.platformSection?.aiAgent || {}) },
    },
    playerSection: {
      ...base.playerSection,
      ...(partial.playerSection || {}),
      points: Array.isArray(partial.playerSection?.points) && partial.playerSection.points.length > 0
        ? partial.playerSection.points
        : base.playerSection.points,
      mockup: { ...base.playerSection.mockup, ...(partial.playerSection?.mockup || {}) },
    },
    secondaryRolesSection: {
      ...base.secondaryRolesSection,
      ...(partial.secondaryRolesSection || {}),
      items:
        Array.isArray(partial.secondaryRolesSection?.items) &&
        partial.secondaryRolesSection.items.length > 0
          ? partial.secondaryRolesSection.items
          : base.secondaryRolesSection.items,
    },
    ctaSection: { ...base.ctaSection, ...(partial.ctaSection || {}) },
  };
}

export function loadHomeContent(): HomeContent {
  if (typeof window === 'undefined') return cloneDefault();
  try {
    const raw = window.localStorage.getItem(HOME_CONTENT_STORAGE_KEY);
    if (!raw) return cloneDefault();
    const parsed = JSON.parse(raw) as Partial<HomeContent>;
    return mergeHomeContent(parsed);
  } catch {
    return cloneDefault();
  }
}

export function saveHomeContent(content: HomeContent): HomeContent {
  const merged = mergeHomeContent(content);
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(HOME_CONTENT_STORAGE_KEY, JSON.stringify(merged));
    window.dispatchEvent(new CustomEvent(HOME_CONTENT_UPDATED_EVENT, { detail: merged }));
  }
  return merged;
}

export function resetHomeContent(): HomeContent {
  const base = cloneDefault();
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(HOME_CONTENT_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(HOME_CONTENT_UPDATED_EVENT, { detail: base }));
  }
  return base;
}

export function subscribeHomeContent(listener: (content: HomeContent) => void): () => void {
  if (typeof window === 'undefined') return () => {};

  const handleCustom = (event: Event) => {
    const customEvent = event as CustomEvent<HomeContent>;
    listener(customEvent.detail ? mergeHomeContent(customEvent.detail) : loadHomeContent());
  };

  const handleStorage = (event: StorageEvent) => {
    if (event.key === HOME_CONTENT_STORAGE_KEY) {
      listener(loadHomeContent());
    }
  };

  window.addEventListener(HOME_CONTENT_UPDATED_EVENT, handleCustom);
  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener(HOME_CONTENT_UPDATED_EVENT, handleCustom);
    window.removeEventListener('storage', handleStorage);
  };
}
