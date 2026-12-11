import type { SupportedLanguage } from '../../lib/i18n';
import type {
  SegmentCapability,
  SegmentDeploymentItem,
  SegmentWorkflowStep,
  SetmioProSegmentId,
} from '../../components/public/corporate/corporateData';

export interface LocalizedSegmentCopy {
  shortTitle: string;
  badge: string;
  title: string;
  headline: string;
  summary: string;
  heroDetail: string;
  highlights: string[];
  capabilities: Omit<SegmentCapability, 'imageUrl'>[];
  workflow: SegmentWorkflowStep[];
  deployment: SegmentDeploymentItem[];
  outcomeTitle: string;
  outcomes: string[];
  recommendedPlan: string;
  closingTitle: string;
  closingSubtitle: string;
}

export interface LocalizedSolutionMockupMeta {
  domain: string;
  label: string;
  contextTag: string;
}

export interface SolutionsCopy {
  hubPageTitle: string;
  detailPageTitleSuffix: string;
  breadcrumbSolutions: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  ecosystemEyebrow: string;
  ecosystemTitle: string;
  ecosystemNote: string;
  viewSolution: string;
  playerCardEyebrow: string;
  playerCardTitle: string;
  playerCardDescPre: string;
  playerCardDescPlayer: string;
  playerCardDescPost: string;
  playerCardCta: string;
  profileSummaryLabel: string;
  recommendedPlanLabel: string;
  l3TabsAria: string;
  l3Tabs: {
    capabilities: string;
    workflow: string;
    deployment: string;
  };
  capEyebrow: string;
  capTitle: string;
  capSub: string;
  workflowEyebrow: string;
  workflowTitle: string;
  deployEyebrow: string;
  deployTitle: string;
  deploySub: string;
  deployBulletsPrefix: string;
  outcomesEyebrow: string;
  installNote: string;
  otherProfilesEyebrow: string;
  otherProfilesTitle: string;
  viewAll8: string;
  ctaEyebrow: string;
  ctaHubTitle: string;
  ctaHubSub: string;
  ctaSecondary: string;
  playerAppSection: {
    pageTitle: string;
    breadcrumb: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    mediaAlt: string;
    mediaFallback: string;
    pillarsEyebrow: string;
    pillarsTitle: string;
    pillars: {
      number: string;
      title: string;
      desc: string;
      bullets: string[];
    }[];
    calloutTitle: string;
    calloutDesc: string;
    calloutCta: string;
  };
  mockupMeta: Record<SetmioProSegmentId, LocalizedSolutionMockupMeta>;
  mockupLabels: {
    clubsGreeting: string;
    clubsSub: string;
    clubsBadge: string;
    clubsOcc: string;
    clubsSplit: string;
    clubsLed: string;
    clubsWlApp: string;
    clubsPos: string;
    clubsAi: string;
    active: string;
    available: string;
    escuelasSub: string;
    escuelasTitle: string;
    escuelasBadge: string;
    escuelasRoll: string;
    escuelasAuto: string;
    profesSub: string;
    profesTitle: string;
    profesBadge: string;
    profesNotebook: string;
    profesLastSession: string;
    profesActiveStudents: string;
    adminSub: string;
    adminTitle: string;
    adminBadge: string;
    adminGateTitle: string;
    adminTempCode: string;
    adminLedRule: string;
    adminRgpd: string;
    fedSub: string;
    fedTitle: string;
    fedBadge: string;
    fedCensus: string;
    fedCheck: string;
    fedValid: string;
    equiposSub: string;
    equiposTitle: string;
    equiposBadge: string;
    equiposFund: string;
    equiposLeagueFee: string;
    equiposPaidRatio: string;
    equiposSyncNote: string;
    equiposPlayerLink: string;
    equiposSynced: string;
    proSub: string;
    proTitle: string;
    proBadge: string;
    proNextStop: string;
    proClinic: string;
    proDossier: string;
    proRequests: string;
    proActiveCount: string;
    proPortalLangs: string;
    orgSub: string;
    orgTitle: string;
    orgBadge: string;
    orgRanking: string;
    orgEventsCount: string;
    orgSiteFooter: string;
    orgOwnBrand: string;
  };
  segments: Record<SetmioProSegmentId, LocalizedSegmentCopy>;
}

