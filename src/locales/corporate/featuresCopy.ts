import type { SupportedLanguage } from '../../lib/i18n';
import { adaptCorporateCopyToEsAr, type PublicLanguageCode } from '../../lib/publicEsAr';

export interface LocalizedModuleCopy {
  categoryLabel: string;
  title: string;
  breadcrumbTitle: string;
  shortDesc: string;
  fullDesc: string;
  bullets: string[];
  applicableProfiles: string[];
  workflowNotes: string[];
}

export interface LocalizedModulePreviewCopy {
  exampleLabel: string;
  aiClubTitle: string;
  aiClubSub: string;
  aiWhatsappBadge: string;
  aiUserMsg: string;
  aiAssistantReplyPre: string;
  aiAssistantReplyCourt1: string;
  aiAssistantReplyAnd: string;
  aiAssistantReplyCourt2: string;
  aiAssistantReplyPrice: string;
  aiBtnBook: string;
  aiBtnPeak: string;
  aiTimestampNote: string;
  aiConnectedHeading: string;
  aiAvailTitle: string;
  aiAvailDesc: string;
  aiHandoffTitle: string;
  aiHandoffDesc: string;
  aiIdentityLabel: string;
  gridHeader: string;
  gridRateBadge: string;
  gridCourts: { court: string; slots: { time: string; status: string; type: 'booked' | 'free' | 'school' }[] }[];
  schoolHeader: string;
  schoolBadge: string;
  schoolStudents: { name: string; note: string; badge: string }[];
  tournHeader: string;
  tournBadge: string;
  tournMatches: { court: string; pairA: string; pairB: string; score: string; state: string }[];
  teamHeader: string;
  teamBadge: string;
  teamPairs: { label: string; players: string }[];
  payHeader: string;
  payBadge: string;
  payRows: { player: string; method: string; paid: boolean; paidLabel: string; pendingLabel: string }[];
  posHeader: string;
  posBadge: string;
  posLines: { item: string; price: string }[];
  posTotalLabel: string;
  posNote: string;
  wlHeader: string;
  wlBadge: string;
  wlCard1Title: string;
  wlCard1Desc: string;
  wlCard2Title: string;
  wlCard2Desc: string;
}

export interface LocalizedDomoticaItemCopy {
  categoryLabel: string;
  title: string;
  desc: string;
  specs: string[];
  benefit: string;
}

export interface LocalizedDomoticaCopy {
  pageTitle: string;
  breadcrumb: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  advantageExtra: string;
  simTitle: string;
  simSub: string;
  simCourtLabel: string;
  simPinTitle: string;
  simPinSub: string;
  simLedTitle: string;
  simLedOn: string;
  simLedOff: string;
  simBookingActive: string;
  simBookingPending: string;
  simInputLabel: string;
  simSubmit: string;
  simReset: string;
  simSuccessMsg: string;
  simErrorMsg: string;
  simFootnote: string;
  catalogEyebrow: string;
  catalogTitle: string;
  catalogSubtitle: string;
  filterAria: string;
  filters: {
    all: string;
    energy: string;
    access: string;
    media: string;
  };
  items: Record<string, LocalizedDomoticaItemCopy>;
  workflowEyebrow: string;
  workflowTitle: string;
  workflowSteps: { number: string; title: string; desc: string }[];
  idealEyebrow: string;
  idealTitle: string;
  idealSub: string;
  idealProfiles: { id: string; title: string; desc: string; cta: string }[];
  ctaEyebrow: string;
  ctaTitle: string;
  ctaSubtitle: string;
}

export interface FeaturesCopy {
  pageTitle: string;
  modulePageSuffix: string;
  notFoundPageTitle: string;
  breadcrumbFeatures: string;
  backToProLabel: string;
  viewProPricingCta: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  filterAria: string;
  categories: {
    all: string;
    operacion: string;
    escuela: string;
    competicion: string;
    ingresos: string;
    ia: string;
  };
  viewDetail: string;
  backToAll: string;
  advantageLabel: string;
  capabilitiesHeading: string;
  capabilitiesSub: string;
  workflowHeading: string;
  profilesHeading: string;
  relatedHeading: string;
  relatedCountTemplate: string;
  viewAllModules: string;
  prevRelatedAria: string;
  nextRelatedAria: string;
  ctaEyebrow: string;
  ctaTitle: string;
  ctaCatalogSub: string;
  ctaModuleSub: string;
  ctaSecondary: string;
  notFoundEyebrow: string;
  notFoundTitle: string;
  notFoundDescPre: string;
  notFoundDescPost: string;
  notFoundBackHome: string;
  modules: Record<string, LocalizedModuleCopy>;
  preview: LocalizedModulePreviewCopy;
  domotica: LocalizedDomoticaCopy;
}

const ES_FEATURES: FeaturesCopy = {
  pageTitle: 'Módulos Pro | Reservas, Domótica, Escuelas y Cobros — Setmio Pro',
  modulePageSuffix: 'Módulos Setmio Pro',
  notFoundPageTitle: 'Módulo no encontrado | Módulos Pro — Setmio Pro',
  breadcrumbFeatures: 'Módulos Pro',
  backToProLabel: 'Volver a Setmio Pro',
  viewProPricingCta: 'Ver precios Pro',
  heroEyebrow: 'Setmio Pro · Módulos Pro',
  heroTitle: '9 módulos conectados bajo la marca de tu club o entidad.',
  heroSubtitle:
    'Desde el cuadrante multi-sede y los pagos divididos hasta la domótica de pistas, la escuela y el asistente IA. Activa una base sólida lista para crecer contigo.',
  filterAria: 'Filtrar módulos por área',
  categories: {
    all: 'Todos',
    operacion: 'Operación y Pistas',
    escuela: 'Escuela y Equipos',
    competicion: 'Competición y Torneos',
    ingresos: 'Ingresos y TPV',
    ia: 'IA y Marca Blanca',
  },
  viewDetail: 'Ver detalle',
  backToAll: 'Ver los 9 módulos',
  advantageLabel: 'Módulo conectado',
  capabilitiesHeading: 'Capacidades incluidas',
  capabilitiesSub: 'Configuración lista para operar desde el primer día en web y móvil.',
  workflowHeading: 'Flujo operativo',
  profilesHeading: 'Perfiles que más lo aprovechan',
  relatedHeading: 'Otros módulos del ecosistema',
  relatedCountTemplate: '{count} módulos conectados',
  viewAllModules: 'Ver los 9 módulos',
  prevRelatedAria: 'Anterior',
  nextRelatedAria: 'Siguiente',
  ctaEyebrow: 'Setmio Pro · Suscripción modular con alta guiada',
  ctaTitle: 'Activa estos módulos bajo tu propia marca',
  ctaCatalogSub:
    'Configuramos tu entorno de marca blanca con migración inicial asistida, dominio propio y 0% de comisiones por pista.',
  ctaModuleSub:
    'Integra este módulo en tu operativa diaria con soporte de puesta en marcha y migración ordenada de tus datos.',
  ctaSecondary: 'Explorar demo',
  notFoundEyebrow: 'Error 404 · Módulo no disponible',
  notFoundTitle: 'No hemos encontrado el módulo solicitado.',
  notFoundDescPre: 'La ruta ',
  notFoundDescPost: ' no corresponde a ninguno de los 9 módulos activos de Setmio Pro.',
  notFoundBackHome: 'Volver al Inicio',
  modules: {
    'cuadrante-reservas': {
      categoryLabel: 'Operación y Pistas',
      title: 'Cuadrante Inteligente y Reservas',
      breadcrumbTitle: 'Cuadrante y Reservas',
      shortDesc:
        'Agenda visual multi-sede con tarifas dinámicas, bloqueos rápidos y reglas dinámicas de reserva.',
      fullDesc:
        'Motor de reservas diseñado para evitar solapamientos y reducir el trabajo manual en recepción. Permite definir tarifas por horario, duración, tipo de pista y categoría de socio o vecino.',
      bullets: [
        'Tarifas valle/pico, bonos por franja y descuentos de socio o empadronado',
        'Partidos abiertos y gestión rápida de sustituciones antes del encuentro',
        'Vista multi-sede unificada para cadenas y complejos deportivos',
        'Reglas configurables de antelación y cancelación automática',
      ],
      applicableProfiles: ['Clubes de Pádel', 'Administraciones Públicas', 'Academias'],
      workflowNotes: [
        'Reserva web, móvil o en recepción sincronizada al instante',
        'Confirmación automática con código de acceso y recordatorio previo',
      ],
    },
    'escuela-academias': {
      categoryLabel: 'Escuela y Equipos',
      title: 'Escuelas, Clases y Evaluaciones',
      breadcrumbTitle: 'Escuelas y Clases',
      shortDesc:
        'Grupos por nivel y edad, control de asistencia desde pista, recuperaciones y cobro recurrente.',
      fullDesc:
        'Coordina toda la actividad formativa sin hojas de cálculo: asigna pistas y profesores, gestiona recuperaciones ordenadas y automatiza las cuotas mensuales o trimestrales.',
      bullets: [
        'Control de plazas libres y listas de espera por nivel técnico',
        'Pase de lista móvil para monitores en menos de 10 segundos',
        'Gestión automática de ausencias y clases de recuperación',
        'Informes periódicos de evolución para alumnos y familias',
      ],
      applicableProfiles: ['Academias y Escuelas', 'Entrenadores', 'Clubes de Pádel'],
      workflowNotes: [
        'Vinculado directamente al cuadrante para evitar conflictos de pista',
        'Generación mensual de remesas SEPA y recibos sin trabajo manual',
      ],
    },
    'torneos-ligas': {
      categoryLabel: 'Competición y Torneos',
      title: 'Torneos, Ligas y Circuitos',
      breadcrumbTitle: 'Torneos y Ligas',
      shortDesc:
        'Inscripciones online, cuadros automáticos, consolación, orden de juego y rankings vivos.',
      fullDesc:
        'Automatiza desde un pozo social de fin de semana hasta un circuito federado multi-sede. Publica cuadros, horarios y marcadores en vivo accesibles desde cualquier móvil.',
      bullets: [
        'Cuadros eliminatorios, fases de grupos, americanos y ligas por jornadas',
        'Cierre automático de inscripciones y control de restricciones horarias',
        'Actas digitales en mesa arbitral y actualización inmediata de rankings',
        'Validación de licencias federativas o categorías de juego',
      ],
      applicableProfiles: ['Federaciones', 'Clubes de Pádel', 'Equipos'],
      workflowNotes: [
        'Inscripción y pago por pareja o equipo desde la web del organizador',
        'Notificación automática de pista y hora en cada ronda',
      ],
    },
    'equipos-convocatorias': {
      categoryLabel: 'Escuela y Equipos',
      title: 'Gestión de Equipos y Alineaciones',
      breadcrumbTitle: 'Gestión de Equipos',
      shortDesc:
        'Plantillas, encuestas de disponibilidad, armado de parejas, bote común y estadísticas de equipo.',
      fullDesc:
        'Módulo específico tanto para clubes con varios equipos de liga como para equipos independientes que contratan Setmio para organizar su temporada.',
      bullets: [
        'Disponibilidad de jugadores por jornada y avisos de convocatoria',
        'Constructor de alineaciones con criterio de drive/revés y ranking',
        'Control de cuotas de liga, equipaciones y reparto de gastos',
        'Estadísticas colectivas y rendimiento histórico por pareja',
      ],
      applicableProfiles: ['Equipos', 'Clubes de Pádel', 'Federaciones'],
      workflowNotes: [
        'Operativo independientemente de dónde dispute el equipo sus partidos',
        'Conectado con la vista del jugador en Setmio Player',
      ],
    },
    'pagos-divididos': {
      categoryLabel: 'Ingresos y TPV',
      title: 'Pagos Divididos, Monedero y SEPA',
      breadcrumbTitle: 'Pagos y Monedero',
      shortDesc:
        'Cobro fraccionado por jugador, monedero de club bonificado y liquidación directa en tu cuenta.',
      fullDesc:
        'Asegura el cobro íntegro de cada pista antes del partido sin intermediarios que retengan tus ingresos. Soporta Bizum, tarjeta, monedero interno y domiciliaciones SEPA.',
      bullets: [
        'Cobro dividido automático para que cada jugador pague su parte',
        'Liquidación directa en el IBAN de la entidad sin comisiones por pista',
        'Bonos prepago y recargas de monedero con saldo incentivado',
        'Remesas bancarias SEPA para cuotas sociales y escuela',
        'Veri*factu (solo España) para cumplimiento de facturación y registro fiscal',
        'Conciliación de cobros por pista y devoluciones automáticas en plazo o por lluvia',
      ],
      applicableProfiles: ['Clubes de Pádel', 'Academias', 'Administraciones Públicas'],
      workflowNotes: [
        'Cero gestión de efectivo pendiente al finalizar el partido',
        'Devoluciones automáticas ante cancelación dentro de plazo o lluvia',
      ],
    },
    'tpv-facturacion': {
      categoryLabel: 'Ingresos y TPV',
      title: 'TPV Bar, Tienda y Facturación',
      breadcrumbTitle: 'TPV y Facturación',
      shortDesc:
        'Punto de venta táctil, inventario de tienda pro-shop, test de palas y facturación fiscal certificada.',
      fullDesc:
        'Unifica la caja de recepción, la barra del bar y la tienda de material deportivo en un TPV ágil que permite anotar consumiciones directamente sobre una pista activa.',
      bullets: [
        'Cargo rápido de bebidas, bolas o grips a la cuenta de los jugadores',
        'Control de inventario de tienda y alquiler/prueba de palas',
        'Arqueos diarios de caja por método de pago y turno de personal',
        'Facturación adaptada a normativa vigente en España (Veri*factu / TicketBAI / SII) (solo España)',
      ],
      applicableProfiles: ['Clubes de Pádel', 'Academias'],
      workflowNotes: [
        'Un único cierre diario unificando reservas, escuela y consumo en bar',
        'Exportación contable limpia para gestoría',
      ],
    },
    'asistente-ia': {
      categoryLabel: 'IA y Marca Blanca',
      title: 'Asistente IA de Atención y Reservas',
      breadcrumbTitle: 'Asistente IA',
      shortDesc:
        'Atención automática en web y WhatsApp para consultar disponibilidad y responder dudas en cualquier franja.',
      fullDesc:
        'Reduce el volumen de llamadas y mensajes manuales resolviendo consultas sobre horarios, precios, normativa del centro y disponibilidad de pistas en segundos.',
      bullets: [
        'Respuesta instantánea según tarifas, horarios y reglas reales del centro',
        'Canal de atención conectado a WhatsApp oficial y widget web',
        'Derivación ordenada a recepción cuando se requiere gestión humana',
        'Soporte multidioma automático adaptado al perfil del usuario',
      ],
      applicableProfiles: ['Clubes de Pádel', 'Academias', 'Administraciones Públicas'],
      workflowNotes: [
        'Configurado con la información específica de cada sede',
        'Atención continua sin ampliar plantilla telefónica',
      ],
    },
    'marca-blanca': {
      categoryLabel: 'IA y Marca Blanca',
      title: 'Marca Blanca y Dominio Propio',
      breadcrumbTitle: 'Marca Blanca',
      shortDesc:
        'Web pública, portal de socios y dominio seguro bajo tu marca blanca, independiente de Setmio Player.',
      fullDesc:
        'Toda la relación digital sucede bajo el nombre de tu club, federación o ayuntamiento. Tus usuarios nunca ven ofertas de centros competidores ni redirecciones externas. Tu app de marca blanca es la app de tu negocio, distinta de Setmio Player, la app independiente del jugador.',
      bullets: [
        'Configuración guiada de logotipo, paleta cromática e imágenes propias',
        'Conexión de dominio personalizado con navegación segura automática',
        'App instalable en el móvil del socio con tu icono corporativo',
        'Personalización independiente para multi-sedes o marcas afiliadas',
      ],
      applicableProfiles: ['Todos los perfiles Setmio Pro'],
      workflowNotes: [
        'Activación de dominio verificada desde el panel de control',
        'Aislamiento estricto de datos y tráfico para cada organización',
      ],
    },
    'domotica-accesos': {
      categoryLabel: 'Operación y Pistas',
      title: 'Domótica y Accesos',
      breadcrumbTitle: 'Domótica y Accesos',
      shortDesc:
        'Capa de ejecución física para focos LED, cerraduras con PIN y lectores QR sincronizada con cada reserva confirmada.',
      fullDesc:
        'La domótica de Setmio Pro es la capa de ejecución física del cuadrante de reservas: cuando el módulo de reservas confirma un partido, una clase o una jornada de torneo, el módulo 09 ejecuta el encendido automático de focos LED, emite el código PIN temporal y habilita los accesos sin recepción presencial.',
      bullets: [
        'Encendido y apagado de focos LED sincronizado con cada reserva del cuadrante',
        'Cerraduras electrónicas y tornos con código PIN dinámico temporal',
        'Lectores QR y control de accesos validado desde móvil sin colas',
        'Compatible con cuadros eléctricos estándar y electricista o instalador local',
      ],
      applicableProfiles: ['Clubes de Pádel', 'Administraciones Públicas', 'Academias'],
      workflowNotes: [
        'Ejecuta en el hardware físico las órdenes generadas por Cuadrante y Reservas (01)',
        'Memoria horaria local para mantener iluminación y acceso ante cortes puntuales de red',
      ],
    },
  },
  preview: {
    exampleLabel: 'Captura en entorno real',
    aiClubTitle: 'Club Pádel Norte · Asistente IA',
    aiClubSub: 'WhatsApp oficial y widget web · Marca blanca',
    aiWhatsappBadge: 'WhatsApp oficial · Atención continua',
    aiUserMsg:
      'Buenos días, ¿qué horario tenéis libre mañana a las 11:00 para una pista cubierta?',
    aiAssistantReplyPre: '¡Buenos días! Mañana a las 11:00 tienes disponible la ',
    aiAssistantReplyCourt1: 'Pista 2 Cubierta',
    aiAssistantReplyAnd: ' y la ',
    aiAssistantReplyCourt2: 'Pista 4 Panorámica',
    aiAssistantReplyPrice: '. La tarifa socio en franja valle es de 18,00 € (4,50 € por jugador con pago dividido).',
    aiBtnBook: 'Reservar Pista 2 · 11:00',
    aiBtnPeak: 'Ver tarifas punta',
    aiTimestampNote: '10:22 · Respuesta automática según cuadrante del club',
    aiConnectedHeading: 'Conectado al centro',
    aiAvailTitle: 'Disponibilidad real',
    aiAvailDesc: 'Consulta pistas libres, luz incluida y suplementos sin intervención manual.',
    aiHandoffTitle: 'Derivación a recepción',
    aiHandoffDesc: 'Si el socio solicita factura especial o evento, transfiere el hilo con todo el contexto.',
    aiIdentityLabel: 'Identidad del club',
    gridHeader: 'Cuadrante multi-sede · Hoy',
    gridRateBadge: 'Tarifa valle / punta activa',
    gridCourts: [
      {
        court: 'Pista 1 · Indoor',
        slots: [
          { time: '18:00', status: 'Socio · Pagada', type: 'booked' },
          { time: '19:30', status: 'Libre · 22 €', type: 'free' },
        ],
      },
      {
        court: 'Pista 2 · Cristal',
        slots: [
          { time: '18:00', status: 'Escuela Nivel 3', type: 'school' },
          { time: '19:30', status: 'Pago dividido 4/4', type: 'booked' },
        ],
      },
      {
        court: 'Pista 3 · Panorámica',
        slots: [
          { time: '18:00', status: 'Libre · 18 €', type: 'free' },
          { time: '19:30', status: 'Partido abierto 3/4', type: 'school' },
        ],
      },
    ],
    schoolHeader: 'Grupo Adulto Nivel 3 · Jueves 18:30 · Pista 4',
    schoolBadge: 'Remesa SEPA activa',
    schoolStudents: [
      { name: 'Laura Martínez', note: 'Asiste hoy · Bandeja y globo', badge: 'Confirmada' },
      { name: 'Carlos Ruiz', note: 'Asiste hoy · Cuota mensual al día', badge: 'Confirmada' },
      { name: 'Sofía Gómez', note: 'Recuperación en hueco viernes 19:00', badge: 'Recuperación' },
    ],
    tournHeader: 'Open Primavera · 2ª Categoría · Cuartos de Final',
    tournBadge: 'Acta arbitral en directo',
    tournMatches: [
      {
        court: 'Pista Central · 19:00',
        pairA: 'Navarro / Vidal',
        pairB: 'Torres / Blanco',
        score: '6-4  6-3',
        state: 'Finalizado · Pasan a semifinal',
      },
      {
        court: 'Pista 2 · 20:15',
        pairA: 'Ramos / Gil',
        pairB: 'Castro / León',
        score: '7-5  3-2',
        state: 'En juego · Ranking actualizado al cierre',
      },
    ],
    teamHeader: 'Equipo Alameda A · Convocatoria Jornada 6',
    teamBadge: 'Alineación publicada',
    teamPairs: [
      { label: 'Pareja 1 · Ranking 1', players: 'M. Prieto (Drive) + A. Soler (Revés)' },
      { label: 'Pareja 2 · Ranking 2', players: 'J. Mena (Drive) + D. Pardo (Revés)' },
      { label: 'Pareja 3 · Ranking 3', players: 'R. Cano (Drive) + L. Vera (Revés)' },
    ],
    payHeader: 'Reserva #4821 · Pista 2 Cristal · 24,00 € total',
    payBadge: '0 € comisiones por pista',
    payRows: [
      { player: 'Jugador 1 (Titular)', method: 'Bizum · 6,00 €', paid: true, paidLabel: 'Cobrado al IBAN', pendingLabel: 'Pendiente antes de entrar' },
      { player: 'Jugador 2', method: 'Monedero club · 6,00 €', paid: true, paidLabel: 'Cobrado al IBAN', pendingLabel: 'Pendiente antes de entrar' },
      { player: 'Jugador 3', method: 'Tarjeta · 6,00 €', paid: true, paidLabel: 'Cobrado al IBAN', pendingLabel: 'Pendiente antes de entrar' },
      { player: 'Jugador 4', method: 'Enlace enviado · 6,00 €', paid: false, paidLabel: 'Cobrado al IBAN', pendingLabel: 'Pendiente antes de entrar' },
    ],
    posHeader: 'TPV Recepción · Cargo rápido a Pista 3',
    posBadge: 'Veri*factu · Cierre diario unificado',
    posLines: [
      { item: '3x Agua mineral 500 ml', price: '4,50 €' },
      { item: '1x Bote bolas Pro', price: '6,50 €' },
      { item: '1x Prueba de pala Test Center', price: '5,00 €' },
    ],
    posTotalLabel: 'Total cuenta de pista',
    posNote: 'Ticket fiscal emitido y conciliado en caja del turno tarde.',
    wlHeader: 'Entorno propio · https://reservas.clubpadelalameda.es',
    wlBadge: 'SSL + App instalable',
    wlCard1Title: 'Web pública bajo tu dominio',
    wlCard1Desc: 'Tus jugadores reservan pistas, clases y bonos dentro de tu propia web, sin escaparates de otros clubes.',
    wlCard2Title: 'Icono e identidad en el móvil',
    wlCard2Desc: 'El socio instala la app directa del club con tu logotipo, colores corporativos y acceso por PIN.',
  },
  domotica: {
    pageTitle: 'Domótica para Pistas de Pádel | Encendido LED y Accesos PIN — Setmio',
    breadcrumb: 'Domótica y Accesos',
    heroEyebrow: 'Automatización de Pistas · Módulo 09',
    heroTitle: 'Luces LED y apertura por PIN sin personal en recepción.',
    heroSubtitle:
      'Capa física de ejecución vinculada a cada reserva confirmada: encendido programado de focos, apertura autónoma de pistas y control eléctrico.',
    advantageExtra:
      'Ejecuta en tu instalación eléctrica y cerraduras las órdenes generadas por el cuadrante de reservas sin llaves ni encendido manual.',
    simTitle: 'Simulador de acceso y luz en pista',
    simSub: 'Prueba cómo responde el controlador cuando un jugador introduce el código PIN de su reserva.',
    simCourtLabel: 'Pista 2 · Panorámica',
    simPinTitle: 'Código PIN temporal activo',
    simPinSub: 'Válido 10 min antes y 10 min después de la franja reservada.',
    simLedTitle: 'Focos LED de pista',
    simLedOn: 'ENCENDIDOS',
    simLedOff: 'APAGADOS',
    simBookingActive: 'Reserva validada · Luz y puerta habilitadas',
    simBookingPending: 'Esperando validación de acceso',
    simInputLabel: 'Introduce el código PIN de prueba',
    simSubmit: 'Validar acceso',
    simReset: 'Restablecer simulación',
    simSuccessMsg: 'Acceso concedido. Puerta desbloqueada y focos LED activados.',
    simErrorMsg: 'PIN incorrecto. Introduce 4829# para simular una reserva confirmada.',
    simFootnote: 'Memoria horaria local incluida: opera incluso ante cortes puntuales de red.',
    catalogEyebrow: 'Equipamiento compatible',
    catalogTitle: 'Hardware sincronizado con tus reservas.',
    catalogSubtitle: 'Despliegue limpio en cuadros eléctricos estándar con tu electricista habitual.',
    filterAria: 'Filtrar automatización',
    filters: {
      all: 'Todo el hardware',
      energy: 'Iluminación y Energía',
      access: 'Control de Accesos',
      media: 'Pistas y Señalización',
    },
    items: {
      'iluminacion-led': {
        categoryLabel: 'Iluminación y Energía',
        title: 'Control de Iluminación LED por Pista',
        desc: 'Encendido y apagado sincronizado automáticamente con cada reserva confirmada, clase o torneo.',
        specs: [
          'Encendido de cortesía 5 minutos antes del partido',
          'Apagado retardado configurable para salida segura',
          'Memoria horaria local ante cortes puntuales de red',
          'Activación manual puntual desde el cuadrante en recepción',
        ],
        benefit: 'Evita focos encendidos sin partido',
      },
      'accesos-pin': {
        categoryLabel: 'Control de Accesos',
        title: 'Cerraduras y Tornos con PIN Dinámico',
        desc: 'Cada jugador recibe un código único válido únicamente durante la franja reservada.',
        specs: [
          'Generación automática al confirmar la reserva o pago dividido',
          'Ventana temporal estricta de acceso previo y salida',
          'Compatible con puertas peatonales, portones y tornos de entrada',
          'Registro auditable de accesos para clubes y ayuntamientos',
        ],
        benefit: 'Operación autónoma sin entrega de llaves',
      },
      'climatizacion-indoor': {
        categoryLabel: 'Iluminación y Energía',
        title: 'Climatización y Deshumidificación Indoor',
        desc: 'Programación inteligente de extracción y clima en naves cubiertas según ocupación real de pistas.',
        specs: [
          'Arranque vinculado al porcentaje de ocupación de franja',
          'Apagado automático al finalizar la última reserva del día',
          'Prevención de condensación en cristales y moqueta',
          'Control por zonas de pista o vestuarios',
        ],
        benefit: 'Eficiencia térmica en naves indoor',
      },
      'lectura-qr': {
        categoryLabel: 'Control de Accesos',
        title: 'Lectores QR y Acceso desde Móvil',
        desc: 'Validación instantánea en entrada o recepción mediante el pase de reserva desde el móvil.',
        specs: [
          'Lectura rápida desde pantalla móvil sin aplicaciones adicionales',
          'Validación de bonos de socio y reservas confirmadas',
          'Control diferenciado para socios, abonados o alumnos',
          'Integración directa con el cuadrante del club',
        ],
        benefit: 'Entrada ágil sin colas en horas punta',
      },
      'grabacion-puntos': {
        categoryLabel: 'Pistas y Señalización',
        title: 'Cámaras de Repetición y Marcadores',
        desc: 'Botón en pista o app para guardar mejores puntos y mostrar el marcador en pantalla.',
        specs: [
          'Inicio y cierre automático vinculados al horario del partido',
          'Descarga directa del vídeo para los jugadores participantes',
          'Marcador visible en pantalla de pista sincronizado desde móvil',
          'Sin grabación de sesiones no autorizadas',
        ],
        benefit: 'Valor añadido diferencial para socios',
      },
      'pantallas-sede': {
        categoryLabel: 'Pistas y Señalización',
        title: 'Pantallas Informativas de Sede',
        desc: 'Monitores en recepción o zona social mostrando próximas pistas, partidos abiertos y cuadros de torneo.',
        specs: [
          'Actualización automática del orden de juego y pistas asignadas',
          'Vista limpia de horarios para torneos y ligas de fin de semana',
          'Modo día y noche acorde a la identidad del club',
          'Funciona en cualquier navegador de Smart TV o monitor',
        ],
        benefit: 'Orientación inmediata en el club',
      },
    },
    workflowEyebrow: 'Secuencia en pista',
    workflowTitle: 'De la reserva confirmada al encendido automático.',
    workflowSteps: [
      {
        number: '01',
        title: 'Confirmación en el cuadrante',
        desc: 'El módulo 01 valida una reserva, clase de escuela o partido de torneo con fecha, pista y franja exacta.',
      },
      {
        number: '02',
        title: 'Emisión de PIN o pase QR',
        desc: 'Se genera al instante una credencial única con validez temporal estricta para las puertas autorizadas.',
      },
      {
        number: '03',
        title: 'Encendido LED automático',
        desc: 'El cuadro eléctrico activa los focos de esa pista minutos antes del inicio para que todo esté listo al entrar.',
      },
      {
        number: '04',
        title: 'Cierre temporal y registro',
        desc: 'Al concluir la franja y el margen de cortesía, se apaga la iluminación y queda registrado el histórico de accesos.',
      },
    ],
    idealEyebrow: 'Aplicación directa',
    idealTitle: '¿Dónde aporta más valor la automatización?',
    idealSub: 'Instalación modular adaptada tanto a clubes privados como a pistas municipales.',
    idealProfiles: [
      {
        id: 'clubes',
        title: 'Clubes de Pádel',
        desc: 'Amplía franjas de madrugada y noche sin ampliar turnos presenciales ni costes de luz innecesarios.',
        cta: 'Ver solución Clubes',
      },
      {
        id: 'administraciones',
        title: 'Administraciones Públicas',
        desc: 'Apertura ciudadana por PIN sin conserje y control auditable de ocupación en pistas municipales.',
        cta: 'Ver solución Administraciones',
      },
      {
        id: 'escuelas',
        title: 'Academias y Escuelas',
        desc: 'Encendido programado según horario docente y acceso directo de profesores a sus pistas asignadas.',
        cta: 'Ver solución Escuelas',
      },
    ],
    ctaEyebrow: 'Setmio Pro · Domótica y Accesos',
    ctaTitle: 'Automatiza tus pistas con conexión directa al cuadrante',
    ctaSubtitle:
      'Revisamos tu cuadro eléctrico y definimos el esquema de relés y cerraduras PIN adaptado a tus pistas sin obra civil.',
  },
};

