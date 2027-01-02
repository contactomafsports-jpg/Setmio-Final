import type { PagesCopy } from '../pagesCopy';

export const VA_PAGES: PagesCopy = {
  contact: {
    pageTitle: 'Contacte i Suport — Setmio',
    breadcrumbCurrent: 'Contacte',
    eyebrow: 'Contacte Directe Setmio',
    title: 'Contacta amb l’equip tècnic i comercial de Setmio.',
    subtitle:
      'Assessorament tècnic i comercial per a clubs, acadèmies, entrenadors, ajuntaments, federacions, equips, jugadors professionals i organitzadors d’esdeveniments.',
    aiHintPre:
      'Si preferixes parlar amb l’equip, empra este formulari en horari laboral. Per a respostes immediates, utilitza l’',
    aiHintStrong: 'Assistent IA',
    aiHintPost: ' de la capçalera.',
    writeEmail: 'Escriure email',
    channels: {
      sales: {
        title: 'Comercial i Demostracions',
        desc: 'Presentacions personalitzades segons el teu perfil, mòduls actius i nombre de pistes.',
      },
      support: {
        title: 'Suport Tècnic i Control de Pistes',
        desc: 'Consultes sobre quadres elèctrics, control de llums, accessos per PIN i passarel·les de pagament.',
      },
      partners: {
        title: 'Sector Públic i Federacions',
        desc: 'Memòries tècniques, licitacions municipals i convenis federatius multi-seu.',
      },
    },
    form: {
      eyebrow: 'Formulari de Contacte',
      title: 'Conta’ns què necessita la teua entitat',
      successTitle: 'Sol·licitud rebuda correctament',
      successDesc: 'Un especialista revisarà les teues dades i respondrà en horari laboral.',
      toastTitle: 'Consulta enviada',
      toastDesc: 'El nostre equip revisarà les dades de la teua organització i es posarà en contacte amb tu.',
      errEmail: 'Introdueix un correu electrònic vàlid.',
      errPhone: 'Introdueix un número de telèfon vàlid.',
      errEntity: 'Selecciona el teu perfil d’entitat.',
      errRgpd: 'Accepta la política de privacitat per a enviar la consulta.',
      nameLabel: 'Nom i cognoms *',
      namePlaceholder: 'ex. Pau Navarro',
      emailLabel: 'Correu electrònic *',
      emailPlaceholder: 'contacte@teuclub.es',
      phoneLabel: 'Telèfon / WhatsApp *',
      phonePlaceholder: '+34 600 123 456',
      entityLabel: 'Perfil d’entitat *',
      entityPlaceholder: 'Selecciona el teu perfil',
      entityOptions: {
        club: 'Club de pàdel / centre esportiu',
        school: 'Acadèmia o escola',
        coach: 'Entrenador o professor',
        council: 'Administració pública / ajuntament',
        federation: 'Federació autonòmica o nacional',
        team: 'Equip independent o de lliga',
        pro: 'Jugador professional',
        events: 'Organitzador d’esdeveniments',
      },
      courtsLabel: 'Pistes, seus o grandària de plantilla',
      courtsPlaceholder: 'ex. 6 pistes o 120 alumnes',
      messageLabel: 'Missatge *',
      messagePlaceholder: 'Indica’ns els teus objectius, terminis o dubtes sobre mòduls, instal·lació i domòtica...',
      rgpdPre: 'Accepte el tractament de les meues dades de contacte conforme a l’',
      rgpdNotice: 'Avís Legal',
      rgpdMid: ' i la ',
      rgpdPrivacy: 'Política de Privacitat',
      rgpdPost: ' de Setmio.',
      submitting: 'Enviant consulta...',
      submit: 'Enviar consulta',
    },
    guarantees: {
      title: 'Garanties operatives Setmio',
      items: [
        'Instal·lació guiada i migració assistida en l’arrancada sense parar el teu centre.',
        'Sense comissions per reserva ni retencions sobre els teus cobraments.',
        'Allotjament en la Unió Europea conforme a l’RGPD.',
        'Suport tècnic i atenció directa en el teu idioma.',
      ],
    },
    phoneBlock: {
      eyebrow: 'Atenció telefònica directa',
      desc: 'Si preferixes resoldre dubtes sobre implantació, plans i tarifes o automatització per telèfon, parla directament amb el nostre equip tècnic.',
    },
    faq: {
      eyebrow: 'Preguntes Freqüents',
      title: 'Dubtes habituals abans de començar',
      items: [
        {
          q: 'Com funciona la subscripció i què inclou la posada en marxa inicial?',
          a: 'Cost únic d’instal·lació: a consultar segons el teu cas. Esta posada en marxa inclou la configuració de pistes, tarifes, domini propi segur, passarel·la de cobrament directe i importació ordenada de socis i bonos actius.',
        },
        {
          q: 'Com es fa la migració de dades des del nostre sistema actual?',
          a: 'Durant la implantació assistida, el nostre equip tècnic importa la teua base de socis, saldos de moneder, grups d’escola i reserves futures durant la posada en marxa sense parar l’operativa diària del centre.',
        },
        {
          q: 'Què requerix instal·lar el control automàtic de llums i panys per PIN?',
          a: 'Preparem l’esquema elèctric per al control automàtic de llums i panys electrònics compatibles. Un electricista autoritzat realitza la connexió al quadre sense obra civil.',
        },
        {
          q: 'Existixen comissions sobre reserves o pagaments dividits?',
          a: 'No. Setmio funciona mitjançant quota fixa mensual o anual després de la instal·lació inicial. El 100 % dels cobraments dels teus jugadors arriba directament al compte bancari de la teua organització.',
        },
        {
          q: 'Poden contractar la plataforma ajuntaments, federacions, entrenadors o jugadors professionals?',
          a: 'Sí. Disposem de plans adaptats per a entrenadors, equips i jugadors professionals, a més de configuracions completes per a clubs, acadèmies i propostes a mesura per a administracions públiques i federacions.',
        },
        {
          q: 'Com protegix Setmio la relació de la nostra entitat amb els seus socis?',
          a: 'Tot el web i app operen baix la teua marca blanca i domini propi. Setmio no inclou directoris de clubs competidors ni desvia trànsit a tercers.',
        },
      ],
    },
  },
  demos: {
    pageTitle: 'Entorns Demo Interactius — Setmio',
    breadcrumbCurrent: 'Demos',
    eyebrow: 'Setmio Pro · Entorns Interactius',
    title: 'Explora cada perfil de Setmio en viu.',
    subtitle:
      'Tria un compte de demostració per a provar el quadrant, la marca blanca i els permisos reals de cada rol abans d’iniciar la teua alta.',
    filterAria: 'Filtrar entorns de demostració',
    filters: {
      all: 'Totes les demos',
      business: 'Clubs, Esdeveniments i Professionals',
      player: 'Setmio Player',
    },
    entryLabel: 'Accés principal',
    setmioLabel: 'Marca Setmio',
    whiteLabelClubLabel: 'Marca blanca del club',
    whiteLabelLabel: 'Marca blanca',
    circuitLabel: 'Circuit',
    scopeLabel: 'Abast',
    playerAppLabel: 'App Setmio',
    envLabel: 'Entorn',
    cards: {
      club: {
        tag: 'Club esportiu',
        title: 'Administrador Club',
        desc: 'Gestió integral de club amb quadrant multi-seu, reserves, TPV, domòtica i app pròpia del club.',
        person: 'Mateo Varela · Administrador',
        setmioRoles: 'Administrador, Recepció i Professor',
        whiteLabelRoles: 'Jugador de club',
        cta: 'Entrar a Demo Club',
      },
      academy: {
        tag: 'Acadèmia i escola',
        title: 'Acadèmia / Escola',
        desc: 'Gestió d’escola per nivells, equip docent, cursos, matrícules i avaluacions d’alumnes.',
        person: 'Iago Barreiro · Director d’escola',
        setmioRoles: 'Administració d’escola',
        whiteLabelRoles: 'Alumne',
        cta: 'Entrar a Demo Acadèmia',
      },
      coach: {
        tag: 'Entrenador',
        title: 'Professor Independent',
        desc: 'Agenda particular, bonos de classes, seguiment tècnic i cobraments propis de l’entrenador.',
        person: 'Carlos Varela · Entrenador Pro',
        setmioRoles: 'Tauler de professor i Jugador',
        whiteLabelRoles: 'Alumne',
        ownSub: 'Propi',
        cta: 'Entrar a Demo Professor',
      },
      proAthlete: {
        tag: 'Atleta Pro',
        title: 'Atleta Professional',
        desc: 'Calendari de competició, acords amb patrocinadors, exhibicions i marca personal.',
        person: 'Martín Sánchez · Atleta Pro',
        setmioRoles: 'Atleta professional',
        circuitVal: 'Premier Padel / FIP',
        cta: 'Entrar a Demo Atleta Pro',
      },
      organizer: {
        tag: 'Organitzador',
        title: 'Organitzador d’Esdeveniments',
        desc: 'Tornejos, lligues multi-seu, quadres automàtics, rànquings i patrocinadors de circuit.',
        person: 'Nacho Castro · Organitzador',
        setmioRoles: 'Organitzador d’esdeveniments',
        scopeVal: 'Tornejos, Lligues i Seus',
        cta: 'Entrar a Demo Organitzador',
      },
      player: {
        tag: 'App B2C',
        title: 'Setmio Player',
        desc: 'App del jugador amb estadístiques, anàlisi de parelles, assistent IA i accés multi-club.',
        person: 'Carlos Méndez · Jugador',
        appVal: 'Setmio Player',
        envVal: 'Multi-club, sense marca de tercers',
        cta: 'Entrar a Setmio Player',
      },
    },
    footerNote:
      'Cada demo entra pel seu perfil principal i et permet canviar entre els rols propis d’eixe entorn sense perdre la sessió.',
    ctaBanner: {
      eyebrow: 'Setmio Pro · Plans amb alta guiada',
      title: 'Preparat per a activar Setmio baix la teua pròpia marca?',
      subtitle:
        'Inicia el registre de la teua organització amb instal·lació inicial assistida, migració de dades i plans adaptats sense comissions per reserva.',
      secondaryLabel: 'Consultar preus i plans',
    },
  },
  blog: {
    pageTitleList: 'Blog i Guies Operatives — Setmio',
    pageTitleNotFound: 'Article no trobat — Blog Setmio',
    pageTitleSuffix: ' — Blog Setmio',
    breadcrumbCurrent: 'Blog',
    listEyebrow: 'Publicacions Setmio',
    listTitle: 'Guies operatives i criteris de gestió per al pàdel.',
    listSubtitle:
      'Anàlisis pràctiques sobre automatització de pistes, estratègia de marca blanca, escoles, equips i rendibilitat.',
    searchLabel: 'Cercar publicacions',
    searchPlaceholder: 'Cercar article o tema...',
    searchBtn: 'Cercar',
    clearSearchAria: 'Netejar cerca',
    filterAria: 'Filtrar articles per categoria',
    categories: {
      all: 'Tots',
      domotica: 'Tecnologia i Llums',
      gestion: 'Gestió de Clubs',
      finanzas: 'Ocupació i Preus',
      escuelas: 'Escoles i Competició',
    },
    noResultsTitle: 'No hi ha publicacions que coincidisquen amb la teua cerca.',
    noResultsDesc: 'Prova amb un altre terme o restablix el filtre de categoria per a consultar totes les guies disponibles.',
    noResultsReset: 'Restablir filtres',
    readMore: 'Llegir',
    readingTimeShort: 'min',
    readingTimeFull: 'min de lectura',
    shareBtn: 'Compartir',
    shareCopiedTitle: 'Enllaç copiat',
    shareCopiedDescTemplate: 'Enllaç de "{title}" copiat al porta-retalls.',
    backToList: 'Tornar a totes les publicacions',
    relatedTitle: 'Articles relacionats',
    viewAll: 'Vore tot el blog',
    prevArticleAria: 'Article anterior',
    nextArticleAria: 'Següent article',
    carouselAria: 'Carrusel d’articles relacionats',
    carouselDotAriaTemplate: 'Anar a la posició {idx} de {total}',
    notFound: {
      breadcrumb: 'Article no trobat',
      eyebrow: 'Error 404 · Publicació no disponible',
      title: 'No hem trobat l’article sol·licitat.',
      descBefore: 'L’adreça ',
      descAfter: ' no correspon a cap guia publicada actualment.',
      viewAllBtn: 'Vore totes les publicacions',
      homeBtn: 'Tornar a l’Inici',
    },
    ctaBanner: {
      eyebrow: 'Setmio Pro · Subscripció modular amb alta guiada',
      title: 'Porta estes pràctiques operatives a la teua organització',
      subtitle:
        'Configurem la teua plataforma baix domini propi amb posada en marxa assistida, migració inicial de dades i sense comissions per pista.',
      secondaryLabel: 'Explorar demo',
    },
    posts: {
      'corp-blog-1': {
        category: 'Tecnologia i Llums',
        title: 'Automatització de pistes i llums: Com reduir el gasto energètic i ampliar horaris sense recepció',
        summary:
          'Encendre pistes buides i gestionar claus a mà llasta els torns de menor afluència: així operen els quadres elèctrics connectats i els panys per PIN temporal.',
        author: 'Equip Tècnic Setmio',
        content: `L’automatització del control de llums i accessos en les pistes representa una de les grans palanques de rendibilitat per als clubs de pàdel en l’actualitat.

El model tradicional amb recepcionista permanent per a encendre interruptors manuals i entregar claus físiques genera costos fixos elevats i un consum elèctric descontrolat quan les pistes queden enceses sense jugadors.

### 1. Control automàtic de llums en pista

Mitjançant el sistema connectat al quadre elèctric de cada pista:

- **Encesa programada de cortesia:** Els focus LED s’activen automàticament 5 minuts abans de l’inici de la reserva.
- **Apagada retardada de seguretat:** S’apaguen després de 10 minuts de cortesia en acabar el partit, permetent arreplegar el material sense quedar a les fosques.
- **Funcionament garantit sense internet:** El sistema guarda l’horari en memòria local, assegurant que els focus funcionen fins i tot si s’interromp temporalment la connexió.

### 2. Control d’accessos autònom amb panys electrònics

Els panys electrònics i teclats exteriors eliminen la necessitat de claus físiques:

- **Codi PIN únic per reserva:** En confirmar-se la reserva (des del web o l’app del soci), Setmio genera un codi PIN de 4 dígits acabat en coixinet (#).
- **Finestra horària estricta:** El PIN només obri la porta de la pista des de 10 minuts abans fins a 10 minuts després del torn contractat.
- **Registre d’entrades en temps real:** Cada obertura queda guardada en l’historial del tauler de control de Setmio Pro.

### 3. Impacte operatiu en el dia a dia

Automatitzar encesa i panys evita focus encesos sense partit actiu i permet obrir franges de primera hora o última hora del dia sense ampliar torns presencials en recepció.`,
      },
      'corp-blog-2': {
        category: 'Gestió de Clubs',
        title: 'Marca Blanca en Pàdel: Per què els clubs líders aposten per la seua pròpia App i web nativa',
        summary:
          'Quan el jugador reserva fora del teu canal, compartix aparador amb clubs pròxims: què canvia en operar amb domini propi i app instal·lable sense intermediaris.',
        author: 'Redacció Setmio',
        content: `Durant anys, moltes instal·lacions esportives van dependre de plataformes intermediàries i marketplaces agregadors per a gestionar les reserves. Tanmateix, els operadors professionals han comprovat que este model debilita la seua identitat de marca i els fa perdre el control directe sobre els clients.

### 1. El risc dels marketplaces de reserves

Quan un soci reserva a través d’un agregador genèric, la plataforma li mostra ofertes i disponibilitat de pistes de clubs rivals en la mateixa ciutat. El club paga comissions recurrents per clients que ja eren seus i perd el canal de comunicació directe.

### 2. Els beneficis de la Marca Blanca Setmio Pro

Amb Setmio, cada club disposa d’un ecosistema tecnològic 100% personalitzat:

- **Domini web propi i connexió segura:** Exemple: *reserves.teupadelclub.es*.
- **Paleta de colors i logotip oficial:** L’experiència visual respira els colors corporatius del centre.
- **App instal·lable en el mòbil:** La icona del club directe en la pantalla d’inici del soci, sense passar per botigues externes.
- **Sense comissions per reserva:** El 100% dels ingressos de pistes, classes i tornejos van directes al compte bancari del club.

### 3. Major retenció de socis en el teu propi canal

En unificar reserves, escola, partits oberts Play! i botiga oficial baix la identitat visual del club, els teus jugadors tornen directament al teu portal sense desviar-se cap a tercers.`,
      },
      'corp-blog-3': {
        category: 'Ocupació i Preus',
        title: 'Estratègies de pricing dinàmic i monetització d’hores vall per a maximitzar l’ocupació',
        summary:
          'Els matins entre setmana decidixen bona part del marge anual d’un centre: tarifes per franja, moneder incentivat i partides obertes per a moure la demanda.',
        author: 'Equip Producte Setmio',
        content: `El repte operatiu més gran d’un club de pàdel no és omplir les pistes entre les 18:00 i les 22:00, sinó rendibilitzar les hores de baixa demanda de dilluns a divendres al matí i primeres hores de la vesprada.

### 1. Tarifes horàries automàtiques (Peak vs. Off-Peak)

El motor de quadrants de Setmio permet configurar tarifes diferenciades per franja:

- **Tarifa Vall (Off-Peak):** Preus atractius per a jubilats, teletreballadors i estudiants universitaris que poden jugar abans de les 17:00.
- **Tarifa Punta (Peak):** Tarifa estàndard o prèmium en les franges de màxima ocupació de vesprada i cap de setmana.

### 2. Bonos moneder amb recàrrega incentivada

El moneder digital intern fidelitza la tresoreria del club:

- **Exemple de recàrrega incentivada:** Configura bonos de saldo addicional vàlid exclusivament en horaris vall.
- **Cobrament dividit entre els 4 jugadors:** Cada participant abona la seua part abans d’entrar a pista, eliminant quadraments en efectiu al taulell.

### 3. Partits oberts Play! per a completar quadrants

Quan a una reserva li falten 1 o 2 jugadors, la funció de partit obert avisa jugadors del mateix nivell mitjançant WhatsApp o avís al mòbil, facilitant completar les pistes lliures abans de cada torn.`,
      },
      'corp-blog-4': {
        category: 'Escoles i Competició',
        title: 'Gestió integral d’escoles i tornejos: Com reduir la càrrega administrativa manual',
        summary:
          'Fulls de càlcul i grups dispersos multipliquen les fallades en iniciar cada trimestre; ordenar nivells, cobraments SEPA i quadres en un mateix flux estalvia hores de coordinació.',
        author: 'Àrea de Formació Setmio',
        content: `La coordinació d’una escola de pàdel amb múltiples grups i l’organització de tornejos de cap de setmana solen convertir-se en un malson logístic si es gestionen amb fulls de càlcul i missatges dispersos de WhatsApp.

### 1. Mòdul d’Escola i Acadèmies Docents

Setmio Pro automatitza el cicle formatiu complet:

- **Filtre d’alumnes per nivell i edat:** Grups homogenis per a garantir un entrenament equilibrat en cada pista.
- **Assignació de pistes i professors:** Quadrant visual d’entrenadors per a evitar solapaments d’horari.
- **Remeses bancàries SEPA automàtiques:** Cobrament de quotes mensuals a principi de mes sense gestió manual de rebuts.

### 2. Mòdul de Competició, Lligues i Tornejos

Organitzar tornejos i lligues amb Setmio és àgil i professional:

- **Inscripció i pagament online de parelles:** Tancament automàtic d’inscripcions en assolir el límit de places.
- **Generació automàtica de quadres i encreuaments:** Quadres principals, consolació i encreuaments automàtics.
- **Publicació de resultats en directe:** Els participants consulten els seus horaris de partit i resultats des del seu propi telèfon mòbil.`,
      },
    },
  },
  legal: {
    pageTitle: 'Informació Legal i Protecció de Dades — Setmio',
    breadcrumbCurrent: 'Informació Legal',
    backLabel: 'Tornar a l’inici',
    eyebrow: 'Transparència i Compliment',
    title: 'Informació Legal i Protecció de Dades',
    entityAddressCorp: 'Espanya · Unió Europea',
    tabAria: 'Seccions legals',
    tabs: {
      all: 'Document complet',
      notice: 'Avís legal',
      privacy: 'Privacitat i RGPD',
      cookies: 'Política de Cookies',
      terms: 'Condicions de servici',
    },
    notice: {
      heading: '1. Avís Legal i Identificació',
      p1Before:
        'En compliment de l’article 10 de la Llei 34/2002 de Servicis de la Societat de la Informació i de Comerç Electrònic (LSSI-CE), s’informa que este portal està operat per ',
      p1Mid: ', amb àmbit a ',
      p1Email: ' i correu de contacte ',
      p2Before: 'La infraestructura tecnològica de marca blanca està provista en el núvol per ',
      p2After: ' amb aïllament de dades per organització.',
      marianoIntro: 'Dades identificatives completes de l’entitat titular (pendents d’incorporació definitiva):',
      labelHolder: 'Titular / Denominació social:',
      labelAddress: 'Domicili social:',
      labelTaxId: 'CIF / NIF:',
      labelRegistry: 'Dades registrals:',
    },
    privacy: {
      heading: '2. Privacitat i Protecció de Dades (RGPD)',
      p1: 'De conformitat amb el Reglament (UE) 2016/679 (RGPD) i la Llei Orgànica 3/2018 (LOPDGDD), les dades personals facilitades mitjançant formularis o reserves es tracten exclusivament per a prestar els servicis sol·licitats i atendre consultes tècniques o comercials.',
      p2Before:
        'Els registres s’allotgen en infraestructura ubicada dins de la Unió Europea amb xifrat en trànsit i en repòs. Pots exercir els teus drets d’accés, rectificació o supressió escrivint a ',
    },
    cookies: {
      heading: '3. Política de Cookies',
      intro:
        'Les cookies i tecnologies equivalents d’emmagatzematge en navegador són xicotets arxius que permeten a la plataforma recordar informació tècnica necessària per a oferir una navegació segura i coherent.',
      items: [
        {
          title: 'Cookies tècniques i de sessió:',
          desc: 'estrictament necessàries per a gestionar l’autenticació segura, la seguretat de formularis i la continuïtat de la navegació.',
        },
        {
          title: 'Cookies i emmagatzematge de preferències:',
          desc: 'conserven opcions triades explícitament per l’usuari, com el mode visual clar/fosc, l’idioma o la selecció de visualització en pantalles d’informació.',
        },
        {
          title: 'Mesurament i analítica:',
          desc: 'quan corresponga, permeten analitzar de manera agregada el rendiment de les pàgines per a detectar fallades i millorar la usabilitat sense elaborar perfils comercials invasius.',
        },
      ],
      outroBefore:
        'Pots permetre, bloquejar o eliminar les cookies instal·lades en el teu equip mitjançant la configuració de privacitat del teu navegador habitual (Chrome, Safari, Firefox o Edge). Per a qualsevol consulta sobre esta política pots escriure a ',
      configureBtn: 'Configurar preferències de cookies',
    },
    terms: {
      heading: '4. Condicions de Servici i Ús',
      corpItems: [
        'Les subscripcions Setmio Pro es contracten sense comissions sobre reserves i amb alta guiada pel nostre equip.',
        'Cada client conserva en tot moment la titularitat íntegra de la seua base de socis, dades comptables i domini corporatiu.',
        'Les passarel·les bancàries connectades liquiden directament en el compte designat per cada organització titular.',
      ],
    },
  },
  login: {
    loginPageTitle: 'Accés usuaris — Setmio',
    forgotPageTitle: 'Recuperar contrasenya — Setmio',
    backHome: 'Tornar a l’Inici',
    loginTitle: 'Accés Usuaris Setmio',
    loginSub: 'Accedix a les teues reserves, partides obertes, tornejos i tauler de gestió',
    forgotTitle: 'Recuperar contrasenya',
    forgotSub: 'Introdueix el correu electrònic del teu compte i t’enviarem un enllaç per a restablir el teu accés.',
    googleBtn: 'Continuar amb Google · Properament',
    googleToastTitle: 'Google',
    googleToastDesc: 'L’inici amb Google arribarà properament',
    emailLabel: 'Correu electrònic',
    emailPlaceholder: 'el-teu-correu@exemple.es',
    passwordLabel: 'Contrasenya',
    showPasswordAria: 'Mostrar contrasenya',
    hidePasswordAria: 'Amagar contrasenya',
    rememberMe: 'Recorda’m',
    forgotLink: 'Has oblidat la contrasenya?',
    submitLogin: 'Entrar al meu Compte',
    submittingLogin: 'Iniciant sessió...',
    invalidCredsFallback: 'Error d’autenticació. Verifica les teues credencials.',
    noAccount: 'Encara no tens compte?',
    registerLink: 'Sol·licitar alta',
    recoveryLabel: 'Correu electrònic del teu compte',
    recoverySubmit: 'Enviar enllaç de recuperació',
    recoverySentTitle: 'Instruccions enviades',
    recoverySentBefore: 'Si hi ha un compte vinculat a ',
    recoverySentAfter: ', rebràs un correu amb l’enllaç per a restablir la teua contrasenya.',
    recoveryToastTitle: 'Sol·licitud enviada',
    recoveryToastDesc: 'Si existix un compte associat a eixe correu, rebràs les instruccions per a restablir la contrasenya.',
    backToAccess: 'Tornar a Accés',
  },
  register: {
    pageTitleTemplate: 'Registre · Pas {step} de 4 — Setmio',
    stepCounterTemplate: 'Pas {step} de 4',
    backHome: 'Tornar a l’Inici',
    googleBtn: 'Continuar amb Google · Properament',
    googleToastTitle: 'Google',
    googleToastDesc: 'L’inici amb Google arribarà properament',
    urlPlanRefLabel: 'Referència consultada:',
    planNames: { essential: 'Esencial', pro: 'Pro 360', club: 'Club & Academia' },
    ecosystemLabel: 'Tria el teu ecosistema',
    ecosystemAria: 'Seleccionar ecosistema',
    proTitle: 'Setmio Pro',
    proDesc: 'Organitzacions i professionals',
    playerTitle: 'Setmio Player',
    playerDesc: 'Jugadors i socis',
    profileSelectLabel: 'Tipus d’entitat o perfil professional *',
    profileSelectPlaceholder: 'Selecciona el teu perfil...',
    profileHelperText: 'Selecciona el perfil que millor represente el teu club, escola o activitat per a adaptar el formulari.',
    playerCardTitle: 'Compte Personal Setmio Player',
    playerCardDesc:
      'Reserva pistes, consulta les teues estadístiques, analitza les teues parelles i accedix directament als teus clubs des d’un únic espai personal.',
    playerSummaryLabel: 'Setmio Player · Jugador i Soci',
    proUnselectedSummaryLabel: 'Setmio Pro · Perfil per seleccionar',
    profileBarPrefix: 'Perfil:',
    changeBtn: 'Canviar',
    nameLabel: 'Nom i cognoms *',
    namePlaceholder: 'Ex. Nom i cognoms',
    emailLabel: 'Correu electrònic *',
    emailPlaceholder: 'el-teu-correu@exemple.es',
    phoneLabel: 'Telèfon de contacte *',
    phonePlaceholder: '+34 600 123 456',
    passwordLabel: 'Contrasenya *',
    passwordPlaceholder: 'Mínim 6 caràcters',
    showPasswordAria: 'Mostrar contrasenya',
    hidePasswordAria: 'Amagar contrasenya',
    passStrength: {
      empty: 'Mínim 6 caràcters',
      short: 'Molt curta (mínim 6 caràcters)',
      strong: 'Seguretat forta',
      medium: 'Seguretat mitjana',
    },
    headings: {
      1: { title: 'Tria el teu perfil a Setmio', subtitle: 'Selecciona si gestiones una entitat esportiva o si busques el teu espai com a jugador.' },
      2: { title: 'Crea el teu compte d’accés', subtitle: 'Introdueix les dades del responsable o titular per a activar el teu entorn.' },
      3: { title: 'Configura el teu perfil operatiu', subtitle: 'Ajusta els detalls inicials segons la teua activitat en pista.' },
      4: { title: 'Confirma i activa el teu entorn', subtitle: 'Revisa les dades de la teua sol·licitud abans de completar l’alta.' },
    },
    step3: {
      academyNameLabel: 'Nom de l’Acadèmia o Escola *',
      councilNameLabel: 'Ajuntament o Patronat Esportiu *',
      clubNameLabel: 'Nom del Club o Centre Esportiu *',
      clubNamePlaceholder: 'Ex. Centre Esportiu Nord',
      courtsLabel: 'Nombre de pistes',
      courtOptionSingleTemplate: '{n} pistes',
      courtOptionPlus: '12+ pistes',
      cityLabel: 'Ciutat *',
      cityPlaceholder: 'Ex. València',
      domoticaTitle: 'Automatització de llums i accessos',
      domoticaDesc: 'Connectar encesa de focus LED i panys amb codi PIN temporal.',
      teamNameLabel: 'Nom de l’Equip *',
      federationNameLabel: 'Nom de la Federació *',
      organizerNameLabel: 'Nom del Circuit o Torneig *',
      entityPlaceholder: 'Ex. Circuit Autonòmic',
      categoryLabel: 'Categoria',
      scopeLabel: 'Abast',
      cityScopeLabel: 'Ciutat / Àmbit *',
      cityScopePlaceholder: 'Ex. Alacant',
      coachModeLabel: 'Modalitat de treball',
      coachModes: ['Independent / Autònom', 'En Plantilla de Club Esportiu', 'Director d’Escola de Pàdel'],
      coachCertLabel: 'Titulació oficial',
      coachCerts: ['Monitor Nacional FEP', 'Entrenador Regional', 'Graduat en CAFD / TAFAD'],
      coachExpLabel: 'Experiència',
      coachExps: ['1 - 3 anys', '3 - 6 anys', 'Més de 6 anys'],
      proCircuitLabel: 'Circuit principal',
      proCircuits: ['Premier Padel / FIP', 'FIP Tour / A1 Padel', 'Circuit Nacional Absolut'],
      proRankingLabel: 'Categoria / Rànquing',
      playerLevelLabel: 'Nivell de joc estimat',
      levelLabels: {
        beginner: 'Iniciació (1.0 - 2.0)',
        intermediateLow: 'Intermedi Baix (2.5 - 3.0)',
        intermediateHigh: 'Intermedi Avançat (3.5 - 4.0)',
        competition: 'Competició (4.5 - 5.0)',
        pro: 'Alta Competició / Pro (5.5+)',
      },
      handLabel: 'Mà dominant',
      handRight: 'Dretà',
      handLeft: 'Esquerrà',
      positionLabel: 'Posició',
      posDrive: 'Dreta',
      posReves: 'Revés',
      posBoth: 'Ambdues',
    },
    step4: {
      summaryTitle: 'Resum de registre',
      pendingValue: 'Pendent',
      profileLabel: 'Perfil:',
      nameLabel: 'Nom:',
      emailLabel: 'Email:',
      phoneLabel: 'Telèfon:',
      entityLabel: 'Entitat:',
      cityLabel: 'Ciutat:',
      whatsappOptIn: 'Rebre confirmacions de reserves i avisos operatius per WhatsApp.',
      acceptPre: 'Accepte les ',
      termsLink: 'Condicions de Servici',
      acceptMid: ' i la ',
      privacyLink: 'Política de Privacitat',
      acceptPost: ' de Setmio.',
    },
    backBtn: 'Arrere',
    continueBtn: 'Continuar',
    submitBtn: 'Confirmar i activar compte',
    submittingBtn: 'Activant compte...',
    alreadyAccount: 'Ja tens un compte?',
    accessBtn: 'Accedir',
    warnings: {
      selectProfileTitle: 'Selecciona el teu perfil',
      selectProfileDesc: 'Tria el perfil de Setmio Pro al desplegable per a continuar.',
      fillFieldsTitle: 'Camps obligatoris incomplets',
      fillFieldsDesc: 'Introdueix nom, un correu vàlid, un telèfon vàlid i una contrasenya d’almenys 6 caràcters.',
      entityFieldsTitle: 'Falten dades del perfil',
      entityFieldsDesc: 'Indica el nom i la ciutat o àmbit de la teua entitat per a continuar.',
      termsTitle: 'Condicions pendents',
      termsDesc: 'Accepta les condicions de servici i la Política de Privacitat per a continuar.',
      authErrorTitle: 'Error d’Autenticació',
      authErrorFallback: 'Error en el registre.',
    },
    success: {
      supabaseTitle: 'Registre completat',
      supabaseDesc: 'Compte creat amb èxit. Perfil vinculat.',
      playerTitle: 'Perfil Setmio Player Creat',
      playerDescTemplate: 'Benvingut {name}. Fitxa esportiva activada.',
      coachTitle: 'Perfil Setmio Pro Activat',
      coachDescTemplate: 'Benvingut {name}. Entorn {target} preparat.',
      adminTitle: 'Entorn Setmio Pro Activat',
      adminDescTemplate: 'Benvingut a Setmio Pro. Has activat {target}.',
    },
    proProfiles: [
      { id: 'club', title: 'Clubs', desc: 'Pistes, reserves, TPV, domòtica i marca blanca.' },
      { id: 'academy', title: 'Escoles', desc: 'Grups, matrícules, professors i avaluacions.' },
      { id: 'coach', title: 'Professors', desc: 'Agenda particular, alumnes, bonos i cobraments.' },
      { id: 'council', title: 'Administracions Públiques', desc: 'Instal·lació municipal, taxes i empadronats.' },
      { id: 'federation', title: 'Federacions', desc: 'Llicències oficials, circuits, actes i rànquings.' },
      { id: 'team', title: 'Equips', desc: 'Plantilles, convocatòries, actes i alineacions.' },
      { id: 'pro_player', title: 'Jugador Professional', desc: 'Circuit, patrocinadors, clinics i marca pròpia.' },
      { id: 'organizer', title: 'Organitzador d’esdeveniments', desc: 'Tornejos, inscripcions, quadres i circuits.' },
    ],
  },
};