const ES_SOLUTIONS: SolutionsCopy = {
  hubPageTitle: 'Soluciones | Setmio Pro y Setmio Player',
  detailPageTitleSuffix: 'Setmio Pro',
  breadcrumbSolutions: 'Soluciones',
  heroEyebrow: 'Ecosistema Setmio',
  heroTitle: 'Cada perfil del pádel con su propia herramienta conectada.',
  heroSubtitle:
    'Ocho soluciones especializadas dentro de Setmio Pro para gestionar entidades, pistas y competiciones bajo marca blanca, junto a Setmio Player para el jugador.',
  ecosystemEyebrow: 'Setmio Pro · 8 perfiles profesionales',
  ecosystemTitle: 'Elige tu perfil para ver su flujo completo.',
  ecosystemNote: '0% de comisiones por reserva',
  viewSolution: 'Ver solución',
  playerCardEyebrow: 'App independiente del jugador',
  playerCardTitle: 'Setmio Player',
  playerCardDescPre: '¿Buscas estadísticas de juego, parejas y conexión con tus clubes? Explora ',
  playerCardDescPlayer: 'Setmio Player',
  playerCardDescPost: ', la app diseñada exclusivamente para el rendimiento del jugador.',
  playerCardCta: 'Conocer Setmio Player',
  profileSummaryLabel: 'Qué incluye para este perfil',
  recommendedPlanLabel: 'Plan habitual',
  l3TabsAria: 'Secciones del perfil',
  l3Tabs: {
    capabilities: 'Capacidades clave',
    workflow: 'Flujo operativo',
    deployment: 'Implantación y operación',
  },
  capEyebrow: 'Capacidades específicas',
  capTitle: 'Herramientas diseñadas para este perfil.',
  capSub: 'Operativa diaria, control financiero y relación digital bajo tu propia marca.',
  workflowEyebrow: 'Flujo paso a paso',
  workflowTitle: 'Cómo funciona en el día a día.',
  deployEyebrow: 'Implantación y control',
  deployTitle: 'Preparado para entrar en producción sin fricción.',
  deploySub: 'Despliegue acompañado y adaptado a las necesidades reales de tu organización.',
  deployBulletsPrefix: 'Incluye',
  outcomesEyebrow: 'Resultados operativos',
  installNote:
    'Puesta en marcha guiada: configuración inicial, migración ordenada y dominio corporativo sin coste oculto.',
  otherProfilesEyebrow: 'Explorar más soluciones',
  otherProfilesTitle: 'Otros perfiles de Setmio Pro',
  viewAll8: 'Ver los 8 perfiles',
  ctaEyebrow: 'Setmio Pro · Suscripción modular con alta guiada',
  ctaHubTitle: '¿Listo para digitalizar tu entidad o actividad con marca propia?',
  ctaHubSub:
    'Configuramos tu plataforma con migración guiada, dominio personalizado y 0% de comisiones por pista.',
  ctaSecondary: 'Explorar demo',
  playerAppSection: {
    pageTitle: 'Setmio Player | App para Jugadores de Pádel',
    breadcrumb: 'Setmio Player',
    eyebrow: 'Setmio Player · Espacio Personal del Jugador',
    title: 'Analiza tu juego, tus parejas y conecta directo con tus clubes.',
    subtitle:
      'Setmio Player está centrado en el rendimiento real del jugador: estadísticas de partido, análisis de compañeros y rivales, asistente de entrenador con IA y enlace directo con las instalaciones donde compites y entrenas.',
    primaryCta: 'Acceder a Setmio Player',
    secondaryCta: 'Explorar demo',
    mediaAlt: 'Jugador de pádel de frente con su pala dentro de una pista de cristal con las puertas abiertas',
    mediaFallback: 'Setmio Player · Rendimiento Individual',
    pillarsEyebrow: 'Capacidades de Setmio Player',
    pillarsTitle: 'Diseñado para tu progresión en pista, sin ruido comercial.',
    pillars: [
      {
        number: '01',
        title: 'Estadísticas de partidos y evolución',
        desc: 'Lleva el registro completo de tus encuentros jugados, sets ganados, rachas de victorias y progresión real de tu nivel deportivo.',
        bullets: [
          'Balance por formato: partido amistoso, liga por equipos o torneo',
          'Evolución histórica de nivel y frecuencia de juego mensual',
          'Registro claro de resultados y duración de cada partido',
        ],
      },
      {
        number: '02',
        title: 'Análisis de compañeros y rivales',
        desc: 'Descubre con qué pareja obtienes mejor rendimiento, cómo rindes en drive frente a revés y tu historial contra rivales frecuentes.',
        bullets: [
          'Porcentaje de victorias desglosado por compañero habitual',
          'Historial directo frente a parejas o rivales recurrentes',
          'Comparativa equilibrada para preparar partidos de liga',
        ],
      },
      {
        number: '03',
        title: 'Asistente de entrenador con IA',
        desc: 'Un asistente táctico que interpreta tus estadísticas recientes para proponerte focos de mejora en entrenamientos y estrategia de partido.',
        bullets: [
          'Lectura clara de patrones en terceros sets o desempates',
          'Recomendaciones prácticas antes de jugar con un compañero concreto',
          'Seguimiento conectado a las observaciones de tu entrenador',
        ],
      },
      {
        number: '04',
        title: 'Conexión directa con tus clubes',
        desc: 'Vincula tu perfil con el enlace oficial de los clubes donde ya juegas para reservar pista, consultar tu saldo y ver tu PIN de acceso.',
        bullets: [
          'Acceso directo a la web de reserva propia de tu club habitual',
          'Monedero, bonos activos y pago dividido sin salir de tu entidad',
          'Código PIN para abrir puertas y encender luces al entrar a pista',
        ],
      },
    ],
    calloutTitle: '¿Gestionas un club, escuela o instalación?',
    calloutDesc:
      'Descubre Setmio Pro para reservas sin comisiones, domótica y marca blanca propia conectada con tus jugadores.',
    calloutCta: 'Conoce Setmio Pro',
  },
  mockupMeta: {
    clubes: {
      domain: 'panel.clubpadelsanmateo.es',
      label: 'Panel del Club · Cuadrante y Marca Blanca',
      contextTag: 'Marca blanca del club',
    },
    escuelas: {
      domain: 'escuela.clubpadelsanmateo.es',
      label: 'Matriz Docente · Grupos y Evaluaciones',
      contextTag: 'Grupos, niveles y asistencia',
    },
    profesores: {
      domain: 'agenda.carlosmendezpadel.es',
      label: 'Agenda Propia · Bonos y Seguimiento Técnico',
      contextTag: 'Clases, bonos y seguimiento',
    },
    administraciones: {
      domain: 'deportes.ayuntamientoejemplo.es',
      label: 'Portal Municipal · Tasas, Empadronados y PIN',
      contextTag: 'Empadronados, PIN y focos',
    },
    federaciones: {
      domain: 'competicion.federacionterritorial.es',
      label: 'Gestión Federativa · Censo y Rankings',
      contextTag: 'Censo, actas y ranking',
    },
    equipos: {
      domain: 'equipo.alamedapadel.es',
      label: 'Zona de Equipo · Convocatorias y Parejas',
      contextTag: 'Plantilla, parejas y bote',
    },
    profesionales: {
      domain: 'martincano-padel.es',
      label: 'Oficina de Atleta · Gira, Patrocinios y Clinics',
      contextTag: 'Gira, partners y clinics',
    },
    'organizador-eventos': {
      domain: 'circuito.openprimavera.es',
      label: 'Dirección de Torneo · Cuadros y Cruces',
      contextTag: 'Inscripciones, cuadros y ranking',
    },
  },
  mockupLabels: {
    clubsGreeting: 'Hola, Mateo',
    clubsSub: 'Club Pádel San Mateo · Cuadrante hoy',
    clubsBadge: '6 pistas sincronizadas',
    clubsOcc: 'Ocupación hoy',
    clubsSplit: 'Pago dividido',
    clubsLed: 'Focos LED',
    clubsWlApp: 'App blanca del club · Marca propia',
    clubsPos: 'Cuenta rápida Pista 1',
    clubsAi: 'Asistente IA WhatsApp',
    active: 'Activo',
    available: 'Disponible',
    escuelasSub: 'Planificación académica · Trimestre actual',
    escuelasTitle: 'Matriz de grupos y pistas docentes',
    escuelasBadge: '24 grupos activos',
    escuelasRoll: 'Pase de lista desde pista',
    escuelasAuto: 'Cobro mensual automático',
    profesSub: 'Carlos Méndez · Entrenador Nacional',
    profesTitle: 'Agenda de clases particulares',
    profesBadge: 'Enlace de reserva activo',
    profesNotebook: 'Cuaderno técnico del alumno',
    profesLastSession: 'Última sesión',
    profesActiveStudents: 'Bonos activos este mes',
    adminSub: 'Patronato Municipal de Deportes · Ordenanza vigente',
    adminTitle: 'Portal ciudadano de pistas públicas',
    adminBadge: 'Empadronado verificado',
    adminGateTitle: 'Apertura autónoma y auditoría',
    adminTempCode: 'Código temporal de acceso',
    adminLedRule: 'Encendido LED solo en franja reservada',
    adminRgpd: 'Alojamiento y RGPD',
    fedSub: 'Circuito Autonómico · Prueba puntuable #04',
    fedTitle: 'Mesa arbitral y orden de juego',
    fedBadge: '4 sedes conectadas',
    fedCensus: 'Censo de licencias y ranking',
    fedCheck: 'Verificación al inscribirse',
    fedValid: 'Licencia vigente',
    equiposSub: 'Liga Interclubes · Domingo 10:30 · Visitante',
    equiposTitle: 'Equipo Alameda A · Convocatoria Jornada 6',
    equiposBadge: '9 disponibles · Alineación cerrada',
    equiposFund: 'Bote común y equipación',
    equiposLeagueFee: 'Cuota inscripción liga',
    equiposPaidRatio: '11/12 pagados',
    equiposSyncNote: 'Cada jugador confirma disponibilidad y cuota desde su vista de Setmio Player.',
    equiposPlayerLink: 'Setmio Player conectado',
    equiposSynced: 'Sincronizado',
    proSub: 'Web oficial de atleta · Dominio propio',
    proTitle: 'Martín Cano · Calendario de gira y clinics',
    proBadge: 'Cuadro principal · Drive',
    proNextStop: 'PRÓXIMA CITA DEL CIRCUITO',
    proClinic: 'CLINIC EXCLUSIVO EN CLUB',
    proDossier: 'Dossier de patrocinadores y marcas',
    proRequests: 'Solicitudes corporativas',
    proActiveCount: '3 activas',
    proPortalLangs: 'Idiomas del portal',
    orgSub: 'Open Primavera · 2ª Categoría · 3 sedes anfitrionas',
    orgTitle: 'Cuadro automático y marcadores en vivo',
    orgBadge: '128 parejas inscritas · 0% comisión',
    orgRanking: 'Ranking acumulado del circuito',
    orgEventsCount: '4 pruebas',
    orgSiteFooter: 'Web y app del torneo',
    orgOwnBrand: 'Marca propia',
  },
  segments: {
    clubes: {
      shortTitle: 'Clubes',
      badge: 'Setmio Pro · Clubes',
      title: 'Clubes',
      headline: 'Operación integral de pistas, cobros y socios bajo tu propia marca.',
      summary:
        'Centraliza el cuadrante multi-sede, elimina la morosidad mediante pagos divididos directos al IBAN y automatiza iluminación y accesos en horario ampliado.',
      heroDetail:
        'Diseñado para clubes privados, centros indoor y cadenas multi-sede de 2 a 30+ pistas. Tus jugadores reservan en tu web y app de marca blanca sin intermediarios ni comisiones por pista.',
      highlights: [
        'Cuadrante táctil multi-pista con tarifas por franja',
        'Pago dividido 1/4 directo a tu cuenta bancaria',
        'Domótica LED y control de acceso por PIN o QR',
        'TPV de bar, tienda pro-shop y facturación AEAT (solo España)',
      ],
      capabilities: [
        {
          title: 'Cuadrante reactivo y tarifas dinámicas',
          desc: 'Control de reservas en tiempo real para pistas indoor, exteriores e individuales con reglas por socio o franja horaria.',
          bullets: [
            'Tarifas valle y pico diferenciadas por día y tipo de socio',
            'Bloqueos por mantenimiento, torneos o clases de escuela',
            'Gestión multi-sede unificada desde un mismo panel',
          ],
          specLabel: 'Sincronización instantánea entre recepción, web y app',
          imageAlt: 'Recepción de club de pádel moderno con vistas a pista indoor de cristal',
        },
        {
          title: 'Cobro directo y cobro dividido entre jugadores',
          desc: 'Cada jugador abona su parte de la pista con Bizum, tarjeta o monedero del club antes de entrar.',
          bullets: [
            'Liquidación directa en tu cuenta bancaria sin retenciones',
            'Monedero digital de club con recargas bonificadas',
            'Cobro automático de suplementos de luz o alquiler de palas',
          ],
          specLabel: 'Compatible con Redsys, Stripe, Bizum y SEPA',
          imageAlt: 'Partido de pádel en pista indoor iluminada con paredes de cristal',
        },
        {
          title: 'Control de luces y apertura automática',
          desc: 'Opera en horarios de mañana y noche sin recepcionista presencial manteniendo el control de acceso.',
          bullets: [
            'Encendido de focos LED 5 minutos antes del partido',
            'Apagado automático tras un margen configurable de cortesía',
            'Códigos PIN temporales por reserva para tornos y puertas',
          ],
          specLabel: 'Control de luces y accesos con memoria horaria local',
          imageAlt: 'Cerradura electrónica con teclado PIN en puerta de cristal hacia pista cubierta de pádel',
        },
        {
          title: 'TPV integrado y marca blanca propia',
          desc: 'Bar, tienda y presencia digital propia bajo tu dominio corporativo sin fugas hacia clubes rivales.',
          bullets: [
            'Cargo directo de consumiciones a la cuenta de la pista',
            'Control de stock y prueba de palas (Test Center)',
            'Web pública y app móvil instalable con tu logotipo y dominio',
          ],
          specLabel: 'Conexión segura dedicada y facturación VeriFactu (solo España)',
          imageAlt: 'Mostrador de recepción, tienda pro-shop con palas y pista de pádel al fondo',
        },
      ],
      workflow: [
        {
          number: '01',
          title: 'Reserva en tu marca blanca',
          desc: 'El jugador accede al enlace propio de tu club, elige pista y divide el importe entre los participantes.',
        },
        {
          number: '02',
          title: 'Validación y PIN de acceso',
          desc: 'Al completarse el pago, el sistema emite el código PIN temporal y programa el circuito eléctrico de la pista.',
        },
        {
          number: '03',
          title: 'Juego y consumo en pista',
          desc: 'La iluminación se enciende automáticamente y el personal anota bebidas o bolas en el TPV táctil en dos toques.',
        },
        {
          number: '04',
          title: 'Cierre contable automático',
          desc: 'Cada movimiento queda conciliado en caja y preparado para exportación fiscal mensual.',
        },
      ],
      deployment: [
        {
          label: 'Traspaso de base actual',
          value: 'Migración guiada',
          detail: 'Incorporación ordenada de socios, tarifas, bonos y saldos activos antes de abrir.',
          points: [
            'Revisión conjunta del catálogo de pistas',
            'Validación previa del cuadrante antes del lanzamiento',
          ],
        },
        {
          label: 'Identidad del club',
          value: 'Dominio propio',
          detail: 'Web de reservas y app instalable con logotipo, colores y dominio corporativo.',
          points: [
            'Sin presencia de otros clubes en tu canal',
            'Asistente IA entrenado con tus reglas y tarifas',
          ],
        },
        {
          label: 'Liquidación de cobros',
          value: '0% por pista',
          detail: 'Suscripción modular con ingreso directo al IBAN del club en cada reserva o TPV.',
          points: [
            'Pago dividido entre los 4 jugadores',
            'Facturación preparada para AEAT y VeriFactu (solo España)',
          ],
        },
      ],
      outcomeTitle: 'Impacto operativo en clubes activos',
      outcomes: [
        'Eliminación de reservas impagadas mediante cobro previo fraccionado',
        'Reducción drástica de llamadas repetitivas en recepción',
        'Ahorro eléctrico en pistas sin uso o partidos cancelados',
        'Retención del socio dentro de la identidad y canal del club',
      ],
      recommendedPlan: 'Club & Academia',
      closingTitle: 'Incorpora Setmio Pro en tu club sin perder tu marca',
      closingSubtitle:
        'Configuramos tus pistas, pagos divididos, dominio propio y domótica con puesta en marcha guiada.',
    },
    escuelas: {
      shortTitle: 'Escuelas',
      badge: 'Setmio Pro · Escuelas',
      title: 'Escuelas',
      headline: 'Organiza grupos, niveles, monitores y cuotas recurrentes sin hojas de cálculo.',
      summary:
        'Diseñado para escuelas de pádel con volumen alto de alumnos, trimestres estructurados, recuperaciones de clase y remesas bancarias automáticas.',
      heroDetail:
        'Unifica la planificación académica con la disponibilidad real de pistas. Asigna entrenadores, controla asistencia desde el móvil en pista y automatiza el cobro mensual o trimestral de cada alumno.',
      highlights: [
        'Agrupación por nivel, edad y disponibilidad horaria',
        'Remesas SEPA y cobro recurrente con tarjeta',
        'Control de asistencia y gestión de recuperaciones',
        'Comunicación directa con familias y alumnos',
      ],
      capabilities: [
        {
          title: 'Matriz de grupos y niveles',
          desc: 'Clasifica alumnos por nivel técnico, categoría infantil o adulto y franja horaria preferida.',
          bullets: [
            'Listas de espera automáticas ante bajas de plaza',
            'Seguimiento de ocupación por grupo y monitor',
            'Traspaso ágil entre temporadas o trimestres',
          ],
          specLabel: 'Vista semanal por pista docente y horario',
          imageAlt: 'Entrenador con carro de bolas dirigiendo una clase grupal de pádel en pista de cristal',
        },
        {
          title: 'Facturación académica y remesas SEPA',
          desc: 'Olvida el seguimiento manual de recibos, transferencias o pagos en efectivo en recepción.',
          bullets: [
            'Generación automática de remesas bancarias SEPA en un clic',
            'Cobro recurrente mensual, trimestral o por bono',
            'Control claro de cuotas pendientes y descuentos familiares',
          ],
          specLabel: 'Conciliación automática por alumno y tutor',
          imageAlt: 'Zona social y recepción de academia junto a pistas indoor de pádel',
        },
        {
          title: 'Asistencia y recuperación de clases',
          desc: 'Los profesores registran faltas en segundos desde pista y el alumno solicita recuperación en huecos libres.',
          bullets: [
            'Aviso previo de ausencia con liberación automática de plaza',
            'Reglas de caducidad y cupo máximo de recuperaciones',
            'Historial completo de sesiones impartidas por grupo',
          ],
          specLabel: 'Acceso móvil ligero para todo el equipo docente',
          imageAlt: 'Profesor y alumna revisando indicaciones técnicas junto a la red en pista acristalada',
        },
        {
          title: 'Evaluación técnica periódica',
          desc: 'Comparte informes estructurados de evolución de golpeo, táctica y objetivos con cada alumno.',
          bullets: [
            'Rúbricas configurables por etapa formativa',
            'Evolución del nivel deportivo vinculada a la ficha',
            'Portal privado para consulta de padres y jugadores',
          ],
          specLabel: 'Histórico técnico trimestral descargable',
          imageAlt: 'Jugadora de pádel de frente dentro de una pista panorámica de cristal',
        },
      ],
      workflow: [
        {
          number: '01',
          title: 'Inscripción y prueba de nivel',
          desc: 'El alumno se registra online indicando su disponibilidad y recibe asignación al grupo adecuado.',
        },
        {
          number: '02',
          title: 'Reserva fija de pistas y monitores',
          desc: 'El cuadrante bloquea automáticamente las pistas docentes durante toda la temporada sin solapamientos.',
        },
        {
          number: '03',
          title: 'Pase de lista desde pista',
          desc: 'Cada monitor marca asistencia y notas técnicas desde su teléfono al comenzar la sesión.',
        },
        {
          number: '04',
          title: 'Liquidación recurrente mensual',
          desc: 'Las cuotas se cobran de forma automatizada el día configurado con envío de recibo.',
        },
      ],
      deployment: [
        {
          label: 'Estructura docente',
          value: 'Por niveles',
          detail: 'Configuración de grupos infantiles, adultos y tecnificación enlazada a las pistas del centro.',
          points: [
            'Asignación fija de monitores por temporada',
            'Control móvil de asistencia y recuperaciones',
          ],
        },
        {
          label: 'Gestión de recibos',
          value: 'Cuotas al día',
          detail: 'Cobros mensuales o trimestrales automatizados con descuentos familiares y control de bajas.',
          points: [
            'Recibos periódicos vinculados a cada alumno',
            'Listas de espera con aviso automático de plaza',
          ],
        },
        {
          label: 'Relación con familias',
          value: 'Portal alumno',
          detail: 'Consulta de horario, recuperaciones disponibles e informes periódicos desde el móvil.',
          points: [
            'Comunicación directa con tutores y jugadores',
            'Histórico de evaluaciones por trimestre',
          ],
        },
      ],
      outcomeTitle: 'Control docente y administrativo',
      outcomes: [
        'Ahorro semanal de horas de coordinación y mensajería dispersa',
        'Cero errores en asignación de profesores o pistas duplicadas',
        'Aprovechamiento de plazas vacantes mediante recuperaciones ordenadas',
        'Visibilidad real de rentabilidad por grupo y franja docente',
      ],
      recommendedPlan: 'Club & Academia',
      closingTitle: 'Ordena tu escuela y automatiza los recibos mensuales',
      closingSubtitle:
        'Importamos tus grupos, niveles y alumnos activos con calendario docente integrado y portal para familias.',
    },
    profesores: {
      shortTitle: 'Profesores',
      badge: 'Setmio Pro · Profesores',
      title: 'Profesores',
      headline: 'Tu agenda profesional, bonos de alumnos y seguimiento técnico en un solo lugar.',
      summary:
        'Para entrenadores independientes o directores técnicos que necesitan ordenar sus clases particulares, bonos de sesiones y progreso de sus jugadores.',
      heroDetail:
        'Opera con una imagen profesional propia sin depender de cuadernos ni chats interminables. Gestiona clases individuales o en parejas, controla bonos consumidos y documenta el progreso de cada jugador.',
      highlights: [
        'Agenda personal con reserva de clases y bonos',
        'Portal web propio del entrenador con marca personal',
        'Ficha técnica individual con objetivos y vídeos/notas',
        'Control de ingresos y sesiones pendientes por alumno',
      ],
      capabilities: [
        {
          title: 'Agenda y reserva de clases particulares',
          desc: 'Publica tus franjas disponibles y deja que tus alumnos reserven o reprogramen respetando tu política de cancelación.',
          bullets: [
            'Sesiones individuales, dúos o grupos reducidos',
            'Bloqueo automático de descansos y desplazamientos entre clubes',
            'Recordatorios automáticos previos a cada clase',
          ],
          specLabel: 'Sincronización con calendario personal del técnico',
          imageAlt: 'Entrenador de pádel y alumno dialogando frente a la red en pista indoor',
        },
        {
          title: 'Bonos de clases y cobro ágil',
          desc: 'Vende bonos de 5, 10 o 20 sesiones con descuento automático de clases asistidas.',
          bullets: [
            'Saldo de clases restantes visible para profesor y alumno',
            'Renovación sencilla con aviso al quedar 1 sesión',
            'Registro claro de ingresos mensuales por tipo de clase',
          ],
          specLabel: 'Sin cobros olvidados ni confusión de sesiones',
          imageAlt: 'Entrenador junto a carro de bolas organizando bonos de sesiones en pista de cristal',
        },
        {
          title: 'Cuaderno técnico del jugador',
          desc: 'Anota correcciones de derecha, bandeja, volea y posicionamiento tras cada entrenamiento.',
          bullets: [
            'Objetivos tácticos y ejercicios recomendados por sesión',
            'Evolución comparativa por áreas de juego',
            'Historial accesible para el alumno tras la clase',
          ],
          specLabel: 'Metodología estructurada y profesional',
          imageAlt: 'Entrenador observando técnica y desplazamientos de alumnos en pista de pádel',
        },
        {
          title: 'Web personal de marca propia',
          desc: 'Presenta tu metodología, tarifas y sedes donde impartes clase desde tu propio enlace profesional.',
          bullets: [
            'Biografía deportiva, titulaciones y sedes habituales',
            'Formulario directo de prueba de nivel y contacto',
            'Sin necesidad de conocimientos técnicos de diseño web',
          ],
          specLabel: 'Lista para compartir en perfil social o WhatsApp',
          imageAlt: 'Pista panorámica de cristal iluminada para entrenamiento personalizado',
        },
      ],
      workflow: [
        {
          number: '01',
          title: 'Configura tus franjas y tarifas',
          desc: 'Define horarios de clase, precios por sesión o bono y clubes donde impartes entrenamiento.',
        },
        {
          number: '02',
          title: 'Comparte tu enlace de reserva',
          desc: 'Tus alumnos consultan huecos libres en tiempo real y confirman su clase en segundos.',
        },
        {
          number: '03',
          title: 'Imparte y registra progreso',
          desc: 'Al finalizar la hora, marcas asistencia para descontar del bono y añades una nota técnica breve.',
        },
        {
          number: '04',
          title: 'Controla tu facturación mensual',
          desc: 'Consulta sesiones impartidas, bonos activos y liquidación por club o alumno al instante.',
        },
      ],
      deployment: [
        {
          label: 'Inicio de actividad',
          value: 'Agenda lista',
          detail: 'Publicación de franjas libres, tarifas por clase y bonos personales en un enlace propio.',
          points: [
            'Compatible con clases sueltas, dúos o grupos',
            'Reglas claras de antelación y cancelación',
          ],
        },
        {
          label: 'Operativa móvil',
          value: 'Sin sede fija',
          detail: 'Trabaja con tus alumnos aunque impartas sesiones en distintos clubes o pistas.',
          points: [
            'Bloqueo automático de tiempos de desplazamiento',
            'Control visual de sesiones restantes por bono',
          ],
        },
        {
          label: 'Marca personal',
          value: 'Ficha técnica',
          detail: 'Espacio profesional para mostrar tu trayectoria, metodología y notas de evolución.',
          points: [
            'Resumen post-clase accesible para el alumno',
            'Registro ordenado de ingresos mensuales',
          ],
        },
      ],
      outcomeTitle: 'Ventajas para el entrenador',
      outcomes: [
        'Fin de la gestión manual de cambios de hora por WhatsApp',
        'Transparencia total en el consumo de bonos de clases',
        'Seguimiento técnico diferencial frente a entrenadores informales',
        'Escalabilidad para ampliar alumnos sin más carga administrativa',
      ],
      recommendedPlan: 'Esencial',
      closingTitle: 'Profesionaliza tus clases y bonos con tu propia agenda',
      closingSubtitle:
        'Organiza alumnos, bonos de sesiones y seguimiento técnico desde cualquier club donde entrenes.',
    },
    administraciones: {
      shortTitle: 'Administraciones Públicas',
      badge: 'Setmio Pro · Administraciones Públicas',
      title: 'Administraciones Públicas',
      headline: 'Pistas municipales accesibles, trazables y automatizadas sin personal permanente.',
      summary:
        'Digitaliza instalaciones deportivas municipales con validación de empadronamiento, tasas públicas diferenciadas, apertura autónoma por PIN y control contable completo.',
      heroDetail:
        'Permite que cualquier ciudadano reserve una pista municipal de forma transparente y acceda mediante código PIN con encendido automático de iluminación, cumpliendo requisitos de seguridad, auditoría y accesibilidad.',
      highlights: [
        'Tarifas diferenciadas para empadronados y clubes locales',
        'Acceso autónomo por PIN y control energético de focos',
        'Trazabilidad íntegra de reservas, usos y recaudación',
        'Portal ciudadano accesible y conforme a RGPD europeo',
      ],
      capabilities: [
        {
          title: 'Reglas de servicio público y empadronamiento',
          desc: 'Configura precios públicos oficiales, cupos semanales por ciudadano y prioridad para vecinos empadronados.',
          bullets: [
            'Validación de perfil residente o abonado deportivo municipal',
            'Límites de antelación y reservas activas para evitar acaparamiento',
            'Reserva de pistas para escuelas municipales y asociaciones',
          ],
          specLabel: 'Adaptable a ordenanzas fiscales municipales',
          imageAlt: 'Pistas municipales de pádel exteriores con cerramiento acristalado y focos LED al atardecer',
        },
        {
          title: 'Apertura sin conserje y ahorro energético',
          desc: 'Elimina recogidas de llaves en dependencias municipales y evita que los focos permanezcan encendidos sin uso.',
          bullets: [
            'Código PIN único válido solo durante la franja reservada',
            'Activación automática de iluminación únicamente si hay reserva',
            'Registro auditable de aperturas y consumos eléctricos',
          ],
          specLabel: 'Apto para complejos dispersos y pistas rurales',
          imageAlt: 'Acceso autónomo a pista deportiva mediante cerradura electrónica con código PIN',
        },
        {
          title: 'Transparencia y reporting para intervención',
          desc: 'Informes claros de ocupación por pista, tramos horarios, recaudación y exenciones para auditoría municipal.',
          bullets: [
            'Desglose completo de ingresos por tasa, fecha y canal',
            'Exportación en formatos estándar para contabilidad pública',
            'Registro íntegro de anulaciones y devoluciones autorizadas',
          ],
          specLabel: 'Alojamiento seguro en la Unión Europea',
          imageAlt: 'Pistas de pádel iluminadas con control energético centralizado',
        },
        {
          title: 'Portal ciudadano multidioma y accesible',
          desc: 'Interfaz limpia con identidad del ayuntamiento o patronato de deportes, optimizada para móvil y lectura clara.',
          bullets: [
            'Soporte multidioma nativo (castellano, gallego, catalán, valenciano, euskera, inglés)',
            'Pago electrónico conforme a pasarelas institucionales',
            'Aviso inmediato ante cierres por meteorología o mantenimiento',
          ],
          specLabel: 'Integrable en la web municipal existente',
          imageAlt: 'Ciudadanos jugando al pádel en pistas públicas con paredes de cristal',
        },
      ],
      workflow: [
        {
          number: '01',
          title: 'Configuración de ordenanza y pistas',
          desc: 'Parametrizamos tasas para empadronados, horarios de apertura y reglas de cesión a clubes locales.',
        },
        {
          number: '02',
          title: 'Reserva ciudadana verificada',
          desc: 'El vecino selecciona instalación y franja horaria desde el portal del ayuntamiento y abona la tasa.',
        },
        {
          number: '03',
          title: 'Acceso autónomo con PIN',
          desc: 'Recibe su código temporal para abrir la puerta peatonal y activa los focos durante su partido.',
        },
        {
          number: '04',
          title: 'Auditoría e informe de uso',
          desc: 'El área de deportes consulta métricas reales de ocupación y liquidación mensual en un clic.',
        },
      ],
      deployment: [
        {
          label: 'Marco público',
          value: 'Ordenanzas',
          detail: 'Adaptación fiel de tasas públicas, bonificaciones a empadronados y cupos de reserva.',
          points: [
            'Validación de perfil residente o abonado',
            'Cupos reservados para escuelas municipales',
          ],
        },
        {
          label: 'Acceso y energía',
          value: 'PIN autónomo',
          detail: 'Apertura de pistas sin conserje presencial y encendido de focos solo durante el uso.',
          points: [
            'Compatible con electricistas e instaladores locales',
            'Registro auditable de accesos y consumos',
          ],
        },
        {
          label: 'Seguridad y datos',
          value: 'RGPD Europeo',
          detail: 'Alojamiento en la Unión Europea y exportación clara para intervención municipal.',
          points: [
            'Desglose por instalación, tasa y franja',
            'Soporte multilingüe nativo para la ciudadanía',
          ],
        },
      ],
      outcomeTitle: 'Beneficios para el municipio',
      outcomes: [
        'Ampliación real del horario ciudadano sin ampliar turnos de conserjería',
        'Reparto justo y transparente de instalaciones entre vecinos y escuelas',
        'Reducción comprobable del gasto eléctrico en pistas exteriores e indoor',
        'Eliminación de gestiones presenciales en registros o polideportivos',
      ],
      recommendedPlan: 'A medida',
      closingTitle: 'Digitaliza tus pistas municipales con acceso autónomo',
      closingSubtitle:
        'Tasas para empadronados, apertura por PIN, encendido de focos y reporting conforme a normativa pública.',
    },
    federaciones: {
      shortTitle: 'Federaciones',
      badge: 'Setmio Pro · Federaciones',
      title: 'Federaciones',
      headline: 'Licencias, circuitos oficiales, ligas interclubes y rankings conectados en tiempo real.',
      summary:
        'Infraestructura centralizada para federaciones que coordinan clubes afiliados, jueces árbitros, pruebas puntuables y selecciones autonómicas o nacionales.',
      heroDetail:
        'Conecta directamente a la federación con los clubes sede sin duplicar inscripciones ni actas en papel. Centraliza licencias activas, calendarios de competición, cuadros oficiales y cálculo automático de puntuación.',
      highlights: [
        'Censo único de licencias federativas y clubes afiliados',
        'Motor de circuitos oficiales, fases previas y cuadros',
        'Actas digitales para jueces árbitros en pista',
        'Rankings autonómicos y por categorías actualizados al instante',
      ],
      capabilities: [
        {
          title: 'Gestión de licencias y clubes afiliados',
          desc: 'Control unificado de altas, renovaciones anuales, categorías de edad y validación de habilitación competitiva.',
          bullets: [
            'Verificación instantánea de licencia vigente al inscribirse',
            'Directorio estructurado de clubes sede y técnicos titulados',
            'Gestión de cuotas federativas y seguros deportivos',
          ],
          specLabel: 'Base de datos centralizada y auditable',
          imageAlt: 'Pabellón oficial de competición con varias pistas acristaladas y graderío federativo',
        },
        {
          title: 'Circuitos, torneos y ligas por equipos',
          desc: 'Orquesta pruebas absolutas, de menores, veteranos y ligas federadas multi-sede con cientos de parejas.',
          bullets: [
            'Cálculo automático de cabezas de serie según ranking vigente',
            'Asignación multi-club cuando una prueba usa varias sedes',
            'Gestión de enfrentamientos por equipos y actas de capitanes',
          ],
          specLabel: 'Cuadros eliminatorios, grupos y consolación',
          imageAlt: 'Partido oficial de torneo con juez árbitro en silla y pista panorámica de cristal',
        },
        {
          title: 'Mesa arbitral y publicación en vivo',
          desc: 'Los árbitros introducen resultados desde tablet o móvil y la clasificación y próximos cruces se actualizan al instante.',
          bullets: [
            'Control de órdenes de juego por club, pista y hora',
            'Validación de W.O., incidencias y observaciones arbitrales',
            'Consulta pública limpia de horarios y resultados para jugadores',
          ],
          specLabel: 'Cero PDFs desactualizados o cuadros manuales',
          imageAlt: 'Encuentro federado en pista central acristalada bajo iluminación de competición',
        },
        {
          title: 'Portal institucional de marca blanca',
          desc: 'Despliegue bajo el dominio oficial de la federación con normativa, circulares y estadísticas históricas.',
          bullets: [
            'Histórico deportivo por jugador y temporada',
            'Comunicación segmentada a clubes, técnicos y federados',
            'Exportación de datos para organismos superiores',
          ],
          specLabel: 'Arquitectura multi-delegación territorial',
          imageAlt: 'Pista principal acristalada en sede oficial de competición',
        },
      ],
      workflow: [
        {
          number: '01',
          title: 'Publicación del calendario oficial',
          desc: 'La federación abre el calendario de pruebas y vincula los clubes sede encargados de acoger cada jornada.',
        },
        {
          number: '02',
          title: 'Inscripción validada por licencia',
          desc: 'Parejas y equipos formalizan inscripción comprobando automáticamente licencia activa y categoría.',
        },
        {
          number: '03',
          title: 'Sorteo, orden de juego y actas',
          desc: 'Se generan cuadros y horarios respetando restricciones; los jueces actualizan marcadores en directo.',
        },
        {
          number: '04',
          title: 'Actualización de ranking oficial',
          desc: 'Al cerrarse el cuadro, los puntos se suman automáticamente al ranking oficial de la temporada.',
        },
      ],
      deployment: [
        {
          label: 'Censo federativo',
          value: 'Licencias',
          detail: 'Base centralizada de jugadores, clubes afiliados, técnicos y vigencia competitiva.',
          points: [
            'Comprobación automática al inscribirse a prueba',
            'Gestión unificada por delegaciones territoriales',
          ],
        },
        {
          label: 'Competición oficial',
          value: 'Circuito vivo',
          detail: 'Publicación de calendarios, cabezas de serie por ranking y actas arbitrales en directo.',
          points: [
            'Coordinación de torneos en clubes sede',
            'Actualización inmediata de puntos tras cada cuadro',
          ],
        },
        {
          label: 'Permisos por rol',
          value: 'Comités',
          detail: 'Accesos diferenciados para comité de competición, jueces árbitros y directivos.',
          points: [
            'Control de W.O., incidencias y sanciones',
            'Portal institucional bajo dominio federativo',
          ],
        },
      ],
      outcomeTitle: 'Solidez institucional y competitiva',
      outcomes: [
        'Fin de errores manuales en cabezas de serie o puntuación',
        'Coordinación fluida entre comité de competición y clubes sede',
        'Transparencia inmediata para jugadores, técnicos y patrocinadores',
        'Reducción drástica de carga operativa en cada fin de semana de prueba',
      ],
      recommendedPlan: 'A medida',
      closingTitle: 'Centraliza licencias, circuitos y rankings federativos',
      closingSubtitle:
        'Conecta clubes sede, jueces árbitros y deportistas desde un portal único bajo tu dominio oficial.',
    },
    equipos: {
      shortTitle: 'Equipos',
      badge: 'Setmio Pro · Equipos',
      title: 'Equipos',
      headline: 'Organiza plantillas, convocatorias, alineaciones y cuotas de equipo sin depender de un club.',
      summary:
        'Solución dedicada para equipos de liga interclubes, colectivos corporativos o grupos competitivos que contratan Setmio directamente para gestionar su temporada.',
      heroDetail:
        'Muchos equipos compiten en ligas territoriales o entrenan en diferentes instalaciones sin contar con el software de un único club. Setmio permite al capitán o gestor del equipo profesionalizar su plantilla, convocatorias, tesorería y rendimiento colectivo.',
      highlights: [
        'Gestión de plantilla completa, categorías y capitanía',
        'Encuestas de disponibilidad y convocatorias por jornada',
        'Constructor de parejas y alineaciones según nivel y lado',
        'Bote común del equipo, cuotas de equipación e inscripciones',
      ],
      capabilities: [
        {
          title: 'Plantilla, disponibilidad y convocatorias',
          desc: 'Olvida listas infinitas en grupos de mensajería para saber quién puede jugar el domingo.',
          bullets: [
            'Confirmación de asistencia por jornada en un toque',
            'Control de rotación y partidos jugados por cada integrante',
            'Notificaciones automáticas ante bajas de última hora',
          ],
          specLabel: 'Visibilidad inmediata para capitanes y entrenadores',
          imageAlt: 'Jugadores de equipo de pádel reunidos junto a la red planificando su jornada de liga',
        },
        {
          title: 'Alineaciones y parejas óptimas',
          desc: 'Configura las 3, 4 o 5 parejas de cada enfrentamiento combinando posiciones de drive/revés y compatibilidad.',
          bullets: [
            'Histórico de resultados por pareja dentro del equipo',
            'Respeto automático a orden de ranking exigido por la liga',
            'Envío de convocatoria oficial y hora de encuentro al grupo',
          ],
          specLabel: 'Preparado para ligas SNP, federadas o sociales',
          imageAlt: 'Pareja compitiendo en pista central durante enfrentamiento de liga por equipos',
        },
        {
          title: 'Tesorería compartida y pagos de equipo',
          desc: 'Centraliza cuotas de inscripción, equipaciones, alquiler de pistas de entrenamiento y desplazamientos.',
          bullets: [
            'Reparto transparente de gastos entre los jugadores convocados',
            'Seguimiento claro de cuotas pagadas y pendientes',
            'Control de talla de equipación y entregas de material',
          ],
          specLabel: 'Cero adelantos de dinero sin control para el capitán',
          imageAlt: 'Zona social del club y pro-shop para gestión de equipaciones y encuentros de equipo',
        },
        {
          title: 'Calendario multi-sede y estadísticas',
          desc: 'Centraliza entrenamientos, partidos de liga como local o visitante y rendimiento de la temporada.',
          bullets: [
            'Historial de enfrentamientos contra equipos rivales',
            'Clasificación, sets a favor y racha del colectivo',
            'Enlace directo a las pistas reservadas para entrenamientos',
          ],
          specLabel: 'Funciona aunque el equipo juegue en varios clubes',
          imageAlt: 'Pista oficial acristalada durante jornada de competición interclubes',
        },
      ],
      workflow: [
        {
          number: '01',
          title: 'Alta del equipo y plantilla',
          desc: 'El capitán crea el espacio del equipo, invita a sus jugadores y define posición habitual y categoría.',
        },
        {
          number: '02',
          title: 'Publicación del calendario de liga',
          desc: 'Se cargan jornadas, entrenamientos y desplazamientos con fechas y horarios límite de disponibilidad.',
        },
        {
          number: '03',
          title: 'Convocatoria y cierre de parejas',
          desc: 'Con las respuestas confirmadas, el capitán fija la alineación y publica el parte de jornada.',
        },
        {
          number: '04',
          title: 'Actas, estadísticas y balance',
          desc: 'Tras cada eliminatoria se registran resultados para seguir el rendimiento colectivo y ajustar parejas.',
        },
      ],
      deployment: [
        {
          label: 'Puesta en marcha',
          value: 'Autónomo',
          detail: 'Crea tu plantilla e invita a los jugadores sin depender de que un club use la plataforma.',
          points: [
            'Definición de posición drive/revés y categoría',
            'Encuestas rápidas de disponibilidad por jornada',
          ],
        },
        {
          label: 'Preparación de cruce',
          value: 'Alineaciones',
          detail: 'Ordena las parejas respetando ranking de liga y comparte la convocatoria oficial.',
          points: [
            'Rotación equilibrada de partidos jugados',
            'Historial conjunto de resultados por pareja',
          ],
        },
        {
          label: 'Organización interna',
          value: 'Bote común',
          detail: 'Reparto transparente de inscripciones, pistas de entreno y entrega de equipaciones.',
          points: [
            'Control claro de pagos pendientes por jugador',
            'Convocatorias visibles desde Setmio Player',
          ],
        },
      ],
      outcomeTitle: 'Por qué los equipos eligen Setmio',
      outcomes: [
        'Ahorro de horas semanales al capitán organizando jornadas',
        'Criterios objetivos para formar parejas competitivas',
        'Control limpio de cuotas, inscripciones y equipaciones',
        'Experiencia profesional para ligas amateurs, empresa y federadas',
      ],
      recommendedPlan: 'Esencial',
      closingTitle: 'Organiza tu plantilla y alineaciones sin depender de un club',
      closingSubtitle:
        'Coordina disponibilidad, parejas, bote común y convocatorias en cuestión de minutos cada jornada.',
    },
    profesionales: {
      shortTitle: 'Jugador Profesional',
      badge: 'Setmio Pro · Jugador Profesional',
      title: 'Jugador Profesional',
      headline: 'Tu oficina digital de carrera deportiva, patrocinadores, clinics y presencia propia.',
      summary:
        'Portal profesional para atletas de circuito que centraliza calendario de torneos, acuerdos con marcas, clinics exclusivos y venta de equipación.',
      heroDetail:
        'Construye un activo digital propio al margen de redes sociales cambiantes. Presenta tu temporada, gestiona solicitudes de eventos corporativos o clinics y ofrece a patrocinadores métricas reales de alcance.',
      highlights: [
        'Web oficial de atleta con dominio personalizado',
        'Agenda pública de torneos, exhibiciones y clinics',
        'Escaparate estructurado para marcas patrocinadoras',
        'Gestión de solicitudes de eventos y pro-ams',
      ],
      capabilities: [
        {
          title: 'Web oficial del atleta bajo dominio propio',
          desc: 'Presencia digital profesional con biografía, palmarés, ranking actualizado y dossier multimedia.',
          bullets: [
            'Dominio personalizado con diseño editorial adaptado a tu imagen',
            'Sección de noticias, resultados por torneo y galería oficial',
            'Disponible en varios idiomas para gira internacional',
          ],
          specLabel: 'Imagen propia lista para prensa y sponsors',
          imageAlt: 'Jugador profesional de pádel posando con su equipamiento oficial en pista central',
        },
        {
          title: 'Portal de patrocinadores y marcas',
          desc: 'Da visibilidad ordenada a patrocinadores principales, equipamiento oficial y activaciones compartidas.',
          bullets: [
            'Espacios jerarquizados por categoría de patrocinio',
            'Informe de impacto de temporada y presencia en calendario',
            'Contacto directo para nuevas propuestas comerciales',
          ],
          specLabel: 'Profesionaliza la relación con sponsors',
          imageAlt: 'Dos profesionales de pádel celebrando un punto en pista central con público',
        },
        {
          title: 'Clinics, pro-ams y eventos corporativos',
          desc: 'Publica fechas disponibles para clubes o empresas interesadas en contratar jornadas contigo.',
          bullets: [
            'Inscripción directa para socios en clinics exclusivos',
            'Gestión ordenada de solicitudes de clubes y marcas',
            'Coordinación con agenda de competición sin solapamientos',
          ],
          specLabel: 'Nueva línea de ingresos fuera de premios de torneo',
          imageAlt: 'Pista panorámica nocturna preparada para evento corporativo o clinic de pádel',
        },
        {
          title: 'Equipación oficial y comunidad directa',
          desc: 'Canal propio para mostrar tu pala, línea textil y productos oficiales sin intermediarios.',
          bullets: [
            'Catálogo limpio enlazado a tu web personal',
            'Formulario para clubes, escuelas y seguidores',
            'Gestión delegable en tu mánager o equipo de comunicación',
          ],
          specLabel: 'Control compartido con permisos para tu representante',
          imageAlt: 'Mostrador de material oficial con palas y equipación deportiva de jugador',
        },
      ],
      workflow: [
        {
          number: '01',
          title: 'Personalización de marca del atleta',
          desc: 'Configuramos tu web oficial, colores, sponsors actuales y biografía deportiva bajo tu dominio.',
        },
        {
          number: '02',
          title: 'Sincronización de gira y clinics',
          desc: 'Publicas el calendario de torneos y las ventanas libres para clínicas o eventos de marca.',
        },
        {
          number: '03',
          title: 'Gestión de solicitudes y eventos',
          desc: 'Clubes y empresas solicitan fechas y tu representante coordina horarios, condiciones y difusión.',
        },
        {
          number: '04',
          title: 'Balance de temporada y socios',
          desc: 'Recopila alcance, actividad y resultados en un dossier claro para renovar o captar patrocinadores.',
        },
      ],
      deployment: [
        {
          label: 'Imagen de carrera',
          value: 'Marca propia',
          detail: 'Web oficial y dossier de atleta bajo tu dominio sin depender de algoritmos sociales.',
          points: [
            'Idiomas configurables para circuito internacional',
            'Palmarés, calendario y galería siempre al día',
          ],
        },
        {
          label: 'Comercial y eventos',
          value: 'Patrocinios',
          detail: 'Espacio jerarquizado para marcas y recepción ordenada de solicitudes para clinics.',
          points: [
            'Agenda bloqueada acorde a calendario de torneos',
            'Permisos delegados para mánager o representante',
          ],
        },
        {
          label: 'Conexión con clubes',
          value: 'Exhibiciones',
          detail: 'Gestión directa de pro-ams e inscripciones cuando visitas clubes anfitriones.',
          points: [
            'Comunicación clara de condiciones y disponibilidad',
            'Escaparate para línea textil o pala oficial',
          ],
        },
      ],
      outcomeTitle: 'Valor para tu carrera fuera y dentro de la pista',
      outcomes: [
        'Activos digitales propios independientes de redes de terceros',
        'Mayor atractivo comercial ante marcas patrocinadoras y clubes',
        'Gestión delegable y ordenada entre torneos y viajes',
        'Monetización directa de clinics y jornadas corporativas',
      ],
      recommendedPlan: 'Esencial',
      closingTitle: 'Centraliza tu gira, patrocinadores y clinics en un portal propio',
      closingSubtitle:
        'Presenta tu imagen profesional con calendario en vivo y gestión ordenada para tu equipo o representante.',
    },
    'organizador-eventos': {
      shortTitle: 'Organizador de Eventos',
      badge: 'Setmio Pro · Organizador de Eventos',
      title: 'Organizador de Eventos',
      headline: 'Gestiona torneos, ligas y circuitos enteros sin depender de la recepción de ningún club.',
      summary:
        'Para promotores de torneos, ligas interclubes y circuitos independientes que necesitan inscripciones, cuadros, horarios, marcadores y patrocinadores en una sola plataforma.',
      heroDetail:
        'Lanza torneos de un fin de semana o circuitos con múltiples sedes bajo tu propia marca. Automatiza el cierre de inscripciones, generación de cuadros, órdenes de juego sin solapes y publicación de resultados en directo.',
      highlights: [
        'Inscripciones y pagos por pareja o categoría 100 % online',
        'Cuadros eliminatorios, grupos y consolación automáticos',
        'Orden de juego multi-sede evitando cruces y solapamientos',
        'Web del circuito propia con visibilidad para patrocinadores',
      ],
      capabilities: [
        {
          title: 'Motor completo de cuadros y formatos',
          desc: 'Configura eliminatorias directas, fase de grupos previa, consolación, americanos o ligas por divisiones.',
          bullets: [
            'Sorteos automáticos y gestión de cabezas de serie',
            'Control estricto de disponibilidad horaria declarada al inscribirse',
            'Reprogramación instantánea por lluvia o ajuste de pistas',
          ],
          specLabel: 'Soporte para 16 hasta 500+ parejas por prueba',
          imageAlt: 'Vista panorámica de pabellón con varias pistas disputando torneo oficial simultáneamente',
        },
        {
          title: 'Inscripciones, tallas y pago directo',
          desc: 'Cobra la cuota completa o fraccionada al momento de apuntarse con registro de talla de camiseta o welcome pack.',
          bullets: [
            'Ingresos directos en la cuenta del organizador sin peajes por jugador',
            'Control automático de listas de espera y sustituciones',
            'Comprobación de compatibilidad de parejas inscritas',
          ],
          specLabel: 'Liquidación directa y control de aforo por categoría',
          imageAlt: 'Pareja de jugadores celebrando punto ganado en torneo de fin de semana',
        },
        {
          title: 'Publicación en vivo y avisos al jugador',
          desc: 'Cada participante consulta en su móvil la hora exacta, sede, pista y rival del siguiente cruce.',
          bullets: [
            'Actualización instantánea de cuadros tras cada resultado en mesa',
            'Rankings acumulados a lo largo de todas las pruebas del circuito',
            'Menos preguntas en la mesa de organización durante el torneo',
          ],
          specLabel: 'Vista optimizada para móvil sin descargar apps externas',
          imageAlt: 'Cuadro de competición y partido disputándose bajo foco nocturno en pista de cristal',
        },
        {
          title: 'Marca propia del circuito y patrocinadores',
          desc: 'Escaparate profesional bajo el nombre de tu torneo o promotor con presencia visible para sponsors y sedes.',
          bullets: [
            'Espacios propios para patrocinadores principales y colaboradores',
            'Galería de campeones e historial de ediciones anteriores',
            'Operativo independientemente de qué software utilice cada club sede',
          ],
          specLabel: 'Despliegue ágil para circuitos provinciales o privados',
          imageAlt: 'Zona social y recepción decorada para un circuito y torneo privado de pádel',
        },
      ],
      workflow: [
        {
          number: '01',
          title: 'Publica la convocatoria del torneo',
          desc: 'Configura sedes, fechas, premios, categorías y reglamento en tu web y app de marca blanca en minutos.',
        },
        {
          number: '02',
          title: 'Abre inscripciones y pagos',
          desc: 'Las parejas se inscriben online, indican disponibilidad horaria y abonan la cuota directamente en tu cuenta.',
        },
        {
          number: '03',
          title: 'Sortea cuadros y orden de juego',
          desc: 'El gestor genera grupos, cuadros y horarios respetando restricciones y evitando cruces imposibles.',
        },
        {
          number: '04',
          title: 'Publica resultados y ranking',
          desc: 'Los marcadores introducidos en pista actualizan automáticamente cuadros siguientes y clasificación del circuito.',
        },
      ],
      deployment: [
        {
          label: 'Inscripción abierta',
          value: 'Por pareja',
          detail: 'Categorías, restricciones horarias y cobro directo sin peajes por jugador inscrito.',
          points: [
            'Listas de espera y sustituciones antes del cierre',
            'Liquidación directa de cuotas e inscripciones',
          ],
        },
        {
          label: 'Motor de torneo',
          value: 'Cuadros',
          detail: 'Generación automática de grupos, eliminatorias, consolación y órdenes de juego.',
          points: [
            'Evita solapes en jugadores inscritos en dos cuadros',
            'Marcadores de pista con actualización instantánea',
          ],
        },
        {
          label: 'Escaparate propio',
          value: 'Circuito',
          detail: 'Web oficial y app del torneo con visibilidad prioritaria para patrocinadores y sedes.',
          points: [
            'Ranking acumulado entre todas las pruebas',
            'Avisos automáticos de pista, hora y rival',
          ],
        },
      ],
      outcomeTitle: 'Ventajas para el organizador de eventos',
      outcomes: [
        'Ahorro completo de horas cuadrando horarios y evitando solapes manuales',
        'Experiencia profesional para participantes con cuadros y horarios siempre al día',
        'Continuidad de marca entre pruebas para consolidar tu propio circuito y ranking',
        'Control financiero unificado de inscripciones, patrocinios y premios',
      ],
      recommendedPlan: 'Pro 360',
      closingTitle: 'Lanza tu próximo torneo o circuito con cuadros automáticos',
      closingSubtitle:
        'Gestiona inscripciones online, cobro directo sin comisiones y marcadores en vivo bajo tu propia marca.',
    },
  },
};

