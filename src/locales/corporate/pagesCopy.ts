import type { SupportedLanguage } from '../../lib/i18n';
import { adaptCorporateCopyToEsAr, type PublicLanguageCode } from '../../lib/publicEsAr';
import { GL_PAGES } from './pages/gl';
import { PT_PAGES } from './pages/pt';
import { FR_PAGES } from './pages/fr';
import { DE_PAGES } from './pages/de';
import { IT_PAGES } from './pages/it';
import { CA_PAGES } from './pages/ca';
import { VA_PAGES } from './pages/va';
import { EU_PAGES } from './pages/eu';
import { AR_PAGES } from './pages/ar';

export interface PagesCopy {
  contact: {
    pageTitle: string;
    breadcrumbCurrent: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    aiHintPre: string;
    aiHintStrong: string;
    aiHintPost: string;
    writeEmail: string;
    channels: {
      sales: { title: string; desc: string };
      support: { title: string; desc: string };
      partners: { title: string; desc: string };
    };
    form: {
      eyebrow: string;
      title: string;
      successTitle: string;
      successDesc: string;
      toastTitle: string;
      toastDesc: string;
      errEmail: string;
      errPhone: string;
      errEntity: string;
      errRgpd: string;
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      phoneLabel: string;
      phonePlaceholder: string;
      entityLabel: string;
      entityPlaceholder: string;
      entityOptions: {
        club: string;
        school: string;
        coach: string;
        council: string;
        federation: string;
        team: string;
        pro: string;
        events: string;
      };
      courtsLabel: string;
      courtsPlaceholder: string;
      messageLabel: string;
      messagePlaceholder: string;
      rgpdPre: string;
      rgpdNotice: string;
      rgpdMid: string;
      rgpdPrivacy: string;
      rgpdPost: string;
      submitting: string;
      submit: string;
    };
    guarantees: {
      title: string;
      items: string[];
    };
    phoneBlock: {
      eyebrow: string;
      desc: string;
    };
    faq: {
      eyebrow: string;
      title: string;
      items: { q: string; a: string }[];
    };
  };
  demos: {
    pageTitle: string;
    breadcrumbCurrent: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    filterAria: string;
    filters: { all: string; business: string; player: string };
    entryLabel: string;
    setmioLabel: string;
    whiteLabelClubLabel: string;
    whiteLabelLabel: string;
    circuitLabel: string;
    scopeLabel: string;
    playerAppLabel: string;
    envLabel: string;
    cards: {
      club: {
        tag: string;
        title: string;
        desc: string;
        person: string;
        setmioRoles: string;
        whiteLabelRoles: string;
        cta: string;
      };
      academy: {
        tag: string;
        title: string;
        desc: string;
        person: string;
        setmioRoles: string;
        whiteLabelRoles: string;
        cta: string;
      };
      coach: {
        tag: string;
        title: string;
        desc: string;
        person: string;
        setmioRoles: string;
        whiteLabelRoles: string;
        ownSub: string;
        cta: string;
      };
      proAthlete: {
        tag: string;
        title: string;
        desc: string;
        person: string;
        setmioRoles: string;
        circuitVal: string;
        cta: string;
      };
      organizer: {
        tag: string;
        title: string;
        desc: string;
        person: string;
        setmioRoles: string;
        scopeVal: string;
        cta: string;
      };
      player: {
        tag: string;
        title: string;
        desc: string;
        person: string;
        appVal: string;
        envVal: string;
        cta: string;
      };
    };
    footerNote: string;
    ctaBanner: {
      eyebrow: string;
      title: string;
      subtitle: string;
      secondaryLabel: string;
    };
  };
  blog: {
    pageTitleList: string;
    pageTitleNotFound: string;
    pageTitleSuffix: string;
    breadcrumbCurrent: string;
    listEyebrow: string;
    listTitle: string;
    listSubtitle: string;
    searchLabel: string;
    searchPlaceholder: string;
    searchBtn: string;
    clearSearchAria: string;
    filterAria: string;
    categories: {
      all: string;
      domotica: string;
      gestion: string;
      finanzas: string;
      escuelas: string;
    };
    noResultsTitle: string;
    noResultsDesc: string;
    noResultsReset: string;
    readMore: string;
    readingTimeShort: string;
    readingTimeFull: string;
    shareBtn: string;
    shareCopiedTitle: string;
    shareCopiedDescTemplate: string;
    backToList: string;
    relatedTitle: string;
    viewAll: string;
    prevArticleAria: string;
    nextArticleAria: string;
    carouselAria: string;
    carouselDotAriaTemplate: string;
    notFound: {
      breadcrumb: string;
      eyebrow: string;
      title: string;
      descBefore: string;
      descAfter: string;
      viewAllBtn: string;
      homeBtn: string;
    };
    ctaBanner: {
      eyebrow: string;
      title: string;
      subtitle: string;
      secondaryLabel: string;
    };
    posts: Record<
      'corp-blog-1' | 'corp-blog-2' | 'corp-blog-3' | 'corp-blog-4',
      {
        category: string;
        title: string;
        summary: string;
        author: string;
        content: string;
      }
    >;
  };
  legal: {
    pageTitle: string;
    breadcrumbCurrent: string;
    backLabel: string;
    eyebrow: string;
    title: string;
    entityAddressCorp: string;
    tabAria: string;
    tabs: {
      all: string;
      notice: string;
      privacy: string;
      cookies: string;
      terms: string;
    };
    notice: {
      heading: string;
      p1Before: string;
      p1Mid: string;
      p1Email: string;
      p2Before: string;
      p2After: string;
      marianoIntro: string;
      labelHolder: string;
      labelAddress: string;
      labelTaxId: string;
      labelRegistry: string;
    };
    privacy: {
      heading: string;
      p1: string;
      p2Before: string;
    };
    cookies: {
      heading: string;
      intro: string;
      items: { title: string; desc: string }[];
      outroBefore: string;
      configureBtn: string;
    };
    terms: {
      heading: string;
      corpItems: string[];
    };
  };
  login: {
    loginPageTitle: string;
    forgotPageTitle: string;
    backHome: string;
    loginTitle: string;
    loginSub: string;
    forgotTitle: string;
    forgotSub: string;
    googleBtn: string;
    googleToastTitle: string;
    googleToastDesc: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    showPasswordAria: string;
    hidePasswordAria: string;
    rememberMe: string;
    forgotLink: string;
    submitLogin: string;
    submittingLogin: string;
    invalidCredsFallback: string;
    noAccount: string;
    registerLink: string;
    recoveryLabel: string;
    recoverySubmit: string;
    recoverySentTitle: string;
    recoverySentBefore: string;
    recoverySentAfter: string;
    recoveryToastTitle: string;
    recoveryToastDesc: string;
    backToAccess: string;
  };
  register: {
    pageTitleTemplate: string;
    stepCounterTemplate: string;
    backHome: string;
    googleBtn: string;
    googleToastTitle: string;
    googleToastDesc: string;
    urlPlanRefLabel: string;
    planNames: { essential: string; pro: string; club: string };
    ecosystemLabel: string;
    ecosystemAria: string;
    proTitle: string;
    proDesc: string;
    playerTitle: string;
    playerDesc: string;
    profileSelectLabel: string;
    profileSelectPlaceholder: string;
    profileHelperText: string;
    playerCardTitle: string;
    playerCardDesc: string;
    playerSummaryLabel: string;
    proUnselectedSummaryLabel: string;
    profileBarPrefix: string;
    changeBtn: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    showPasswordAria: string;
    hidePasswordAria: string;
    passStrength: { empty: string; short: string; strong: string; medium: string };
    headings: Record<1 | 2 | 3 | 4, { title: string; subtitle: string }>;
    step3: {
      academyNameLabel: string;
      councilNameLabel: string;
      clubNameLabel: string;
      clubNamePlaceholder: string;
      courtsLabel: string;
      courtOptionSingleTemplate: string;
      courtOptionPlus: string;
      cityLabel: string;
      cityPlaceholder: string;
      domoticaTitle: string;
      domoticaDesc: string;
      teamNameLabel: string;
      federationNameLabel: string;
      organizerNameLabel: string;
      entityPlaceholder: string;
      categoryLabel: string;
      scopeLabel: string;
      cityScopeLabel: string;
      cityScopePlaceholder: string;
      coachModeLabel: string;
      coachModes: string[];
      coachCertLabel: string;
      coachCerts: string[];
      coachExpLabel: string;
      coachExps: string[];
      proCircuitLabel: string;
      proCircuits: string[];
      proRankingLabel: string;
      playerLevelLabel: string;
      levelLabels: {
        beginner: string;
        intermediateLow: string;
        intermediateHigh: string;
        competition: string;
        pro: string;
      };
      handLabel: string;
      handRight: string;
      handLeft: string;
      positionLabel: string;
      posDrive: string;
      posReves: string;
      posBoth: string;
    };
    step4: {
      summaryTitle: string;
      pendingValue: string;
      profileLabel: string;
      nameLabel: string;
      emailLabel: string;
      phoneLabel: string;
      entityLabel: string;
      cityLabel: string;
      whatsappOptIn: string;
      acceptPre: string;
      termsLink: string;
      acceptMid: string;
      privacyLink: string;
      acceptPost: string;
    };
    backBtn: string;
    continueBtn: string;
    submitBtn: string;
    submittingBtn: string;
    alreadyAccount: string;
    accessBtn: string;
    warnings: {
      selectProfileTitle: string;
      selectProfileDesc: string;
      fillFieldsTitle: string;
      fillFieldsDesc: string;
      entityFieldsTitle: string;
      entityFieldsDesc: string;
      termsTitle: string;
      termsDesc: string;
      authErrorTitle: string;
      authErrorFallback: string;
    };
    success: {
      supabaseTitle: string;
      supabaseDesc: string;
      playerTitle: string;
      playerDescTemplate: string;
      coachTitle: string;
      coachDescTemplate: string;
      adminTitle: string;
      adminDescTemplate: string;
    };
    proProfiles: {
      id: 'club' | 'academy' | 'coach' | 'council' | 'federation' | 'team' | 'pro_player' | 'organizer';
      title: string;
      desc: string;
    }[];
  };
}

