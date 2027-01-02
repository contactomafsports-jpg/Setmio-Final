import type { PagesCopy } from '../pagesCopy';

export const EU_PAGES: PagesCopy = {
  contact: {
    pageTitle: 'Kontaktua eta Laguntza — Setmio',
    breadcrumbCurrent: 'Kontaktua',
    eyebrow: 'Setmio Zuzeneko Kontaktua',
    title: 'Jarri harremanetan Setmioko talde tekniko eta komertzialarekin.',
    subtitle:
      'Aholkularitza tekniko eta komertziala klub, akademia, entrenatzaile, udal, federazio, talde, jokalari profesional eta ekitaldi antolatzaileentzat.',
    aiHintPre:
      'Taldearekin hitz egin nahi baduzu, erabili inprimaki hau lan-ordutegian. Berehalako erantzunetarako, erabili goiburuko ',
    aiHintStrong: 'IA Laguntzailea',
    aiHintPost: '.',
    writeEmail: 'Idatzi emaila',
    channels: {
      sales: {
        title: 'Komertziala eta Demoak',
        desc: 'Aurkezpen pertsonalizatuak zure profil, modulu aktibo eta pista kopuruaren arabera.',
      },
      support: {
        title: 'Laguntza Teknikoa eta Pistak',
        desc: 'Koadro elektriko, LED argi, PIN sarbide eta ordainketa-pasabideei buruzko kontsultak.',
      },
      partners: {
        title: 'Sektore Publikoa eta Federazioak',
        desc: 'Txosten teknikoak, udal lizitazioak eta egoitza anitzeko federazio-hitzarmenak.',
      },
    },
    form: {
      eyebrow: 'Kontaktu Inprimakia',
      title: 'Kontatu zer behar duen zure erakundeak',
      successTitle: 'Eskaera behar bezala jaso da',
      successDesc: 'Espezialista batek zure datuak berrikusiko ditu eta lanorduetan erantzungo dizu.',
      toastTitle: 'Kontsulta bidalita',
      toastDesc: 'Gure taldeak zure erakundearen datuak berrikusiko ditu eta zurekin harremanetan jarriko da.',
      errEmail: 'Sartu baliozko posta elektroniko bat.',
      errPhone: 'Sartu baliozko telefono-zenbaki bat.',
      errEntity: 'Aukeratu zure erakundearen profila.',
      errRgpd: 'Onartu pribatutasun-politika kontsulta bidaltzeko.',
      nameLabel: 'Izen-abizenak *',
      namePlaceholder: 'adib. Jon Etxebarria',
      emailLabel: 'Posta elektronikoa *',
      emailPlaceholder: 'kontaktua@zurekluba.eus',
      phoneLabel: 'Telefonoa / WhatsApp *',
      phonePlaceholder: '+34 600 123 456',
      entityLabel: 'Erakundearen profila *',
      entityPlaceholder: 'Aukeratu zure profila',
      entityOptions: {
        club: 'Padel kluba / kirol-zentroa',
        school: 'Akademia edo eskola',
        coach: 'Entrenatzailea edo irakaslea',
        council: 'Administrazio publikoa / udala',
        federation: 'Lurralde- edo estatuko federazioa',
        team: 'Talde independentea edo ligakoa',
        pro: 'Jokalari profesionala',
        events: 'Ekitaldien antolatzailea',
      },
      courtsLabel: 'Pistak, egoitzak edo plantilla-tamaina',
      courtsPlaceholder: 'adib. 6 pista edo 120 ikasle',
      messageLabel: 'Mezua *',
      messagePlaceholder: 'Adierazi zure helburuak, epeak edo modulu, instalazio eta domotikari buruzko zalantzak...',
      rgpdPre: 'Nire harremanetarako datuen tratamendua onartzen dut Setmioren ',
      rgpdNotice: 'Lege Oharra',
      rgpdMid: ' eta ',
      rgpdPrivacy: 'Pribatutasun Politika',
      rgpdPost: ' jarraituz.',
      submitting: 'Kontsulta bidaltzen...',
      submit: 'Bidali kontsulta',
    },
    guarantees: {
      title: 'Setmio berme operatiboak',
      items: [
        'Instalazio gidatua eta migrazio lagundua hasieran, zure zentroa gelditu gabe.',
        'Erreserba komisiorik gabe eta zure kobrantzetan atxikipenik gabe.',
        'Europar Batasuneko ostatatzea DBEO/GDPR araudiarekin bat.',
        'Zuzeneko laguntza tekniko dedikatua.',
      ],
    },
    phoneBlock: {
      eyebrow: 'Zuzeneko telefono-arreta',
      desc: 'Ezarpenari, planei, tarifei edo automatizazioari buruzko zalantzak telefonoz argitzea nahiago baduzu, hitz egin zuzenean gure talde teknikoarekin.',
    },
    faq: {
      eyebrow: 'Ohiko Galderak',
      title: 'Hasi aurreko ohiko zalantzak',
      items: [
        {
          q: 'Nola funtzionatzen du harpidetzak eta zer hartzen du barne hasierako abiarazteak?',
          a: 'Behin bakarrik ordaintzen den instalazio-kostua: zure kasuaren arabera kontsultatzekoa. Abiarazte honek pisten konfigurazioa, tarifak, domeinu propio segurua, zuzeneko ordainketa-pasabidea eta bazkideen inportazio ordenatua barne hartzen ditu.',
        },
        {
          q: 'Nola egiten da datuen migrazioa gure egungo sistematik?',
          a: 'Ezarpen lagunduan zehar, gure talde teknikoak zure bazkideen datu-basea, diru-zorroko saldoak, eskola-taldeak eta etorkizuneko erreserbak inportatzen ditu zentroko eguneroko jarduera gelditu gabe.',
        },
        {
          q: 'Zer behar da argien kontrol automatikoa eta PIN bidezko sarrailak instalatzeko?',
          a: 'LED argien kontrol automatikorako eta sarraila elektroniko bateragarrietarako eskema elektrikoa prestatzen dugu. Baimendutako elektrizista batek koadroan egiten du konexioa obrarik gabe.',
        },
        {
          q: 'Ba al dago komisiorik erreserbetan edo ordainketa zatituetan?',
          a: 'Ez. Setmio hileko edo urteko kuota finko bidez funtzionatzen du hasierako instalazioaren ondoren. Zure jokalarien kobrantzen % 100 zure erakundearen banku-kontura doa zuzenean.',
        },
        {
          q: 'Udalek, federazioek, entrenatzaileek edo jokalari profesionalek kontratatu al dezakete?',
          a: 'Bai. Entrenatzaileentzako, taldeentzako eta jokalari profesionalentzako plan egokituak ditugu, klub eta akademientzako konfigurazio osoez eta administrazio publiko zein federazioentzako proposamenez gain.',
        },
        {
          q: 'Nola babesten du Setmiok gure erakundearen eta bazkideen arteko harremana?',
          a: 'Webgune eta app osoa zure marka zuriaren eta domeinu propioaren pean funtzionatzen dute. Setmiok ez du klub lehiakideen direktoriorik sartzen eta ez du trafikorik hirugarrenetara desbideratzen.',
        },
      ],
    },
  },
  demos: {
    pageTitle: 'Demo Ingurune Interaktiboak — Setmio',
    breadcrumbCurrent: 'Demoak',
    eyebrow: 'Setmio Pro · Ingurune Interaktiboak',
    title: 'Arakatu Setmioren profil bakoitza zuzenean.',
    subtitle:
      'Aukeratu demo kontu bat koadrantea, marka zuria eta rol bakoitzaren benetako baimenak probatzeko zure alta hasi aurretik.',
    filterAria: 'Iragazi demo inguruneak',
    filters: {
      all: 'Demo guztiak',
      business: 'Klubak, Ekitaldiak eta Profesionalak',
      player: 'Setmio Player',
    },
    entryLabel: 'Sarbide nagusia',
    setmioLabel: 'Setmio marka',
    whiteLabelClubLabel: 'Klubaren marka zuria',
    whiteLabelLabel: 'Marka zuria',
    circuitLabel: 'Zirkuitua',
    scopeLabel: 'Irismena',
    playerAppLabel: 'Setmio App',
    envLabel: 'Ingurunea',
    cards: {
      club: {
        tag: 'Kirol kluba',
        title: 'Klub Administratzailea',
        desc: 'Klubaren kudeaketa integrala: egoitza anitzeko koadrantea, erreserbak, TPV, domotika eta klubaren app propioa.',
        person: 'Mateo Varela · Administratzailea',
        setmioRoles: 'Administratzailea, Harrera eta Irakaslea',
        whiteLabelRoles: 'Klubeko jokalaria',
        cta: 'Sartu Klub Demoan',
      },
      academy: {
        tag: 'Akademia eta eskola',
        title: 'Akademia / Eskola',
        desc: 'Mailakako eskolaren kudeaketa, irakasle taldea, ikastaroak, matrikulak eta ikasleen ebaluazioak.',
        person: 'Iago Barreiro · Eskola zuzendaria',
        setmioRoles: 'Eskolako administrazioa',
        whiteLabelRoles: 'Ikaslea',
        cta: 'Sartu Akademia Demoan',
      },
      coach: {
        tag: 'Entrenatzailea',
        title: 'Irakasle Independentea',
        desc: 'Agenda partikularra, klase-bonuak, jarraipen teknikoa eta entrenatzailearen kobrantza propioak.',
        person: 'Carlos Varela · Entrenatzaile Pro',
        setmioRoles: 'Irakasle panela eta Jokalaria',
        whiteLabelRoles: 'Ikaslea',
        ownSub: 'Propioa',
        cta: 'Sartu Irakasle Demoan',
      },
      proAthlete: {
        tag: 'Atleta Pro',
        title: 'Atleta Profesionala',
        desc: 'Lehiaketa egutegia, babesleekin akordioak, erakustaldiak eta marka pertsonala.',
        person: 'Martín Sánchez · Atleta Pro',
        setmioRoles: 'Atleta profesionala',
        circuitVal: 'Premier Padel / FIP',
        cta: 'Sartu Atleta Pro Demoan',
      },
      organizer: {
        tag: 'Antolatzailea',
        title: 'Ekitaldien Antolatzailea',
        desc: 'Txapelketak, egoitza anitzeko ligak, koadro automatikoak, sailkapenak eta zirkuituko babesleak.',
        person: 'Nacho Castro · Antolatzailea',
        setmioRoles: 'Ekitaldien antolatzailea',
        scopeVal: 'Txapelketak, Ligak eta Egoitzak',
        cta: 'Sartu Antolatzaile Demoan',
      },
      player: {
        tag: 'B2C App',
        title: 'Setmio Player',
        desc: 'Jokalariaren app-a: estatistikak, bikoteen analisia, IA laguntzailea eta hainbat klubetarako sarbidea.',
        person: 'Carlos Méndez · Jokalaria',
        appVal: 'Setmio Player',
        envVal: 'Klub anitzekoa, hirugarrenen markarik gabe',
        cta: 'Sartu Setmio Player-en',
      },
    },
    footerNote:
      'Demo bakoitza bere profil nagusitik sartzen da eta ingurune horretako rol propioen artean aldatzeko aukera ematen dizu saioa galdu gabe.',
    ctaBanner: {
      eyebrow: 'Setmio Pro · Alta gidatuko planak',
      title: 'Prest Setmio zure markaren pean aktibatzeko?',
      subtitle:
        'Hasi zure erakundearen erregistroa hasierako instalazio lagunduarekin, datuen migrazioarekin eta erreserba komisiorik gabeko planekin.',
      secondaryLabel: 'Ikusi prezioak eta planak',
    },
  },
  blog: {
    pageTitleList: 'Bloga eta Gida Operatiboak — Setmio',
    pageTitleNotFound: 'Artikulua ez da aurkitu — Setmio Bloga',
    pageTitleSuffix: ' — Setmio Bloga',
    breadcrumbCurrent: 'Bloga',
    listEyebrow: 'Setmio Argitalpenak',
    listTitle: 'Padelerako gida operatiboak eta kudeaketa irizpideak.',
    listSubtitle:
      'Pisten automatizazioari, marka zuriaren estrategiari, eskolei, taldeei eta errentagarritasunari buruzko analisi praktikoak.',
    searchLabel: 'Bilatu argitalpenak',
    searchPlaceholder: 'Bilatu artikulua edo gaia...',
    searchBtn: 'Bilatu',
    clearSearchAria: 'Garbitu bilaketa',
    filterAria: 'Iragazi artikuluak kategoriaren arabera',
    categories: {
      all: 'Guztiak',
      domotica: 'Teknologia eta Argiak',
      gestion: 'Klub Kudeaketa',
      finanzas: 'Okupazioa eta Prezioak',
      escuelas: 'Eskolak eta Txapelketak',
    },
    noResultsTitle: 'Ez dago zure bilaketarekin bat datorren argitalpenik.',
    noResultsDesc: 'Saiatu beste termino batekin edo berrezarri kategoria-iragazkia eskuragarri dauden gida guztiak kontsultatzeko.',
    noResultsReset: 'Berrezarri iragazkiak',
    readMore: 'Irakurri',
    readingTimeShort: 'min',
    readingTimeFull: 'min-ko irakurketa',
    shareBtn: 'Partekatu',
    shareCopiedTitle: 'Esteka kopiatuta',
    shareCopiedDescTemplate: '"{title}" artikuluaren esteka arbelean kopiatu da.',
    backToList: 'Itzuli argitalpen guztietara',
    relatedTitle: 'Erlazionatutako artikuluak',
    viewAll: 'Ikusi blog osoa',
    prevArticleAria: 'Aurreko artikulua',
    nextArticleAria: 'Hurrengo artikulua',
    carouselAria: 'Erlazionatutako artikuluen karrusela',
    carouselDotAriaTemplate: 'Joan {idx}. posiziora ({total}etik)',
    notFound: {
      breadcrumb: 'Artikulua ez da aurkitu',
      eyebrow: '404 Errorea · Argitalpena ez dago eskuragarri',
      title: 'Ez dugu eskatutako artikulua aurkitu.',
      descBefore: '',
      descAfter: ' helbidea ez dator bat gaur egun argitaratutako ezein gidarekin.',
      viewAllBtn: 'Ikusi argitalpen guztiak',
      homeBtn: 'Itzuli Hasierara',
    },
    ctaBanner: {
      eyebrow: 'Setmio Pro · Harpidetza modularra alta gidatuarekin',
      title: 'Eraman praktika operatibo hauek zure erakundera',
      subtitle:
        'Zure plataforma domeinu propioaren pean konfiguratzen dugu abiarazte lagunduarekin, hasierako migrazioarekin eta pistako komisiorik gabe.',
      secondaryLabel: 'Arakatu demoa',
    },
    posts: {
      'corp-blog-1': {
        category: 'Teknologia eta Argiak',
        title: 'Pisten eta argien automatizazioa: Nola murriztu energia-gastua eta zabaldu ordutegiak harrerarik gabe',
        summary:
          'Pista hutsak argitzeak eta giltzak eskuz kudeatzeak jende gutxien dagoen txandak zigortzen ditu: horrela funtzionatzen dute koadro konektatuek eta aldi baterako PIN bidezko sarrailek.',
        author: 'Setmio Talde Teknikoa',
        content: `Pistetako argien eta sarbideen kontrola automatizatzea da gaur egun padel klubentzako errentagarritasun-palankarik handienetako bat.

Etengailuak eskuz pizteko eta giltza fisikoak emateko harreragile finko bat edukitzeko eredu tradizionalak kostu finko handiak eta kontrolik gabeko kontsumo elektrikoa sortzen ditu pistak jokalaririk gabe piztuta geratzen direnean.

### 1. Pistan argien kontrol automatikoa

Pista bakoitzeko koadro elektrikoan konektatutako sistemaren bidez:

- **Programatutako kortesia-piztea:** LED fokuak automatikoki aktibatzen dira erreserba hasi baino 5 minutu lehenago.
- **Segurtasuneko itzaltze atzeratua:** Partida amaitu eta 10 minutuko kortesiaren ondoren itzaltzen dira, jokalariek materiala ilunpetan geratu gabe jasotzeko.
- **Internetik gabeko funtzionamendu bermatua:** Sistemak ordutegia tokiko memorian gordetzen du, konexioa aldi baterako eteten bada ere fokuak funtzionatuko dutela ziurtatuz.

### 2. Sarbide-kontrol autonomoa sarraila elektronikoekin

Sarraila elektronikoek eta kanpoko teklatuek giltza fisikoen beharra ezabatzen dute:

- **Erreserba bakoitzeko PIN kode bakarra:** Erreserba berrestean (webgunetik edo bazkidearen app-etik), Setmiok traolaz (#) amaitzen den 4 digituko PIN kode bat sortzen du.
- **Ordutegi-leiho zorrotza:** PINak pistako atea kontratatutako txanda baino 10 minutu lehenagotik 10 minutu geroagora arte soilik irekitzen du.
- **Sarreren erregistroa denbora errealean:** Irekiera bakoitza Setmio Pro-ren kontrol-paneleko historialean gordeta geratzen da.

### 3. Eguneroko eragin operatiboa

Piztea eta sarrailak automatizatzeak partida aktiborik gabe piztutako fokuak saihesten ditu eta goizeko lehen orduko edo gaueko azken orduko tarteak irekitzeko aukera ematen du harrerako txandak handitu gabe.`,
      },
      'corp-blog-2': {
        category: 'Klub Kudeaketa',
        title: 'Marka Zuria Padelean: Zergatik egiten duten klub liderrek beren App eta web natiboaren alde',
        summary:
          'Jokalariak zure kanaletik kanpo erreserbatzen duenean inguruko klubekin partekatzen du erakusleihoa: zer aldatzen den domeinu propioarekin eta app instalagarriarekin bitartekaririk gabe jardutean.',
        author: 'Setmio Erredakzioa',
        content: `Urteetan zehar, kirol-instalazio asko bitartekari-plataformen eta marketplace agregatzaileen mende egon dira erreserbak kudeatzeko. Hala ere, operadore profesionalek egiaztatu dute eredu horrek beren marka-nortasuna ahultzen duela eta bezeroen gaineko kontrol zuzena galarazten diela.

### 1. Erreserba-marketplaceen arriskua

Bazkide batek agregatzaile generiko baten bidez erreserbatzen duenean, plataformak hiri bereko klub lehiakideen eskaintzak eta pista erabilgarriak erakusten dizkio. Klubak behin eta berriz komisioak ordaintzen ditu lehendik bereak ziren bezeroengatik eta zuzeneko komunikazio-kanala galtzen du.

### 2. Setmio Pro Marka Zuriaren onurak

Setmiorekin, klub bakoitzak % 100 pertsonalizatutako ekosistema teknologikoa du:

- **Web domeinu propioa eta konexio segurua:** Adibidea: *erreserbak.zurepadelkluba.eus*.
- **Kolore-paleta eta logotipo ofiziala:** Ikusizko esperientziak zentroaren kolore korporatiboak islatzen ditu.
- **Mugikorrean instalatzeko app-a:** Klubaren ikonoa zuzenean bazkidearen hasierako pantailan, kanpoko dendetatik pasatu gabe.
- **Erreserba komisiorik gabe:** Pista, klase eta txapelketetako diru-sarreren % 100 zuzenean doa klubaren banku-kontura.

### 3. Bazkideen atxikipen handiagoa zure kanalean

Erreserbak, eskola, Play! partida irekiak eta denda ofiziala klubaren nortasun bisualaren pean bateratuz, zure jokalariak zuzenean itzultzen dira zure atarira hirugarrenetara desbideratu gabe.`,
      },
      'corp-blog-3': {
        category: 'Okupazioa eta Prezioak',
        title: 'Pricing dinamikoko estrategiak eta haran-orduen monetizazioa okupazioa maximizatzeko',
        summary:
          'Astegunetako goizek erabakitzen dute zentro baten urteko marjinaren zati handi bat: tarte bakoitzeko tarifak, diru-zorro pizgarria eta partida irekiak eskaria mugitzeko.',
        author: 'Setmio Produktu Taldea',
        content: `Padel klub baten erronka operatibo handiena ez da pistak 18:00etatik 22:00etara betetzea, astelehenetik ostiralera goizeko eta arratsaldeko lehen orduetako eskari txikiko orduak errentagarri egitea baizik.

### 1. Orduko tarifa automatikoak (Peak vs. Off-Peak)

Setmioren koadrante-motorrak tarte bakoitzerako tarifa bereiziak konfiguratzeko aukera ematen du:

- **Haran Tarifa (Off-Peak):** Prezio erakargarriak 17:00ak baino lehen joka dezaketen erretiratu, telelangile eta unibertsitateko ikasleentzat.
- **Punta Tarifa (Peak):** Tarifa estandarra edo premium arratsaldeko eta asteburuko okupazio handieneko tarteetan.

### 2. Karga pizgarridun diru-zorro bonuak

Barneko diru-zorro digitalak klubaren diruzaintza fidelizatzen du:

- **Karga pizgarriaren adibidea:** Konfiguratu haran-orduetan soilik erabiltzeko saldo gehigarriko bonuak.
- **4 jokalarien arteko kobrantza zatitua:** Parte-hartzaile bakoitzak bere zatia ordaintzen du pistan sartu aurretik, mostradorean eskudiruzko koadratzeak ezabatuz.

### 3. Play! partida irekiak koadranteak osatzeko

Erreserba batean jokalari 1 edo 2 falta direnean, partida irekiaren funtzioak maila bereko jokalariei jakinarazten die WhatsApp edo mugikorreko abisu bidez, txanda bakoitzaren aurretik pista libreak osatzea erraztuz.`,
      },
      'corp-blog-4': {
        category: 'Eskolak eta Txapelketak',
        title: 'Eskolen eta txapelketen kudeaketa integrala: Nola murriztu eskuzko administrazio-karga',
        summary:
          'Kalkulu-orriek eta talde sakabanatuek akatsak biderkatzen dituzte hiruhileko bakoitza hastean; mailak, SEPA kobrantzak eta koadroak fluxu berean ordenatzeak koordinazio-orduak aurrezten ditu.',
        author: 'Setmio Prestakuntza Arloa',
        content: `Talde anitzeko padel eskola bat koordinatzea eta asteburuko txapelketak antolatzea amesgaizto logistiko bihurtzen dira askotan kalkulu-orriekin eta WhatsAppeko mezu sakabanatuekin kudeatzen badira.

### 1. Eskola eta Akademia Irakaskuntza Modulua

Setmio Pro-k prestakuntza-ziklo osoa automatizatzen du:

- **Ikasleen iragazkia mailaren eta adinaren arabera:** Talde homogeneoak pista bakoitzean entrenamendu orekatua bermatzeko.
- **Pisten eta irakasleen esleipena:** Entrenatzaileen koadrante bisuala ordutegi-gainjartzeak saihesteko.
- **SEPA banku-igorpen automatikoak:** Hileko kuoten kobrantza hilabete hasieran ordainagirien eskuzko kudeaketarik gabe.

### 2. Lehiaketa, Liga eta Txapelketa Modulua

Setmiorekin txapelketak eta ligak antolatzea arina eta profesionala da:

- **Bikoteen online izen-ematea eta ordainketa:** Izen-emateen itxiera automatikoa gehieneko kupora iristean.
- **Koadro eta gurutzaketen sorkuntza automatikoa:** Koadro nagusiak, kontsolazioa eta gurutzaketa automatikoak.
- **Emaitzak zuzenean argitaratzea:** Parte-hartzaileek beren mugikorretik kontsultatzen dituzte partida-ordutegiak eta emaitzak.`,
      },
    },
  },
  legal: {
    pageTitle: 'Lege Informazioa eta Datuen Babesa — Setmio',
    breadcrumbCurrent: 'Lege Informazioa',
    backLabel: 'Itzuli hasierara',
    eyebrow: 'Gardentasuna eta Betetzea',
    title: 'Lege Informazioa eta Datuen Babesa',
    entityAddressCorp: 'Espainia · Europar Batasuna',
    tabAria: 'Lege atalak',
    tabs: {
      all: 'Dokumentu osoa',
      notice: 'Lege oharra',
      privacy: 'Pribatutasuna eta GDPR',
      cookies: 'Cookie Politika',
      terms: 'Zerbitzu baldintzak',
    },
    notice: {
      heading: '1. Lege Oharra eta Identifikazioa',
      p1Before:
        'Informazioaren Gizarteko eta Merkataritza Elektronikoko Zerbitzuei buruzko 34/2002 Legearen (LSSI-CE) 10. artikulua betez, atari hau honek ustiatzen duela jakinarazten da: ',
      p1Mid: ', jarduera-eremua: ',
      p1Email: ' eta harremanetarako posta elektronikoa: ',
      p2Before: 'Marka zuriko azpiegitura teknologikoa hodeian hornitzen du ',
      p2After: ' entitate bakoitzaren datu-isolamenduarekin.',
      marianoIntro: 'Erakunde titularraren identifikazio-datu osoak (behin betiko txertatzeko zain):',
      labelHolder: 'Titularra / Izen soziala:',
      labelAddress: 'Helbide soziala:',
      labelTaxId: 'IFK / IFZ (CIF/NIF):',
      labelRegistry: 'Erregistro-datuak:',
    },
    privacy: {
      heading: '2. Pribatutasuna eta Datuen Babesa (GDPR)',
      p1: '(EB) 2016/679 Erregelamenduarekin (GDPR) eta 3/2018 Lege Organikoarekin (LOPDGDD) bat etorriz, inprimakien edo erreserben bidez emandako datu pertsonalak eskatutako zerbitzuak emateko eta kontsulta tekniko edo komertzialei erantzuteko soilik tratatzen dira.',
      p2Before:
        'Erregistroak Europar Batasunaren barruan kokatutako azpiegituran ostatatzen dira, garraioan eta atsedenean zifratuta. Zure sarbide-, zuzenketa- edo ezabatze-eskubideak gauza ditzakezu hona idatziz: ',
    },
    cookies: {
      heading: '3. Cookie Politika',
      intro:
        'Cookie-ak eta nabigatzaileko biltegiratze-teknologia baliokideak plataformari nabigazio seguru eta koherentea eskaintzeko beharrezko informazio teknikoa gogoratzeko aukera ematen dioten fitxategi txikiak dira.',
      items: [
        {
          title: 'Cookie teknikoak eta saiokoak:',
          desc: 'ezinbestekoak autentifikazio segurua, inprimakien segurtasuna eta nabigazioaren jarraitutasuna kudeatzeko.',
        },
        {
          title: 'Hobespenen biltegiratzea:',
          desc: 'erabiltzaileak espresuki aukeratutako aukerak gordetzen dituzte, hala nola argi/ilun modua, hizkuntza edo informazio-pantailetako bistaratze-hautapena.',
        },
        {
          title: 'Neurketa eta analitika:',
          desc: 'dagokionean, orrialdeen errendimendua modu agregatuan aztertzeko aukera ematen dute akatsak detektatzeko eta erabilgarritasuna hobetzeko, merkataritza-profil inbaditzailerik sortu gabe.',
        },
      ],
      outroBefore:
        'Zure ekipoan instalatutako cookie-ak baimendu, blokeatu edo ezabatu ditzakezu zure ohiko nabigatzailearen (Chrome, Safari, Firefox edo Edge) pribatutasun-ezarpenen bidez. Politika honi buruzko edozein kontsultatarako idatzi hona: ',
      configureBtn: 'Konfiguratu cookie hobespenak',
    },
    terms: {
      heading: '4. Zerbitzu eta Erabilera Baldintzak',
      corpItems: [
        'Setmio Pro harpidetzak erreserben gaineko komisiorik gabe eta gure taldearen alta gidatuarekin kontratatzen dira.',
        'Bezero bakoitzak uneoro gordetzen du bere bazkideen datu-basearen, kontabilitate-datuen eta domeinu korporatiboaren titulartasun osoa.',
        'Konektatutako banku-pasabideek zuzenean erakunde titular bakoitzak izendatutako kontuan likidatzen dute.',
      ],
    },
  },
  login: {
    loginPageTitle: 'Erabiltzaile sarbidea — Setmio',
    forgotPageTitle: 'Pasahitza berreskuratu — Setmio',
    backHome: 'Itzuli Hasierara',
    loginTitle: 'Setmio Erabiltzaile Sarbidea',
    loginSub: 'Sartu zure erreserbetara, partida irekietara, txapelketetara eta kudeaketa-panelera',
    forgotTitle: 'Pasahitza berreskuratu',
    forgotSub: 'Sartu zure kontuko posta elektronikoa eta sarbidea berrezartzeko esteka bat bidaliko dizugu.',
    googleBtn: 'Jarraitu Google-rekin · Laster',
    googleToastTitle: 'Google',
    googleToastDesc: 'Google-rekin saioa hastea laster iritsiko da',
    emailLabel: 'Posta elektronikoa',
    emailPlaceholder: 'zure-posta@adibidea.eus',
    passwordLabel: 'Pasahitza',
    showPasswordAria: 'Erakutsi pasahitza',
    hidePasswordAria: 'Ezkutatu pasahitza',
    rememberMe: 'Gogoratu',
    forgotLink: 'Pasahitza ahaztu duzu?',
    submitLogin: 'Sartu nire kontuan',
    submittingLogin: 'Saioa hasten...',
    invalidCredsFallback: 'Autentifikazio errorea. Egiaztatu zure kredentzialak.',
    noAccount: 'Oraindik ez duzu konturik?',
    registerLink: 'Eskatu alta',
    recoveryLabel: 'Zure kontuko posta elektronikoa',
    recoverySubmit: 'Bidali berreskuratze-esteka',
    recoverySentTitle: 'Argibideak bidalita',
    recoverySentBefore: 'Kontu bat lotuta badago helbide honekin: ',
    recoverySentAfter: ', pasahitza berrezartzeko esteka duen mezu elektroniko bat jasoko duzu.',
    recoveryToastTitle: 'Eskaera bidalita',
    recoveryToastDesc: 'Helbide horrekin lotutako konturik badago, pasahitza berrezartzeko argibideak jasoko dituzu.',
    backToAccess: 'Itzuli Sarbidera',
  },
  register: {
    pageTitleTemplate: 'Erregistroa · {step}/4 urratsa — Setmio',
    stepCounterTemplate: '{step}/4 urratsa',
    backHome: 'Itzuli Hasierara',
    googleBtn: 'Jarraitu Google-rekin · Laster',
    googleToastTitle: 'Google',
    googleToastDesc: 'Google-rekin saioa hastea laster iritsiko da',
    urlPlanRefLabel: 'Kontsultatutako erreferentzia:',
    planNames: { essential: 'Esencial', pro: 'Pro 360', club: 'Club & Academia' },
    ecosystemLabel: 'Aukeratu zure ekosistema',
    ecosystemAria: 'Aukeratu ekosistema',
    proTitle: 'Setmio Pro',
    proDesc: 'Erakundeak eta profesionalak',
    playerTitle: 'Setmio Player',
    playerDesc: 'Jokalariak eta bazkideak',
    profileSelectLabel: 'Erakunde mota edo profil profesionala *',
    profileSelectPlaceholder: 'Aukeratu zure profila...',
    profileHelperText: 'Aukeratu zure kluba, eskola edo jarduera hobekien ordezkatzen duen profila inprimakia egokitzeko.',
    playerCardTitle: 'Setmio Player Kontu Pertsonala',
    playerCardDesc:
      'Erreserbatu pistak, kontsultatu zure estatistikak, aztertu zure bikoteak eta sartu zuzenean zure klubetara gune pertsonal bakarretik.',
    playerSummaryLabel: 'Setmio Player · Jokalaria eta Bazkidea',
    proUnselectedSummaryLabel: 'Setmio Pro · Profila aukeratzeke',
    profileBarPrefix: 'Profila:',
    changeBtn: 'Aldatu',
    nameLabel: 'Izen-abizenak *',
    namePlaceholder: 'Adib. Jon Etxebarria',
    emailLabel: 'Posta elektronikoa *',
    emailPlaceholder: 'zure-posta@adibidea.eus',
    phoneLabel: 'Harremanetarako telefonoa *',
    phonePlaceholder: '+34 600 123 456',
    passwordLabel: 'Pasahitza *',
    passwordPlaceholder: 'Gutxienez 6 karaktere',
    showPasswordAria: 'Erakutsi pasahitza',
    hidePasswordAria: 'Ezkutatu pasahitza',
    passStrength: {
      empty: 'Gutxienez 6 karaktere',
      short: 'Oso laburra (gutxienez 6 karaktere)',
      strong: 'Segurtasun sendoa',
      medium: 'Segurtasun ertaina',
    },
    headings: {
      1: { title: 'Aukeratu zure profila Setmion', subtitle: 'Adierazi kirol-erakunde bat kudeatzen duzun edo jokalari gisa zure espazioa bilatzen duzun.' },
      2: { title: 'Sortu zure sarbide-kontua', subtitle: 'Sartu arduradunaren edo titularraren datuak zure ingurunea aktibatzeko.' },
      3: { title: 'Konfiguratu zure profil operatiboa', subtitle: 'Doitu hasierako xehetasunak pistan egiten duzun jardueraren arabera.' },
      4: { title: 'Berretsi eta aktibatu zure ingurunea', subtitle: 'Berrikusi zure eskaeraren datuak alta osatu aurretik.' },
    },
    step3: {
      academyNameLabel: 'Akademiaren edo Eskolaren izena *',
      councilNameLabel: 'Udala edo Kirol Patronatua *',
      clubNameLabel: 'Klubaren edo Kirol Zentroaren izena *',
      clubNamePlaceholder: 'Adib. Bilbo Padel Zentroa',
      courtsLabel: 'Pista kopurua',
      courtOptionSingleTemplate: '{n} pista',
      courtOptionPlus: '12+ pista',
      cityLabel: 'Hiria *',
      cityPlaceholder: 'Adib. Bilbo',
      domoticaTitle: 'Argien eta sarbideen automatizazioa',
      domoticaDesc: 'Konektatu LED fokuen piztea eta aldi baterako PIN kodea duten sarrailak.',
      teamNameLabel: 'Taldearen izena *',
      federationNameLabel: 'Federazioaren izena *',
      organizerNameLabel: 'Zirkuituaren edo Txapelketaren izena *',
      entityPlaceholder: 'Adib. Lurralde Zirkuitua',
      categoryLabel: 'Kategoria',
      scopeLabel: 'Irismena',
      cityScopeLabel: 'Hiria / Eremua *',
      cityScopePlaceholder: 'Adib. Donostia',
      coachModeLabel: 'Lan-modalitatea',
      coachModes: ['Independentea / Autonomoa', 'Kirol Klubeko Plantillan', 'Padel Eskolako Zuzendaria'],
      coachCertLabel: 'Titulazio ofiziala',
      coachCerts: ['FEP Begirale Nazionala', 'Lurraldeko Entrenatzailea', 'Jarduera Fisikoko Zientzietan Graduatua'],
      coachExpLabel: 'Esperientzia',
      coachExps: ['1 - 3 urte', '3 - 6 urte', '6 urte baino gehiago'],
      proCircuitLabel: 'Zirkuitu nagusia',
      proCircuits: ['Premier Padel / FIP', 'FIP Tour / A1 Padel', 'Estatuko Zirkuitu Absolutua'],
      proRankingLabel: 'Kategoria / Sailkapena',
      playerLevelLabel: 'Zenbatetsitako joko-maila',
      levelLabels: {
        beginner: 'Hastapena (1.0 - 2.0)',
        intermediateLow: 'Ertain Baxua (2.5 - 3.0)',
        intermediateHigh: 'Ertain Aurreratua (3.5 - 4.0)',
        competition: 'Lehiaketa (4.5 - 5.0)',
        pro: 'Goi Lehiaketa / Pro (5.5+)',
      },
      handLabel: 'Esku nagusia',
      handRight: 'Eskuina',
      handLeft: 'Ezkertia',
      positionLabel: 'Posizioa',
      posDrive: 'Eskuina (Drive)',
      posReves: 'Ezkerra (Errebesa)',
      posBoth: 'Biak',
    },
    step4: {
      summaryTitle: 'Erregistroaren laburpena',
      pendingValue: 'Zain',
      profileLabel: 'Profila:',
      nameLabel: 'Izena:',
      emailLabel: 'Emaila:',
      phoneLabel: 'Telefonoa:',
      entityLabel: 'Erakundea:',
      cityLabel: 'Hiria:',
      whatsappOptIn: 'Jaso erreserba-baieztapenak eta abisu operatiboak WhatsApp bidez.',
      acceptPre: 'Onartzen ditut Setmioren ',
      termsLink: 'Zerbitzu Baldintzak',
      acceptMid: ' eta ',
      privacyLink: 'Pribatutasun Politika',
      acceptPost: '.',
    },
    backBtn: 'Atzera',
    continueBtn: 'Jarraitu',
    submitBtn: 'Berretsi eta aktibatu',
    submittingBtn: 'Kontua aktibatzen...',
    alreadyAccount: 'Baduzu kontua?',
    accessBtn: 'Sartu',
    warnings: {
      selectProfileTitle: 'Aukeratu zure profila',
      selectProfileDesc: 'Aukeratu Setmio Pro profila goitibeherako menuan jarraitzeko.',
      fillFieldsTitle: 'Derrigorrezko eremuak osatu gabe',
      fillFieldsDesc: 'Sartu izena, baliozko posta elektroniko bat, baliozko telefono bat eta gutxienez 6 karaktereko pasahitza.',
      entityFieldsTitle: 'Profilaren datuak falta dira',
      entityFieldsDesc: 'Adierazi zure erakundearen izena eta hiria edo eremua jarraitzeko.',
      termsTitle: 'Baldintzak onartzeke',
      termsDesc: 'Onartu zerbitzu-baldintzak eta Pribatutasun Politika jarraitzeko.',
      authErrorTitle: 'Autentifikazio Errorea',
      authErrorFallback: 'Errorea erregistroan.',
    },
    success: {
      supabaseTitle: 'Erregistroa osatuta',
      supabaseDesc: 'Kontua behar bezala sortu da. Profila lotuta.',
      playerTitle: 'Setmio Player Profila Sortuta',
      playerDescTemplate: 'Ongi etorri {name}. Kirol-fitxa aktibatuta.',
      coachTitle: 'Setmio Pro Profila Aktibatuta',
      coachDescTemplate: 'Ongi etorri {name}. {target} ingurunea prest.',
      adminTitle: 'Setmio Pro Ingurunea Aktibatuta',
      adminDescTemplate: 'Ongi etorri Setmio Pro-ra. {target} aktibatu duzu.',
    },
    proProfiles: [
      { id: 'club', title: 'Klubak', desc: 'Pistak, erreserbak, TPV, domotika eta marka zuria.' },
      { id: 'academy', title: 'Eskolak', desc: 'Taldeak, matrikulak, irakasleak eta ebaluazioak.' },
      { id: 'coach', title: 'Irakasleak', desc: 'Agenda partikularra, ikasleak, bonuak eta kobrantzak.' },
      { id: 'council', title: 'Administrazio Publikoak', desc: 'Udal-instalazioa, tasak eta erroldatuak.' },
      { id: 'federation', title: 'Federazioak', desc: 'Lizentzia ofizialak, zirkuituak, aktak eta sailkapenak.' },
      { id: 'team', title: 'Taldeak', desc: 'Plantillak, deialdiak, aktak eta lerrokatzeak.' },
      { id: 'pro_player', title: 'Jokalari Profesionala', desc: 'Zirkuitua, babesleak, clinic-ak eta marka propioa.' },
      { id: 'organizer', title: 'Ekitaldien antolatzailea', desc: 'Txapelketak, izen-emateak, koadroak eta zirkuituak.' },
    ],
  },
};
