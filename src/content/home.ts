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
    | 'solution_teams'
    | 'solution_event_organizers'
    | 'features'
    | 'solution_federations'
    | 'solution_councils';
}

export interface HomeAiChannelItem {
  id: 'web' | 'whatsapp' | 'instagram' | 'facebook';
  name: string;
  badge: string;
  enabled: boolean;
  summary: string;
  sampleQuestion: string;
  sampleAnswer: string;
}

export interface HomeContent {
  introBrand: {
    enabled: boolean;
  };
  hero: {
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    imageUrl: string;
    imageAlt: string;
    focalPoint: string;
    videoUrl: string;
  };
  splitCards: {
    pro: {
      prefix: string;
      highlight: string;
      subtitle: string;
      valueLine: string;
      ctaLabel: string;
      imageUrl: string;
      imageAlt: string;
    };
    player: {
      prefix: string;
      highlight: string;
      subtitle: string;
      valueLine: string;
      ctaLabel: string;
      imageUrl: string;
      imageAlt: string;
    };
  };
  platformSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    featuresCtaLabel: string;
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
    aiAgentCard: {
      title: string;
      description: string;
      highlightNote: string;
    };
    appCard: {
      title: string;
      description: string;
      clientsLabel: string;
      staffLabel: string;
    };
    aiAgent: {
      agentName: string;
      welcomeMessage: string;
      title: string;
      subtitle: string;
      ctaLabel: string;
      disclaimer: string;
      whiteLabelNote: string;
      capabilities: HomeModuleItem[];
      channels: HomeAiChannelItem[];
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
    allSolutionsCtaLabel: string;
    clubRoleCtaLabel: string;
    roles: HomeRoleItem[];
  };
  playerSection: {
    title: string;
    subtitle: string;
    backgroundImageUrl: string;
    backgroundImageAlt: string;
    points: HomeModuleItem[];
    ctaLabel: string;
    mockup: {
      imageUrl: string;
      matchesTab: string;
      statsTab: string;
      levelLabel: string;
      winRateLabel: string;
      winRateValue: string;
      streakLabel: string;
      streakValue: string;
      nextMatchLabel: string;
      nextMatchDate: string;
      confirmLabel: string;
    };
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
  },
  hero: {
    title: 'Todo tu pádel, conectado.',
    subtitle:
      'Setmio Pro impulsa la gestión de los profesionales y Setmio Player acompaña a los jugadores aficionados.',
    primaryCta: 'Solicitar alta',
    secondaryCta: 'Explorar demo por perfil',
    imageUrl: '/media/hero.jpg',
    imageAlt: 'Pista de pádel contemporánea gestionada con Setmio Pro',
    focalPoint: '50% 50%',
    videoUrl: '',
  },
  splitCards: {
    pro: {
      prefix: 'Setmio',
      highlight: 'Pro',
      subtitle: 'Para clubes, escuelas, entrenadores, torneos y profesionales del pádel.',
      valueLine: '',
      ctaLabel: 'Conocer Setmio Pro',
      imageUrl: '/media/setmio-pro-fondo.jpg',
      imageAlt: 'Club de pádel real al atardecer con pistas azules, cristales y focos encendidos',
    },
    player: {
      prefix: 'Setmio',
      highlight: 'Player',
      subtitle: 'Para jugadores que quieren organizarse, mejorar y conectar, jueguen donde jueguen.',
      valueLine: '',
      ctaLabel: 'Conocer Setmio Player',
      imageUrl: '/media/setmio-player-fondo.jpg',
      imageAlt: 'Jugador de pádel mirando a la red y a la cámara con pelota en el aire',
    },
  },
  platformSection: {
    eyebrow: 'Setmio Pro',
    title: 'Setmio Pro. La única plataforma que necesitas para controlar todo tu negocio.',
    subtitle:
      'Setmio Pro ordena la gestión diaria de tu club en un solo lugar, con tu marca y una experiencia sencilla para tu equipo y para tus clientes.',
    featuresCtaLabel: 'Ver todas las funcionalidades',
    whiteLabel: {
      title: 'Marca blanca',
      description:
        'El administrador del club ve Setmio. Su personal y sus clientes solo ven la marca de su club, nunca Setmio. Tu web, tu portal y tu app de marca blanca para tus clientes (distinta de Setmio Player).',
      adminLabel: 'Administrador del club',
      clubViewLabel: 'Personal y clientes',
      sampleClubName: 'Club Pádel San Mateo',
    },
    publicWeb: {
      title: 'Web pública del club o profesional',
      description:
        'Tu club o tu perfil con su propia web pública, con tus colores, tu dominio y tus reservas.',
      domainPreview: 'clubpadelsanmateo.es',
      sampleHeading: 'Reserva tu pista sin intermediarios',
    },
    aiAgentCard: {
      title: 'Asistente IA omnicanal',
      description: 'En tu web, WhatsApp, Instagram y Facebook, con la marca blanca de tu club.',
      highlightNote: 'Conectado a reservas y precios reales',
    },
    appCard: {
      title: 'App para clientes y personal',
      description:
        'Fichas de socios, monedero, reservas, turnos y permisos desde el móvil para clientes y equipo bajo la marca blanca del club. Es la app de tu club, con tu marca. No es Setmio Player.',
      clientsLabel: 'App Clientes',
      staffLabel: 'App Personal',
    },
    aiAgent: {
      agentName: 'Asistente IA',
      welcomeMessage:
        'Hola, te ayudo a consultar disponibilidad, reservar pista, ver tarifas de escuela o inscribirte en torneos.',
      title: 'Tu Asistente IA, en tu web y en tus canales.',
      subtitle:
        'Responde en todo momento, reserva pistas, informa de precios, clases y torneos, y deriva al equipo cuando hace falta.',
      ctaLabel: 'Ver cómo funciona el asistente',
      disclaimer:
        'Solo información en Inicio. El chat no es funcional todavía en esta página, es una muestra de cómo funciona.',
      whiteLabelNote:
        'El mismo asistente, el mismo conocimiento y el mismo tono en los 4 canales, conectado a reservas, precios y calendario. Con marca blanca: en los canales del club responde con la marca del club, no con Setmio.',
      capabilities: [
        {
          id: 'cap-continuo',
          title: 'Atención continua a jugadores y socios',
          description: 'Horarios, precios, disponibilidad, clases y torneos al instante en tus canales.',
        },
        {
          id: 'cap-reservas-deriva',
          title: 'Reserva pistas y deriva a tu equipo',
          description: 'Consulta huecos reales, recuerda el contexto del jugador y pasa a recepción si hace falta.',
        },
      ],
      channels: [
        {
          id: 'web',
          name: 'Web propia',
          badge: 'Destacado',
          enabled: true,
          summary: 'Widget de chat en la web del club y en la web de Setmio.',
          sampleQuestion: '¿Cuánto cuesta una clase de iniciación?',
          sampleAnswer:
            'Las clases grupales de iniciación son 48 €/mes (1 hora semanal). Hay plazas los martes a las 19:00 y jueves a las 20:00.',
        },
        {
          id: 'whatsapp',
          name: 'WhatsApp',
          badge: 'WhatsApp Business',
          enabled: true,
          summary: 'Respuestas inmediatas y reserva directa en el canal favorito de tus jugadores.',
          sampleQuestion: '¿Hay pista libre hoy a las 19:00?',
          sampleAnswer: 'Sí, Pista 2 a las 19:00, ¿la reservo? Confirmada al instante.',
        },
        {
          id: 'instagram',
          name: 'Instagram',
          badge: 'Mensajes directos',
          enabled: true,
          summary: 'Atención automática en DMs para torneos, eventos y promociones.',
          sampleQuestion: '¿Cómo me apunto al torneo del sábado?',
          sampleAnswer: 'Aquí tienes el enlace directo de inscripción para Categoría 3ª y Mixto.',
        },
        {
          id: 'facebook',
          name: 'Facebook',
          badge: 'Messenger',
          enabled: true,
          summary: 'Información clara de escuela, grupos, horarios y acceso al club.',
          sampleQuestion: '¿Tenéis grupos de escuela por la tarde?',
          sampleAnswer: 'Sí, tenemos grupos de iniciación, intermedio y competición de 17:00 a 21:00 h.',
        },
      ],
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
    allSolutionsCtaLabel: 'Ver todas las soluciones',
    clubRoleCtaLabel: 'Ver solución →',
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
        title: 'Profesores',
        description: 'Agenda personal, bonos de clases y seguimiento técnico de cada alumno.',
        path: '/soluciones/profesores',
        pageKey: 'solution_coaches',
      },
      {
        id: 'administraciones',
        title: 'Administraciones Públicas',
        description: 'Pistas municipales con validación de empadronados, tasas públicas y acceso por PIN.',
        path: '/soluciones/administraciones',
        pageKey: 'solution_councils',
      },
      {
        id: 'federaciones',
        title: 'Federaciones',
        description: 'Licencias oficiales, circuitos federados, actas arbitrales y rankings conectados en tiempo real.',
        path: '/soluciones/federaciones',
        pageKey: 'solution_federations',
      },
      {
        id: 'equipos',
        title: 'Equipos',
        description: 'Plantillas, disponibilidad por jornada, alineaciones, bote común y estadísticas de liga.',
        path: '/soluciones/equipos',
        pageKey: 'solution_teams',
      },
      {
        id: 'profesionales',
        title: 'Jugador Profesional',
        description: 'Espacio oficial del atleta con calendario de gira, clinics y patrocinadores.',
        path: '/soluciones/jugadores-profesionales',
        pageKey: 'solution_pro_players',
      },
      {
        id: 'organizador-eventos',
        title: 'Organizador de eventos',
        description: 'Torneos, inscripciones, cuadros, software de competición, circuitos, rankings, web y app de marca blanca.',
        path: '/soluciones/organizador-eventos',
        pageKey: 'solution_event_organizers',
      },
    ],
  },
  playerSection: {
    title: 'Tu pádel, siempre contigo.',
    subtitle:
      'Organiza tus partidos, encuentra jugadores de tu nivel, sigue tu evolución y mantén tu comunidad cerca. Y cuando lo necesites, también podrás reservar y conectar con los clubes de Setmio.',
    backgroundImageUrl: '/media/player-court.jpg',
    backgroundImageAlt: 'Jugador de pádel en pista de cristal mirando a cámara con su pala',
    points: [
      {
        id: 'datos-estadisticas',
        title: 'Juega, organízate y mejora',
        description: 'Registro claro de partidos, sets, rachas y evolución real de tu nivel.',
      },
      {
        id: 'entrenamientos',
        title: 'Entrenamientos y carga',
        description: 'Seguimiento de objetivos técnicos, sesiones y ritmo semanal.',
      },
      {
        id: 'analisis-parejas',
        title: 'Comunidad y parejas',
        description: 'Encuentra jugadores de tu nivel, arma partidos y mide vuestra afinidad.',
      },
      {
        id: 'analisis-rivales',
        title: 'Análisis de rivales',
        description: 'Histórico de enfrentamientos y tendencias antes de entrar a pista.',
      },
      {
        id: 'analisis-video',
        title: 'Análisis de vídeo',
        description: 'Revisión de jugadas clave y puntos de mejora junto a tu entrenador.',
      },
      {
        id: 'reserva-partidas',
        title: 'Reserva de pistas (extra)',
        description: 'Cuando lo necesites, reserva huecos libres y únete a partidas en clubes Setmio.',
      },
      {
        id: 'conexion-clubes',
        title: 'Conexión con tus clubes',
        description: 'Tu monedero, bonos y códigos PIN reunidos si juegas en clubes Setmio.',
      },
    ],
    ctaLabel: 'Conocer Setmio Player',
    mockup: {
      imageUrl: '',
      matchesTab: 'Mis partidas',
      statsTab: 'Estadísticas',
      levelLabel: 'Nivel 4,15',
      winRateLabel: 'Victorias',
      winRateValue: '68%',
      streakLabel: 'Racha',
      streakValue: '+4',
      nextMatchLabel: 'Próximo partido',
      nextMatchDate: 'Sáb 26 Abr 19:00 h',
      confirmLabel: 'Confirmar',
    },
  },
  ctaSection: {
    eyebrow: 'Setmio Pro · Planes con alta guiada',
    title: '¿Quieres incorporar Setmio en tu club, academia o equipo?',
    subtitle:
      'Configuramos tu entorno de marca blanca bajo tu dominio con migración asistida de datos y sin comisiones por pista.',
    primaryLabel: 'Solicitar alta',
    secondaryLabel: 'Explorar demo por perfil',
    contactEmail: 'contacto@setmio.com',
  },
};

