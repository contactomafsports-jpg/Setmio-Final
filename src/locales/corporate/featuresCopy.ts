import type { SupportedLanguage } from '../../lib/i18n';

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
  pageTitle: 'Funcionalidades | Reservas, Domótica, Escuelas y Cobros — Setmio',
  modulePageSuffix: 'Módulos Setmio Pro',
  notFoundPageTitle: 'Módulo no encontrado | Funcionalidades — Setmio',
  breadcrumbFeatures: 'Funcionalidades',
  heroEyebrow: 'Ecosistema Modular Setmio Pro',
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
    exampleLabel: 'Ejemplo en entorno real',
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
  pageTitle: 'Features | Bookings, Smart Courts, Academies & Payments — Setmio',
  modulePageSuffix: 'Setmio Pro Modules',
  notFoundPageTitle: 'Module not found | Features — Setmio',
  breadcrumbFeatures: 'Features',
  heroEyebrow: 'Setmio Pro Modular Ecosystem',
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
    exampleLabel: 'Live workspace preview',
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
    simInputLabel: 'Enter sample PIN code',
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
  ...ES_FEATURES,
  pageTitle: 'Funcionalidades | Reservas, Domótica, Escolas e Cobros — Setmio',
  modulePageSuffix: 'Módulos Setmio Pro',
  notFoundPageTitle: 'Módulo non atopado | Funcionalidades — Setmio',
  breadcrumbFeatures: 'Funcionalidades',
  heroEyebrow: 'Ecosistema Modular Setmio Pro',
  heroTitle: '9 módulos conectados baixo a marca do teu club ou entidade.',
  heroSubtitle:
    'Dende o cuadrante multi-sede e os pagamentos divididos ata a domótica de pistas, a escola e o asistente IA. Unha base sólida preparada para medrar contigo.',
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
    ...ES_FEATURES.modules,
    'cuadrante-reservas': {
      ...ES_FEATURES.modules['cuadrante-reservas'],
      categoryLabel: 'Operación e Pistas',
      title: 'Cuadrante Intelixente e Reservas',
      breadcrumbTitle: 'Cuadrante e Reservas',
      shortDesc: 'Axenda visual multi-sede con tarifas dinámicas, bloqueos rápidos e regras dinámicas de reserva.',
    },
    'escuela-academias': {
      ...ES_FEATURES.modules['escuela-academias'],
      categoryLabel: 'Escola e Equipos',
      title: 'Escolas, Clases e Avaliacións',
      breadcrumbTitle: 'Escolas e Clases',
      shortDesc: 'Grupos por nivel e idade, control de asistencia dende pista, recuperacións e cobro recorrente.',
    },
    'torneos-ligas': {
      ...ES_FEATURES.modules['torneos-ligas'],
      categoryLabel: 'Competición e Torneos',
      title: 'Torneos, Ligas e Circuítos',
      breadcrumbTitle: 'Torneos e Ligas',
      shortDesc: 'Inscricións online, cadros automáticos, consolación, orde de xogo e ránkings vivos.',
    },
    'equipos-convocatorias': {
      ...ES_FEATURES.modules['equipos-convocatorias'],
      categoryLabel: 'Escola e Equipos',
      title: 'Xestión de Equipos e Aliñacións',
      breadcrumbTitle: 'Xestión de Equipos',
      shortDesc: 'Cadros de persoal, enquisas de dispoñibilidade, armado de parellas, bote común e estatísticas.',
    },
    'pagos-divididos': {
      ...ES_FEATURES.modules['pagos-divididos'],
      categoryLabel: 'Ingresos e TPV',
      title: 'Pagamentos Divididos, Moedeiro e SEPA',
      breadcrumbTitle: 'Pagamentos e Moedeiro',
      shortDesc: 'Cobro fraccionado por xogador, moedeiro de club bonificado e liquidación directa na túa conta.',
    },
    'tpv-facturacion': {
      ...ES_FEATURES.modules['tpv-facturacion'],
      categoryLabel: 'Ingresos e TPV',
      title: 'TPV Bar, Tenda e Facturación',
      breadcrumbTitle: 'TPV e Facturación',
      shortDesc: 'Punto de venda táctil, inventario de tenda pro-shop, test de pas e facturación fiscal certificada.',
    },
    'asistente-ia': {
      ...ES_FEATURES.modules['asistente-ia'],
      categoryLabel: 'IA e Marca Branca',
      title: 'Asistente IA de Atención e Reservas',
      breadcrumbTitle: 'Asistente IA',
      shortDesc: 'Atención automática en web e WhatsApp para consultar dispoñibilidade e resolver dúbidas.',
    },
    'marca-blanca': {
      ...ES_FEATURES.modules['marca-blanca'],
      categoryLabel: 'IA e Marca Branca',
      title: 'Marca Branca e Dominio Propio',
      breadcrumbTitle: 'Marca Branca',
      shortDesc: 'Web pública, portal de socios e dominio seguro baixo a túa marca branca, independente de Setmio Player.',
    },
    'domotica-accesos': {
      ...ES_FEATURES.modules['domotica-accesos'],
      categoryLabel: 'Operación e Pistas',
      title: 'Domótica e Accesos',
      breadcrumbTitle: 'Domótica e Accesos',
      shortDesc: 'Capa de execución física para focos LED, pechaduras con PIN e lectores QR sincronizada con cada reserva.',
    },
  },
  preview: {
    ...ES_FEATURES.preview,
    exampleLabel: 'Exemplo en contorna real',
    gridHeader: 'Cuadrante multi-sede · Hoxe',
    wlHeader: 'Contorna propia · https://reservas.clubpadelalameda.es',
    wlCard1Title: 'Web pública baixo o teu dominio',
    wlCard2Title: 'Icona e identidade no móbil',
  },
  domotica: {
    ...ES_FEATURES.domotica,
    pageTitle: 'Domótica para Pistas de Pádel | Acendido LED e Accesos PIN — Setmio',
    breadcrumb: 'Domótica e Accesos',
    heroTitle: 'Luces LED e apertura por PIN sen persoal en recepción.',
    simTitle: 'Simulador de acceso e luz en pista',
    simSubmit: 'Validar acceso',
    simReset: 'Restablecer simulación',
    catalogEyebrow: 'Equipamento compatible',
    catalogTitle: 'Hardware sincronizado coas túas reservas.',
    filters: {
      all: 'Todo o hardware',
      energy: 'Iluminación e Enerxía',
      access: 'Control de Accesos',
      media: 'Pistas e Sinalización',
    },
    workflowTitle: 'Da reserva confirmada ao acendido automático.',
    idealTitle: 'Onde achega máis valor a automatización?',
    ctaTitle: 'Automatiza as túas pistas con conexión directa ao cuadrante',
  },
};