const EN_FEATURES: FeaturesCopy = {
  pageTitle: 'Pro Modules | Bookings, Smart Courts, Academies & Payments — Setmio Pro',
  modulePageSuffix: 'Setmio Pro Modules',
  notFoundPageTitle: 'Module not found | Pro Modules — Setmio Pro',
  breadcrumbFeatures: 'Pro Modules',
  backToProLabel: 'Back to Setmio Pro',
  viewProPricingCta: 'View Pro pricing',
  heroEyebrow: 'Setmio Pro · Pro Modules',
  heroTitle: '9 connected modules under your club or organization brand.',
  heroSubtitle:
    'From multi-venue scheduling and split payments to smart court automation, academy management and AI assistant. Built to grow smoothly with your club.',
  filterAria: 'Filter modules by category',
  categories: {
    all: 'All',
    operacion: 'Operations & Courts',
    escuela: 'Academy & Teams',
    competicion: 'Competitions & Tournaments',
    ingresos: 'Revenue & POS',
    ia: 'AI & White-Label',
  },
  viewDetail: 'View details',
  backToAll: 'View all 9 modules',
  advantageLabel: 'Connected module',
  capabilitiesHeading: 'Included capabilities',
  capabilitiesSub: 'Ready to operate on web and mobile from day one.',
  workflowHeading: 'Operational workflow',
  profilesHeading: 'Best suited for',
  relatedHeading: 'Other modules in the ecosystem',
  relatedCountTemplate: '{count} connected modules',
  viewAllModules: 'View all 9 modules',
  prevRelatedAria: 'Previous',
  nextRelatedAria: 'Next',
  ctaEyebrow: 'Setmio Pro · Modular subscription with guided onboarding',
  ctaTitle: 'Activate these modules under your own brand',
  ctaCatalogSub:
    'We configure your white-label environment with assisted data migration, custom domain and 0% commission per court.',
  ctaModuleSub:
    'Integrate this module into your daily workflow with guided onboarding and clean data migration.',
  ctaSecondary: 'Explore demo',
  notFoundEyebrow: 'Error 404 · Module unavailable',
  notFoundTitle: 'We could not find the requested module.',
  notFoundDescPre: 'The path ',
  notFoundDescPost: ' does not match any of the 9 active Setmio Pro modules.',
  notFoundBackHome: 'Back to Home',
  modules: {
    'cuadrante-reservas': {
      categoryLabel: 'Operations & Courts',
      title: 'Smart Schedule & Bookings',
      breadcrumbTitle: 'Schedule & Bookings',
      shortDesc:
        'Multi-venue visual schedule with dynamic pricing, quick court blocks and dynamic booking rules.',
      fullDesc:
        'Booking engine built to prevent overlaps and cut manual front-desk work. Set rates by time slot, duration, court type and member category.',
      bullets: [
        'Peak/off-peak rates, time-slot passes and member or resident discounts',
        'Open matches and fast player replacements before kickoff',
        'Unified multi-venue view for chains and sports complexes',
        'Configurable advance booking windows and automatic cancellations',
      ],
      applicableProfiles: ['Padel Clubs', 'Public Administrations', 'Academies'],
      workflowNotes: [
        'Web, mobile or front-desk bookings synced in real time',
        'Automatic confirmation with access PIN and pre-match reminder',
      ],
    },
    'escuela-academias': {
      categoryLabel: 'Academy & Teams',
      title: 'Academies, Classes & Assessments',
      breadcrumbTitle: 'Academies & Classes',
      shortDesc:
        'Skill and age groups, on-court attendance, make-up classes and recurring billing.',
      fullDesc:
        'Coordinate your entire academy without spreadsheets: assign courts and coaches, manage make-up slots cleanly and automate monthly or term fees.',
      bullets: [
        'Open spots and waiting lists organized by skill level',
        'Mobile roll-call for coaches in under 10 seconds',
        'Automated absence notice and make-up class booking',
        'Periodic progress reports for students and parents',
      ],
      applicableProfiles: ['Academies & Schools', 'Coaches', 'Padel Clubs'],
      workflowNotes: [
        'Linked directly to the court schedule to prevent double bookings',
        'Monthly SEPA direct debits and receipts with zero manual chasing',
      ],
    },
    'torneos-ligas': {
      categoryLabel: 'Competitions & Tournaments',
      title: 'Tournaments, Leagues & Circuits',
      breadcrumbTitle: 'Tournaments & Leagues',
      shortDesc:
        'Online entries, automated brackets, consolation draws, order of play and live rankings.',
      fullDesc:
        'Automate everything from a weekend social Americano to a federated multi-venue circuit. Publish brackets, schedules and live scores on mobile.',
      bullets: [
        'Knockout brackets, group stages, Americanos and round-robin leagues',
        'Automated registration cutoffs and time-availability constraints',
        'Digital umpire sheets and instant ranking updates',
        'Federation license and category validation on sign-up',
      ],
      applicableProfiles: ['Federations', 'Padel Clubs', 'Teams'],
      workflowNotes: [
        'Online entry and payment per pair or team on the organizer website',
        'Automatic court and time alerts for every round',
      ],
    },
    'equipos-convocatorias': {
      categoryLabel: 'Academy & Teams',
      title: 'Team Rosters & Lineups',
      breadcrumbTitle: 'Team Management',
      shortDesc:
        'Rosters, availability polls, pair builder, shared kitty and collective team stats.',
      fullDesc:
        'Dedicated module both for clubs running multiple league squads and independent teams hiring Setmio directly to run their season.',
      bullets: [
        'Matchday player availability and automated call-up notices',
        'Pairings builder respecting drive/backhand side and team ranking',
        'League fee tracking, kits and shared expense splitting',
        'Collective stats and historical win rate per pair',
      ],
      applicableProfiles: ['Teams', 'Padel Clubs', 'Federations'],
      workflowNotes: [
        'Works seamlessly regardless of which club hosts each match',
        'Connected with player views inside Setmio Player',
      ],
    },
    'pagos-divididos': {
      categoryLabel: 'Revenue & POS',
      title: 'Split Payments, Wallet & SEPA',
      breadcrumbTitle: 'Payments & Wallet',
      shortDesc:
        'Automatic per-player split pay, incentivized club wallet and direct IBAN payouts.',
      fullDesc:
        'Ensure full court payment before players step on court with zero intermediaries holding your funds. Supports Bizum, card, wallet and SEPA.',
      bullets: [
        'Automated split payments so every player pays their share',
        'Direct payout to your club IBAN with 0% commission per court',
        'Prepaid passes and club wallet top-ups with bonus balance',
        'SEPA direct debits for memberships and academy terms',
        'Veri*factu (Spain only) fiscal compliance and invoice records',
        'Reconciliation per court and automated weather or timely refunds',
      ],
      applicableProfiles: ['Padel Clubs', 'Academies', 'Public Administrations'],
      workflowNotes: [
        'Zero unsettled cash waiting at the desk after matches',
        'Automated refunds for timely cancellations or rainouts',
      ],
    },
    'tpv-facturacion': {
      categoryLabel: 'Revenue & POS',
      title: 'Café POS, Pro Shop & Invoicing',
      breadcrumbTitle: 'POS & Invoicing',
      shortDesc:
        'Touch POS, pro-shop stock, racket test tracking and certified tax invoicing.',
      fullDesc:
        'Unify front desk checkout, café bar and sports shop inside a fast POS that adds drinks or balls directly to an active court tab.',
      bullets: [
        'Quick charge for drinks, ball cans or grips onto court accounts',
        'Pro-shop stock control and demo racket rentals (Test Center)',
        'Daily register closes by payment method and staff shift',
        'Fiscal invoicing ready for Spanish regulations (Veri*factu / TicketBAI / SII) (Spain only)',
      ],
      applicableProfiles: ['Padel Clubs', 'Academies'],
      workflowNotes: [
        'Single daily cash close across courts, academy and café bar',
        'Clean accounting export ready for your bookkeeper',
      ],
    },
    'asistente-ia': {
      categoryLabel: 'AI & White-Label',
      title: 'AI Reception & Booking Assistant',
      breadcrumbTitle: 'AI Assistant',
      shortDesc:
        'Automated web and WhatsApp support to check court availability and answer questions 24/7.',
      fullDesc:
        'Cut repetitive phone calls and messages by resolving schedule, pricing, policy and court availability requests in seconds.',
      bullets: [
        'Instant replies matched to your club rates, hours and rules',
        'Connected to official WhatsApp and your white-label web widget',
        'Smooth handoff to reception staff whenever human help is needed',
        'Automatic multilingual support tailored to each player',
      ],
      applicableProfiles: ['Padel Clubs', 'Academies', 'Public Administrations'],
      workflowNotes: [
        'Configured with specific details for each club location',
        '24/7 customer care without expanding reception shifts',
      ],
    },
    'marca-blanca': {
      categoryLabel: 'AI & White-Label',
      title: 'White-Label & Custom Domain',
      breadcrumbTitle: 'White-Label',
      shortDesc:
        'Public website, member portal and secure domain under your own brand, separate from Setmio Player.',
      fullDesc:
        'Every digital touchpoint happens under your club, federation or council name. Your players never see competing clubs or third-party redirects.',
      bullets: [
        'Guided setup of logo, color palette and custom club photography',
        'Custom domain connection with automatic HTTPS security',
        'Installable mobile web app on players’ phones with your icon',
        'Independent branding for multi-site groups or partner brands',
      ],
      applicableProfiles: ['All Setmio Pro profiles'],
      workflowNotes: [
        'Verified custom domain activation right from your dashboard',
        'Strict data and traffic isolation for every organization',
      ],
    },
    'domotica-accesos': {
      categoryLabel: 'Operations & Courts',
      title: 'Smart Courts & Access Control',
      breadcrumbTitle: 'Smart Courts & Access',
      shortDesc:
        'Physical execution layer for LED floodlights, PIN smart locks and QR readers synced with every booking.',
      fullDesc:
        'Setmio Pro smart automation is the physical execution layer of the booking schedule: whenever a match, class or tournament slot is confirmed, module 09 turns on court LED lights, issues a temporary PIN and grants access without front-desk staff.',
      bullets: [
        'Automated LED court lighting synced to every scheduled booking',
        'Electronic door locks and turnstiles with temporary dynamic PIN',
        'Mobile QR validation for fast, queue-free court access',
        'Compatible with standard electrical panels and local electricians',
      ],
      applicableProfiles: ['Padel Clubs', 'Public Administrations', 'Academies'],
      workflowNotes: [
        'Executes hardware actions triggered directly by Bookings (01)',
        'Local schedule memory keeps lights and locks running during network drops',
      ],
    },
  },
  preview: {
    exampleLabel: 'Live workspace capture',
    aiClubTitle: 'Club Pádel Norte · AI Assistant',
    aiClubSub: 'Official WhatsApp & web widget · White-label',
    aiWhatsappBadge: 'Official WhatsApp · 24/7 Care',
    aiUserMsg: 'Good morning, do you have an indoor court available tomorrow at 11:00?',
    aiAssistantReplyPre: 'Good morning! Tomorrow at 11:00 we have ',
    aiAssistantReplyCourt1: 'Indoor Court 2',
    aiAssistantReplyAnd: ' and ',
    aiAssistantReplyCourt2: 'Panoramic Court 4',
    aiAssistantReplyPrice: ' open. Member off-peak rate is €18.00 (€4.50 per player with split pay).',
    aiBtnBook: 'Book Court 2 · 11:00',
    aiBtnPeak: 'View peak rates',
    aiTimestampNote: '10:22 · Instant reply synced with club schedule',
    aiConnectedHeading: 'Connected to your club',
    aiAvailTitle: 'Live court inventory',
    aiAvailDesc: 'Checks open courts, lighting rules and extras with zero manual effort.',
    aiHandoffTitle: 'Front-desk handoff',
    aiHandoffDesc: 'If a member needs a custom invoice or event, transfers the thread with full context.',
    aiIdentityLabel: 'Club identity',
    gridHeader: 'Multi-venue schedule · Today',
    gridRateBadge: 'Peak / off-peak pricing active',
    gridCourts: [
      {
        court: 'Court 1 · Indoor',
        slots: [
          { time: '18:00', status: 'Member · Paid', type: 'booked' },
          { time: '19:30', status: 'Open · €22', type: 'free' },
        ],
      },
      {
        court: 'Court 2 · Glass',
        slots: [
          { time: '18:00', status: 'Academy Level 3', type: 'school' },
          { time: '19:30', status: 'Split pay 4/4', type: 'booked' },
        ],
      },
      {
        court: 'Court 3 · Panoramic',
        slots: [
          { time: '18:00', status: 'Open · €18', type: 'free' },
          { time: '19:30', status: 'Open match 3/4', type: 'school' },
        ],
      },
    ],
    schoolHeader: 'Adult Group Level 3 · Thu 18:30 · Court 4',
    schoolBadge: 'SEPA direct debit active',
    schoolStudents: [
      { name: 'Laura Martínez', note: 'Attending today · Bandeja & lob focus', badge: 'Confirmed' },
      { name: 'Carlos Ruiz', note: 'Attending today · Monthly fee settled', badge: 'Confirmed' },
      { name: 'Sofía Gómez', note: 'Make-up class Fri 19:00', badge: 'Make-up' },
    ],
    tournHeader: 'Spring Open · 2nd Division · Quarterfinals',
    tournBadge: 'Live umpire sheet',
    tournMatches: [
      {
        court: 'Center Court · 19:00',
        pairA: 'Navarro / Vidal',
        pairB: 'Torres / Blanco',
        score: '6-4  6-3',
        state: 'Finished · Advance to semifinals',
      },
      {
        court: 'Court 2 · 20:15',
        pairA: 'Ramos / Gil',
        pairB: 'Castro / León',
        score: '7-5  3-2',
        state: 'Live · Ranking updates on close',
      },
    ],
    teamHeader: 'Alameda A Squad · Matchday 6 Call-up',
    teamBadge: 'Lineup published',
    teamPairs: [
      { label: 'Pair 1 · Rank 1', players: 'M. Prieto (Right) + A. Soler (Backhand)' },
      { label: 'Pair 2 · Rank 2', players: 'J. Mena (Right) + D. Pardo (Backhand)' },
      { label: 'Pair 3 · Rank 3', players: 'R. Cano (Right) + L. Vera (Backhand)' },
    ],
    payHeader: 'Booking #4821 · Court 2 Glass · €24.00 total',
    payBadge: '€0 court commission',
    payRows: [
      { player: 'Player 1 (Captain)', method: 'Bizum · €6.00', paid: true, paidLabel: 'Settled to IBAN', pendingLabel: 'Due before entry' },
      { player: 'Player 2', method: 'Club wallet · €6.00', paid: true, paidLabel: 'Settled to IBAN', pendingLabel: 'Due before entry' },
      { player: 'Player 3', method: 'Card · €6.00', paid: true, paidLabel: 'Settled to IBAN', pendingLabel: 'Due before entry' },
      { player: 'Player 4', method: 'Link sent · €6.00', paid: false, paidLabel: 'Settled to IBAN', pendingLabel: 'Due before entry' },
    ],
    posHeader: 'Desk POS · Quick tab on Court 3',
    posBadge: 'Fiscal receipt · Unified daily close',
    posLines: [
      { item: '3x Mineral water 500 ml', price: '€4.50' },
      { item: '1x Pro padel balls can', price: '€6.50' },
      { item: '1x Test Center demo racket', price: '€5.00' },
    ],
    posTotalLabel: 'Court tab total',
    posNote: 'Fiscal ticket issued and reconciled in afternoon shift.',
    wlHeader: 'Dedicated domain · https://bookings.alamedapadel.com',
    wlBadge: 'SSL + Installable App',
    wlCard1Title: 'Public web under your domain',
    wlCard1Desc: 'Players book courts, classes and passes right inside your domain with zero third-party marketplaces.',
    wlCard2Title: 'Your icon on members’ phones',
    wlCard2Desc: 'Members install your direct club app featuring your logo, brand colors and instant PIN court access.',
  },
  domotica: {
    pageTitle: 'Padel Smart Courts | Automated LED Lights & PIN Access — Setmio',
    breadcrumb: 'Smart Courts & Access',
    heroEyebrow: 'Court Automation · Module 09',
    heroTitle: 'LED lights and PIN entry without front-desk staff.',
    heroSubtitle:
      'Physical automation tied directly to every confirmed booking: scheduled floodlights, self-service court entry and energy control.',
    advantageExtra:
      'Executes lighting and door-access commands straight from your booking schedule with zero keys or manual switches.',
    simTitle: 'Court access & lighting simulator',
    simSub: 'Test how the controller reacts when a player enters their booking PIN.',
    simCourtLabel: 'Court 2 · Panoramic',
    simPinTitle: 'Active temporary PIN',
    simPinSub: 'Valid 10 min before and 10 min after the booked slot.',
    simLedTitle: 'Court LED floodlights',
    simLedOn: 'LIGHTS ON',
    simLedOff: 'LIGHTS OFF',
    simBookingActive: 'Booking verified · Lights & door unlocked',
    simBookingPending: 'Awaiting access validation',
    simInputLabel: 'Enter PIN code',
    simSubmit: 'Validate entry',
    simReset: 'Reset simulation',
    simSuccessMsg: 'Access granted. Door unlocked and LED lights activated.',
    simErrorMsg: 'Invalid PIN. Enter 4829# to simulate a confirmed booking.',
    simFootnote: 'Local schedule cache included: continues working even during brief internet outages.',
    catalogEyebrow: 'Compatible hardware',
    catalogTitle: 'Hardware synchronized with your bookings.',
    catalogSubtitle: 'Clean installation on standard electrical panels with your local electrician.',
    filterAria: 'Filter hardware items',
    filters: {
      all: 'All hardware',
      energy: 'Lighting & Energy',
      access: 'Access Control',
      media: 'Courts & Displays',
    },
    items: {
      'iluminacion-led': {
        categoryLabel: 'Lighting & Energy',
        title: 'Per-Court LED Lighting Control',
        desc: 'Automatically switches lights on and off according to confirmed bookings, lessons or tournaments.',
        specs: [
          'Courtesy switch-on 5 minutes before match start',
          'Configurable delayed shut-off for safe exit',
          'Local schedule memory resilient to brief network outages',
          'Quick manual override right from reception grid',
        ],
        benefit: 'Eliminates empty courts left lit',
      },
      'accesos-pin': {
        categoryLabel: 'Access Control',
        title: 'Dynamic PIN Locks & Turnstiles',
        desc: 'Every player receives a unique code active strictly during their reserved slot.',
        specs: [
          'Generated automatically upon booking or split-payment completion',
          'Strict entry and exit grace window',
          'Compatible with glass doors, gates and entry turnstiles',
          'Full audit trail for private clubs and municipalities',
        ],
        benefit: 'Autonomous operation with zero physical keys',
      },
      'climatizacion-indoor': {
        categoryLabel: 'Lighting & Energy',
        title: 'Indoor HVAC & Dehumidification',
        desc: 'Smart climate scheduling inside covered halls based on live court occupancy.',
        specs: [
          'Triggered dynamically by occupancy thresholds',
          'Automatic shutdown after the final daily match',
          'Condensation prevention on glass and turf',
          'Zone control for courts and locker rooms',
        ],
        benefit: 'Thermal efficiency in indoor venues',
      },
      'lectura-qr': {
        categoryLabel: 'Access Control',
        title: 'QR Readers & Mobile Pass Entry',
        desc: 'Instant entry validation using the booking pass directly on a player’s phone.',
        specs: [
          'Fast optical scanning with no extra apps needed',
          'Validates member passes and confirmed court bookings',
          'Tiered access rules for members, visitors or students',
          'Direct real-time sync with your club schedule',
        ],
        benefit: 'Queue-free access during peak hours',
      },
      'grabacion-puntos': {
        categoryLabel: 'Courts & Displays',
        title: 'Highlight Replay Cameras & Scoreboards',
        desc: 'On-court button or app trigger to save best points and show live match scores.',
        specs: [
          'Starts and stops strictly within the booked match window',
          'Instant highlight video download for match participants',
          'Court display scoreboard synced from mobile',
          'Zero unauthorized recording outside bookings',
        ],
        benefit: 'Premium added value for members',
      },
      'pantallas-sede': {
        categoryLabel: 'Courts & Displays',
        title: 'Club Lobby Info Displays',
        desc: 'Reception screens showing upcoming courts, open matches and tournament draws.',
        specs: [
          'Auto-refreshes order of play and court assignments',
          'Clean schedule layout for weekend leagues and tournaments',
          'Day & night display theme matching your brand identity',
          'Runs cleanly in any Smart TV browser or display monitor',
        ],
        benefit: 'Effortless wayfinding across your venue',
      },
    },
    workflowEyebrow: 'Court workflow',
    workflowTitle: 'From booking confirmation to automatic lighting.',
    workflowSteps: [
      {
        number: '01',
        title: 'Schedule confirmation',
        desc: 'Module 01 confirms a court booking, academy class or tournament tie with exact date and court.',
      },
      {
        number: '02',
        title: 'PIN or QR credential issued',
        desc: 'A unique time-bound entry credential is immediately generated for authorized gates.',
      },
      {
        number: '03',
        title: 'Automatic LED illumination',
        desc: 'The electrical relay activates floodlights minutes before play so courts are ready.',
      },
      {
        number: '04',
        title: 'Timed shutdown & log',
        desc: 'Once the slot and exit grace buffer end, lights power down and access events are logged.',
      },
    ],
    idealEyebrow: 'Direct application',
    idealTitle: 'Where does automation add the most value?',
    idealSub: 'Modular installation tailored both for private clubs and municipal courts.',
    idealProfiles: [
      {
        id: 'clubes',
        title: 'Padel Clubs',
        desc: 'Extend early-morning and late-night hours without adding reception shifts or wasted electricity.',
        cta: 'View Clubs solution',
      },
      {
        id: 'administraciones',
        title: 'Public Administrations',
        desc: 'Self-service citizen court access via PIN with auditable usage logs.',
        cta: 'View Councils solution',
      },
      {
        id: 'escuelas',
        title: 'Academies & Schools',
        desc: 'Scheduled lights matching coaching hours and direct coach door access.',
        cta: 'View Academies solution',
      },
    ],
    ctaEyebrow: 'Setmio Pro · Smart Courts & Access',
    ctaTitle: 'Automate your courts directly from your booking grid',
    ctaSubtitle:
      'We inspect your electrical setup and design the relay and PIN lock wiring suited to your courts with zero civil works.',
  },
};

const GL_FEATURES: FeaturesCopy = {
  pageTitle: 'Módulos Pro | Reservas, Domótica, Escolas e Cobros — Setmio Pro',
  modulePageSuffix: 'Módulos Setmio Pro',
  notFoundPageTitle: 'Módulo non atopado | Módulos Pro — Setmio Pro',
  breadcrumbFeatures: 'Módulos Pro',
  backToProLabel: 'Volver a Setmio Pro',
  viewProPricingCta: 'Ver prezos Pro',
  heroEyebrow: 'Setmio Pro · Módulos Pro',
  heroTitle: '9 módulos conectados baixo a marca do teu club ou entidade.',
  heroSubtitle:
    'Dende o cuadrante multi-sede e os pagamentos divididos ata a domótica de pistas, a escola e o asistente IA. Activa unha base sólida lista para medrar contigo.',
  filterAria: 'Filtrar módulos por área',
  categories: {
    all: 'Todos',
    operacion: 'Operación e Pistas',
    escuela: 'Escola e Equipos',
    competicion: 'Competición e Torneos',
    ingresos: 'Ingresos e TPV',
    ia: 'IA e Marca Branca',
  },
  viewDetail: 'Ver detalle',
  backToAll: 'Ver os 9 módulos',
  advantageLabel: 'Módulo conectado',
  capabilitiesHeading: 'Capacidades incluídas',
  capabilitiesSub: 'Configuración lista para operar dende o primeiro día en web e móbil.',
  workflowHeading: 'Fluxo operativo',
  profilesHeading: 'Perfís que máis o aproveitan',
  relatedHeading: 'Outros módulos do ecosistema',
  relatedCountTemplate: '{count} módulos conectados',
  viewAllModules: 'Ver os 9 módulos',
  prevRelatedAria: 'Anterior',
  nextRelatedAria: 'Seguinte',
  ctaEyebrow: 'Setmio Pro · Subscrición modular con alta guiada',
  ctaTitle: 'Activa estes módulos baixo a túa propia marca',
  ctaCatalogSub:
    'Configuramos a túa contorna de marca branca con migración inicial asistida, dominio propio e 0% de comisións por pista.',
  ctaModuleSub:
    'Integra este módulo na túa operativa diaria con soporte de posta en marcha e migración ordenada dos teus datos.',
  ctaSecondary: 'Explorar demo',
  notFoundEyebrow: 'Erro 404 · Módulo non dispoñible',
  notFoundTitle: 'Non atopamos o módulo solicitado.',
  notFoundDescPre: 'A ruta ',
  notFoundDescPost: ' non corresponde a ningún dos 9 módulos activos de Setmio Pro.',
  notFoundBackHome: 'Volver ao Inicio',
  modules: {
    'cuadrante-reservas': {
      categoryLabel: 'Operación e Pistas',
      title: 'Cuadrante Intelixente e Reservas',
      breadcrumbTitle: 'Cuadrante e Reservas',
      shortDesc:
        'Axenda visual multi-sede con tarifas dinámicas, bloqueos rápidos e regras dinámicas de reserva.',
      fullDesc:
        'Motor de reservas deseñado para evitar solapamentos e reducir o traballo manual en recepción. Permite definir tarifas por horario, duración, tipo de pista e categoría de socio ou veciño.',
      bullets: [
        'Tarifas val/punta, bonos por franxa e descontos de socio ou empadroado',
        'Partidos abertos e xestión rápida de substitucións antes do encontro',
        'Vista multi-sede unificada para cadeas e complexos deportivos',
        'Regras configurables de antelación e cancelación automática',
      ],
      applicableProfiles: ['Clubs de Pádel', 'Administracións Públicas', 'Academias'],
      workflowNotes: [
        'Reserva web, móbil ou en recepción sincronizada ao instante',
        'Confirmación automática con código de acceso e recordatorio previo',
      ],
    },
    'escuela-academias': {
      categoryLabel: 'Escola e Equipos',
      title: 'Escolas, Clases e Avaliacións',
      breadcrumbTitle: 'Escolas e Clases',
      shortDesc:
        'Grupos por nivel e idade, control de asistencia dende pista, recuperacións e cobro recorrente.',
      fullDesc:
        'Coordina toda a actividade formativa sen follas de cálculo: asigna pistas e profesores, xestiona recuperacións ordenadas e automatiza as cotas mensuais ou trimestrais.',
      bullets: [
        'Control de prazas libres e listas de espera por nivel técnico',
        'Pase de lista móbil para monitores en menos de 10 segundos',
        'Xestión automática de ausencias e clases de recuperación',
        'Informes periódicos de evolución para alumnos e familias',
      ],
      applicableProfiles: ['Academias e Escolas', 'Adestradores', 'Clubs de Pádel'],
      workflowNotes: [
        'Vinculado directamente ao cuadrante para evitar conflitos de pista',
        'Xeración mensual de remesas SEPA e recibos sen traballo manual',
      ],
    },
    'torneos-ligas': {
      categoryLabel: 'Competición e Torneos',
      title: 'Torneos, Ligas e Circuítos',
      breadcrumbTitle: 'Torneos e Ligas',
      shortDesc:
        'Inscricións online, cadros automáticos, consolación, orde de xogo e ránkings vivos.',
      fullDesc:
        'Automatiza dende un pozo social de fin de semana ata un circuíto federado multi-sede. Publica cadros, horarios e marcadores en vivo accesibles dende calquera móbil.',
      bullets: [
        'Cadros eliminatorios, fases de grupos, americanos e ligas por xornadas',
        'Peche automático de inscricións e control de restricións horarias',
        'Actas dixitais en mesa arbitral e actualización inmediata de ránkings',
        'Validación de licenzas federativas ou categorías de xogo',
      ],
      applicableProfiles: ['Federacións', 'Clubs de Pádel', 'Equipos'],
      workflowNotes: [
        'Inscrición e pagamento por parella ou equipo dende a web do organizador',
        'Notificación automática de pista e hora en cada rolda',
      ],
    },
    'equipos-convocatorias': {
      categoryLabel: 'Escola e Equipos',
      title: 'Xestión de Equipos e Aliñacións',
      breadcrumbTitle: 'Xestión de Equipos',
      shortDesc:
        'Cadros de persoal, enquisas de dispoñibilidade, armado de parellas, bote común e estatísticas de equipo.',
      fullDesc:
        'Módulo específico tanto para clubs con varios equipos de liga coma para equipos independentes que contratan Setmio para organizar a súa tempada.',
      bullets: [
        'Dispoñibilidade de xogadores por xornada e avisos de convocatoria',
        'Construtor de aliñacións con criterio de drive/revés e ránking',
        'Control de cotas de liga, equipacións e reparto de gastos',
        'Estatísticas colectivas e rendemento histórico por parella',
      ],
      applicableProfiles: ['Equipos', 'Clubs de Pádel', 'Federacións'],
      workflowNotes: [
        'Operativo con independencia de onde dispute o equipo os seus partidos',
        'Conectado coa vista do xogador en Setmio Player',
      ],
    },
    'pagos-divididos': {
      categoryLabel: 'Ingresos e TPV',
      title: 'Pagamentos Divididos, Moedeiro e SEPA',
      breadcrumbTitle: 'Pagamentos e Moedeiro',
      shortDesc:
        'Cobro fraccionado por xogador, moedeiro de club bonificado e liquidación directa na túa conta.',
      fullDesc:
        'Asegura o cobro íntegro de cada pista antes do partido sen intermediarios que reteñan os teus ingresos. Soporta Bizum, tarxeta, moedeiro interno e domiciliacións SEPA.',
      bullets: [
        'Cobro dividido automático para que cada xogador pague a súa parte',
        'Liquidación directa no IBAN da entidade sen comisións por pista',
        'Bonos prepago e recargas de moedeiro con saldo incentivado',
        'Remesas bancarias SEPA para cotas sociais e escola',
        'Veri*factu (só España) para cumprimento de facturación e rexistro fiscal',
        'Conciliación de cobros por pista e devolucións automáticas en prazo ou por choiva',
      ],
      applicableProfiles: ['Clubs de Pádel', 'Academias', 'Administracións Públicas'],
      workflowNotes: [
        'Cero xestión de efectivo pendente ao finalizar o partido',
        'Devolucións automáticas ante cancelación dentro de prazo ou choiva',
      ],
    },
    'tpv-facturacion': {
      categoryLabel: 'Ingresos e TPV',
      title: 'TPV Bar, Tenda e Facturación',
      breadcrumbTitle: 'TPV e Facturación',
      shortDesc:
        'Punto de venda táctil, inventario de tenda pro-shop, test de pas e facturación fiscal certificada.',
      fullDesc:
        'Unifica a caixa de recepción, a barra do bar e a tenda de material deportivo nun TPV áxil que permite anotar consumicións directamente sobre unha pista activa.',
      bullets: [
        'Cargo rápido de bebidas, bólas ou grips á conta dos xogadores',
        'Control de inventario de tenda e alugueiro/proba de pas',
        'Arqueos diarios de caixa por método de pagamento e quenda de persoal',
        'Facturación adaptada á normativa vixente en España (Veri*factu / TicketBAI / SII) (só España)',
      ],
      applicableProfiles: ['Clubs de Pádel', 'Academias'],
      workflowNotes: [
        'Un único peche diario unificando reservas, escola e consumo en bar',
        'Exportación contable limpa para xestoría',
      ],
    },
    'asistente-ia': {
      categoryLabel: 'IA e Marca Branca',
      title: 'Asistente IA de Atención e Reservas',
      breadcrumbTitle: 'Asistente IA',
      shortDesc:
        'Atención automática en web e WhatsApp para consultar dispoñibilidade e responder dúbidas en calquera franxa.',
      fullDesc:
        'Reduce o volume de chamadas e mensaxes manuais resolvendo consultas sobre horarios, prezos, normativa do centro e dispoñibilidade de pistas en segundos.',
      bullets: [
        'Resposta instantánea segundo tarifas, horarios e regras reais do centro',
        'Canle de atención conectada a WhatsApp oficial e widget web',
        'Derivación ordenada a recepción cando se require xestión humana',
        'Soporte multidioma automático adaptado ao perfil do usuario',
      ],
      applicableProfiles: ['Clubs de Pádel', 'Academias', 'Administracións Públicas'],
      workflowNotes: [
        'Configurado coa información específica de cada sede',
        'Atención continua sen ampliar cadro telefónico',
      ],
    },
    'marca-blanca': {
      categoryLabel: 'IA e Marca Branca',
      title: 'Marca Branca e Dominio Propio',
      breadcrumbTitle: 'Marca Branca',
      shortDesc:
        'Web pública, portal de socios e dominio seguro baixo a túa marca branca, independente de Setmio Player.',
      fullDesc:
        'Toda a relación dixital acontece baixo o nome do teu club, federación ou concello. Os teus usuarios nunca ven ofertas de centros competidores nin redireccións externas. A túa app de marca branca é a app do teu negocio, distinta de Setmio Player, a app independente do xogador.',
      bullets: [
        'Configuración guiada de logotipo, paleta cromática e imaxes propias',
        'Conexión de dominio personalizado con navegación segura automática',
        'App instalable no móbil do socio coa túa icona corporativa',
        'Personalización independente para multi-sedes ou marcas afiliadas',
      ],
      applicableProfiles: ['Todos os perfís Setmio Pro'],
      workflowNotes: [
        'Activación de dominio verificada dende o panel de control',
        'Illamento estrito de datos e tráfico para cada organización',
      ],
    },
    'domotica-accesos': {
      categoryLabel: 'Operación e Pistas',
      title: 'Domótica e Accesos',
      breadcrumbTitle: 'Domótica e Accesos',
      shortDesc:
        'Capa de execución física para focos LED, pechaduras con PIN e lectores QR sincronizada con cada reserva confirmada.',
      fullDesc:
        'A domótica de Setmio Pro é a capa de execución física do cuadrante de reservas: cando o módulo de reservas confirma un partido, unha clase ou unha xornada de torneo, o módulo 09 executa o acendido automático de focos LED, emite o código PIN temporal e habilita os accesos sen recepción presencial.',
      bullets: [
        'Acendido e apagado de focos LED sincronizado con cada reserva do cuadrante',
        'Pechaduras electrónicas e tornos con código PIN dinámico temporal',
        'Lectores QR e control de accesos validado dende móbil sen colas',
        'Compatible con cadros eléctricos estándar e electricista ou instalador local',
      ],
      applicableProfiles: ['Clubs de Pádel', 'Administracións Públicas', 'Academias'],
      workflowNotes: [
        'Executa no hardware físico as ordes xeradas por Cuadrante e Reservas (01)',
        'Memoria horaria local para manter iluminación e acceso ante cortes puntuais de rede',
      ],
    },
  },
  preview: {
    exampleLabel: 'Captura en contorna real',
    aiClubTitle: 'Club Pádel Norte · Asistente IA',
    aiClubSub: 'WhatsApp oficial e widget web · Marca branca',
    aiWhatsappBadge: 'WhatsApp oficial · Atención continua',
    aiUserMsg:
      'Bos días, que horario tedes libre mañá ás 11:00 para unha pista cuberta?',
    aiAssistantReplyPre: 'Bos días! Mañá ás 11:00 tes dispoñible a ',
    aiAssistantReplyCourt1: 'Pista 2 Cuberta',
    aiAssistantReplyAnd: ' e a ',
    aiAssistantReplyCourt2: 'Pista 4 Panorámica',
    aiAssistantReplyPrice: '. A tarifa socio en franxa val é de 18,00 € (4,50 € por xogador con pagamento dividido).',
    aiBtnBook: 'Reservar Pista 2 · 11:00',
    aiBtnPeak: 'Ver tarifas punta',
    aiTimestampNote: '10:22 · Resposta automática segundo cuadrante do club',
    aiConnectedHeading: 'Conectado ao centro',
    aiAvailTitle: 'Dispoñibilidade real',
    aiAvailDesc: 'Consulta pistas libres, luz incluída e suplementos sen intervención manual.',
    aiHandoffTitle: 'Derivación a recepción',
    aiHandoffDesc: 'Se o socio solicita factura especial ou evento, transfire o fío con todo o contexto.',
    aiIdentityLabel: 'Identidade do club',
    gridHeader: 'Cuadrante multi-sede · Hoxe',
    gridRateBadge: 'Tarifa val / punta activa',
    gridCourts: [
      {
        court: 'Pista 1 · Indoor',
        slots: [
          { time: '18:00', status: 'Socio · Pagada', type: 'booked' },
          { time: '19:30', status: 'Libre · 22 €', type: 'free' },
        ],
      },
      {
        court: 'Pista 2 · Cristal',
        slots: [
          { time: '18:00', status: 'Escola Nivel 3', type: 'school' },
          { time: '19:30', status: 'Pagamento dividido 4/4', type: 'booked' },
        ],
      },
      {
        court: 'Pista 3 · Panorámica',
        slots: [
          { time: '18:00', status: 'Libre · 18 €', type: 'free' },
          { time: '19:30', status: 'Partido aberto 3/4', type: 'school' },
        ],
      },
    ],
    schoolHeader: 'Grupo Adulto Nivel 3 · Xoves 18:30 · Pista 4',
    schoolBadge: 'Remesa SEPA activa',
    schoolStudents: [
      { name: 'Laura Martínez', note: 'Asiste hoxe · Bandexa e globo', badge: 'Confirmada' },
      { name: 'Carlos Ruiz', note: 'Asiste hoxe · Cota mensual ao día', badge: 'Confirmada' },
      { name: 'Sofía Gómez', note: 'Recuperación en oco venres 19:00', badge: 'Recuperación' },
    ],
    tournHeader: 'Open Primavera · 2ª Categoría · Cuartos de Final',
    tournBadge: 'Acta arbitral en directo',
    tournMatches: [
      {
        court: 'Pista Central · 19:00',
        pairA: 'Navarro / Vidal',
        pairB: 'Torres / Blanco',
        score: '6-4  6-3',
        state: 'Finalizado · Pasan a semifinal',
      },
      {
        court: 'Pista 2 · 20:15',
        pairA: 'Ramos / Gil',
        pairB: 'Castro / León',
        score: '7-5  3-2',
        state: 'En xogo · Ránking actualizado ao peche',
      },
    ],
    teamHeader: 'Equipo Alameda A · Convocatoria Xornada 6',
    teamBadge: 'Aliñación publicada',
    teamPairs: [
      { label: 'Parella 1 · Ránking 1', players: 'M. Prieto (Drive) + A. Soler (Revés)' },
      { label: 'Parella 2 · Ránking 2', players: 'J. Mena (Drive) + D. Pardo (Revés)' },
      { label: 'Parella 3 · Ránking 3', players: 'R. Cano (Drive) + L. Vera (Revés)' },
    ],
    payHeader: 'Reserva #4821 · Pista 2 Cristal · 24,00 € total',
    payBadge: '0 € comisións por pista',
    payRows: [
      { player: 'Xogador 1 (Titular)', method: 'Bizum · 6,00 €', paid: true, paidLabel: 'Cobrado ao IBAN', pendingLabel: 'Pendente antes de entrar' },
      { player: 'Xogador 2', method: 'Moedeiro club · 6,00 €', paid: true, paidLabel: 'Cobrado ao IBAN', pendingLabel: 'Pendente antes de entrar' },
      { player: 'Xogador 3', method: 'Tarxeta · 6,00 €', paid: true, paidLabel: 'Cobrado ao IBAN', pendingLabel: 'Pendente antes de entrar' },
      { player: 'Xogador 4', method: 'Ligazón enviada · 6,00 €', paid: false, paidLabel: 'Cobrado ao IBAN', pendingLabel: 'Pendente antes de entrar' },
    ],
    posHeader: 'TPV Recepción · Cargo rápido a Pista 3',
    posBadge: 'Veri*factu · Peche diario unificado',
    posLines: [
      { item: '3x Auga mineral 500 ml', price: '4,50 €' },
      { item: '1x Bote bólas Pro', price: '6,50 €' },
      { item: '1x Proba de pa Test Center', price: '5,00 €' },
    ],
    posTotalLabel: 'Total conta de pista',
    posNote: 'Ticket fiscal emitido e conciliado en caixa da quenda tarde.',
    wlHeader: 'Contorna propia · https://reservas.clubpadelalameda.es',
    wlBadge: 'SSL + App instalable',
    wlCard1Title: 'Web pública baixo o teu dominio',
    wlCard1Desc: 'Os teus xogadores reservan pistas, clases e bonos dentro da túa propia web, sen escaparates doutros clubs.',
    wlCard2Title: 'Icona e identidade no móbil',
    wlCard2Desc: 'O socio instala a app directa do club co teu logotipo, cores corporativas e acceso por PIN.',
  },
  domotica: {
    pageTitle: 'Domótica para Pistas de Pádel | Acendido LED e Accesos PIN — Setmio',
    breadcrumb: 'Domótica e Accesos',
    heroEyebrow: 'Automatización de Pistas · Módulo 09',
    heroTitle: 'Luces LED e apertura por PIN sen persoal en recepción.',
    heroSubtitle:
      'Capa física de execución vinculada a cada reserva confirmada: acendido programado de focos, apertura autónoma de pistas e control eléctrico.',
    advantageExtra:
      'Executa na túa instalación eléctrica e pechaduras as ordes xeradas polo cuadrante de reservas sen chaves nin acendido manual.',
    simTitle: 'Simulador de acceso e luz en pista',
    simSub: 'Proba como responde o controlador cando un xogador introduce o código PIN da súa reserva.',
    simCourtLabel: 'Pista 2 · Panorámica',
    simPinTitle: 'Código PIN temporal activo',
    simPinSub: 'Válido 10 min antes e 10 min despois da franxa reservada.',
    simLedTitle: 'Focos LED de pista',
    simLedOn: 'ACENDIDOS',
    simLedOff: 'APAGADOS',
    simBookingActive: 'Reserva validada · Luz e porta habilitadas',
    simBookingPending: 'Agardando validación de acceso',
    simInputLabel: 'Introduce o código PIN de proba',
    simSubmit: 'Validar acceso',
    simReset: 'Restablecer simulación',
    simSuccessMsg: 'Acceso concedido. Porta desbloqueada e focos LED activados.',
    simErrorMsg: 'PIN incorrecto. Introduce 4829# para simular unha reserva confirmada.',
    simFootnote: 'Memoria horaria local incluída: opera mesmo ante cortes puntuais de rede.',
    catalogEyebrow: 'Equipamento compatible',
    catalogTitle: 'Hardware sincronizado coas túas reservas.',
    catalogSubtitle: 'Despregamento limpo en cadros eléctricos estándar co teu electricista habitual.',
    filterAria: 'Filtrar automatización',
    filters: {
      all: 'Todo o hardware',
      energy: 'Iluminación e Enerxía',
      access: 'Control de Accesos',
      media: 'Pistas e Sinalización',
    },
    items: {
      'iluminacion-led': {
        categoryLabel: 'Iluminación e Enerxía',
        title: 'Control de Iluminación LED por Pista',
        desc: 'Acendido e apagado sincronizado automaticamente con cada reserva confirmada, clase ou torneo.',
        specs: [
          'Acendido de cortesía 5 minutos antes do partido',
          'Apagado retardado configurable para saída segura',
          'Memoria horaria local ante cortes puntuais de rede',
          'Activación manual puntual dende o cuadrante en recepción',
        ],
        benefit: 'Evita focos acendidos sen partido',
      },
      'accesos-pin': {
        categoryLabel: 'Control de Accesos',
        title: 'Pechaduras e Tornos con PIN Dinámico',
        desc: 'Cada xogador recibe un código único válido unicamente durante a franxa reservada.',
        specs: [
          'Xeración automática ao confirmar a reserva ou pagamento dividido',
          'Xanela temporal estrita de acceso previo e saída',
          'Compatible con portas peonís, portóns e tornos de entrada',
          'Rexistro auditable de accesos para clubs e concellos',
        ],
        benefit: 'Operación autónoma sen entrega de chaves',
      },
      'climatizacion-indoor': {
        categoryLabel: 'Iluminación e Enerxía',
        title: 'Climatización e Deshumidificación Indoor',
        desc: 'Programación intelixente de extracción e clima en naves cubertas segundo ocupación real de pistas.',
        specs: [
          'Arranque vinculado á porcentaxe de ocupación da franxa',
          'Apagado automático ao finalizar a última reserva do día',
          'Prevención de condensación en cristais e moqueta',
          'Control por zonas de pista ou vestiarios',
        ],
        benefit: 'Eficiencia térmica en naves indoor',
      },
      'lectura-qr': {
        categoryLabel: 'Control de Accesos',
        title: 'Lectores QR e Acceso dende Móbil',
        desc: 'Validación instantánea na entrada ou recepción mediante o pase de reserva dende o móbil.',
        specs: [
          'Lectura rápida dende pantalla móbil sen aplicacións adicionais',
          'Validación de bonos de socio e reservas confirmadas',
          'Control diferenciado para socios, abonados ou alumnos',
          'Integración directa co cuadrante do club',
        ],
        benefit: 'Entrada áxil sen colas en horas punta',
      },
      'grabacion-puntos': {
        categoryLabel: 'Pistas e Sinalización',
        title: 'Cámaras de Repetición e Marcadores',
        desc: 'Botón en pista ou app para gardar mellores puntos e mostrar o marcador en pantalla.',
        specs: [
          'Inicio e peche automático vinculados ao horario do partido',
          'Descarga directa do vídeo para os xogadores participantes',
          'Marcador visible en pantalla de pista sincronizado dende móbil',
          'Sen gravación de sesións non autorizadas',
        ],
        benefit: 'Valor engadido diferencial para socios',
      },
      'pantallas-sede': {
        categoryLabel: 'Pistas e Sinalización',
        title: 'Pantallas Informativas de Sede',
        desc: 'Monitores en recepción ou zona social mostrando próximas pistas, partidos abertos e cadros de torneo.',
        specs: [
          'Actualización automática da orde de xogo e pistas asignadas',
          'Vista limpa de horarios para torneos e ligas de fin de semana',
          'Modo día e noite acorde á identidade do club',
          'Funciona en calquera navegador de Smart TV ou monitor',
        ],
        benefit: 'Orientación inmediata no club',
      },
    },
    workflowEyebrow: 'Secuencia en pista',
    workflowTitle: 'Da reserva confirmada ao acendido automático.',
    workflowSteps: [
      {
        number: '01',
        title: 'Confirmación no cuadrante',
        desc: 'O módulo 01 valida unha reserva, clase de escola ou partido de torneo con data, pista e franxa exacta.',
      },
      {
        number: '02',
        title: 'Emisión de PIN ou pase QR',
        desc: 'Xérase ao instante unha credencial única con validez temporal estrita para as portas autorizadas.',
      },
      {
        number: '03',
        title: 'Acendido LED automático',
        desc: 'O cadro eléctrico activa os focos desa pista minutos antes do inicio para que todo estea listo ao entrar.',
      },
      {
        number: '04',
        title: 'Peche temporal e rexistro',
        desc: 'Ao concluír a franxa e a marxe de cortesía, apágase a iluminación e queda rexistrado o histórico de accesos.',
      },
    ],
    idealEyebrow: 'Aplicación directa',
    idealTitle: 'Onde achega máis valor a automatización?',
    idealSub: 'Instalación modular adaptada tanto a clubs privados coma a pistas municipais.',
    idealProfiles: [
      {
        id: 'clubes',
        title: 'Clubs de Pádel',
        desc: 'Amplía franxas de madrugada e noite sen ampliar quendas presenciais nin custos de luz innecesarios.',
        cta: 'Ver solución Clubs',
      },
      {
        id: 'administraciones',
        title: 'Administracións Públicas',
        desc: 'Apertura cidadá por PIN sen conserxe e control auditable de ocupación en pistas municipais.',
        cta: 'Ver solución Administracións',
      },
      {
        id: 'escuelas',
        title: 'Academias e Escolas',
        desc: 'Acendido programado segundo horario docente e acceso directo de profesores ás súas pistas asignadas.',
        cta: 'Ver solución Escolas',
      },
    ],
    ctaEyebrow: 'Setmio Pro · Domótica e Accesos',
    ctaTitle: 'Automatiza as túas pistas con conexión directa ao cuadrante',
    ctaSubtitle:
      'Revisamos o teu cadro eléctrico e definimos o esquema de relés e pechaduras PIN adaptado ás túas pistas sen obra civil.',
  },
};

