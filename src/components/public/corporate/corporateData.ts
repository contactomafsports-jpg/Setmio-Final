import { PublicPage } from '../../../context/AppContext';

export type SetmioProSegmentId =
  | 'clubes'
  | 'escuelas'
  | 'profesores'
  | 'administraciones'
  | 'federaciones'
  | 'equipos'
  | 'profesionales'
  | 'organizador-eventos';

export interface SegmentCapability {
  title: string;
  desc: string;
  bullets: string[];
  specLabel: string;
  imageUrl?: string;
  imageAlt?: string;
}

export interface SegmentWorkflowStep {
  number: string;
  title: string;
  desc: string;
}

export interface SegmentDeploymentItem {
  label: string;
  value: string;
  detail: string;
  points?: string[];
}

export interface SetmioProSegment {
  id: SetmioProSegmentId;
  order: string;
  pageKey: PublicPage;
  path: string;
  shortTitle: string;
  badge: string;
  title: string;
  headline: string;
  summary: string;
  heroDetail: string;
  highlights: string[];
  capabilities: SegmentCapability[];
  workflow: SegmentWorkflowStep[];
  deployment: SegmentDeploymentItem[];
  outcomeTitle: string;
  outcomes: string[];
  recommendedPlan: string;
}

export const SETMIO_PRO_SEGMENTS: SetmioProSegment[] = [
  {
    id: 'clubes',
    order: '01',
    pageKey: 'solution_clubs',
    path: '/soluciones/clubes',
    shortTitle: 'Clubes',
    badge: 'Setmio Pro · Clubes',
    title: 'Clubes',
    headline: 'Operación integral de pistas, cobros y socios bajo tu propia marca.',
    summary:
      'Centraliza el cuadrante multi-sede, elimina la morosidad mediante pagos divididos directos al IBAN y automatiza iluminación y accesos 24/7.',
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
        imageUrl: '/media/instalacion.jpg',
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
        imageUrl: '/media/blog-4.jpg',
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
        imageUrl: '/media/cap-access-pin.jpg',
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
        imageUrl: '/media/cap-club-lounge.jpg',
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
  },
  {
    id: 'escuelas',
    order: '02',
    pageKey: 'solution_schools',
    path: '/soluciones/escuelas',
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
        imageUrl: '/media/cap-academy-group.jpg',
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
        imageUrl: '/media/instalacion.jpg',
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
        imageUrl: '/media/cap-coach-session.jpg',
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
        imageUrl: '/media/player-court.jpg',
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
  },
  {
    id: 'profesores',
    order: '03',
    pageKey: 'solution_coaches',
    path: '/soluciones/profesores',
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
        imageUrl: '/media/cap-coach-session.jpg',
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
        imageUrl: '/media/cap-coach-bonos.jpg',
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
        imageUrl: '/media/cap-academy-group.jpg',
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
        imageUrl: '/media/blog-3.jpg',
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
  },
  {
    id: 'administraciones',
    order: '04',
    pageKey: 'solution_councils',
    path: '/soluciones/administraciones',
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
        imageUrl: '/media/cap-municipal-lights.jpg',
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
        imageUrl: '/media/cap-access-pin.jpg',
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
        imageUrl: '/media/blog-1.jpg',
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
        imageUrl: '/media/blog-4.jpg',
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
  },
  {
    id: 'federaciones',
    order: '05',
    pageKey: 'solution_federations',
    path: '/soluciones/federaciones',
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
        imageUrl: '/media/cap-federation-arena.jpg',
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
        imageUrl: '/media/cap-tournament-court.jpg',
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
        imageUrl: '/media/blog-4.jpg',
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
        imageUrl: '/media/hero.jpg',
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
  },
  {
    id: 'equipos',
    order: '06',
    pageKey: 'solution_teams',
    path: '/soluciones/equipos',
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
        imageUrl: '/media/cap-team-huddle.jpg',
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
        imageUrl: '/media/cap-pro-team.jpg',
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
        imageUrl: '/media/cap-club-lounge.jpg',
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
        imageUrl: '/media/cap-tournament-court.jpg',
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
  },
  {
    id: 'profesionales',
    order: '07',
    pageKey: 'solution_pro_players',
    path: '/soluciones/jugadores-profesionales',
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
        title: 'Presencia oficial de marca blanca',
        desc: 'Sitio web personal limpio con palmarés, ranking actualizado y dossier para patrocinadores.',
        bullets: [
          'Dominio propio del atleta y diseño sobrio de alto nivel',
          'Sección dedicada a partners técnicos y patrocinadores',
          'Dossier de prensa y contacto directo de representación',
        ],
        specLabel: 'Identidad coherente con la imagen del jugador',
        imageUrl: '/media/cap-pro-athlete.jpg',
        imageAlt: 'Jugadora profesional de pádel de frente con su pala en pista central de competición',
      },
      {
        title: 'Clinics y eventos corporativos',
        desc: 'Publica fechas disponibles para clinics en clubes o eventos de empresa con inscripción directa.',
        bullets: [
          'Control de aforo, horarios y requisitos técnicos del evento',
          'Cobro anticipado y gestión de lista de asistentes',
          'Coordinación directa con clubes anfitriones',
        ],
        specLabel: 'Sin intermediarios en la contratación',
        imageUrl: '/media/cap-coach-bonos.jpg',
        imageAlt: 'Entrenamiento técnico y clinic en pista acristalada con carro de bolas',
      },
      {
        title: 'Calendario competitivo y multimedia',
        desc: 'Comparte próximas citas del circuito, resultados de temporada y galería oficial.',
        bullets: [
          'Sincronización de fechas de circuito internacional',
          'Resúmenes de partido y notas de preparación',
          'Actualización ágil desde el móvil del equipo técnico',
        ],
        specLabel: 'Comunicación ordenada durante toda la gira',
        imageUrl: '/media/cap-federation-arena.jpg',
        imageAlt: 'Estadio indoor de circuito profesional con múltiples pistas y tribuna',
      },
      {
        title: 'Equipación y colecciones oficiales',
        desc: 'Espacio para presentar tu pala oficial, textil técnico o experiencias VIP.',
        bullets: [
          'Enlace limpio a catálogo o reserva de ediciones limitadas',
          'Gestión de tallas y entregas bajo demanda',
          'Seguimiento directo de pedidos o solicitudes',
        ],
        specLabel: 'Canal directo con seguidores y clubes',
        imageUrl: '/media/cap-club-lounge.jpg',
        imageAlt: 'Exposición de palas de pádel y textil oficial en zona pro-shop del club',
      },
    ],
    workflow: [
      {
        number: '01',
        title: 'Definición de identidad del atleta',
        desc: 'Configuramos dominio, paleta y dossier deportivo junto al jugador o su agencia.',
      },
      {
        number: '02',
        title: 'Publicación de calendario y partners',
        desc: 'Actualización de gira competitiva y visibilidad prioritaria para patrocinadores.',
      },
      {
        number: '03',
        title: 'Apertura de clinics y eventos',
        desc: 'Los clubes y empresas solicitan fechas directamente desde el portal oficial.',
      },
      {
        number: '04',
        title: 'Seguimiento continuo de temporada',
        desc: 'Resultados, estadísticas y presencia actualizados durante todo el año.',
      },
    ],
    deployment: [
      {
        label: 'Presencia oficial',
        value: 'Web de atleta',
        detail: 'Dominio propio con palmarés, ranking y dossier estructurado para marcas colaboradoras.',
        points: [
          'Imagen sobria bajo tu nombre o agencia',
          'Gestión autónoma desde móvil o equipo técnico',
        ],
      },
      {
        label: 'Activaciones',
        value: 'Clinics',
        detail: 'Publicación de fechas disponibles para exhibiciones, pro-ams y eventos privados.',
        points: [
          'Solicitudes directas de clubes y patrocinadores',
          'Control de aforo y coordinación con sede anfitriona',
        ],
      },
      {
        label: 'Alcance global',
        value: 'Gira activa',
        detail: 'Calendario internacional multidioma, material oficial y resumen actualizado de temporada.',
        points: [
          'Escaparate dedicado para partners técnicos',
          'Actualización continua durante todo el circuito',
        ],
      },
    ],
    outcomeTitle: 'Valor para el atleta y su equipo',
    outcomes: [
      'Imagen profesional unificada ante marcas y organizadores',
      'Canal directo para monetizar clinics fuera de calendario oficial',
      'Centralización de contactos comerciales y representación',
      'Control total de datos y relación con clubes colaboradores',
    ],
    recommendedPlan: 'Esencial',
  },
  {
    id: 'organizador-eventos',
    order: '08',
    pageKey: 'solution_event_organizers',
    path: '/soluciones/organizador-eventos',
    shortTitle: 'Organizador de eventos',
    badge: 'Setmio Pro · Organizador de eventos',
    title: 'Organizador de eventos',
    headline: 'Software gestor de competiciones, inscripciones, cuadros y circuitos bajo tu propia marca.',
    summary:
      'Centraliza inscripciones online, pagos por pareja, cuadros automáticos, órdenes de juego, rankings y web y app de marca blanca para torneos, ligas y circuitos.',
    heroDetail:
      'Pensado para promotores de torneos, circuitos territoriales y ligas privadas que operan en una o varias sedes. Automatiza inscripciones, sorteos y marcadores en directo desde un gestor completo con tu propia web y app.',
    highlights: [
      'Inscripciones online y cobros por pareja sin comisiones',
      'Software gestor de competiciones y cuadros automáticos',
      'Circuitos multi-prueba con rankings actualizados en directo',
      'Web propia del evento y app de marca blanca para jugadores',
    ],
    capabilities: [
      {
        title: 'Inscripciones online y cobro por pareja',
        desc: 'Publica categorías, cupos máximos, cierres automáticos y restricciones horarias desde tu portal de competición.',
        bullets: [
          'Pago íntegro o dividido entre ambos integrantes de la pareja',
          'Validación automática de categoría, nivel o licencia',
          'Listas de espera y sustituciones ágiles antes del cierre de cuadro',
        ],
        specLabel: 'Liquidación directa sin comisiones por inscripción',
        imageUrl: '/media/blog-4.jpg',
        imageAlt: 'Parejas disputando partido de torneo en pista indoor panorámica',
      },
      {
        title: 'Software gestor de competiciones y cuadros',
        desc: 'Genera cuadros eliminatorios, fases de grupos, cuadros de consolación, americanos y ligas por jornadas sin hojas manuales.',
        bullets: [
          'Cálculo automático de cabezas de serie y cruces sin solapes',
          'Asignación inteligente de orden de juego por pista, club y franja',
          'Control de incompatibilidades horarias entre jugadores con varias categorías',
        ],
        specLabel: 'Motor preparado para pruebas de 16 a más de 300 parejas',
        imageUrl: '/media/cap-tournament-court.jpg',
        imageAlt: 'Pista central de torneo con volea junto a la red y juez de silla',
      },
      {
        title: 'Circuitos multi-sede y rankings vivos',
        desc: 'Conecta todas las pruebas de tu circuito en una clasificación unificada y registra marcadores en tiempo real desde pista.',
        bullets: [
          'Reglas de puntuación configurables por prueba, ronda y categoría',
          'Mesa arbitral móvil para introducir resultados y W.O. al instante',
          'Histórico completo de ediciones, campeones y enfrentamientos',
        ],
        specLabel: 'Actualización automática en cuanto finaliza cada partido',
        imageUrl: '/media/cap-federation-arena.jpg',
        imageAlt: 'Pabellón multi-pista con graderío para circuitos y fases finales',
      },
      {
        title: 'Web propia y app de marca blanca',
        desc: 'Presenta tu torneo o circuito bajo tu dominio y aplicación propia, con visibilidad dedicada para patrocinadores.',
        bullets: [
          'Dominio propio con cuadros interactivos, horarios y sede asignada',
          'Avisos automáticos a cada jugador con pista, hora y rival',
          'Espacios integrados para marcas colaboradoras y reglamento oficial',
        ],
        specLabel: 'Identidad 100% del organizador sin marcas de terceros',
        imageUrl: '/media/cap-team-huddle.jpg',
        imageAlt: 'Equipos inscritos coordinando horarios de ronda en pista central',
      },
    ],
    workflow: [
      {
        number: '01',
        title: 'Publica categorías y web propia',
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
  },
];

export const SETMIO_PRO_CORE_SEGMENTS = SETMIO_PRO_SEGMENTS;

export interface FeatureModuleDetail {
  id: string;
  category: 'operacion' | 'competicion' | 'escuela' | 'ingresos' | 'ia';
  categoryLabel: string;
  order: string;
  title: string;
  breadcrumbTitle?: string;
  shortDesc: string;
  fullDesc: string;
  bullets: string[];
  applicableProfiles: string[];
  workflowNotes: string[];
}

export const LEGACY_MODULE_SLUG_REDIRECTS: Record<string, string> = {
  reservas: 'cuadrante-reservas',
  escuelas: 'escuela-academias',
  torneos: 'torneos-ligas',
  equipos: 'equipos-convocatorias',
  pagos: 'pagos-divididos',
  tpv: 'tpv-facturacion',
  'copiloto-ia': 'asistente-ia',
  domotica: 'domotica-accesos',
};

export const CORPORATE_MODULES: FeatureModuleDetail[] = [
  {
    id: 'cuadrante-reservas',
    category: 'operacion',
    categoryLabel: 'Operación y Pistas',
    order: '01',
    title: 'Cuadrante Inteligente y Reservas',
    breadcrumbTitle: 'Cuadrante y Reservas',
    shortDesc: 'Agenda visual multi-sede con tarifas dinámicas, bloqueos rápidos y reglas por perfil de usuario.',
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
  {
    id: 'escuela-academias',
    category: 'escuela',
    categoryLabel: 'Escuela y Equipos',
    order: '02',
    title: 'Escuelas, Clases y Evaluaciones',
    breadcrumbTitle: 'Escuelas y Clases',
    shortDesc: 'Grupos por nivel y edad, control de asistencia desde pista, recuperaciones y cobro recurrente.',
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
  {
    id: 'torneos-ligas',
    category: 'competicion',
    categoryLabel: 'Competición y Torneos',
    order: '03',
    title: 'Torneos, Ligas y Circuitos',
    breadcrumbTitle: 'Torneos y Ligas',
    shortDesc: 'Inscripciones online, cuadros automáticos, consolación, orden de juego y rankings vivos.',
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
  {
    id: 'equipos-convocatorias',
    category: 'escuela',
    categoryLabel: 'Escuela y Equipos',
    order: '04',
    title: 'Gestión de Equipos y Alineaciones',
    breadcrumbTitle: 'Gestión de Equipos',
    shortDesc: 'Plantillas, encuestas de disponibilidad, armado de parejas, bote común y estadísticas de equipo.',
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
  {
    id: 'pagos-divididos',
    category: 'ingresos',
    categoryLabel: 'Ingresos y TPV',
    order: '05',
    title: 'Pagos Divididos, Monedero y SEPA',
    breadcrumbTitle: 'Pagos y Monedero',
    shortDesc: 'Cobro fraccionado por jugador, monedero de club bonificado y liquidación directa en tu cuenta.',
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
  {
    id: 'tpv-facturacion',
    category: 'ingresos',
    categoryLabel: 'Ingresos y TPV',
    order: '06',
    title: 'TPV Bar, Tienda y Facturación',
    breadcrumbTitle: 'TPV y Facturación',
    shortDesc: 'Punto de venta táctil, inventario de tienda pro-shop, test de palas y facturación fiscal certificada.',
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
  {
    id: 'asistente-ia',
    category: 'ia',
    categoryLabel: 'IA y Marca Blanca',
    order: '07',
    title: 'Asistente IA de Atención y Reservas',
    breadcrumbTitle: 'Asistente IA',
    shortDesc: 'Atención automática 24/7 en web y WhatsApp para consultar disponibilidad y responder dudas.',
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
      'Activo 24 horas sin ampliar plantilla de atención telefónica',
    ],
  },
  {
    id: 'marca-blanca',
    category: 'ia',
    categoryLabel: 'IA y Marca Blanca',
    order: '08',
    title: 'Marca Blanca y Dominio Propio',
    breadcrumbTitle: 'Marca Blanca',
    shortDesc: 'Tu app de marca blanca es la app de tu negocio, distinta de Setmio Player, la app independiente del jugador. Web pública, portal y dominio seguro propios.',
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
  {
    id: 'domotica-accesos',
    category: 'operacion',
    categoryLabel: 'Operación y Pistas',
    order: '09',
    title: 'Domótica y Accesos',
    breadcrumbTitle: 'Domótica y Accesos',
    shortDesc: 'Capa de ejecución física para focos LED, cerraduras con PIN y lectores QR sincronizada con cada reserva confirmada.',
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
];