const PT_FEATURES: FeaturesCopy = {
  ...EN_FEATURES,
  pageTitle: 'Funcionalidades | Reservas, Domótica, Escolas e Pagamentos — Setmio',
  modulePageSuffix: 'Módulos Setmio Pro',
  notFoundPageTitle: 'Módulo não encontrado | Funcionalidades — Setmio',
  breadcrumbFeatures: 'Funcionalidades',
  heroEyebrow: 'Ecossistema Modular Setmio Pro',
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
    ...EN_FEATURES.preview,
    exampleLabel: 'Exemplo em ambiente real',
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
    wlHeader: 'Domínio próprio · https://reservas.clubpadelalameda.pt',
    wlBadge: 'SSL + App instalável',
    wlCard1Title: 'Site público no seu domínio',
    wlCard2Title: 'Ícone e marca no telemóvel',
  },
  domotica: {
    ...EN_FEATURES.domotica,
    pageTitle: 'Domótica para Campos de Padel | Luzes LED e Acessos PIN — Setmio',
    breadcrumb: 'Domótica e Acessos',
    heroEyebrow: 'Automatização de Campos · Módulo 09',
    heroTitle: 'Luzes LED e abertura por PIN sem receção presencial.',
    heroSubtitle:
      'Camada física ligada a cada reserva confirmada: acendimento automático de focos, abertura autónoma e controlo elétrico.',
    simTitle: 'Simulador de acesso e iluminação',
    simSub: 'Teste como o controlador responde quando o jogador insere o código PIN da sua reserva.',
    simCourtLabel: 'Campo 2 · Panorâmico',
    simPinTitle: 'Código PIN temporário ativo',
    simLedTitle: 'Focos LED do campo',
    simLedOn: 'LIGADOS',
    simLedOff: 'DESLIGADOS',
    simInputLabel: 'Insira o código PIN de teste',
    simSubmit: 'Validar acesso',
    simReset: 'Reiniciar simulação',
    catalogEyebrow: 'Equipamento compatível',
    catalogTitle: 'Hardware sincronizado com as suas reservas.',
    filters: {
      all: 'Todo o hardware',
      energy: 'Iluminação e Energia',
      access: 'Controlo de Acessos',
      media: 'Campos e Ecrãs',
    },
    workflowTitle: 'Da reserva confirmada à luz automática.',
    idealTitle: 'Onde a automatização gera mais valor?',
    ctaTitle: 'Automatize os seus campos diretamente a partir da agenda',
  },
};