const PT_FEATURES: FeaturesCopy = {
  pageTitle: 'Módulos Pro | Reservas, Domótica, Escolas e Pagamentos — Setmio Pro',
  modulePageSuffix: 'Módulos Setmio Pro',
  notFoundPageTitle: 'Módulo não encontrado | Módulos Pro — Setmio Pro',
  breadcrumbFeatures: 'Módulos Pro',
  backToProLabel: 'Voltar para Setmio Pro',
  viewProPricingCta: 'Ver preços Pro',
  heroEyebrow: 'Setmio Pro · Módulos Pro',
  heroTitle: '9 módulos ligados sob a marca do seu clube ou entidade.',
  heroSubtitle:
    'Da agenda multissede e pagamentos divididos à domótica dos campos, escola e assistente IA. Uma base sólida preparada para crescer consigo.',
  filterAria: 'Filtrar módulos por área',
  categories: {
    all: 'Todos',
    operacion: 'Operação e Campos',
    escuela: 'Escola e Equipas',
    competicion: 'Competição e Torneios',
    ingresos: 'Receitas e POS',
    ia: 'IA e Marca Branca',
  },
  viewDetail: 'Ver detalhe',
  backToAll: 'Ver os 9 módulos',
  advantageLabel: 'Módulo conectado',
  capabilitiesHeading: 'Capacidades incluídas',
  capabilitiesSub: 'Configuração pronta a operar desde o primeiro dia na web e no telemóvel.',
  workflowHeading: 'Fluxo operacional',
  profilesHeading: 'Perfis que mais beneficiam',
  relatedHeading: 'Outros módulos do ecossistema',
  relatedCountTemplate: '{count} módulos conectados',
  viewAllModules: 'Ver os 9 módulos',
  prevRelatedAria: 'Anterior',
  nextRelatedAria: 'Seguinte',
  ctaEyebrow: 'Setmio Pro · Subscrição modular com implementação guiada',
  ctaTitle: 'Ative estes módulos com a sua própria marca',
  ctaCatalogSub:
    'Configuramos o seu ambiente marca branca com migração assistida, domínio próprio e 0% de comissões por campo.',
  ctaModuleSub:
    'Integre este módulo na sua operação diária com apoio de arranque e migração organizada dos seus dados.',
  ctaSecondary: 'Explorar demo',
  notFoundEyebrow: 'Erro 404 · Módulo indisponível',
  notFoundTitle: 'Não encontrámos o módulo solicitado.',
  notFoundDescPre: 'O caminho ',
  notFoundDescPost: ' não corresponde a nenhum dos 9 módulos ativos do Setmio Pro.',
  notFoundBackHome: 'Voltar ao Início',
  modules: {
    'cuadrante-reservas': {
      categoryLabel: 'Operação e Campos',
      title: 'Agenda Inteligente e Reservas',
      breadcrumbTitle: 'Agenda e Reservas',
      shortDesc: 'Agenda visual multissede com tarifas dinâmicas, bloqueios rápidos e regras dinâmicas de reserva.',
      fullDesc: 'Motor de reservas criado para evitar sobreposições e reduzir trabalho manual na receção. Defina tarifas por horário, duração, tipo de campo e categoria de sócio.',
      bullets: [
        'Tarifas fora de pico/pico, pacotes por faixa e descontos de sócio',
        'Jogos abertos e gestão rápida de substituições antes do jogo',
        'Vista multissede unificada para cadeias e complexos desportivos',
        'Regras configuráveis de antecedência e cancelamento automático',
      ],
      applicableProfiles: ['Clubes de Padel', 'Câmaras Municipais', 'Academias'],
      workflowNotes: [
        'Reserva web, móvel ou receção sincronizada ao instante',
        'Confirmação automática com código PIN de acesso e lembrete',
      ],
    },
    'escuela-academias': {
      categoryLabel: 'Escola e Equipas',
      title: 'Escolas, Aulas e Avaliações',
      breadcrumbTitle: 'Escolas e Aulas',
      shortDesc: 'Grupos por nível e idade, controlo de presenças em campo, reposições e faturação recorrente.',
      fullDesc: 'Organize toda a formação sem folhas de cálculo: aloque campos e treinadores, faça a gestão das reposições e automatize mensalidades ou trimestres.',
      bullets: [
        'Controlo de vagas livres e listas de espera por nível técnico',
        'Registo móvel de presenças para treinadores em menos de 10 segundos',
        'Gestão automática de faltas e aulas de reposição',
        'Relatórios periódicos de evolução para alunos e famílias',
      ],
      applicableProfiles: ['Academias e Escolas', 'Treinadores', 'Clubes de Padel'],
      workflowNotes: [
        'Ligado diretamente à agenda para evitar conflitos de campo',
        'Cobrança automática de mensalidades e recibos sem esforço manual',
      ],
    },
    'torneos-ligas': {
      categoryLabel: 'Competição e Torneios',
      title: 'Torneios, Ligas e Circuitos',
      breadcrumbTitle: 'Torneios e Ligas',
      shortDesc: 'Inscrições online, quadros automáticos, consolação, ordem de jogos e rankings em direto.',
      fullDesc: 'Automatize desde torneios sociais de fim de semana até circuitos federados multissede. Publique quadros, horários e marcadores em tempo real.',
      bullets: [
        'Quadros eliminatórios, fases de grupos, americanos e ligas por jornada',
        'Fecho automático de inscrições e restrições horárias por jogador',
        'Atas digitais na mesa arbitral e atualização imediata do ranking',
        'Validação de licenças federativas ou categorias',
      ],
      applicableProfiles: ['Federações', 'Clubes de Padel', 'Equipas'],
      workflowNotes: [
        'Inscrição e pagamento por dupla ou equipa no site do organizador',
        'Notificação automática de campo e hora em cada ronda',
      ],
    },
    'equipos-convocatorias': {
      categoryLabel: 'Escola e Equipas',
      title: 'Gestão de Equipas e Convocatórias',
      breadcrumbTitle: 'Gestão de Equipas',
      shortDesc: 'Plantéis, sondagens de disponibilidade, definição de duplas, caixa comum e estatísticas.',
      fullDesc: 'Módulo específico para clubes com várias equipas de liga e para equipas independentes que contratam a Setmio para organizar a sua época.',
      bullets: [
        'Disponibilidade dos jogadores por jornada e alertas de convocatória',
        'Construtor de duplas segundo lado de jogo e ranking interno',
        'Controlo de quotas de liga, equipamentos e partilha de despesas',
        'Estatísticas coletivas e histórico por dupla',
      ],
      applicableProfiles: ['Equipas', 'Clubes de Padel', 'Federações'],
      workflowNotes: [
        'Funciona independentemente de onde a equipa jogue cada jornada',
        'Ligado à área pessoal do jogador no Setmio Player',
      ],
    },
    'pagos-divididos': {
      categoryLabel: 'Receitas e POS',
      title: 'Pagamentos Divididos, Carteira e SEPA',
      breadcrumbTitle: 'Pagamentos e Carteira',
      shortDesc: 'Cobrança fracionada por jogador, carteira digital bonificada e liquidação direta na sua conta.',
      fullDesc: 'Garanta o pagamento integral de cada campo antes do jogo sem intermediários a reter receitas. Suporta MB/Multibanco, cartão, carteira e débitos SEPA.',
      bullets: [
        'Divisão automática do pagamento por cada participante',
        'Liquidação direta no IBAN da entidade sem comissões por campo',
        'Pacotes pré-pagos e carregamentos de carteira com bónus',
        'Débitos diretos SEPA para mensalidades e escola',
        'Conformidade fiscal (incluindo Veri*factu em Espanha)',
        'Reconciliação automática e reembolsos dentro do prazo ou por chuva',
      ],
      applicableProfiles: ['Clubes de Padel', 'Academias', 'Administrações Públicas'],
      workflowNotes: [
        'Zero dinheiro pendente ao balcão após cada partida',
        'Devoluções automáticas em cancelamentos dentro do prazo ou mau tempo',
      ],
    },
    'tpv-facturacion': {
      categoryLabel: 'Receitas e POS',
      title: 'POS Bar, Loja e Faturação',
      breadcrumbTitle: 'POS e Faturação',
      shortDesc: 'Ponto de venda tátil, inventário pro-shop, teste de raquetes e faturação certificada.',
      fullDesc: 'Unifique receção, bar e loja desportiva num POS rápido que associa consumos diretamente à conta de cada campo ativo.',
      bullets: [
        'Lançamento rápido de bebidas, bolas ou grips na conta do campo',
        'Controlo de stock de loja e aluguer/teste de raquetes',
        'Fechos de caixa diários por método de pagamento e turno',
        'Faturação adaptada à legislação aplicável (Veri*factu em Espanha)',
      ],
      applicableProfiles: ['Clubes de Padel', 'Academias'],
      workflowNotes: [
        'Fecho diário único entre reservas, escola e bar',
        'Exportação contabilística limpa para o contabilista',
      ],
    },
    'asistente-ia': {
      categoryLabel: 'IA e Marca Branca',
      title: 'Assistente IA de Atendimento e Reservas',
      breadcrumbTitle: 'Assistente IA',
      shortDesc: 'Atendimento automático na web e WhatsApp para consultar disponibilidade e esclarecer dúvidas.',
      fullDesc: 'Reduza chamadas telefónicas e mensagens repetidas respondendo em segundos sobre horários, preços, regras do centro e campos livres.',
      bullets: [
        'Resposta imediata alinhada com as tarifas, horários e regras reais do centro',
        'Canal ligado ao WhatsApp oficial e widget web do clube',
        'Transferência organizada para a receção quando é necessária intervenção humana',
        'Suporte multilingue automático para cada jogador',
      ],
      applicableProfiles: ['Clubes de Padel', 'Academias', 'Câmaras Municipais'],
      workflowNotes: [
        'Configurado com a informação específica de cada sede',
        'Atendimento contínuo sem aumentar turnos telefónicos',
      ],
    },
    'marca-blanca': {
      categoryLabel: 'IA e Marca Branca',
      title: 'Marca Branca e Domínio Próprio',
      breadcrumbTitle: 'Marca Branca',
      shortDesc: 'Site público, portal de sócios e domínio seguro sob a sua marca, distinto do Setmio Player.',
      fullDesc: 'Toda a relação digital decorre sob o nome do seu clube, federação ou câmara. Os jogadores nunca veem ofertas concorrentes nem redirecionamentos externos.',
      bullets: [
        'Configuração guiada de logótipo, paleta cromática e fotografia própria',
        'Domínio personalizado com ligação HTTPS automática',
        'App instalável no telemóvel do sócio com o seu ícone',
        'Personalização independente para várias sedes ou marcas associadas',
      ],
      applicableProfiles: ['Todos os perfis Setmio Pro'],
      workflowNotes: [
        'Ativação de domínio verificada diretamente no painel de gestão',
        'Isolamento estrito de dados e tráfego por organização',
      ],
    },
    'domotica-accesos': {
      categoryLabel: 'Operação e Campos',
      title: 'Domótica e Controlo de Acessos',
      breadcrumbTitle: 'Domótica e Acessos',
      shortDesc: 'Camada física de execução para luzes LED, fechaduras com PIN e leitores QR ligada a cada reserva.',
      fullDesc: 'A domótica Setmio Pro executa fisicamente as ordens da agenda de reservas: ao confirmar um jogo ou aula, o módulo 09 acende os focos LED, emite o PIN temporário e abre portas sem receção presencial.',
      bullets: [
        'Acender e apagar de luzes LED sincronizado com cada reserva',
        'Fechaduras eletrónicas e torniquetes com PIN dinâmico temporário',
        'Leitores QR para entrada rápida a partir do telemóvel',
        'Compatível com quadros elétricos padrão e eletricistas locais',
      ],
      applicableProfiles: ['Clubes de Padel', 'Câmaras Municipais', 'Academias'],
      workflowNotes: [
        'Executa no hardware as ordens geradas pela Agenda e Reservas (01)',
        'Memória horária local garante funcionamento mesmo sem internet momentânea',
      ],
    },
  },
  preview: {
    exampleLabel: 'Captura em ambiente real',
    aiClubTitle: 'Club Pádel Norte · Assistente IA',
    aiClubSub: 'WhatsApp oficial e widget web · Marca branca',
    aiWhatsappBadge: 'WhatsApp oficial · 24/7',
    aiUserMsg: 'Bom dia, têm algum campo coberto livre amanhã às 11:00?',
    aiAssistantReplyPre: 'Bom dia! Amanhã às 11:00 temos disponível o ',
    aiAssistantReplyCourt1: 'Campo 2 Coberto',
    aiAssistantReplyAnd: ' e o ',
    aiAssistantReplyCourt2: 'Campo 4 Panorâmico',
    aiAssistantReplyPrice: '. A tarifa de sócio fora de pico é 18,00 € (4,50 € por jogador com pagamento dividido).',
    aiBtnBook: 'Reservar Campo 2 · 11:00',
    aiBtnPeak: 'Ver tarifas de pico',
    aiTimestampNote: '10:22 · Resposta automática ligada à agenda',
    aiConnectedHeading: 'Ligado ao clube',
    aiAvailTitle: 'Disponibilidade real',
    aiAvailDesc: 'Consulta campos livres, iluminação e extras sem intervenção manual.',
    aiHandoffTitle: 'Passagem à receção',
    aiHandoffDesc: 'Se o sócio pedir fatura especial ou evento, transfere a conversa com todo o contexto.',
    aiIdentityLabel: 'Identidade do clube',
    gridHeader: 'Agenda multissede · Hoje',
    gridRateBadge: 'Tarifa pico / fora de pico ativa',
    gridCourts: [
      {
        court: 'Campo 1 · Indoor',
        slots: [
          { time: '18:00', status: 'Sócio · Pago', type: 'booked' },
          { time: '19:30', status: 'Livre · 22 €', type: 'free' },
        ],
      },
      {
        court: 'Campo 2 · Vidro',
        slots: [
          { time: '18:00', status: 'Escola Nível 3', type: 'school' },
          { time: '19:30', status: 'Pagamento dividido 4/4', type: 'booked' },
        ],
      },
      {
        court: 'Campo 3 · Panorâmico',
        slots: [
          { time: '18:00', status: 'Livre · 18 €', type: 'free' },
          { time: '19:30', status: 'Jogo aberto 3/4', type: 'school' },
        ],
      },
    ],
    schoolHeader: 'Grupo Adulto Nível 3 · Quinta 18:30 · Campo 4',
    schoolBadge: 'Débito SEPA ativo',
    schoolStudents: [
      { name: 'Laura Martínez', note: 'Presente hoje · Bandeja e globo', badge: 'Confirmada' },
      { name: 'Carlos Ruiz', note: 'Presente hoje · Mensalidade em dia', badge: 'Confirmada' },
      { name: 'Sofía Gómez', note: 'Reposição em vaga sexta 19:00', badge: 'Reposição' },
    ],
    tournHeader: 'Open Primavera · 2.ª Categoria · Quartos de Final',
    tournBadge: 'Ata arbitral em direto',
    tournMatches: [
      {
        court: 'Campo Central · 19:00',
        pairA: 'Navarro / Vidal',
        pairB: 'Torres / Blanco',
        score: '6-4  6-3',
        state: 'Terminado · Seguem para meias-finais',
      },
      {
        court: 'Campo 2 · 20:15',
        pairA: 'Ramos / Gil',
        pairB: 'Castro / León',
        score: '7-5  3-2',
        state: 'Em jogo · Ranking atualizado no fecho',
      },
    ],
    teamHeader: 'Equipa Alameda A · Convocatória Jornada 6',
    teamBadge: 'Alinhamento publicado',
    teamPairs: [
      { label: 'Dupla 1 · Ranking 1', players: 'M. Prieto (Direita) + A. Soler (Esquerda)' },
      { label: 'Dupla 2 · Ranking 2', players: 'J. Mena (Direita) + D. Pardo (Esquerda)' },
      { label: 'Dupla 3 · Ranking 3', players: 'R. Cano (Direita) + L. Vera (Esquerda)' },
    ],
    payHeader: 'Reserva #4821 · Campo 2 Vidro · 24,00 € total',
    payBadge: '0 € comissões por campo',
    payRows: [
      { player: 'Jogador 1 (Titular)', method: 'MB WAY · 6,00 €', paid: true, paidLabel: 'Liquidado no IBAN', pendingLabel: 'Pendente antes de entrar' },
      { player: 'Jogador 2', method: 'Carteira clube · 6,00 €', paid: true, paidLabel: 'Liquidado no IBAN', pendingLabel: 'Pendente antes de entrar' },
      { player: 'Jogador 3', method: 'Cartão · 6,00 €', paid: true, paidLabel: 'Liquidado no IBAN', pendingLabel: 'Pendente antes de entrar' },
      { player: 'Jogador 4', method: 'Link enviado · 6,00 €', paid: false, paidLabel: 'Liquidado no IBAN', pendingLabel: 'Pendente antes de entrar' },
    ],
    posHeader: 'POS Receção · Lançamento rápido Campo 3',
    posBadge: 'Faturação · Fecho diário unificado',
    posLines: [
      { item: '3x Água mineral 500 ml', price: '4,50 €' },
      { item: '1x Tubo de bolas Pro', price: '6,50 €' },
      { item: '1x Teste de raquete Test Center', price: '5,00 €' },
    ],
    posTotalLabel: 'Total conta do campo',
    posNote: 'Talão fiscal emitido e conciliado na caixa do turno da tarde.',
    wlHeader: 'Domínio próprio · https://reservas.clubpadelalameda.pt',
    wlBadge: 'SSL + App instalável',
    wlCard1Title: 'Site público no seu domínio',
    wlCard1Desc: 'Os seus jogadores reservam campos, aulas e pacotes dentro do seu próprio site, sem montras de concorrentes.',
    wlCard2Title: 'Ícone e marca no telemóvel',
    wlCard2Desc: 'O sócio instala a app direta do clube com o seu logótipo, cores institucionais e acesso por PIN.',
  },
  domotica: {
    pageTitle: 'Domótica para Campos de Padel | Luzes LED e Acessos PIN — Setmio',
    breadcrumb: 'Domótica e Acessos',
    heroEyebrow: 'Automatização de Campos · Módulo 09',
    heroTitle: 'Luzes LED e abertura por PIN sem receção presencial.',
    heroSubtitle:
      'Camada física ligada a cada reserva confirmada: acendimento automático de focos, abertura autónoma e controlo elétrico.',
    advantageExtra:
      'Executa na instalação elétrica e fechaduras as ordens geradas pela agenda de reservas sem chaves nem interruptores manuais.',
    simTitle: 'Simulador de acesso e iluminação',
    simSub: 'Teste como o controlador responde quando o jogador insere o código PIN da sua reserva.',
    simCourtLabel: 'Campo 2 · Panorâmico',
    simPinTitle: 'Código PIN temporário ativo',
    simPinSub: 'Válido 10 min antes e 10 min depois da hora reservada.',
    simLedTitle: 'Focos LED do campo',
    simLedOn: 'LIGADOS',
    simLedOff: 'DESLIGADOS',
    simBookingActive: 'Reserva validada · Luz e porta desbloqueadas',
    simBookingPending: 'A aguardar validação de acesso',
    simInputLabel: 'Insira o código PIN de teste',
    simSubmit: 'Validar acesso',
    simReset: 'Reiniciar simulação',
    simSuccessMsg: 'Acesso autorizado. Porta desbloqueada e focos LED ligados.',
    simErrorMsg: 'PIN incorreto. Insira 4829# para simular uma reserva confirmada.',
    simFootnote: 'Memória horária local incluída: continua a operar mesmo em falhas breves de internet.',
    catalogEyebrow: 'Equipamento compatível',
    catalogTitle: 'Hardware sincronizado com as suas reservas.',
    catalogSubtitle: 'Instalação limpa em quadros elétricos padrão com o seu eletricista habitual.',
    filterAria: 'Filtrar automatização',
    filters: {
      all: 'Todo o hardware',
      energy: 'Iluminação e Energia',
      access: 'Controlo de Acessos',
      media: 'Campos e Ecrãs',
    },
    items: {
      'iluminacion-led': {
        categoryLabel: 'Iluminação e Energia',
        title: 'Controlo de Iluminação LED por Campo',
        desc: 'Acender e apagar sincronizados automaticamente com cada reserva confirmada, aula ou torneio.',
        specs: [
          'Acendimento de cortesia 5 minutos antes do jogo',
          'Desligar retardado configurável para saída segura',
          'Memória horária local resistente a quebras breves de rede',
          'Ativação manual pontual a partir da agenda na receção',
        ],
        benefit: 'Evita focos ligados sem jogo',
      },
      'accesos-pin': {
        categoryLabel: 'Controlo de Acessos',
        title: 'Fechaduras e Torniquetes com PIN Dinâmico',
        desc: 'Cada jogador recebe um código único válido apenas durante o período reservado.',
        specs: [
          'Geração automática ao confirmar a reserva ou pagamento dividido',
          'Janela temporal estrita de entrada prévia e saída',
          'Compatível com portas, portões e torniquetes de entrada',
          'Registo auditável de acessos para clubes e municípios',
        ],
        benefit: 'Operação autónoma sem entrega de chaves',
      },
      'climatizacion-indoor': {
        categoryLabel: 'Iluminação e Energia',
        title: 'Climatização e Desumidificação Indoor',
        desc: 'Programação inteligente de extração e clima em naves cobertas segundo ocupação real.',
        specs: [
          'Arranque ligado à percentagem de ocupação do turno',
          'Desligar automático após a última reserva do dia',
          'Prevenção de condensação em vidros e relva',
          'Controlo por zonas de campo ou balneários',
        ],
        benefit: 'Eficiência térmica em pavilhões indoor',
      },
      'lectura-qr': {
        categoryLabel: 'Controlo de Acessos',
        title: 'Leitores QR e Acesso por Telemóvel',
        desc: 'Validação instantânea na entrada usando o passe da reserva diretamente no telemóvel.',
        specs: [
          'Leitura rápida no ecrã sem aplicações adicionais',
          'Validação de pacotes de sócio e reservas confirmadas',
          'Regras diferenciadas para sócios, residentes ou alunos',
          'Sincronização direta com a agenda do clube',
        ],
        benefit: 'Entrada ágil sem filas em horas de ponta',
      },
      'grabacion-puntos': {
        categoryLabel: 'Campos e Ecrãs',
        title: 'Câmaras de Repetição e Marcadores',
        desc: 'Botão em campo ou app para guardar os melhores pontos e exibir o marcador no ecrã.',
        specs: [
          'Início e fecho automáticos ligados ao horário do jogo',
          'Descarga direta do vídeo para os jogadores participantes',
          'Marcador visível no ecrã de campo sincronizado pelo telemóvel',
          'Sem gravação fora de sessões autorizadas',
        ],
        benefit: 'Valor acrescentado diferenciador para sócios',
      },
      'pantallas-sede': {
        categoryLabel: 'Campos e Ecrãs',
        title: 'Ecrãs Informativos de Clube',
        desc: 'Monitores na receção ou zona social com próximos jogos, partidas abertas e quadros de torneio.',
        specs: [
          'Atualização automática da ordem de jogos e campos atribuídos',
          'Vista limpa de horários para torneios e ligas de fim de semana',
          'Modo dia e noite alinhado com a identidade do clube',
          'Funciona em qualquer navegador de Smart TV ou monitor',
        ],
        benefit: 'Orientação imediata nas instalações',
      },
    },
    workflowEyebrow: 'Sequência em campo',
    workflowTitle: 'Da reserva confirmada à luz automática.',
    workflowSteps: [
      {
        number: '01',
        title: 'Confirmação na agenda',
        desc: 'O módulo 01 valida uma reserva, aula ou jogo de torneio com data, campo e horário exatos.',
      },
      {
        number: '02',
        title: 'Emissão de PIN ou passe QR',
        desc: 'É gerada no momento uma credencial única com validade temporal estrita para os acessos autorizados.',
      },
      {
        number: '03',
        title: 'Acendimento LED automático',
        desc: 'O quadro elétrico liga os focos desse campo minutos antes do início para estar pronto à chegada.',
      },
      {
        number: '04',
        title: 'Fecho temporal e registo',
        desc: 'Terminada a reserva e a margem de cortesia, a iluminação desliga-se e os acessos ficam registados.',
      },
    ],
    idealEyebrow: 'Aplicação direta',
    idealTitle: 'Onde a automatização gera mais valor?',
    idealSub: 'Instalação modular adaptada tanto a clubes privados como a campos municipais.',
    idealProfiles: [
      {
        id: 'clubes',
        title: 'Clubes de Padel',
        desc: 'Amplie horários de manhã cedo e noite sem aumentar turnos presenciais nem desperdício elétrico.',
        cta: 'Ver solução Clubes',
      },
      {
        id: 'administraciones',
        title: 'Administrações Públicas',
        desc: 'Abertura cidadã por PIN sem porteiro e controlo auditável de ocupação em campos municipais.',
        cta: 'Ver solução Administrações',
      },
      {
        id: 'escuelas',
        title: 'Academias e Escolas',
        desc: 'Acendimento programado segundo o horário letivo e acesso direto dos treinadores aos seus campos.',
        cta: 'Ver solução Escolas',
      },
    ],
    ctaEyebrow: 'Setmio Pro · Domótica e Acessos',
    ctaTitle: 'Automatize os seus campos diretamente a partir da agenda',
    ctaSubtitle:
      'Analisamos o seu quadro elétrico e definimos o esquema de relés e fechaduras PIN adaptado aos seus campos sem obras.',
  },
};