const ES_PAGES: PagesCopy = {
  contact: {
    pageTitle: 'Contacto y Soporte — Setmio',
    breadcrumbCurrent: 'Contacto',
    eyebrow: 'Contacto Directo Setmio',
    title: 'Contacta con el equipo técnico y comercial de Setmio.',
    subtitle: 'Asesoramiento técnico y comercial para clubes, academias, entrenadores, administraciones públicas, federaciones, equipos, jugadores profesionales y organizadores de eventos.',
    aiHintPre: 'Si prefieres hablar con el equipo, usa este formulario en horario laboral. Para respuestas inmediatas, usa el ',
    aiHintStrong: 'Asistente IA',
    aiHintPost: ' de la cabecera.',
    writeEmail: 'Escribir email',
    channels: {
      sales: {
        title: 'Comercial y Demostraciones',
        desc: 'Presentaciones personalizadas según tu perfil, módulos activos y número de pistas.',
      },
      support: {
        title: 'Soporte Técnico y Control de Pistas',
        desc: 'Consultas sobre cuadros eléctricos, control de luces, accesos por PIN y pasarelas de pago.',
      },
      partners: {
        title: 'Sector Público y Federaciones',
        desc: 'Memorias técnicas, licitaciones municipales y convenios federativos multi-sede.',
      },
    },
    form: {
      eyebrow: 'Formulario de Contacto',
      title: 'Cuéntanos qué necesita tu entidad',
      successTitle: 'Solicitud recibida correctamente',
      successDesc: 'Un especialista revisará tus datos y responderá en horario laboral.',
      toastTitle: 'Consulta enviada',
      toastDesc: 'Nuestro equipo revisará los datos de tu organización y se pondrá en contacto contigo.',
      errEmail: 'Introduce un correo electrónico válido.',
      errPhone: 'Introduce un número de teléfono válido.',
      errEntity: 'Selecciona tu perfil de entidad.',
      errRgpd: 'Acepta la política de privacidad para enviar la consulta.',
      nameLabel: 'Nombre y apellidos *',
      namePlaceholder: 'ej. Mateo Varela',
      emailLabel: 'Correo electrónico *',
      emailPlaceholder: 'contacto@tuorganizacion.es',
      phoneLabel: 'Teléfono / WhatsApp *',
      phonePlaceholder: '+34 600 123 456',
      entityLabel: 'Perfil de entidad *',
      entityPlaceholder: 'Selecciona tu perfil',
      entityOptions: {
        club: 'Club de pádel / centro deportivo',
        school: 'Academia o escuela',
        coach: 'Entrenador o profesor',
        council: 'Administración pública / ayuntamiento',
        federation: 'Federación territorial o nacional',
        team: 'Equipo independiente o liga',
        pro: 'Jugador profesional',
        events: 'Organizador de eventos',
      },
      courtsLabel: 'Pistas, sedes o tamaño de plantilla',
      courtsPlaceholder: 'ej. 6 pistas o 120 alumnos',
      messageLabel: 'Mensaje *',
      messagePlaceholder: 'Indícanos tus objetivos, plazos o dudas sobre módulos, instalación y domótica...',
      rgpdPre: 'Acepto el tratamiento de mis datos de contacto conforme al ',
      rgpdNotice: 'Aviso Legal',
      rgpdMid: ' y la ',
      rgpdPrivacy: 'Política de Privacidad',
      rgpdPost: ' de Setmio.',
      submitting: 'Enviando consulta...',
      submit: 'Enviar consulta',
    },
    guarantees: {
      title: 'Garantías operativas Setmio',
      items: [
        'Instalación guiada y migración asistida en el arranque sin detener tu centro.',
        'Sin comisiones por reserva ni retenciones sobre tus cobros.',
        'Alojamiento en la Unión Europea conforme a RGPD.',
        'Soporte técnico y atención directa en español.',
      ],
    },
    phoneBlock: {
      eyebrow: 'Atención telefónica directa',
      desc: 'Si prefieres resolver dudas sobre implantación, planes y tarifas o automatización por teléfono, habla directamente con nuestro equipo técnico.',
    },
    faq: {
      eyebrow: 'Preguntas Frecuentes',
      title: 'Dudas habituales antes de empezar',
      items: [
        {
          q: '¿Cómo funciona la suscripción y qué incluye la puesta en marcha inicial?',
          a: 'Coste único de instalación: a consultar según tu caso. Esta puesta en marcha incluye la configuración de pistas, tarifas, dominio propio seguro, pasarela de cobro directo e importación ordenada de socios y bonos activos.',
        },
        {
          q: '¿Cómo se realiza la migración de datos desde nuestro sistema actual?',
          a: 'Durante la implantación asistida, nuestro equipo técnico importa tu base de socios, saldos de monedero, grupos de escuela y reservas futuras durante la puesta en marcha sin detener la operativa diaria del centro.',
        },
        {
          q: '¿Qué requiere instalar el control automático de luces y cerraduras por PIN?',
          a: 'Preparamos el esquema eléctrico para el control automático de luces y cerraduras electrónicas compatibles. Un electricista autorizado realiza la conexión en el cuadro sin obra civil.',
        },
        {
          q: '¿Existen comisiones sobre reservas o pagos divididos?',
          a: 'No. Setmio funciona mediante cuota fija mensual o anual tras la instalación inicial. El 100 % de los cobros de tus jugadores llega directamente a la cuenta bancaria de tu organización.',
        },
        {
          q: '¿Pueden contratar la plataforma ayuntamientos, federaciones, entrenadores o jugadores profesionales?',
          a: 'Sí. Disponemos de planes adaptados para entrenadores, equipos y jugadores profesionales, además de configuraciones completas para clubes, academias y propuestas a medida para administraciones públicas y federaciones.',
        },
        {
          q: '¿Cómo protege Setmio la relación de nuestra entidad con sus socios?',
          a: 'Toda la web y app operan bajo tu marca blanca y dominio propio. Setmio no incluye directorios de clubes competidores ni desvía tráfico a terceros.',
        },
      ],
    },
  },
  demos: {
    pageTitle: 'Entornos Demo Interactivos — Setmio',
    breadcrumbCurrent: 'Demos',
    eyebrow: 'Demos interactivas',
    title: 'Explora cada perfil de Setmio en vivo.',
    subtitle: 'Elige una cuenta de demostración para probar el cuadrante, la marca blanca y los permisos reales de cada rol antes de iniciar tu alta.',
    filterAria: 'Filtrar entornos de demostración',
    filters: {
      all: 'Todas las demos',
      business: 'Clubes, Eventos y Profesionales',
      player: 'Setmio Player',
    },
    entryLabel: 'Acceso principal',
    setmioLabel: 'Marca Setmio',
    whiteLabelClubLabel: 'Marca blanca del club',
    whiteLabelLabel: 'Marca blanca',
    circuitLabel: 'Circuito',
    scopeLabel: 'Alcance',
    playerAppLabel: 'App Setmio',
    envLabel: 'Entorno',
    cards: {
      club: {
        tag: 'Club deportivo',
        title: 'Administrador Club',
        desc: 'Gestión integral de club con cuadrante multi-sede, reservas, TPV, domótica y app propia del club.',
        person: 'Mateo Varela · Administrador',
        setmioRoles: 'Mateo Varela (Admin), Marcos Soto (Recepción) y Laura Senra (Profesor)',
        whiteLabelRoles: 'Jugador de club',
        cta: 'Entrar a Demo Club',
      },
      academy: {
        tag: 'Academia y escuela',
        title: 'Academia / Escuela',
        desc: 'Gestión de escuela por niveles, equipo docente, cursos, matrículas y evaluaciones de alumnos.',
        person: 'Iago Barreiro · Director de escuela',
        setmioRoles: 'Administración de escuela',
        whiteLabelRoles: 'Alumno',
        cta: 'Entrar a Demo Academia',
      },
      coach: {
        tag: 'Setmio Pro · Independiente',
        title: 'Profesor Independiente',
        desc: 'Agenda particular, bonos de clases, seguimiento técnico y cobros propios del entrenador.',
        person: 'Carlos Varela · Entrenador Pro',
        setmioRoles: 'Panel de profesor y Jugador',
        whiteLabelRoles: 'Alumno',
        ownSub: 'Propio',
        cta: 'Entrar a Demo Profesor',
      },
      proAthlete: {
        tag: 'Atleta Pro',
        title: 'Atleta Profesional',
        desc: 'Calendario de competición, acuerdos con patrocinadores, exhibiciones y marca personal.',
        person: 'Martín Sánchez · Atleta Pro',
        setmioRoles: 'Atleta profesional',
        circuitVal: 'Premier Padel / FIP',
        cta: 'Entrar a Demo Atleta Pro',
      },
      organizer: {
        tag: 'Organizador',
        title: 'Organizador de Eventos',
        desc: 'Torneos, ligas multi-sede, cuadros automáticos, rankings y patrocinadores de circuito.',
        person: 'Nacho Castro · Organizador',
        setmioRoles: 'Organizador de eventos',
        scopeVal: 'Torneos, Ligas y Sedes',
        cta: 'Entrar a Demo Organizador',
      },
      player: {
        tag: 'App B2C',
        title: 'Setmio Player',
        desc: 'App del jugador con estadísticas, análisis de parejas, asistente IA y acceso multi-club.',
        person: 'Carlos Méndez · Jugador',
        appVal: 'Setmio Player',
        envVal: 'Multi-club, sin marca de terceros',
        cta: 'Entrar a Setmio Player',
      },
    },
    footerNote: 'Cada demo entra por su perfil principal y te permite cambiar entre los roles propios de ese entorno sin perder la sesión.',
    ctaBanner: {
      eyebrow: 'Setmio Pro · Planes con alta guiada',
      title: '¿Listo para activar Setmio bajo tu propia marca?',
      subtitle: 'Inicia el registro de tu organización con instalación inicial asistida, migración de datos y planes adaptados a tu centro sin comisiones por reserva.',
      secondaryLabel: 'Consultar precios y planes',
    },
  },
  blog: {
    pageTitleList: 'Blog y Guías Operativas — Setmio',
    pageTitleNotFound: 'Artículo no encontrado — Blog Setmio',
    pageTitleSuffix: ' — Blog Setmio',
    breadcrumbCurrent: 'Blog',
    listEyebrow: 'Publicaciones Setmio',
    listTitle: 'Guías operativas y criterios de gestión para el pádel.',
    listSubtitle: 'Análisis prácticos sobre automatización de pistas, estrategia de marca blanca, escuelas, equipos y rentabilidad.',
    searchLabel: 'Buscar publicaciones',
    searchPlaceholder: 'Buscar artículo o tema...',
    searchBtn: 'Buscar',
    clearSearchAria: 'Limpiar búsqueda',
    filterAria: 'Filtrar artículos por categoría',
    categories: {
      all: 'Todos',
      domotica: 'Tecnología y Luces',
      gestion: 'Gestión de Clubes',
      finanzas: 'Ocupación y Precios',
      escuelas: 'Escuelas y Competición',
    },
    noResultsTitle: 'No hay publicaciones que coincidan con tu búsqueda.',
    noResultsDesc: 'Prueba con otro término o restablece el filtro de categoría para consultar todas las guías disponibles.',
    noResultsReset: 'Restablecer filtros',
    readMore: 'Leer',
    readingTimeShort: 'min',
    readingTimeFull: 'min de lectura',
    shareBtn: 'Compartir',
    shareCopiedTitle: 'Enlace copiado',
    shareCopiedDescTemplate: 'Enlace de "{title}" copiado al portapapeles.',
    backToList: 'Volver a todas las publicaciones',
    relatedTitle: 'Artículos relacionados',
    viewAll: 'Ver todo el blog',
    prevArticleAria: 'Artículo anterior',
    nextArticleAria: 'Siguiente artículo',
    carouselAria: 'Carrusel de artículos relacionados',
    carouselDotAriaTemplate: 'Ir a posición {idx} de {total}',
    notFound: {
      breadcrumb: 'Artículo no encontrado',
      eyebrow: 'Error 404 · Publicación no disponible',
      title: 'No hemos encontrado el artículo solicitado.',
      descBefore: 'La dirección ',
      descAfter: ' no corresponde a ninguna guía publicada actualmente.',
      viewAllBtn: 'Ver todas las publicaciones',
      homeBtn: 'Volver al Inicio',
    },
    ctaBanner: {
      eyebrow: 'Setmio Pro · Suscripción modular con alta guiada',
      title: 'Lleva estas prácticas operativas a tu organización',
      subtitle: 'Configuramos tu plataforma bajo dominio propio con puesta en marcha asistida, migración inicial de datos y sin comisiones por pista.',
      secondaryLabel: 'Explorar demo',
    },
    posts: {
      'corp-blog-1': {
        category: 'Tecnología y Luces',
        title: 'Automatización de pistas y luces: Cómo reducir el gasto energético y ampliar horarios sin recepción',
        summary: 'Encender pistas vacías y gestionar llaves a mano lastra los turnos de menor afluencia: así operan los cuadros eléctricos conectados y las cerraduras por PIN temporal.',
        author: 'Equipo Técnico Setmio',
        content: `La automatización del control de luces y accesos en las pistas representa una de las mayores palancas de rentabilidad para los clubes de pádel en la actualidad.

El modelo tradicional con recepcionista permanente para encender interruptores manuales y entregar llaves físicas genera costes fijos elevados y un consumo eléctrico descontrolado cuando las pistas quedan encendidas sin jugadores.

### 1. Control automático de luces en pista

Mediante el sistema conectado en el cuadro eléctrico de cada pista:

- **Encendido programado de cortesía:** Los focos LED se activan automáticamente 5 minutos antes del inicio de la reserva.
- **Apagado retardado de seguridad:** Se apagan tras 10 minutos de cortesía tras concluir el partido, permitiendo a los jugadores recoger su material sin quedar a oscuras.
- **Funcionamiento garantizado sin internet:** El sistema guarda el horario en memoria local, asegurando que los focos funcionen incluso si se interrumpe temporalmente la conexión.

### 2. Control de accesos autónomo con cerraduras electrónicas

Las cerraduras electrónicas y teclados exteriores eliminan la necesidad de llaves físicas:

- **Código PIN único por reserva:** Al confirmarse la reserva (desde la web o la app del socio), Setmio genera un código PIN de 4 dígitos terminado en almohadilla (#).
- **Ventana horaria estricta:** El PIN solo abre la puerta de la pista desde 10 minutos antes hasta 10 minutos después del turno contratado.
- **Registro de entradas en tiempo real:** Cada apertura queda guardada en el historial del panel de control de Setmio Pro.

### 3. Impacto operativo en el día a día

Automatizar encendido y cerraduras evita focos encendidos sin partido activo y permite abrir franjas de primera hora o última hora del día sin ampliar turnos presenciales en recepción.`,
      },
      'corp-blog-2': {
        category: 'Gestión de Clubes',
        title: 'Marca Blanca en Pádel: Por qué los clubes líderes apuestan por su propia App y web nativa',
        summary: 'Cuando el jugador reserva fuera de tu canal, comparte escaparate con clubes cercanos: qué cambia al operar con dominio propio y app instalable sin intermediarios.',
        author: 'Redacción Setmio',
        content: `Durante años, muchas instalaciones deportivas dependieron de plataformas intermediarias y marketplaces agregadores para gestionar sus reservas. Sin embargo, los operadores profesionales han comprobado que este modelo debilita su identidad de marca y les hace perder el control directo sobre sus clientes.

### 1. El riesgo de los marketplaces de reservas

Cuando un socio reserva a través de un agregador genérico, la plataforma le muestra ofertas y disponibilidad de pistas de clubes rivales en la misma ciudad. El club paga comisiones recurrentes por clientes que ya eran suyos y pierde el canal de comunicación directo.

### 2. Los beneficios de la Marca Blanca Setmio Pro

Con Setmio, cada club dispone de un ecosistema tecnológico 100% personalizado:

- **Dominio web propio y conexión segura:** Ejemplo: *reservas.tupadelclub.com*.
- **Paleta de colores y logotipo oficial:** La experiencia visual respira los colores corporativos del centro.
- **App instalable en el móvil:** El icono del club directo en la pantalla de inicio del socio, sin pasar por tiendas externas.
- **Sin comisiones por reserva:** El 100% de los ingresos de pistas, clases y torneos van directos a la cuenta bancaria del club.

### 3. Mayor retención de socios en tu propio canal

Al unificar reservas, escuela, partidos abiertos Play! y tienda oficial bajo la identidad visual del club, tus jugadores vuelven directamente a tu portal sin desviarse hacia terceros.`,
      },
      'corp-blog-3': {
        category: 'Ocupación y Precios',
        title: 'Estrategias de pricing dinámico y monetización de horas valle para maximizar la ocupación',
        summary: 'Las mañanas entre semana deciden buena parte del margen anual de un centro: tarifas por franja, monedero incentivado y partidas abiertas para mover la demanda.',
        author: 'Equipo Producto Setmio',
        content: `El mayor desafío operativo de un club de pádel no es llenar las pistas entre las 18:00 y las 22:00, sino rentabilizar las horas de baja demanda de lunes a viernes por la mañana y primeras horas de la tarde.

### 1. Tarifas horarias automáticas (Peak vs. Off-Peak)

El motor de cuadrantes de Setmio permite configurar tarifas diferenciadas por franja:

- **Tarifa Valle (Off-Peak):** Precios atractivos para jubilados, teletrabajadores y estudiantes universitarios que pueden jugar antes de las 17:00.
- **Tarifa Pico (Peak):** Tarifa estándar o prémium en las franjas de máxima ocupación de tarde y fin de semana.

### 2. Bonos monedero con recarga incentivada

El monedero digital interno fideliza la tesorería del club:

- **Ejemplo de recarga incentivada:** Configura bonos de saldo adicional válido exclusivamente en horarios valle.
- **Cobro dividido entre los 4 jugadores:** Cada participante abona su parte antes de entrar a pista, eliminando cuadres en efectivo en el mostrador.

### 3. Partidos abiertos Play! para completar cuadrantes

Cuando a una reserva le faltan 1 o 2 jugadores, la función de partido abierto avisa a jugadores del mismo nivel mediante WhatsApp o aviso en el móvil, facilitando completar las pistas libres antes de cada turno.`,
      },
      'corp-blog-4': {
        category: 'Escuelas y Competición',
        title: 'Gestión integral de escuelas y torneos: Cómo reducir la carga administrativa manual',
        summary: 'Hojas de cálculo y grupos dispersos multiplican los fallos al iniciar cada trimestre; ordenar niveles, cobros SEPA y cuadros en un mismo flujo ahorra horas de coordinación.',
        author: 'Área de Formación Setmio',
        content: `La coordinación de una escuela de pádel con múltiples grupos y la organización de torneos de fin de semana suelen convertirse en una pesadilla logística si se gestionan con hojas de cálculo y mensajes dispersos de WhatsApp.

### 1. Módulo de Escuela y Academias Docentes

Setmio Pro automatiza el ciclo de vida formativo completo:

- **Filtro de alumnos por nivel y edad:** Grupos homogéneos para garantizar un entrenamiento equilibrado en cada pista.
- **Asignación de pistas y profesores:** Cuadrante visual de entrenadores para evitar solapamientos de horario.
- **Remesas bancarias SEPA automáticas:** Cobro de cuotas mensuales a principio de mes sin gestión manual de recibos.

### 2. Módulo de Competición, Ligas y Torneos

Organizar torneos y ligas con Setmio es ágil y profesional:

- **Inscripción y pago online de parejas:** Cierre automático de inscripciones al alcanzar el cupo máximo.
- **Generación automática de cuadros y cruces:** Cuadros principales, consolación y cruces automáticos.
- **Publicación de resultados en directo:** Los participantes consultan sus horarios de partido y resultados desde su propio teléfono móvil.`,
      },
    },
  },
  legal: {
    pageTitle: 'Información Legal y Protección de Datos — Setmio',
    breadcrumbCurrent: 'Información Legal',
    backLabel: 'Volver al inicio',
    eyebrow: 'Transparencia y Cumplimiento',
    title: 'Información Legal y Protección de Datos',
    entityAddressCorp: 'España · Unión Europea',
    tabAria: 'Secciones legales',
    tabs: {
      all: 'Documento completo',
      notice: 'Aviso legal',
      privacy: 'Privacidad y RGPD',
      cookies: 'Política de Cookies',
      terms: 'Condiciones de servicio',
    },
    notice: {
      heading: '1. Aviso Legal e Identificación',
      p1Before: 'En cumplimiento del artículo 10 de la Ley 34/2002 de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE), se informa de que este portal está operado por ',
      p1Mid: ', con ámbito en ',
      p1Email: ' y correo de contacto ',
      p2Before: 'La infraestructura tecnológica de marca blanca está provista en la nube por ',
      p2After: ' con aislamiento de datos por organización.',
      marianoIntro: 'Datos identificativos completos de la entidad titular (pendientes de incorporación definitiva):',
      labelHolder: 'Titular / Denominación social:',
      labelAddress: 'Domicilio social:',
      labelTaxId: 'CIF / NIF:',
      labelRegistry: 'Datos registrales:',
    },
    privacy: {
      heading: '2. Privacidad y Protección de Datos (RGPD)',
      p1: 'De conformidad con el Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD), los datos personales facilitados mediante formularios o reservas se tratan exclusivamente para prestar los servicios solicitados y atender consultas técnicas o comerciales.',
      p2Before: 'Los registros se alojan en infraestructura ubicada dentro de la Unión Europea con cifrado en tránsito y en reposo. Puedes ejercer tus derechos de acceso, rectificación o supresión escribiendo a ',
    },
    cookies: {
      heading: '3. Política de Cookies',
      intro: 'Las cookies y tecnologías equivalentes de almacenamiento en navegador son pequeños archivos que permiten a la plataforma recordar información técnica necesaria para ofrecer una navegación segura y coherente.',
      items: [
        {
          title: 'Cookies técnicas y de sesión:',
          desc: 'estrictamente necesarias para gestionar la autenticación segura, la seguridad de formularios y la continuidad de la navegación.',
        },
        {
          title: 'Cookies y almacenamiento de preferencias:',
          desc: 'conservan opciones elegidas explícitamente por el usuario, como el modo visual claro/oscuro, el idioma o la selección de visualización en pantallas de información.',
        },
        {
          title: 'Medición y analítica:',
          desc: 'cuando aplique, permiten analizar de forma agregada el rendimiento de las páginas para detectar fallos y mejorar la usabilidad sin elaborar perfiles comerciales invasivos.',
        },
      ],
      outroBefore: 'Puedes permitir, bloquear o eliminar las cookies instaladas en tu equipo mediante la configuración de privacidad de tu navegador habitual (Chrome, Safari, Firefox o Edge). Para cualquier consulta sobre esta política puedes escribir a ',
      configureBtn: 'Configurar preferencias de cookies',
    },
    terms: {
      heading: '4. Condiciones de Servicio y Uso',
      corpItems: [
        'Las suscripciones Setmio Pro se contratan sin comisiones sobre reservas y con alta guiada por nuestro equipo.',
        'Cada cliente conserva en todo momento la titularidad íntegra de su base de socios, datos contables y dominio corporativo.',
        'Las pasarelas bancarias conectadas liquidan directamente en la cuenta designada por cada organización titular.',
      ],
    },
  },
  login: {
    loginPageTitle: 'Acceso usuarios — Setmio',
    forgotPageTitle: 'Recuperar contraseña — Setmio',
    backHome: 'Volver a Inicio',
    loginTitle: 'Acceso Usuarios Setmio',
    loginSub: 'Accede a tus reservas, partidas abiertas, torneos y panel de gestión',
    forgotTitle: 'Recuperar contraseña',
    forgotSub: 'Introduce el correo electrónico de tu cuenta y te enviaremos un enlace para restablecer tu acceso.',
    googleBtn: 'Continuar con Google · Próximamente',
    googleToastTitle: 'Google',
    googleToastDesc: 'El inicio con Google llegará próximamente',
    emailLabel: 'Correo electrónico',
    emailPlaceholder: 'tu-correo@ejemplo.com',
    passwordLabel: 'Contraseña',
    showPasswordAria: 'Mostrar contraseña',
    hidePasswordAria: 'Ocultar contraseña',
    rememberMe: 'Recordarme',
    forgotLink: '¿Olvidaste tu contraseña?',
    submitLogin: 'Entrar a mi Cuenta',
    submittingLogin: 'Iniciando sesión...',
    invalidCredsFallback: 'Error de autenticación. Verifica tus credenciales.',
    noAccount: '¿No tienes una cuenta aún?',
    registerLink: 'Solicitar alta',
    recoveryLabel: 'Correo electrónico de tu cuenta',
    recoverySubmit: 'Enviar enlace de recuperación',
    recoverySentTitle: 'Instrucciones enviadas',
    recoverySentBefore: 'Si hay una cuenta vinculada a ',
    recoverySentAfter: ', recibirás un correo con el enlace para restablecer tu contraseña.',
    recoveryToastTitle: 'Solicitud enviada',
    recoveryToastDesc: 'Si existe una cuenta asociada a ese correo, recibirás las instrucciones para restablecer tu contraseña.',
    backToAccess: 'Volver a Acceso',
  },
  register: {
    pageTitleTemplate: 'Registro · Paso {step} de 4 — Setmio',
    stepCounterTemplate: 'Paso {step} de 4',
    backHome: 'Volver a Inicio',
    googleBtn: 'Continuar con Google · Próximamente',
    googleToastTitle: 'Google',
    googleToastDesc: 'El inicio con Google llegará próximamente',
    urlPlanRefLabel: 'Referencia consultada:',
    planNames: { essential: 'Esencial', pro: 'Pro 360', club: 'Club & Academia' },
    ecosystemLabel: 'Elige tu ecosistema',
    ecosystemAria: 'Seleccionar ecosistema',
    proTitle: 'Setmio Pro',
    proDesc: 'Organizaciones y profesionales',
    playerTitle: 'Setmio Player',
    playerDesc: 'Jugadores y socios',
    profileSelectLabel: 'Tipo de entidad o perfil profesional *',
    profileSelectPlaceholder: 'Selecciona tu perfil...',
    profileHelperText: 'Selecciona el perfil que mejor represente tu club, escuela o actividad para adaptar el formulario.',
    playerCardTitle: 'Cuenta Personal Setmio Player',
    playerCardDesc: 'Reserva pistas, consulta tus estadísticas, analiza tus parejas y accede directamente a tus clubes desde un único espacio personal.',
    playerSummaryLabel: 'Setmio Player · Jugador y Socio',
    proUnselectedSummaryLabel: 'Setmio Pro · Perfil por seleccionar',
    profileBarPrefix: 'Perfil:',
    changeBtn: 'Cambiar',
    nameLabel: 'Nombre y apellidos *',
    namePlaceholder: 'Ej. Nombre y apellidos',
    emailLabel: 'Correo electrónico *',
    emailPlaceholder: 'tu-correo@ejemplo.com',
    phoneLabel: 'Teléfono de contacto *',
    phonePlaceholder: '+34 600 123 456',
    passwordLabel: 'Contraseña *',
    passwordPlaceholder: 'Mínimo 6 caracteres',
    showPasswordAria: 'Mostrar contraseña',
    hidePasswordAria: 'Ocultar contraseña',
    passStrength: {
      empty: 'Mínimo 6 caracteres',
      short: 'Muy corta (mínimo 6 caracteres)',
      strong: 'Seguridad fuerte',
      medium: 'Seguridad media',
    },
    headings: {
      1: { title: 'Elige tu perfil en Setmio', subtitle: 'Selecciona si gestionas una entidad deportiva o si buscas tu espacio como jugador.' },
      2: { title: 'Crea tu cuenta de acceso', subtitle: 'Introduce los datos del responsable o titular para activar tu entorno.' },
      3: { title: 'Configura tu perfil operativo', subtitle: 'Ajusta los detalles iniciales según tu actividad en pista.' },
      4: { title: 'Confirma y activa tu entorno', subtitle: 'Revisa los datos de tu solicitud antes de completar el alta.' },
    },
    step3: {
      academyNameLabel: 'Nombre de la Academia o Escuela *',
      councilNameLabel: 'Ayuntamiento o Patronato Deportivo *',
      clubNameLabel: 'Nombre del Club o Centro Deportivo *',
      clubNamePlaceholder: 'Ej. Centro Deportivo Norte',
      courtsLabel: 'Número de pistas',
      courtOptionSingleTemplate: '{n} pistas',
      courtOptionPlus: '12+ pistas',
      cityLabel: 'Ciudad *',
      cityPlaceholder: 'Ej. Madrid',
      domoticaTitle: 'Automatización de luces y accesos',
      domoticaDesc: 'Conectar encendido de focos LED y cerraduras con código PIN temporal.',
      teamNameLabel: 'Nombre del Equipo *',
      federationNameLabel: 'Nombre de la Federación *',
      organizerNameLabel: 'Nombre del Circuito o Torneo *',
      entityPlaceholder: 'Ej. Circuito Autonómico',
      categoryLabel: 'Categoría',
      scopeLabel: 'Alcance',
      cityScopeLabel: 'Ciudad / Ámbito *',
      cityScopePlaceholder: 'Ej. Valencia',
      coachModeLabel: 'Modalidad de trabajo',
      coachModes: ['Independiente / Autónomo', 'En Plantilla de Club Deportivo', 'Director de Escuela de Pádel'],
      coachCertLabel: 'Titulación oficial',
      coachCerts: ['Monitor Nacional FEP', 'Entrenador Regional', 'Graduado en CAFYD / TAFAD'],
      coachExpLabel: 'Experiencia',
      coachExps: ['1 - 3 años', '3 - 6 años', 'Más de 6 años'],
      proCircuitLabel: 'Circuito principal',
      proCircuits: ['Premier Padel / FIP', 'FIP Tour / A1 Padel', 'Circuito Nacional Absoluto'],
      proRankingLabel: 'Categoría / Ranking',
      playerLevelLabel: 'Nivel de juego estimado',
      levelLabels: {
        beginner: 'Iniciación (1.0 - 2.0)',
        intermediateLow: 'Intermedio Bajo (2.5 - 3.0)',
        intermediateHigh: 'Intermedio Avanzado (3.5 - 4.0)',
        competition: 'Competición (4.5 - 5.0)',
        pro: 'Alta Competición / Pro (5.5+)',
      },
      handLabel: 'Mano dominante',
      handRight: 'Diestro',
      handLeft: 'Zurdo',
      positionLabel: 'Posición',
      posDrive: 'Drive',
      posReves: 'Revés',
      posBoth: 'Ambas',
    },
    step4: {
      summaryTitle: 'Resumen de registro',
      pendingValue: 'Pendiente',
      profileLabel: 'Perfil:',
      nameLabel: 'Nombre:',
      emailLabel: 'Email:',
      phoneLabel: 'Teléfono:',
      entityLabel: 'Entidad:',
      cityLabel: 'Ciudad:',
      whatsappOptIn: 'Recibir confirmaciones de reservas y avisos operativos por WhatsApp.',
      acceptPre: 'Acepto las ',
      termsLink: 'Condiciones de Servicio',
      acceptMid: ' y la ',
      privacyLink: 'Política de Privacidad',
      acceptPost: ' de Setmio.',
    },
    backBtn: 'Atrás',
    continueBtn: 'Continuar',
    submitBtn: 'Confirmar y activar cuenta',
    submittingBtn: 'Activando cuenta...',
    alreadyAccount: '¿Ya tienes una cuenta?',
    accessBtn: 'Acceder',
    warnings: {
      selectProfileTitle: 'Selecciona tu perfil',
      selectProfileDesc: 'Elige el perfil de Setmio Pro en el desplegable para continuar.',
      fillFieldsTitle: 'Campos obligatorios incompletos',
      fillFieldsDesc: 'Introduce nombre, un correo válido, un teléfono válido y una contraseña de al menos 6 caracteres.',
      entityFieldsTitle: 'Faltan datos del perfil',
      entityFieldsDesc: 'Indica el nombre y la ciudad o ámbito de tu entidad para continuar.',
      termsTitle: 'Condiciones pendientes',
      termsDesc: 'Acepta los términos de servicio y la Política de Privacidad para continuar.',
      authErrorTitle: 'Error de Autenticación',
      authErrorFallback: 'Fallo en el registro.',
    },
    success: {
      supabaseTitle: 'Registro completado',
      supabaseDesc: 'Cuenta creada con éxito. Perfil vinculado.',
      playerTitle: 'Perfil Setmio Player Creado',
      playerDescTemplate: 'Bienvenido {name}. Ficha deportiva activada.',
      coachTitle: 'Perfil Setmio Pro Activado',
      coachDescTemplate: 'Bienvenido {name}. Entorno {target} preparado.',
      adminTitle: 'Entorno Setmio Pro Activado',
      adminDescTemplate: 'Bienvenido a Setmio Pro. Has activado {target}.',
    },
    proProfiles: [
      { id: 'club', title: 'Clubes', desc: 'Pistas, reservas, TPV, domótica y marca blanca.' },
      { id: 'academy', title: 'Escuelas', desc: 'Grupos, matrículas, profesores y evaluaciones.' },
      { id: 'coach', title: 'Profesores', desc: 'Agenda particular, alumnos, bonos y cobros.' },
      { id: 'council', title: 'Administraciones Públicas', desc: 'Instalación municipal, tasas y empadronados.' },
      { id: 'federation', title: 'Federaciones', desc: 'Licencias oficiales, circuitos, actas y rankings.' },
      { id: 'team', title: 'Equipos', desc: 'Plantillas, convocatorias, actas y alineaciones.' },
      { id: 'pro_player', title: 'Jugador Profesional', desc: 'Circuito, patrocinadores, clinics y marca propia.' },
      { id: 'organizer', title: 'Organizador de eventos', desc: 'Torneos, inscripciones, cuadros y circuitos.' },
    ],
  },
};