const FR_FEATURES: FeaturesCopy = {
  ...EN_FEATURES,
  pageTitle: 'Fonctionnalités | Réservations, Domotique, Écoles & Paiements — Setmio',
  modulePageSuffix: 'Modules Setmio Pro',
  notFoundPageTitle: 'Module introuvable | Fonctionnalités — Setmio',
  breadcrumbFeatures: 'Fonctionnalités',
  heroEyebrow: 'Écosystème Modulaire Setmio Pro',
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
    ...EN_FEATURES.preview,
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
    wlHeader: 'Domaine propre · https://resa.clubpadelalameda.fr',
    wlBadge: 'SSL + App installable',
    wlCard1Title: 'Site public sous votre domaine',
    wlCard2Title: 'Votre icône sur le mobile du joueur',
  },
  domotica: {
    ...EN_FEATURES.domotica,
    pageTitle: 'Domotique Terrains de Padel | Éclairage LED & Accès PIN — Setmio',
    breadcrumb: 'Domotique & Accès',
    heroEyebrow: 'Automatisation Terrains · Module 09',
    heroTitle: 'Éclairage LED et ouverture par PIN sans présence à l’accueil.',
    heroSubtitle:
      'Exécution physique reliée à chaque réservation confirmée : allumage automatique, accès autonome et maîtrise énergétique.',
    simTitle: 'Simulateur d’accès et d’éclairage',
    simSub: 'Testez la réaction du contrôleur lorsqu’un joueur saisit le code PIN de sa réservation.',
    simInputLabel: 'Saisissez le code PIN de test',
    simSubmit: 'Valider l’accès',
    simReset: 'Réinitialiser',
    catalogEyebrow: 'Matériel compatible',
    catalogTitle: 'Équipement synchronisé avec vos réservations.',
    filters: {
      all: 'Tout le matériel',
      energy: 'Éclairage & Énergie',
      access: 'Contrôle d’Accès',
      media: 'Terrains & Écrans',
    },
    workflowTitle: 'De la réservation confirmée à la lumière automatique.',
    idealTitle: 'Où l’automatisation apporte-t-elle le plus de valeur ?',
    ctaTitle: 'Automatisez vos terrains directement depuis votre planning',
  },
};