const FR_FEATURES: FeaturesCopy = {
  pageTitle: 'Modules Pro | Réservations, Domotique, Écoles & Paiements — Setmio Pro',
  modulePageSuffix: 'Modules Setmio Pro',
  notFoundPageTitle: 'Module introuvable | Modules Pro — Setmio Pro',
  breadcrumbFeatures: 'Modules Pro',
  backToProLabel: 'Retour à Setmio Pro',
  viewProPricingCta: 'Voir les tarifs Pro',
  heroEyebrow: 'Setmio Pro · Modules Pro',
  heroTitle: '9 modules connectés sous la marque de votre club ou organisation.',
  heroSubtitle:
    'Du planning multi-sites et paiements partagés à la domotique des terrains, à l’académie et à l’assistant IA. Une infrastructure évolutive adaptée à votre croissance.',
  filterAria: 'Filtrer les modules par domaine',
  categories: {
    all: 'Tous',
    operacion: 'Opérations & Terrains',
    escuela: 'École & Équipes',
    competicion: 'Compétitions & Tournois',
    ingresos: 'Revenus & Caisse',
    ia: 'IA & Marque Blanche',
  },
  viewDetail: 'Voir le détail',
  backToAll: 'Voir les 9 modules',
  advantageLabel: 'Module connecté',
  capabilitiesHeading: 'Capacités incluses',
  capabilitiesSub: 'Prêt à opérer dès le premier jour sur web et mobile.',
  workflowHeading: 'Flux opérationnel',
  profilesHeading: 'Profils les plus concernés',
  relatedHeading: 'Autres modules de l’écosystème',
  relatedCountTemplate: '{count} modules connectés',
  viewAllModules: 'Voir les 9 modules',
  prevRelatedAria: 'Précédent',
  nextRelatedAria: 'Suivant',
  ctaEyebrow: 'Setmio Pro · Abonnement modulaire avec accompagnement',
  ctaTitle: 'Activez ces modules sous votre propre marque',
  ctaCatalogSub:
    'Nous configurons votre plateforme en marque blanche avec migration assistée, domaine personnalisé et 0% de commission par terrain.',
  ctaModuleSub:
    'Intégrez ce module à votre quotidien avec déploiement guidé et reprise ordonnée de vos données.',
  ctaSecondary: 'Explorer la démo',
  notFoundEyebrow: 'Erreur 404 · Module indisponible',
  notFoundTitle: 'Le module demandé est introuvable.',
  notFoundDescPre: 'Le chemin ',
  notFoundDescPost: ' ne correspond à aucun des 9 modules actifs Setmio Pro.',
  notFoundBackHome: 'Retour à l’accueil',
  modules: {
    'cuadrante-reservas': {
      categoryLabel: 'Opérations & Terrains',
      title: 'Planning Intelligent & Réservations',
      breadcrumbTitle: 'Planning & Réservations',
      shortDesc: 'Agenda visuel multi-sites avec tarifs dynamiques, blocages rapides et règles dynamiques de réservation.',
      fullDesc: 'Moteur de réservation conçu pour éviter les chevauchements et alléger l’accueil. Tarifs configurables par créneau, durée, terrain et statut.',
      bullets: [
        'Tarifs heures creuses/pleines, carnets et remises membres ou résidents',
        'Matchs ouverts et remplacements rapides avant le début',
        'Vue unifiée multi-clubs pour groupes et complexes sportifs',
        'Délais de réservation et règles d’annulation automatisées',
      ],
      applicableProfiles: ['Clubs de Padel', 'Collectivités Publiques', 'Académies'],
      workflowNotes: [
        'Réservation web, mobile ou accueil synchronisée en temps réel',
        'Confirmation automatique avec code PIN et rappel avant match',
      ],
    },
    'escuela-academias': {
      categoryLabel: 'École & Équipes',
      title: 'Écoles, Cours & Évaluations',
      breadcrumbTitle: 'Écoles & Cours',
      shortDesc: 'Groupes par niveau et âge, pointage depuis le terrain, rattrapages et facturation récurrente.',
      fullDesc: 'Pilotez toute l’école sans tableurs : affectez terrains et coachs, gérez les rattrapages et automatisez les prélèvements mensuels ou trimestriels.',
      bullets: [
        'Places disponibles et listes d’attente par niveau technique',
        'Appel mobile des élèves en moins de 10 secondes',
        'Gestion automatique des absences et rattrapages',
        'Bilans périodiques pour les joueurs et les familles',
      ],
      applicableProfiles: ['Académies & Écoles', 'Coachs', 'Clubs de Padel'],
      workflowNotes: [
        'Lié au planning pour éviter tout conflit de terrain',
        'Prélèvements SEPA mensuels et reçus sans relance manuelle',
      ],
    },
    'torneos-ligas': {
      categoryLabel: 'Compétitions & Tournois',
      title: 'Tournois, Ligues & Circuits',
      breadcrumbTitle: 'Tournois & Ligues',
      shortDesc: 'Inscriptions en ligne, tableaux automatiques, consolantes, programmation et classements en direct.',
      fullDesc: 'Automatisez un tournoi amical de week-end comme un circuit fédéral multi-sites avec résultats en direct sur smartphone.',
      bullets: [
        'Tableaux éliminatoires, poules, américains et championnats',
        'Clôture automatique et respect des disponibilités horaires',
        'Feuilles d’arbitrage numériques et mise à jour des classements',
        'Contrôle automatique des licences et catégories',
      ],
      applicableProfiles: ['Fédérations', 'Clubs de Padel', 'Équipes'],
      workflowNotes: [
        'Inscription et paiement en ligne sur le site de l’organisateur',
        'Alertes automatiques de terrain et horaire à chaque tour',
      ],
    },
    'equipos-convocatorias': {
      categoryLabel: 'École & Équipes',
      title: 'Gestion d’Équipes & Compositions',
      breadcrumbTitle: 'Gestion d’Équipes',
      shortDesc: 'Effectifs, sondages de présence, paires optimales, caisse commune et statistiques.',
      fullDesc: 'Module dédié aux clubs engagés en championnat comme aux équipes indépendantes gérant directement leur saison.',
      bullets: [
        'Disponibilités par journée et notifications de convocation',
        'Création des paires selon côté (droite/revers) et classement',
        'Suivi des cotisations, tenues et partage des frais',
        'Statistiques collectives et bilan historique par paire',
      ],
      applicableProfiles: ['Équipes', 'Clubs de Padel', 'Fédérations'],
      workflowNotes: [
        'Opérationnel quel que soit le club où l’équipe joue à l’extérieur',
        'Connecté à l’espace joueur dans Setmio Player',
      ],
    },
    'pagos-divididos': {
      categoryLabel: 'Revenus & Caisse',
      title: 'Paiements Partagés, Porte-monnaie & SEPA',
      breadcrumbTitle: 'Paiements & Porte-monnaie',
      shortDesc: 'Paiement fractionné par joueur, porte-monnaie club bonifié et virement direct sur votre compte.',
      fullDesc: 'Sécurisez 100% du règlement avant le match sans intermédiaire retenant vos fonds. Carte, portefeuille interne et SEPA.',
      bullets: [
        'Division automatique du tarif entre les 4 joueurs',
        'Versement direct sur votre IBAN sans commission par terrain',
        'Carnets prépayés et recharges avec crédit bonus',
        'Prélèvements SEPA pour abonnements et école',
        'Conformité fiscale (dont Veri*factu en Espagne)',
        'Rapprochement bancaire et remboursements pluie ou annulation',
      ],
      applicableProfiles: ['Clubs de Padel', 'Académies', 'Collectivités'],
      workflowNotes: [
        'Zéro impayé en caisse à la fin du match',
        'Remboursements automatiques selon vos règles d’annulation',
      ],
    },
    'tpv-facturacion': {
      categoryLabel: 'Revenus & Caisse',
      title: 'Caisse Bar, Pro-Shop & Facturation',
      breadcrumbTitle: 'Caisse & Facturation',
      shortDesc: 'Caisse tactile, stock boutique pro-shop, test de raquettes et facturation certifiée.',
      fullDesc: 'Réunissez accueil, bar et boutique sur une caisse fluide capable d’imputer les consommations sur un terrain en cours.',
      bullets: [
        'Ajout express de boissons, balles ou grips sur la note du terrain',
        'Gestion de stock boutique et prêts/tests de raquettes',
        'Clôtures de caisse quotidiennes par mode de paiement et équipe',
        'Facturation conforme aux normes applicables',
      ],
      applicableProfiles: ['Clubs de Padel', 'Académies'],
      workflowNotes: [
        'Clôture unique unifiant terrains, école et restauration',
        'Export comptable prêt pour votre cabinet',
      ],
    },
    'asistente-ia': {
      categoryLabel: 'IA & Marque Blanche',
      title: 'Assistant IA Accueil & Réservations',
      breadcrumbTitle: 'Assistant IA',
      shortDesc: 'Support automatique sur web et WhatsApp pour consulter les créneaux libres à toute heure.',
      fullDesc: 'Réduisez appels et messages répétitifs grâce aux réponses instantanées sur tarifs, horaires, règlement et disponibilité.',
      bullets: [
        'Réponses fiables selon vos vrais tarifs et règles du club',
        'Connecté à votre WhatsApp officiel et widget web',
        'Transfert fluide vers l’accueil si une demande exige un humain',
        'Support multilingue automatique pour chaque joueur',
      ],
      applicableProfiles: ['Clubs de Padel', 'Académies', 'Collectivités'],
      workflowNotes: [
        'Paramétré avec les données réelles de chaque site',
        'Réactivité continue 24/7 sans coût d’astreinte',
      ],
    },
    'marca-blanca': {
      categoryLabel: 'IA & Marque Blanche',
      title: 'Marque Blanche & Domaine Propre',
      breadcrumbTitle: 'Marque Blanche',
      shortDesc: 'Site public, portail membres et domaine sécurisé sous votre identité, distinct de Setmio Player.',
      fullDesc: 'Toute la relation numérique s’affiche sous le nom de votre club, fédération ou ville, sans visibilité de concurrents.',
      bullets: [
        'Logo, palette de couleurs et visuels du club configurés pas à pas',
        'Nom de domaine personnalisé avec certificat HTTPS automatique',
        'Application installable sur mobile avec votre icône',
        'Personnalisation dédiée pour sites multiples',
      ],
      applicableProfiles: ['Tous les profils Setmio Pro'],
      workflowNotes: [
        'Activation de domaine vérifiée depuis votre espace d’administration',
        'Isolement strict des données pour chaque organisation',
      ],
    },
    'domotica-accesos': {
      categoryLabel: 'Opérations & Terrains',
      title: 'Domotique & Contrôle d’Accès',
      breadcrumbTitle: 'Domotique & Accès',
      shortDesc: 'Couche physique pour éclairage LED, serrures PIN et lecteurs QR synchronisés avec chaque réservation.',
      fullDesc: 'Exécute matériellement les réservations confirmées : allume les projecteurs LED, génère un code PIN temporaire et déverrouille les portes automatiquement.',
      bullets: [
        'Allumage et extinction LED calés sur l’horaire de réservation',
        'Serrures connectées et tourniquets à code PIN temporaire',
        'Lecteurs QR pour accès fluide depuis smartphone',
        'Compatible tableaux électriques standard et électriciens locaux',
      ],
      applicableProfiles: ['Clubs de Padel', 'Collectivités Publiques', 'Académies'],
      workflowNotes: [
        'Piloté directement par le module Planning & Réservations (01)',
        'Mémoire horaire locale en cas de coupure réseau ponctuelle',
      ],
    },
  },
  preview: {
    exampleLabel: 'Aperçu en conditions réelles',
    aiClubTitle: 'Club Pádel Norte · Assistant IA',
    aiClubSub: 'WhatsApp officiel & widget web · Marque blanche',
    aiWhatsappBadge: 'WhatsApp officiel · 24/7',
    aiUserMsg: 'Bonjour, avez-vous un terrain couvert disponible demain à 11h00 ?',
    aiAssistantReplyPre: 'Bonjour ! Demain à 11h00 nous avons le ',
    aiAssistantReplyCourt1: 'Terrain 2 Couvert',
    aiAssistantReplyAnd: ' et le ',
    aiAssistantReplyCourt2: 'Terrain 4 Panoramique',
    aiAssistantReplyPrice: '. Le tarif membre heures creuses est de 18,00 € (4,50 € par joueur en paiement partagé).',
    aiBtnBook: 'Réserver Terrain 2 · 11:00',
    aiBtnPeak: 'Voir tarifs pleins',
    aiTimestampNote: '10:22 · Réponse automatique liée au planning',
    aiConnectedHeading: 'Connecté au club',
    aiAvailTitle: 'Disponibilité en direct',
    aiAvailDesc: 'Vérifie terrains libres, éclairage et suppléments sans action manuelle.',
    aiHandoffTitle: 'Transfert à l’accueil',
    aiHandoffDesc: 'Si un membre demande un événement ou une facture spéciale, la conversation suit.',
    aiIdentityLabel: 'Identité du club',
    gridHeader: 'Planning multi-sites · Aujourd’hui',
    gridRateBadge: 'Tarif heures creuses / pleines actif',
    gridCourts: [
      {
        court: 'Terrain 1 · Indoor',
        slots: [
          { time: '18:00', status: 'Membre · Payé', type: 'booked' },
          { time: '19:30', status: 'Libre · 22 €', type: 'free' },
        ],
      },
      {
        court: 'Terrain 2 · Vitré',
        slots: [
          { time: '18:00', status: 'École Niveau 3', type: 'school' },
          { time: '19:30', status: 'Paiement partagé 4/4', type: 'booked' },
        ],
      },
      {
        court: 'Terrain 3 · Panoramique',
        slots: [
          { time: '18:00', status: 'Libre · 18 €', type: 'free' },
          { time: '19:30', status: 'Match ouvert 3/4', type: 'school' },
        ],
      },
    ],
    schoolHeader: 'Groupe Adulte Niveau 3 · Jeudi 18:30 · Terrain 4',
    schoolBadge: 'Prélèvement SEPA actif',
    schoolStudents: [
      { name: 'Laura Martínez', note: 'Présente aujourd’hui · Bandeja & lob', badge: 'Confirmée' },
      { name: 'Carlos Ruiz', note: 'Présent aujourd’hui · Cotisation à jour', badge: 'Confirmé' },
      { name: 'Sofía Gómez', note: 'Rattrapage créneau vendredi 19:00', badge: 'Rattrapage' },
    ],
    tournHeader: 'Open Printemps · 2e Catégorie · Quarts de finale',
    tournBadge: 'Feuille d’arbitrage en direct',
    tournMatches: [
      {
        court: 'Court Central · 19:00',
        pairA: 'Navarro / Vidal',
        pairB: 'Torres / Blanco',
        score: '6-4  6-3',
        state: 'Terminé · Qualifiés en demi-finale',
      },
      {
        court: 'Terrain 2 · 20:15',
        pairA: 'Ramos / Gil',
        pairB: 'Castro / León',
        score: '7-5  3-2',
        state: 'En cours · Classement mis à jour',
      },
    ],
    teamHeader: 'Équipe Alameda A · Convocation Journée 6',
    teamBadge: 'Composition publiée',
    teamPairs: [
      { label: 'Paire 1 · Rang 1', players: 'M. Prieto (Droite) + A. Soler (Revers)' },
      { label: 'Paire 2 · Rang 2', players: 'J. Mena (Droite) + D. Pardo (Revers)' },
      { label: 'Paire 3 · Rang 3', players: 'R. Cano (Droite) + L. Vera (Revers)' },
    ],
    payHeader: 'Réservation #4821 · Terrain 2 Vitré · 24,00 € total',
    payBadge: '0 € commission par terrain',
    payRows: [
      { player: 'Joueur 1 (Capitaine)', method: 'Carte · 6,00 €', paid: true, paidLabel: 'Versé sur IBAN', pendingLabel: 'À régler avant jeu' },
      { player: 'Joueur 2', method: 'Portefeuille club · 6,00 €', paid: true, paidLabel: 'Versé sur IBAN', pendingLabel: 'À régler avant jeu' },
      { player: 'Joueur 3', method: 'Carte · 6,00 €', paid: true, paidLabel: 'Versé sur IBAN', pendingLabel: 'À régler avant jeu' },
      { player: 'Joueur 4', method: 'Lien envoyé · 6,00 €', paid: false, paidLabel: 'Versé sur IBAN', pendingLabel: 'À régler avant jeu' },
    ],
    posHeader: 'Caisse Accueil · Note rapide Terrain 3',
    posBadge: 'Reçu fiscal · Clôture unifiée',
    posLines: [
      { item: '3x Eau minérale 500 ml', price: '4,50 €' },
      { item: '1x Tube de balles Pro', price: '6,50 €' },
      { item: '1x Test raquette Test Center', price: '5,00 €' },
    ],
    posTotalLabel: 'Total note du terrain',
    posNote: 'Ticket fiscal émis et rapproché dans la caisse de l’après-midi.',
    wlHeader: 'Domaine propre · https://resa.clubpadelalameda.fr',
    wlBadge: 'SSL + App installable',
    wlCard1Title: 'Site public sous votre domaine',
    wlCard1Desc: 'Vos joueurs réservent terrains, cours et carnets chez vous, sans annuaires concurrents.',
    wlCard2Title: 'Votre icône sur le mobile du joueur',
    wlCard2Desc: 'Le membre installe l’application directe du club avec votre logo, vos couleurs et l’accès PIN.',
  },
  domotica: {
    pageTitle: 'Domotique Terrains de Padel | Éclairage LED & Accès PIN — Setmio',
    breadcrumb: 'Domotique & Accès',
    heroEyebrow: 'Automatisation Terrains · Module 09',
    heroTitle: 'Éclairage LED et ouverture par PIN sans présence à l’accueil.',
    heroSubtitle:
      'Exécution physique reliée à chaque réservation confirmée : allumage automatique, accès autonome et maîtrise énergétique.',
    advantageExtra:
      'Exécute sur votre tableau électrique et vos serrures les commandes du planning sans clés ni interrupteurs manuels.',
    simTitle: 'Simulateur d’accès et d’éclairage',
    simSub: 'Testez la réaction du contrôleur lorsqu’un joueur saisit le code PIN de sa réservation.',
    simCourtLabel: 'Terrain 2 · Panoramique',
    simPinTitle: 'Code PIN temporaire actif',
    simPinSub: 'Valable 10 min avant et 10 min après le créneau réservé.',
    simLedTitle: 'Projecteurs LED du terrain',
    simLedOn: 'ALLUMÉS',
    simLedOff: 'ÉTEINTS',
    simBookingActive: 'Réservation validée · Lumière et porte actives',
    simBookingPending: 'En attente de validation d’accès',
    simInputLabel: 'Saisissez le code PIN de test',
    simSubmit: 'Valider l’accès',
    simReset: 'Réinitialiser',
    simSuccessMsg: 'Accès autorisé. Porte déverrouillée et éclairage LED allumé.',
    simErrorMsg: 'PIN incorrect. Saisissez 4829# pour simuler une réservation confirmée.',
    simFootnote: 'Mémoire horaire locale incluse : fonctionne même lors de brèves coupures réseau.',
    catalogEyebrow: 'Matériel compatible',
    catalogTitle: 'Équipement synchronisé avec vos réservations.',
    catalogSubtitle: 'Installation propre sur tableaux électriques standard avec votre électricien local.',
    filterAria: 'Filtrer l’automatisation',
    filters: {
      all: 'Tout le matériel',
      energy: 'Éclairage & Énergie',
      access: 'Contrôle d’Accès',
      media: 'Terrains & Écrans',
    },
    items: {
      'iluminacion-led': {
        categoryLabel: 'Éclairage & Énergie',
        title: 'Pilotage d’Éclairage LED par Terrain',
        desc: 'Allumage et extinction synchronisés automatiquement avec chaque réservation, cours ou tournoi.',
        specs: [
          'Allumage de courtoisie 5 minutes avant le match',
          'Extinction différée configurable pour quitter en sécurité',
          'Mémoire horaire locale résiliente aux micro-coupures',
          'Activation manuelle ponctuelle depuis l’accueil',
        ],
        benefit: 'Évite les terrains éclairés à vide',
      },
      'accesos-pin': {
        categoryLabel: 'Contrôle d’Accès',
        title: 'Serrures & Tourniquets à PIN Dynamique',
        desc: 'Chaque joueur reçoit un code unique actif uniquement sur son créneau réservé.',
        specs: [
          'Génération automatique dès confirmation ou paiement partagé',
          'Fenêtre stricte d’entrée anticipée et de sortie',
          'Compatible portes vitrées, portails et tourniquets',
          'Journal d’accès auditable pour clubs et mairies',
        ],
        benefit: 'Gestion autonome sans remise de clés',
      },
      'climatizacion-indoor': {
        categoryLabel: 'Éclairage & Énergie',
        title: 'Climatisation & Déshumidification Indoor',
        desc: 'Programmation intelligente du traitement d’air selon l’occupation réelle des pistes.',
        specs: [
          'Démarrage indexé sur le taux d’occupation du créneau',
          'Arrêt automatique après la dernière réservation du jour',
          'Prévention de la condensation sur vitres et gazon',
          'Pilotage par zones de terrains ou vestiaires',
        ],
        benefit: 'Efficacité thermique en complexe indoor',
      },
      'lectura-qr': {
        categoryLabel: 'Contrôle d’Accès',
        title: 'Lecteurs QR & Accès depuis Mobile',
        desc: 'Validation instantanée à l’entrée avec le pass de réservation sur smartphone.',
        specs: [
          'Lecture optique rapide sans application supplémentaire',
          'Contrôle des carnets membres et réservations confirmées',
          'Règles distinctes pour abonnés, visiteurs ou élèves',
          'Synchronisation directe avec votre planning',
        ],
        benefit: 'Entrée fluide sans file aux heures de pointe',
      },
      'grabacion-puntos': {
        categoryLabel: 'Terrains & Écrans',
        title: 'Caméras Replay & Tableaux de Score',
        desc: 'Bouton sur le terrain ou dans l’app pour sauvegarder les meilleurs points et afficher le score.',
        specs: [
          'Démarrage et arrêt calés sur l’horaire du match réservé',
          'Téléchargement direct de la vidéo pour les participants',
          'Score affiché à l’écran synchronisé depuis mobile',
          'Aucun enregistrement hors créneau autorisé',
        ],
        benefit: 'Valeur ajoutée premium pour vos membres',
      },
      'pantallas-sede': {
        categoryLabel: 'Terrains & Écrans',
        title: 'Écrans d’Information en Club-House',
        desc: 'Écrans d’accueil affichant prochains terrains, matchs ouverts et tableaux de tournois.',
        specs: [
          'Actualisation automatique de l’ordre de jeu',
          'Vue claire pour tournois et ligues du week-end',
          'Modes jour et nuit assortis à votre identité',
          'Compatible tout navigateur Smart TV ou moniteur',
        ],
        benefit: 'Orientation immédiate dans votre club',
      },
    },
    workflowEyebrow: 'Séquence sur site',
    workflowTitle: 'De la réservation confirmée à la lumière automatique.',
    workflowSteps: [
      {
        number: '01',
        title: 'Confirmation au planning',
        desc: 'Le module 01 valide une réservation, un cours ou un match de tournoi avec terrain et horaire exacts.',
      },
      {
        number: '02',
        title: 'Émission du PIN ou pass QR',
        desc: 'Un code temporaire unique est généré instantanément pour les accès autorisés.',
      },
      {
        number: '03',
        title: 'Allumage LED automatique',
        desc: 'Le relais électrique active l’éclairage du terrain quelques minutes avant le début.',
      },
      {
        number: '04',
        title: 'Extinction & journalisation',
        desc: 'Une fois le créneau et la tolérance écoulés, la lumière s’éteint et l’historique est enregistré.',
      },
    ],
    idealEyebrow: 'Cas d’usage directs',
    idealTitle: 'Où l’automatisation apporte-t-elle le plus de valeur ?',
    idealSub: 'Déploiement modulaire adapté aux clubs privés comme aux terrains municipaux.',
    idealProfiles: [
      {
        id: 'clubes',
        title: 'Clubs de Padel',
        desc: 'Ouvrez tôt le matin et tard le soir sans coûts d’accueil ni gaspillage d’électricité.',
        cta: 'Voir solution Clubs',
      },
      {
        id: 'administraciones',
        title: 'Collectivités Publiques',
        desc: 'Accès autonome des citoyens par PIN avec suivi auditable des créneaux municipaux.',
        cta: 'Voir solution Collectivités',
      },
      {
        id: 'escuelas',
        title: 'Académies & Écoles',
        desc: 'Éclairage calé sur les cours et accès direct des coachs aux terrains assignés.',
        cta: 'Voir solution Écoles',
      },
    ],
    ctaEyebrow: 'Setmio Pro · Domotique & Accès',
    ctaTitle: 'Automatisez vos terrains directement depuis votre planning',
    ctaSubtitle:
      'Nous étudions votre tableau électrique et préparons le schéma relais et serrures PIN sans gros œuvre.',
  },
};

const DE_FEATURES: FeaturesCopy = {
  pageTitle: 'Pro-Module | Buchungen, Smart Courts, Akademie & Zahlung — Setmio Pro',
  modulePageSuffix: 'Setmio Pro Module',
  notFoundPageTitle: 'Modul nicht gefunden | Pro-Module — Setmio Pro',
  breadcrumbFeatures: 'Pro-Module',
  backToProLabel: 'Zurück zu Setmio Pro',
  viewProPricingCta: 'Pro-Preise ansehen',
  heroEyebrow: 'Setmio Pro · Pro-Module',
  heroTitle: '9 vernetzte Module unter der Marke Ihres Clubs.',
  heroSubtitle:
    'Von Multi-Standort-Kalendern und geteilten Zahlungen bis zu LED-Lichtsteuerung, Akademie-Planung und KI-Assistent.',
  filterAria: 'Module nach Bereich filtern',
  categories: {
    all: 'Alle',
    operacion: 'Betrieb & Plätze',
    escuela: 'Akademie & Teams',
    competicion: 'Turniere & Ligen',
    ingresos: 'Umsatz & Kasse',
    ia: 'KI & White-Label',
  },
  viewDetail: 'Details ansehen',
  backToAll: 'Alle 9 Module ansehen',
  advantageLabel: 'Vernetztes Modul',
  capabilitiesHeading: 'Enthaltene Funktionen',
  capabilitiesSub: 'Vom ersten Tag an im Web und mobil einsatzbereit.',
  workflowHeading: 'Betriebsablauf',
  profilesHeading: 'Ideal geeignet für',
  relatedHeading: 'Weitere Module im Ökosystem',
  relatedCountTemplate: '{count} vernetzte Module',
  viewAllModules: 'Alle 9 Module ansehen',
  prevRelatedAria: 'Zurück',
  nextRelatedAria: 'Weiter',
  ctaEyebrow: 'Setmio Pro · Modulares Abo mit Begleitung',
  ctaTitle: 'Aktivieren Sie diese Module unter Ihrer eigenen Marke',
  ctaCatalogSub:
    'Wir richten Ihre White-Label-Umgebung mit begleiteter Migration, eigener Domain und 0% Platzgebühr ein.',
  ctaModuleSub:
    'Integrieren Sie dieses Modul mit geführter Einrichtung und sauberer Datenübernahme in Ihren Alltag.',
  ctaSecondary: 'Demo entdecken',
  notFoundEyebrow: 'Fehler 404 · Modul nicht verfügbar',
  notFoundTitle: 'Das angeforderte Modul wurde nicht gefunden.',
  notFoundDescPre: 'Der Pfad ',
  notFoundDescPost: ' gehört zu keinem der 9 aktiven Setmio Pro Module.',
  notFoundBackHome: 'Zurück zur Startseite',
  modules: {
    'cuadrante-reservas': {
      categoryLabel: 'Betrieb & Plätze',
      title: 'Intelligenter Belegungsplan & Buchung',
      breadcrumbTitle: 'Kalender & Buchung',
      shortDesc: 'Multi-Standort-Belegungsplan mit dynamischen Preisen, Sperren und dynamischen Buchungsregeln.',
      fullDesc: 'Buchungssystem gegen Doppelbelegungen mit Tarifen nach Uhrzeit, Dauer, Platztyp und Mitgliedschaft.',
      bullets: [
        'Neben-/Hauptzeitpreise, Zeitfenster-Pakete und Mitgliederrabatte',
        'Offene Spiele und schnelle Ersatzsuche vor Spielbeginn',
        'Standortübergreifende Übersicht für Ketten und Anlagen',
        'Konfigurierbare Vorlauf- und Stornierungsregeln',
      ],
      applicableProfiles: ['Padel-Clubs', 'Kommunen', 'Akademien'],
      workflowNotes: [
        'Web-, App- und Empfangsbuchungen in Echtzeit synchron',
        'Automatische Bestätigung mit Zutritts-PIN und Erinnerung',
      ],
    },
    'escuela-academias': {
      categoryLabel: 'Akademie & Teams',
      title: 'Akademie, Kurse & Bewertungen',
      breadcrumbTitle: 'Akademie & Kurse',
      shortDesc: 'Leistungs- und Altersgruppen, mobile Anwesenheit auf dem Platz, Nachholtermine und SEPA.',
      fullDesc: 'Planen Sie Training ohne Tabellen: Plätze und Trainer zuweisen, Nachholstunden regeln und Beiträge automatisieren.',
      bullets: [
        'Freie Plätze und Wartelisten nach Spielstärke',
        'Mobile Anwesenheitserfassung in unter 10 Sekunden',
        'Automatische Abmeldungen und Nachholbuchung',
        'Regelmäßige Fortschrittsberichte für Schüler und Eltern',
      ],
      applicableProfiles: ['Akademien & Schulen', 'Trainer', 'Padel-Clubs'],
      workflowNotes: [
        'Direkt mit dem Platzkalender verknüpft gegen Überschneidungen',
        'Monatliche SEPA-Einzüge und Belege vollautomatisch',
      ],
    },
    'torneos-ligas': {
      categoryLabel: 'Turniere & Ligen',
      title: 'Turniere, Ligen & Serien',
      breadcrumbTitle: 'Turniere & Ligen',
      shortDesc: 'Online-Anmeldung, automatische Tableaus, Trostrunde, Spielplan und Live-Ranglisten.',
      fullDesc: 'Vom Wochenend-Americano bis zum Verbandsturnier an mehreren Standorten mit mobilen Live-Ergebnissen.',
      bullets: [
        'K.O.-System, Gruppenphasen, Americano und Ligaspieltage',
        'Automatischer Meldeschluss und Zeitfenster-Prüfung',
        'Digitale Spielberichte und sofortige Ranglistenpunkte',
        'Lizenz- und Kategorienprüfung bei der Anmeldung',
      ],
      applicableProfiles: ['Verbände', 'Padel-Clubs', 'Teams'],
      workflowNotes: [
        'Anmeldung und Zahlung pro Paar oder Team direkt auf Ihrer Seite',
        'Automatische Platz- und Zeitinfos pro Runde',
      ],
    },
    'equipos-convocatorias': {
      categoryLabel: 'Akademie & Teams',
      title: 'Teamkader & Aufstellungen',
      breadcrumbTitle: 'Team-Management',
      shortDesc: 'Kader, Verfügbarkeitsabfragen, Paarungsplaner, Teamkasse und Saisonstatistiken.',
      fullDesc: 'Für Vereinsmannschaften sowie unabhängige Liga-Teams mit eigener Saisonverwaltung.',
      bullets: [
        'Spieltags-Verfügbarkeit und automatische Aufgebote',
        'Paarungs-Builder nach Vorhand/Rückhand und Ranking',
        'Verwaltung von Ligagebühren, Trikots und Kostenteilung',
        'Teamstatistiken und Bilanz pro Doppel',
      ],
      applicableProfiles: ['Teams', 'Padel-Clubs', 'Verbände'],
      workflowNotes: [
        'Funktioniert unabhängig vom Austragungsort des Spiels',
        'Mit der Spieleransicht in Setmio Player verbunden',
      ],
    },
    'pagos-divididos': {
      categoryLabel: 'Umsatz & Kasse',
      title: 'Geteilte Zahlung, Guthaben & SEPA',
      breadcrumbTitle: 'Zahlung & Wallet',
      shortDesc: 'Anteilige Zahlung pro Spieler, Club-Guthaben mit Bonus und direkte IBAN-Auszahlung.',
      fullDesc: 'Sichert 100% Zahlungseingang vor Spielbeginn direkt auf Ihr Bankkonto bei 0% Platzgebühr.',
      bullets: [
        'Automatische Aufteilung auf alle 4 Spieler',
        'Direktauszahlung auf Ihr IBAN-Konto ohne Plattformprovision',
        'Prepaid-Karten und aufgeladenes Guthaben mit Bonus',
        'SEPA-Lastschriften für Abos und Akademie',
        'Steuerkonforme Belege und automatische Regen-Erstattung',
        'Volle Abwicklung per Karte, Wallet oder Überweisung',
      ],
      applicableProfiles: ['Padel-Clubs', 'Akademien', 'Kommunen'],
      workflowNotes: [
        'Keine offenen Barbeträge mehr an der Rezeption',
        'Automatische Erstattung bei fristgerechter Stornierung',
      ],
    },
    'tpv-facturacion': {
      categoryLabel: 'Umsatz & Kasse',
      title: 'Gastronomie-Kasse, Pro-Shop & Abrechnung',
      breadcrumbTitle: 'Kasse & Abrechnung',
      shortDesc: 'Touch-Kasse, Shop-Lagerbestand, Testschläger-Verleih und rechtskonforme Kassenabschlüsse.',
      fullDesc: 'Vereint Empfang, Bar und Pro-Shop inklusive schneller Buchung direkt auf aktive Plätze.',
      bullets: [
        'Drinks, Bälle und Grips in zwei Klicks auf das Platzkonto',
        'Lagerbestand und Verleih von Testschlägern',
        'Tagesabschlüsse nach Zahlungsart und Schicht',
        'Saubere Finanzdaten für Ihre Buchhaltung',
      ],
      applicableProfiles: ['Padel-Clubs', 'Akademien'],
      workflowNotes: [
        'Einheitlicher Tagesabschluss für Plätze, Schule und Bar',
        'Strukturierter Export für Ihren Steuerberater',
      ],
    },
    'asistente-ia': {
      categoryLabel: 'KI & White-Label',
      title: 'KI-Assistent für Service & Buchung',
      breadcrumbTitle: 'KI-Assistent',
      shortDesc: 'Automatischer Web- und WhatsApp-Service für freie Zeiten, Preise und Clubfragen rund um die Uhr.',
      fullDesc: 'Entlastet Rezeption und Telefon durch präzise Sofortantworten auf Basis Ihrer aktuellen Clubregeln.',
      bullets: [
        'Sofortige Auskunft zu Preisen, Zeiten und Platzverfügbarkeit',
        'Integriert in WhatsApp und das Web-Widget Ihrer Website',
        'Gezielte Übergabe an Mitarbeiter bei Sonderfällen',
        'Automatische Mehrsprachigkeit für jeden Spieler',
      ],
      applicableProfiles: ['Padel-Clubs', 'Akademien', 'Kommunen'],
      workflowNotes: [
        'Trainiert auf den Tarifdaten jedes Standorts',
        '24/7 Erreichbarkeit ohne zusätzliches Personal',
      ],
    },
    'marca-blanca': {
      categoryLabel: 'KI & White-Label',
      title: 'White-Label & Eigene Domain',
      breadcrumbTitle: 'White-Label',
      shortDesc: 'Eigene Website, Mitgliederportal und HTTPS-Domain unter Ihrer Marke, getrennt von Setmio Player.',
      fullDesc: 'Ihr gesamter digitaler Auftritt läuft unter Ihrem Namen ohne Wettbewerber oder fremde Portale.',
      bullets: [
        'Logo, Markenfarben und eigene Bilder geführt eingerichtet',
        'Eigene Domain mit automatischem SSL-Zertifikat',
        'Installierbare Web-App mit Ihrem Logo am Smartphone',
        'Unabhängige Gestaltung pro Standort',
      ],
      applicableProfiles: ['Alle Setmio Pro Profile'],
      workflowNotes: [
        'Domain-Verifizierung direkt im Admin-Dashboard',
        'Strikte Datentrennung pro Organisation',
      ],
    },
    'domotica-accesos': {
      categoryLabel: 'Betrieb & Plätze',
      title: 'Domotik & Zutrittskontrolle',
      breadcrumbTitle: 'Domotik & Zutritt',
      shortDesc: 'Physische Steuerung für LED-Flutlicht, PIN-Schlösser und QR-Leser synchron zu jeder Buchung.',
      fullDesc: 'Verwandelt Buchungen in physische Aktionen: schaltet LED-Flutlicht ein, vergibt temporäre PIN-Codes und öffnet Türen automatisch.',
      bullets: [
        'LED-Schaltung synchron zu jeder gebuchten Zeit',
        'Elektronische Türschlösser mit zeitlich begrenztem PIN',
        'QR-Scanner für schnellen Mobile-Zutritt ohne Wartezeit',
        'Kompatibel mit Standard-Schaltschränken und lokalem Elektriker',
      ],
      applicableProfiles: ['Padel-Clubs', 'Kommunen', 'Akademien'],
      workflowNotes: [
        'Direkt ausgelöst durch den Buchungskalender (01)',
        'Lokaler Zeitplanspeicher schützt bei Internetausfällen',
      ],
    },
  },
  preview: {
    exampleLabel: 'Praxisvorschau',
    aiClubTitle: 'Club Pádel Norte · KI-Assistent',
    aiClubSub: 'Offizielles WhatsApp & Web-Widget · White-Label',
    aiWhatsappBadge: 'Offizielles WhatsApp · 24/7 Service',
    aiUserMsg: 'Guten Morgen, habt ihr morgen um 11:00 Uhr noch einen Hallenplatz frei?',
    aiAssistantReplyPre: 'Guten Morgen! Morgen um 11:00 Uhr sind noch ',
    aiAssistantReplyCourt1: 'Hallenplatz 2',
    aiAssistantReplyAnd: ' und ',
    aiAssistantReplyCourt2: 'Panorama-Platz 4',
    aiAssistantReplyPrice: ' frei. Der Mitgliedstarif in der Nebenzeit beträgt 18,00 € (4,50 € pro Spieler bei geteilter Zahlung).',
    aiBtnBook: 'Platz 2 · 11:00 buchen',
    aiBtnPeak: 'Hauptzeiten ansehen',
    aiTimestampNote: '10:22 · Automatische Antwort aus dem Club-Kalender',
    aiConnectedHeading: 'Mit dem Club verbunden',
    aiAvailTitle: 'Echtzeit-Verfügbarkeit',
    aiAvailDesc: 'Prüft freie Plätze, Lichtregeln und Extras völlig automatisch.',
    aiHandoffTitle: 'Übergabe an Rezeption',
    aiHandoffDesc: 'Bei Sonderwünschen wie Firmenevents oder Rechnungen wird der Verlauf sauber übergeben.',
    aiIdentityLabel: 'Club-Identität',
    gridHeader: 'Multi-Standort-Plan · Heute',
    gridRateBadge: 'Neben- / Hauptzeit aktiv',
    gridCourts: [
      {
        court: 'Platz 1 · Indoor',
        slots: [
          { time: '18:00', status: 'Mitglied · Bezahlt', type: 'booked' },
          { time: '19:30', status: 'Frei · 22 €', type: 'free' },
        ],
      },
      {
        court: 'Platz 2 · Glas',
        slots: [
          { time: '18:00', status: 'Akademie Level 3', type: 'school' },
          { time: '19:30', status: 'Geteilt bezahlt 4/4', type: 'booked' },
        ],
      },
      {
        court: 'Platz 3 · Panorama',
        slots: [
          { time: '18:00', status: 'Frei · 18 €', type: 'free' },
          { time: '19:30', status: 'Offenes Spiel 3/4', type: 'school' },
        ],
      },
    ],
    schoolHeader: 'Erwachsenen-Gruppe Level 3 · Do 18:30 · Platz 4',
    schoolBadge: 'SEPA-Lastschrift aktiv',
    schoolStudents: [
      { name: 'Laura Martínez', note: 'Heute anwesend · Bandeja & Lob', badge: 'Bestätigt' },
      { name: 'Carlos Ruiz', note: 'Heute anwesend · Beitrag bezahlt', badge: 'Bestätigt' },
      { name: 'Sofía Gómez', note: 'Nachholtermin Fr 19:00', badge: 'Nachholen' },
    ],
    tournHeader: 'Frühjahrs-Open · 2. Kategorie · Viertelfinale',
    tournBadge: 'Live-Spielbericht',
    tournMatches: [
      {
        court: 'Center Court · 19:00',
        pairA: 'Navarro / Vidal',
        pairB: 'Torres / Blanco',
        score: '6-4  6-3',
        state: 'Beendet · Halbfinale erreicht',
      },
      {
        court: 'Platz 2 · 20:15',
        pairA: 'Ramos / Gil',
        pairB: 'Castro / León',
        score: '7-5  3-2',
        state: 'Live · Ranking aktualisiert danach',
      },
    ],
    teamHeader: 'Team Alameda A · Aufgebot Spieltag 6',
    teamBadge: 'Aufstellung veröffentlicht',
    teamPairs: [
      { label: 'Doppel 1 · Rang 1', players: 'M. Prieto (Vorhand) + A. Soler (Rückhand)' },
      { label: 'Doppel 2 · Rang 2', players: 'J. Mena (Vorhand) + D. Pardo (Rückhand)' },
      { label: 'Doppel 3 · Rang 3', players: 'R. Cano (Vorhand) + L. Vera (Rückhand)' },
    ],
    payHeader: 'Buchung #4821 · Platz 2 Glas · 24,00 € gesamt',
    payBadge: '0 € Platzgebühr',
    payRows: [
      { player: 'Spieler 1 (Buchender)', method: 'Karte · 6,00 €', paid: true, paidLabel: 'Auf IBAN gebucht', pendingLabel: 'Vor Zutritt fällig' },
      { player: 'Spieler 2', method: 'Club-Wallet · 6,00 €', paid: true, paidLabel: 'Auf IBAN gebucht', pendingLabel: 'Vor Zutritt fällig' },
      { player: 'Spieler 3', method: 'Karte · 6,00 €', paid: true, paidLabel: 'Auf IBAN gebucht', pendingLabel: 'Vor Zutritt fällig' },
      { player: 'Spieler 4', method: 'Link gesendet · 6,00 €', paid: false, paidLabel: 'Auf IBAN gebucht', pendingLabel: 'Vor Zutritt fällig' },
    ],
    posHeader: 'Empfangs-Kasse · Schnellbuchung Platz 3',
    posBadge: 'Beleg · Einheitlicher Tagesabschluss',
    posLines: [
      { item: '3x Mineralwasser 500 ml', price: '4,50 €' },
      { item: '1x Dose Pro-Bälle', price: '6,50 €' },
      { item: '1x Testschläger Test Center', price: '5,00 €' },
    ],
    posTotalLabel: 'Gesamt Platzkonto',
    posNote: 'Kassenbon erstellt und in der Nachmittagsschicht verbucht.',
    wlHeader: 'Eigene Domain · https://buchen.alamedapadel.de',
    wlBadge: 'SSL + Installierbare App',
    wlCard1Title: 'Öffentliche Website unter eigener Domain',
    wlCard1Desc: 'Ihre Spieler buchen Plätze, Kurse und Pakete direkt bei Ihnen ohne fremde Portale.',
    wlCard2Title: 'Ihr Icon auf dem Smartphone der Mitglieder',
    wlCard2Desc: 'Mitglieder installieren Ihre direkte Club-App mit Logo, Markenfarben und PIN-Zutritt.',
  },
  domotica: {
    pageTitle: 'Smart Padel Courts | LED-Licht & PIN-Zutritt — Setmio',
    breadcrumb: 'Domotik & Zutritt',
    heroEyebrow: 'Platzautomatisierung · Modul 09',
    heroTitle: 'LED-Licht und PIN-Zutritt ganz ohne Rezeptionspersonal.',
    heroSubtitle:
      'Physische Steuerung direkt verknüpft mit jeder Buchung: geplantes Flutlicht, autonomer Zugang und Energiekontrolle.',
    advantageExtra:
      'Führt Licht- und Türbefehle direkt aus dem Buchungskalender aus – ganz ohne physische Schlüssel.',
    simTitle: 'Zutritts- und Lichtsimulator',
    simSub: 'Testen Sie, wie der Controller reagiert, wenn ein Spieler seinen Buchungs-PIN eingibt.',
    simCourtLabel: 'Platz 2 · Panorama',
    simPinTitle: 'Aktiver temporärer PIN',
    simPinSub: 'Gültig 10 Min. vor bis 10 Min. nach der gebuchten Spielzeit.',
    simLedTitle: 'LED-Flutlicht am Platz',
    simLedOn: 'EINGESCHALTET',
    simLedOff: 'AUSGESCHALTET',
    simBookingActive: 'Buchung bestätigt · Licht und Tür aktiv',
    simBookingPending: 'Wartet auf Zutrittsprüfung',
    simInputLabel: 'Test-PIN eingeben',
    simSubmit: 'Zutritt prüfen',
    simReset: 'Zurücksetzen',
    simSuccessMsg: 'Zutritt gewährt. Tür entriegelt und LED-Flutlicht eingeschaltet.',
    simErrorMsg: 'Ungültiger PIN. Geben Sie 4829# ein, um eine bestätigte Buchung zu testen.',
    simFootnote: 'Lokaler Zeitplanspeicher integriert: läuft auch bei kurzen Internetausfällen weiter.',
    catalogEyebrow: 'Kompatible Hardware',
    catalogTitle: 'Hardware synchron zu Ihren Buchungen.',
    catalogSubtitle: 'Saubere Integration in Standard-Schaltschränke durch Ihren lokalen Elektriker.',
    filterAria: 'Automatisierung filtern',
    filters: {
      all: 'Alle Hardware',
      energy: 'Licht & Energie',
      access: 'Zutrittskontrolle',
      media: 'Plätze & Displays',
    },
    items: {
      'iluminacion-led': {
        categoryLabel: 'Licht & Energie',
        title: 'LED-Platzbeleuchtung pro Court',
        desc: 'Automatisches Ein- und Ausschalten passend zu jeder bestätigten Buchung, Kursstunde oder Turnierrunde.',
        specs: [
          'Komfort-Einschaltung 5 Minuten vor Spielbeginn',
          'Konfigurierbare Nachlaufzeit für sicheren Ausgang',
          'Lokaler Zeitspeicher schützt bei kurzen Netzausfällen',
          'Manuelle Schaltung jederzeit direkt am Empfang möglich',
        ],
        benefit: 'Keine beleuchteten Leerstände mehr',
      },
      'accesos-pin': {
        categoryLabel: 'Zutrittskontrolle',
        title: 'Dynamische PIN-Schlösser & Drehkreuze',
        desc: 'Jeder Spieler erhält einen eindeutigen Code, der exakt im gebuchten Zeitfenster gültig ist.',
        specs: [
          'Automatische Erstellung bei Buchung oder geteilter Zahlung',
          'Strikte Zugangs- und Ausgangstoleranz',
          'Kompatibel mit Glastüren, Toren und Drehkreuzen',
          'Lückenloses Zutrittsprotokoll für Clubs und Kommunen',
        ],
        benefit: 'Autonomer Betrieb ohne Schlüsselübergabe',
      },
      'climatizacion-indoor': {
        categoryLabel: 'Licht & Energie',
        title: 'Hallenklima & Entfeuchtung',
        desc: 'Intelligente Steuerung von Lüftung und Heizung nach realer Hallenauslastung.',
        specs: [
          'Start gekoppelt an den Belegungsgrad je Zeitfenster',
          'Automatische Abschaltung nach der letzten Tagesbuchung',
          'Schutz vor Kondenswasser auf Glas und Kunstrasen',
          'Zonenregelung für Courts und Umkleiden',
        ],
        benefit: 'Hohe Energieeffizienz in Indoor-Hallen',
      },
      'lectura-qr': {
        categoryLabel: 'Zutrittskontrolle',
        title: 'QR-Scanner & Smartphone-Zutritt',
        desc: 'Sofortige Prüfung am Eingang mit dem Buchungspass direkt auf dem Handy.',
        specs: [
          'Schneller Scan ohne zusätzliche App-Installation',
          'Prüfung von Mitgliedspässen und Einzelbuchungen',
          'Unterschiedliche Zutrittsregeln für Mitglieder, Gäste und Schüler',
          'Echtzeit-Abgleich mit dem Clubkalender',
        ],
        benefit: 'Schneller Einlass ohne Warteschlangen',
      },
      'grabacion-puntos': {
        categoryLabel: 'Plätze & Displays',
        title: 'Replay-Kameras & Live-Spielstand',
        desc: 'Knopf am Platz oder in der App für Video-Highlights und digitale Anzeige.',
        specs: [
          'Aufnahmestart und -stopp exakt im gebuchten Spielzeitraum',
          'Direkter Videodownload für die teilnehmenden Spieler',
          'Live-Scoreboard am Platz per Smartphone steuerbar',
          'Keine Aufnahmen außerhalb autorisierter Zeiten',
        ],
        benefit: 'Starkes Mehrwert-Feature für Mitglieder',
      },
      'pantallas-sede': {
        categoryLabel: 'Plätze & Displays',
        title: 'Club-Info-Displays im Foyer',
        desc: 'Bildschirme am Empfang zeigen nächste Spiele, offene Matches und Turnierbäume.',
        specs: [
          'Automatische Aktualisierung der Platzbelegung',
          'Übersichtlicher Spielplan für Wochenend-Turniere',
          'Tag- und Nachtmodus passend zu Ihrer Marke',
          'Läuft in jedem Smart-TV-Browser oder Monitor',
        ],
        benefit: 'Sofortige Orientierung auf der Anlage',
      },
    },
    workflowEyebrow: 'Ablauf vor Ort',
    workflowTitle: 'Von der Buchung zum automatischen Flutlicht.',
    workflowSteps: [
      {
        number: '01',
        title: 'Bestätigung im Kalender',
        desc: 'Modul 01 bestätigt eine Buchung, Trainingsstunde oder Turnierpartie mit Datum, Platz und Zeit.',
      },
      {
        number: '02',
        title: 'Ausgabe von PIN oder QR',
        desc: 'Sofort entsteht ein zeitlich begrenzter Zugangscode für die freigegebenen Türen.',
      },
      {
        number: '03',
        title: 'Automatisches LED-Licht',
        desc: 'Das Relais schaltet die Beleuchtung wenige Minuten vor Beginn automatisch ein.',
      },
      {
        number: '04',
        title: 'Abschaltung & Protokoll',
        desc: 'Nach Ende plus Kulanzzeit schaltet das Licht ab und alle Zutritte bleiben dokumentiert.',
      },
    ],
    idealEyebrow: 'Direkter Einsatz',
    idealTitle: 'Wo bringt Automatisierung den größten Nutzen?',
    idealSub: 'Modulare Installation passend für private Clubs wie auch kommunale Anlagen.',
    idealProfiles: [
      {
        id: 'clubes',
        title: 'Padel-Clubs',
        desc: 'Erweitern Sie Früh- und Spätzeiten ohne extra Empfangsschichten oder Stromverschwendung.',
        cta: 'Lösung für Clubs ansehen',
      },
      {
        id: 'administraciones',
        title: 'Kommunen & Behörden',
        desc: 'Bürgerzugang per PIN ohne Hausmeister mit nachvollziehbarer Auslastungsstatistik.',
        cta: 'Lösung für Kommunen ansehen',
      },
      {
        id: 'escuelas',
        title: 'Akademien & Schulen',
        desc: 'Licht geschaltet nach Stundenplan und direkter Trainerzugang zu den eigenen Plätzen.',
        cta: 'Lösung für Akademien ansehen',
      },
    ],
    ctaEyebrow: 'Setmio Pro · Domotik & Zutritt',
    ctaTitle: 'Automatisieren Sie Ihre Plätze direkt über den Kalender',
    ctaSubtitle:
      'Wir prüfen Ihren Schaltschrank und erstellen den Plan für Relais und PIN-Schlösser ohne baulichen Aufwand.',
  },
};