const EN_PAGES: PagesCopy = {
  contact: {
    pageTitle: 'Contact & Support — Setmio',
    breadcrumbCurrent: 'Contact',
    eyebrow: 'Setmio Direct Contact',
    title: 'Get in touch with the Setmio technical and sales team.',
    subtitle: 'Technical and commercial guidance for clubs, academies, coaches, public administrations, federations, teams, pro players, and event organizers.',
    aiHintPre: 'If you prefer to speak with our team, use this form during business hours. For instant answers, open the ',
    aiHintStrong: 'AI Assistant',
    aiHintPost: ' in the header.',
    writeEmail: 'Write email',
    channels: {
      sales: {
        title: 'Sales & Live Demos',
        desc: 'Tailored walkthroughs based on your profile, active modules, and court count.',
      },
      support: {
        title: 'Technical Support & Court Control',
        desc: 'Questions on electrical panels, lighting automation, PIN access locks, and payment gateways.',
      },
      partners: {
        title: 'Public Sector & Federations',
        desc: 'Technical specifications, municipal tenders, and multi-venue federation agreements.',
      },
    },
    form: {
      eyebrow: 'Contact Form',
      title: 'Tell us what your organization needs',
      successTitle: 'Request received',
      successDesc: 'A specialist will review your details and reply during business hours.',
      toastTitle: 'Inquiry sent',
      toastDesc: 'Our team will review your organization details and get back to you.',
      errEmail: 'Enter a valid email address.',
      errPhone: 'Enter a valid phone number.',
      errEntity: 'Select your organization profile.',
      errRgpd: 'Accept the privacy policy to send your inquiry.',
      nameLabel: 'Full name *',
      namePlaceholder: 'e.g. Alex Morgan',
      emailLabel: 'Email address *',
      emailPlaceholder: 'contact@yourclub.com',
      phoneLabel: 'Phone / WhatsApp *',
      phonePlaceholder: '+34 600 123 456',
      entityLabel: 'Organization profile *',
      entityPlaceholder: 'Select your profile',
      entityOptions: {
        club: 'Padel club / sports center',
        school: 'Academy or school',
        coach: 'Coach or instructor',
        council: 'Public administration / municipality',
        federation: 'Regional or national federation',
        team: 'Independent or league team',
        pro: 'Professional player',
        events: 'Event organizer',
      },
      courtsLabel: 'Courts, venues, or roster size',
      courtsPlaceholder: 'e.g. 6 courts or 120 students',
      messageLabel: 'Message *',
      messagePlaceholder: 'Share your goals, timeline, or questions about modules, setup, and automation...',
      rgpdPre: 'I accept the processing of my contact details under Setmio’s ',
      rgpdNotice: 'Legal Notice',
      rgpdMid: ' and ',
      rgpdPrivacy: 'Privacy Policy',
      rgpdPost: '.',
      submitting: 'Sending inquiry...',
      submit: 'Send inquiry',
    },
    guarantees: {
      title: 'Setmio operational guarantees',
      items: [
        'Guided setup and assisted launch migration without interrupting your center.',
        'Zero booking commissions and zero withholdings on your payouts.',
        'European Union hosting in full compliance with GDPR.',
        'Direct technical support in your preferred language.',
      ],
    },
    phoneBlock: {
      eyebrow: 'Direct phone support',
      desc: 'Prefer to discuss rollout, plans, pricing, or court automation over the phone? Speak directly with our technical team.',
    },
    faq: {
      eyebrow: 'Frequently Asked Questions',
      title: 'Common questions before getting started',
      items: [
        {
          q: 'How does the subscription work and what does initial setup include?',
          a: 'One-time setup fee: quoted according to your project. It covers court configuration, pricing rules, your secure custom domain, direct payment gateway, and structured import of members and active passes.',
        },
        {
          q: 'How do you migrate data from our current software?',
          a: 'During guided onboarding, our technical team imports your member base, wallet balances, academy groups, and upcoming bookings without interrupting daily operations.',
        },
        {
          q: 'What is required to install automated lighting and PIN access locks?',
          a: 'We prepare the wiring diagram for automated LED lighting control and compatible electronic locks. A licensed electrician connects the module in your panel with zero civil works.',
        },
        {
          q: 'Are there commissions on bookings or split payments?',
          a: 'No. Setmio operates on a fixed monthly or annual fee after setup. 100% of player payments settle directly to your organization’s bank account.',
        },
        {
          q: 'Can municipalities, federations, coaches, or pro players sign up?',
          a: 'Yes. We offer plans tailored to coaches, teams, and pro players, alongside full setups for clubs, academies, and custom proposals for public bodies and federations.',
        },
        {
          q: 'How does Setmio protect our direct relationship with members?',
          a: 'Your entire website and installable app run under your white-label brand and custom domain. Setmio never lists competing clubs or redirects your players.',
        },
      ],
    },
  },
  demos: {
    pageTitle: 'Interactive Demo Environments — Setmio',
    breadcrumbCurrent: 'Demos',
    eyebrow: 'Interactive demos',
    title: 'Explore every Setmio profile live.',
    subtitle: 'Pick a demo account to test the court grid, white-label storefront, and real role permissions before requesting onboarding.',
    filterAria: 'Filter demo environments',
    filters: {
      all: 'All demos',
      business: 'Clubs, Events & Pros',
      player: 'Setmio Player',
    },
    entryLabel: 'Primary entry',
    setmioLabel: 'Setmio brand',
    whiteLabelClubLabel: 'Club white-label',
    whiteLabelLabel: 'White-label',
    circuitLabel: 'Tour',
    scopeLabel: 'Scope',
    playerAppLabel: 'Setmio App',
    envLabel: 'Environment',
    cards: {
      club: {
        tag: 'Sports club',
        title: 'Club Administrator',
        desc: 'End-to-end club management with multi-venue grid, bookings, POS, automation, and the club’s own app.',
        person: 'Mateo Varela · Administrator',
        setmioRoles: 'Mateo Varela (Admin), Iván Gómez (Front Desk) & Laura Senra (Coach)',
        whiteLabelRoles: 'Club Player',
        cta: 'Open Club Demo',
      },
      academy: {
        tag: 'Academy & school',
        title: 'Academy / School',
        desc: 'School operations by level, coaching staff, courses, enrollments, and student evaluations.',
        person: 'Iago Barreiro · School Director',
        setmioRoles: 'School Administration',
        whiteLabelRoles: 'Student',
        cta: 'Open Academy Demo',
      },
      coach: {
        tag: 'Setmio Pro · Independent',
        title: 'Independent Coach',
        desc: 'Private lesson schedule, class packs, technical tracking, and direct payouts for the coach.',
        person: 'Carlos Varela · Pro Coach',
        setmioRoles: 'Coach Panel & Player',
        whiteLabelRoles: 'Student',
        ownSub: 'Private',
        cta: 'Open Coach Demo',
      },
      proAthlete: {
        tag: 'Pro Athlete',
        title: 'Pro Athlete',
        desc: 'Tour schedule, sponsor agreements, exhibitions, and personal brand portal.',
        person: 'Martín Sánchez · Pro Athlete',
        setmioRoles: 'Pro Athlete',
        circuitVal: 'Premier Padel / FIP',
        cta: 'Open Pro Athlete Demo',
      },
      organizer: {
        tag: 'Organizer',
        title: 'Event Organizer',
        desc: 'Tournaments, multi-venue leagues, live brackets, rankings, and circuit sponsors.',
        person: 'Nacho Castro · Organizer',
        setmioRoles: 'Event Organizer',
        scopeVal: 'Tournaments, Leagues & Venues',
        cta: 'Open Organizer Demo',
      },
      player: {
        tag: 'B2C App',
        title: 'Setmio Player',
        desc: 'Player app with match stats, partner analytics, AI assistant, and multi-club access.',
        person: 'Carlos Méndez · Player',
        appVal: 'Setmio Player',
        envVal: 'Multi-club, no third-party branding',
        cta: 'Open Setmio Player',
      },
    },
    footerNote: 'Each demo launches via its primary role and lets you switch among that environment’s own roles without losing your session.',
    ctaBanner: {
      eyebrow: 'Setmio Pro · Guided setup plans',
      title: 'Ready to launch Setmio under your own brand?',
      subtitle: 'Start your organization onboarding with guided setup, data migration, and commission-free plans tailored to your facility.',
      secondaryLabel: 'View pricing & plans',
    },
  },
  blog: {
    pageTitleList: 'Blog & Operational Guides — Setmio',
    pageTitleNotFound: 'Article not found — Setmio Blog',
    pageTitleSuffix: ' — Setmio Blog',
    breadcrumbCurrent: 'Blog',
    listEyebrow: 'Setmio Publications',
    listTitle: 'Operational guides and management standards for padel.',
    listSubtitle: 'Practical insights on court automation, white-label strategy, academies, teams, and facility profitability.',
    searchLabel: 'Search articles',
    searchPlaceholder: 'Search article or topic...',
    searchBtn: 'Search',
    clearSearchAria: 'Clear search',
    filterAria: 'Filter articles by category',
    categories: {
      all: 'All',
      domotica: 'Tech & Lighting',
      gestion: 'Club Management',
      finanzas: 'Occupancy & Pricing',
      escuelas: 'Academies & Leagues',
    },
    noResultsTitle: 'No publications match your search.',
    noResultsDesc: 'Try another keyword or reset the category filter to browse all available guides.',
    noResultsReset: 'Reset filters',
    readMore: 'Read',
    readingTimeShort: 'min',
    readingTimeFull: 'min read',
    shareBtn: 'Share',
    shareCopiedTitle: 'Link copied',
    shareCopiedDescTemplate: 'Link for "{title}" copied to clipboard.',
    backToList: 'Back to all publications',
    relatedTitle: 'Related articles',
    viewAll: 'View full blog',
    prevArticleAria: 'Previous article',
    nextArticleAria: 'Next article',
    carouselAria: 'Related articles carousel',
    carouselDotAriaTemplate: 'Go to position {idx} of {total}',
    notFound: {
      breadcrumb: 'Article not found',
      eyebrow: 'Error 404 · Unavailable publication',
      title: 'We could not find the requested article.',
      descBefore: 'The URL ',
      descAfter: ' does not match any currently published guide.',
      viewAllBtn: 'View all publications',
      homeBtn: 'Back to Home',
    },
    ctaBanner: {
      eyebrow: 'Setmio Pro · Modular subscription with guided setup',
      title: 'Bring these operational practices to your organization',
      subtitle: 'We configure your platform on your custom domain with guided onboarding, initial data migration, and zero per-court commissions.',
      secondaryLabel: 'Explore demo',
    },
    posts: {
      'corp-blog-1': {
        category: 'Tech & Lighting',
        title: 'Court and Lighting Automation: Cutting Energy Costs and Extending Hours Without Front Desk Staff',
        summary: 'Lighting empty courts and handing out physical keys hurts off-peak margins: here is how smart electrical panels and temporary PIN locks operate.',
        author: 'Setmio Technical Team',
        content: `Automating lighting and court access is one of the highest-impact profitability levers for modern padel clubs.

Relying on continuous front-desk staffing to flip manual switches and hand over keys creates steep fixed costs and wasted electricity whenever courts stay lit without players.

### 1. Automated Court Lighting Control

With smart relays inside each court’s electrical cabinet:

- **Scheduled courtesy warm-up:** LED floodlights switch on automatically 5 minutes before the reservation begins.
- **Delayed safety shutoff:** Lights stay on for 10 extra minutes after the match ends so players can pack up safely.
- **Offline continuity:** Schedules are stored locally, keeping lighting reliable even during temporary internet drops.

### 2. Autonomous PIN Access Locks

Electronic keypads remove the friction of physical keys:

- **Unique PIN per booking:** Once confirmed on web or app, Setmio generates a 4-digit PIN ending in #.
- **Strict time window:** The code unlocks the court door from 10 minutes before until 10 minutes after the booked slot.
- **Live entry log:** Every door access is recorded in your Setmio Pro control panel.

### 3. Daily Operational Impact

Automating floodlights and locks eliminates wasted power and opens early-morning or late-night slots without adding reception shifts.`,
      },
      'corp-blog-2': {
        category: 'Club Management',
        title: 'White-Label Padel: Why Leading Clubs Choose Their Own Domain and Native App',
        summary: 'When players book outside your channel, they see nearby competitors: what changes when you run your own domain and installable app.',
        author: 'Setmio Editorial',
        content: `For years, sports venues depended on third-party marketplaces to manage bookings. Leading operators now know that model dilutes their brand and disconnects them from their members.

### 1. The Cost of Booking Marketplaces

When a member books through a generic aggregator, the app displays rival clubs in the same city. Clubs pay recurring commissions on loyal players while losing direct communication.

### 2. Advantages of Setmio Pro White-Label

Every club receives a 100% branded digital ecosystem:

- **Custom domain with HTTPS:** Example: *book.yourpadelclub.com*.
- **Your colors and official crest:** Every screen reflects your club identity.
- **Installable mobile app:** Your club icon sits on your players’ home screens without app store gatekeeping.
- **Zero booking fees:** 100% of court, lesson, and tournament revenue goes straight to your bank account.

### 3. Higher Retention on Your Own Channel

Unifying bookings, academy, open matches, and pro-shop under one roof brings players back directly to your club.`,
      },
      'corp-blog-3': {
        category: 'Occupancy & Pricing',
        title: 'Dynamic Pricing and Off-Peak Monetization to Maximize Court Utilization',
        summary: 'Weekday mornings shape annual club margins: time-slot pricing, bonus wallets, and open matches keep demand moving.',
        author: 'Setmio Product Team',
        content: `A club’s real operational challenge is not filling prime 18:00–22:00 slots—it is monetizing weekday mornings and early afternoons.

### 1. Automated Peak vs. Off-Peak Pricing

Setmio’s schedule engine supports granular hourly pricing:

- **Off-Peak rates:** Tailored pricing for remote workers, retirees, and students playing before 17:00.
- **Peak rates:** Standard or premium rates during evening and weekend prime hours.

### 2. Incentivized Club Wallet Packs

Internal wallet credits strengthen cash flow:

- **Off-peak bonus credit:** Reward top-ups usable during quieter daytime hours.
- **4-way split payments:** Each player settles their share before stepping on court, removing front-desk cash reconciliation.

### 3. Open Matches to Fill Remaining Slots

When a booking needs 1 or 2 more players, open-match alerts notify matching skill levels via WhatsApp or push notifications.`,
      },
      'corp-blog-4': {
        category: 'Academies & Leagues',
        title: 'All-in-One Academy and Tournament Operations Without Manual Spreadsheets',
        summary: 'Disconnected spreadsheets multiply scheduling errors each term; uniting level groups, SEPA billing, and live brackets saves hours every week.',
        author: 'Setmio Training Team',
        content: `Coordinating multi-level padel academies and weekend tournaments quickly breaks down when managed across spreadsheets and chat groups.

### 1. Academy & Coaching Module

Setmio Pro streamlines the entire training cycle:

- **Level and age grouping:** Balanced training groups assigned cleanly to courts and coaches.
- **Coach schedule visibility:** Clear assignment across courts with zero double-booking.
- **Automated SEPA billing:** Monthly tuition collection without manual invoice chasing.

### 2. Competitions, Leagues & Tournaments

Run professional events with minimal admin overhead:

- **Online pair registration and payment:** Automatic cap enforcement as divisions fill.
- **Instant draw and bracket generation:** Main draws, consolation brackets, and knockout paths.
- **Live score updates:** Players check match times and standings directly on mobile.`,
      },
    },
  },
  legal: {
    pageTitle: 'Legal Information & Data Protection — Setmio',
    breadcrumbCurrent: 'Legal Information',
    backLabel: 'Back to home',
    eyebrow: 'Transparency & Compliance',
    title: 'Legal Information & Data Protection',
    entityAddressCorp: 'Spain · European Union',
    tabAria: 'Legal sections',
    tabs: {
      all: 'Full document',
      notice: 'Legal notice',
      privacy: 'Privacy & GDPR',
      cookies: 'Cookie Policy',
      terms: 'Terms of service',
    },
    notice: {
      heading: '1. Legal Notice & Identification',
      p1Before: 'In compliance with Article 10 of Law 34/2002 on Information Society Services and Electronic Commerce (LSSI-CE), this portal is operated by ',
      p1Mid: ', operating within ',
      p1Email: ' with contact email ',
      p2Before: 'The white-label cloud infrastructure is provided by ',
      p2After: ' with strict per-organization data isolation.',
      marianoIntro: 'Complete corporate identification details (pending final insertion):',
      labelHolder: 'Entity / Corporate Name:',
      labelAddress: 'Registered Address:',
      labelTaxId: 'Tax ID (CIF / NIF):',
      labelRegistry: 'Registry Details:',
    },
    privacy: {
      heading: '2. Privacy & Data Protection (GDPR)',
      p1: 'Under Regulation (EU) 2016/679 (GDPR) and Organic Law 3/2018 (LOPDGDD), personal data submitted through forms or bookings is processed solely to deliver requested services and respond to technical or commercial inquiries.',
      p2Before: 'Records are stored on EU-based infrastructure encrypted in transit and at rest. You may exercise your rights of access, rectification, or erasure by writing to ',
    },
    cookies: {
      heading: '3. Cookie Policy',
      intro: 'Cookies and equivalent browser storage are small files that enable the platform to retain essential technical information for secure and consistent navigation.',
      items: [
        {
          title: 'Technical and session cookies:',
          desc: 'strictly required for secure authentication, form security, and navigation continuity.',
        },
        {
          title: 'Preference storage:',
          desc: 'saves explicit choices made by the user such as light/dark mode, language, or view filters.',
        },
        {
          title: 'Measurement and analytics:',
          desc: 'where applicable, provides aggregate performance insights to detect issues and improve usability without invasive advertising profiles.',
        },
      ],
      outroBefore: 'You can allow, block, or delete cookies through your browser settings (Chrome, Safari, Firefox, or Edge). For any inquiry regarding this policy, write to ',
      configureBtn: 'Configure cookie preferences',
    },
    terms: {
      heading: '4. Terms of Service & Use',
      corpItems: [
        'Setmio Pro subscriptions include zero per-booking commissions and guided onboarding by our team.',
        'Every organization retains full ownership of its member database, financial records, and corporate domain.',
        'Connected payment gateways settle directly into the bank account designated by each client organization.',
      ],
    },
  },
  login: {
    loginPageTitle: 'User Sign In — Setmio',
    forgotPageTitle: 'Reset Password — Setmio',
    backHome: 'Back to Home',
    loginTitle: 'Setmio User Sign In',
    loginSub: 'Access your bookings, open matches, tournaments, and management workspace',
    forgotTitle: 'Reset password',
    forgotSub: 'Enter your account email and we will send you a link to reset your password.',
    googleBtn: 'Continue with Google · Coming soon',
    googleToastTitle: 'Google',
    googleToastDesc: 'Google sign-in is coming soon',
    emailLabel: 'Email address',
    emailPlaceholder: 'you@example.com',
    passwordLabel: 'Password',
    showPasswordAria: 'Show password',
    hidePasswordAria: 'Hide password',
    rememberMe: 'Remember me',
    forgotLink: 'Forgot your password?',
    submitLogin: 'Sign In to My Account',
    submittingLogin: 'Signing in...',
    invalidCredsFallback: 'Authentication failed. Please check your credentials.',
    noAccount: 'Don’t have an account yet?',
    registerLink: 'Request onboarding',
    recoveryLabel: 'Your account email',
    recoverySubmit: 'Send reset link',
    recoverySentTitle: 'Instructions sent',
    recoverySentBefore: 'If an account is linked to ',
    recoverySentAfter: ', you will receive an email with instructions to reset your password.',
    recoveryToastTitle: 'Request sent',
    recoveryToastDesc: 'If an account is associated with that email, you will receive password reset instructions.',
    backToAccess: 'Back to Sign In',
  },
  register: {
    pageTitleTemplate: 'Onboarding · Step {step} of 4 — Setmio',
    stepCounterTemplate: 'Step {step} of 4',
    backHome: 'Back to Home',
    googleBtn: 'Continue with Google · Coming soon',
    googleToastTitle: 'Google',
    googleToastDesc: 'Google sign-in is coming soon',
    urlPlanRefLabel: 'Selected plan:',
    planNames: { essential: 'Essential', pro: 'Pro 360', club: 'Club & Academy' },
    ecosystemLabel: 'Choose your ecosystem',
    ecosystemAria: 'Select ecosystem',
    proTitle: 'Setmio Pro',
    proDesc: 'Organizations & professionals',
    playerTitle: 'Setmio Player',
    playerDesc: 'Players & club members',
    profileSelectLabel: 'Organization type or pro profile *',
    profileSelectPlaceholder: 'Select your profile...',
    profileHelperText: 'Select the profile that best matches your club, academy, or role to tailor onboarding.',
    playerCardTitle: 'Setmio Player Personal Account',
    playerCardDesc: 'Book courts, track your stats, analyze partnerships, and access your clubs from one personal workspace.',
    playerSummaryLabel: 'Setmio Player · Player & Member',
    proUnselectedSummaryLabel: 'Setmio Pro · Profile pending',
    profileBarPrefix: 'Profile:',
    changeBtn: 'Change',
    nameLabel: 'Full name *',
    namePlaceholder: 'e.g. Alex Morgan',
    emailLabel: 'Email address *',
    emailPlaceholder: 'you@example.com',
    phoneLabel: 'Contact phone *',
    phonePlaceholder: '+34 600 123 456',
    passwordLabel: 'Password *',
    passwordPlaceholder: 'Minimum 6 characters',
    showPasswordAria: 'Show password',
    hidePasswordAria: 'Hide password',
    passStrength: {
      empty: 'Minimum 6 characters',
      short: 'Too short (minimum 6 characters)',
      strong: 'Strong password',
      medium: 'Medium strength',
    },
    headings: {
      1: { title: 'Choose your Setmio profile', subtitle: 'Select whether you run a sports organization or want your personal player space.' },
      2: { title: 'Create your access account', subtitle: 'Enter the account holder details to initialize your environment.' },
      3: { title: 'Configure your operational profile', subtitle: 'Adjust initial details according to your activity on court.' },
      4: { title: 'Confirm and activate your space', subtitle: 'Review your onboarding summary before completing registration.' },
    },
    step3: {
      academyNameLabel: 'Academy or School Name *',
      councilNameLabel: 'Municipality or Sports Board *',
      clubNameLabel: 'Club or Sports Center Name *',
      clubNamePlaceholder: 'e.g. North Padel Club',
      courtsLabel: 'Number of courts',
      courtOptionSingleTemplate: '{n} courts',
      courtOptionPlus: '12+ courts',
      cityLabel: 'City *',
      cityPlaceholder: 'e.g. Madrid',
      domoticaTitle: 'Lighting and access automation',
      domoticaDesc: 'Connect LED floodlight triggers and temporary PIN smart locks.',
      teamNameLabel: 'Team Name *',
      federationNameLabel: 'Federation Name *',
      organizerNameLabel: 'Tour or Tournament Name *',
      entityPlaceholder: 'e.g. Regional Circuit',
      categoryLabel: 'Category',
      scopeLabel: 'Scope',
      cityScopeLabel: 'City / Region *',
      cityScopePlaceholder: 'e.g. Valencia',
      coachModeLabel: 'Coaching setup',
      coachModes: ['Independent / Freelance', 'Club Staff Coach', 'Padel Academy Director'],
      coachCertLabel: 'Official certification',
      coachCerts: ['National Padel Coach', 'Regional Coach', 'Sports Science Graduate'],
      coachExpLabel: 'Experience',
      coachExps: ['1 - 3 years', '3 - 6 years', '6+ years'],
      proCircuitLabel: 'Primary tour',
      proCircuits: ['Premier Padel / FIP', 'FIP Tour / A1 Padel', 'National Pro Circuit'],
      proRankingLabel: 'Category / Ranking',
      playerLevelLabel: 'Estimated play level',
      levelLabels: {
        beginner: 'Beginner (1.0 - 2.0)',
        intermediateLow: 'Low Intermediate (2.5 - 3.0)',
        intermediateHigh: 'High Intermediate (3.5 - 4.0)',
        competition: 'Competition (4.5 - 5.0)',
        pro: 'Elite / Pro (5.5+)',
      },
      handLabel: 'Dominant hand',
      handRight: 'Right-handed',
      handLeft: 'Left-handed',
      positionLabel: 'Court side',
      posDrive: 'Right',
      posReves: 'Left',
      posBoth: 'Both',
    },
    step4: {
      summaryTitle: 'Registration summary',
      pendingValue: 'Pending',
      profileLabel: 'Profile:',
      nameLabel: 'Name:',
      emailLabel: 'Email:',
      phoneLabel: 'Phone:',
      entityLabel: 'Organization:',
      cityLabel: 'City:',
      whatsappOptIn: 'Receive booking confirmations and operational alerts via WhatsApp.',
      acceptPre: 'I accept Setmio’s ',
      termsLink: 'Terms of Service',
      acceptMid: ' and ',
      privacyLink: 'Privacy Policy',
      acceptPost: '.',
    },
    backBtn: 'Back',
    continueBtn: 'Continue',
    submitBtn: 'Confirm and activate',
    submittingBtn: 'Activating account...',
    alreadyAccount: 'Already have an account?',
    accessBtn: 'Sign in',
    warnings: {
      selectProfileTitle: 'Select your profile',
      selectProfileDesc: 'Choose a Setmio Pro profile from the dropdown to continue.',
      fillFieldsTitle: 'Incomplete required fields',
      fillFieldsDesc: 'Enter your name, a valid email, a valid phone number, and a password of at least 6 characters.',
      entityFieldsTitle: 'Organization details missing',
      entityFieldsDesc: 'Enter your organization name and city or region to continue.',
      termsTitle: 'Pending agreement',
      termsDesc: 'Accept the Terms of Service and Privacy Policy to continue.',
      authErrorTitle: 'Authentication Error',
      authErrorFallback: 'Registration failed.',
    },
    success: {
      supabaseTitle: 'Registration completed',
      supabaseDesc: 'Account created successfully. Profile linked.',
      playerTitle: 'Setmio Player Profile Created',
      playerDescTemplate: 'Welcome {name}. Your player card is now active.',
      coachTitle: 'Setmio Pro Profile Activated',
      coachDescTemplate: 'Welcome {name}. Your {target} workspace is ready.',
      adminTitle: 'Setmio Pro Environment Activated',
      adminDescTemplate: 'Welcome to Setmio Pro. {target} is now active.',
    },
    proProfiles: [
      { id: 'club', title: 'Clubs', desc: 'Courts, bookings, POS, automation, and white-label.' },
      { id: 'academy', title: 'Academies', desc: 'Groups, enrollments, coaches, and evaluations.' },
      { id: 'coach', title: 'Coaches', desc: 'Private schedule, students, class packs, and payouts.' },
      { id: 'council', title: 'Public Administrations', desc: 'Municipal courts, public rates, and resident rules.' },
      { id: 'federation', title: 'Federations', desc: 'Official licenses, circuits, match reports, and rankings.' },
      { id: 'team', title: 'Teams', desc: 'Rosters, call-ups, match sheets, and lineups.' },
      { id: 'pro_player', title: 'Pro Player', desc: 'Tour calendar, sponsors, clinics, and personal brand.' },
      { id: 'organizer', title: 'Event Organizer', desc: 'Tournaments, registrations, draws, and circuits.' },
    ],
  },
};

const PAGES_COPY: Record<SupportedLanguage, PagesCopy> = {
  es: ES_PAGES,
  gl: GL_PAGES,
  en: EN_PAGES,
  pt: PT_PAGES,
  fr: FR_PAGES,
  de: DE_PAGES,
  it: IT_PAGES,
  ca: CA_PAGES,
  va: VA_PAGES,
  eu: EU_PAGES,
  ar: AR_PAGES,
};

export function getPagesCopy(language: PublicLanguageCode): PagesCopy {
  if (language === 'es-AR') {
    return adaptCorporateCopyToEsAr(ES_PAGES);
  }
  return PAGES_COPY[language] || ES_PAGES;
}