const DE_FEATURES: FeaturesCopy = {
  ...EN_FEATURES,
  pageTitle: 'Funktionen | Buchungen, Smart Courts, Akademie & Zahlung — Setmio',
  modulePageSuffix: 'Setmio Pro Module',
  notFoundPageTitle: 'Modul nicht gefunden | Funktionen — Setmio',
  breadcrumbFeatures: 'Funktionen',
  heroEyebrow: 'Modulares Ökosystem Setmio Pro',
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
  ctaSecondary: 'Demo entdecken',
  notFoundEyebrow: 'Fehler 404 · Modul nicht verfügbar',
  notFoundTitle: 'Das angeforderte Modul wurde nicht gefunden.',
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
    ...EN_FEATURES.preview,
    exampleLabel: 'Praxisvorschau',
    gridHeader: 'Multi-Standort-Plan · Heute',
    wlHeader: 'Eigene Domain · https://buchen.alamedapadel.de',
    wlBadge: 'SSL + Installierbare App',
    wlCard1Title: 'Öffentliche Website unter eigener Domain',
    wlCard2Title: 'Ihr Icon auf dem Smartphone der Mitglieder',
  },
  domotica: {
    ...EN_FEATURES.domotica,
    pageTitle: 'Smart Padel Courts | LED-Licht & PIN-Zutritt — Setmio',
    breadcrumb: 'Domotik & Zutritt',
    heroEyebrow: 'Platzautomatisierung · Modul 09',
    heroTitle: 'LED-Licht und PIN-Zutritt ganz ohne Rezeptionspersonal.',
    simTitle: 'Zutritts- und Lichtsimulator',
    simSubmit: 'Zutritt prüfen',
    simReset: 'Zurücksetzen',
    catalogEyebrow: 'Kompatible Hardware',
    catalogTitle: 'Hardware synchron zu Ihren Buchungen.',
    filters: {
      all: 'Alle Hardware',
      energy: 'Licht & Energie',
      access: 'Zutrittskontrolle',
      media: 'Plätze & Displays',
    },
    workflowTitle: 'Von der Buchung zum automatischen Flutlicht.',
    idealTitle: 'Wo bringt Automatisierung den größten Nutzen?',
    ctaTitle: 'Automatisieren Sie Ihre Plätze direkt über den Kalender',
  },
};

const IT_FEATURES: FeaturesCopy = {
  ...EN_FEATURES,
  pageTitle: 'Funzionalità | Prenotazioni, Domotica, Scuole e Pagamenti — Setmio',
  modulePageSuffix: 'Moduli Setmio Pro',
  notFoundPageTitle: 'Modulo non trovato | Funzionalità — Setmio',
  breadcrumbFeatures: 'Funzionalità',
  heroEyebrow: 'Ecosistema Modulare Setmio Pro',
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
  ctaSecondary: 'Esplora demo',
  notFoundEyebrow: 'Errore 404 · Modulo non disponibile',
  notFoundTitle: 'Impossibile trovare il modulo richiesto.',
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
    ...EN_FEATURES.preview,
    exampleLabel: 'Esempio in ambiente reale',
    gridHeader: 'Tabellone multisede · Oggi',
    wlHeader: 'Dominio proprio · https://prenota.alamedapadel.it',
    wlBadge: 'SSL + App installabile',
    wlCard1Title: 'Sito pubblico sotto il tuo dominio',
    wlCard2Title: 'La tua icona sullo smartphone dei soci',
  },
  domotica: {
    ...EN_FEATURES.domotica,
    pageTitle: 'Domotica Campi da Padel | Luci LED e Accesso PIN — Setmio',
    breadcrumb: 'Domotica e Accessi',
    heroEyebrow: 'Automazione Campi · Modulo 09',
    heroTitle: 'Luci LED e apertura con PIN senza personale fisso alla reception.',
    simTitle: 'Simulatore accesso e luci campo',
    simSubmit: 'Verifica PIN',
    simReset: 'Ripristina simulazione',
    catalogEyebrow: 'Hardware compatibile',
    catalogTitle: 'Hardware sincronizzato con le tue prenotazioni.',
    filters: {
      all: 'Tutto l’hardware',
      energy: 'Luci ed Energia',
      access: 'Controllo Accessi',
      media: 'Campi e Schermi',
    },
    workflowTitle: 'Dalla prenotazione confermata all’accensione automatica.',
    idealTitle: 'Dove genera più valore l’automazione?',
    ctaTitle: 'Automatizza i tuoi campi direttamente dall’agenda',
  },
};