const IT_FEATURES: FeaturesCopy = {
  pageTitle: 'Moduli Pro | Prenotazioni, Domotica, Scuole e Pagamenti — Setmio Pro',
  modulePageSuffix: 'Moduli Setmio Pro',
  notFoundPageTitle: 'Modulo non trovato | Moduli Pro — Setmio Pro',
  breadcrumbFeatures: 'Moduli Pro',
  backToProLabel: 'Torna a Setmio Pro',
  viewProPricingCta: 'Vedi prezzi Pro',
  heroEyebrow: 'Setmio Pro · Moduli Pro',
  heroTitle: '9 moduli connessi sotto il marchio del tuo club o ente.',
  heroSubtitle:
    'Dall’agenda multisede e pagamenti divisi fino alla domotica dei campi, accademia e assistente IA.',
  filterAria: 'Filtra moduli per area',
  categories: {
    all: 'Tutti',
    operacion: 'Operatività e Campi',
    escuela: 'Scuola e Squadre',
    competicion: 'Tornei e Leghe',
    ingresos: 'Incassi e POS',
    ia: 'IA e White-Label',
  },
  viewDetail: 'Vedi dettaglio',
  backToAll: 'Vedi tutti i 9 moduli',
  advantageLabel: 'Modulo connesso',
  capabilitiesHeading: 'Funzionalità incluse',
  capabilitiesSub: 'Pronto a operare dal primo giorno su web e smartphone.',
  workflowHeading: 'Flusso operativo',
  profilesHeading: 'Profili più adatti',
  relatedHeading: 'Altri moduli dell’ecosistema',
  relatedCountTemplate: '{count} moduli connessi',
  viewAllModules: 'Vedi tutti i 9 moduli',
  prevRelatedAria: 'Precedente',
  nextRelatedAria: 'Successivo',
  ctaEyebrow: 'Setmio Pro · Abbonamento modulare con avviamento guidato',
  ctaTitle: 'Attiva questi moduli con il tuo brand',
  ctaCatalogSub:
    'Configuriamo il tuo ambiente white-label con migrazione assistita, dominio proprietario e 0% commissioni per campo.',
  ctaModuleSub:
    'Integra questo modulo nell’operatività quotidiana con supporto all’avvio e migrazione ordinata dei dati.',
  ctaSecondary: 'Esplora demo',
  notFoundEyebrow: 'Errore 404 · Modulo non disponibile',
  notFoundTitle: 'Impossibile trovare il modulo richiesto.',
  notFoundDescPre: 'Il percorso ',
  notFoundDescPost: ' non corrisponde ad alcun modulo attivo di Setmio Pro.',
  notFoundBackHome: 'Torna alla Home',
  modules: {
    'cuadrante-reservas': {
      categoryLabel: 'Operatività e Campi',
      title: 'Agenda Intelligente e Prenotazioni',
      breadcrumbTitle: 'Agenda e Prenotazioni',
      shortDesc: 'Tabellone visivo multisede con tariffe dinamiche, blocchi rapidi e regole dinamiche di prenotazione.',
      fullDesc: 'Motore di prenotazione per evitare sovrapposizioni e ridurre il lavoro manuale alla reception.',
      bullets: [
        'Tariffe in fascia bassa/punta, pacchetti orari e sconti soci',
        'Partite aperte e sostituzioni rapide prima del match',
        'Vista multisede unificata per gruppi e centri sportivi',
        'Regole configurabili di anticipo e cancellazione automatica',
      ],
      applicableProfiles: ['Club di Padel', 'Enti Pubblici', 'Accademie'],
      workflowNotes: [
        'Prenotazioni web, mobile e banco sincronizzate all’istante',
        'Conferma automatica con PIN di accesso e promemoria',
      ],
    },
    'escuela-academias': {
      categoryLabel: 'Scuola e Squadre',
      title: 'Scuole, Lezioni e Valutazioni',
      breadcrumbTitle: 'Scuole e Lezioni',
      shortDesc: 'Gruppi per livello ed età, appello dal campo, recuperi e incassi ricorrenti.',
      fullDesc: 'Coordina l’intera attività didattica senza fogli sparsi: assegna maestri, campi, recuperi e quote mensili.',
      bullets: [
        'Posti liberi e liste d’attesa per livello tecnico',
        'Registro presenze mobile in meno di 10 secondi',
        'Gestione automatica di assenze e lezioni di recupero',
        'Report periodici sui progressi per allievi e famiglie',
      ],
      applicableProfiles: ['Accademie e Scuole', 'Maestri', 'Club di Padel'],
      workflowNotes: [
        'Collegato all’agenda per evitare conflitti di campo',
        'Incassi automatici mensili senza solleciti manuali',
      ],
    },
    'torneos-ligas': {
      categoryLabel: 'Tornei e Leghe',
      title: 'Tornei, Leghe e Circuiti',
      breadcrumbTitle: 'Tornei e Leghe',
      shortDesc: 'Iscrizioni online, tabelloni automatici, tabelloni di consolazione, orari e classifiche live.',
      fullDesc: 'Automatizza dal torneo sociale del weekend al circuito federale multisede con risultati live.',
      bullets: [
        'Tabelloni ad eliminazione, gironi, americani e campionati',
        'Chiusura automatica iscrizioni e vincoli orari',
        'Referti digitali al tavolo e ranking aggiornati subito',
        'Controllo tessere federali e categorie di gioco',
      ],
      applicableProfiles: ['Federazioni', 'Club di Padel', 'Squadre'],
      workflowNotes: [
        'Iscrizione e pagamento online sul sito dell’organizzatore',
        'Notifiche automatiche di campo e orario ad ogni turno',
      ],
    },
    'equipos-convocatorias': {
      categoryLabel: 'Scuola e Squadre',
      title: 'Gestione Squadre e Convocazioni',
      breadcrumbTitle: 'Gestione Squadre',
      shortDesc: 'Rose, sondaggi di disponibilità, formazione coppie, cassa comune e statistiche.',
      fullDesc: 'Soluzione dedicata sia alle squadre di club che a team indipendenti che gestiscono la propria stagione.',
      bullets: [
        'Disponibilità per giornata e convocazioni istantanee',
        'Composizione coppie per lato destro/sinistro e classifica',
        'Quote campionato, divise e ripartizione spese',
        'Statistiche storiche per coppia e squadra',
      ],
      applicableProfiles: ['Squadre', 'Club di Padel', 'Federazioni'],
      workflowNotes: [
        'Operativo in qualsiasi circolo o trasferta',
        'Sincronizzato con l’app Setmio Player',
      ],
    },
    'pagos-divididos': {
      categoryLabel: 'Incassi e POS',
      title: 'Pagamenti Divisi, Borsellino e SEPA',
      breadcrumbTitle: 'Pagamenti e Borsellino',
      shortDesc: 'Quota divisa tra i giocatori, borsellino club con bonus e accredito diretto su IBAN.',
      fullDesc: 'Garantisci l’incasso di ogni campo prima del match direttamente sul conto del club senza commissioni per partita.',
      bullets: [
        'Suddivisione automatica della quota tra i 4 giocatori',
        'Accredito diretto su IBAN con 0% commissioni per campo',
        'Pacchetti prepagati e ricariche con bonus',
        'Addebiti SEPA per quote sociali e scuola',
        'Rendicontazione precisa e rimborsi automatici per pioggia',
        'Compatibile con carte e pagamenti istantanei',
      ],
      applicableProfiles: ['Club di Padel', 'Accademie', 'Enti Pubblici'],
      workflowNotes: [
        'Zero conti in sospeso al desk a fine partita',
        'Rimborsi automatici in caso di maltempo o disdetta nei termini',
      ],
    },
    'tpv-facturacion': {
      categoryLabel: 'Incassi e POS',
      title: 'Cassa Bar, Pro-Shop e Fatturazione',
      breadcrumbTitle: 'POS e Fatturazione',
      shortDesc: 'Cassa touch, inventario pro-shop, test racchette e chiusura fiscale giornaliera.',
      fullDesc: 'Unisci reception, bar e negozio in un POS rapido per addebitare consumazioni direttamente sul campo.',
      bullets: [
        'Addebito rapido di bevande, palle o grip sul conto del campo',
        'Controllo magazzino e test racchette (Test Center)',
        'Chiusure giornaliere per metodo di pagamento e turno',
        'Esportazione contabile pulita per il commercialista',
      ],
      applicableProfiles: ['Club di Padel', 'Accademie'],
      workflowNotes: [
        'Un’unica chiusura giornaliera tra campi, scuola e bar',
        'Dati fiscali pronti e riconciliati',
      ],
    },
    'asistente-ia': {
      categoryLabel: 'IA e White-Label',
      title: 'Assistente IA Accoglienza e Prenotazioni',
      breadcrumbTitle: 'Assistente IA',
      shortDesc: 'Assistenza automatica su web e WhatsApp per disponibilità campi e domande frequenti 24/7.',
      fullDesc: 'Riduci chiamate e chat ripetitive rispondendo in pochi secondi su prezzi, orari, regole e campi liberi.',
      bullets: [
        'Risposte coerenti con tariffe, orari e regole del tuo centro',
        'Collegato a WhatsApp ufficiale e widget web del club',
        'Passaggio ordinato alla reception se serve supporto umano',
        'Supporto multilingua automatico per ogni giocatore',
      ],
      applicableProfiles: ['Club di Padel', 'Accademie', 'Enti Pubblici'],
      workflowNotes: [
        'Configurato sulle informazioni reali di ogni sede',
        'Copertura continua senza ampliare i turni al banco',
      ],
    },
    'marca-blanca': {
      categoryLabel: 'IA e White-Label',
      title: 'White-Label e Dominio Proprio',
      breadcrumbTitle: 'White-Label',
      shortDesc: 'Sito pubblico, portale soci e dominio HTTPS con il tuo brand, distinto da Setmio Player.',
      fullDesc: 'Ogni interazione digitale avviene sotto il nome del tuo club o federazione senza visibilità di concorrenti.',
      bullets: [
        'Logo, palette colori e foto del centro configurati su misura',
        'Dominio personalizzato con sicurezza HTTPS automatica',
        'App installabile sullo smartphone con la tua icona',
        'Personalizzazione indipendente per più sedi',
      ],
      applicableProfiles: ['Tutti i profili Setmio Pro'],
      workflowNotes: [
        'Attivazione dominio verificata dal pannello amministrativo',
        'Isolamento rigoroso dei dati per ogni organizzazione',
      ],
    },
    'domotica-accesos': {
      categoryLabel: 'Operatività e Campi',
      title: 'Domotica e Controllo Accessi',
      breadcrumbTitle: 'Domotica e Accessi',
      shortDesc: 'Automazione fisica per luci LED, serrature PIN e lettori QR sincronizzati con ogni prenotazione.',
      fullDesc: 'Trasforma le prenotazioni confermate in azioni reali: accende le luci LED, invia il PIN temporaneo e sblocca gli ingressi.',
      bullets: [
        'Accensione e spegnimento luci LED sincronizzati con l’agenda',
        'Serrature elettroniche e tornelli con codice PIN temporaneo',
        'Lettori QR per ingresso rapido da smartphone',
        'Compatibile con quadri elettrici standard ed elettricisti locali',
      ],
      applicableProfiles: ['Club di Padel', 'Enti Pubblici', 'Accademie'],
      workflowNotes: [
        'Esegue in campo gli ordini generati da Agenda e Prenotazioni (01)',
        'Memoria locale degli orari attiva anche senza connessione momentanea',
      ],
    },
  },
  preview: {
    exampleLabel: 'Vista in ambiente reale',
    aiClubTitle: 'Club Padel Nord · Assistente IA',
    aiClubSub: 'WhatsApp ufficiale e widget web · White-label',
    aiWhatsappBadge: 'WhatsApp ufficiale · Assistenza 24/7',
    aiUserMsg: 'Buongiorno, avete un campo coperto disponibile domani alle 11:00?',
    aiAssistantReplyPre: 'Buongiorno! Domani alle 11:00 sono disponibili ',
    aiAssistantReplyCourt1: 'Campo 2 Coperto',
    aiAssistantReplyAnd: ' e ',
    aiAssistantReplyCourt2: 'Campo 4 Panoramico',
    aiAssistantReplyPrice: '. La tariffa soci in fascia ridotta è 18,00 € (4,50 € a giocatore con pagamento diviso).',
    aiBtnBook: 'Prenota Campo 2 · 11:00',
    aiBtnPeak: 'Vedi tariffe punta',
    aiTimestampNote: '10:22 · Risposta automatica sincronizzata con il tabellone del circolo',
    aiConnectedHeading: 'Collegato al circolo',
    aiAvailTitle: 'Disponibilità reale',
    aiAvailDesc: 'Verifica campi liberi, luci incluse e supplementi senza intervento manuale.',
    aiHandoffTitle: 'Passaggio alla reception',
    aiHandoffDesc: 'Se il socio richiede una fattura speciale o un evento, trasferisce la chat con tutto il contesto.',
    aiIdentityLabel: 'Identità del circolo',
    gridHeader: 'Tabellone multisede · Oggi',
    gridRateBadge: 'Tariffa ridotta / punta attiva',
    gridCourts: [
      {
        court: 'Campo 1 · Indoor',
        slots: [
          { time: '18:00', status: 'Socio · Pagato', type: 'booked' },
          { time: '19:30', status: 'Libero · 22 €', type: 'free' },
        ],
      },
      {
        court: 'Campo 2 · Vetro',
        slots: [
          { time: '18:00', status: 'Scuola Livello 3', type: 'school' },
          { time: '19:30', status: 'Diviso 4/4', type: 'booked' },
        ],
      },
      {
        court: 'Campo 3 · Panoramico',
        slots: [
          { time: '18:00', status: 'Libero · 18 €', type: 'free' },
          { time: '19:30', status: 'Partita aperta 3/4', type: 'school' },
        ],
      },
    ],
    schoolHeader: 'Gruppo Adulti Livello 3 · Gio 18:30 · Campo 4',
    schoolBadge: 'Addebito SEPA attivo',
    schoolStudents: [
      { name: 'Laura Martínez', note: 'Presente oggi · Bandeja e pallonetto', badge: 'Confermata' },
      { name: 'Carlos Ruiz', note: 'Presente oggi · Quota mensile in regola', badge: 'Confermato' },
      { name: 'Sofía Gómez', note: 'Recupero venerdì 19:00', badge: 'Recupero' },
    ],
    tournHeader: 'Open Primavera · 2ª Categoria · Quarti di Finale',
    tournBadge: 'Referto arbitrale live',
    tournMatches: [
      {
        court: 'Campo Centrale · 19:00',
        pairA: 'Navarro / Vidal',
        pairB: 'Torres / Blanco',
        score: '6-4  6-3',
        state: 'Concluso · Qualificati in semifinale',
      },
      {
        court: 'Campo 2 · 20:15',
        pairA: 'Ramos / Gil',
        pairB: 'Castro / León',
        score: '7-5  3-2',
        state: 'In corso · Classifica aggiornata a fine match',
      },
    ],
    teamHeader: 'Squadra Alameda A · Convocazione Giornata 6',
    teamBadge: 'Formazione pubblicata',
    teamPairs: [
      { label: 'Coppia 1 · Ranking 1', players: 'M. Prieto (Destra) + A. Soler (Rovescio)' },
      { label: 'Coppia 2 · Ranking 2', players: 'J. Mena (Destra) + D. Pardo (Rovescio)' },
      { label: 'Coppia 3 · Ranking 3', players: 'R. Cano (Destra) + L. Vera (Rovescio)' },
    ],
    payHeader: 'Prenotazione #4821 · Campo 2 Vetro · 24,00 € totale',
    payBadge: '0 € commissioni per campo',
    payRows: [
      { player: 'Giocatore 1 (Titolare)', method: 'Bizum · 6,00 €', paid: true, paidLabel: 'Accredito su IBAN', pendingLabel: 'Da saldare prima dell’ingresso' },
      { player: 'Giocatore 2', method: 'Borsellino circolo · 6,00 €', paid: true, paidLabel: 'Accredito su IBAN', pendingLabel: 'Da saldare prima dell’ingresso' },
      { player: 'Giocatore 3', method: 'Carta · 6,00 €', paid: true, paidLabel: 'Accredito su IBAN', pendingLabel: 'Da saldare prima dell’ingresso' },
      { player: 'Giocatore 4', method: 'Link inviato · 6,00 €', paid: false, paidLabel: 'Accredito su IBAN', pendingLabel: 'Da saldare prima dell’ingresso' },
    ],
    posHeader: 'POS Reception · Addebito rapido Campo 3',
    posBadge: 'Ricevuta fiscale · Chiusura giornaliera unificata',
    posLines: [
      { item: '3x Acqua minerale 500 ml', price: '4,50 €' },
      { item: '1x Tubo palline Pro', price: '6,50 €' },
      { item: '1x Test racchetta Test Center', price: '5,00 €' },
    ],
    posTotalLabel: 'Totale conto campo',
    posNote: 'Scontrino emesso e riconciliato nel turno pomeridiano.',
    wlHeader: 'Dominio proprio · https://prenota.alamedapadel.it',
    wlBadge: 'SSL + App installabile',
    wlCard1Title: 'Sito pubblico sotto il tuo dominio',
    wlCard1Desc: 'I tuoi giocatori prenotano campi, lezioni e pacchetti sul tuo sito senza portali terzi.',
    wlCard2Title: 'La tua icona sullo smartphone dei soci',
    wlCard2Desc: 'Il socio installa l’app diretta del circolo con logo, colori del brand e accesso PIN immediato.',
  },
  domotica: {
    pageTitle: 'Domotica Campi da Padel | Luci LED e Accesso PIN — Setmio',
    breadcrumb: 'Domotica e Accessi',
    heroEyebrow: 'Automazione Campi · Modulo 09',
    heroTitle: 'Luci LED e apertura con PIN senza personale fisso alla reception.',
    heroSubtitle:
      'Automazione fisica collegata a ogni prenotazione confermata: accensione programmata delle luci, ingresso autonomo e controllo energetico.',
    advantageExtra:
      'Esegue sull’impianto elettrico e sulle serrature gli ordini generati dal tabellone senza chiavi né interruttori manuali.',
    simTitle: 'Simulatore accesso e luci campo',
    simSub: 'Prova come risponde la centralina quando un giocatore inserisce il PIN della propria prenotazione.',
    simCourtLabel: 'Campo 2 · Panoramico',
    simPinTitle: 'PIN temporaneo attivo',
    simPinSub: 'Valido 10 min prima e 10 min dopo la fascia oraria prenotata.',
    simLedTitle: 'Fari LED del campo',
    simLedOn: 'ACCESI',
    simLedOff: 'SPENTI',
    simBookingActive: 'Prenotazione verificata · Luce e porta abilitate',
    simBookingPending: 'In attesa di verifica accesso',
    simInputLabel: 'Inserisci il PIN di prova',
    simSubmit: 'Verifica PIN',
    simReset: 'Ripristina simulazione',
    simSuccessMsg: 'Accesso consentito. Porta sbloccata e fari LED attivati.',
    simErrorMsg: 'PIN errato. Inserisci 4829# per simulare una prenotazione confermata.',
    simFootnote: 'Memoria locale inclusa: continua a funzionare anche durante brevi cali di rete.',
    catalogEyebrow: 'Hardware compatibile',
    catalogTitle: 'Hardware sincronizzato con le tue prenotazioni.',
    catalogSubtitle: 'Installazione pulita su quadri elettrici standard con il tuo elettricista di fiducia.',
    filterAria: 'Filtra hardware di automazione',
    filters: {
      all: 'Tutto l’hardware',
      energy: 'Luci ed Energia',
      access: 'Controllo Accessi',
      media: 'Campi e Schermi',
    },
    items: {
      'iluminacion-led': {
        categoryLabel: 'Luci ed Energia',
        title: 'Controllo Illuminazione LED per Campo',
        desc: 'Accensione e spegnimento sincronizzati automaticamente con ogni prenotazione, lezione o torneo.',
        specs: [
          'Accensione di cortesia 5 minuti prima del match',
          'Spegnimento ritardato configurabile per uscita sicura',
          'Memoria oraria locale resistente ai cali di connessione',
          'Attivazione manuale immediata dal tabellone in reception',
        ],
        benefit: 'Elimina i campi accesi a vuoto',
      },
      'accesos-pin': {
        categoryLabel: 'Controllo Accessi',
        title: 'Serrature e Tornelli con PIN Dinamico',
        desc: 'Ogni giocatore riceve un codice univoco valido esclusivamente nella fascia oraria prenotata.',
        specs: [
          'Generazione automatica alla conferma o al pagamento diviso',
          'Finestra rigorosa di ingresso anticipato e uscita',
          'Compatibile con porte a vetri, cancelli e tornelli',
          'Registro accessi verificabile per circoli e comuni',
        ],
        benefit: 'Gestione autonoma senza consegna chiavi',
      },
      'climatizacion-indoor': {
        categoryLabel: 'Luci ed Energia',
        title: 'Climatizzazione e Deumidificazione Indoor',
        desc: 'Programmazione intelligente di aria e clima nei capannoni coperti in base all’occupazione reale.',
        specs: [
          'Avvio collegato alle soglie di occupazione oraria',
          'Spegnimento automatico al termine dell’ultima partita',
          'Prevenzione della condensa su vetri e manto sintetico',
          'Controllo per zone di gioco o spogliatoi',
        ],
        benefit: 'Efficienza termica nelle strutture indoor',
      },
      'lectura-qr': {
        categoryLabel: 'Controllo Accessi',
        title: 'Lettori QR e Accesso da Smartphone',
        desc: 'Convalida istantanea all’ingresso tramite il pass della prenotazione sullo smartphone.',
        specs: [
          'Scansione rapida da schermo mobile senza app aggiuntive',
          'Verifica di abbonamenti soci e prenotazioni confermate',
          'Regole differenziate per soci, abbonati e allievi',
          'Sincronizzazione immediata con l’agenda del club',
        ],
        benefit: 'Ingresso rapido senza code nelle ore di punta',
      },
      'grabacion-puntos': {
        categoryLabel: 'Campi e Schermi',
        title: 'Telecamere Replay e Segnapunti',
        desc: 'Pulsante in campo o comando da app per salvare i punti migliori e mostrare il punteggio live.',
        specs: [
          'Avvio e chiusura automatici legati all’orario del match',
          'Download diretto delle clip per i giocatori partecipanti',
          'Tabellone segnapunti a bordo campo sincronizzato da app',
          'Nessuna registrazione fuori dalle partite autorizzate',
        ],
        benefit: 'Servizio premium ad alto valore per i soci',
      },
      'pantallas-sede': {
        categoryLabel: 'Campi e Schermi',
        title: 'Monitor Informativi in Sede',
        desc: 'Schermi in reception o area lounge con prossimi campi, partite aperte e tabelloni tornei.',
        specs: [
          'Aggiornamento automatico di ordine di gioco e campi',
          'Vista chiara per leghe e tornei del fine settimana',
          'Tema giorno e notte coerente con il brand del circolo',
          'Compatibile con qualsiasi Smart TV o monitor browser',
        ],
        benefit: 'Orientamento immediato in tutto il centro',
      },
    },
    workflowEyebrow: 'Sequenza in campo',
    workflowTitle: 'Dalla prenotazione confermata all’accensione automatica.',
    workflowSteps: [
      {
        number: '01',
        title: 'Conferma sull’agenda',
        desc: 'Il modulo 01 valida prenotazione, lezione di scuola o match di torneo con data e campo esatti.',
      },
      {
        number: '02',
        title: 'Emissione PIN o pass QR',
        desc: 'Viene generata subito una credenziale univoca valida solo nella fascia oraria autorizzata.',
      },
      {
        number: '03',
        title: 'Accensione LED automatica',
        desc: 'Il relè elettrico accende i fari del campo pochi minuti prima dell’inizio del match.',
      },
      {
        number: '04',
        title: 'Spegnimento e registro',
        desc: 'Al termine del turno e del margine di cortesia, le luci si spengono e l’accesso resta tracciato.',
      },
    ],
    idealEyebrow: 'Applicazione diretta',
    idealTitle: 'Dove genera più valore l’automazione?',
    idealSub: 'Installazione modulare adatta sia ai circoli privati che agli impianti comunali.',
    idealProfiles: [
      {
        id: 'clubes',
        title: 'Club di Padel',
        desc: 'Estendi le fasce serali e del mattino presto senza aumentare i turni di reception né gli sprechi elettrici.',
        cta: 'Vedi soluzione Circoli',
      },
      {
        id: 'administraciones',
        title: 'Enti Pubblici',
        desc: 'Apertura autonoma per i cittadini tramite PIN con registro completo di accessi e consumi.',
        cta: 'Vedi soluzione Enti Pubblici',
      },
      {
        id: 'escuelas',
        title: 'Accademie e Scuole',
        desc: 'Accensione programmata sugli orari didattici e accesso diretto dei maestri ai campi assegnati.',
        cta: 'Vedi soluzione Scuole',
      },
    ],
    ctaEyebrow: 'Setmio Pro · Domotica e Accessi',
    ctaTitle: 'Automatizza i tuoi campi direttamente dall’agenda',
    ctaSubtitle:
      'Analizziamo il tuo quadro elettrico per predisporre relè e serrature PIN senza opere murarie.',
  },
};