const EN_SOLUTIONS: SolutionsCopy = {
  hubPageTitle: 'Solutions | Setmio Pro & Setmio Player',
  detailPageTitleSuffix: 'Setmio Pro',
  breadcrumbSolutions: 'Solutions',
  heroEyebrow: 'Setmio Ecosystem',
  heroTitle: 'Every padel stakeholder with a tailored connected platform.',
  heroSubtitle:
    'Eight specialized solutions inside Setmio Pro to run facilities, coaching, federations and competitions under your own white-label brand, alongside Setmio Player for players.',
  ecosystemEyebrow: 'Setmio Pro · 8 professional profiles',
  ecosystemTitle: 'Choose your profile to see the full workflow.',
  ecosystemNote: '0% booking commission',
  viewSolution: 'View solution',
  playerCardEyebrow: 'Independent player app',
  playerCardTitle: 'Setmio Player',
  playerCardDescPre: 'Looking for match stats, partner analytics and club connections? Explore ',
  playerCardDescPlayer: 'Setmio Player',
  playerCardDescPost: ', the dedicated app built exclusively around player performance.',
  playerCardCta: 'Discover Setmio Player',
  profileSummaryLabel: 'Included for this profile',
  recommendedPlanLabel: 'Recommended plan',
  l3TabsAria: 'Profile sections',
  l3Tabs: {
    capabilities: 'Key capabilities',
    workflow: 'Operational workflow',
    deployment: 'Setup & operations',
  },
  capEyebrow: 'Tailored capabilities',
  capTitle: 'Tools designed specifically for this profile.',
  capSub: 'Daily operations, financial control and digital experience under your brand.',
  workflowEyebrow: 'Step-by-step workflow',
  workflowTitle: 'How it works every day.',
  deployEyebrow: 'Deployment & control',
  deployTitle: 'Ready to launch without operational friction.',
  deploySub: 'Guided onboarding adapted to the way your organization actually runs.',
  deployBulletsPrefix: 'Includes',
  outcomesEyebrow: 'Operational results',
  installNote:
    'Guided launch: initial setup, clean migration and custom corporate domain with zero hidden fees.',
  otherProfilesEyebrow: 'Explore more solutions',
  otherProfilesTitle: 'Other Setmio Pro profiles',
  viewAll8: 'View all 8 profiles',
  ctaEyebrow: 'Setmio Pro · Modular subscription with guided onboarding',
  ctaHubTitle: 'Ready to modernize your organization under your own brand?',
  ctaHubSub:
    'We set up your white-label environment with guided migration, custom domain and 0% commission per court.',
  ctaSecondary: 'Explore demo',
  playerAppSection: {
    pageTitle: 'Setmio Player | App for Padel Players',
    breadcrumb: 'Setmio Player',
    eyebrow: 'Setmio Player · Personal Player Space',
    title: 'Analyze your game, your partners and connect directly with your clubs.',
    subtitle:
      'Setmio Player focuses on real on-court performance: match statistics, partner and rival insights, an AI training coach and direct links to every club where you train and compete.',
    primaryCta: 'Open Setmio Player',
    secondaryCta: 'Explore demo',
    mediaAlt: 'Padel player standing with racket inside an open-door glass court',
    mediaFallback: 'Setmio Player · Individual Performance',
    pillarsEyebrow: 'Setmio Player capabilities',
    pillarsTitle: 'Built for your on-court progression, with zero ad clutter.',
    pillars: [
      {
        number: '01',
        title: 'Match stats & rating evolution',
        desc: 'Keep a complete record of matches played, sets won, winning streaks and real skill progression.',
        bullets: [
          'Breakdown by match type: social games, league ties or tournaments',
          'Historical skill graph and monthly court frequency',
          'Clear match duration and score history',
        ],
      },
      {
        number: '02',
        title: 'Partner & rival analytics',
        desc: 'See which partner brings out your best results, compare right vs. backhand side stats and review rival head-to-heads.',
        bullets: [
          'Win percentage broken down by regular playing partner',
          'Head-to-head history against frequent opponent pairs',
          'Balanced comparison to plan upcoming league lineups',
        ],
      },
      {
        number: '03',
        title: 'AI coaching assistant',
        desc: 'A tactical assistant reading your recent match metrics to suggest training priorities and match strategy.',
        bullets: [
          'Pattern analysis across third sets and tiebreaks',
          'Actionable pre-match tips when teaming up with a given partner',
          'Connected with coach notes from your training sessions',
        ],
      },
      {
        number: '04',
        title: 'Direct connection to your clubs',
        desc: 'Link your profile to the official booking sites of your clubs to book courts, check wallet balance and view entry PINs.',
        bullets: [
          'One-tap jump to your local club white-label booking page',
          'Wallet balance, active passes and split pay inside your club',
          'Instant PIN code to open court doors and trigger LED lights',
        ],
      },
    ],
    calloutTitle: 'Do you manage a club, academy or sports venue?',
    calloutDesc:
      'Discover Setmio Pro for zero-commission court bookings, smart automation and your own white-label club app.',
    calloutCta: 'Explore Setmio Pro',
  },
  mockupMeta: {
    clubes: {
      domain: 'panel.sanmateopadel.com',
      label: 'Club Dashboard · Grid & White-Label',
      contextTag: 'Club white-label brand',
    },
    escuelas: {
      domain: 'academy.sanmateopadel.com',
      label: 'Academy Matrix · Groups & Assessments',
      contextTag: 'Groups, levels & roll-call',
    },
    profesores: {
      domain: 'agenda.carlosmendezpadel.com',
      label: 'Coach Schedule · Lesson Packs & Notes',
      contextTag: 'Lessons, packs & tracking',
    },
    administraciones: {
      domain: 'sports.municipality-example.gov',
      label: 'Municipal Portal · Resident Rates & PIN',
      contextTag: 'Residents, PIN & LED lights',
    },
    federaciones: {
      domain: 'tour.regionalfederation.org',
      label: 'Federation Portal · Licenses & Rankings',
      contextTag: 'Census, sheets & rankings',
    },
    equipos: {
      domain: 'team.alamedapadel.com',
      label: 'Team Hub · Lineups & Shared Kitty',
      contextTag: 'Roster, pairs & kitty',
    },
    profesionales: {
      domain: 'martincano-padel.com',
      label: 'Athlete Office · Tour, Sponsors & Clinics',
      contextTag: 'Tour, partners & clinics',
    },
    'organizador-eventos': {
      domain: 'circuit.springopen.com',
      label: 'Tournament Desk · Draws & Match Order',
      contextTag: 'Entries, draws & rankings',
    },
  },
  mockupLabels: {
    clubsGreeting: 'Hi, Mateo',
    clubsSub: 'San Mateo Padel Club · Today’s grid',
    clubsBadge: '6 synced courts',
    clubsOcc: 'Today occupancy',
    clubsSplit: 'Split pay',
    clubsLed: 'LED lights',
    clubsWlApp: 'White-label club app · Your brand',
    clubsPos: 'Court 1 quick tab',
    clubsAi: 'WhatsApp AI Assistant',
    active: 'Active',
    available: 'Available',
    escuelasSub: 'Academic planning · Current term',
    escuelasTitle: 'Student groups & court matrix',
    escuelasBadge: '24 active groups',
    escuelasRoll: 'On-court roll call',
    escuelasAuto: 'Automated monthly billing',
    profesSub: 'Carlos Méndez · Certified National Coach',
    profesTitle: 'Private coaching calendar',
    profesBadge: 'Live booking link',
    profesNotebook: 'Student technical notebook',
    profesLastSession: 'Latest session',
    profesActiveStudents: 'Active lesson packs',
    adminSub: 'Municipal Sports Department · Local bylaw',
    adminTitle: 'Public court booking portal',
    adminBadge: 'Verified resident',
    adminGateTitle: 'Autonomous entry & audit',
    adminTempCode: 'Temporary access PIN',
    adminLedRule: 'LED lights active strictly during booked slot',
    adminRgpd: 'Hosting & GDPR',
    fedSub: 'Regional Circuit · Ranked Event #04',
    fedTitle: 'Umpire desk & order of play',
    fedBadge: '4 connected host clubs',
    fedCensus: 'License registry & rankings',
    fedCheck: 'Verified on entry',
    fedValid: 'Active license',
    equiposSub: 'Interclub League · Sunday 10:30 · Away',
    equiposTitle: 'Alameda A Squad · Matchday 6 Call-up',
    equiposBadge: '9 available · Lineup locked',
    equiposFund: 'Team kitty & kits',
    equiposLeagueFee: 'League registration fee',
    equiposPaidRatio: '11/12 paid',
    equiposSyncNote: 'Players confirm availability and dues right inside Setmio Player.',
    equiposPlayerLink: 'Setmio Player connected',
    equiposSynced: 'Synced',
    proSub: 'Official athlete site · Custom domain',
    proTitle: 'Martín Cano · Tour schedule & clinics',
    proBadge: 'Main draw · Right side',
    proNextStop: 'NEXT TOUR STOP',
    proClinic: 'EXCLUSIVE CLUB CLINIC',
    proDossier: 'Sponsor & partner dossier',
    proRequests: 'Corporate inquiries',
    proActiveCount: '3 active',
    proPortalLangs: 'Portal languages',
    orgSub: 'Spring Open · Division 2 · 3 host venues',
    orgTitle: 'Automated draw & live scores',
    orgBadge: '128 pairs entered · 0% fee',
    orgRanking: 'Cumulative circuit rankings',
    orgEventsCount: '4 stops',
    orgSiteFooter: 'Event web & app',
    orgOwnBrand: 'Own brand',
  },
  segments: {
    clubes: {
      shortTitle: 'Clubs',
      badge: 'Setmio Pro · Clubs',
      title: 'Clubs',
      headline: 'Complete court, payment and member operations under your own brand.',
      summary:
        'Centralize multi-venue scheduling, eliminate unpaid bookings with direct IBAN split payments and automate floodlights and access after hours.',
      heroDetail:
        'Built for private clubs, indoor arenas and multi-site chains with 2 to 30+ courts. Players book via your white-label site and app with zero per-court commissions.',
      highlights: [
        'Touch multi-court grid with dynamic time-slot pricing',
        '1/4 split pay settled straight into your bank account',
        'Smart LED floodlights and dynamic PIN/QR entry',
        'Café bar POS, pro-shop stock and compliant invoicing',
      ],
      capabilities: [
        {
          title: 'Reactive grid & dynamic rates',
          desc: 'Real-time booking control for indoor, outdoor and singles courts by member tier or time slot.',
          bullets: [
            'Off-peak and peak pricing by day and membership tier',
            'Quick locks for maintenance, tournaments or lessons',
            'Unified multi-venue control panel across locations',
          ],
          specLabel: 'Instant sync across desk, web and mobile app',
          imageAlt: 'Modern padel club front desk overlooking glass indoor court',
        },
        {
          title: 'Direct payouts & player split pay',
          desc: 'Every player settles their share by card, mobile pay or club wallet before walking on court.',
          bullets: [
            'Direct payout to your bank IBAN with no holding delays',
            'Incentivized digital club wallet top-ups',
            'Automated billing for lights or demo racket add-ons',
          ],
          specLabel: 'Supports Stripe, Bizum, Redsys and SEPA',
          imageAlt: 'Padel match inside illuminated glass indoor court',
        },
        {
          title: 'Automated lighting & keyless entry',
          desc: 'Operate early mornings and late nights without desk staff while keeping strict access control.',
          bullets: [
            'LED lights power on 5 minutes prior to match start',
            'Configurable grace shut-off window after play ends',
            'Per-booking dynamic PINs for turnstiles and court doors',
          ],
          specLabel: 'Lighting & access controller with local schedule backup',
          imageAlt: 'Electronic PIN smart lock on glass door entering indoor court',
        },
        {
          title: 'Integrated POS & true white-label',
          desc: 'Keep café sales, pro-shop and online bookings inside your own domain with zero competitor listings.',
          bullets: [
            'Charge drinks or balls straight onto an active court tab',
            'Stock control and demo racket Test Center tracking',
            'Installable white-label site and mobile app under your domain',
          ],
          specLabel: 'Dedicated HTTPS setup and daily register close',
          imageAlt: 'Club reception lounge, pro-shop rackets and indoor padel court',
        },
      ],
      workflow: [
        {
          number: '01',
          title: 'Booking under your brand',
          desc: 'Players open your club link, select a court and split payment among teammates.',
        },
        {
          number: '02',
          title: 'Verification & entry PIN',
          desc: 'Once settled, the system issues a temporary PIN and schedules the court electrical relay.',
        },
        {
          number: '03',
          title: 'Play & court tab',
          desc: 'Lights switch on automatically and staff add drinks or balls onto the POS tab in two taps.',
        },
        {
          number: '04',
          title: 'Automated daily close',
          desc: 'Every transaction reconciles automatically for monthly bookkeeping export.',
        },
      ],
      deployment: [
        {
          label: 'Data import',
          value: 'Guided migration',
          detail: 'Clean import of existing members, rates, wallets and upcoming reservations before launch.',
          points: ['Joint review of your court catalog', 'Pre-launch validation of rules and rates'],
        },
        {
          label: 'Club identity',
          value: 'Own domain',
          detail: 'Booking web and installable mobile app wearing your logo, palette and domain.',
          points: ['Zero competing clubs shown in your flow', 'AI assistant trained on your exact club rules'],
        },
        {
          label: 'Revenue payout',
          value: '0% per court',
          detail: 'Modular subscription with direct IBAN payouts on every court booking and POS sale.',
          points: ['4-player automatic split pay', 'Ready for fiscal reporting and accounting'],
        },
      ],
      outcomeTitle: 'Operational impact in active clubs',
      outcomes: [
        'Eliminates unpaid reservations through upfront split collection',
        'Cuts repetitive reception phone calls dramatically',
        'Lowers electricity spend on empty or cancelled courts',
        'Keeps members loyal inside your own brand channel',
      ],
      recommendedPlan: 'Club & Academia',
      closingTitle: 'Bring Setmio Pro to your club under your own brand',
      closingSubtitle:
        'We configure your courts, split payments, custom domain and smart automation with guided launch support.',
    },
    escuelas: {
      shortTitle: 'Academies',
      badge: 'Setmio Pro · Academies',
      title: 'Academies',
      headline: 'Organize groups, skill levels, coaches and recurring billing without spreadsheets.',
      summary:
        'Built for high-volume padel academies with structured terms, make-up classes and automated bank collection.',
      heroDetail:
        'Unify curriculum planning with live court availability. Assign coaches, take mobile attendance right on court and automate monthly or term fees.',
      highlights: [
        'Grouping by skill, age bracket and preferred schedule',
        'Automated SEPA direct debits and recurring card billing',
        'Attendance tracking and structured make-up slots',
        'Direct communication portal for students and parents',
      ],
      capabilities: [
        {
          title: 'Group & skill level matrix',
          desc: 'Organize players by technical rating, junior or adult division and time preferences.',
          bullets: [
            'Automated waiting lists when a group fills up',
            'Occupancy view per coach and training slot',
            'One-click rollover between terms and seasons',
          ],
          specLabel: 'Weekly view per training court and slot',
          imageAlt: 'Padel coach with ball basket leading a group session on court',
        },
        {
          title: 'Academy billing & SEPA debits',
          desc: 'End manual invoice chasing, cash envelopes and spreadsheet payment tracking.',
          bullets: [
            'One-click monthly SEPA direct debit batches',
            'Recurring monthly, quarterly or pass billing',
            'Clear view of overdue balances and sibling discounts',
          ],
          specLabel: 'Automated reconciliation per student & guardian',
          imageAlt: 'Academy lounge overlooking indoor padel courts',
        },
        {
          title: 'Roll-call & make-up lessons',
          desc: 'Coaches log attendance in seconds from court and students rebook open make-up spots cleanly.',
          bullets: [
            'Early absence alerts freeing spots automatically',
            'Configurable expiry and make-up quota rules',
            'Full attendance log per group across the season',
          ],
          specLabel: 'Fast mobile view for the entire coaching staff',
          imageAlt: 'Coach and student reviewing technique by the padel net',
        },
        {
          title: 'Periodic technical evaluations',
          desc: 'Share structured stroke, tactical and physical progress reports with every player.',
          bullets: [
            'Custom evaluation rubrics per training stage',
            'Skill rating history tied to each player profile',
            'Private portal access for parents and adult students',
          ],
          specLabel: 'Downloadable term technical report',
          imageAlt: 'Padel player inside a panoramic glass court',
        },
      ],
      workflow: [
        {
          number: '01',
          title: 'Sign-up & level assessment',
          desc: 'Students register online with availability and get assigned to the right level group.',
        },
        {
          number: '02',
          title: 'Seasonal court & coach lock',
          desc: 'The court schedule blocks academy lanes for the entire term with zero double-bookings.',
        },
        {
          number: '03',
          title: 'On-court attendance',
          desc: 'Coaches mark roll-call and quick technical notes on mobile at session start.',
        },
        {
          number: '04',
          title: 'Automated monthly billing',
          desc: 'Fees settle automatically on your chosen day with digital receipts sent out.',
        },
      ],
      deployment: [
        {
          label: 'Teaching structure',
          value: 'By level',
          detail: 'Junior, adult and high-performance groups linked directly to club courts.',
          points: ['Seasonal coach lane assignment', 'Mobile roll-call & make-up control'],
        },
        {
          label: 'Fee collection',
          value: 'Up to date',
          detail: 'Automated monthly or term collections with family discounts and churn control.',
          points: ['Receipts tied automatically per student', 'Waitlist alerts when seats open'],
        },
        {
          label: 'Family experience',
          value: 'Student portal',
          detail: 'Schedules, make-up credits and quarterly reports directly on mobile.',
          points: ['Direct guardian & player messaging', 'Historical term assessment archive'],
        },
      ],
      outcomeTitle: 'Academic & financial control',
      outcomes: [
        'Saves hours of weekly group coordination and WhatsApp chaos',
        'Zero double-booked coaches or overlapping training courts',
        'Fills empty seats through structured make-up class booking',
        'Clear margin visibility by training group and court hour',
      ],
      recommendedPlan: 'Club & Academia',
      closingTitle: 'Streamline your academy groups and automated billing',
      closingSubtitle:
        'We import your rosters, skill levels and schedules with an integrated family and coach portal.',
    },
    profesores: {
      shortTitle: 'Coaches',
      badge: 'Setmio Pro · Coaches',
      title: 'Coaches',
      headline: 'Your personal schedule, lesson packs and student progress notes in one workspace.',
      summary:
        'Designed for freelance coaches and technical directors managing 1-on-1 lessons, multi-session packs and player development.',
      heroDetail:
        'Operate with your own polished digital storefront instead of scattered notebooks and endless chats. Manage solo, duo or small-group lessons while tracking pack credits and progress notes.',
      highlights: [
        'Personal schedule with online booking & lesson packs',
        'Coach storefront link under your personal brand',
        'Technical student notebook with goals and video/notes',
        'Clear revenue & remaining credit tracking per student',
      ],
      capabilities: [
        {
          title: 'Private lesson booking calendar',
          desc: 'Publish open coaching windows and let students book or reschedule within your notice policy.',
          bullets: [
            'Supports solo, duo or 4-player private clinics',
            'Automated travel buffers between different clubs',
            'Automatic reminders ahead of every session',
          ],
          specLabel: 'Syncs cleanly with your personal schedule',
          imageAlt: 'Padel coach and student talking by the net',
        },
        {
          title: 'Lesson packs & automatic credit tracking',
          desc: 'Sell 5, 10 or 20-session bundles that deduct automatically whenever you check a student in.',
          bullets: [
            'Remaining balance visible to both coach and student',
            'Renewal nudge when 1 lesson credit remains',
            'Clear monthly income breakdown by lesson format',
          ],
          specLabel: 'Zero forgotten payments or credit disputes',
          imageAlt: 'Coach organizing ball basket and lesson packs on court',
        },
        {
          title: 'Player technical notebook',
          desc: 'Record stroke corrections, positioning notes and next-session focus right after stepping off court.',
          bullets: [
            'Tactical goals and drill recommendations per session',
            'Comparative progress across core shot areas',
            'Accessible post-session summary for the player',
          ],
          specLabel: 'Structured coaching methodology',
          imageAlt: 'Padel coach observing players footwork and technique',
        },
        {
          title: 'Personal branded booking page',
          desc: 'Showcase your credentials, rates and host venues behind one shareable professional link.',
          bullets: [
            'Coaching bio, federation badges and host clubs',
            'Direct intake form for level checks and inquiries',
            'No web design skills required to maintain',
          ],
          specLabel: 'Ready to share on Instagram bio or WhatsApp',
          imageAlt: 'Illuminated panoramic court set up for private coaching',
        },
      ],
      workflow: [
        {
          number: '01',
          title: 'Set hours, rates & venues',
          desc: 'Configure weekly availability, session or pack rates and clubs where you coach.',
        },
        {
          number: '02',
          title: 'Share your booking link',
          desc: 'Students view live open slots and book in seconds without back-and-forth texts.',
        },
        {
          number: '03',
          title: 'Coach & log progress',
          desc: 'Mark attendance after the hour to deduct a pack credit and jot a brief technical note.',
        },
        {
          number: '04',
          title: 'Track monthly income',
          desc: 'Review completed hours, active packs and totals per venue in one clean screen.',
        },
      ],
      deployment: [
        {
          label: 'Fast start',
          value: 'Booking link',
          detail: 'Share open windows, single-class fees and packs from your own coach link.',
          points: ['Individual, duo & group formats', 'Clear cancellation window protection'],
        },
        {
          label: 'Mobile workflow',
          value: 'Multi-venue',
          detail: 'Teach smoothly across multiple clubs even without running a single venue.',
          points: ['Automated travel time blocks', 'Visual balance of remaining credits'],
        },
        {
          label: 'Personal brand',
          value: 'Player notes',
          detail: 'Professional space highlighting credentials, drills and skill progress.',
          points: ['Student-friendly post-class recap', 'Clean monthly revenue summary'],
        },
      ],
      outcomeTitle: 'Benefits for independent coaches',
      outcomes: [
        'Ends manual rescheduling chaos over WhatsApp',
        '100% transparency on remaining lesson pack credits',
        'Elevated coaching experience that retains students',
        'Scales your client roster without more admin time',
      ],
      recommendedPlan: 'Esencial',
      closingTitle: 'Run your coaching calendar and lesson packs professionally',
      closingSubtitle:
        'Manage students, session credits and technical notes across any club where you coach.',
    },
    administraciones: {
      shortTitle: 'Public Administrations',
      badge: 'Setmio Pro · Public Administrations',
      title: 'Public Administrations',
      headline: 'Accessible, auditable and automated municipal courts without permanent desk staff.',
      summary:
        'Digitize municipal sports facilities with resident verification, public fee schedules, autonomous PIN entry and full audit reporting.',
      heroDetail:
        'Enable citizens to book municipal courts transparently and enter with a temporary PIN that switches floodlights on automatically — built for security, public accounting and accessibility.',
      highlights: [
        'Differentiated rates for local residents & municipal clubs',
        'Self-service PIN gate access & smart floodlight control',
        'Complete audit trail of bookings, entries and revenue',
        'Accessible citizen portal hosted in EU GDPR infrastructure',
      ],
      capabilities: [
        {
          title: 'Public fee rules & resident validation',
          desc: 'Configure official municipal tariffs, weekly citizen quotas and resident discounts.',
          bullets: [
            'Resident or municipal sports pass verification',
            'Fair booking caps to prevent court hoarding',
            'Reserved windows for municipal schools & local clubs',
          ],
          specLabel: 'Aligned with municipal fee ordinances',
          imageAlt: 'Outdoor municipal padel courts with LED floodlights at dusk',
        },
        {
          title: 'Keyless access & energy savings',
          desc: 'Eliminate physical key handovers at civic centers and ensure floodlights never burn on empty courts.',
          bullets: [
            'Unique PIN valid strictly within the booked slot',
            'Lights activate automatically only when booked',
            'Auditable entry logs and power usage metrics',
          ],
          specLabel: 'Ideal for multi-site sports parks and rural courts',
          imageAlt: 'Self-service court entry with electronic PIN keypad lock',
        },
        {
          title: 'Public treasury audit & reporting',
          desc: 'Export clear occupancy breakdowns by venue, tariff, exemption and payment channel.',
          bullets: [
            'Revenue breakdown by public fee, date and venue',
            'Standard CSV/accounting exports for finance offices',
            'Full log of cancellations and authorized refunds',
          ],
          specLabel: 'Secure European Union cloud hosting',
          imageAlt: 'Lit padel courts managed under centralized energy control',
        },
        {
          title: 'Accessible multilingual citizen portal',
          desc: 'Clean portal carrying the city or sports trust crest, responsive on mobile and easy to read.',
          bullets: [
            'Native multilingual interface (ES, GL, CA, VA, EU, EN, etc.)',
            'Electronic payment gateways compatible with public rules',
            'Instant citizen alerts for weather closures or maintenance',
          ],
          specLabel: 'Seamless link from existing city websites',
          imageAlt: 'Citizens playing padel on public glass courts',
        },
      ],
      workflow: [
        {
          number: '01',
          title: 'Tariffs & court setup',
          desc: 'We configure resident rates, opening hours and local club/school allocations.',
        },
        {
          number: '02',
          title: 'Verified citizen booking',
          desc: 'Residents select facility and slot on the city portal and settle the official fee.',
        },
        {
          number: '03',
          title: 'Autonomous PIN entry',
          desc: 'The citizen receives a temporary code unlocking the gate and powering lights for their slot.',
        },
        {
          number: '04',
          title: 'Usage & treasury reporting',
          desc: 'Sports officers review live occupancy metrics and monthly settlements in one click.',
        },
      ],
      deployment: [
        {
          label: 'Public rules',
          value: 'Bylaw ready',
          detail: 'Accurate mapping of municipal tariffs, resident discounts and fair booking quotas.',
          points: ['Resident profile check', 'Reserved hours for civic programs'],
        },
        {
          label: 'Access & power',
          value: 'Self-service PIN',
          detail: 'Unmanned court access and LED power strictly tied to confirmed bookings.',
          points: ['Installable by local electrical contractors', 'Full access & energy audit log'],
        },
        {
          label: 'Security & data',
          value: 'EU GDPR',
          detail: 'Hosted inside the EU with transparent exports for public finance teams.',
          points: ['Breakdown by facility and tariff', 'Native multilingual citizen support'],
        },
      ],
      outcomeTitle: 'Value for municipalities',
      outcomes: [
        'Extended public court opening hours without extra staffing shifts',
        'Fair and transparent facility distribution across residents',
        'Proven drop in wasted floodlight electricity costs',
        'Eliminates in-person paperwork at municipal desks',
      ],
      recommendedPlan: 'Custom',
      closingTitle: 'Digitize municipal courts with self-service PIN access',
      closingSubtitle:
        'Resident tariffs, smart access & floodlights, plus public-sector audit reporting.',
    },
    federaciones: {
      shortTitle: 'Federations',
      badge: 'Setmio Pro · Federations',
      title: 'Federations',
      headline: 'Licenses, official circuits, interclub leagues and live rankings connected in real time.',
      summary:
        'Centralized platform for federations coordinating affiliated clubs, referees, sanctioned events and regional selections.',
      heroDetail:
        'Connect the federation directly with host clubs without duplicate sign-ups or paper scorecards. Unify active licenses, event calendars, draws and automatic ranking points.',
      highlights: [
        'Centralized census of federation licenses & member clubs',
        'Official tour engine for qualifiers and main draws',
        'Digital match sheets for court referees',
        'Regional and category rankings updated instantaneously',
      ],
      capabilities: [
        {
          title: 'License registry & affiliated clubs',
          desc: 'Unified tracking of registrations, renewals, age divisions and competitive eligibility.',
          bullets: [
            'Instant license check during event sign-up',
            'Structured directory of host venues and certified coaches',
            'Federation dues and sports insurance management',
          ],
          specLabel: 'Centralized auditable database',
          imageAlt: 'Official championship pavilion with glass courts and stands',
        },
        {
          title: 'Sanctioned tours & team leagues',
          desc: 'Run open, junior, veteran and multi-club interclub championships at scale.',
          bullets: [
            'Automated seeding calculated from live rankings',
            'Multi-club scheduling across simultaneous host venues',
            'Captain match sheets and interclub tie scoring',
          ],
          specLabel: 'Knockout, group stage and consolation draws',
          imageAlt: 'Sanctioned tournament match with chair umpire on glass court',
        },
        {
          title: 'Referee desk & live scores',
          desc: 'Officials record scores from tablet or mobile so brackets and standings refresh instantaneously.',
          bullets: [
            'Order-of-play control across host clubs and courts',
            'Walkover, incident and referee notes tracking',
            'Clean public view of schedules and results on mobile',
          ],
          specLabel: 'Zero outdated PDFs or manual bracket edits',
          imageAlt: 'Federated match on center glass court under floodlights',
        },
        {
          title: 'White-label institutional portal',
          desc: 'Hosted under your federation domain with regulations, bulletins and historical player archives.',
          bullets: [
            'Multi-season athletic history per player',
            'Segmented communications to clubs, coaches and players',
            'Structured data exports for governing bodies',
          ],
          specLabel: 'Multi-region delegation architecture',
          imageAlt: 'Center championship glass court in official venue',
        },
      ],
      workflow: [
        {
          number: '01',
          title: 'Publish official calendar',
          desc: 'Launch the season calendar and assign affiliated host clubs for each stop.',
        },
        {
          number: '02',
          title: 'License-verified entry',
          desc: 'Pairs and teams sign up online with instant validation of active license and division.',
        },
        {
          number: '03',
          title: 'Draw, schedule & scorecards',
          desc: 'Generate seeded brackets and court schedules while umpires publish live scores.',
        },
        {
          number: '04',
          title: 'Live ranking calculation',
          desc: 'Upon closing each bracket, ranking points automatically update across all divisions.',
        },
      ],
      deployment: [
        {
          label: 'Census control',
          value: 'Licenses',
          detail: 'Single registry of players, host clubs, coaches and active competition permits.',
          points: ['Automatic verification at registration', 'Territorial branch management'],
        },
        {
          label: 'Competition',
          value: 'Live tour',
          detail: 'Automated seeding, multi-club orders of play and live umpire scoring.',
          points: ['Synchronized with host clubs', 'Instant ranking updates after every round'],
        },
        {
          label: 'Role access',
          value: 'Committees',
          detail: 'Dedicated permissions for competition boards, referees and federation officers.',
          points: ['Walkover and sanction tracking', 'Official institutional domain portal'],
        },
      ],
      outcomeTitle: 'Institutional & competitive reliability',
      outcomes: [
        'Eliminates manual seeding or ranking calculation errors',
        'Smooth coordination between federation committees and host clubs',
        'Real-time transparency for players, coaches and sponsors',
        'Huge reduction in tournament-weekend admin load',
      ],
      recommendedPlan: 'Custom',
      closingTitle: 'Unify licenses, official circuits and live rankings',
      closingSubtitle:
        'Connect host clubs, referees and athletes on one official federation portal.',
    },
    equipos: {
      shortTitle: 'Teams',
      badge: 'Setmio Pro · Teams',
      title: 'Teams',
      headline: 'Manage rosters, call-ups, pairings and team dues without relying on a single club.',
      summary:
        'Built for interclub squads, corporate teams and competitive groups subscribing directly to run their season smoothly.',
      heroDetail:
        'Many squads compete in regional leagues or train at multiple venues without club-wide software. Setmio empowers captains to organize rosters, call-ups, shared expenses and stats.',
      highlights: [
        'Complete squad roster, divisions and captaincy tools',
        'Matchday availability polls and instant call-ups',
        'Pairing & lineup builder by side and team ranking',
        'Shared team kitty, kit sizing and league fee splits',
      ],
      capabilities: [
        {
          title: 'Rosters, availability & call-ups',
          desc: 'Replace chaotic group chats to know immediately who can play each Sunday match.',
          bullets: [
            'One-tap matchday availability confirmation',
            'Rotation and matches-played balance per teammate',
            'Instant reserve alerts for late drop-outs',
          ],
          specLabel: 'Instant clarity for captains and coaches',
          imageAlt: 'Padel team players gathered by the net planning matchday tactics',
        },
        {
          title: 'Lineups & optimal pairings',
          desc: 'Build your 3, 4 or 5 matchday pairs combining right/backhand preferences and win chemistry.',
          bullets: [
            'Historical record per pairing inside the squad',
            'Respects official league rank-order constraints',
            'Publishes official matchday call-up and venue details',
          ],
          specLabel: 'Ready for federated, corporate and social leagues',
          imageAlt: 'Pair competing on center court during interclub team tie',
        },
        {
          title: 'Shared treasury & team splits',
          desc: 'Organize league entry fees, uniforms, practice court bookings and travel expenses cleanly.',
          bullets: [
            'Transparent cost splitting among called-up players',
            'Clear tracking of paid vs. pending dues',
            'Kit sizing and uniform distribution tracking',
          ],
          specLabel: 'Captains stop fronting team expenses out of pocket',
          imageAlt: 'Club pro-shop and lounge for team gear and post-match meetup',
        },
        {
          title: 'Multi-venue schedule & stats',
          desc: 'Track home and away league ties, training courts and season-long performance.',
          bullets: [
            'Head-to-head record against opposing league squads',
            'Standings, sets won and current squad streak',
            'Direct links to booked practice courts',
          ],
          specLabel: 'Works even when your team plays across several clubs',
          imageAlt: 'Glass padel court during interclub competition day',
        },
      ],
      workflow: [
        {
          number: '01',
          title: 'Create squad & roster',
          desc: 'Captain creates the team workspace, invites teammates and sets preferred court sides.',
        },
        {
          number: '02',
          title: 'Load league calendar',
          desc: 'Add matchdays, practice slots and availability deadlines across the season.',
        },
        {
          number: '03',
          title: 'Confirm availability & lineups',
          desc: 'Review confirmed players, lock optimal pairings and publish the matchday call-up.',
        },
        {
          number: '04',
          title: 'Scores, stats & kitty balance',
          desc: 'Log tie scores after each match to monitor collective performance and settle splits.',
        },
      ],
      deployment: [
        {
          label: 'Onboarding',
          value: 'Independent',
          detail: 'Set up your squad and invite players regardless of which software any club uses.',
          points: ['Right/backhand preferences & ranking', 'Fast matchday availability polls'],
        },
        {
          label: 'Match prep',
          value: 'Lineups',
          detail: 'Order pairings accurately per league rules and share official call-ups cleanly.',
          points: ['Balanced playing-time rotation', 'Shared record per partner combo'],
        },
        {
          label: 'Team treasury',
          value: 'Shared kitty',
          detail: 'Transparent splits for entry fees, practice courts and team kits.',
          points: ['Instant view of paid vs. pending shares', 'Call-ups visible in Setmio Player'],
        },
      ],
      outcomeTitle: 'Why teams choose Setmio',
      outcomes: [
        'Saves captains hours every week organizing matchdays',
        'Data-backed insights to pair up stronger lineups',
        'Clean tracking of league dues, kits and practice fees',
        'Pro-grade organization for amateur, corporate & federated teams',
      ],
      recommendedPlan: 'Esencial',
      closingTitle: 'Coordinate rosters and lineups without depending on a club',
      closingSubtitle:
        'Organize player availability, pairings, shared kitty and call-ups in minutes each week.',
    },
    profesionales: {
      shortTitle: 'Pro Athletes',
      badge: 'Setmio Pro · Pro Athletes',
      title: 'Pro Athletes',
      headline: 'Your digital career office for tour schedule, sponsors, clinics and personal brand.',
      summary:
        'Official portal for tour players centralizing tournament calendars, brand partnerships, exclusive clinics and gear storefronts.',
      heroDetail:
        'Own your digital audience beyond shifting social algorithms. Showcase your season, handle corporate event or clinic inquiries and share reach reports with sponsors.',
      highlights: [
        'Custom-domain official athlete website',
        'Live calendar of tournaments, exhibitions and clinics',
        'Structured showcase for brand sponsors',
        'Managed intake for corporate clinics & pro-ams',
      ],
      capabilities: [
        {
          title: 'Custom-domain athlete website',
          desc: 'Editorial digital home featuring biography, titles, live ranking and media kit.',
          bullets: [
            'Custom domain designed cleanly around your image',
            'Tour news, match results and official gallery',
            'Multilingual support ready for international tours',
          ],
          specLabel: 'Always press- and sponsor-ready',
          imageAlt: 'Professional padel player posing with official gear on center court',
        },
        {
          title: 'Sponsor & brand partnership portal',
          desc: 'Highlight main sponsors, racket/apparel partners and joint brand activations.',
          bullets: [
            'Tiered sponsor showcase blocks',
            'Season visibility & tour activity metrics',
            'Direct partnership inquiry routing',
          ],
          specLabel: 'Professionalizes ongoing sponsor management',
          imageAlt: 'Two pro padel players celebrating a point on crowded center court',
        },
        {
          title: 'Clinics, pro-ams & corporate days',
          desc: 'List available off-tour dates so clubs and brands can book exhibitions smoothly.',
          bullets: [
            'Direct spot booking for club members on clinic days',
            'Structured request pipeline for brands & venues',
            'Synced with tournament weeks to prevent conflicts',
          ],
          specLabel: 'Structured revenue beyond prize money',
          imageAlt: 'Nighttime panoramic court ready for corporate clinic event',
        },
        {
          title: 'Official gear & delegated team access',
          desc: 'Feature your signature racket and apparel line while delegating updates to your manager.',
          bullets: [
            'Clean showcase linked directly from your portal',
            'Organized inbox for clubs, schools and fans',
            'Shared admin permissions for agents or press teams',
          ],
          specLabel: 'Full control with agent-friendly permissions',
          imageAlt: 'Official athlete rackets and pro apparel display',
        },
      ],
      workflow: [
        {
          number: '01',
          title: 'Brand & bio setup',
          desc: 'Launch your custom domain site with sponsors, colors and career highlights.',
        },
        {
          number: '02',
          title: 'Sync tour & clinic dates',
          desc: 'Publish upcoming tour stops alongside open windows for club clinics.',
        },
        {
          number: '03',
          title: 'Handle booking requests',
          desc: 'Review and confirm corporate or club event inquiries with your manager.',
        },
        {
          number: '04',
          title: 'Season sponsor recap',
          desc: 'Compile reach, event attendance and results to renew or win partners.',
        },
      ],
      deployment: [
        {
          label: 'Career presence',
          value: 'Own brand',
          detail: 'Official website and athlete dossier on your domain independent of social feeds.',
          points: ['Multilingual tour setup', 'Live titles, calendar & gallery'],
        },
        {
          label: 'Commercial',
          value: 'Sponsors',
          detail: 'Dedicated partner visibility and structured clinic/exhibition booking intake.',
          points: ['Protected tournament calendar blocks', 'Delegated access for agents'],
        },
        {
          label: 'Club visits',
          value: 'Exhibitions',
          detail: 'Smooth registration for member pro-ams when visiting host clubs.',
          points: ['Clear terms and date coordination', 'Signature gear showcase'],
        },
      ],
      outcomeTitle: 'Value on and off the tour',
      outcomes: [
        'Digital home you own outright outside social algorithms',
        'Stronger commercial positioning with brands and clubs',
        'Delegated admin across intense travel & tournament weeks',
        'Direct monetization of clinics and corporate appearances',
      ],
      recommendedPlan: 'Esencial',
      closingTitle: 'Centralize your tour schedule, sponsors and clinics on your domain',
      closingSubtitle:
        'Present a sharp pro image with live calendar and delegated workflow for your agent or team.',
    },
    'organizador-eventos': {
      shortTitle: 'Event Organizers',
      badge: 'Setmio Pro · Event Organizers',
      title: 'Event Organizers',
      headline: 'Run full tournaments, leagues and multi-venue circuits independently of any club desk.',
      summary:
        'Built for promoters, interclub circuits and event teams needing online entries, draws, schedules, live scoring and sponsor visibility.',
      heroDetail:
        'Launch weekend opens or multi-club tours under your brand. Automate entry cutoffs, seeded draws, clash-free court schedules and instant live brackets.',
      highlights: [
        '100% online entries & direct pair payments',
        'Automated knockout, group stage and consolation brackets',
        'Multi-venue clash-free order of play scheduling',
        'Dedicated circuit website highlighting sponsors & venues',
      ],
      capabilities: [
        {
          title: 'Full draw & format engine',
          desc: 'Run knockouts, group qualifiers, consolation draws, Americanos or divisional leagues.',
          bullets: [
            'Automated random draws and ranking-based seeding',
            'Enforces player time constraints declared at sign-up',
            'Instant court rescheduling for rain or delays',
          ],
          specLabel: 'Scales from 16 to 500+ pairs per event',
          imageAlt: 'Arena view of multiple padel courts hosting a simultaneous tournament',
        },
        {
          title: 'Entries, kits & direct payouts',
          desc: 'Collect full or split entry fees online alongside shirt sizing and welcome-pack details.',
          bullets: [
            'Direct payout to promoter IBAN with zero per-player fees',
            'Automated waitlists and last-minute partner swaps',
            'Division eligibility & category balance validation',
          ],
          specLabel: 'Direct payout & automatic cap control per division',
          imageAlt: 'Padel pair celebrating a winning point at a weekend open',
        },
        {
          title: 'Live brackets & player alerts',
          desc: 'Players check exact match time, host venue, court and opponent right from mobile.',
          bullets: [
            'Brackets update the moment desk enters a match score',
            'Cumulative tour rankings across multiple stops',
            'Cuts desk crowding and repetitive schedule questions',
          ],
          specLabel: 'Mobile-first experience with no app download required',
          imageAlt: 'Evening glass court during tournament match under floodlights',
        },
        {
          title: 'Circuit brand & sponsor visibility',
          desc: 'Dedicated branded portal showcasing title sponsors, prizes and participating venues.',
          bullets: [
            'Dedicated sponsor placements across draws and headers',
            'Past champions archive and multi-stop tour standings',
            'Operates smoothly regardless of each host club’s software',
          ],
          specLabel: 'Fast rollout for regional tours and corporate events',
          imageAlt: 'Tournament hospitality lounge and check-in desk',
        },
      ],
      workflow: [
        {
          number: '01',
          title: 'Launch event page',
          desc: 'Set host clubs, dates, divisions, prizes and rules on your white-label portal in minutes.',
        },
        {
          number: '02',
          title: 'Open entries & payments',
          desc: 'Pairs register online, mark time constraints and pay entry fees directly to your account.',
        },
        {
          number: '03',
          title: 'Generate draws & schedule',
          desc: 'Engine builds groups, brackets and clash-free orders of play automatically.',
        },
        {
          number: '04',
          title: 'Publish live scores & standings',
          desc: 'Match results update next-round matchups and cumulative circuit rankings instantly.',
        },
      ],
      deployment: [
        {
          label: 'Open entry',
          value: 'Per pair',
          detail: 'Divisions, availability windows and direct collection with zero per-player toll.',
          points: ['Automated waitlists & swaps', 'Direct settlement of entry fees'],
        },
        {
          label: 'Draw engine',
          value: 'Brackets',
          detail: 'Automated groups, knockouts, consolations and match scheduling.',
          points: ['Zero clashes for multi-division players', 'Instant court score publishing'],
        },
        {
          label: 'Event brand',
          value: 'Circuit',
          detail: 'Official event web highlighting partners and all host clubs.',
          points: ['Multi-event cumulative ranking', 'Automatic court & time notices'],
        },
      ],
      outcomeTitle: 'Advantages for event organizers',
      outcomes: [
        'Eliminates hours spent building schedules manually without overlaps',
        'Pro-grade player experience with live draws always up to date',
        'Brand continuity across every stop on your tour',
        'Unified financial view across entries, sponsors and prizes',
      ],
      recommendedPlan: 'Pro 360',
      closingTitle: 'Launch your next tournament or circuit with automated draws',
      closingSubtitle:
        'Manage online entries, zero-commission payouts and live brackets under your own brand.',
    },
  },
};