const CA_FEATURES: FeaturesCopy = {
  ...ES_FEATURES,
  pageTitle: 'Funcionalitats | Reserves, Domòtica, Escoles i Cobraments — Setmio',
  modulePageSuffix: 'Mòduls Setmio Pro',
  notFoundPageTitle: 'Mòdul no trobat | Funcionalitats — Setmio',
  breadcrumbFeatures: 'Funcionalitats',
  heroEyebrow: 'Ecosistema Modular Setmio Pro',
  heroTitle: '9 mòduls connectats sota la marca del teu club o entitat.',
  heroSubtitle:
    'Des del quadrant multi-seu i els pagaments dividits fins a la domòtica de pistes, l’escola i l’assistent IA.',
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
  workflowHeading: 'Flux operatiu',
  profilesHeading: 'Perfils que més l’aprofiten',
  relatedHeading: 'Altres mòduls de l’ecosistema',
  relatedCountTemplate: '{count} mòduls connectats',
  viewAllModules: 'Veure els 9 mòduls',
  prevRelatedAria: 'Anterior',
  nextRelatedAria: 'Següent',
  ctaEyebrow: 'Setmio Pro · Subscripció modular amb alta guiada',
  ctaTitle: 'Activa aquests mòduls sota la teva pròpia marca',
  ctaSecondary: 'Explorar demo',
  notFoundBackHome: 'Tornar a l’Inici',
  modules: {
    ...ES_FEATURES.modules,
    'cuadrante-reservas': {
      ...ES_FEATURES.modules['cuadrante-reservas'],
      categoryLabel: 'Operació i Pistes',
      title: 'Quadrant Intel·ligent i Reserves',
      breadcrumbTitle: 'Quadrant i Reserves',
      shortDesc: 'Agenda visual multi-seu amb tarifes dinàmiques, bloquejos ràpids i regles dinàmiques de reserva.',
    },
    'escuela-academias': {
      ...ES_FEATURES.modules['escuela-academias'],
      categoryLabel: 'Escola i Equips',
      title: 'Escoles, Classes i Avaluacions',
      breadcrumbTitle: 'Escoles i Classes',
      shortDesc: 'Grups per nivell i edat, control d’assistència des de pista, recuperacions i cobrament recurrent.',
    },
    'torneos-ligas': {
      ...ES_FEATURES.modules['torneos-ligas'],
      categoryLabel: 'Competició i Tornejos',
      title: 'Tornejos, Lligues i Circuits',
      breadcrumbTitle: 'Tornejos i Lligues',
      shortDesc: 'Inscripcions online, quadres automàtics, consolació, ordre de joc i rànquings vius.',
    },
    'equipos-convocatorias': {
      ...ES_FEATURES.modules['equipos-convocatorias'],
      categoryLabel: 'Escola i Equips',
      title: 'Gestió d’Equips i Alineacions',
      breadcrumbTitle: 'Gestió d’Equips',
      shortDesc: 'Plantilles, enquestes de disponibilitat, parelles, pot comú i estadístiques d’equip.',
    },
    'pagos-divididos': {
      ...ES_FEATURES.modules['pagos-divididos'],
      categoryLabel: 'Ingressos i TPV',
      title: 'Pagaments Dividits, Moneder i SEPA',
      breadcrumbTitle: 'Pagaments i Moneder',
      shortDesc: 'Cobrament fraccionat per jugador, moneder de club bonificat i liquidació directa al teu compte.',
    },
    'tpv-facturacion': {
      ...ES_FEATURES.modules['tpv-facturacion'],
      categoryLabel: 'Ingressos i TPV',
      title: 'TPV Bar, Botiga i Facturació',
      breadcrumbTitle: 'TPV i Facturació',
      shortDesc: 'Punt de venda tàctil, inventari pro-shop, test de pales i facturació fiscal certificada.',
    },
    'asistente-ia': {
      ...ES_FEATURES.modules['asistente-ia'],
      categoryLabel: 'IA i Marca Blanca',
      title: 'Assistent IA d’Atenció i Reserves',
      breadcrumbTitle: 'Assistent IA',
      shortDesc: 'Atenció automàtica al web i WhatsApp per consultar disponibilitat i resoldre dubtes.',
    },
    'marca-blanca': {
      ...ES_FEATURES.modules['marca-blanca'],
      categoryLabel: 'IA i Marca Blanca',
      title: 'Marca Blanca i Domini Propi',
      breadcrumbTitle: 'Marca Blanca',
      shortDesc: 'Web pública, portal de socis i domini segur sota la teva marca blanca, diferent de Setmio Player.',
    },
    'domotica-accesos': {
      ...ES_FEATURES.modules['domotica-accesos'],
      categoryLabel: 'Operació i Pistes',
      title: 'Domòtica i Accessos',
      breadcrumbTitle: 'Domòtica i Accessos',
      shortDesc: 'Capa d’execució física per a focus LED, panys amb PIN i lectors QR sincronitzada amb cada reserva.',
    },
  },
  preview: {
    ...ES_FEATURES.preview,
    exampleLabel: 'Exemple en entorn real',
    gridHeader: 'Quadrant multi-seu · Avui',
  },
  domotica: {
    ...ES_FEATURES.domotica,
    pageTitle: 'Domòtica per a Pistes de Pàdel | Encesa LED i Accessos PIN — Setmio',
    breadcrumb: 'Domòtica i Accessos',
    heroTitle: 'Llums LED i obertura per PIN sense personal a recepció.',
    simTitle: 'Simulador d’accés i llum a pista',
    simReset: 'Restablir simulació',
    filters: {
      all: 'Tot el maquinari',
      energy: 'Il·luminació i Energia',
      access: 'Control d’Accessos',
      media: 'Pistes i Senyalització',
    },
    workflowTitle: 'De la reserva confirmada a l’encesa automàtica.',
    idealTitle: 'On aporta més valor l’automatització?',
    ctaTitle: 'Automatitza les teves pistes amb connexió directa al quadrant',
  },
};