export const HOME_CONTENT_STORAGE_KEY = 'setmio_public_home_content_v5';
export const HOME_CONTENT_UPDATED_EVENT = 'setmio:home-content-updated';

function cloneDefault(): HomeContent {
  return JSON.parse(JSON.stringify(DEFAULT_HOME_CONTENT)) as HomeContent;
}

function mergeHomeContent(partial: Partial<HomeContent> | null | undefined): HomeContent {
  const base = cloneDefault();
  if (!partial || typeof partial !== 'object') return base;

  return {
    introBrand: { ...base.introBrand, ...(partial.introBrand || {}) },
    hero: {
      ...base.hero,
      ...(partial.hero || {}),
      title:
        partial.hero?.title === 'Gestiona tu club y conecta cada pista con el jugador.'
          ? base.hero.title
          : partial.hero?.title || base.hero.title,
      subtitle:
        partial.hero?.subtitle ===
          'Reservas sin comisiones, escuela, TPV, domótica, marca blanca propia y asistente IA para clubes, academias y profesionales.' ||
        partial.hero?.subtitle ===
          'Una plataforma profesional para organizar tu club con calma y ofrecer a cada jugador una experiencia a la altura de tu marca.' ||
        partial.hero?.subtitle ===
          'Setmio Pro ayuda a clubes, entrenadores y profesionales a gestionar su actividad. Setmio Player acompaña a cada jugador a organizarse, mejorar y seguir conectado con su pádel.'
          ? base.hero.subtitle
          : partial.hero?.subtitle || base.hero.subtitle,
      focalPoint:
        typeof partial.hero?.focalPoint === 'string' && partial.hero.focalPoint.trim()
          ? partial.hero.focalPoint.trim()
          : base.hero.focalPoint,
      videoUrl:
        typeof partial.hero?.videoUrl === 'string' &&
        !partial.hero.videoUrl.trim().startsWith('data:video/')
          ? partial.hero.videoUrl.trim()
          : '',
    },
    splitCards: {
      pro: {
        ...base.splitCards.pro,
        ...(partial.splitCards?.pro || {}),
        subtitle:
          partial.splitCards?.pro?.subtitle === 'Una herramienta para profesionales del pádel.' ||
          partial.splitCards?.pro?.subtitle ===
            'Una herramienta para profesionales del pádel. Todo tu negocio en una sola plataforma'
            ? base.splitCards.pro.subtitle
            : partial.splitCards?.pro?.subtitle || base.splitCards.pro.subtitle,
        valueLine: '',
        ctaLabel:
          partial.splitCards?.pro?.ctaLabel === 'Explorar soluciones'
            ? base.splitCards.pro.ctaLabel
            : partial.splitCards?.pro?.ctaLabel || base.splitCards.pro.ctaLabel,
      },
      player: {
        ...base.splitCards.player,
        ...(partial.splitCards?.player || {}),
        subtitle:
          partial.splitCards?.player?.subtitle === 'Juega, reserva y mejora tu juego.' ||
          partial.splitCards?.player?.subtitle === 'Juega, organízate y mejora.'
            ? base.splitCards.player.subtitle
            : partial.splitCards?.player?.subtitle || base.splitCards.player.subtitle,
        valueLine: '',
        ctaLabel:
          partial.splitCards?.player?.ctaLabel === 'Ir a Setmio Player' ||
          partial.splitCards?.player?.ctaLabel === 'Abrir Setmio Player' ||
          partial.splitCards?.player?.ctaLabel === 'Ver Player'
            ? base.splitCards.player.ctaLabel
            : partial.splitCards?.player?.ctaLabel || base.splitCards.player.ctaLabel,
      },
    },
    platformSection: {
      ...base.platformSection,
      ...(partial.platformSection || {}),
      eyebrow:
        partial.platformSection?.eyebrow === 'Todo lo necesario, en una plataforma.'
          ? base.platformSection.eyebrow
          : partial.platformSection?.eyebrow || base.platformSection.eyebrow,
      title:
        partial.platformSection?.title ===
        'La única plataforma que necesitas para controlar todo tu negocio.'
          ? base.platformSection.title
          : partial.platformSection?.title || base.platformSection.title,
      subtitle:
        partial.platformSection?.subtitle ===
          'Reservas, escuela, cobros, domótica, marca blanca, web pública, app para clientes y personal, y agente IA. Todo en una sola plataforma.' ||
        partial.platformSection?.subtitle ===
          'Reservas, escuela, cobros, domótica, marca blanca, web pública, app para clientes y personal, y asistente IA. Todo en una sola plataforma.'
          ? base.platformSection.subtitle
          : partial.platformSection?.subtitle || base.platformSection.subtitle,
      whiteLabel: {
        ...base.platformSection.whiteLabel,
        ...(partial.platformSection?.whiteLabel || {}),
        description:
          partial.platformSection?.whiteLabel?.description ===
          'El administrador del club ve Setmio. Su personal y sus clientes solo ven la marca de su club, nunca Setmio.'
            ? base.platformSection.whiteLabel.description
            : partial.platformSection?.whiteLabel?.description || base.platformSection.whiteLabel.description,
      },
      publicWeb: {
        ...base.platformSection.publicWeb,
        ...(partial.platformSection?.publicWeb || {}),
      },
      aiAgentCard: {
        ...base.platformSection.aiAgentCard,
        ...(partial.platformSection?.aiAgentCard || {}),
        title:
          partial.platformSection?.aiAgentCard?.title === 'Agente IA omnicanal'
            ? base.platformSection.aiAgentCard.title
            : partial.platformSection?.aiAgentCard?.title || base.platformSection.aiAgentCard.title,
        description:
          typeof partial.platformSection?.aiAgentCard?.description === 'string' &&
          /en tu web/i.test(partial.platformSection.aiAgentCard.description) &&
          /\b24\s*\/\s*7\b/.test(partial.platformSection.aiAgentCard.description)
            ? base.platformSection.aiAgentCard.description
            : partial.platformSection?.aiAgentCard?.description || base.platformSection.aiAgentCard.description,
      },
      appCard: {
        ...base.platformSection.appCard,
        ...(partial.platformSection?.appCard || {}),
        description:
          partial.platformSection?.appCard?.description ===
          'Fichas de socios, monedero, reservas, turnos y permisos desde el móvil para clientes y equipo bajo la marca blanca del club.'
            ? base.platformSection.appCard.description
            : partial.platformSection?.appCard?.description || base.platformSection.appCard.description,
      },
      aiAgent: {
        ...base.platformSection.aiAgent,
        ...(partial.platformSection?.aiAgent || {}),
        agentName:
          partial.platformSection?.aiAgent?.agentName === 'Agente IA'
            ? base.platformSection.aiAgent.agentName
            : partial.platformSection?.aiAgent?.agentName || base.platformSection.aiAgent.agentName,
        title:
          partial.platformSection?.aiAgent?.title === 'Tu Agente IA, en tu web y en tus canales.'
            ? base.platformSection.aiAgent.title
            : partial.platformSection?.aiAgent?.title || base.platformSection.aiAgent.title,
        subtitle:
          typeof partial.platformSection?.aiAgent?.subtitle === 'string' &&
          /\b24\s*\/\s*7\b/.test(partial.platformSection.aiAgent.subtitle)
            ? base.platformSection.aiAgent.subtitle
            : partial.platformSection?.aiAgent?.subtitle || base.platformSection.aiAgent.subtitle,
        ctaLabel:
          partial.platformSection?.aiAgent?.ctaLabel === 'Ver cómo funciona el agente'
            ? base.platformSection.aiAgent.ctaLabel
            : partial.platformSection?.aiAgent?.ctaLabel || base.platformSection.aiAgent.ctaLabel,
        whiteLabelNote:
          partial.platformSection?.aiAgent?.whiteLabelNote?.startsWith('El mismo agente,')
            ? base.platformSection.aiAgent.whiteLabelNote
            : partial.platformSection?.aiAgent?.whiteLabelNote || base.platformSection.aiAgent.whiteLabelNote,
        capabilities:
          Array.isArray(partial.platformSection?.aiAgent?.capabilities) &&
          partial.platformSection.aiAgent.capabilities.length > 0 &&
          !partial.platformSection.aiAgent.capabilities.some((c) => /\b24\s*\/\s*7\b/.test(c.title))
            ? partial.platformSection.aiAgent.capabilities
            : base.platformSection.aiAgent.capabilities,
        channels:
          Array.isArray(partial.platformSection?.aiAgent?.channels) &&
          partial.platformSection.aiAgent.channels.length > 0
            ? partial.platformSection.aiAgent.channels.map((ch) =>
                ch.id === 'whatsapp' && ch.badge === 'El más usado'
                  ? { ...ch, badge: 'WhatsApp Business' }
                  : ch
              )
            : base.platformSection.aiAgent.channels,
      },
    },
    proSection: {
      ...base.proSection,
      ...(partial.proSection || {}),
      modules:
        Array.isArray(partial.proSection?.modules) && partial.proSection.modules.length > 0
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
      roles:
        Array.isArray(partial.proSection?.roles) &&
        partial.proSection.roles.length === base.proSection.roles.length &&
        partial.proSection.roles.every(
          (r) =>
            r.id !== 'organizador-eventos' || r.path === '/soluciones/organizador-eventos'
        ) &&
        !partial.proSection.roles.some(
          (r) =>
            r.title === 'Profesores / Entrenadores' ||
            r.title === 'Administraciones Públicas y Ayuntamientos'
        )
          ? partial.proSection.roles
          : base.proSection.roles,
    },
    playerSection: {
      ...base.playerSection,
      ...(partial.playerSection || {}),
      title:
        partial.playerSection?.title === 'Setmio Player. Tu pádel, siempre contigo.'
          ? base.playerSection.title
          : partial.playerSection?.title || base.playerSection.title,
      subtitle:
        partial.playerSection?.subtitle ===
          'Para jugadores aficionados. Datos, entrenamientos y facilidades para mejorar.' ||
        partial.playerSection?.subtitle ===
          'Setmio Player es un producto independiente de Setmio Pro, hecho para el jugador. No es la app de tu club: es la app del jugador, que funciona con cualquier club.'
          ? base.playerSection.subtitle
          : partial.playerSection?.subtitle || base.playerSection.subtitle,
      points:
        Array.isArray(partial.playerSection?.points) &&
        partial.playerSection.points.length > 0 &&
        partial.playerSection.points[0]?.title !== 'Gestión de datos y estadísticas'
          ? partial.playerSection.points
          : base.playerSection.points,
      mockup: { ...base.playerSection.mockup, ...(partial.playerSection?.mockup || {}) },
    },
    ctaSection: {
      ...base.ctaSection,
      ...(partial.ctaSection || {}),
      eyebrow:
        typeof partial.ctaSection?.eyebrow === 'string' &&
        /suscripción modular/i.test(partial.ctaSection.eyebrow)
          ? base.ctaSection.eyebrow
          : partial.ctaSection?.eyebrow || base.ctaSection.eyebrow,
    },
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