// Reuse clean regional/EU/AR localized layers built directly from ES/EN base with dedicated translations for UI + core labels + segment metadata
function buildLocalizedSolutions(
  base: SolutionsCopy,
  overrides: Partial<SolutionsCopy> & {
    segTitles?: Record<SetmioProSegmentId, { title: string; badge: string; headline: string; summary: string; recommendedPlan?: string }>;
  }
): SolutionsCopy {
  const nextSegments = { ...base.segments };
  if (overrides.segTitles) {
    (Object.keys(overrides.segTitles) as SetmioProSegmentId[]).forEach((id) => {
      const t = overrides.segTitles![id];
      nextSegments[id] = {
        ...nextSegments[id],
        shortTitle: t.title,
        title: t.title,
        badge: t.badge,
        headline: t.headline,
        summary: t.summary,
        recommendedPlan: t.recommendedPlan || nextSegments[id].recommendedPlan,
      };
    });
  }
  return {
    ...base,
    ...overrides,
    segments: nextSegments,
  };
}

const GL_SOLUTIONS = buildLocalizedSolutions(ES_SOLUTIONS, {
  hubPageTitle: 'Solucións | Setmio Pro e Setmio Player',
  breadcrumbSolutions: 'Solucións',
  heroEyebrow: 'Ecosistema Setmio',
  heroTitle: 'Cada perfil do pádel coa súa propia ferramenta conectada.',
  heroSubtitle:
    'Oito solucións especializadas dentro de Setmio Pro para xestionar entidades, pistas e competicións baixo marca branca, xunto a Setmio Player para o xogador.',
  ecosystemEyebrow: 'Setmio Pro · 8 perfís profesionais',
  ecosystemTitle: 'Elixe o teu perfil para ver o seu fluxo completo.',
  ecosystemNote: '0% de comisións por reserva',
  viewSolution: 'Ver solución',
  playerCardEyebrow: 'App independente do xogador',
  playerCardDescPre: 'Buscas estatísticas de xogo, parellas e conexión cos teus clubs? Explora ',
  playerCardDescPost: ', a app deseñada exclusivamente para o rendemento do xogador.',
  playerCardCta: 'Coñecer Setmio Player',
  profileSummaryLabel: 'Que inclúe para este perfil',
  recommendedPlanLabel: 'Plan habitual',
  l3TabsAria: 'Seccións do perfil',
  l3Tabs: {
    capabilities: 'Capacidades clave',
    workflow: 'Fluxo operativo',
    deployment: 'Implantación e operación',
  },
  capEyebrow: 'Capacidades específicas',
  capTitle: 'Ferramentas deseñadas para este perfil.',
  workflowEyebrow: 'Fluxo paso a paso',
  workflowTitle: 'Como funciona no día a día.',
  deployEyebrow: 'Implantación e control',
  deployTitle: 'Preparado para entrar en produción sen fricción.',
  deployBulletsPrefix: 'Inclúe',
  outcomesEyebrow: 'Resultados operativos',
  otherProfilesEyebrow: 'Explorar máis solucións',
  otherProfilesTitle: 'Outros perfís de Setmio Pro',
  viewAll8: 'Ver os 8 perfís',
  ctaHubTitle: 'Listo para dixitalizar a túa entidade ou actividade con marca propia?',
  ctaSecondary: 'Explorar demo',
  playerAppSection: {
    ...ES_SOLUTIONS.playerAppSection,
    title: 'Analiza o teu xogo, as túas parellas e conecta directo cos teus clubs.',
    primaryCta: 'Acceder a Setmio Player',
    secondaryCta: 'Explorar demo',
    pillarsEyebrow: 'Capacidades de Setmio Player',
    pillarsTitle: 'Deseñado para a túa progresión en pista, sen ruído comercial.',
    calloutTitle: 'Xestionas un club, escola ou instalación?',
    calloutCta: 'Coñece Setmio Pro',
  },
  segTitles: {
    clubes: {
      title: 'Clubs',
      badge: 'Setmio Pro · Clubs',
      headline: 'Operación integral de pistas, cobros e socios baixo a túa propia marca.',
      summary: 'Centraliza o cuadrante multi-sede, elimina a morosidade con pagamentos divididos e automatiza luces e accesos.',
    },
    escuelas: {
      title: 'Escolas',
      badge: 'Setmio Pro · Escolas',
      headline: 'Organiza grupos, niveis, monitores e cotas recorrentes sen follas de cálculo.',
      summary: 'Deseñado para escolas de pádel con volume alto de alumnos, recuperacións e remesas bancarias automáticas.',
    },
    profesores: {
      title: 'Profesores',
      badge: 'Setmio Pro · Profesores',
      headline: 'A túa axenda profesional, bonos de alumnos e seguimento técnico nun só lugar.',
      summary: 'Para adestradores independentes que precisan ordenar clases particulares, bonos de sesións e evolución.',
    },
    administraciones: {
      title: 'Administracións Públicas',
      badge: 'Setmio Pro · Administracións Públicas',
      headline: 'Pistas municipais accesibles, trazables e automatizadas sen persoal permanente.',
      summary: 'Dixitaliza instalacións municipais con validación de empadroamento, taxas públicas e apertura por PIN.',
      recommendedPlan: 'A medida',
    },
    federaciones: {
      title: 'Federacións',
      badge: 'Setmio Pro · Federacións',
      headline: 'Licenzas, circuítos oficiais, ligas interclubs e ránkings conectados en tempo real.',
      summary: 'Infraestrutura centralizada para federacións que coordinan clubs afiliados, árbitros e probas puntuables.',
      recommendedPlan: 'A medida',
    },
    equipos: {
      title: 'Equipos',
      badge: 'Setmio Pro · Equipos',
      headline: 'Organiza cadros, convocatorias, aliñacións e cotas sen depender dun club.',
      summary: 'Solución para equipos de liga interclubs ou grupos competitivos que xestionan directamente a súa tempada.',
    },
    profesionales: {
      title: 'Xogador Profesional',
      badge: 'Setmio Pro · Xogador Profesional',
      headline: 'A túa oficina dixital de carreira deportiva, patrocinadores, clinics e presenza propia.',
      summary: 'Portal profesional para atletas de circuíto que centraliza calendario, patrocinios e clinics exclusivos.',
    },
    'organizador-eventos': {
      title: 'Organizador de Eventos',
      badge: 'Setmio Pro · Organizador de Eventos',
      headline: 'Xestiona torneos, ligas e circuítos enteiros sen depender da recepción dun club.',
      summary: 'Para promotores de torneos que precisan inscricións, cadros, horarios, marcadores e patrocinadores.',
    },
  },
});