const CA_FEATURES: FeaturesCopy = {
  pageTitle: 'Mòduls Pro | Reserves, Domòtica, Escoles i Cobraments — Setmio Pro',
  modulePageSuffix: 'Mòduls Setmio Pro',
  notFoundPageTitle: 'Mòdul no trobat | Mòduls Pro — Setmio Pro',
  breadcrumbFeatures: 'Mòduls Pro',
  backToProLabel: 'Tornar a Setmio Pro',
  viewProPricingCta: 'Veure preus Pro',
  heroEyebrow: 'Setmio Pro · Mòduls Pro',
  heroTitle: '9 mòduls connectats sota la marca del teu club o entitat.',
  heroSubtitle:
    'Des del quadrant multi-seu i els pagaments dividits fins a la domòtica de pistes, l’escola i l’assistent IA. Una arquitectura oberta preparada per créixer.',
  filterAria: 'Filtrar mòduls per àrea',
  categories: {
    all: 'Tots',
    operacion: 'Operació i Pistes',
    escuela: 'Escola i Equips',
    competicion: 'Competició i Tornejos',
    ingresos: 'Ingressos i TPV',
    ia: 'IA i Marca Blanca',
  },
  viewDetail: 'Veure detall',
  backToAll: 'Veure els 9 mòduls',
  advantageLabel: 'Mòdul connectat',
  capabilitiesHeading: 'Capacitats incloses',
  capabilitiesSub: 'Configuració preparada per operar des del primer dia en web i mòbil.',
  workflowHeading: 'Flux operatiu',
  profilesHeading: 'Perfils que més l’aprofiten',
  relatedHeading: 'Altres mòduls de l’ecosistema',
  relatedCountTemplate: '{count} mòduls connectats',
  viewAllModules: 'Veure els 9 mòduls',
  prevRelatedAria: 'Anterior',
  nextRelatedAria: 'Següent',
  ctaEyebrow: 'Setmio Pro · Subscripció modular amb alta guiada',
  ctaTitle: 'Activa aquests mòduls sota la teva pròpia marca',
  ctaCatalogSub:
    'Preparem el teu entorn en marca blanca amb migració assistida, domini propi i 0% de comissió per pista.',
  ctaModuleSub:
    'Incorpora aquest mòdul a la teva operativa diària amb acompanyament tècnic i migració ordenada.',
  ctaSecondary: 'Explorar demo',
  notFoundEyebrow: 'Error 404 · Mòdul no disponible',
  notFoundTitle: 'No hem trobat el mòdul sol·licitat.',
  notFoundDescPre: 'La ruta ',
  notFoundDescPost: ' no correspon a cap dels 9 mòduls actius de Setmio Pro.',
  notFoundBackHome: 'Tornar a l’Inici',
  modules: {
    'cuadrante-reservas': {
      categoryLabel: 'Operació i Pistes',
      title: 'Quadrant Intel·ligent i Reserves',
      breadcrumbTitle: 'Quadrant i Reserves',
      shortDesc: 'Agenda visual multi-seu amb tarifes dinàmiques, bloquejos ràpids i regles dinàmiques de reserva.',
      fullDesc:
        'Motor de reserves dissenyat per evitar solapaments i reduir la gestió telefònica. Configura preus per franja, durada, tipus de pista o perfil d’usuari.',
      bullets: [
        'Tarifes punta/vall, abonaments d’hores i descomptes per a socis o empadronats',
        'Partits oberts i substitució àgil de jugadors abans del partit',
        'Vista unificada multi-seu per a grups i cadenes esportives',
        'Regles configurables d’antelació i anul·lació automàtica',
      ],
      applicableProfiles: ['Clubs de Pàdel', 'Administracions Públiques', 'Escoles'],
      workflowNotes: [
        'Reserves web, mòbil o des de recepció sincronitzades a l’instant',
        'Confirmació automàtica amb PIN d’accés i recordatori previ',
      ],
    },
    'escuela-academias': {
      categoryLabel: 'Escola i Equips',
      title: 'Escoles, Classes i Avaluacions',
      breadcrumbTitle: 'Escoles i Classes',
      shortDesc: 'Grups per nivell i edat, control d’assistència des de pista, recuperacions i cobrament recurrent.',
      fullDesc:
        'Organitza tota la gestió docent sense fulls de càlcul dispersos: assigna pistes, professors, recuperacions i quotes periòdiques automàtiques.',
      bullets: [
        'Places disponibles i llistes d’espera segmentades per nivell tècnic',
        'Passa llista des del mòbil del monitor en menys de 10 segons',
        'Gestió automàtica de baixes i recuperació de classes',
        'Informes periòdics d’evolució per a alumnes i famílies',
      ],
      applicableProfiles: ['Escoles i Acadèmies', 'Professors', 'Clubs de Pàdel'],
      workflowNotes: [
        'Connectat amb el quadrant per evitar conflictes de disponibilitat de pista',
        'Cobrament mensual recurrent per domiciliació bancària i rebuts',
      ],
    },
    'torneos-ligas': {
      categoryLabel: 'Competició i Tornejos',
      title: 'Tornejos, Lligues i Circuits',
      breadcrumbTitle: 'Tornejos i Lligues',
      shortDesc: 'Inscripcions online, quadres automàtics, consolació, ordre de joc i rànquings vius.',
      fullDesc:
        'Automatitza des d’un torneig social de cap de setmana fins a un circuit federat multi-seu amb horaris i marcadors en directe.',
      bullets: [
        'Quadres eliminatoris, fases de grups, americans i lligues per jornades',
        'Tancament automàtic d’inscripcions i control de disponibilitat horària',
        'Actes digitals a taula arbitral i actualització immediata de rànquings',
        'Validació de llicències federatives i categories de joc',
      ],
      applicableProfiles: ['Federacions', 'Clubs de Pàdel', 'Equips'],
      workflowNotes: [
        'Inscripció i pagament per parella o equip des del web de l’organitzador',
        'Notificació automàtica de pista i hora a cada ronda',
      ],
    },
    'equipos-convocatorias': {
      categoryLabel: 'Escola i Equips',
      title: 'Gestió d’Equips i Alineacions',
      breadcrumbTitle: 'Gestió d’Equips',
      shortDesc: 'Plantilles, enquestes de disponibilitat, parelles, pot comú i estadístiques d’equip.',
      fullDesc:
        'Mòdul pensat tant per a clubs amb diversos equips de lliga com per a equips independents que gestionen la seva temporada.',
      bullets: [
        'Disponibilitat de jugadors per jornada i avisos de convocatòria',
        'Constructor d’alineacions amb criteri de dreta/revés i rànquing',
        'Control de quotes de lliga, equipacions i repartiment de despeses',
        'Estadístiques col·lectives i rendiment històric per parella',
      ],
      applicableProfiles: ['Equips', 'Clubs de Pàdel', 'Federacions'],
      workflowNotes: [
        'Operatiu independentment de quina seu aculli cada enfrontament',
        'Connectat amb la vista del jugador a Setmio Player',
      ],
    },
    'pagos-divididos': {
      categoryLabel: 'Ingressos i TPV',
      title: 'Pagaments Dividits, Moneder i SEPA',
      breadcrumbTitle: 'Pagaments i Moneder',
      shortDesc: 'Cobrament fraccionat per jugador, moneder de club bonificat i liquidació directa al teu compte.',
      fullDesc:
        'Assegura el cobrament íntegre de cada pista abans del partit sense intermediaris que retinguin els teus ingressos. Compatible amb Bizum, targeta, moneder i SEPA.',
      bullets: [
        'Cobrament dividit automàtic perquè cada jugador pagui la seva part',
        'Liquidació directa a l’IBAN de l’entitat sense comissions per pista',
        'Bonificacions en recàrregues de moneder i abonaments prepagats',
        'Remeses bancàries SEPA per a quotes socials i escola',
        'Veri*factu (només Espanya) per al compliment de facturació i registre fiscal',
        'Conciliació per pista i devolucions automàtiques en termini o per pluja',
      ],
      applicableProfiles: ['Clubs de Pàdel', 'Escoles', 'Administracions Públiques'],
      workflowNotes: [
        'Zero gestió d’efectiu pendent en acabar el partit',
        'Devolucions automàtiques en anul·lacions dins de termini o per pluja',
      ],
    },
    'tpv-facturacion': {
      categoryLabel: 'Ingressos i TPV',
      title: 'TPV Bar, Botiga i Facturació',
      breadcrumbTitle: 'TPV i Facturació',
      shortDesc: 'Punt de venda tàctil, inventari pro-shop, test de pales i facturació fiscal certificada.',
      fullDesc:
        'Unifica la caixa de recepció, el bar i la botiga esportiva en un TPV àgil per carregar consumicions directament sobre una pista activa.',
      bullets: [
        'Càrrec ràpid de begudes, boles o grips al compte dels jugadors',
        'Control d’estoc de botiga i lloguer/prova de pales (Test Center)',
        'Arqueigs diaris de caixa per mètode de pagament i torn',
        'Facturació adaptada a la normativa vigent a Espanya (Veri*factu / TicketBAI / SII)',
      ],
      applicableProfiles: ['Clubs de Pàdel', 'Escoles'],
      workflowNotes: [
        'Un únic tancament diari unificant reserves, escola i consum al bar',
        'Exportació comptable neta per a gestoria',
      ],
    },
    'asistente-ia': {
      categoryLabel: 'IA i Marca Blanca',
      title: 'Assistent IA d’Atenció i Reserves',
      breadcrumbTitle: 'Assistent IA',
      shortDesc: 'Atenció automàtica al web i WhatsApp per consultar disponibilitat i resoldre dubtes.',
      fullDesc:
        'Redueix el volum de trucades i missatges manuals resolent consultes sobre horaris, tarifes, normativa i pistes lliures en segons.',
      bullets: [
        'Resposta instantània segons tarifes, horaris i regles reals del centre',
        'Canal connectat a WhatsApp oficial i giny web del club',
        'Derivació ordenada a recepció quan cal gestió humana',
        'Suport multiidioma automàtic adaptat a cada jugador',
      ],
      applicableProfiles: ['Clubs de Pàdel', 'Escoles', 'Administracions Públiques'],
      workflowNotes: [
        'Configurat amb la informació específica de cada seu',
        'Atenció contínua sense ampliar plantilla telefònica',
      ],
    },
    'marca-blanca': {
      categoryLabel: 'IA i Marca Blanca',
      title: 'Marca Blanca i Domini Propi',
      breadcrumbTitle: 'Marca Blanca',
      shortDesc: 'Web pública, portal de socis i domini segur sota la teva marca blanca, diferent de Setmio Player.',
      fullDesc:
        'Tota la relació digital passa sota el nom del teu club, federació o ajuntament, sense ofertes de competidors ni redireccions externes.',
      bullets: [
        'Configuració guiada de logotip, paleta de colors i imatges pròpies',
        'Connexió de domini personalitzat amb seguretat HTTPS automàtica',
        'App instal·lable al mòbil del soci amb la teva icona corporativa',
        'Personalització independent per a multi-seus o marques afiliades',
      ],
      applicableProfiles: ['Tots els perfils Setmio Pro'],
      workflowNotes: [
        'Activació de domini verificada des del tauler de control',
        'Aïllament estricte de dades i trànsit per a cada organització',
      ],
    },
    'domotica-accesos': {
      categoryLabel: 'Operació i Pistes',
      title: 'Domòtica i Accessos',
      breadcrumbTitle: 'Domòtica i Accessos',
      shortDesc: 'Capa d’execució física per a focus LED, panys amb PIN i lectors QR sincronitzada amb cada reserva.',
      fullDesc:
        'La domòtica de Setmio Pro executa físicament el quadrant: en confirmar un partit, activa focus LED, emet el PIN temporal i habilita accessos sense recepció.',
      bullets: [
        'Encesa i apagada de focus LED sincronitzada amb cada reserva',
        'Panys electrònics i torns amb codi PIN dinàmic temporal',
        'Lectors QR i validació mòbil per entrar sense cues',
        'Compatible amb quadres elèctrics estàndard i electricista local',
      ],
      applicableProfiles: ['Clubs de Pàdel', 'Administracions Públiques', 'Escoles'],
      workflowNotes: [
        'Executa al maquinari les ordres generades per Quadrant i Reserves (01)',
        'Memòria horària local per operar fins i tot davant talls puntuals de xarxa',
      ],
    },
  },
  preview: {
    exampleLabel: 'Captura en entorn real',
    aiClubTitle: 'Club Pàdel Nord · Assistent IA',
    aiClubSub: 'WhatsApp oficial i giny web · Marca blanca',
    aiWhatsappBadge: 'WhatsApp oficial · Atenció contínua',
    aiUserMsg: 'Bon dia, quin horari teniu lliure demà a les 11:00 per a una pista coberta?',
    aiAssistantReplyPre: 'Bon dia! Demà a les 11:00 tens disponible la ',
    aiAssistantReplyCourt1: 'Pista 2 Coberta',
    aiAssistantReplyAnd: ' i la ',
    aiAssistantReplyCourt2: 'Pista 4 Panoràmica',
    aiAssistantReplyPrice: '. La tarifa soci en franja vall és de 18,00 € (4,50 € per jugador amb pagament dividit).',
    aiBtnBook: 'Reservar Pista 2 · 11:00',
    aiBtnPeak: 'Veure tarifes punta',
    aiTimestampNote: '10:22 · Resposta automàtica segons quadrant del club',
    aiConnectedHeading: 'Connectat al centre',
    aiAvailTitle: 'Disponibilitat real',
    aiAvailDesc: 'Consulta pistes lliures, llum inclosa i suplements sense intervenció manual.',
    aiHandoffTitle: 'Derivació a recepció',
    aiHandoffDesc: 'Si el soci demana factura especial o esdeveniment, transfereix la conversa amb tot el context.',
    aiIdentityLabel: 'Identitat del club',
    gridHeader: 'Quadrant multi-seu · Avui',
    gridRateBadge: 'Tarifa vall / punta activa',
    gridCourts: [
      {
        court: 'Pista 1 · Indoor',
        slots: [
          { time: '18:00', status: 'Soci · Pagada', type: 'booked' },
          { time: '19:30', status: 'Lliure · 22 €', type: 'free' },
        ],
      },
      {
        court: 'Pista 2 · Vidre',
        slots: [
          { time: '18:00', status: 'Escola Nivell 3', type: 'school' },
          { time: '19:30', status: 'Pagament dividit 4/4', type: 'booked' },
        ],
      },
      {
        court: 'Pista 3 · Panoràmica',
        slots: [
          { time: '18:00', status: 'Lliure · 18 €', type: 'free' },
          { time: '19:30', status: 'Partit obert 3/4', type: 'school' },
        ],
      },
    ],
    schoolHeader: 'Grup Adult Nivell 3 · Dijous 18:30 · Pista 4',
    schoolBadge: 'Remesa SEPA activa',
    schoolStudents: [
      { name: 'Laura Martínez', note: 'Assisteix avui · Safata i globus', badge: 'Confirmada' },
      { name: 'Carlos Ruiz', note: 'Assisteix avui · Quota mensual al dia', badge: 'Confirmat' },
      { name: 'Sofía Gómez', note: 'Recuperació en forat divendres 19:00', badge: 'Recuperació' },
    ],
    tournHeader: 'Open Primavera · 2a Categoria · Quarts de Final',
    tournBadge: 'Acta arbitral en directe',
    tournMatches: [
      {
        court: 'Pista Central · 19:00',
        pairA: 'Navarro / Vidal',
        pairB: 'Torres / Blanco',
        score: '6-4  6-3',
        state: 'Finalitzat · Passen a semifinals',
      },
      {
        court: 'Pista 2 · 20:15',
        pairA: 'Ramos / Gil',
        pairB: 'Castro / León',
        score: '7-5  3-2',
        state: 'En joc · Rànquing actualitzat al tancament',
      },
    ],
    teamHeader: 'Equip Alameda A · Convocatòria Jornada 6',
    teamBadge: 'Alineació publicada',
    teamPairs: [
      { label: 'Parella 1 · Rànquing 1', players: 'M. Prieto (Dreta) + A. Soler (Revés)' },
      { label: 'Parella 2 · Rànquing 2', players: 'J. Mena (Dreta) + D. Pardo (Revés)' },
      { label: 'Parella 3 · Rànquing 3', players: 'R. Cano (Dreta) + L. Vera (Revés)' },
    ],
    payHeader: 'Reserva #4821 · Pista 2 Vidre · 24,00 € total',
    payBadge: '0 € comissions per pista',
    payRows: [
      { player: 'Jugador 1 (Titular)', method: 'Bizum · 6,00 €', paid: true, paidLabel: 'Cobrat a l’IBAN', pendingLabel: 'Pendent abans d’entrar' },
      { player: 'Jugador 2', method: 'Moneder club · 6,00 €', paid: true, paidLabel: 'Cobrat a l’IBAN', pendingLabel: 'Pendent abans d’entrar' },
      { player: 'Jugador 3', method: 'Targeta · 6,00 €', paid: true, paidLabel: 'Cobrat a l’IBAN', pendingLabel: 'Pendent abans d’entrar' },
      { player: 'Jugador 4', method: 'Enllaç enviat · 6,00 €', paid: false, paidLabel: 'Cobrat a l’IBAN', pendingLabel: 'Pendent abans d’entrar' },
    ],
    posHeader: 'TPV Recepció · Càrrec ràpid a Pista 3',
    posBadge: 'Veri*factu · Tancament diari unificat',
    posLines: [
      { item: '3x Aigua mineral 500 ml', price: '4,50 €' },
      { item: '1x Pot de boles Pro', price: '6,50 €' },
      { item: '1x Prova de pala Test Center', price: '5,00 €' },
    ],
    posTotalLabel: 'Total compte de pista',
    posNote: 'Tiquet fiscal emès i conciliat en caixa del torn tarda.',
    wlHeader: 'Entorn propi · https://reserves.clubpadelalameda.cat',
    wlBadge: 'SSL + App instal·lable',
    wlCard1Title: 'Web pública sota el teu domini',
    wlCard1Desc: 'Els teus jugadors reserven pistes, classes i abonaments dins del teu web sense aparadors tercers.',
    wlCard2Title: 'Icona i identitat al mòbil',
    wlCard2Desc: 'El soci instal·la l’app directa del club amb el teu logotip, colors i accés amb PIN.',
  },
  domotica: {
    pageTitle: 'Domòtica per a Pistes de Pàdel | Encesa LED i Accessos PIN — Setmio',
    breadcrumb: 'Domòtica i Accessos',
    heroEyebrow: 'Automatització de Pistes · Mòdul 09',
    heroTitle: 'Llums LED i obertura per PIN sense personal a recepció.',
    heroSubtitle:
      'Capa física vinculada a cada reserva confirmada: encesa programada de focus, obertura autònoma de pistes i control elèctric.',
    advantageExtra:
      'Executa a la teva instal·lació elèctrica i panys les ordres generades pel quadrant sense claus ni encesa manual.',
    simTitle: 'Simulador d’accés i llum a pista',
    simSub: 'Prova com respon el controlador quan un jugador introdueix el PIN de la seva reserva.',
    simCourtLabel: 'Pista 2 · Panoràmica',
    simPinTitle: 'Codi PIN temporal actiu',
    simPinSub: 'Vàlid 10 min abans i 10 min després de la franja reservada.',
    simLedTitle: 'Focus LED de pista',
    simLedOn: 'ENCESOS',
    simLedOff: 'APAGATS',
    simBookingActive: 'Reserva validada · Llum i porta habilitades',
    simBookingPending: 'Esperant validació d’accés',
    simInputLabel: 'Introdueix el codi PIN de prova',
    simSubmit: 'Validar accés',
    simReset: 'Restablir simulació',
    simSuccessMsg: 'Accés concedit. Porta desbloquejada i focus LED activats.',
    simErrorMsg: 'PIN incorrecte. Introdueix 4829# per simular una reserva confirmada.',
    simFootnote: 'Memòria horària local inclosa: opera fins i tot amb talls puntuals de xarxa.',
    catalogEyebrow: 'Equipament compatible',
    catalogTitle: 'Maquinari sincronitzat amb les teves reserves.',
    catalogSubtitle: 'Desplegament net en quadres elèctrics estàndard amb el teu electricista habitual.',
    filterAria: 'Filtrar automatització',
    filters: {
      all: 'Tot el maquinari',
      energy: 'Il·luminació i Energia',
      access: 'Control d’Accessos',
      media: 'Pistes i Senyalització',
    },
    items: {
      'iluminacion-led': {
        categoryLabel: 'Il·luminació i Energia',
        title: 'Control d’Il·luminació LED per Pista',
        desc: 'Encesa i apagada sincronitzada automàticament amb cada reserva confirmada, classe o torneig.',
        specs: [
          'Encesa de cortesia 5 minuts abans del partit',
          'Apagada retardada configurable per a una sortida segura',
          'Memòria horària local davant talls puntuals de xarxa',
          'Activació manual puntual des del quadrant a recepció',
        ],
        benefit: 'Evita focus encesos sense partit',
      },
      'accesos-pin': {
        categoryLabel: 'Control d’Accessos',
        title: 'Panys i Torns amb PIN Dinàmic',
        desc: 'Cada jugador rep un codi únic vàlid exclusivament durant la franja reservada.',
        specs: [
          'Generació automàtica en confirmar la reserva o pagament dividit',
          'Finestra temporal estricta d’accés previ i sortida',
          'Compatible amb portes de vidre, cancel·les i torns d’entrada',
          'Registre auditable d’accessos per a clubs i ajuntaments',
        ],
        benefit: 'Operació autònoma sense lliurament de claus',
      },
      'climatizacion-indoor': {
        categoryLabel: 'Il·luminació i Energia',
        title: 'Climatització i Deshumidificació Indoor',
        desc: 'Programació intel·ligent d’extracció i clima en naus cobertes segons ocupació real.',
        specs: [
          'Arrencada vinculada al percentatge d’ocupació per franja',
          'Apagada automàtica en finalitzar l’última reserva del dia',
          'Prevenció de condensació en vidres i gespa',
          'Control per zones de pista o vestidors',
        ],
        benefit: 'Eficiència tèrmica en naus indoor',
      },
      'lectura-qr': {
        categoryLabel: 'Control d’Accessos',
        title: 'Lectors QR i Accés des del Mòbil',
        desc: 'Validació instantània a l’entrada o recepció mitjançant el passi de reserva al mòbil.',
        specs: [
          'Lectura ràpida des de pantalla mòbil sense aplicacions addicionals',
          'Validació d’abonaments de soci i reserves confirmades',
          'Control diferenciat per a socis, abonats o alumnes',
          'Integració directa amb el quadrant del club',
        ],
        benefit: 'Entrada àgil sense cues en hores punta',
      },
      'grabacion-puntos': {
        categoryLabel: 'Pistes i Senyalització',
        title: 'Càmeres de Repetició i Marcadors',
        desc: 'Botó a pista o app per desar els millors punts i mostrar el marcador en pantalla.',
        specs: [
          'Inici i tancament automàtics vinculats a l’horari del partit',
          'Descàrrega directa del vídeo per als jugadors participants',
          'Marcador visible en pantalla de pista sincronitzat des del mòbil',
          'Sense enregistrament de sessions no autoritzades',
        ],
        benefit: 'Valor afegit diferencial per als socis',
      },
      'pantallas-sede': {
        categoryLabel: 'Pistes i Senyalització',
        title: 'Pantalles Informatives de Seu',
        desc: 'Monitors a recepció o zona social mostrant pròximes pistes, partits oberts i quadres.',
        specs: [
          'Actualització automàtica de l’ordre de joc i pistes assignades',
          'Vista neta d’horaris per a tornejos i lligues de cap de setmana',
          'Mode dia i nit d’acord amb la identitat del club',
          'Funciona en qualsevol navegador de Smart TV o monitor',
        ],
        benefit: 'Orientació immediata al club',
      },
    },
    workflowEyebrow: 'Seqüència a pista',
    workflowTitle: 'De la reserva confirmada a l’encesa automàtica.',
    workflowSteps: [
      {
        number: '01',
        title: 'Confirmació al quadrant',
        desc: 'El mòdul 01 valida una reserva, classe d’escola o partit de torneig amb data i pista exacta.',
      },
      {
        number: '02',
        title: 'Emissió de PIN o passi QR',
        desc: 'Es genera a l’instant una credencial única amb validesa temporal estricta per a les portes.',
      },
      {
        number: '03',
        title: 'Encesa LED automàtica',
        desc: 'El quadre elèctric activa els focus minuts abans de l’inici perquè tot estigui llest.',
      },
      {
        number: '04',
        title: 'Tancament temporal i registre',
        desc: 'En acabar la franja i el marge de cortesia, s’apaguen els llums i es desa el registre.',
      },
    ],
    idealEyebrow: 'Aplicació directa',
    idealTitle: 'On aporta més valor l’automatització?',
    idealSub: 'Instal·lació modular adaptada tant a clubs privats com a pistes municipals.',
    idealProfiles: [
      {
        id: 'clubes',
        title: 'Clubs de Pàdel',
        desc: 'Amplia franges de matinada i nit sense ampliar torns presencials ni despeses innecessàries de llum.',
        cta: 'Veure solució Clubs',
      },
      {
        id: 'administraciones',
        title: 'Administracions Públiques',
        desc: 'Obertura ciutadana per PIN sense conserge i control auditable d’ocupació a pistes municipals.',
        cta: 'Veure solució Administracions',
      },
      {
        id: 'escuelas',
        title: 'Acadèmies i Escoles',
        desc: 'Encesa programada segons horari docent i accés directe de professors a les pistes assignades.',
        cta: 'Veure solució Escoles',
      },
    ],
    ctaEyebrow: 'Setmio Pro · Domòtica i Accessos',
    ctaTitle: 'Automatitza les teves pistes amb connexió directa al quadrant',
    ctaSubtitle:
      'Revisem el teu quadre elèctric i definim l’esquema de relés i panys PIN adaptat sense obra civil.',
  },
};