const VA_FEATURES: FeaturesCopy = {
  ...CA_FEATURES,
  pageTitle: 'Funcionalitats | Reserves, Domòtica, Escoles i Cobraments — Setmio',
  heroSubtitle:
    'Des del quadrant multi-seu i els pagaments dividits fins a la domòtica de pistes, l’escola i l’assistent IA.',
  backToAll: 'Vorere els 9 mòduls',
  viewAllModules: 'Vore els 9 mòduls',
  notFoundBackHome: 'Tornar a l’Inici',
};

const EU_FEATURES: FeaturesCopy = {
  ...ES_FEATURES,
  pageTitle: 'Funtzioak | Erreserbak, Domotika, Eskolak eta Ordainketak — Setmio',
  modulePageSuffix: 'Setmio Pro Moduluak',
  notFoundPageTitle: 'Modulua ez da aurkitu | Funtzioak — Setmio',
  breadcrumbFeatures: 'Funtzioak',
  heroEyebrow: 'Setmio Pro Ekosistema Modularra',
  heroTitle: '9 modulu konektatuta zure klubaren edo erakundearen markapean.',
  heroSubtitle:
    'Egoitza anitzeko agendatik eta ordainketa banatuetatik pisten domotikara, eskolara eta IA laguntzailera.',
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
  ctaSecondary: 'Demoa arakatu',
  notFoundEyebrow: '404 errorea · Modulua ez dago erabilgarri',
  notFoundTitle: 'Ez dugu eskatutako modulua aurkitu.',
  notFoundBackHome: 'Itzuli Hasierara',
  modules: {
    ...ES_FEATURES.modules,
    'cuadrante-reservas': {
      ...ES_FEATURES.modules['cuadrante-reservas'],
      categoryLabel: 'Eragiketa eta Pistak',
      title: 'Koadrante Adimenduna eta Erreserbak',
      breadcrumbTitle: 'Koadrantea eta Erreserbak',
      shortDesc: 'Egoitza anitzeko agenda bisuala tarifa dinamikoekin, blokeo azkarrekin eta erreserba-arau dinamikoekin.',
    },
    'escuela-academias': {
      ...ES_FEATURES.modules['escuela-academias'],
      categoryLabel: 'Eskola eta Taldeak',
      title: 'Eskolak, Klaseak eta Ebaluazioak',
      breadcrumbTitle: 'Eskolak eta Klaseak',
      shortDesc: 'Maila eta adinaren araberako taldeak, pistatik bertatik asistentzia, berreskuratzeak eta kuota errepikakorrak.',
    },
    'torneos-ligas': {
      ...ES_FEATURES.modules['torneos-ligas'],
      categoryLabel: 'Txapelketak eta Ligak',
      title: 'Txapelketak, Ligak eta Zirkuituak',
      breadcrumbTitle: 'Txapelketak eta Ligak',
      shortDesc: 'Online izen-emateak, koadro automatikoak, kontsolazioa, joko-ordena eta sailkapen biziak.',
    },
    'equipos-convocatorias': {
      ...ES_FEATURES.modules['equipos-convocatorias'],
      categoryLabel: 'Eskola eta Taldeak',
      title: 'Taldeen eta Lerrokatzeen Kudeaketa',
      breadcrumbTitle: 'Taldeen Kudeaketa',
      shortDesc: 'Plantillak, eskuragarritasun inkestak, bikoteen osaera, kutxa bateratua eta talde estatistikak.',
    },
    'pagos-divididos': {
      ...ES_FEATURES.modules['pagos-divididos'],
      categoryLabel: 'Diru-sarrerak eta TPV',
      title: 'Ordainketa Banatuak, Diru-zorroa eta SEPA',
      breadcrumbTitle: 'Ordainketak eta Diru-zorroa',
      shortDesc: 'Jokalari bakoitzeko kobrantza zatikatua, klubeko diru-zorro hobariduna eta zuzeneko likidazioa zure kontuan.',
    },
    'tpv-facturacion': {
      ...ES_FEATURES.modules['tpv-facturacion'],
      categoryLabel: 'Diru-sarrerak eta TPV',
      title: 'Tabernako TPV, Denda eta Fakturazioa',
      breadcrumbTitle: 'TPV eta Fakturazioa',
      shortDesc: 'Ukipen-salmenta puntua, pro-shop inbentarioa, pala probak eta ziurtatutako zerga fakturazioa.',
    },
    'asistente-ia': {
      ...ES_FEATURES.modules['asistente-ia'],
      categoryLabel: 'IA eta Marka Zuria',
      title: 'Arreta eta Erreserben IA Laguntzailea',
      breadcrumbTitle: 'IA Laguntzailea',
      shortDesc: 'Webean eta WhatsAppen arreta automatikoa pisten erabilgarritasuna kontsultatzeko.',
    },
    'marca-blanca': {
      ...ES_FEATURES.modules['marca-blanca'],
      categoryLabel: 'IA eta Marka Zuria',
      title: 'Marka Zuria eta Domeinu Propioa',
      breadcrumbTitle: 'Marka Zuria',
      shortDesc: 'Webgune publikoa, bazkideen ataria eta domeinu segurua zure marka zuripean, Setmio Playerretik bereizita.',
    },
    'domotica-accesos': {
      ...ES_FEATURES.modules['domotica-accesos'],
      categoryLabel: 'Eragiketa eta Pistak',
      title: 'Domotika eta Sarbideak',
      breadcrumbTitle: 'Domotika eta Sarbideak',
      shortDesc: 'LED fokuetarako, PIN bidezko sarrailetarako eta QR irakurgailuetarako exekuzio fisikoa erreserba bakoitzarekin sinkronizatuta.',
    },
  },
  preview: {
    ...ES_FEATURES.preview,
    exampleLabel: 'Adibidea ingurune errealean',
    gridHeader: 'Egoitza anitzeko koadrantea · Gaur',
  },
  domotica: {
    ...ES_FEATURES.domotica,
    pageTitle: 'Padel Pisten Domotika | LED Piztea eta PIN Sarbideak — Setmio',
    breadcrumb: 'Domotika eta Sarbideak',
    heroTitle: 'LED argiak eta PIN bidezko irekiera harreran langilerik gabe.',
    simTitle: 'Pistako sarbide eta argi simulagailua',
    simSubmit: 'Sarbidea balioztatu',
    simReset: 'Berrezarri simulazioa',
    filters: {
      all: 'Hardware guztia',
      energy: 'Argiztapena eta Energia',
      access: 'Sarbide Kontrola',
      media: 'Pistak eta Seinaleztapena',
    },
    workflowTitle: 'Erreserba baieztatutik pizte automatikora.',
    idealTitle: 'Non ematen du balio handiena automatizazioak?',
    ctaTitle: 'Automatizatu zure pistak koadrantera zuzeneko konexioarekin',
  },
};