const PT_SOLUTIONS = buildLocalizedSolutions(EN_SOLUTIONS, {
  hubPageTitle: 'Soluções | Setmio Pro e Setmio Player',
  breadcrumbSolutions: 'Soluções',
  heroEyebrow: 'Ecossistema Setmio',
  heroTitle: 'Cada perfil do padel com a sua própria ferramenta ligada.',
  heroSubtitle:
    'Oito soluções especializadas no Setmio Pro para gerir entidades, campos e competições em marca branca, em conjunto com o Setmio Player para o jogador.',
  ecosystemEyebrow: 'Setmio Pro · 8 perfis profissionais',
  ecosystemTitle: 'Escolha o seu perfil para ver o fluxo completo.',
  ecosystemNote: '0% de comissão por reserva',
  viewSolution: 'Ver solução',
  playerCardEyebrow: 'App independente do jogador',
  playerCardDescPre: 'Procura estatísticas de jogo, duplas e ligação direta aos seus clubes? Explore o ',
  playerCardDescPost: ', a app desenhada exclusivamente para a evolução do jogador.',
  playerCardCta: 'Conhecer Setmio Player',
  profileSummaryLabel: 'Incluído neste perfil',
  recommendedPlanLabel: 'Plano habitual',
  l3TabsAria: 'Secções do perfil',
  l3Tabs: {
    capabilities: 'Capacidades principais',
    workflow: 'Fluxo operacional',
    deployment: 'Implementação e operação',
  },
  capEyebrow: 'Capacidades específicas',
  capTitle: 'Ferramentas desenhadas para este perfil.',
  capSub: 'Operação diária, controlo financeiro e relação digital sob a sua marca.',
  workflowEyebrow: 'Fluxo passo a passo',
  workflowTitle: 'Como funciona no dia a dia.',
  deployEyebrow: 'Implementação e controlo',
  deployTitle: 'Pronto para entrar em produção sem fricção.',
  deploySub: 'Arranque acompanhado e adaptado à forma como a sua organização opera.',
  deployBulletsPrefix: 'Inclui',
  outcomesEyebrow: 'Resultados operacionais',
  installNote: 'Arranque guiado: configuração inicial, migração ordenada e domínio próprio sem custos ocultos.',
  otherProfilesEyebrow: 'Explorar mais soluções',
  otherProfilesTitle: 'Outros perfis Setmio Pro',
  viewAll8: 'Ver os 8 perfis',
  ctaEyebrow: 'Setmio Pro · Subscrição modular com implementação guiada',
  ctaHubTitle: 'Pronto para digitalizar a sua entidade com marca própria?',
  ctaHubSub: 'Configuramos a sua plataforma em marca branca com migração assistida, domínio próprio e 0% de comissão por campo.',
  ctaSecondary: 'Explorar demo',
  playerAppSection: {
    ...EN_SOLUTIONS.playerAppSection,
    pageTitle: 'Setmio Player | App para Jogadores de Padel',
    eyebrow: 'Setmio Player · Espaço Pessoal do Jogador',
    title: 'Analise o seu jogo, as suas duplas e ligue-se diretamente aos seus clubes.',
    subtitle: 'Focado no desempenho em campo: estatísticas de jogo, análise de parceiros e adversários, assistente técnico com IA e ligação direta aos clubes.',
    primaryCta: 'Aceder ao Setmio Player',
    secondaryCta: 'Explorar demo',
    pillarsEyebrow: 'Capacidades do Setmio Player',
    pillarsTitle: 'Concebido para a sua evolução em campo, sem ruído comercial.',
    calloutTitle: 'Gere um clube, escola ou instalação desportiva?',
    calloutDesc: 'Descubra o Setmio Pro para reservas sem comissões, domótica e app de marca branca ligada aos seus jogadores.',
    calloutCta: 'Conheça o Setmio Pro',
  },
  segTitles: {
    clubes: {
      title: 'Clubes',
      badge: 'Setmio Pro · Clubes',
      headline: 'Operação integral de campos, pagamentos e sócios com a sua própria marca.',
      summary: 'Centralize a agenda multissede, elimine faltas de pagamento com divisão direta no IBAN e automatize iluminação e acessos.',
    },
    escuelas: {
      title: 'Escolas',
      badge: 'Setmio Pro · Escolas',
      headline: 'Organize turmas, níveis, treinadores e mensalidades sem folhas de cálculo.',
      summary: 'Pensado para escolas de padel com grande volume de alunos, reposições e cobranças automáticas.',
    },
    profesores: {
      title: 'Treinadores',
      badge: 'Setmio Pro · Treinadores',
      headline: 'A sua agenda profissional, pacotes de aulas e acompanhamento técnico num só lugar.',
      summary: 'Para treinadores independentes que gerem aulas particulares, pacotes e evolução técnica.',
    },
    administraciones: {
      title: 'Administrações Públicas',
      badge: 'Setmio Pro · Administrações Públicas',
      headline: 'Campos municipais acessíveis, auditáveis e automatizados sem receção permanente.',
      summary: 'Digitalize instalações municipais com taxas de residente, entrada por PIN e controlo elétrico.',
      recommendedPlan: 'À medida',
    },
    federaciones: {
      title: 'Federações',
      badge: 'Setmio Pro · Federações',
      headline: 'Licenças, circuitos oficiais, ligas interclubes e rankings ligados em tempo real.',
      summary: 'Infraestrutura centralizada para federações que coordenam clubes sede, árbitros e rankings.',
      recommendedPlan: 'À medida',
    },
    equipos: {
      title: 'Equipas',
      badge: 'Setmio Pro · Equipas',
      headline: 'Organize plantéis, convocatórias, alinhamentos e quotas sem depender de um clube.',
      summary: 'Solução dedicada a equipas de liga interclubes ou grupos competitivos autónomos.',
    },
    profesionales: {
      title: 'Jogador Profissional',
      badge: 'Setmio Pro · Jogador Profissional',
      headline: 'O seu gabinete digital de carreira, patrocinadores, clinics e marca própria.',
      summary: 'Portal oficial para atletas de circuito com calendário de provas, patrocinadores e clinics.',
    },
    'organizador-eventos': {
      title: 'Organizador de Eventos',
      badge: 'Setmio Pro · Organizador de Eventos',
      headline: 'Gira torneios, ligas e circuitos completos independentemente da receção de qualquer clube.',
      summary: 'Inscrições online, quadros automáticos, horários sem sobreposição e marcadores em direto.',
    },
  },
});