const VA_FEATURES: FeaturesCopy = {
  pageTitle: 'Mòduls Pro | Reserves, Domòtica, Escoles i Cobraments — Setmio Pro',
  modulePageSuffix: 'Mòduls Setmio Pro',
  notFoundPageTitle: 'Mòdul no trobat | Mòduls Pro — Setmio Pro',
  breadcrumbFeatures: 'Mòduls Pro',
  backToProLabel: 'Tornar a Setmio Pro',
  viewProPricingCta: 'Vore preus Pro',
  heroEyebrow: 'Setmio Pro · Mòduls Pro',
  heroTitle: '9 mòduls connectats baix la marca del teu club o entitat.',
  heroSubtitle:
    'Des del quadrant multi-seu i els pagaments dividits fins a la domòtica de pistes, l’escola i l’assistent IA. Una base oberta preparada per a créixer.',
  filterAria: 'Filtrar mòduls per àrea',
  categories: {
    all: 'Tots',
    operacion: 'Operació i Pistes',
    escuela: 'Escola i Equips',
    competicion: 'Competició i Tornejos',
    ingresos: 'Ingressos i TPV',
    ia: 'IA i Marca Blanca',
  },
  viewDetail: 'Vore detall',
  backToAll: 'Vore els 9 mòduls',
  advantageLabel: 'Mòdul connectat',
  capabilitiesHeading: 'Capacitats incloses',
  capabilitiesSub: 'Configuració preparada per a operar des del primer dia en web i mòbil.',
  workflowHeading: 'Flux operatiu',
  profilesHeading: 'Perfils que més l’aprofiten',
  relatedHeading: 'Altres mòduls de l’ecosistema',
  relatedCountTemplate: '{count} mòduls connectats',
  viewAllModules: 'Vore els 9 mòduls',
  prevRelatedAria: 'Anterior',
  nextRelatedAria: 'Següent',
  ctaEyebrow: 'Setmio Pro · Subscripció modular amb alta guiada',
  ctaTitle: 'Activa estos mòduls baix la teua pròpia marca',
  ctaCatalogSub:
    'Preparem el teu entorn en marca blanca amb migració assistida, domini propi i 0% de comissió per pista.',
  ctaModuleSub:
    'Incorpora este mòdul a la teua operativa diària amb acompanyament tècnic i migració ordenada.',
  ctaSecondary: 'Explorar demo',
  notFoundEyebrow: 'Error 404 · Mòdul no disponible',
  notFoundTitle: 'No hem trobat el mòdul sol·licitat.',
  notFoundDescPre: 'La ruta ',
  notFoundDescPost: ' no correspon a cap dels 9 mòduls actius de Setmio Pro.',
  notFoundBackHome: 'Tornar a l’Inici',
  modules: {
    'cuadrante-reservas': {
      categoryLabel: 'Operació i Pistes',
      title: 'Quadrant Intel·ligent i Reserves',
      breadcrumbTitle: 'Quadrant i Reserves',
      shortDesc: 'Agenda visual multi-seu amb tarifes dinàmiques, bloquejos ràpids i regles dinàmiques de reserva.',
      fullDesc:
        'Motor de reserves dissenyat per a evitar solapaments i reduir la gestió telefònica. Configura preus per franja, durada, tipus de pista o perfil d’usuari.',
      bullets: [
        'Tarifes punta/vall, abonaments d’hores i descomptes per a socis o empadronats',
        'Partits oberts i substitució àgil de jugadors abans del partit',
        'Vista unificada multi-seu per a grups i cadenes esportives',
        'Regles configurables d’antelació i anul·lació automàtica',
      ],
      applicableProfiles: ['Clubs de Pàdel', 'Administracions Públiques', 'Escoles'],
      workflowNotes: [
        'Reserves web, mòbil o des de recepció sincronitzades a l’instant',
        'Confirmació automàtica amb PIN d’accés i recordatori previ',
      ],
    },
    'escuela-academias': {
      categoryLabel: 'Escola i Equips',
      title: 'Escoles, Classes i Avaluacions',
      breadcrumbTitle: 'Escoles i Classes',
      shortDesc: 'Grups per nivell i edat, control d’assistència des de pista, recuperacions i cobrament recurrent.',
      fullDesc:
        'Organitza tota la gestió docent sense fulls de càlcul dispersos: assigna pistes, professors, recuperacions i quotes periòdiques automàtiques.',
      bullets: [
        'Places disponibles i llistes d’espera segmentades per nivell tècnic',
        'Passa llista des del mòbil del monitor en menys de 10 segons',
        'Gestió automàtica de baixes i recuperació de classes',
        'Informes periòdics d’evolució per a alumnes i famílies',
      ],
      applicableProfiles: ['Escoles i Acadèmies', 'Professors', 'Clubs de Pàdel'],
      workflowNotes: [
        'Connectat amb el quadrant per a evitar conflictes de disponibilitat de pista',
        'Cobrament mensual recurrent per domiciliació bancària i rebuts',
      ],
    },
    'torneos-ligas': {
      categoryLabel: 'Competició i Tornejos',
      title: 'Tornejos, Lligues i Circuits',
      breadcrumbTitle: 'Tornejos i Lligues',
      shortDesc: 'Inscripcions online, quadres automàtics, consolació, ordre de joc i rànquings vius.',
      fullDesc:
        'Automatitza des d’un torneig social de cap de setmana fins a un circuit federat multi-seu amb horaris i marcadors en directe.',
      bullets: [
        'Quadres eliminatoris, fases de grups, americans i lligues per jornades',
        'Tancament automàtic d’inscripcions i control de disponibilitat horària',
        'Actes digitals en taula arbitral i actualització immediata de rànquings',
        'Validació de llicències federatives i categories de joc',
      ],
      applicableProfiles: ['Federacions', 'Clubs de Pàdel', 'Equips'],
      workflowNotes: [
        'Inscripció i pagament per parella o equip des del web de l’organitzador',
        'Notificació automàtica de pista i hora en cada ronda',
      ],
    },
    'equipos-convocatorias': {
      categoryLabel: 'Escola i Equips',
      title: 'Gestió d’Equips i Alineacions',
      breadcrumbTitle: 'Gestió d’Equips',
      shortDesc: 'Plantilles, enquestes de disponibilitat, parelles, pot comú i estadístiques d’equip.',
      fullDesc:
        'Mòdul pensat tant per a clubs amb diversos equips de lliga com per a equips independents que gestionen la seua temporada.',
      bullets: [
        'Disponibilitat de jugadors per jornada i avisos de convocatòria',
        'Constructor d’alineacions amb criteri de dreta/revés i rànquing',
        'Control de quotes de lliga, equipacions i repartiment de despeses',
        'Estadístiques col·lectives i rendiment històric per parella',
      ],
      applicableProfiles: ['Equips', 'Clubs de Pàdel', 'Federacions'],
      workflowNotes: [
        'Operatiu independentment de quina seu aculla cada enfrontament',
        'Connectat amb la vista del jugador en Setmio Player',
      ],
    },
    'pagos-divididos': {
      categoryLabel: 'Ingressos i TPV',
      title: 'Pagaments Dividits, Moneder i SEPA',
      breadcrumbTitle: 'Pagaments i Moneder',
      shortDesc: 'Cobrament fraccionat per jugador, moneder de club bonificat i liquidació directa al teu compte.',
      fullDesc:
        'Assegura el cobrament íntegre de cada pista abans del partit sense intermediaris que retinguen els teus ingressos. Compatible amb Bizum, targeta, moneder i SEPA.',
      bullets: [
        'Cobrament dividit automàtic perquè cada jugador pague la seua part',
        'Liquidació directa a l’IBAN de l’entitat sense comissions per pista',
        'Bonificacions en recàrregues de moneder i abonaments prepagats',
        'Remeses bancàries SEPA per a quotes socials i escola',
        'Veri*factu (només Espanya) per al compliment de facturació i registre fiscal',
        'Conciliació per pista i devolucions automàtiques en termini o per pluja',
      ],
      applicableProfiles: ['Clubs de Pàdel', 'Escoles', 'Administracions Públiques'],
      workflowNotes: [
        'Zero gestió d’efectiu pendent en acabar el partit',
        'Devolucions automàtiques en anul·lacions dins de termini o per pluja',
      ],
    },
    'tpv-facturacion': {
      categoryLabel: 'Ingressos i TPV',
      title: 'TPV Bar, Botiga i Facturació',
      breadcrumbTitle: 'TPV i Facturació',
      shortDesc: 'Punt de venda tàctil, inventari pro-shop, test de pales i facturació fiscal certificada.',
      fullDesc:
        'Unifica la caixa de recepció, el bar i la botiga esportiva en un TPV àgil per a carregar consumicions directament sobre una pista activa.',
      bullets: [
        'Càrrec ràpid de begudes, boles o grips al compte dels jugadors',
        'Control d’estoc de botiga i lloguer/prova de pales (Test Center)',
        'Arqueigs diaris de caixa per mètode de pagament i torn',
        'Facturació adaptada a la normativa vigent a Espanya (Veri*factu / TicketBAI / SII)',
      ],
      applicableProfiles: ['Clubs de Pàdel', 'Escoles'],
      workflowNotes: [
        'Un únic tancament diari unificant reserves, escola i consum al bar',
        'Exportació comptable neta per a gestoria',
      ],
    },
    'asistente-ia': {
      categoryLabel: 'IA i Marca Blanca',
      title: 'Assistent IA d’Atenció i Reserves',
      breadcrumbTitle: 'Assistent IA',
      shortDesc: 'Atenció automàtica al web i WhatsApp per a consultar disponibilitat i resoldre dubtes.',
      fullDesc:
        'Reduïx el volum de telefonades i missatges manuals resolent consultes sobre horaris, tarifes, normativa i pistes lliures en segons.',
      bullets: [
        'Resposta instantània segons tarifes, horaris i regles reals del centre',
        'Canal connectat a WhatsApp oficial i giny web del club',
        'Derivació ordenada a recepció quan cal gestió humana',
        'Suport multiidioma automàtic adaptat a cada jugador',
      ],
      applicableProfiles: ['Clubs de Pàdel', 'Escoles', 'Administracions Públiques'],
      workflowNotes: [
        'Configurat amb la informació específica de cada seu',
        'Atenció contínua sense ampliar plantilla telefònica',
      ],
    },
    'marca-blanca': {
      categoryLabel: 'IA i Marca Blanca',
      title: 'Marca Blanca i Domini Propi',
      breadcrumbTitle: 'Marca Blanca',
      shortDesc: 'Web pública, portal de socis i domini segur baix la teua marca blanca, diferent de Setmio Player.',
      fullDesc:
        'Tota la relació digital succeïx baix el nom del teu club, federació o ajuntament, sense ofertes de competidors ni redireccions externes.',
      bullets: [
        'Configuració guiada de logotip, paleta de colors i imatges pròpies',
        'Connexió de domini personalitzat amb seguretat HTTPS automàtica',
        'App instal·lable al mòbil del soci amb la teua icona corporativa',
        'Personalització independent per a multi-seus o marques afiliades',
      ],
      applicableProfiles: ['Tots els perfils Setmio Pro'],
      workflowNotes: [
        'Activació de domini verificada des del tauler de control',
        'Aïllament estricte de dades i trànsit per a cada organització',
      ],
    },
    'domotica-accesos': {
      categoryLabel: 'Operació i Pistes',
      title: 'Domòtica i Accessos',
      breadcrumbTitle: 'Domòtica i Accessos',
      shortDesc: 'Capa d’execució física per a focus LED, panys amb PIN i lectors QR sincronitzada amb cada reserva.',
      fullDesc:
        'La domòtica de Setmio Pro executa físicament el quadrant: en confirmar un partit, activa focus LED, emet el PIN temporal i habilita accessos sense recepció.',
      bullets: [
        'Encesa i apagada de focus LED sincronitzada amb cada reserva',
        'Panys electrònics i torns amb codi PIN dinàmic temporal',
        'Lectors QR i validació mòbil per a entrar sense cues',
        'Compatible amb quadres elèctrics estàndard i electricista local',
      ],
      applicableProfiles: ['Clubs de Pàdel', 'Administracions Públiques', 'Escoles'],
      workflowNotes: [
        'Executa en el maquinari les ordres generades per Quadrant i Reserves (01)',
        'Memòria horària local per a operar fins i tot davant talls puntuals de xarxa',
      ],
    },
  },
  preview: {
    exampleLabel: 'Captura en entorn real',
    aiClubTitle: 'Club Pàdel Nord · Assistent IA',
    aiClubSub: 'WhatsApp oficial i giny web · Marca blanca',
    aiWhatsappBadge: 'WhatsApp oficial · Atenció contínua',
    aiUserMsg: 'Bon dia, quin horari teniu lliure demà a les 11:00 per a una pista coberta?',
    aiAssistantReplyPre: 'Bon dia! Demà a les 11:00 tens disponible la ',
    aiAssistantReplyCourt1: 'Pista 2 Coberta',
    aiAssistantReplyAnd: ' i la ',
    aiAssistantReplyCourt2: 'Pista 4 Panoràmica',
    aiAssistantReplyPrice: '. La tarifa soci en franja vall és de 18,00 € (4,50 € per jugador amb pagament dividit).',
    aiBtnBook: 'Reservar Pista 2 · 11:00',
    aiBtnPeak: 'Vore tarifes punta',
    aiTimestampNote: '10:22 · Resposta automàtica segons quadrant del club',
    aiConnectedHeading: 'Connectat al centre',
    aiAvailTitle: 'Disponibilitat real',
    aiAvailDesc: 'Consulta pistes lliures, llum inclosa i suplements sense intervenció manual.',
    aiHandoffTitle: 'Derivació a recepció',
    aiHandoffDesc: 'Si el soci demana factura especial o esdeveniment, transferix la conversa amb tot el context.',
    aiIdentityLabel: 'Identitat del club',
    gridHeader: 'Quadrant multi-seu · Hui',
    gridRateBadge: 'Tarifa vall / punta activa',
    gridCourts: [
      {
        court: 'Pista 1 · Indoor',
        slots: [
          { time: '18:00', status: 'Soci · Pagada', type: 'booked' },
          { time: '19:30', status: 'Lliure · 22 €', type: 'free' },
        ],
      },
      {
        court: 'Pista 2 · Vidre',
        slots: [
          { time: '18:00', status: 'Escola Nivell 3', type: 'school' },
          { time: '19:30', status: 'Pagament dividit 4/4', type: 'booked' },
        ],
      },
      {
        court: 'Pista 3 · Panoràmica',
        slots: [
          { time: '18:00', status: 'Lliure · 18 €', type: 'free' },
          { time: '19:30', status: 'Partit obert 3/4', type: 'school' },
        ],
      },
    ],
    schoolHeader: 'Grup Adult Nivell 3 · Dijous 18:30 · Pista 4',
    schoolBadge: 'Remesa SEPA activa',
    schoolStudents: [
      { name: 'Laura Martínez', note: 'Assistix hui · Safata i globus', badge: 'Confirmada' },
      { name: 'Carlos Ruiz', note: 'Assistix hui · Quota mensual al dia', badge: 'Confirmat' },
      { name: 'Sofía Gómez', note: 'Recuperació en forat divendres 19:00', badge: 'Recuperació' },
    ],
    tournHeader: 'Open Primavera · 2a Categoria · Quarts de Final',
    tournBadge: 'Acta arbitral en directe',
    tournMatches: [
      {
        court: 'Pista Central · 19:00',
        pairA: 'Navarro / Vidal',
        pairB: 'Torres / Blanco',
        score: '6-4  6-3',
        state: 'Finalitzat · Passen a semifinals',
      },
      {
        court: 'Pista 2 · 20:15',
        pairA: 'Ramos / Gil',
        pairB: 'Castro / León',
        score: '7-5  3-2',
        state: 'En joc · Rànquing actualitzat al tancament',
      },
    ],
    teamHeader: 'Equip Alameda A · Convocatòria Jornada 6',
    teamBadge: 'Alineació publicada',
    teamPairs: [
      { label: 'Parella 1 · Rànquing 1', players: 'M. Prieto (Dreta) + A. Soler (Revés)' },
      { label: 'Parella 2 · Rànquing 2', players: 'J. Mena (Dreta) + D. Pardo (Revés)' },
      { label: 'Parella 3 · Rànquing 3', players: 'R. Cano (Dreta) + L. Vera (Revés)' },
    ],
    payHeader: 'Reserva #4821 · Pista 2 Vidre · 24,00 € total',
    payBadge: '0 € comissions per pista',
    payRows: [
      { player: 'Jugador 1 (Titular)', method: 'Bizum · 6,00 €', paid: true, paidLabel: 'Cobrat a l’IBAN', pendingLabel: 'Pendent abans d’entrar' },
      { player: 'Jugador 2', method: 'Moneder club · 6,00 €', paid: true, paidLabel: 'Cobrat a l’IBAN', pendingLabel: 'Pendent abans d’entrar' },
      { player: 'Jugador 3', method: 'Targeta · 6,00 €', paid: true, paidLabel: 'Cobrat a l’IBAN', pendingLabel: 'Pendent abans d’entrar' },
      { player: 'Jugador 4', method: 'Enllaç enviat · 6,00 €', paid: false, paidLabel: 'Cobrat a l’IBAN', pendingLabel: 'Pendent abans d’entrar' },
    ],
    posHeader: 'TPV Recepció · Càrrec ràpid a Pista 3',
    posBadge: 'Veri*factu · Tancament diari unificat',
    posLines: [
      { item: '3x Aigua mineral 500 ml', price: '4,50 €' },
      { item: '1x Pot de boles Pro', price: '6,50 €' },
      { item: '1x Prova de pala Test Center', price: '5,00 €' },
    ],
    posTotalLabel: 'Total compte de pista',
    posNote: 'Tiquet fiscal emés i conciliat en caixa del torn vesprada.',
    wlHeader: 'Entorn propi · https://reserves.clubpadelalameda.es',
    wlBadge: 'SSL + App instal·lable',
    wlCard1Title: 'Web pública baix el teu domini',
    wlCard1Desc: 'Els teus jugadors reserven pistes, classes i abonaments dins del teu web sense aparadors tercers.',
    wlCard2Title: 'Icona i identitat al mòbil',
    wlCard2Desc: 'El soci instal·la l’app directa del club amb el teu logotip, colors i accés amb PIN.',
  },
  domotica: {
    pageTitle: 'Domòtica per a Pistes de Pàdel | Encesa LED i Accessos PIN — Setmio',
    breadcrumb: 'Domòtica i Accessos',
    heroEyebrow: 'Automatització de Pistes · Mòdul 09',
    heroTitle: 'Llums LED i obertura per PIN sense personal a recepció.',
    heroSubtitle:
      'Capa física vinculada a cada reserva confirmada: encesa programada de focus, obertura autònoma de pistes i control elèctric.',
    advantageExtra:
      'Executa en la teua instal·lació elèctrica i panys les ordres generades pel quadrant sense claus ni encesa manual.',
    simTitle: 'Simulador d’accés i llum a pista',
    simSub: 'Prova com respon el controlador quan un jugador introduïx el PIN de la seua reserva.',
    simCourtLabel: 'Pista 2 · Panoràmica',
    simPinTitle: 'Codi PIN temporal actiu',
    simPinSub: 'Vàlid 10 min abans i 10 min després de la franja reservada.',
    simLedTitle: 'Focus LED de pista',
    simLedOn: 'ENCESOS',
    simLedOff: 'APAGATS',
    simBookingActive: 'Reserva validada · Llum i porta habilitades',
    simBookingPending: 'Esperant validació d’accés',
    simInputLabel: 'Introduïx el codi PIN de prova',
    simSubmit: 'Validar accés',
    simReset: 'Restablir simulació',
    simSuccessMsg: 'Accés concedit. Porta desbloquejada i focus LED activats.',
    simErrorMsg: 'PIN incorrecte. Introduïx 4829# per a simular una reserva confirmada.',
    simFootnote: 'Memòria horària local inclosa: opera fins i tot amb talls puntuals de xarxa.',
    catalogEyebrow: 'Equipament compatible',
    catalogTitle: 'Maquinari sincronitzat amb les teues reserves.',
    catalogSubtitle: 'Desplegament net en quadres elèctrics estàndard amb el teu electricista habitual.',
    filterAria: 'Filtrar automatització',
    filters: {
      all: 'Tot el maquinari',
      energy: 'Il·luminació i Energia',
      access: 'Control d’Accessos',
      media: 'Pistes i Senyalització',
    },
    items: {
      'iluminacion-led': {
        categoryLabel: 'Il·luminació i Energia',
        title: 'Control d’Il·luminació LED per Pista',
        desc: 'Encesa i apagada sincronitzada automàticament amb cada reserva confirmada, classe o torneig.',
        specs: [
          'Encesa de cortesia 5 minuts abans del partit',
          'Apagada retardada configurable per a una eixida segura',
          'Memòria horària local davant talls puntuals de xarxa',
          'Activació manual puntual des del quadrant en recepció',
        ],
        benefit: 'Evita focus encesos sense partit',
      },
      'accesos-pin': {
        categoryLabel: 'Control d’Accessos',
        title: 'Panys i Torns amb PIN Dinàmic',
        desc: 'Cada jugador rep un codi únic vàlid exclusivament durant la franja reservada.',
        specs: [
          'Generació automàtica en confirmar la reserva o pagament dividit',
          'Finestra temporal estricta d’accés previ i eixida',
          'Compatible amb portes de vidre, cancel·les i torns d’entrada',
          'Registre auditable d’accessos per a clubs i ajuntaments',
        ],
        benefit: 'Operació autònoma sense entrega de claus',
      },
      'climatizacion-indoor': {
        categoryLabel: 'Il·luminació i Energia',
        title: 'Climatització i Deshumidificació Indoor',
        desc: 'Programació intel·ligent d’extracció i clima en naus cobertes segons ocupació real.',
        specs: [
          'Arrancada vinculada al percentatge d’ocupació per franja',
          'Apagada automàtica en finalitzar l’última reserva del dia',
          'Prevenció de condensació en vidres i gespa',
          'Control per zones de pista o vestuaris',
        ],
        benefit: 'Eficiència tèrmica en naus indoor',
      },
      'lectura-qr': {
        categoryLabel: 'Control d’Accessos',
        title: 'Lectors QR i Accés des del Mòbil',
        desc: 'Validació instantània en l’entrada o recepció mitjançant el passi de reserva al mòbil.',
        specs: [
          'Lectura ràpida des de pantalla mòbil sense aplicacions addicionals',
          'Validació d’abonaments de soci i reserves confirmades',
          'Control diferenciat per a socis, abonats o alumnes',
          'Integració directa amb el quadrant del club',
        ],
        benefit: 'Entrada àgil sense cues en hores punta',
      },
      'grabacion-puntos': {
        categoryLabel: 'Pistes i Senyalització',
        title: 'Càmeres de Repetició i Marcadors',
        desc: 'Botó a pista o app per a guardar els millors punts i mostrar el marcador en pantalla.',
        specs: [
          'Inici i tancament automàtics vinculats a l’horari del partit',
          'Descàrrega directa del vídeo per als jugadors participants',
          'Marcador visible en pantalla de pista sincronitzat des del mòbil',
          'Sense gravació de sessions no autoritzades',
        ],
        benefit: 'Valor afegit diferencial per als socis',
      },
      'pantallas-sede': {
        categoryLabel: 'Pistes i Senyalització',
        title: 'Pantalles Informatives de Seu',
        desc: 'Monitors en recepció o zona social mostrant pròximes pistes, partits oberts i quadres.',
        specs: [
          'Actualització automàtica de l’ordre de joc i pistes assignades',
          'Vista neta d’horaris per a tornejos i lligues de cap de setmana',
          'Mode dia i nit d’acord amb la identitat del club',
          'Funciona en qualsevol navegador de Smart TV o monitor',
        ],
        benefit: 'Orientació immediata al club',
      },
    },
    workflowEyebrow: 'Seqüència a pista',
    workflowTitle: 'De la reserva confirmada a l’encesa automàtica.',
    workflowSteps: [
      {
        number: '01',
        title: 'Confirmació al quadrant',
        desc: 'El mòdul 01 valida una reserva, classe d’escola o partit de torneig amb data i pista exacta.',
      },
      {
        number: '02',
        title: 'Emissió de PIN o passi QR',
        desc: 'Es genera a l’instant una credencial única amb validesa temporal estricta per a les portes.',
      },
      {
        number: '03',
        title: 'Encesa LED automàtica',
        desc: 'El quadre elèctric activa els focus minuts abans de l’inici perquè tot estiga llest.',
      },
      {
        number: '04',
        title: 'Tancament temporal i registre',
        desc: 'En acabar la franja i el marge de cortesia, s’apaguen els llums i es guarda el registre.',
      },
    ],
    idealEyebrow: 'Aplicació directa',
    idealTitle: 'On aporta més valor l’automatització?',
    idealSub: 'Instal·lació modular adaptada tant a clubs privats com a pistes municipals.',
    idealProfiles: [
      {
        id: 'clubes',
        title: 'Clubs de Pàdel',
        desc: 'Amplia franges de matinada i nit sense ampliar torns presencials ni despeses innecessàries de llum.',
        cta: 'Vore solució Clubs',
      },
      {
        id: 'administraciones',
        title: 'Administracions Públiques',
        desc: 'Obertura ciutadana per PIN sense conserge i control auditable d’ocupació en pistes municipals.',
        cta: 'Vore solució Administracions',
      },
      {
        id: 'escuelas',
        title: 'Acadèmies i Escoles',
        desc: 'Encesa programada segons horari docent i accés directe de professors a les pistes assignades.',
        cta: 'Vore solució Escoles',
      },
    ],
    ctaEyebrow: 'Setmio Pro · Domòtica i Accessos',
    ctaTitle: 'Automatitza les teues pistes amb connexió directa al quadrant',
    ctaSubtitle:
      'Revisem el teu quadre elèctric i definim l’esquema de relés i panys PIN adaptat sense obra civil.',
  },
};

const EU_FEATURES: FeaturesCopy = {
  pageTitle: 'Pro Moduluak | Erreserbak, Domotika, Eskolak eta Ordainketak — Setmio Pro',
  modulePageSuffix: 'Setmio Pro Moduluak',
  notFoundPageTitle: 'Modulua ez da aurkitu | Pro Moduluak — Setmio Pro',
  breadcrumbFeatures: 'Pro Moduluak',
  backToProLabel: 'Setmio Pro-ra itzuli',
  viewProPricingCta: 'Pro prezioak ikusi',
  heroEyebrow: 'Setmio Pro · Pro Moduluak',
  heroTitle: '9 modulu konektatuta zure klubaren edo erakundearen markapean.',
  heroSubtitle:
    'Egoitza anitzeko agendatik eta ordainketa banatuetatik pisten domotikara, eskolara eta IA laguntzailera. Zurekin hazteko prest dagoen oinarri sendoa.',
  filterAria: 'Iragazi moduluak arloka',
  categories: {
    all: 'Denak',
    operacion: 'Eragiketa eta Pistak',
    escuela: 'Eskola eta Taldeak',
    competicion: 'Txapelketak eta Ligak',
    ingresos: 'Diru-sarrerak eta TPV',
    ia: 'IA eta Marka Zuria',
  },
  viewDetail: 'Xehetasuna ikusi',
  backToAll: 'Ikusi 9 moduluak',
  advantageLabel: 'Modulu konektatua',
  capabilitiesHeading: 'Barne dauden gaitasunak',
  capabilitiesSub: 'Lehenengo egunetik webean eta mugikorrean lan egiteko prest.',
  workflowHeading: 'Lan-fluxua',
  profilesHeading: 'Gehien aprobetxatzen duten profilak',
  relatedHeading: 'Ekosistemako beste modulu batzuk',
  relatedCountTemplate: '{count} modulu konektatu',
  viewAllModules: 'Ikusi 9 moduluak',
  prevRelatedAria: 'Aurrekoa',
  nextRelatedAria: 'Hurrengoa',
  ctaEyebrow: 'Setmio Pro · Harpidetza modularra alta gidatuarekin',
  ctaTitle: 'Aktibatu modulu hauek zure markapean',
  ctaCatalogSub:
    'Zure marka zuriko ingurunea prestatzen dugu datu-migrazio lagunduarekin, domeinu propioarekin eta pistako %0 komisioarekin.',
  ctaModuleSub:
    'Txertatu modulu hau zure eguneroko eragiketan laguntza teknikoarekin eta migrazio ordenatuarekin.',
  ctaSecondary: 'Demoa arakatu',
  notFoundEyebrow: '404 errorea · Modulua ez dago erabilgarri',
  notFoundTitle: 'Ez dugu eskatutako modulua aurkitu.',
  notFoundDescPre: 'Bide hau: ',
  notFoundDescPost: ' ez dator bat Setmio Pro-ko 9 modulu aktiboekin.',
  notFoundBackHome: 'Itzuli Hasierara',
  modules: {
    'cuadrante-reservas': {
      categoryLabel: 'Eragiketa eta Pistak',
      title: 'Koadrante Adimenduna eta Erreserbak',
      breadcrumbTitle: 'Koadrantea eta Erreserbak',
      shortDesc: 'Egoitza anitzeko agenda bisuala tarifa dinamikoekin, blokeo azkarrekin eta erreserba-arau dinamikoekin.',
      fullDesc:
        'Gainjartzeak saihesteko eta telefono bidezko kudeaketa murrizteko sortutako erreserba-motorra. Konfiguratu tarifak ordutegiaren, iraupenaren eta profilaren arabera.',
      bullets: [
        'Punta eta haran tarifak, ordu-bonuak eta bazkide edo erroldatuentzako deskontuak',
        'Partida irekiak eta jokalarien ordezkapen arina jokatu aurretik',
        'Egoitza anitzeko ikuspegi bateratua klub-kate eta kirol-guneetarako',
        'Aurrerapen-arauak eta ezeztapen automatiko konfiguragarriak',
      ],
      applicableProfiles: ['Padel Klubak', 'Administrazio Publikoak', 'Eskolak'],
      workflowNotes: [
        'Web, mugikor eta harrerako erreserbak berehala sinkronizatuta',
        'Berrespen automatikoa sarbide-PINarekin eta aurreko abisuarekin',
      ],
    },
    'escuela-academias': {
      categoryLabel: 'Eskola eta Taldeak',
      title: 'Eskolak, Klaseak eta Ebaluazioak',
      breadcrumbTitle: 'Eskolak eta Klaseak',
      shortDesc: 'Maila eta adinaren araberako taldeak, pistatik bertatik asistentzia, berreskuratzeak eta kuota errepikakorrak.',
      fullDesc:
        'Antolatu irakaskuntza-jarduera osoa kalkulu-orririk gabe: esleitu pistak, monitoreak, klase-berreskuratzeak eta hileko kuota automatikoak.',
      bullets: [
        'Plaza libreak eta itxaron-zerrendak maila teknikoaren arabera',
        'Asistentzia-kontrola monitorearen mugikorretik 10 segundo baino gutxiagoan',
        'Hutsegiteen eta berreskuratze-klaseen kudeaketa automatikoa',
        'Aurrerapen-txostenak ikasle eta familientzat aldizka',
      ],
      applicableProfiles: ['Eskolak eta Akademiak', 'Irakasleak', 'Padel Klubak'],
      workflowNotes: [
        'Koadrantearekin lotuta pisten erabilgarritasun-gatazkak ekiditeko',
        'Hileko banku-helbideratze errepikakorrak eta ordainagiriak automatikoki',
      ],
    },
    'torneos-ligas': {
      categoryLabel: 'Txapelketak eta Ligak',
      title: 'Txapelketak, Ligak eta Zirkuituak',
      breadcrumbTitle: 'Txapelketak eta Ligak',
      shortDesc: 'Online izen-emateak, koadro automatikoak, kontsolazioa, joko-ordena eta sailkapen biziak.',
      fullDesc:
        'Automatizatu asteburuko txapelketa sozialetatik egoitza anitzeko zirkuitu federatuetaraino, zuzeneko ordutegi eta markagailuekin.',
      bullets: [
        'Kanporaketa-koadroak, multzo-faseak, amerikarrak eta jardunaldiko ligak',
        'Izen-emateen itxiera automatikoa eta ordutegi-mugak kontuan hartuta',
        'Epaile-aktak digitalki eta sailkapenaren berehalako eguneratzea',
        'Lizentzia federatiboen eta joko-kategorien balioztatzea',
      ],
      applicableProfiles: ['Federazioak', 'Padel Klubak', 'Taldeak'],
      workflowNotes: [
        'Bikote edo taldeka online izen-ematea eta ordainketa antolatzailearen webean',
        'Txanda bakoitzeko pista eta orduaren jakinarazpen automatikoa',
      ],
    },
    'equipos-convocatorias': {
      categoryLabel: 'Eskola eta Taldeak',
      title: 'Taldeen eta Lerrokatzeen Kudeaketa',
      breadcrumbTitle: 'Taldeen Kudeaketa',
      shortDesc: 'Plantillak, eskuragarritasun inkestak, bikoteen osaera, kutxa bateratua eta talde estatistikak.',
      fullDesc:
        'Ligako taldeak dituzten klubentzat zein beren denboraldia zuzenean kudeatzen duten talde independenteentzat pentsatutako modulua.',
      bullets: [
        'Jardunaldi bakoitzeko jokalarien erabilgarritasuna eta deialdi-abisuak',
        'Lerrokatze-eraikitzailea eskuin/ezker aldearen eta rankingaren arabera',
        'Liga-kuoten, ekipamenduen eta gastu-banaketaren kontrola',
        'Taldeko estatistikak eta bikote bakoitzaren errendimendu historikoa',
      ],
      applicableProfiles: ['Taldeak', 'Padel Klubak', 'Federazioak'],
      workflowNotes: [
        'Erabilgarri taldeak partida edozein klubetan jokatzen duela ere',
        'Setmio Playerreko jokalari-ikuspegiarekin konektatua',
      ],
    },
    'pagos-divididos': {
      categoryLabel: 'Diru-sarrerak eta TPV',
      title: 'Ordainketa Banatuak, Diru-zorroa eta SEPA',
      breadcrumbTitle: 'Ordainketak eta Diru-zorroa',
      shortDesc: 'Jokalari bakoitzeko kobrantza zatikatua, klubeko diru-zorro hobariduna eta zuzeneko likidazioa zure kontuan.',
      fullDesc:
        'Ziurtatu pista bakoitzaren kobrantza osoa jokatu aurretik zure dirua atxikitzen duten bitartekaririk gabe. Bizum, txartel, diru-zorro eta SEPArekin bateragarria.',
      bullets: [
        'Kobrantza zatitu automatikoa jokalari bakoitzak bere zatia ordain dezan',
        'Zuzeneko likidazioa erakundearen IBANean pistako komisiorik gabe',
        'Aurrez ordaindutako bonuak eta diru-zorroko karga hobaridunak',
        'SEPA banku-igorpenak bazkide eta eskolako kuotetarako',
        'Veri*factu (Espainia bakarrik) fakturazio-betebehar fiskaletarako',
        'Pistako bateratze finantzarioa eta itzulketa automatikoak euriagatik edo epe barruan',
      ],
      applicableProfiles: ['Padel Klubak', 'Eskolak', 'Administrazio Publikoak'],
      workflowNotes: [
        'Partida amaitzean zero eskudiru-kudeaketa zain harreran',
        'Itzulketa automatikoak epe barruko ezeztapenetan edo euriagatik',
      ],
    },
    'tpv-facturacion': {
      categoryLabel: 'Diru-sarrerak eta TPV',
      title: 'Tabernako TPV, Denda eta Fakturazioa',
      breadcrumbTitle: 'TPV eta Fakturazioa',
      shortDesc: 'Ukipen-salmenta puntua, pro-shop inbentarioa, pala probak eta ziurtatutako zerga fakturazioa.',
      fullDesc:
        'Bateratu harrera, tabernako barra eta kirol-denda TPV arin batean, kontsumizioak pista aktibo baten kontuan zuzenean kargatzeko.',
      bullets: [
        'Edariak, pilotak edo gripak jokalarien kontura berehala kargatzea',
        'Dendako stock-kontrola eta palen alokairu edo proba (Test Center)',
        'Eguneroko kutxa-itxierak ordainketa-metodoaren eta txandaren arabera',
        'Indarreko zerga-araudira egokitutako fakturazioa (Veri*factu / TicketBAI / SII)',
      ],
      applicableProfiles: ['Padel Klubak', 'Eskolak'],
      workflowNotes: [
        'Eguneroko itxiera bakarra erreserbak, eskola eta tabernako kontsumoa bateratuz',
        'Kontabilitate-esportazio garbia aholkularitzarako',
      ],
    },
    'asistente-ia': {
      categoryLabel: 'IA eta Marka Zuria',
      title: 'Arreta eta Erreserben IA Laguntzailea',
      breadcrumbTitle: 'IA Laguntzailea',
      shortDesc: 'Webean eta WhatsAppen arreta automatikoa pisten erabilgarritasuna eta zalantzak argitzeko.',
      fullDesc:
        'Murriztu dei eta mezu errepikakorrak ordutegiei, tarifei, araudiari eta pista libreei buruzko galderak segundotan erantzunez.',
      bullets: [
        'Berehalako erantzunak zentroko benetako tarifa, ordutegi eta arauen arabera',
        'WhatsApp ofizialera eta webguneko widgetera konektatutako arreta-kanala',
        'Harrerara bideratze ordenatua giza esku-hartzea behar denean',
        'Hizkuntza anitzeko euskarri automatikoa jokalari bakoitzari egokitua',
      ],
      applicableProfiles: ['Padel Klubak', 'Eskolak', 'Administrazio Publikoak'],
      workflowNotes: [
        'Egoitza bakoitzeko informazio zehatzarekin konfiguratua',
        'Etengabeko arreta 24/7 telefono-txandak handitu gabe',
      ],
    },
    'marca-blanca': {
      categoryLabel: 'IA eta Marka Zuria',
      title: 'Marka Zuria eta Domeinu Propioa',
      breadcrumbTitle: 'Marka Zuria',
      shortDesc: 'Webgune publikoa, bazkideen ataria eta domeinu segurua zure marka zuripean, Setmio Playerretik bereizita.',
      fullDesc:
        'Harreman digital guztia zure klubaren, federazioaren edo udalaren izenpean gertatzen da, lehiakideen eskaintzarik gabe.',
      bullets: [
        'Logotipoaren, kolore-paletaren eta irudi propioen konfigurazio gidatua',
        'Domeinu pertsonalizatuaren konexioa HTTPS segurtasun automatikoarekin',
        'Bazkidearen mugikorrean instalatzeko moduko appa zure ikonoarekin',
        'Egoitza anitzetarako edo marka elkartuetarako pertsonalizazio independentea',
      ],
      applicableProfiles: ['Setmio Pro profil guztiak'],
      workflowNotes: [
        'Domeinuaren aktibazio egiaztatua kontrol-paneletik',
        'Datu eta trafikoaren isolamendu zorrotza erakunde bakoitzarentzat',
      ],
    },
    'domotica-accesos': {
      categoryLabel: 'Eragiketa eta Pistak',
      title: 'Domotika eta Sarbideak',
      breadcrumbTitle: 'Domotika eta Sarbideak',
      shortDesc: 'LED fokuetarako, PIN bidezko sarrailetarako eta QR irakurgailuetarako exekuzio fisikoa erreserba bakoitzarekin sinkronizatuta.',
      fullDesc:
        'Setmio Pro-ren domotikak erreserba-koadrantearen aginduak fisikoki gauzatzen ditu: argiak pizten ditu, PIN tenporala sortzen du eta ateak irekitzen ditu.',
      bullets: [
        'LED fokuen pizte eta itzaltze automatikoa erreserba bakoitzarekin sinkronizatua',
        'Sarraila elektronikoak eta tornuak PIN dinamiko tenporalarekin',
        'QR irakurgailuak eta mugikorreko balioztatzea ilararik gabe sartzeko',
        'Koadro elektriko estandarrekin eta ohiko instalatzailearekin bateragarria',
      ],
      applicableProfiles: ['Padel Klubak', 'Administrazio Publikoak', 'Eskolak'],
      workflowNotes: [
        'Koadrantea eta Erreserbak (01) moduluak sortutako aginduak gauzatzen ditu',
        'Tokiko ordutegi-memoria argia eta sarbidea mantentzeko sare-mozketa puntualetan',
      ],
    },
  },
  preview: {
    exampleLabel: 'Ikuspegia ingurune errealean',
    aiClubTitle: 'Club Padel Iparra · IA Laguntzailea',
    aiClubSub: 'WhatsApp ofiziala eta web widgeta · Marka zuria',
    aiWhatsappBadge: 'WhatsApp ofiziala · Etengabeko arreta',
    aiUserMsg: 'Egun on, bihar 11:00etan pista estali bat libre duzue?',
    aiAssistantReplyPre: 'Egun on! Bihar 11:00etan libre daude ',
    aiAssistantReplyCourt1: '2. Pista Estalia',
    aiAssistantReplyAnd: ' eta ',
    aiAssistantReplyCourt2: '4. Pista Panoramikoa',
    aiAssistantReplyPrice: '. Bazkideentzako haran-orduko tarifa 18,00 € da (4,50 € jokalari bakoitzak ordainketa banatuarekin).',
    aiBtnBook: 'Erreserbatu 2. Pista · 11:00',
    aiBtnPeak: 'Ikusi punta-orduko tarifak',
    aiTimestampNote: '10:22 · Klubeko koadrantearen araberako erantzun automatikoa',
    aiConnectedHeading: 'Zentroarekin konektatua',
    aiAvailTitle: 'Benetako erabilgarritasuna',
    aiAvailDesc: 'Pista libreak, argiztapena eta gehigarriak kontsultatzen ditu eskuzko lanik gabe.',
    aiHandoffTitle: 'Harrerara bideratzea',
    aiHandoffDesc: 'Bazkideak faktura berezia edo ekitaldia eskatzen badu, elkarrizketa testuinguru osoarekin pasatzen du.',
    aiIdentityLabel: 'Klubaren identitatea',
    gridHeader: 'Egoitza anitzeko koadrantea · Gaur',
    gridRateBadge: 'Haran / punta tarifa aktibo',
    gridCourts: [
      {
        court: '1. Pista · Indoor',
        slots: [
          { time: '18:00', status: 'Bazkidea · Ordaindua', type: 'booked' },
          { time: '19:30', status: 'Libre · 22 €', type: 'free' },
        ],
      },
      {
        court: '2. Pista · Kristala',
        slots: [
          { time: '18:00', status: 'Eskola 3. Maila', type: 'school' },
          { time: '19:30', status: 'Ordainketa banatua 4/4', type: 'booked' },
        ],
      },
      {
        court: '3. Pista · Panoramikoa',
        slots: [
          { time: '18:00', status: 'Libre · 18 €', type: 'free' },
          { time: '19:30', status: 'Partida irekia 3/4', type: 'school' },
        ],
      },
    ],
    schoolHeader: 'Helduen Taldea 3. Maila · Osteguna 18:30 · 4. Pista',
    schoolBadge: 'SEPA igorpena aktibo',
    schoolStudents: [
      { name: 'Laura Martínez', note: 'Gaur bertaratzen da · Bandeja eta globoa', badge: 'Baieztatua' },
      { name: 'Carlos Ruiz', note: 'Gaur bertaratzen da · Hileko kuota egunean', badge: 'Baieztatua' },
      { name: 'Sofía Gómez', note: 'Berreskurapena ostiraleko 19:00etan', badge: 'Berreskurapena' },
    ],
    tournHeader: 'Udaberriko Opena · 2. Kategoria · Final-laurdenak',
    tournBadge: 'Zuzeneko epaile-akta',
    tournMatches: [
      {
        court: 'Pista Nagusia · 19:00',
        pairA: 'Navarro / Vidal',
        pairB: 'Torres / Blanco',
        score: '6-4  6-3',
        state: 'Amaitua · Finalaurrekora pasatu dira',
      },
      {
        court: '2. Pista · 20:15',
        pairA: 'Ramos / Gil',
        pairB: 'Castro / León',
        score: '7-5  3-2',
        state: 'Jokoan · Sailkapena itxieran eguneratua',
      },
    ],
    teamHeader: 'Alameda A Taldea · 6. Jardunaldiko Deialdia',
    teamBadge: 'Lerrokatzea argitaratua',
    teamPairs: [
      { label: '1. Bikotea · 1. Ranking', players: 'M. Prieto (Eskuina) + A. Soler (Errebesa)' },
      { label: '2. Bikotea · 2. Ranking', players: 'J. Mena (Eskuina) + D. Pardo (Errebesa)' },
      { label: '3. Bikotea · 3. Ranking', players: 'R. Cano (Eskuina) + L. Vera (Errebesa)' },
    ],
    payHeader: '#4821 Erreserba · 2. Pista Kristala · 24,00 € guztira',
    payBadge: '0 € komisio pistako',
    payRows: [
      { player: '1. Jokalaria (Titularra)', method: 'Bizum · 6,00 €', paid: true, paidLabel: 'IBANean kobratua', pendingLabel: 'Sartu aurretik ordaintzeke' },
      { player: '2. Jokalaria', method: 'Klubeko diru-zorroa · 6,00 €', paid: true, paidLabel: 'IBANean kobratua', pendingLabel: 'Sartu aurretik ordaintzeke' },
      { player: '3. Jokalaria', method: 'Txartela · 6,00 €', paid: true, paidLabel: 'IBANean kobratua', pendingLabel: 'Sartu aurretik ordaintzeke' },
      { player: '4. Jokalaria', method: 'Esteka bidalia · 6,00 €', paid: false, paidLabel: 'IBANean kobratua', pendingLabel: 'Sartu aurretik ordaintzeke' },
    ],
    posHeader: 'Harrerako TPV · Kargu azkarra 3. Pistan',
    posBadge: 'Veri*factu · Eguneroko itxiera bateratua',
    posLines: [
      { item: '3x Ur minerala 500 ml', price: '4,50 €' },
      { item: '1x Pro pilota-pote bat', price: '6,50 €' },
      { item: '1x Test Center pala proba', price: '5,00 €' },
    ],
    posTotalLabel: 'Pistako kontua guztira',
    posNote: 'Zerga-tiketa jaulkita eta arratsaldeko txandako kutxan bateratua.',
    wlHeader: 'Ingurune propioa · https://erreserbak.alamedapadel.eus',
    wlBadge: 'SSL + App instalagarria',
    wlCard1Title: 'Webgune publikoa zure domeinupean',
    wlCard1Desc: 'Zure jokalariek pistak, klaseak eta bonuak erreserbatzen dituzte zure webean kanpoko ataririk gabe.',
    wlCard2Title: 'Ikonoa eta identitatea mugikorrean',
    wlCard2Desc: 'Bazkideak klubaren app zuzena instalatzen du zure logotipoarekin, koloreekin eta PIN sarbidearekin.',
  },
  domotica: {
    pageTitle: 'Padel Pisten Domotika | LED Piztea eta PIN Sarbideak — Setmio',
    breadcrumb: 'Domotika eta Sarbideak',
    heroEyebrow: 'Pisten Automatizazioa · 09. Modulua',
    heroTitle: 'LED argiak eta PIN bidezko irekiera harreran langilerik gabe.',
    heroSubtitle:
      'Baieztatutako erreserba bakoitzari lotutako exekuzio fisikoa: fokuen pizte programatua, ate-irekiera autonomoa eta kontrol elektrikoa.',
    advantageExtra:
      'Zure instalazio elektrikoan eta sarrailetan erreserba-koadranteak sortutako aginduak gauzatzen ditu giltzarik gabe.',
    simTitle: 'Pistako sarbide eta argi simulagailua',
    simSub: 'Probatu nola erantzuten duen kontrolagailuak jokalari batek bere erreserbako PINa sartzean.',
    simCourtLabel: '2. Pista · Panoramikoa',
    simPinTitle: 'PIN tenporal aktiboa',
    simPinSub: 'Erreserbatutako tartea baino 10 min lehenago eta 10 min geroago baliozkoa.',
    simLedTitle: 'Pistako LED fokuak',
    simLedOn: 'PIZTUTA',
    simLedOff: 'ITZALITA',
    simBookingActive: 'Erreserba balioztatua · Argia eta atea gaituta',
    simBookingPending: 'Sarbidearen balioztatzearen zain',
    simInputLabel: 'Sartu probako PIN kodea',
    simSubmit: 'Sarbidea balioztatu',
    simReset: 'Berrezarri simulazioa',
    simSuccessMsg: 'Sarbidea onartuta. Atea desblokeatu eta LED fokuak piztu dira.',
    simErrorMsg: 'PIN okerra. Sartu 4829# baieztatutako erreserba simulatzeko.',
    simFootnote: 'Tokiko ordutegi-memoria barne: sareko mozketa puntualetan ere funtzionatzen du.',
    catalogEyebrow: 'Ekipamendu bateragarria',
    catalogTitle: 'Zure erreserbekin sinkronizatutako hardwarea.',
    catalogSubtitle: 'Koadro elektriko estandarretan instalazio garbia zure ohiko argiketariarekin.',
    filterAria: 'Iragazi automatizazioa',
    filters: {
      all: 'Hardware guztia',
      energy: 'Argiztapena eta Energia',
      access: 'Sarbide Kontrola',
      media: 'Pistak eta Seinaleztapena',
    },
    items: {
      'iluminacion-led': {
        categoryLabel: 'Argiztapena eta Energia',
        title: 'Pistako LED Argiztapen Kontrola',
        desc: 'Baieztatutako erreserba, klase edo txapelketa bakoitzarekin automatikoki sinkronizatutako piztea eta itzaltzea.',
        specs: [
          'Kortesiazko piztea partida hasi baino 5 minutu lehenago',
          'Irteera segururako itzaltze atzeratu konfiguragarria',
          'Tokiko ordutegi-memoria sare-mozketen aurrean',
          'Eskuzko aktibazio puntuala harrerako koadrantetik',
        ],
        benefit: 'Fokuak partidarik gabe piztuta geratzea saihesten du',
      },
      'accesos-pin': {
        categoryLabel: 'Sarbide Kontrola',
        title: 'PIN Dinamikodun Sarrailak eta Tornuak',
        desc: 'Jokalari bakoitzak kode bakarra jasotzen du, erreserbatutako tartean soilik baliozkoa.',
        specs: [
          'Sorkuntza automatikoa erreserba edo ordainketa banatua berrestean',
          'Aurretiko sarrerako eta irteerako denbora-leiho zorrotza',
          'Oinezkoen ate, hesi eta sarrera-tornuekin bateragarria',
          'Sarbideen erregistro ikuskagarria klub eta udalentzat',
        ],
        benefit: 'Funtzionamendu autonomoa giltzarik eman gabe',
      },
      'climatizacion-indoor': {
        categoryLabel: 'Argiztapena eta Energia',
        title: 'Indoor Klimatizazioa eta Deshezegailuak',
        desc: 'Pabiloi estalietako aireztapen eta klima programazio adimenduna benetako okupazioaren arabera.',
        specs: [
          'Ordutegi-okupazioaren ehunekoari lotutako abiaraztea',
          'Itzaltze automatikoa eguneko azken partida amaitzean',
          'Kristal eta belarreko kondentsazioaren prebentzioa',
          'Pista-eremu edo aldageletako gune-kontrola',
        ],
        benefit: 'Eraginkortasun termikoa indoor instalazioetan',
      },
      'lectura-qr': {
        categoryLabel: 'Sarbide Kontrola',
        title: 'QR Irakurgailuak eta Mugikorreko Sarbidea',
        desc: 'Berehalako balioztatzea sarreran edo harreran mugikorreko erreserba-pasearen bidez.',
        specs: [
          'Irakurketa azkarra mugikorreko pantailatik aplikazio gehigarririk gabe',
          'Bazkide-bonuen eta baieztatutako erreserben balioztatzea',
          'Kontrol bereizia bazkide, abonatu edo ikasleentzat',
          'Zuzeneko integrazioa klubeko koadrantearekin',
        ],
        benefit: 'Sarrera arina ilararik gabe punta-orduetan',
      },
      'grabacion-puntos': {
        categoryLabel: 'Pistak eta Seinaleztapena',
        title: 'Errepikapen Kamerak eta Markagailuak',
        desc: 'Pistan edo appean botoia puntu onenak gordetzeko eta markagailua pantailan erakusteko.',
        specs: [
          'Partidaren ordutegiari lotutako hasiera eta amaiera automatikoa',
          'Bideoaren deskarga zuzena parte hartzen duten jokalarientzat',
          'Pistako pantailako markagailua mugikorretik sinkronizatuta',
          'Baimenik gabeko saioen grabaziorik gabe',
        ],
        benefit: 'Balio erantsi bereizgarria bazkideentzat',
      },
      'pantallas-sede': {
        categoryLabel: 'Pistak eta Seinaleztapena',
        title: 'Egoitzako Informazio Pantailak',
        desc: 'Harrerako edo gizarte-guneko monitoreak hurrengo pistak, partida irekiak eta koadroak erakusten.',
        specs: [
          'Joko-ordenaren eta esleitutako pisten eguneratze automatikoa',
          'Ordutegien ikuspegi garbia asteburuko txapelketa eta ligetarako',
          'Eguneko eta gaueko modua klubaren identitatearekin bat',
          'Edozein Smart TV edo monitore nabigatzailetan dabil',
        ],
        benefit: 'Berehalako orientazioa klubean',
      },
    },
    workflowEyebrow: 'Pistako sekuentzia',
    workflowTitle: 'Erreserba baieztatutik pizte automatikora.',
    workflowSteps: [
      {
        number: '01',
        title: 'Koadranteko berrespena',
        desc: '01. moduluak erreserba, eskola-klasea edo txapelketa-partida bat balioztatzen du data eta pista zehatzarekin.',
      },
      {
        number: '02',
        title: 'PIN edo QR pasearen igorpena',
        desc: 'Berehala sortzen da baimendutako ateetarako denbora-baliozkotasun zorrotzeko kredentzial bakarra.',
      },
      {
        number: '03',
        title: 'LED pizte automatikoa',
        desc: 'Koadro elektrikoak pista horretako fokuak aktibatzen ditu hasi baino minutu batzuk lehenago.',
      },
      {
        number: '04',
        title: 'Itxiera tenporala eta erregistroa',
        desc: 'Tartea eta kortesia-marjina amaitzean, argiak itzali eta sarbideen historikoa gordetzen da.',
      },
    ],
    idealEyebrow: 'Zuzeneko aplikazioa',
    idealTitle: 'Non ematen du balio handiena automatizazioak?',
    idealSub: 'Instalazio modularra klub pribatuetara zein udal pistetara egokitua.',
    idealProfiles: [
      {
        id: 'clubes',
        title: 'Padel Klubak',
        desc: 'Zabaldu goizaldeko eta gaueko tarteak langileen txandak edo argi-gastu alferrikakoak handitu gabe.',
        cta: 'Ikusi Klubak irtenbidea',
      },
      {
        id: 'administraciones',
        title: 'Administrazio Publikoak',
        desc: 'Herritarren irekiera PIN bidez atezainik gabe eta udal pisten okupazio-kontrol ikuskagarria.',
        cta: 'Ikusi Administrazioak irtenbidea',
      },
      {
        id: 'escuelas',
        title: 'Akademiak eta Eskolak',
        desc: 'Irakaskuntza-ordutegiaren araberako pizte programatua eta irakasleen sarbide zuzena.',
        cta: 'Ikusi Eskolak irtenbidea',
      },
    ],
    ctaEyebrow: 'Setmio Pro · Domotika eta Sarbideak',
    ctaTitle: 'Automatizatu zure pistak koadrantera zuzeneko konexioarekin',
    ctaSubtitle:
      'Zure koadro elektrikoa aztertzen dugu eta obra zibilik gabeko errele eta PIN sarrailen eskema definitzen dugu.',
  },
};

