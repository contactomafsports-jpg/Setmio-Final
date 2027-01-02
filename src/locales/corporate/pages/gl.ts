import type { PagesCopy } from '../pagesCopy';

export const GL_PAGES: PagesCopy = {
  contact: {
    pageTitle: 'Contacto e Soporte — Setmio',
    breadcrumbCurrent: 'Contacto',
    eyebrow: 'Contacto Directo Setmio',
    title: 'Contacta co equipo técnico e comercial de Setmio.',
    subtitle:
      'Asesoramento técnico e comercial para clubs, academias, adestradores, administracións públicas, federacións, equipos, xogadores profesionais e organizadores de eventos.',
    aiHintPre:
      'Se prefires falar co equipo, usa este formulario en horario laboral. Para respostas inmediatas, usa o ',
    aiHintStrong: 'Asistente IA',
    aiHintPost: ' da cabeceira.',
    writeEmail: 'Escribir email',
    channels: {
      sales: {
        title: 'Comercial e Demostracións',
        desc: 'Presentacións personalizadas segundo o teu perfil, módulos activos e número de pistas.',
      },
      support: {
        title: 'Soporte Técnico e Control de Pistas',
        desc: 'Consultas sobre cadros eléctricos, control de luces, accesos por PIN e pasarelas de pago.',
      },
      partners: {
        title: 'Sector Público e Federacións',
        desc: 'Memorias técnicas, licitacións municipais e convenios federativos multi-sede.',
      },
    },
    form: {
      eyebrow: 'Formulario de Contacto',
      title: 'Cóntanos que precisa a túa entidade',
      successTitle: 'Solicitude recibida correctamente',
      successDesc: 'Un especialista revisará os teus datos e responderá en horario laboral.',
      toastTitle: 'Consulta enviada',
      toastDesc: 'O noso equipo revisará os datos da túa organización e porase en contacto contigo.',
      errEmail: 'Introduce un correo electrónico válido.',
      errPhone: 'Introduce un número de teléfono válido.',
      errEntity: 'Selecciona o teu perfil de entidade.',
      errRgpd: 'Acepta a política de privacidade para enviar a consulta.',
      nameLabel: 'Nome e apelidos *',
      namePlaceholder: 'ex. Mateo Varela',
      emailLabel: 'Correo electrónico *',
      emailPlaceholder: 'contacto@tuaorganizacion.es',
      phoneLabel: 'Teléfono / WhatsApp *',
      phonePlaceholder: '+34 600 123 456',
      entityLabel: 'Perfil de entidade *',
      entityPlaceholder: 'Selecciona o teu perfil',
      entityOptions: {
        club: 'Club de pádel / centro deportivo',
        school: 'Academia ou escola',
        coach: 'Adestrador ou profesor',
        council: 'Administración pública / concello',
        federation: 'Federación territorial ou nacional',
        team: 'Equipo independente ou liga',
        pro: 'Xogador profesional',
        events: 'Organizador de eventos',
      },
      courtsLabel: 'Pistas, sedes ou tamaño de cadro',
      courtsPlaceholder: 'ex. 6 pistas ou 120 alumnos',
      messageLabel: 'Mensaxe *',
      messagePlaceholder: 'Indícanos os teus obxectivos, prazos ou dúbidas sobre módulos, instalación e domótica...',
      rgpdPre: 'Acepto o tratamento dos meus datos de contacto conforme ao ',
      rgpdNotice: 'Aviso Legal',
      rgpdMid: ' e á ',
      rgpdPrivacy: 'Política de Privacidade',
      rgpdPost: ' de Setmio.',
      submitting: 'Enviando consulta...',
      submit: 'Enviar consulta',
    },
    guarantees: {
      title: 'Garantías operativas Setmio',
      items: [
        'Instalación guiada e migración asistida no arranque sen deter o teu centro.',
        'Sen comisións por reserva nin retencións sobre os teus cobros.',
        'Aloxamento na Unión Europea conforme ao RGPD.',
        'Soporte técnico e atención directa no teu idioma.',
      ],
    },
    phoneBlock: {
      eyebrow: 'Atención telefónica directa',
      desc: 'Se prefires resolver dúbidas sobre implantación, plans e tarifas ou automatización por teléfono, fala directamente co noso equipo técnico.',
    },
    faq: {
      eyebrow: 'Preguntas Frecuentes',
      title: 'Dúbidas habituais antes de comezar',
      items: [
        {
          q: 'Como funciona a subscrición e que inclúe a posta en marcha inicial?',
          a: 'Custo único de instalación: a consultar segundo o teu caso. Esta posta en marcha inclúe a configuración de pistas, tarifas, dominio propio seguro, pasarela de cobro directo e importación ordenada de socios e bonos activos.',
        },
        {
          q: 'Como se realiza a migración de datos dende o noso sistema actual?',
          a: 'Durante a implantación asistida, o noso equipo técnico importa a túa base de socios, saldos de moedeiro, grupos de escola e reservas futuras durante a posta en marcha sen deter a operativa diaria do centro.',
        },
        {
          q: 'Que require instalar o control automático de luces e fechaduras por PIN?',
          a: 'Preparamos o esquema eléctrico para o control automático de luces e fechaduras electrónicas compatibles. Un electricista autorizado realiza a conexión no cadro sen obra civil.',
        },
        {
          q: 'Existen comisións sobre reservas ou pagamentos divididos?',
          a: 'Non. Setmio funciona mediante cota fixa mensual ou anual trala instalación inicial. O 100 % dos cobros dos teus xogadores chega directamente á conta bancaria da túa organización.',
        },
        {
          q: 'Poden contratar a plataforma concellos, federacións, adestradores ou xogadores profesionais?',
          a: 'Si. Dispoñemos de plans adaptados para adestradores, equipos e xogadores profesionais, ademais de configuracións completas para clubs, academias e propostas a medida para administracións públicas e federacións.',
        },
        {
          q: 'Como protexe Setmio a relación da nosa entidade cos seus socios?',
          a: 'Toda a web e app operan baixo a túa marca branca e dominio propio. Setmio non inclúe directorios de clubs competidores nin desvía tráfico a terceiros.',
        },
      ],
    },
  },
  demos: {
    pageTitle: 'Contornas Demo Interactivas — Setmio',
    breadcrumbCurrent: 'Demos',
    eyebrow: 'Setmio Pro · Contornas Interactivas',
    title: 'Explora cada perfil de Setmio ao vivo.',
    subtitle:
      'Elixe unha conta de demostración para probar o cuadrante, a marca branca e os permisos reais de cada rol antes de iniciar a túa alta.',
    filterAria: 'Filtrar contornas de demostración',
    filters: {
      all: 'Todas as demos',
      business: 'Clubs, Eventos e Profesionais',
      player: 'Setmio Player',
    },
    entryLabel: 'Acceso principal',
    setmioLabel: 'Marca Setmio',
    whiteLabelClubLabel: 'Marca branca do club',
    whiteLabelLabel: 'Marca branca',
    circuitLabel: 'Circuíto',
    scopeLabel: 'Alcance',
    playerAppLabel: 'App Setmio',
    envLabel: 'Contorna',
    cards: {
      club: {
        tag: 'Club deportivo',
        title: 'Administrador Club',
        desc: 'Xestión integral de club con cuadrante multi-sede, reservas, TPV, domótica e app propia do club.',
        person: 'Mateo Varela · Administrador',
        setmioRoles: 'Administrador, Recepción e Profesor',
        whiteLabelRoles: 'Xogador de club',
        cta: 'Entrar a Demo Club',
      },
      academy: {
        tag: 'Academia e escola',
        title: 'Academia / Escola',
        desc: 'Xestión de escola por niveis, equipo docente, cursos, matrículas e avaliacións de alumnos.',
        person: 'Iago Barreiro · Director de escola',
        setmioRoles: 'Administración de escola',
        whiteLabelRoles: 'Alumno',
        cta: 'Entrar a Demo Academia',
      },
      coach: {
        tag: 'Adestrador',
        title: 'Profesor Independente',
        desc: 'Axenda particular, bonos de clases, seguimento técnico e cobros propios do adestrador.',
        person: 'Carlos Varela · Adestrador Pro',
        setmioRoles: 'Panel de profesor e Xogador',
        whiteLabelRoles: 'Alumno',
        ownSub: 'Propio',
        cta: 'Entrar a Demo Profesor',
      },
      proAthlete: {
        tag: 'Atleta Pro',
        title: 'Atleta Profesional',
        desc: 'Calendario de competición, acordos con patrocinadores, exhibicións e marca persoal.',
        person: 'Martín Sánchez · Atleta Pro',
        setmioRoles: 'Atleta profesional',
        circuitVal: 'Premier Padel / FIP',
        cta: 'Entrar a Demo Atleta Pro',
      },
      organizer: {
        tag: 'Organizador',
        title: 'Organizador de Eventos',
        desc: 'Torneos, ligas multi-sede, cadros automáticos, ránkings e patrocinadores de circuíto.',
        person: 'Nacho Castro · Organizador',
        setmioRoles: 'Organizador de eventos',
        scopeVal: 'Torneos, Ligas e Sedes',
        cta: 'Entrar a Demo Organizador',
      },
      player: {
        tag: 'App B2C',
        title: 'Setmio Player',
        desc: 'App do xogador con estatísticas, análise de parellas, asistente IA e acceso multi-club.',
        person: 'Carlos Méndez · Xogador',
        appVal: 'Setmio Player',
        envVal: 'Multi-club, sen marca de terceiros',
        cta: 'Entrar a Setmio Player',
      },
    },
    footerNote:
      'Cada demo entra polo seu perfil principal e permíteche cambiar entre os roles propios desa contorna sen perder a túa sesión.',
    ctaBanner: {
      eyebrow: 'Setmio Pro · Plans con alta guiada',
      title: 'Listo para activar Setmio baixo a túa propia marca?',
      subtitle:
        'Inicia o rexistro da túa organización con instalación inicial asistida, migración de datos e plans adaptados ao teu centro sen comisións por reserva.',
      secondaryLabel: 'Consultar prezos e plans',
    },
  },
  blog: {
    pageTitleList: 'Blog e Guías Operativas — Setmio',
    pageTitleNotFound: 'Artigo non atopado — Blog Setmio',
    pageTitleSuffix: ' — Blog Setmio',
    breadcrumbCurrent: 'Blog',
    listEyebrow: 'Publicacións Setmio',
    listTitle: 'Guías operativas e criterios de xestión para o pádel.',
    listSubtitle:
      'Análises prácticas sobre automatización de pistas, estratexia de marca branca, escolas, equipos e rendibilidade.',
    searchLabel: 'Buscar publicacións',
    searchPlaceholder: 'Buscar artigo ou tema...',
    searchBtn: 'Buscar',
    clearSearchAria: 'Limpar busca',
    filterAria: 'Filtrar artigos por categoría',
    categories: {
      all: 'Todos',
      domotica: 'Tecnoloxía e Luces',
      gestion: 'Xestión de Clubs',
      finanzas: 'Ocupación e Prezos',
      escuelas: 'Escolas e Competición',
    },
    noResultsTitle: 'Non hai publicacións que coincidan coa túa busca.',
    noResultsDesc: 'Proba con outro termo ou restablece o filtro de categoría para consultar todas as guías dispoñibles.',
    noResultsReset: 'Restablecer filtros',
    readMore: 'Ler',
    readingTimeShort: 'min',
    readingTimeFull: 'min de lectura',
    shareBtn: 'Compartir',
    shareCopiedTitle: 'Ligazón copiada',
    shareCopiedDescTemplate: 'Ligazón de "{title}" copiada ao portapapeis.',
    backToList: 'Volver a todas as publicacións',
    relatedTitle: 'Artigos relacionados',
    viewAll: 'Ver todo o blog',
    prevArticleAria: 'Artigo anterior',
    nextArticleAria: 'Seguinte artigo',
    carouselAria: 'Carrusel de artigos relacionados',
    carouselDotAriaTemplate: 'Ir á posición {idx} de {total}',
    notFound: {
      breadcrumb: 'Artigo non atopado',
      eyebrow: 'Erro 404 · Publicación non dispoñible',
      title: 'Non atopamos o artigo solicitado.',
      descBefore: 'O enderezo ',
      descAfter: ' non corresponde a ningunha guía publicada actualmente.',
      viewAllBtn: 'Ver todas as publicacións',
      homeBtn: 'Volver ao Inicio',
    },
    ctaBanner: {
      eyebrow: 'Setmio Pro · Subscrición modular con alta guiada',
      title: 'Leva estas prácticas operativas á túa organización',
      subtitle:
        'Configuramos a túa plataforma baixo dominio propio con posta en marcha asistida, migración inicial de datos e sen comisións por pista.',
      secondaryLabel: 'Explorar demo',
    },
    posts: {
      'corp-blog-1': {
        category: 'Tecnoloxía e Luces',
        title: 'Automatización de pistas e luces: Como reducir o gasto enerxético e ampliar horarios sen recepción',
        summary:
          'Acender pistas baleiras e xestionar chaves a man lastra as quendas de menor afluencia: así operan os cadros eléctricos conectados e as fechaduras por PIN temporal.',
        author: 'Equipo Técnico Setmio',
        content: `A automatización do control de luces e accesos nas pistas representa unha das maiores pancas de rendibilidade para os clubs de pádel na actualidade.

O modelo tradicional con recepcionista permanente para acender interruptores manuais e entregar chaves físicas xera custos fixos elevados e un consumo eléctrico descontrolado cando as pistas quedan acesas sen xogadores.

### 1. Control automático de luces en pista

Mediante o sistema conectado no cadro eléctrico de cada pista:

- **Acendido programado de cortesía:** Os focos LED actívanse automaticamente 5 minutos antes do inicio da reserva.
- **Apagado retardado de seguridade:** Apáganse tras 10 minutos de cortesía logo de rematar o partido, permitindo aos xogadores recoller o seu material sen quedar ás escuras.
- **Funcionamento garantido sen internet:** O sistema garda o horario en memoria local, asegurando que os focos funcionen mesmo se se interrompe temporalmente a conexión.

### 2. Control de accesos autónomo con fechaduras electrónicas

As fechaduras electrónicas e teclados exteriores eliminan a necesidade de chaves físicas:

- **Código PIN único por reserva:** Ao confirmarse a reserva (dende a web ou a app do socio), Setmio xera un código PIN de 4 díxitos rematado en cancelo (#).
- **Xanela horaria estrita:** O PIN só abre a porta da pista dende 10 minutos antes ata 10 minutos despois da quenda contratada.
- **Rexistro de entradas en tempo real:** Cada apertura queda gardada no historial do panel de control de Setmio Pro.

### 3. Impacto operativo no día a día

Automatizar acendido e fechaduras evita focos acesos sen partido activo e permite abrir franxas de primeira hora ou última hora do día sen ampliar quendas presenciais en recepción.`,
      },
      'corp-blog-2': {
        category: 'Xestión de Clubs',
        title: 'Marca Branca en Pádel: Por que os clubs líderes apostan pola súa propia App e web nativa',
        summary:
          'Cando o xogador reserva fóra da túa canle, comparte escaparate con clubs próximos: que cambia ao operar con dominio propio e app instalable sen intermediarios.',
        author: 'Redacción Setmio',
        content: `Durante anos, moitas instalacións deportivas dependeron de plataformas intermediarias e marketplaces agregadores para xestionar as súas reservas. Con todo, os operadores profesionais comprobaron que este modelo debilita a súa identidade de marca e failles perder o control directo sobre os seus clientes.

### 1. O risco dos marketplaces de reservas

Cando un socio reserva a través dun agregador xenérico, a plataforma móstralle ofertas e dispoñibilidade de pistas de clubs rivais na mesma cidade. O club paga comisións recorrentes por clientes que xa eran seus e perde a canle de comunicación directa.

### 2. Os beneficios da Marca Branca Setmio Pro

Con Setmio, cada club dispón dun ecosistema tecnolóxico 100% personalizado:

- **Dominio web propio e conexión segura:** Exemplo: *reservas.teupadelclub.com*.
- **Paleta de cores e logotipo oficial:** A experiencia visual respira as cores corporativas do centro.
- **App instalable no móbil:** A icona do club directo na pantalla de inicio do socio, sen pasar por tendas externas.
- **Sen comisións por reserva:** O 100% dos ingresos de pistas, clases e torneos van directos á conta bancaria do club.

### 3. Maior retención de socios na túa propia canle

Ao unificar reservas, escola, partidos abertos Play! e tenda oficial baixo a identidade visual do club, os teus xogadores volven directamente ao teu portal sen desviarse cara a terceiros.`,
      },
      'corp-blog-3': {
        category: 'Ocupación e Prezos',
        title: 'Estratexias de pricing dinámico e monetización de horas val para maximizar a ocupación',
        summary:
          'As mañás entre semana deciden boa parte da marxe anual dun centro: tarifas por franxa, moedeiro incentivado e partidas abertas para mover a demanda.',
        author: 'Equipo Produto Setmio',
        content: `O maior desafío operativo dun club de pádel non é encher as pistas entre as 18:00 e as 22:00, senón rendibilizar as horas de baixa demanda de luns a venres pola mañá e primeiras horas da tarde.

### 1. Tarifas horarias automáticas (Peak vs. Off-Peak)

O motor de cuadrantes de Setmio permite configurar tarifas diferenciadas por franxa:

- **Tarifa Val (Off-Peak):** Prezos atractivos para xubilados, teletraballadores e estudantes universitarios que poden xogar antes das 17:00.
- **Tarifa Pico (Peak):** Tarifa estándar ou prémium nas franxas de máxima ocupación de tarde e fin de semana.

### 2. Bonos moedeiro con recarga incentivada

O moedeiro dixital interno fideliza a tesouraría do club:

- **Exemplo de recarga incentivada:** Configura bonos de saldo adicional válido exclusivamente en horarios val.
- **Cobro dividido entre os 4 xogadores:** Cada participante abona a súa parte antes de entrar a pista, eliminando cadros en efectivo no mostrador.

### 3. Partidos abertos Play! para completar cuadrantes

Cando a unha reserva lle faltan 1 ou 2 xogadores, a función de partido aberto avisa a xogadores do mesmo nivel mediante WhatsApp ou aviso no móbil, facilitando completar as pistas libres antes de cada quenda.`,
      },
      'corp-blog-4': {
        category: 'Escolas e Competición',
        title: 'Xestión integral de escolas e torneos: Como reducir a carga administrativa manual',
        summary:
          'Follas de cálculo e grupos dispersos multiplican os fallos ao iniciar cada trimestre; ordenar niveis, cobros SEPA e cadros nun mesmo fluxo aforra horas de coordinación.',
        author: 'Área de Formación Setmio',
        content: `A coordinación dunha escola de pádel con múltiples grupos e a organización de torneos de fin de semana adoitan converterse nun pesadelo loxístico se se xestionan con follas de cálculo e mensaxes dispersas de WhatsApp.

### 1. Módulo de Escola e Academias Docentes

Setmio Pro automatiza o ciclo de vida formativo completo:

- **Filtro de alumnos por nivel e idade:** Grupos homoxéneos para garantir un adestramento equilibrado en cada pista.
- **Asignación de pistas e profesores:** Cuadrante visual de adestradores para evitar solapamentos de horario.
- **Remesas bancarias SEPA automáticas:** Cobro de cotas mensuais a principio de mes sen xestión manual de recibos.

### 2. Módulo de Competición, Ligas e Torneos

Organizar torneos e ligas con Setmio é áxil e profesional:

- **Inscrición e pago online de parellas:** Peche automático de inscricións ao acadar o cupo máximo.
- **Xeración automática de cadros e cruces:** Cadros principais, consolación e cruces automáticos.
- **Publicación de resultados en directo:** Os participantes consultan os seus horarios de partido e resultados dende o seu propio teléfono móbil.`,
      },
    },
  },
  legal: {
    pageTitle: 'Información Legal e Protección de Datos — Setmio',
    breadcrumbCurrent: 'Información Legal',
    backLabel: 'Volver ao inicio',
    eyebrow: 'Transparencia e Cumprimento',
    title: 'Información Legal e Protección de Datos',
    entityAddressCorp: 'España · Unión Europea',
    tabAria: 'Seccións legais',
    tabs: {
      all: 'Documento completo',
      notice: 'Aviso legal',
      privacy: 'Privacidade e RGPD',
      cookies: 'Política de Cookies',
      terms: 'Condicións de servizo',
    },
    notice: {
      heading: '1. Aviso Legal e Identificación',
      p1Before:
        'En cumprimento do artigo 10 da Lei 34/2002 de Servizos da Sociedade da Información e de Comercio Electrónico (LSSI-CE), infórmase de que este portal está operado por ',
      p1Mid: ', con ámbito en ',
      p1Email: ' e correo de contacto ',
      p2Before: 'A infraestrutura tecnolóxica de marca branca está provista na nube por ',
      p2After: ' con illamento de datos por organización.',
      marianoIntro: 'Datos identificativos completos da entidade titular (pendentes de incorporación definitiva):',
      labelHolder: 'Titular / Denominación social:',
      labelAddress: 'Domicilio social:',
      labelTaxId: 'CIF / NIF:',
      labelRegistry: 'Datos rexistrais:',
    },
    privacy: {
      heading: '2. Privacidade e Protección de Datos (RGPD)',
      p1: 'De conformidade co Regulamento (UE) 2016/679 (RGPD) e a Lei Orgánica 3/2018 (LOPDGDD), os datos persoais facilitados mediante formularios ou reservas trátanse exclusivamente para prestar os servizos solicitados e atender consultas técnicas ou comerciais.',
      p2Before:
        'Os rexistros alóxanse en infraestrutura situada dentro da Unión Europea con cifrado en tránsito e en repouso. Podes exercer os teus dereitos de acceso, rectificación ou supresión escribindo a ',
    },
    cookies: {
      heading: '3. Política de Cookies',
      intro:
        'As cookies e tecnoloxías equivalentes de almacenamento en navegador son pequenos arquivos que permiten á plataforma lembrar información técnica necesaria para ofrecer unha navegación segura e coherente.',
      items: [
        {
          title: 'Cookies técnicas e de sesión:',
          desc: 'estritamente necesarias para xestionar a autenticación segura, a seguridade de formularios e a continuidade da navegación.',
        },
        {
          title: 'Cookies e almacenamento de preferencias:',
          desc: 'conservan opcións elixidas explicitamente polo usuario, como o modo visual claro/escuro, o idioma ou a selección de visualización en pantallas de información.',
        },
        {
          title: 'Medición e analítica:',
          desc: 'cando aplique, permiten analizar de forma agregada o rendemento das páxinas para detectar fallos e mellorar a usabilidade sen elaborar perfís comerciais invasivos.',
        },
      ],
      outroBefore:
        'Podes permitir, bloquear ou eliminar as cookies instaladas no teu equipo mediante a configuración de privacidade do teu navegador habitual (Chrome, Safari, Firefox ou Edge). Para calquera consulta sobre esta política podes escribir a ',
      configureBtn: 'Configurar preferencias de cookies',
    },
    terms: {
      heading: '4. Condicións de Servizo e Uso',
      corpItems: [
        'As subscricións Setmio Pro contrátanse sen comisións sobre reservas e con alta guiada polo noso equipo.',
        'Cada cliente conserva en todo momento a titularidade íntegra da súa base de socios, datos contables e dominio corporativo.',
        'As pasarelas bancarias conectadas liquidan directamente na conta designada por cada organización titular.',
      ],
    },
  },
  login: {
    loginPageTitle: 'Acceso usuarios — Setmio',
    forgotPageTitle: 'Recuperar contrasinal — Setmio',
    backHome: 'Volver ao Inicio',
    loginTitle: 'Acceso Usuarios Setmio',
    loginSub: 'Accede ás túas reservas, partidas abertas, torneos e panel de xestión',
    forgotTitle: 'Recuperar contrasinal',
    forgotSub: 'Introduce o correo electrónico da túa conta e enviarémosche unha ligazón para restablecer o teu acceso.',
    googleBtn: 'Continuar con Google · Proximamente',
    googleToastTitle: 'Google',
    googleToastDesc: 'O inicio con Google chegará proximamente',
    emailLabel: 'Correo electrónico',
    emailPlaceholder: 'o-teu-correo@exemplo.com',
    passwordLabel: 'Contrasinal',
    showPasswordAria: 'Mostrar contrasinal',
    hidePasswordAria: 'Ocultar contrasinal',
    rememberMe: 'Lembrarme',
    forgotLink: 'Esqueciches o contrasinal?',
    submitLogin: 'Entrar na miña Conta',
    submittingLogin: 'Iniciando sesión...',
    invalidCredsFallback: 'Erro de autenticación. Verifica as túas credenciais.',
    noAccount: 'Aínda non tes unha conta?',
    registerLink: 'Solicitar alta',
    recoveryLabel: 'Correo electrónico da túa conta',
    recoverySubmit: 'Enviar ligazón de recuperación',
    recoverySentTitle: 'Instrucións enviadas',
    recoverySentBefore: 'Se hai unha conta vinculada a ',
    recoverySentAfter: ', recibirás un correo coa ligazón para restablecer o teu contrasinal.',
    recoveryToastTitle: 'Solicitude enviada',
    recoveryToastDesc: 'Se existe unha conta asociada a ese correo, recibirás as instrucións para restablecer o teu contrasinal.',
    backToAccess: 'Volver a Acceso',
  },
  register: {
    pageTitleTemplate: 'Rexistro · Paso {step} de 4 — Setmio',
    stepCounterTemplate: 'Paso {step} de 4',
    backHome: 'Volver ao Inicio',
    googleBtn: 'Continuar con Google · Proximamente',
    googleToastTitle: 'Google',
    googleToastDesc: 'O inicio con Google chegará proximamente',
    urlPlanRefLabel: 'Referencia consultada:',
    planNames: { essential: 'Esencial', pro: 'Pro 360', club: 'Club & Academia' },
    ecosystemLabel: 'Elixe o teu ecosistema',
    ecosystemAria: 'Seleccionar ecosistema',
    proTitle: 'Setmio Pro',
    proDesc: 'Organizacións e profesionais',
    playerTitle: 'Setmio Player',
    playerDesc: 'Xogadores e socios',
    profileSelectLabel: 'Tipo de entidade ou perfil profesional *',
    profileSelectPlaceholder: 'Selecciona o teu perfil...',
    profileHelperText: 'Selecciona o perfil que mellor represente o teu club, escola ou actividade para adaptar o formulario.',
    playerCardTitle: 'Conta Persoal Setmio Player',
    playerCardDesc:
      'Reserva pistas, consulta as túas estatísticas, analiza as túas parellas e accede directamente aos teus clubs dende un único espazo persoal.',
    playerSummaryLabel: 'Setmio Player · Xogador e Socio',
    proUnselectedSummaryLabel: 'Setmio Pro · Perfil por seleccionar',
    profileBarPrefix: 'Perfil:',
    changeBtn: 'Cambiar',
    nameLabel: 'Nome e apelidos *',
    namePlaceholder: 'Ex. Nome e apelidos',
    emailLabel: 'Correo electrónico *',
    emailPlaceholder: 'o-teu-correo@exemplo.com',
    phoneLabel: 'Teléfono de contacto *',
    phonePlaceholder: '+34 600 123 456',
    passwordLabel: 'Contrasinal *',
    passwordPlaceholder: 'Mínimo 6 caracteres',
    showPasswordAria: 'Mostrar contrasinal',
    hidePasswordAria: 'Ocultar contrasinal',
    passStrength: {
      empty: 'Mínimo 6 caracteres',
      short: 'Moi curta (mínimo 6 caracteres)',
      strong: 'Seguridade forte',
      medium: 'Seguridade media',
    },
    headings: {
      1: { title: 'Elixe o teu perfil en Setmio', subtitle: 'Selecciona se xestionas unha entidade deportiva ou se buscas o teu espazo como xogador.' },
      2: { title: 'Crea a túa conta de acceso', subtitle: 'Introduce os datos do responsable ou titular para activar a túa contorna.' },
      3: { title: 'Configura o teu perfil operativo', subtitle: 'Axusta os detalles iniciais segundo a túa actividade en pista.' },
      4: { title: 'Confirma e activa a túa contorna', subtitle: 'Revisa os datos da túa solicitude antes de completar a alta.' },
    },
    step3: {
      academyNameLabel: 'Nome da Academia ou Escola *',
      councilNameLabel: 'Concello ou Padroado Deportivo *',
      clubNameLabel: 'Nome do Club ou Centro Deportivo *',
      clubNamePlaceholder: 'Ex. Centro Deportivo Norte',
      courtsLabel: 'Número de pistas',
      courtOptionSingleTemplate: '{n} pistas',
      courtOptionPlus: '12+ pistas',
      cityLabel: 'Cidade *',
      cityPlaceholder: 'Ex. Vigo',
      domoticaTitle: 'Automatización de luces e accesos',
      domoticaDesc: 'Conectar acendido de focos LED e fechaduras con código PIN temporal.',
      teamNameLabel: 'Nome do Equipo *',
      federationNameLabel: 'Nome da Federación *',
      organizerNameLabel: 'Nome do Circuíto ou Torneo *',
      entityPlaceholder: 'Ex. Circuíto Autonómico',
      categoryLabel: 'Categoría',
      scopeLabel: 'Alcance',
      cityScopeLabel: 'Cidade / Ámbito *',
      cityScopePlaceholder: 'Ex. A Coruña',
      coachModeLabel: 'Modalidade de traballo',
      coachModes: ['Independente / Autónomo', 'En Cadro de Club Deportivo', 'Director de Escola de Pádel'],
      coachCertLabel: 'Titulación oficial',
      coachCerts: ['Monitor Nacional FEP', 'Adestrador Rexional', 'Graduado en CAFYD / TAFAD'],
      coachExpLabel: 'Experiencia',
      coachExps: ['1 - 3 anos', '3 - 6 anos', 'Máis de 6 anos'],
      proCircuitLabel: 'Circuíto principal',
      proCircuits: ['Premier Padel / FIP', 'FIP Tour / A1 Padel', 'Circuíto Nacional Absoluto'],
      proRankingLabel: 'Categoría / Ránking',
      playerLevelLabel: 'Nivel de xogo estimado',
      levelLabels: {
        beginner: 'Iniciación (1.0 - 2.0)',
        intermediateLow: 'Intermedio Baixo (2.5 - 3.0)',
        intermediateHigh: 'Intermedio Avanzado (3.5 - 4.0)',
        competition: 'Competición (4.5 - 5.0)',
        pro: 'Alta Competición / Pro (5.5+)',
      },
      handLabel: 'Man dominante',
      handRight: 'Destro',
      handLeft: 'Zurdo',
      positionLabel: 'Posición',
      posDrive: 'Dereita',
      posReves: 'Revés',
      posBoth: 'Ambas',
    },
    step4: {
      summaryTitle: 'Resumo de rexistro',
      pendingValue: 'Pendente',
      profileLabel: 'Perfil:',
      nameLabel: 'Nome:',
      emailLabel: 'Email:',
      phoneLabel: 'Teléfono:',
      entityLabel: 'Entidade:',
      cityLabel: 'Cidade:',
      whatsappOptIn: 'Recibir confirmacións de reservas e avisos operativos por WhatsApp.',
      acceptPre: 'Acepto as ',
      termsLink: 'Condicións de Servizo',
      acceptMid: ' e a ',
      privacyLink: 'Política de Privacidade',
      acceptPost: ' de Setmio.',
    },
    backBtn: 'Atrás',
    continueBtn: 'Continuar',
    submitBtn: 'Confirmar e activar conta',
    submittingBtn: 'Activando conta...',
    alreadyAccount: 'Xa tes unha conta?',
    accessBtn: 'Acceder',
    warnings: {
      selectProfileTitle: 'Selecciona o teu perfil',
      selectProfileDesc: 'Elixe o perfil de Setmio Pro no despregable para continuar.',
      fillFieldsTitle: 'Campos obrigatorios incompletos',
      fillFieldsDesc: 'Introduce nome, un correo válido, un teléfono válido e un contrasinal de polo menos 6 caracteres.',
      entityFieldsTitle: 'Faltan datos do perfil',
      entityFieldsDesc: 'Indica o nome e a cidade ou ámbito da túa entidade para continuar.',
      termsTitle: 'Condicións pendentes',
      termsDesc: 'Acepta os termos de servizo e a Política de Privacidade para continuar.',
      authErrorTitle: 'Erro de Autenticación',
      authErrorFallback: 'Fallo no rexistro.',
    },
    success: {
      supabaseTitle: 'Rexistro completado',
      supabaseDesc: 'Conta creada con éxito. Perfil vinculado.',
      playerTitle: 'Perfil Setmio Player Creado',
      playerDescTemplate: 'Benvido {name}. Ficha deportiva activada.',
      coachTitle: 'Perfil Setmio Pro Activado',
      coachDescTemplate: 'Benvido {name}. Contorna {target} preparada.',
      adminTitle: 'Contorna Setmio Pro Activada',
      adminDescTemplate: 'Benvido a Setmio Pro. Activaches {target}.',
    },
    proProfiles: [
      { id: 'club', title: 'Clubs', desc: 'Pistas, reservas, TPV, domótica e marca branca.' },
      { id: 'academy', title: 'Escolas', desc: 'Grupos, matrículas, profesores e avaliacións.' },
      { id: 'coach', title: 'Profesores', desc: 'Axenda particular, alumnos, bonos e cobros.' },
      { id: 'council', title: 'Administracións Públicas', desc: 'Instalación municipal, taxas e empadroados.' },
      { id: 'federation', title: 'Federacións', desc: 'Licenzas oficiais, circuítos, actas e ránkings.' },
      { id: 'team', title: 'Equipos', desc: 'Cadros, convocatorias, actas e aliñacións.' },
      { id: 'pro_player', title: 'Xogador Profesional', desc: 'Circuíto, patrocinadores, clinics e marca propia.' },
      { id: 'organizer', title: 'Organizador de eventos', desc: 'Torneos, inscricións, cadros e circuítos.' },
    ],
  },
};