const FR_SOLUTIONS = buildLocalizedSolutions(EN_SOLUTIONS, {
  hubPageTitle: 'Solutions | Setmio Pro & Setmio Player',
  breadcrumbSolutions: 'Solutions',
  heroEyebrow: 'Écosystème Setmio',
  heroTitle: 'Chaque acteur du padel dispose de son propre outil connecté.',
  heroSubtitle:
    'Huit solutions dédiées au sein de Setmio Pro pour piloter sites, académies et compétitions en marque blanche, aux côtés de Setmio Player pour le joueur.',
  ecosystemEyebrow: 'Setmio Pro · 8 profils professionnels',
  ecosystemTitle: 'Choisissez votre profil pour découvrir son workflow complet.',
  ecosystemNote: '0% de commission par réservation',
  viewSolution: 'Voir la solution',
  playerCardEyebrow: 'App indépendante du joueur',
  playerCardDescPre: 'Vous cherchez des statistiques de match, d’équipe et la connexion à vos clubs ? Découvrez ',
  playerCardDescPost: ', l’application pensée exclusivement pour la progression du joueur.',
  playerCardCta: 'Découvrir Setmio Player',
  profileSummaryLabel: 'Inclus pour ce profil',
  recommendedPlanLabel: 'Offre conseillée',
  l3TabsAria: 'Sections du profil',
  l3Tabs: {
    capabilities: 'Capacités clés',
    workflow: 'Flux opérationnel',
    deployment: 'Déploiement & exploitation',
  },
  capEyebrow: 'Capacités dédiées',
  capTitle: 'Des outils conçus pour ce profil.',
  workflowEyebrow: 'Flux étape par étape',
  workflowTitle: 'Comment cela fonctionne au quotidien.',
  deployEyebrow: 'Déploiement & contrôle',
  deployTitle: 'Prêt pour la mise en production sans friction.',
  deployBulletsPrefix: 'Inclut',
  outcomesEyebrow: 'Impact opérationnel',
  otherProfilesEyebrow: 'Explorer d’autres solutions',
  otherProfilesTitle: 'Autres profils Setmio Pro',
  viewAll8: 'Voir les 8 profils',
  ctaEyebrow: 'Setmio Pro · Abonnement modulaire avec déploiement guidé',
  ctaHubTitle: 'Prêt à digitaliser votre structure sous votre propre marque ?',
  ctaSecondary: 'Explorer la démo',
  playerAppSection: {
    ...EN_SOLUTIONS.playerAppSection,
    pageTitle: 'Setmio Player | Application Joueur de Padel',
    title: 'Analysez votre jeu, vos partenaires et connectez-vous directement à vos clubs.',
    primaryCta: 'Accéder à Setmio Player',
    secondaryCta: 'Explorer la démo',
    pillarsEyebrow: 'Capacités de Setmio Player',
    pillarsTitle: 'Conçu pour votre progression sur le terrain, sans bruit commercial.',
    calloutTitle: 'Vous gérez un club, une académie ou un complexe sportif ?',
    calloutCta: 'Découvrir Setmio Pro',
  },
  segTitles: {
    clubes: {
      title: 'Clubs',
      badge: 'Setmio Pro · Clubs',
      headline: 'Gestion complète des terrains, paiements et membres sous votre marque.',
      summary: 'Centralisez le planning multi-sites, éliminez les impayés grâce au paiement partagé et automatisez lumières et accès.',
    },
    escuelas: {
      title: 'Écoles',
      badge: 'Setmio Pro · Écoles',
      headline: 'Organisez groupes, niveaux, coachs et cotisations sans tableurs.',
      summary: 'Conçu pour les académies gérant de nombreux élèves, rattrapages et prélèvements SEPA mensuels.',
    },
    profesores: {
      title: 'Coachs',
      badge: 'Setmio Pro · Coachs',
      headline: 'Votre agenda pro, carnets de cours et suivi technique au même endroit.',
      summary: 'Pour entraîneurs indépendants gérant cours particuliers, carnets de séances et progression.',
    },
    administraciones: {
      title: 'Collectivités Publiques',
      badge: 'Setmio Pro · Collectivités',
      headline: 'Terrains municipaux accessibles, traçables et automatisés sans agent permanent.',
      summary: 'Tarifs résidents, ouverture autonome par code PIN, éclairage géré et reporting conforme.',
      recommendedPlan: 'Sur mesure',
    },
    federaciones: {
      title: 'Fédérations',
      badge: 'Setmio Pro · Fédérations',
      headline: 'Licences, circuits officiels, championnats et classements en temps réel.',
      summary: 'Infrastructure centralisée reliant la fédération, les clubs hôtes, les juges-arbitres et les classements.',
      recommendedPlan: 'Sur mesure',
    },
    equipos: {
      title: 'Équipes',
      badge: 'Setmio Pro · Équipes',
      headline: 'Gérez effectifs, convocations, compositions et caisse commune en autonomie.',
      summary: 'Solution complète pour équipes d’interclubs et groupes compétitifs sans dépendre d’un club unique.',
    },
    profesionales: {
      title: 'Joueur Professionnel',
      badge: 'Setmio Pro · Joueur Pro',
      headline: 'Votre bureau numérique de carrière, sponsors, clinics et marque personnelle.',
      summary: 'Portail officiel pour joueurs du circuit centralisant calendrier, partenaires et clinics.',
    },
    'organizador-eventos': {
      title: 'Organisateur d’Événements',
      badge: 'Setmio Pro · Organisateur',
      headline: 'Pilotez tournois, ligues et circuits entiers indépendamment d’un accueil club.',
      summary: 'Inscriptions en ligne, tableaux automatiques, programmation sans chevauchement et scores en direct.',
    },
  },
});