const AR_FEATURES: FeaturesCopy = {
  pageTitle: 'وحدات Pro | الحجوزات والأتمتة والأكاديميات والمدفوعات — Setmio Pro',
  modulePageSuffix: 'وحدات Setmio Pro',
  notFoundPageTitle: 'الوحدة غير موجودة | وحدات Pro — Setmio Pro',
  breadcrumbFeatures: 'وحدات Pro',
  backToProLabel: 'العودة إلى Setmio Pro',
  viewProPricingCta: 'عرض أسعار Pro',
  heroEyebrow: 'Setmio Pro · وحدات Pro',
  heroTitle: '9 وحدات متصلة تحت العلامة التجارية لناديك أو مؤسستك.',
  heroSubtitle:
    'من جدول الفروع المتعددة والمدفوعات المقسمة إلى أتمتة الملاعب والأكاديمية والمساعد الذكي. بنية متكاملة قابلة للنمو معك.',
  filterAria: 'تصفية الوحدات حسب المجال',
  categories: {
    all: 'الكل',
    operacion: 'التشغيل والملاعب',
    escuela: 'الأكاديمية والفرق',
    competicion: 'البطولات والدوريات',
    ingresos: 'الإيرادات ونقاط البيع',
    ia: 'الذكاء الاصطناعي والهوية البيضاء',
  },
  viewDetail: 'عرض التفاصيل',
  backToAll: 'عرض جميع الوحدات الـ 9',
  advantageLabel: 'وحدة متصلة',
  capabilitiesHeading: 'القدرات المتوفرة',
  capabilitiesSub: 'جاهزة للتشغيل منذ اليوم الأول على الويب والجوال.',
  workflowHeading: 'سير العمل',
  profilesHeading: 'الأنسب لـ',
  relatedHeading: 'وحدات أخرى في المنظومة',
  relatedCountTemplate: '{count} وحدات متصلة',
  viewAllModules: 'عرض جميع الوحدات الـ 9',
  prevRelatedAria: 'السابق',
  nextRelatedAria: 'التالي',
  ctaEyebrow: 'Setmio Pro · اشتراك معياري مع تفعيل موجه',
  ctaTitle: 'فعّل هذه الوحدات تحت علامتك التجارية الخاصة',
  ctaCatalogSub:
    'نجهز بيئة الهوية البيضاء الخاصة بك مع ترحيل أولي للبيانات ونطاق خاص و0% عمولة على الملاعب.',
  ctaModuleSub:
    'ادمج هذه الوحدة في عملياتك اليومية مع دعم التفعيل الكامل وترحيل البيانات بشكل منظم.',
  ctaSecondary: 'استكشاف العرض التفاعلي',
  notFoundEyebrow: 'خطأ 404 · الوحدة غير متوفرة',
  notFoundTitle: 'لم نعثر على الوحدة المطلوبة.',
  notFoundDescPre: 'المسار ',
  notFoundDescPost: ' لا يطابق أياً من الوحدات الـ 9 النشطة في Setmio Pro.',
  notFoundBackHome: 'العودة إلى الرئيسية',
  modules: {
    'cuadrante-reservas': {
      categoryLabel: 'التشغيل والملاعب',
      title: 'الجدول الذكي والحجوزات',
      breadcrumbTitle: 'الجدول والحجوزات',
      shortDesc: 'جدول مرئي متعدد الفروع بأسعار ديناميكية وحظر سريع وقواعد حجز ديناميكية.',
      fullDesc: 'محرك حجوزات مصمم لمنع التعارض وتقليل العمل اليدوي في الاستقبال مع تسعير مرن حسب الوقت وفئة العضو.',
      bullets: [
        'أسعار الذروة وخارج الذروة وباقات الساعات وخصومات الأعضاء',
        'المباريات المفتوحة وإدارة البدلاء بسرعة قبل اللعب',
        'عرض موحد لعدة فروع ومجمعات رياضية',
        'قواعد مخصصة للحجز المسبق والإلغاء التلقائي',
      ],
      applicableProfiles: ['أندية البادل', 'الإدارات العامة', 'الأكاديميات'],
      workflowNotes: [
        'تزامن فوري بين الويب وتطبيق الجوال ومكتب الاستقبال',
        'تأكيد تلقائي مع رمز PIN للدخول وتذكير قبل المباراة',
      ],
    },
    'escuela-academias': {
      categoryLabel: 'الأكاديمية والفرق',
      title: 'الأكاديميات والحصص والتقييمات',
      breadcrumbTitle: 'الأكاديميات والحصص',
      shortDesc: 'مجموعات حسب المستوى والعمر، تسجيل الحضور من الملعب، الحصص التعويضية والاشتراكات.',
      fullDesc: 'نظّم النشاط التدريبي بالكامل دون جداول متفرقة: خصص الملاعب والمدربين وأدر التعويضات والاشتراكات الشهرية.',
      bullets: [
        'متابعة الأماكن الشاغرة وقوائم الانتظار حسب المستوى',
        'تسجيل حضور سريع للمدربين من الجوال بأقل من 10 ثوانٍ',
        'إدارة تلقائية للغياب وحصص التعويض',
        'تقارير تطور دورية للطلاب والعائلات',
      ],
      applicableProfiles: ['الأكاديميات والمدارس', 'المدربون', 'أندية البادل'],
      workflowNotes: [
        'مرتبط مباشرة بجدول الملاعب لمنع أي تعارض',
        'تحصيل شهري تلقائي للرسوم وإرسال الإيصالات',
      ],
    },
    'torneos-ligas': {
      categoryLabel: 'البطولات والدوريات',
      title: 'البطولات والدوريات والجولات',
      breadcrumbTitle: 'البطولات والدوريات',
      shortDesc: 'تسجيل إلكتروني، جداول تلقائية، ترضية، ترتيب المباريات وتصنيفات مباشرة.',
      fullDesc: 'أتمت البطولات من منافسات نهاية الأسبوع حتى الدورات الاتحادية متعددة المواقع مع نتائج فورية.',
      bullets: [
        'جداول إقصاء ومجموعات وأمريكانو ودوريات جولات',
        'إغلاق تلقائي للتسجيل والتحكم في القيود الزمنية',
        'محاضر تحكيم رقمية وتحديث فوري للتصنيف',
        'التحقق من التراخيص الاتحادية والفئات',
      ],
      applicableProfiles: ['الاتحادات', 'أندية البادل', 'الفرق'],
      workflowNotes: [
        'تسجيل ودفع للزوجي أو الفريق عبر موقع المنظم',
        'إشعارات تلقائية برقم الملعب والوقت في كل دور',
      ],
    },
    'equipos-convocatorias': {
      categoryLabel: 'الأكاديمية والفرق',
      title: 'إدارة الفرق والتشكيلات',
      breadcrumbTitle: 'إدارة الفرق',
      shortDesc: 'القوائم، استطلاعات الجاهزية، تشكيل الثنائيات، الصندوق المشترك وإحصائيات الفريق.',
      fullDesc: 'وحدة متخصصة لفرق الأندية أو الفرق المستقلة التي تدير موسمها الكامل باحترافية.',
      bullets: [
        'تأكيد جاهزية اللاعبين لكل جولة وإشعارات الاستدعاء',
        'منشئ التشكيلات حسب الجهة (يمين/خلفية) والتصنيف',
        'متابعة رسوم الدوري والأطقم وتوزيع المصروفات',
        'إحصائيات جماعية وسجل نتائج كل ثنائي',
      ],
      applicableProfiles: ['الفرق', 'أندية البادل', 'الاتحادات'],
      workflowNotes: [
        'يعمل بغض النظر عن النادي الذي تقام فيه المباراة',
        'متصل بواجهة اللاعب في Setmio Player',
      ],
    },
    'pagos-divididos': {
      categoryLabel: 'الإيرادات ونقاط البيع',
      title: 'الدفع المقسم والمحفظة و SEPA',
      breadcrumbTitle: 'المدفوعات والمحفظة',
      shortDesc: 'تقسيم الدفع بين اللاعبين، محفظة نادي محفزة وتحويل مباشر إلى حسابك البنكي.',
      fullDesc: 'اضمن تحصيل قيمة الملعب كاملة قبل المباراة دون وسطاء يحتجزون أموالك وبعمولة 0% على الملاعب.',
      bullets: [
        'تقسيم تلقائي للتكلفة ليدفع كل لاعب حصته',
        'إيداع مباشر في IBAN النادي دون عمولات على الملاعب',
        'باقات مسبقة الدفع وشحن محفظة برصيد إضافي',
        'تحصيل SEPA للاشتراكات والأكاديمية',
        'مطابقة مالية دقيقة واسترداد تلقائي عند الإلغاء أو المطر',
        'دعم البطاقات والدفع الإلكتروني المباشر',
      ],
      applicableProfiles: ['أندية البادل', 'الأكاديميات', 'الإدارات العامة'],
      workflowNotes: [
        'صفر مبالغ نقدية معلقة بعد انتهاء المباراة',
        'استرداد تلقائي وفق سياسة الإلغاء المعتمدة',
      ],
    },
    'tpv-facturacion': {
      categoryLabel: 'الإيرادات ونقاط البيع',
      title: 'نقطة بيع المقهى والمتجر والفوترة',
      breadcrumbTitle: 'نقطة البيع والفوترة',
      shortDesc: 'نقطة بيع لمسية، مخزون المتجر، تجربة المضارب وفوترة معتمدة.',
      fullDesc: 'وحّد صندوق الاستقبال والمقهى والمتجر في نظام سريع يضيف المشتريات مباشرة إلى حساب الملعب النشط.',
      bullets: [
        'تسجيل سريع للمشروبات والكرات على حساب اللاعبين',
        'متابعة مخزون المتجر وتجربة المضارب',
        'إغلاق يومي للصندوق حسب وسيلة الدفع والوردية',
        'تصدير محاسبي منظم وجاهز للمراجعة المالية',
      ],
      applicableProfiles: ['أندية البادل', 'الأكاديميات'],
      workflowNotes: [
        'إغلاق يومي موحد للملاعب والأكاديمية والمقهى',
        'تقارير محاسبية دقيقة ومرتبة',
      ],
    },
    'asistente-ia': {
      categoryLabel: 'الذكاء الاصطناعي والهوية البيضاء',
      title: 'المساعد الذكي للخدمة والحجوزات',
      breadcrumbTitle: 'المساعد الذكي',
      shortDesc: 'خدمة تلقائية عبر الويب وواتساب للاستعلام عن التوافر والأسعار على مدار الساعة.',
      fullDesc: 'قلل المكالمات والرسائل اليدوية عبر ردود فورية حول المواعيد والأسعار وتوافر الملاعب.',
      bullets: [
        'إجابات فورية مطابقة لأسعار وقواعد ناديك الفعلية',
        'متصل بواتساب الرسمي وأداة الدردشة على موقعك',
        'تحويل سلس إلى الاستقبال عند الحاجة لتدخل بشري',
        'دعم متعدد اللغات تلقائياً لكل لاعب',
      ],
      applicableProfiles: ['أندية البادل', 'الأكاديميات', 'الإدارات العامة'],
      workflowNotes: [
        'مُعدّ ببيانات كل فرع ومرفق بدقة',
        'خدمة متواصلة 24/7 دون زيادة فريق الاستقبال',
      ],
    },
    'marca-blanca': {
      categoryLabel: 'الذكاء الاصطناعي والهوية البيضاء',
      title: 'الهوية البيضاء والنطاق الخاص',
      breadcrumbTitle: 'الهوية البيضاء',
      shortDesc: 'موقع عام وبوابة أعضاء ونطاق آمن بهويتك الخاصة، منفصل عن Setmio Player.',
      fullDesc: 'تتم كل تجربة رقمية تحت اسم ناديك أو اتحادك دون إظهار أندية منافسة أو روابط خارجية.',
      bullets: [
        'إعداد موجه للشعار ولوحة الألوان والصور الخاصة',
        'ربط نطاق مخصص بشهادة أمان HTTPS تلقائية',
        'تطبيق قابل للتثبيت على الجوال بأيقونة ناديك',
        'تخصيص مستقل للفروع المتعددة',
      ],
      applicableProfiles: ['جميع ملفات Setmio Pro'],
      workflowNotes: [
        'تفعيل النطاق مباشرة من لوحة التحكم',
        'عزل تام للبيانات وحركة المستخدمين لكل مؤسسة',
      ],
    },
    'domotica-accesos': {
      categoryLabel: 'التشغيل والملاعب',
      title: 'الأتمتة الذكية والتحكم بالدخول',
      breadcrumbTitle: 'الأتمتة والدخول',
      shortDesc: 'طبقة تشغيل مادية لإضاءة LED والأقفال برمز PIN وقارئات QR متزامنة مع كل حجز مؤكد.',
      fullDesc: 'تحول الحجز المؤكد إلى تشغيل فعلي: إضاءة LED تلقائية، رمز PIN مؤقت وفتح الأبواب دون موظف استقبال.',
      bullets: [
        'تشغيل وإطفاء إضاءة LED متزامن مع كل حجز في الجدول',
        'أقفال إلكترونية وبوابات برمز PIN مؤقت وديناميكي',
        'قارئات QR لدخول سريع عبر الجوال دون طوابير',
        'متوافق مع اللوحات الكهربائية القياسية وفنيي الكهرباء المحليين',
      ],
      applicableProfiles: ['أندية البادل', 'الإدارات العامة', 'الأكاديميات'],
      workflowNotes: [
        'ينفذ الأوامر الصادرة مباشرة عن وحدة الجدول والحجوزات (01)',
        'ذاكرة زمنية محلية لضمان العمل حتى عند انقطاع الإنترنت المؤقت',
      ],
    },
  },
  preview: {
    exampleLabel: 'معاينة في بيئة حقيقية',
    aiClubTitle: 'Club Pádel Norte · المساعد الذكي',
    aiClubSub: 'واتساب رسمي وأداة الويب · هوية بيضاء',
    aiWhatsappBadge: 'واتساب رسمي · خدمة متواصلة',
    aiUserMsg: 'صباح الخير، هل لديكم ملعب داخلي متاح غداً الساعة 11:00؟',
    aiAssistantReplyPre: 'صباح الخير! غداً الساعة 11:00 يتوفر ',
    aiAssistantReplyCourt1: 'الملعب 2 المغطى',
    aiAssistantReplyAnd: ' و ',
    aiAssistantReplyCourt2: 'الملعب 4 البانورامي',
    aiAssistantReplyPrice: '. السعر للأعضاء خارج الذروة هو 18,00 € (4,50 € للاعب مع الدفع المقسم).',
    aiBtnBook: 'حجز الملعب 2 · 11:00',
    aiBtnPeak: 'عرض أسعار الذروة',
    aiTimestampNote: '10:22 · رد تلقائي مطابق لجدول النادي',
    aiConnectedHeading: 'متصل بالنادي',
    aiAvailTitle: 'توافر حقيقي',
    aiAvailDesc: 'يفحص الملاعب الشاغرة والإضاءة والإضافات دون تدخل يدوي.',
    aiHandoffTitle: 'تحويل للاستقبال',
    aiHandoffDesc: 'إذا طلب العضو فاتورة خاصة أو فعالية، يحول المحادثة بكامل سياقها.',
    aiIdentityLabel: 'هوية النادي',
    gridHeader: 'الجدول متعدد الفروع · اليوم',
    gridRateBadge: 'تسعيرة الذروة وخارج الذروة نشطة',
    gridCourts: [
      {
        court: 'الملعب 1 · داخلي',
        slots: [
          { time: '18:00', status: 'عضو · مدفوع', type: 'booked' },
          { time: '19:30', status: 'متاح · 22 €', type: 'free' },
        ],
      },
      {
        court: 'الملعب 2 · زجاجي',
        slots: [
          { time: '18:00', status: 'أكاديمية مستوى 3', type: 'school' },
          { time: '19:30', status: 'دفع مقسم 4/4', type: 'booked' },
        ],
      },
      {
        court: 'الملعب 3 · بانورامي',
        slots: [
          { time: '18:00', status: 'متاح · 18 €', type: 'free' },
          { time: '19:30', status: 'مباراة مفتوحة 3/4', type: 'school' },
        ],
      },
    ],
    schoolHeader: 'مجموعة الكبار مستوى 3 · الخميس 18:30 · الملعب 4',
    schoolBadge: 'خصم SEPA نشط',
    schoolStudents: [
      { name: 'Laura Martínez', note: 'تحضر اليوم · البانديخا واللوب', badge: 'مؤكد' },
      { name: 'Carlos Ruiz', note: 'يحضر اليوم · الاشتراك الشهري ساري', badge: 'مؤكد' },
      { name: 'Sofía Gómez', note: 'حصة تعويضية الجمعة 19:00', badge: 'تعويض' },
    ],
    tournHeader: 'بطولة الربيع · الفئة الثانية · ربع النهائي',
    tournBadge: 'محضر تحكيم مباشر',
    tournMatches: [
      {
        court: 'الملعب الرئيسي · 19:00',
        pairA: 'Navarro / Vidal',
        pairB: 'Torres / Blanco',
        score: '6-4  6-3',
        state: 'منتهية · التأهل لنصف النهائي',
      },
      {
        court: 'الملعب 2 · 20:15',
        pairA: 'Ramos / Gil',
        pairB: 'Castro / León',
        score: '7-5  3-2',
        state: 'جارية · يتحدث التصنيف فور الإغلاق',
      },
    ],
    teamHeader: 'فريق Alameda A · استدعاء الجولة 6',
    teamBadge: 'التشكيلة منشورة',
    teamPairs: [
      { label: 'الثنائي 1 · التصنيف 1', players: 'M. Prieto (يمين) + A. Soler (خلفية)' },
      { label: 'الثنائي 2 · التصنيف 2', players: 'J. Mena (يمين) + D. Pardo (خلفية)' },
      { label: 'الثنائي 3 · التصنيف 3', players: 'R. Cano (يمين) + L. Vera (خلفية)' },
    ],
    payHeader: 'الحجز #4821 · الملعب 2 زجاجي · الإجمالي 24,00 €',
    payBadge: '0 € عمولة للملعب',
    payRows: [
      { player: 'اللاعب 1 (المنشئ)', method: 'Bizum · 6,00 €', paid: true, paidLabel: 'محول إلى IBAN', pendingLabel: 'معلق قبل الدخول' },
      { player: 'اللاعب 2', method: 'محفظة النادي · 6,00 €', paid: true, paidLabel: 'محول إلى IBAN', pendingLabel: 'معلق قبل الدخول' },
      { player: 'اللاعب 3', method: 'بطاقة · 6,00 €', paid: true, paidLabel: 'محول إلى IBAN', pendingLabel: 'معلق قبل الدخول' },
      { player: 'اللاعب 4', method: 'رابط مرسل · 6,00 €', paid: false, paidLabel: 'محول إلى IBAN', pendingLabel: 'معلق قبل الدخول' },
    ],
    posHeader: 'نقطة بيع الاستقبال · قيد سريع على الملعب 3',
    posBadge: 'إيصال ضريبي · إغلاق يومي موحد',
    posLines: [
      { item: '3x مياه معدنية 500 مل', price: '4,50 €' },
      { item: '1x علبة كرات بادل Pro', price: '6,50 €' },
      { item: '1x تجربة مضرب Test Center', price: '5,00 €' },
    ],
    posTotalLabel: 'إجمالي حساب الملعب',
    posNote: 'تم إصدار الإيصال الضريبي ومطابقته في وردية المساء.',
    wlHeader: 'نطاق خاص · https://bookings.alamedapadel.com',
    wlBadge: 'SSL + تطبيق قابل للتثبيت',
    wlCard1Title: 'موقع عام تحت نطاقك الخاص',
    wlCard1Desc: 'يحجز اللاعبون الملاعب والحصص والباقات داخل موقعك مباشرة دون أي منصات خارجية.',
    wlCard2Title: 'أيقونتك على جوال الأعضاء',
    wlCard2Desc: 'يثبت العضو تطبيق النادي المباشر بشعارك وألوانك ورمز الدخول الفوري PIN.',
  },
  domotica: {
    pageTitle: 'أتمتة ملاعب البادل | إضاءة LED وأقفال PIN — Setmio',
    breadcrumb: 'الأتمتة والدخول',
    heroEyebrow: 'أتمتة الملاعب · الوحدة 09',
    heroTitle: 'إضاءة LED وفتح برمز PIN دون موظف استقبال.',
    heroSubtitle: 'تنفيذ مادي مرتبط بكل حجز مؤكد: إضاءة تلقائية ودخول ذاتي وتحكم في استهلاك الطاقة.',
    advantageExtra: 'ينفذ في اللوحة الكهربائية والأقفال الأوامر الصادرة عن جدول الحجوزات دون مفاتيح أو تشغيل يدوي.',
    simTitle: 'محاكي الدخول والإضاءة في الملعب',
    simSub: 'جرّب كيف يستجيب المتحكم عندما يدخل اللاعب رمز PIN الخاص بحجزه.',
    simCourtLabel: 'الملعب 2 · بانورامي',
    simPinTitle: 'رمز PIN مؤقت نشط',
    simPinSub: 'صالح قبل 10 دقائق وبعد 10 دقائق من الحجز.',
    simLedTitle: 'إضاءة LED للملعب',
    simLedOn: 'مضاءة',
    simLedOff: 'مطفأة',
    simBookingActive: 'تم التحقق من الحجز · الإضاءة والباب مفعّلان',
    simBookingPending: 'بانتظار التحقق من الدخول',
    simInputLabel: 'أدخل رمز PIN التجريبي',
    simSubmit: 'تأكيد الدخول',
    simReset: 'إعادة تعيين المحاكاة',
    simSuccessMsg: 'تم السماح بالدخول. فُتح الباب وتفعّلت إضاءة LED.',
    simErrorMsg: 'رمز PIN غير صحيح. أدخل 4829# لمحاكاة حجز مؤكد.',
    simFootnote: 'ذاكرة محلية مضمنة: تواصل العمل حتى عند انقطاع الشبكة المؤقت.',
    catalogEyebrow: 'أجهزة متوافقة',
    catalogTitle: 'عتاد متزامن مع حجوزاتك.',
    catalogSubtitle: 'تركيب نظيف على اللوحات الكهربائية القياسية مع فني الكهرباء المحلي.',
    filterAria: 'تصفية الأجهزة',
    filters: {
      all: 'جميع الأجهزة',
      energy: 'الإضاءة والطاقة',
      access: 'التحكم بالدخول',
      media: 'الملاعب والشاشات',
    },
    items: {
      'iluminacion-led': {
        categoryLabel: 'الإضاءة والطاقة',
        title: 'التحكم بإضاءة LED لكل ملعب',
        desc: 'تشغيل وإطفاء متزامنان تلقائياً مع كل حجز مؤكد أو حصة تدريبية أو بطولة.',
        specs: [
          'تشغيل تمهيدي قبل المباراة بـ 5 دقائق',
          'إطفاء مؤجّل قابل للضبط لضمان خروج آمن',
          'ذاكرة توقيت محلية تعمل أثناء انقطاع الشبكة المؤقت',
          'تفعيل يدوي فوري من جدول الاستقبال',
        ],
        benefit: 'يمنع بقاء المصابيح مضاءة دون مباراة',
      },
      'accesos-pin': {
        categoryLabel: 'التحكم بالدخول',
        title: 'أقفال وبوابات برمز PIN ديناميكي',
        desc: 'يحصل كل لاعب على رمز فريد صالح حصرياً خلال الفترة المحجوزة.',
        specs: [
          'إنشاء تلقائي عند تأكيد الحجز أو اكتمال الدفع المقسم',
          'نافذة زمنية دقيقة للدخول المسبق والمغادرة',
          'متوافق مع الأبواب الزجاجية والبوابات والحواجز الدوارة',
          'سجل دخول قابل للتدقيق للأندية والبلديات',
        ],
        benefit: 'تشغيل ذاتي بالكامل دون تسليم مفاتيح',
      },
      'climatizacion-indoor': {
        categoryLabel: 'الإضاءة والطاقة',
        title: 'التكييف وإزالة الرطوبة للملاعب المغطاة',
        desc: 'برمجة ذكية للتهوية والتكييف داخل الصالات المغلقة وفق الإشغال الفعلي.',
        specs: [
          'تشغيل مرتبط بنسبة الإشغال في كل فترة زمنية',
          'إيقاف تلقائي بعد انتهاء آخر مباراة في اليوم',
          'منع التكثف على الزجاج وأرضية الملعب',
          'تحكم حسب مناطق الملاعب أو غرف التبديل',
        ],
        benefit: 'كفاءة حرارية عالية في المرافق المغلقة',
      },
      'lectura-qr': {
        categoryLabel: 'التحكم بالدخول',
        title: 'قارئات QR والدخول عبر الجوال',
        desc: 'تحقق فوري عند البوابة أو الاستقبال عبر بطاقة الحجز على هاتف اللاعب.',
        specs: [
          'مسح ضوئي سريع من شاشة الجوال دون تطبيقات إضافية',
          'تحقق من اشتراكات الأعضاء والحجوزات المؤكدة',
          'قواعد وصول مخصصة للأعضاء والمشتركين والطلاب',
          'تزامن مباشر وفوري مع جدول النادي',
        ],
        benefit: 'دخول سلس دون انتظار في ساعات الذروة',
      },
      'grabacion-puntos': {
        categoryLabel: 'الملاعب والشاشات',
        title: 'كاميرات الإعادة ولوحات النتيجة',
        desc: 'زر داخل الملعب أو عبر التطبيق لحفظ أفضل النقاط وعرض النتيجة مباشرة.',
        specs: [
          'بدء وتوقف تلقائيان مرتبطان بموعد المباراة',
          'تنزيل مباشر لمقاطع الفيديو للاعبين المشاركين',
          'لوحة نتيجة على شاشة الملعب متزامنة من الجوال',
          'صفر تسجيل غير مصرح به خارج أوقات الحجز',
        ],
        benefit: 'قيمة إضافية مميزة للأعضاء',
      },
      'pantallas-sede': {
        categoryLabel: 'الملاعب والشاشات',
        title: 'شاشات المعلومات داخل النادي',
        desc: 'شاشات في الاستقبال أو الصالة تعرض الملاعب القادمة والمباريات المفتوحة وجداول البطولات.',
        specs: [
          'تحديث تلقائي لترتيب المباريات والملاعب المخصصة',
          'عرض واضح لمواعيد الدوريات وبطولات نهاية الأسبوع',
          'وضع نهاري وليلي متناسق مع هوية ناديك',
          'تعمل في متصفح أي شاشة ذكية أو تلفاز',
        ],
        benefit: 'إرشاد فوري ومريح داخل المرفق',
      },
    },
    workflowEyebrow: 'التسلسل داخل الملعب',
    workflowTitle: 'من تأكيد الحجز إلى الإضاءة التلقائية.',
    workflowSteps: [
      {
        number: '01',
        title: 'التأكيد في الجدول',
        desc: 'تؤكد الوحدة 01 حجز ملعب أو حصة أكاديمية أو مباراة بطولة بتاريخ وملعب محددين.',
      },
      {
        number: '02',
        title: 'إصدار رمز PIN أو QR',
        desc: 'تُنشأ فوراً صلاحية دخول فريدة ومحددة بالوقت للبوابات المصرح بها.',
      },
      {
        number: '03',
        title: 'إضاءة LED تلقائية',
        desc: 'يفعّل القاطع الكهربائي مصابيح الملعب قبل دقائق من اللعب ليكون كل شيء جاهزاً.',
      },
      {
        number: '04',
        title: 'الإطفاء الزمني والتسجيل',
        desc: 'بعد انتهاء الفترة وهامش المغادرة، تنطفئ الإضاءة ويُحفظ سجل الدخول.',
      },
    ],
    idealEyebrow: 'تطبيق مباشر',
    idealTitle: 'أين تضيف الأتمتة أكبر قيمة؟',
    idealSub: 'تركيب معياري يناسب الأندية الخاصة والملاعب البلدية على حد سواء.',
    idealProfiles: [
      {
        id: 'clubes',
        title: 'أندية البادل',
        desc: 'مدّد ساعات الفجر والليل دون زيادة ورديات الاستقبال أو هدر الكهرباء على ملاعب فارغة.',
        cta: 'عرض حل الأندية',
      },
      {
        id: 'administraciones',
        title: 'الإدارات العامة',
        desc: 'دخول ذاتي للمواطنين عبر PIN دون موظف حراسة مع سجل تدقيق كامل للاستخدام.',
        cta: 'عرض حل البلديات',
      },
      {
        id: 'escuelas',
        title: 'الأكاديميات والمدارس',
        desc: 'إضاءة مبرمجة حسب حصص التدريب ودخول مباشر للمدربين إلى ملاعبهم.',
        cta: 'عرض حل الأكاديميات',
      },
    ],
    ctaEyebrow: 'Setmio Pro · الأتمتة والدخول',
    ctaTitle: 'أتمت ملاعبك بربط مباشر مع جدول الحجوزات',
    ctaSubtitle:
      'نراجع لوحتك الكهربائية ونحدد مخطط المرحلات وأقفال PIN المناسب لملاعبك دون أي أعمال إنشاءات.',
  },
};

const FEATURES_BY_LANG: Record<SupportedLanguage, FeaturesCopy> = {
  es: ES_FEATURES,
  gl: GL_FEATURES,
  en: EN_FEATURES,
  pt: PT_FEATURES,
  fr: FR_FEATURES,
  de: DE_FEATURES,
  it: IT_FEATURES,
  ca: CA_FEATURES,
  va: VA_FEATURES,
  eu: EU_FEATURES,
  ar: AR_FEATURES,
};

export function getFeaturesCopy(language: PublicLanguageCode): FeaturesCopy {
  if (language === 'es-AR') {
    return adaptCorporateCopyToEsAr(FEATURES_BY_LANG.es);
  }
  return FEATURES_BY_LANG[language] || FEATURES_BY_LANG.es;
}