const AR_FEATURES: FeaturesCopy = {
  ...EN_FEATURES,
  pageTitle: 'المميزات | الحجوزات والأتمتة والأكاديميات والمدفوعات — Setmio',
  modulePageSuffix: 'وحدات Setmio Pro',
  notFoundPageTitle: 'الوحدة غير موجودة | المميزات — Setmio',
  breadcrumbFeatures: 'المميزات',
  heroEyebrow: 'منظومة Setmio Pro المعيارية',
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
    ...EN_FEATURES.preview,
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
    wlHeader: 'نطاق خاص · https://bookings.alamedapadel.com',
    wlBadge: 'SSL + تطبيق قابل للتثبيت',
    wlCard1Title: 'موقع عام تحت نطاقك الخاص',
    wlCard2Title: 'أيقونتك على جوال الأعضاء',
  },
  domotica: {
    ...EN_FEATURES.domotica,
    pageTitle: 'أتمتة ملاعب البادل | إضاءة LED وأقفال PIN — Setmio',
    breadcrumb: 'الأتمتة والدخول',
    heroEyebrow: 'أتمتة الملاعب · الوحدة 09',
    heroTitle: 'إضاءة LED وفتح برمز PIN دون موظف استقبال.',
    heroSubtitle: 'تنفيذ مادي مرتبط بكل حجز مؤكد: إضاءة تلقائية ودخول ذاتي وتحكم في استهلاك الطاقة.',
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
    filters: {
      all: 'جميع الأجهزة',
      energy: 'الإضاءة والطاقة',
      access: 'التحكم بالدخول',
      media: 'الملاعب والشاشات',
    },
    workflowTitle: 'من تأكيد الحجز إلى الإضاءة التلقائية.',
    idealTitle: 'أين تضيف الأتمتة أكبر قيمة؟',
    ctaTitle: 'أتمت ملاعبك بربط مباشر مع جدول الحجوزات',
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

export function getFeaturesCopy(language: SupportedLanguage): FeaturesCopy {
  return FEATURES_BY_LANG[language] || FEATURES_BY_LANG.es;
}