const DE_SOLUTIONS = buildLocalizedSolutions(EN_SOLUTIONS, {
  hubPageTitle: 'Lösungen | Setmio Pro & Setmio Player',
  breadcrumbSolutions: 'Lösungen',
  heroEyebrow: 'Setmio Ökosystem',
  heroTitle: 'Jeder Akteur im Padel erhält sein eigenes vernetztes Werkzeug.',
  heroSubtitle:
    'Acht spezialisierte Lösungen innerhalb von Setmio Pro für Anlagen, Akademien und Turniere unter eigener Marke – ergänzt durch Setmio Player für Spieler.',
  ecosystemEyebrow: 'Setmio Pro · 8 Profi-Profile',
  ecosystemTitle: 'Wählen Sie Ihr Profil für den kompletten Ablauf.',
  ecosystemNote: '0% Buchungsprovision',
  viewSolution: 'Lösung ansehen',
  playerCardEyebrow: 'Eigenständige Spieler-App',
  playerCardDescPre: 'Suchen Sie Spielstatistiken, Partneranalysen und Club-Anbindung? Entdecken Sie ',
  playerCardDescPost: ', die App speziell für den Fortschritt auf dem Court.',
  playerCardCta: 'Setmio Player entdecken',
  profileSummaryLabel: 'In diesem Profil enthalten',
  recommendedPlanLabel: 'Empfohlener Tarif',
  l3TabsAria: 'Profilbereiche',
  l3Tabs: {
    capabilities: 'Kernfunktionen',
    workflow: 'Betriebsablauf',
    deployment: 'Einführung & Betrieb',
  },
  capEyebrow: 'Profil-Funktionen',
  capTitle: 'Speziell für dieses Profil entwickelte Tools.',
  workflowEyebrow: 'Schritt-für-Schritt-Ablauf',
  workflowTitle: 'So funktioniert es im Alltag.',
  deployEyebrow: 'Einführung & Kontrolle',
  deployTitle: 'Reibungsloser Start in den Live-Betrieb.',
  outcomesEyebrow: 'Messbare Ergebnisse',
  otherProfilesEyebrow: 'Weitere Lösungen entdecken',
  otherProfilesTitle: 'Weitere Setmio Pro Profile',
  viewAll8: 'Alle 8 Profile ansehen',
  ctaHubTitle: 'Bereit, Ihren Club oder Verband unter eigener Marke zu digitalisieren?',
  ctaSecondary: 'Demo entdecken',
  playerAppSection: {
    ...EN_SOLUTIONS.playerAppSection,
    pageTitle: 'Setmio Player | App für Padel-Spieler',
    title: 'Analysieren Sie Ihr Spiel, Ihre Partner und verbinden Sie sich direkt mit Ihren Clubs.',
    primaryCta: 'Setmio Player öffnen',
    secondaryCta: 'Demo entdecken',
    pillarsEyebrow: 'Funktionen von Setmio Player',
    pillarsTitle: 'Entwickelt für Ihren sportlichen Fortschritt – ganz ohne Werberauschen.',
    calloutTitle: 'Sie leiten einen Club, eine Akademie oder eine Sportanlage?',
    calloutCta: 'Setmio Pro entdecken',
  },
  segTitles: {
    clubes: {
      title: 'Clubs',
      badge: 'Setmio Pro · Clubs',
      headline: 'Ganzheitliches Platz-, Zahlungs- und Mitgliedermanagement unter eigener Marke.',
      summary: 'Zentraler Multi-Standort-Plan, geteilte Zahlungen direkt aufs IBAN und automatische Licht- & Türsteuerung.',
    },
    escuelas: {
      title: 'Akademien',
      badge: 'Setmio Pro · Akademien',
      headline: 'Trainingsgruppen, Spielstärken, Trainer und Abos ohne Tabellenchaos.',
      summary: 'Für Padel-Akademien mit vielen Schülern, Nachholterminen und automatischen SEPA-Einzügen.',
    },
    profesores: {
      title: 'Trainer',
      badge: 'Setmio Pro · Trainer',
      headline: 'Ihr Buchungskalender, Stundenpakete und Technik-Notizen an einem Ort.',
      summary: 'Für selbstständige Coaches zur Verwaltung von Einzelstunden, Kontingenten und Fortschritten.',
    },
    administraciones: {
      title: 'Kommunen & Behörden',
      badge: 'Setmio Pro · Kommunen',
      headline: 'Städtische Plätze transparent, prüfbar und automatisch ohne Dauerdienst.',
      summary: 'Einwohnertarife, autonomer PIN-Zutritt, bedarfsgerechtes Flutlicht und Finanzberichte.',
      recommendedPlan: 'Individuell',
    },
    federaciones: {
      title: 'Verbände',
      badge: 'Setmio Pro · Verbände',
      headline: 'Lizenzen, offizielle Serien, Mannschaftsligen und Ranglisten in Echtzeit.',
      summary: 'Zentrale Verbandsplattform zur Steuerung von Spielorten, Schiedsrichtern und Ranglisten.',
      recommendedPlan: 'Individuell',
    },
    equipos: {
      title: 'Teams',
      badge: 'Setmio Pro · Teams',
      headline: 'Kader, Aufgebote, Doppel-Aufstellungen und Teamkasse unabhängig vom Club.',
      summary: 'Spezialisierte Saisonlösung für Mannschaften und Betriebssport-Teams.',
    },
    profesionales: {
      title: 'Profi-Spieler',
      badge: 'Setmio Pro · Profi-Spieler',
      headline: 'Ihr digitales Karrierebüro für Turnierplan, Sponsoren, Clinics & eigene Marke.',
      summary: 'Offizielles Athleten-Portal für Tour-Kalender, Markenpartner und exklusive Clinics.',
    },
    'organizador-eventos': {
      title: 'Event-Veranstalter',
      badge: 'Setmio Pro · Event-Veranstalter',
      headline: 'Turniere, Ligen und ganze Turnierserien unabhängig von Clubrezeptionen steuern.',
      summary: 'Online-Meldungen, automatische Tableaus, konfliktfreie Spielpläne und Live-Ergebnisse.',
    },
  },
});

const IT_SOLUTIONS = buildLocalizedSolutions(EN_SOLUTIONS, {
  hubPageTitle: 'Soluzioni | Setmio Pro e Setmio Player',
  breadcrumbSolutions: 'Soluzioni',
  heroEyebrow: 'Ecosistema Setmio',
  heroTitle: 'Ogni protagonista del padel con il proprio strumento connesso.',
  heroSubtitle:
    'Otto soluzioni specializzate in Setmio Pro per gestire circoli, scuole e competizioni in white-label, insieme a Setmio Player per i giocatori.',
  ecosystemEyebrow: 'Setmio Pro · 8 profili professionali',
  ecosystemTitle: 'Scegli il tuo profilo per scoprire il flusso completo.',
  ecosystemNote: '0% commissioni per prenotazione',
  viewSolution: 'Vedi soluzione',
  playerCardEyebrow: 'App indipendente del giocatore',
  playerCardDescPre: 'Cerchi statistiche di gioco, analisi delle coppie e collegamento ai tuoi circoli? Scopri ',
  playerCardDescPost: ', l’app dedicata esclusivamente alle prestazioni del giocatore.',
  playerCardCta: 'Scopri Setmio Player',
  profileSummaryLabel: 'Cosa include questo profilo',
  recommendedPlanLabel: 'Piano consigliato',
  l3TabsAria: 'Sezioni del profilo',
  l3Tabs: {
    capabilities: 'Funzionalità chiave',
    workflow: 'Flusso operativo',
    deployment: 'Avvio e gestione',
  },
  capEyebrow: 'Capacità dedicate',
  capTitle: 'Strumenti progettati per questo profilo.',
  workflowEyebrow: 'Flusso passo passo',
  workflowTitle: 'Come funziona ogni giorno.',
  deployEyebrow: 'Avvio e controllo',
  deployTitle: 'Pronto ad andare online senza intoppi.',
  outcomesEyebrow: 'Risultati operativi',
  otherProfilesEyebrow: 'Esplora altre soluzioni',
  otherProfilesTitle: 'Altri profili Setmio Pro',
  viewAll8: 'Vedi tutti gli 8 profili',
  ctaHubTitle: 'Pronto a digitalizzare il tuo circolo o ente con il tuo brand?',
  ctaSecondary: 'Esplora demo',
  playerAppSection: {
    ...EN_SOLUTIONS.playerAppSection,
    pageTitle: 'Setmio Player | App per Giocatori di Padel',
    title: 'Analizza il tuo gioco, i tuoi compagni e collegati direttamente ai tuoi circoli.',
    primaryCta: 'Accedi a Setmio Player',
    secondaryCta: 'Esplora demo',
    pillarsEyebrow: 'Capacità di Setmio Player',
    pillarsTitle: 'Progettato per la tua crescita in campo, senza distrazioni commerciali.',
    calloutTitle: 'Gestisci un circolo, una scuola o un impianto sportivo?',
    calloutCta: 'Scopri Setmio Pro',
  },
  segTitles: {
    clubes: {
      title: 'Club e Circoli',
      badge: 'Setmio Pro · Circoli',
      headline: 'Gestione completa di campi, incassi e soci sotto il tuo marchio.',
      summary: 'Agenda multisede centralizzata, pagamenti divisi diretti su IBAN e automazione luci e accessi.',
    },
    escuelas: {
      title: 'Scuole Padel',
      badge: 'Setmio Pro · Scuole',
      headline: 'Organizza gruppi, livelli, maestri e quote ricorrenti senza fogli Excel.',
      summary: 'Pensato per accademie ad alto volume con recuperi lezioni e addebiti mensili automatici.',
    },
    profesores: {
      title: 'Maestri e Coach',
      badge: 'Setmio Pro · Maestri',
      headline: 'Agenda personale, pacchetti lezioni e scheda tecnica in un unico spazio.',
      summary: 'Per maestri autonomi che gestiscono lezioni private, carnet e progressi degli allievi.',
    },
    administraciones: {
      title: 'Enti Pubblici',
      badge: 'Setmio Pro · Enti Pubblici',
      headline: 'Campi comunali accessibili, tracciabili e automatizzati senza custode fisso.',
      summary: 'Tariffe residenti, apertura autonoma con PIN, luci automatiche e reportistica contabile.',
      recommendedPlan: 'Su misura',
    },
    federaciones: {
      title: 'Federazioni',
      badge: 'Setmio Pro · Federazioni',
      headline: 'Tesseramenti, circuiti ufficiali, campionati e classifiche live in tempo reale.',
      summary: 'Piattaforma centrale tra federazione, circoli ospitanti, arbitri e ranking ufficiali.',
      recommendedPlan: 'Su misura',
    },
    equipos: {
      title: 'Squadre',
      badge: 'Setmio Pro · Squadre',
      headline: 'Gestisci rose, convocazioni, coppie e cassa comune senza dipendere da un club.',
      summary: 'Soluzione autonoma per squadre agonistiche e team aziendali.',
    },
    profesionales: {
      title: 'Giocatore Pro',
      badge: 'Setmio Pro · Giocatore Pro',
      headline: 'Il tuo ufficio digitale per calendario tornei, sponsor, clinic e brand personale.',
      summary: 'Portale ufficiale per atleti pro con agenda circuito, partner e giornate pro-am.',
    },
    'organizador-eventos': {
      title: 'Organizzatore Eventi',
      badge: 'Setmio Pro · Eventi',
      headline: 'Gestisci tornei, leghe e interi circuiti senza dipendere dalla segreteria di un club.',
      summary: 'Iscrizioni online, tabelloni automatici, orari senza sovrapposizioni e punteggi live.',
    },
  },
});

const CA_SOLUTIONS = buildLocalizedSolutions(ES_SOLUTIONS, {
  hubPageTitle: 'Solucions | Setmio Pro i Setmio Player',
  breadcrumbSolutions: 'Solucions',
  heroEyebrow: 'Ecosistema Setmio',
  heroTitle: 'Cada perfil del pàdel amb la seva pròpia eina connectada.',
  heroSubtitle:
    'Vuit solucions especialitzades dins de Setmio Pro per gestionar entitats, pistes i competicions sota marca blanca, juntament amb Setmio Player per al jugador.',
  ecosystemEyebrow: 'Setmio Pro · 8 perfils professionals',
  ecosystemTitle: 'Tria el teu perfil per veure el seu flux complet.',
  ecosystemNote: '0% de comissions per reserva',
  viewSolution: 'Veure solució',
  playerCardEyebrow: 'App independent del jugador',
  playerCardDescPre: 'Busques estadístiques de joc, parelles i connexió amb els teus clubs? Explora ',
  playerCardDescPost: ', l’app dissenyada exclusivament per al rendiment del jugador.',
  playerCardCta: 'Conèixer Setmio Player',
  profileSummaryLabel: 'Què inclou per a aquest perfil',
  recommendedPlanLabel: 'Pla habitual',
  l3TabsAria: 'Seccions del perfil',
  l3Tabs: {
    capabilities: 'Capacitats clau',
    workflow: 'Flux operatiu',
    deployment: 'Implantació i operació',
  },
  capEyebrow: 'Capacitats específiques',
  capTitle: 'Eines dissenyades per a aquest perfil.',
  workflowEyebrow: 'Flux pas a pas',
  workflowTitle: 'Com funciona en el dia a dia.',
  deployEyebrow: 'Implantació i control',
  deployTitle: 'Preparat per entrar en producció sense fricció.',
  deployBulletsPrefix: 'Inclou',
  outcomesEyebrow: 'Resultats operatius',
  otherProfilesEyebrow: 'Explorar més solucions',
  otherProfilesTitle: 'Altres perfils de Setmio Pro',
  viewAll8: 'Veure els 8 perfils',
  ctaHubTitle: 'Preparat per digitalitzar la teva entitat amb marca pròpia?',
  ctaSecondary: 'Explorar demo',
  playerAppSection: {
    ...ES_SOLUTIONS.playerAppSection,
    title: 'Analitza el teu joc, les teves parelles i connecta directe amb els teus clubs.',
    primaryCta: 'Accedir a Setmio Player',
    secondaryCta: 'Explorar demo',
    pillarsEyebrow: 'Capacitats de Setmio Player',
    pillarsTitle: 'Dissenyat per a la teva progressió a pista, sense soroll comercial.',
    calloutTitle: 'Gestiones un club, escola o instal·lació?',
    calloutCta: 'Coneix Setmio Pro',
  },
  segTitles: {
    clubes: {
      title: 'Clubs',
      badge: 'Setmio Pro · Clubs',
      headline: 'Operació integral de pistes, cobraments i socis sota la teva pròpia marca.',
      summary: 'Centralitza el quadrant multi-seu, elimina impagaments amb pagament dividit directe i automatitza llums i accessos.',
    },
    escuelas: {
      title: 'Escoles',
      badge: 'Setmio Pro · Escoles',
      headline: 'Organitza grups, nivells, monitors i quotes recurrents sense fulls de càlcul.',
      summary: 'Dissenyat per a escoles de pàdel amb alt volum d’alumnes, recuperacions i remeses SEPA.',
    },
    profesores: {
      title: 'Professors',
      badge: 'Setmio Pro · Professors',
      headline: 'La teva agenda professional, bons d’alumnes i seguiment tècnic en un sol lloc.',
      summary: 'Per a entrenadors independents que ordenen classes particulars, bons i evolució.',
    },
    administraciones: {
      title: 'Administracions Públiques',
      badge: 'Setmio Pro · Administracions Públiques',
      headline: 'Pistes municipals accessibles, traçables i automatitzades sense personal permanent.',
      summary: 'Taxes per a empadronats, obertura autònoma per PIN i control energètic complet.',
      recommendedPlan: 'A mida',
    },
    federaciones: {
      title: 'Federacions',
      badge: 'Setmio Pro · Federacions',
      headline: 'Llicències, circuits oficials, lligues interclubs i rànquings connectats en temps real.',
      summary: 'Infraestructura centralitzada per coordinar clubs seu, jutges àrbitres i rànquings.',
      recommendedPlan: 'A mida',
    },
    equipos: {
      title: 'Equips',
      badge: 'Setmio Pro · Equips',
      headline: 'Organitza plantilles, convocatòries, alineacions i quotes sense dependre d’un club.',
      summary: 'Solució dedicada per a equips de lliga interclubs o grups competitius autònoms.',
    },
    profesionales: {
      title: 'Jugador Professional',
      badge: 'Setmio Pro · Jugador Professional',
      headline: 'La teva oficina digital de carrera, patrocinadors, clinics i presència pròpia.',
      summary: 'Portal oficial d’atleta amb calendari de gira, patrocinadors i clinics exclusius.',
    },
    'organizador-eventos': {
      title: 'Organitzador d’Esdeveniments',
      badge: 'Setmio Pro · Organitzador d’Esdeveniments',
      headline: 'Gestiona tornejos, lligues i circuits sencers sense dependre de la recepció d’un club.',
      summary: 'Inscripcions online, quadres automàtics, horaris sense solapaments i marcadors en directe.',
    },
  },
});

const VA_SOLUTIONS: SolutionsCopy = {
  ...CA_SOLUTIONS,
  playerCardCta: 'Conéixer Setmio Player',
  viewAll8: 'Vore els 8 perfils',
  viewSolution: 'Vore solució',
  playerAppSection: {
    ...CA_SOLUTIONS.playerAppSection,
    calloutCta: 'Coneix Setmio Pro',
  },
};

const EU_SOLUTIONS = buildLocalizedSolutions(ES_SOLUTIONS, {
  hubPageTitle: 'Irtenbideak | Setmio Pro eta Setmio Player',
  breadcrumbSolutions: 'Irtenbideak',
  heroEyebrow: 'Setmio Ekosistema',
  heroTitle: 'Padeleko protagonista bakoitza bere tresna konektatuarekin.',
  heroSubtitle:
    'Zortzi irtenbide espezializatu Setmio Pron entitateak, pistak eta txapelketak marka zuripean kudeatzeko, jokalariarentzako Setmio Player-ekin batera.',
  ecosystemEyebrow: 'Setmio Pro · 8 profil profesional',
  ecosystemTitle: 'Aukeratu zure profila lan-fluxu osoa ikusteko.',
  ecosystemNote: '%0 komisio erreserbako',
  viewSolution: 'Irtenbidea ikusi',
  playerCardEyebrow: 'Jokalariaren app independentea',
  playerCardDescPre: 'Joko estatistikak, bikoteak eta zure klubekin lotura bilatzen dituzu? Ezagutu ',
  playerCardDescPost: ', jokalariaren errendimendura bideratutako aplikazio esklusiboa.',
  playerCardCta: 'Setmio Player ezagutu',
  profileSummaryLabel: 'Profil honetarako barne',
  recommendedPlanLabel: 'Ohiko plana',
  l3TabsAria: 'Profilaren atalak',
  l3Tabs: {
    capabilities: 'Gaitasun nagusiak',
    workflow: 'Lan-fluxua',
    deployment: 'Ezartzea eta eragiketa',
  },
  capEyebrow: 'Gaitasun espezifikoak',
  capTitle: 'Profil honetarako diseinatutako tresnak.',
  workflowEyebrow: 'Urratsez urratseko fluxua',
  workflowTitle: 'Egunerokoan nola funtzionatzen duen.',
  deployEyebrow: 'Ezartzea eta kontrola',
  deployTitle: 'Frikziorik gabe martxan jartzeko prest.',
  outcomesEyebrow: 'Emaitza operatiboak',
  otherProfilesEyebrow: 'Irtenbide gehiago arakatu',
  otherProfilesTitle: 'Setmio Pro-ren beste profil batzuk',
  viewAll8: 'Ikusi 8 profilak',
  ctaHubTitle: 'Prest zure erakundea marka propioarekin digitalizatzeko?',
  ctaSecondary: 'Demoa arakatu',
  playerAppSection: {
    ...ES_SOLUTIONS.playerAppSection,
    title: 'Aztertu zure jokoa, zure bikoteak eta konektatu zuzenean zure klubekin.',
    primaryCta: 'Setmio Player-era sartu',
    secondaryCta: 'Demoa arakatu',
    pillarsEyebrow: 'Setmio Player-en gaitasunak',
    pillarsTitle: 'Pistan duzun aurrerapenerako diseinatua, zarata komertzialik gabe.',
    calloutTitle: 'Klub, eskola edo instalazio bat kudeatzen duzu?',
    calloutCta: 'Setmio Pro ezagutu',
  },
  segTitles: {
    clubes: {
      title: 'Klubak',
      badge: 'Setmio Pro · Klubak',
      headline: 'Pisten, kobrantzen eta bazkideen eragiketa osoa zure markapean.',
      summary: 'Zentralizatu egoitza anitzeko koadrantea, ordainketa zatituekin eta argiztapen zein sarbide automatizatuekin.',
    },
    escuelas: {
      title: 'Eskolak',
      badge: 'Setmio Pro · Eskolak',
      headline: 'Antolatu taldeak, mailak, monitoreak eta kuota errepikakorrak kalkulu-orririk gabe.',
      summary: 'Ikasle kopuru handiko padel eskoletarako diseinatua, berreskuratzeekin eta SEPA igorpenekin.',
    },
    profesores: {
      title: 'Irakasleak',
      badge: 'Setmio Pro · Irakasleak',
      headline: 'Zure agenda profesionala, ikasleen bonuak eta jarraipen teknikoa leku bakarrean.',
      summary: 'Klase partikularrak, saio-bonuak eta bilakaera ordenatzeko entrenatzaile autonomoentzat.',
    },
    administraciones: {
      title: 'Administrazio Publikoak',
      badge: 'Setmio Pro · Administrazio Publikoak',
      headline: 'Udal pista irisgarriak, trazagarriak eta automatizatuak langile finkorik gabe.',
      summary: 'Erroldatuen tasak, PIN bidezko sarrera autonomoa eta argiztapen kontrol energetikoa.',
      recommendedPlan: 'Neurrirakoa',
    },
    federaciones: {
      title: 'Federazioak',
      badge: 'Setmio Pro · Federazioak',
      headline: 'Lizentziak, zirkuitu ofizialak, kluben arteko ligak eta sailkapenak denbora errealean.',
      summary: 'Federazioak, klub egoitzak eta epaileak lotzen dituen azpiegitura zentralizatua.',
      recommendedPlan: 'Neurrirakoa',
    },
    equipos: {
      title: 'Taldeak',
      badge: 'Setmio Pro · Taldeak',
      headline: 'Antolatu plantillak, deialdiak, lerrokatzeak eta kuotak klub baten mende egon gabe.',
      summary: 'Kluben arteko ligako talde eta multzo lehiakorrentzako irtenbide dedikatua.',
    },
    profesionales: {
      title: 'Jokalari Profesionala',
      badge: 'Setmio Pro · Jokalari Profesionala',
      headline: 'Zure kirol-karrerako bulego digitala, babesleak, clinic-ak eta presentzia propioa.',
      summary: 'Zirkuituko kirolarientzako atari ofiziala egutegi, babesle eta clinic esklusiboekin.',
    },
    'organizador-eventos': {
      title: 'Ekitaldi Antolatzailea',
      badge: 'Setmio Pro · Ekitaldi Antolatzailea',
      headline: 'Kudeatu txapelketak, ligak eta zirkuitu osoak klub bateko harreraren mende egon gabe.',
      summary: 'Online izen-emateak, koadro automatikoak, ordutegiak eta zuzeneko markagailuak.',
    },
  },
});

const AR_SOLUTIONS = buildLocalizedSolutions(EN_SOLUTIONS, {
  hubPageTitle: 'الحلول | Setmio Pro و Setmio Player',
  detailPageTitleSuffix: 'Setmio Pro',
  breadcrumbSolutions: 'الحلول',
  heroEyebrow: 'منظومة Setmio',
  heroTitle: 'كل فئة في عالم البادل تمتلك أداتها المتصلة الخاصة.',
  heroSubtitle:
    'ثمانية حلول متخصصة داخل Setmio Pro لإدارة الأندية والأكاديميات والبطولات تحت هويتك الخاصة، إلى جانب تطبيق Setmio Player للاعب.',
  ecosystemEyebrow: 'Setmio Pro · 8 ملفات احترافية',
  ecosystemTitle: 'اختر ملفك لاستعراض مسار العمل الكامل.',
  ecosystemNote: '0% عمولة على الحجوزات',
  viewSolution: 'عرض الحل',
  playerCardEyebrow: 'تطبيق مستقل للاعب',
  playerCardDescPre: 'هل تبحث عن إحصائيات اللعب وتحليل الشركاء والاتصال بأنديتك؟ استكشف ',
  playerCardDescPost: '، التطبيق المصمم حصرياً لتطوير أداء اللاعب.',
  playerCardCta: 'التعرف على Setmio Player',
  profileSummaryLabel: 'ما يشمله هذا الملف',
  recommendedPlanLabel: 'الخطة الموصى بها',
  l3TabsAria: 'أقسام الملف',
  l3Tabs: {
    capabilities: 'القدرات الأساسية',
    workflow: 'سير العمل',
    deployment: 'التفعيل والتشغيل',
  },
  capEyebrow: 'قدرات مخصصة',
  capTitle: 'أدوات مصممة خصيصاً لهذا الملف.',
  capSub: 'عمليات يومية وتحكم مالي وحضور رقمي تحت علامتك التجارية الخاصة.',
  workflowEyebrow: 'خطوة بخطوة',
  workflowTitle: 'كيف يعمل في التشغيل اليومي.',
  deployEyebrow: 'التشغيل والتحكم',
  deployTitle: 'جاهز للعمل الفعلي دون تعقيد.',
  deploySub: 'تفعيل موجّه يتكيف مع طريقة عمل مؤسستك.',
  deployBulletsPrefix: 'يشمل',
  outcomesEyebrow: 'نتائج تشغيلية',
  installNote: 'إطلاق موجّه: تهيئة أولية وترحيل منظم للبيانات ونطاق خاص دون رسوم خفية.',
  otherProfilesEyebrow: 'استكشاف المزيد من الحلول',
  otherProfilesTitle: 'ملفات أخرى في Setmio Pro',
  viewAll8: 'عرض جميع الملفات الـ 8',
  ctaEyebrow: 'Setmio Pro · اشتراك معياري مع تفعيل موجه',
  ctaHubTitle: 'هل أنت مستعد لرقمنة ناديك أو مؤسستك بهويتك الخاصة؟',
  ctaHubSub: 'نجهز منصتك بالهوية البيضاء مع ترحيل موجه للبيانات ونطاق مخصص و0% عمولة على الملاعب.',
  ctaSecondary: 'استكشاف العرض التفاعلي',
  playerAppSection: {
    ...EN_SOLUTIONS.playerAppSection,
    pageTitle: 'Setmio Player | تطبيق لاعبي البادل',
    eyebrow: 'Setmio Player · المساحة الشخصية للاعب',
    title: 'حلّل أداءك وشركاءك واتصل مباشرة بأنديتك.',
    subtitle:
      'يركز Setmio Player على الأداء الفعلي في الملعب: إحصائيات المباريات، تحليل الشركاء والمنافسين، مساعد تدريب بالذكاء الاصطناعي وربط مباشر بالأندية التي تلعب فيها.',
    primaryCta: 'الدخول إلى Setmio Player',
    secondaryCta: 'استكشاف العرض التفاعلي',
    mediaFallback: 'Setmio Player · الأداء الفردي',
    pillarsEyebrow: 'قدرات Setmio Player',
    pillarsTitle: 'مصمم لتطورك في الملعب دون إعلانات أو تشتيت.',
    calloutTitle: 'هل تدير نادياً أو أكاديمية أو منشأة رياضية؟',
    calloutDesc: 'اكتشف Setmio Pro لحجوزات الملاعب دون عمولات والأتمتة الذكية وتطبيق الهوية البيضاء لناديك.',
    calloutCta: 'تعرف على Setmio Pro',
  },
  segTitles: {
    clubes: {
      title: 'الأندية',
      badge: 'Setmio Pro · الأندية',
      headline: 'إدارة متكاملة للملاعب والمدفوعات والأعضاء تحت هويتك الخاصة.',
      summary: 'جدول متعدد الفروع، دفع مقسم مباشر إلى حسابك البنكي وأتمتة للإضاءة والدخول.',
    },
    escuelas: {
      title: 'الأكاديميات والمدارس',
      badge: 'Setmio Pro · الأكاديميات',
      headline: 'نظّم المجموعات والمستويات والمدربين والاشتراكات دون جداول يدوية.',
      summary: 'مصمم لأكاديميات البادل لإدارة الطلاب والحصص التعويضية والتحصيل الشهري التلقائي.',
    },
    profesores: {
      title: 'المدربون',
      badge: 'Setmio Pro · المدربون',
      headline: 'جدولك الاحترافي وباقات الحصص والمتابعة الفنية في مكان واحد.',
      summary: 'للمدربين المستقلين لتنظيم الحصص الفردية والباقات وتطور كل لاعب.',
    },
    administraciones: {
      title: 'الإدارات العامة',
      badge: 'Setmio Pro · الإدارات العامة',
      headline: 'ملاعب بلدية متاحة ومؤتمتة وقابلة للتدقيق دون موظف استقبال دائم.',
      summary: 'تعريفات للمقيمين، دخول ذاتي برمز PIN وتشغيل تلقائي للإضاءة وتقارير محاسبية.',
      recommendedPlan: 'مخصص',
    },
    federaciones: {
      title: 'الاتحادات',
      badge: 'Setmio Pro · الاتحادات',
      headline: 'التراخيص والجولات الرسمية والدوريات والتصنيفات متصلة لحظياً.',
      summary: 'منصة مركزية تربط الاتحاد بالأندية المستضيفة والحكام والنتائج المباشرة.',
      recommendedPlan: 'مخصص',
    },
    equipos: {
      title: 'الفرق',
      badge: 'Setmio Pro · الفرق',
      headline: 'نظّم القوائم والاستدعاءات والتشكيلات والرسوم دون الاعتماد على نادٍ واحد.',
      summary: 'حل متكامل لفرق الدوريات والمجموعات التنافسية لإدارة موسمها باستقلالية.',
    },
    profesionales: {
      title: 'اللاعبون المحترفون',
      badge: 'Setmio Pro · اللاعبون المحترفون',
      headline: 'مكتبك الرقمي لمسيرتك الرياضية والرعاة والعيادات التدريبية وهويتك الخاصة.',
      summary: 'بوابة رسمية للاعبي الجولات لجدول البطولات واتفاقيات الرعاية والفعاليات.',
    },
    'organizador-eventos': {
      title: 'منظمو الفعاليات',
      badge: 'Setmio Pro · منظمو الفعاليات',
      headline: 'أدر البطولات والدوريات والجولات الكاملة دون الاعتماد على استقبال أي نادٍ.',
      summary: 'تسجيل إلكتروني، جداول تلقائية، مواعيد دون تعارض ونتائج مباشرة تحت هويتك.',
    },
  },
});

const SOLUTIONS_BY_LANG: Record<SupportedLanguage, SolutionsCopy> = {
  es: ES_SOLUTIONS,
  gl: GL_SOLUTIONS,
  en: EN_SOLUTIONS,
  pt: PT_SOLUTIONS,
  fr: FR_SOLUTIONS,
  de: DE_SOLUTIONS,
  it: IT_SOLUTIONS,
  ca: CA_SOLUTIONS,
  va: VA_SOLUTIONS,
  eu: EU_SOLUTIONS,
  ar: AR_SOLUTIONS,
};

export function getSolutionsCopy(language: SupportedLanguage): SolutionsCopy {
  return SOLUTIONS_BY_LANG[language] || SOLUTIONS_BY_LANG.es;
}
