import type { PagesCopy } from '../pagesCopy';

export const IT_PAGES: PagesCopy = {
  contact: {
    pageTitle: 'Contatti e Supporto — Setmio',
    breadcrumbCurrent: 'Contatti',
    eyebrow: 'Contatto Diretto Setmio',
    title: 'Contatta il team tecnico e commerciale di Setmio.',
    subtitle:
      'Consulenza tecnica e commerciale per club, accademie, maestri, enti pubblici, federazioni, squadre, giocatori pro e organizzatori di eventi.',
    aiHintPre:
      'Se preferisci parlare con il team, usa questo modulo in orario lavorativo. Per risposte immediate usa l’',
    aiHintStrong: 'Assistente IA',
    aiHintPost: ' nell’intestazione.',
    writeEmail: 'Scrivi email',
    channels: {
      sales: {
        title: 'Commerciale e Demo',
        desc: 'Presentazioni personalizzate in base al profilo, ai moduli attivi e al numero di campi.',
      },
      support: {
        title: 'Supporto Tecnico e Campi',
        desc: 'Domande su quadri elettrici, controllo luci LED, accessi con PIN e pagamenti.',
      },
      partners: {
        title: 'Settore Pubblico e Federazioni',
        desc: 'Relazioni tecniche, bandi comunali e convenzioni federali multi-sede.',
      },
    },
    form: {
      eyebrow: 'Modulo di Contatto',
      title: 'Raccontaci cosa serve alla tua struttura',
      successTitle: 'Richiesta ricevuta correttamente',
      successDesc: 'Un nostro specialista esaminerà i dati e ti risponderà in orario lavorativo.',
      toastTitle: 'Richiesta inviata',
      toastDesc: 'Il nostro team verificherà i dati della tua organizzazione e ti contatterà.',
      errEmail: 'Inserisci un indirizzo email valido.',
      errPhone: 'Inserisci un numero di telefono valido.',
      errEntity: 'Seleziona il profilo della tua struttura.',
      errRgpd: 'Accetta l’informativa sulla privacy per inviare la richiesta.',
      nameLabel: 'Nome e cognome *',
      namePlaceholder: 'es. Marco Bellini',
      emailLabel: 'Indirizzo email *',
      emailPlaceholder: 'contatto@tuocircolo.it',
      phoneLabel: 'Telefono / WhatsApp *',
      phonePlaceholder: '+39 340 123 4567',
      entityLabel: 'Profilo struttura *',
      entityPlaceholder: 'Seleziona il tuo profilo',
      entityOptions: {
        club: 'Circolo padel / centro sportivo',
        school: 'Accademia o scuola',
        coach: 'Maestro o istruttore',
        council: 'Ente pubblico / comune',
        federation: 'Federazione territoriale o nazionale',
        team: 'Squadra indipendente o di lega',
        pro: 'Giocatore professionista',
        events: 'Organizzatore di eventi',
      },
      courtsLabel: 'Campi, sedi o numero tesserati',
      courtsPlaceholder: 'es. 6 campi o 120 allievi',
      messageLabel: 'Messaggio *',
      messagePlaceholder: 'Indicaci obiettivi, tempistiche o domande su moduli, attivazione e domotica...',
      rgpdPre: 'Accetto il trattamento dei dati di contatto secondo le ',
      rgpdNotice: 'Note Legali',
      rgpdMid: ' e l’',
      rgpdPrivacy: 'Informativa sulla Privacy',
      rgpdPost: ' di Setmio.',
      submitting: 'Invio in corso...',
      submit: 'Invia richiesta',
    },
    guarantees: {
      title: 'Garanzie operative Setmio',
      items: [
        'Configurazione guidata e migrazione assistita senza fermare il tuo centro.',
        'Zero commissioni per prenotazione e nessuna trattenuta sugli incassi.',
        'Hosting nell’Unione Europea conforme al GDPR.',
        'Supporto tecnico diretto dedicato al tuo team.',
      ],
    },
    phoneBlock: {
      eyebrow: 'Assistenza telefonica diretta',
      desc: 'Preferisci chiarire dubbi su implementazione, piani, tariffe o domotica al telefono? Parla direttamente con il nostro team tecnico.',
    },
    faq: {
      eyebrow: 'Domande Frequenti',
      title: 'Dubbi comuni prima di iniziare',
      items: [
        {
          q: 'Come funziona l’abbonamento e cosa include la configurazione iniziale?',
          a: 'Costo di attivazione una tantum su preventivo in base al progetto. Include configurazione campi, listini, dominio personalizzato sicuro, pagamenti diretti e importazione ordinata dei soci.',
        },
        {
          q: 'Come avviene la migrazione dati dal nostro gestionale attuale?',
          a: 'Durante l’avvio guidato, il nostro team tecnico importa anagrafica soci, crediti wallet, gruppi scuola e prenotazioni future senza bloccare l’operatività del circolo.',
        },
        {
          q: 'Cosa serve per installare luci automatiche e serrature con PIN?',
          a: 'Forniamo lo schema elettrico per il controllo LED automatico e le serrature compatibili. Un elettricista abilitato esegue il collegamento nel quadro senza opere murarie.',
        },
        {
          q: 'Ci sono commissioni sulle prenotazioni o sui pagamenti divisi?',
          a: 'No. Setmio prevede un canone fisso mensile o annuale dopo l’attivazione iniziale. Il 100% degli incassi arriva direttamente sul conto corrente della tua organizzazione.',
        },
        {
          q: 'Comuni, federazioni, maestri o giocatori pro possono attivare Setmio?',
          a: 'Sì. Offriamo piani dedicati a maestri, squadre e giocatori pro, oltre a configurazioni complete per circoli, accademie e soluzioni su misura per enti pubblici e federazioni.',
        },
        {
          q: 'Come protegge Setmio il rapporto diretto con i nostri soci?',
          a: 'Sito web e app installabile operano sotto il tuo marchio e dominio personale. Setmio non mostra mai circoli concorrenti né dirotta traffico verso terzi.',
        },
      ],
    },
  },
  demos: {
    pageTitle: 'Ambienti Demo Interattivi — Setmio',
    breadcrumbCurrent: 'Demo',
    eyebrow: 'Setmio Pro · Ambienti Interattivi',
    title: 'Esplora ogni profilo Setmio dal vivo.',
    subtitle:
      'Scegli un account demo per provare tabellone, portale white-label e permessi reali di ogni ruolo prima di richiedere l’attivazione.',
    filterAria: 'Filtra ambienti dimostrativi',
    filters: {
      all: 'Tutte le demo',
      business: 'Club, Eventi e Pro',
      player: 'Setmio Player',
    },
    entryLabel: 'Accesso principale',
    setmioLabel: 'Brand Setmio',
    whiteLabelClubLabel: 'White-label del club',
    whiteLabelLabel: 'White-label',
    circuitLabel: 'Circuito',
    scopeLabel: 'Ambito',
    playerAppLabel: 'App Setmio',
    envLabel: 'Ambiente',
    cards: {
      club: {
        tag: 'Circolo sportivo',
        title: 'Amministratore Club',
        desc: 'Gestione completa del club con tabellone multi-sede, prenotazioni, cassa POS, domotica e app del circolo.',
        person: 'Mateo Varela · Amministratore',
        setmioRoles: 'Amministratore, Reception e Maestro',
        whiteLabelRoles: 'Giocatore del club',
        cta: 'Apri Demo Club',
      },
      academy: {
        tag: 'Accademia e scuola',
        title: 'Accademia / Scuola',
        desc: 'Gestione scuola per livelli, staff maestri, corsi, iscrizioni e valutazioni allievi.',
        person: 'Iago Barreiro · Direttore della scuola',
        setmioRoles: 'Amministrazione scuola',
        whiteLabelRoles: 'Allievo',
        cta: 'Apri Demo Accademia',
      },
      coach: {
        tag: 'Maestro indipendente',
        title: 'Maestro Indipendente',
        desc: 'Agenda personale, pacchetti lezioni, scheda tecnica e incassi diretti del maestro.',
        person: 'Carlos Varela · Maestro Pro',
        setmioRoles: 'Pannello Maestro e Giocatore',
        whiteLabelRoles: 'Allievo',
        ownSub: 'Personale',
        cta: 'Apri Demo Maestro',
      },
      proAthlete: {
        tag: 'Atleta Pro',
        title: 'Atleta Professionista',
        desc: 'Calendario tornei, accordi sponsor, esibizioni e brand personale.',
        person: 'Martín Sánchez · Atleta Pro',
        setmioRoles: 'Atleta professionista',
        circuitVal: 'Premier Padel / FIP',
        cta: 'Apri Demo Atleta Pro',
      },
      organizer: {
        tag: 'Organizzatore',
        title: 'Organizzatore di Eventi',
        desc: 'Tornei, leghe multi-sede, tabelloni automatici, classifiche e sponsor di circuito.',
        person: 'Nacho Castro · Organizzatore',
        setmioRoles: 'Organizzatore di eventi',
        scopeVal: 'Tornei, Leghe e Sedi',
        cta: 'Apri Demo Organizzatore',
      },
      player: {
        tag: 'App B2C',
        title: 'Setmio Player',
        desc: 'App giocatore con statistiche, analisi coppie, assistente IA e accesso multi-club.',
        person: 'Carlos Méndez · Giocatore',
        appVal: 'Setmio Player',
        envVal: 'Multi-club, senza brand terzi',
        cta: 'Apri Setmio Player',
      },
    },
    footerNote:
      'Ogni demo si apre dal profilo principale e ti consente di cambiare tra i ruoli propri di quell’ambiente senza perdere la sessione.',
    ctaBanner: {
      eyebrow: 'Setmio Pro · Piani con attivazione guidata',
      title: 'Pronto ad attivare Setmio con il tuo brand?',
      subtitle:
        'Avvia la registrazione della tua organizzazione con installazione assistita, migrazione dati e piani senza commissioni per prenotazione.',
      secondaryLabel: 'Consulta prezzi e piani',
    },
  },
  blog: {
    pageTitleList: 'Blog e Guide Operative — Setmio',
    pageTitleNotFound: 'Articolo non trovato — Blog Setmio',
    pageTitleSuffix: ' — Blog Setmio',
    breadcrumbCurrent: 'Blog',
    listEyebrow: 'Pubblicazioni Setmio',
    listTitle: 'Guide operative e criteri di gestione per il padel.',
    listSubtitle:
      'Analisi pratiche su automazione campi, strategia white-label, scuole, squadre e redditività.',
    searchLabel: 'Cerca pubblicazioni',
    searchPlaceholder: 'Cerca articolo o tema...',
    searchBtn: 'Cerca',
    clearSearchAria: 'Pulisci ricerca',
    filterAria: 'Filtra articoli per categoria',
    categories: {
      all: 'Tutti',
      domotica: 'Tecnologia e Luci',
      gestion: 'Gestione Club',
      finanzas: 'Occupazione e Prezzi',
      escuelas: 'Scuole e Tornei',
    },
    noResultsTitle: 'Nessuna pubblicazione corrisponde alla ricerca.',
    noResultsDesc: 'Prova con un altro termine o reimposta il filtro per consultare tutte le guide disponibili.',
    noResultsReset: 'Reimposta filtri',
    readMore: 'Leggi',
    readingTimeShort: 'min',
    readingTimeFull: 'min di lettura',
    shareBtn: 'Condividi',
    shareCopiedTitle: 'Link copiato',
    shareCopiedDescTemplate: 'Link di "{title}" copiato negli appunti.',
    backToList: 'Torna a tutte le pubblicazioni',
    relatedTitle: 'Articoli correlati',
    viewAll: 'Vedi tutto il blog',
    prevArticleAria: 'Articolo precedente',
    nextArticleAria: 'Articolo successivo',
    carouselAria: 'Carosello articoli correlati',
    carouselDotAriaTemplate: 'Vai alla posizione {idx} di {total}',
    notFound: {
      breadcrumb: 'Articolo non trovato',
      eyebrow: 'Errore 404 · Pubblicazione non disponibile',
      title: 'Non abbiamo trovato l’articolo richiesto.',
      descBefore: 'L’indirizzo ',
      descAfter: ' non corrisponde ad alcuna guida attualmente pubblicata.',
      viewAllBtn: 'Vedi tutte le pubblicazioni',
      homeBtn: 'Torna alla Home',
    },
    ctaBanner: {
      eyebrow: 'Setmio Pro · Abbonamento modulare con attivazione guidata',
      title: 'Porta queste best practice nella tua struttura',
      subtitle:
        'Configuriamo la tua piattaforma su dominio dedicato con avvio assistito, migrazione iniziale e zero commissioni per campo.',
      secondaryLabel: 'Esplora demo',
    },
    posts: {
      'corp-blog-1': {
        category: 'Tecnologia e Luci',
        title: 'Automazione campi e luci: ridurre i costi energetici ed estendere gli orari senza presidio',
        summary:
          'Illuminare campi vuoti e consegnare chiavi a mano penalizza le fasce meno affollate: ecco come operano quadri connessi e serrature con PIN temporaneo.',
        author: 'Team Tecnico Setmio',
        content: `L’automazione di illuminazione e controllo accessi rappresenta oggi una delle leve più efficaci per aumentare i margini di un circolo padel.

Affidarsi alla presenza fissa in reception per gestire interruttori manuali e chiavi fisiche genera costi fissi elevati e sprechi elettrici quando i campi restano accesi senza giocatori.

### 1. Controllo automatico delle luci in campo

Attraverso il modulo collegato al quadro elettrico di ciascun campo:

- **Accensione programmata di cortesia:** I fari LED si accendono automaticamente 5 minuti prima dell’inizio partita.
- **Spegnimento ritardato di sicurezza:** Le luci restano attive 10 minuti dopo la fine del turno per raccogliere l’attrezzatura in sicurezza.
- **Continuità garantita anche offline:** Gli orari sono salvati in memoria locale per funzionare anche in caso di brevi interruzioni di rete.

### 2. Accesso autonomo con serrature elettroniche

Tastierini esterni e serrature smart eliminano le chiavi fisiche:

- **PIN univoco per prenotazione:** Alla conferma da web o app socio, Setmio genera un PIN a 4 cifre seguito dal cancelletto (#).
- **Finestra oraria rigorosa:** Il codice apre la porta del campo da 10 minuti prima fino a 10 minuti dopo il turno prenotato.
- **Registro accessi in tempo reale:** Ogni ingresso è tracciato nello storico del pannello Setmio Pro.

### 3. Impatto operativo quotidiano

Automatizzare luci e serrature elimina i consumi a vuoto e permette di aprire fasce mattutine presto o serali tardi senza ampliare i turni di reception.`,
      },
      'corp-blog-2': {
        category: 'Gestione Club',
        title: 'White-Label nel Padel: perché i circoli leader scelgono la propria App e web nativa',
        summary:
          'Quando il giocatore prenota fuori dal tuo canale vede i club vicini: cosa cambia operando con dominio proprio e app installabile senza intermediari.',
        author: 'Redazione Setmio',
        content: `Per anni molti centri sportivi si sono affidati a marketplace esterni per gestire le prenotazioni. Oggi i gestori più avanzati sanno che questo modello indebolisce il brand e spezza il legame diretto con i soci.

### 1. Il limite dei portali aggregatori

Quando un socio prenota tramite un’app generica, la piattaforma mostra disponibilità e offerte dei circoli concorrenti nella stessa città. Il club paga commissioni ricorrenti su clienti già propri.

### 2. I vantaggi del White-Label Setmio Pro

Con Setmio ogni circolo ottiene un ecosistema digitale 100% personalizzato:

- **Dominio proprio in HTTPS:** Esempio: *prenota.tuocircolopadel.it*.
- **Palette colori e stemma ufficiale:** L’interfaccia riflette interamente l’identità del centro.
- **App installabile su smartphone:** L’icona del circolo sulla schermata home del giocatore senza filtri di store esterni.
- **Zero commissioni sulle prenotazioni:** Il 100% degli incassi di campi, lezioni e tornei confluisce direttamente sul conto del club.

### 3. Maggiore fidelizzazione sul tuo canale

Riunendo prenotazioni, scuola, partite aperte e shop sotto il marchio del circolo, i giocatori tornano direttamente da te.`,
      },
      'corp-blog-3': {
        category: 'Occupazione e Prezzi',
        title: 'Pricing dinamico e monetizzazione delle ore di morbida per massimizzare l’occupazione',
        summary:
          'Le mattine infrasettimanali determinano gran parte del margine annuo: tariffe per fascia oraria, borsellino bonus e match aperti stimolano la domanda.',
        author: 'Team Prodotto Setmio',
        content: `La vera sfida gestionale di un club di padel non è riempire i campi tra le 18:00 e le 22:00, ma rendere redditizie le mattine e i primi pomeriggi dal lunedì al venerdì.

### 1. Listini orari automatici (Peak vs. Off-Peak)

Il motore tabellone di Setmio gestisce tariffe differenziate per fascia:

- **Tariffa Off-Peak:** Prezzi incentivanti per smart worker, pensionati e studenti prima delle 17:00.
- **Tariffa Peak:** Tariffazione standard o premium nelle fasce serali e del weekend ad alta richiesta.

### 2. Borsellino club con ricarica premiante

Il credito interno consolida la cassa del circolo:

- **Bonus dedicato alle fasce di morbida:** Premia le ricariche utilizzabili nelle ore diurne meno affollate.
- **Quota divisa tra i 4 giocatori:** Ogni giocatore paga la propria parte prima di entrare in campo, azzerando i contanti in segreteria.

### 3. Partite aperte Play! per completare i turni

Quando mancano 1 o 2 giocatori, il sistema avvisa i profili di pari livello via WhatsApp o notifica push per riempire subito il campo.`,
      },
      'corp-blog-4': {
        category: 'Scuole e Tornei',
        title: 'Gestione integrata di scuole e tornei: ridurre il carico amministrativo manuale',
        summary:
          'Fogli sparsi e chat multiple moltiplicano gli errori a ogni trimestre; riunire livelli, addebiti SEPA e tabelloni in un unico flusso fa risparmiare ore ogni settimana.',
        author: 'Area Formazione Setmio',
        content: `Coordinare una scuola padel con decine di gruppi e organizzare tornei del fine settimana diventa presto complesso quando tutto poggia su fogli Excel e chat WhatsApp disordinate.

### 1. Modulo Scuola e Accademie

Setmio Pro automatizza l’intero ciclo formativo:

- **Suddivisione per livello ed età:** Gruppi omogenei assegnati con precisione a campi e maestri.
- **Quadro docenti visivo:** Pianificazione chiara senza sovrapposizioni di orari o campi.
- **Addebiti bancari SEPA automatici:** Incasso mensile regolare senza gestione manuale delle ricevute.

### 2. Competizioni, Leghe e Tornei

Gestisci eventi sportivi in modo rapido e professionale:

- **Iscrizione e pagamento online per coppia:** Chiusura automatica al raggiungimento dei posti disponibili.
- **Generazione automatica dei tabelloni:** Gironi, tabellone principale e consolazione.
- **Risultati live su smartphone:** I giocatori consultano orari, campo e classifica in tempo reale.`,
      },
    },
  },
  legal: {
    pageTitle: 'Informazioni Legali e Privacy — Setmio',
    breadcrumbCurrent: 'Informazioni Legali',
    backLabel: 'Torna alla home',
    eyebrow: 'Trasparenza e Conformità',
    title: 'Informazioni Legali e Protezione Dati',
    entityAddressCorp: 'Spagna · Unione Europea',
    tabAria: 'Sezioni legali',
    tabs: {
      all: 'Documento completo',
      notice: 'Note legali',
      privacy: 'Privacy e GDPR',
      cookies: 'Cookie Policy',
      terms: 'Condizioni di servizio',
    },
    notice: {
      heading: '1. Note Legali e Identificazione',
      p1Before:
        'In conformità agli obblighi informativi europei e all’articolo 10 della Legge 34/2002 (LSSI-CE), si informa che questo portale è gestito da ',
      p1Mid: ', operante nell’ambito ',
      p1Email: ' con email di contatto ',
      p2Before: 'L’infrastruttura tecnologica cloud white-label è fornita da ',
      p2After: ' con rigoroso isolamento dei dati per organizzazione.',
      marianoIntro: 'Dati identificativi completi della società titolare (in attesa di inserimento definitivo):',
      labelHolder: 'Titolare / Ragione sociale:',
      labelAddress: 'Sede legale:',
      labelTaxId: 'Codice Fiscale / P.IVA (CIF/NIF):',
      labelRegistry: 'Dati di registro:',
    },
    privacy: {
      heading: '2. Privacy e Protezione dei Dati (GDPR)',
      p1: 'Ai sensi del Regolamento (UE) 2016/679 (GDPR), i dati personali forniti tramite moduli o prenotazioni vengono trattati esclusivamente per erogare i servizi richiesti e rispondere a richieste tecniche o commerciali.',
      p2Before:
        'I dati sono ospitati su infrastruttura situata nell’Unione Europea con cifratura in transito e a riposo. Puoi esercitare i diritti di accesso, rettifica o cancellazione scrivendo a ',
    },
    cookies: {
      heading: '3. Cookie Policy',
      intro:
        'I cookie e gli equivalenti sistemi di archiviazione del browser sono piccoli file che consentono alla piattaforma di memorizzare informazioni tecniche essenziali per una navigazione sicura e coerente.',
      items: [
        {
          title: 'Cookie tecnici e di sessione:',
          desc: 'strettamente necessari per gestire autenticazione sicura, protezione dei moduli e continuità di navigazione.',
        },
        {
          title: 'Archiviazione preferenze:',
          desc: 'conserva le scelte esplicite dell’utente come tema chiaro/scuro, lingua o filtri di visualizzazione.',
        },
        {
          title: 'Misurazione e analisi:',
          desc: 'laddove applicabile, fornisce statistiche aggregate sulle prestazioni per individuare anomalie e migliorare l’usabilità senza profilazione pubblicitaria invasiva.',
        },
      ],
      outroBefore:
        'Puoi consentire, bloccare o eliminare i cookie dalle impostazioni del tuo browser (Chrome, Safari, Firefox o Edge). Per qualsiasi domanda su questa informativa scrivi a ',
      configureBtn: 'Configura preferenze cookie',
    },
    terms: {
      heading: '4. Condizioni di Servizio e Utilizzo',
      corpItems: [
        'Gli abbonamenti Setmio Pro non prevedono commissioni sulle prenotazioni e includono attivazione guidata dal nostro team.',
        'Ogni cliente mantiene in ogni momento la piena titolarità del proprio database soci, dei dati contabili e del dominio aziendale.',
        'I gateway bancari collegati liquidano direttamente sul conto designato da ciascuna organizzazione titolare.',
      ],
    },
  },
  login: {
    loginPageTitle: 'Accesso utenti — Setmio',
    forgotPageTitle: 'Recupera password — Setmio',
    backHome: 'Torna alla Home',
    loginTitle: 'Accesso Utenti Setmio',
    loginSub: 'Accedi a prenotazioni, partite aperte, tornei e pannello di gestione',
    forgotTitle: 'Recupera password',
    forgotSub: 'Inserisci l’email del tuo account e ti invieremo un link per reimpostare l’accesso.',
    googleBtn: 'Continua con Google · Prossimamente',
    googleToastTitle: 'Google',
    googleToastDesc: 'L’accesso con Google sarà disponibile a breve',
    emailLabel: 'Indirizzo email',
    emailPlaceholder: 'tuo-nome@esempio.it',
    passwordLabel: 'Password',
    showPasswordAria: 'Mostra password',
    hidePasswordAria: 'Nascondi password',
    rememberMe: 'Ricordami',
    forgotLink: 'Password dimenticata?',
    submitLogin: 'Accedi al mio Account',
    submittingLogin: 'Accesso in corso...',
    invalidCredsFallback: 'Autenticazione non riuscita. Verifica le credenziali.',
    noAccount: 'Non hai ancora un account?',
    registerLink: 'Richiedi attivazione',
    recoveryLabel: 'Email del tuo account',
    recoverySubmit: 'Invia link di recupero',
    recoverySentTitle: 'Istruzioni inviate',
    recoverySentBefore: 'Se esiste un account associato a ',
    recoverySentAfter: ', riceverai un’email con il link per reimpostare la password.',
    recoveryToastTitle: 'Richiesta inviata',
    recoveryToastDesc: 'Se esiste un account collegato a questa email, riceverai le istruzioni per reimpostare la password.',
    backToAccess: 'Torna ad Accesso',
  },
  register: {
    pageTitleTemplate: 'Registrazione · Passo {step} di 4 — Setmio',
    stepCounterTemplate: 'Passo {step} di 4',
    backHome: 'Torna alla Home',
    googleBtn: 'Continua con Google · Prossimamente',
    googleToastTitle: 'Google',
    googleToastDesc: 'L’accesso con Google sarà disponibile a breve',
    urlPlanRefLabel: 'Piano selezionato:',
    planNames: { essential: 'Esencial', pro: 'Pro 360', club: 'Club & Academia' },
    ecosystemLabel: 'Scegli il tuo ecosistema',
    ecosystemAria: 'Seleziona ecosistema',
    proTitle: 'Setmio Pro',
    proDesc: 'Organizzazioni e professionisti',
    playerTitle: 'Setmio Player',
    playerDesc: 'Giocatori e soci',
    profileSelectLabel: 'Tipo di ente o profilo professionale *',
    profileSelectPlaceholder: 'Seleziona il tuo profilo...',
    profileHelperText: 'Scegli il profilo più adatto al tuo circolo, accademia o attività per personalizzare il modulo.',
    playerCardTitle: 'Account Personale Setmio Player',
    playerCardDesc:
      'Prenota campi, consulta le tue statistiche, analizza i compagni e accedi direttamente ai tuoi circoli in un unico spazio personale.',
    playerSummaryLabel: 'Setmio Player · Giocatore e Socio',
    proUnselectedSummaryLabel: 'Setmio Pro · Profilo da selezionare',
    profileBarPrefix: 'Profilo:',
    changeBtn: 'Cambia',
    nameLabel: 'Nome e cognome *',
    namePlaceholder: 'Es. Marco Bellini',
    emailLabel: 'Indirizzo email *',
    emailPlaceholder: 'tuo-nome@esempio.it',
    phoneLabel: 'Telefono di contatto *',
    phonePlaceholder: '+39 340 123 4567',
    passwordLabel: 'Password *',
    passwordPlaceholder: 'Minimo 6 caratteri',
    showPasswordAria: 'Mostra password',
    hidePasswordAria: 'Nascondi password',
    passStrength: {
      empty: 'Minimo 6 caratteri',
      short: 'Troppo corta (minimo 6 caratteri)',
      strong: 'Sicurezza elevata',
      medium: 'Sicurezza media',
    },
    headings: {
      1: { title: 'Scegli il tuo profilo su Setmio', subtitle: 'Indica se gestisci una struttura sportiva o desideri il tuo spazio da giocatore.' },
      2: { title: 'Crea il tuo account di accesso', subtitle: 'Inserisci i dati del responsabile o titolare per attivare il tuo ambiente.' },
      3: { title: 'Configura il profilo operativo', subtitle: 'Imposta i dettagli iniziali in base alla tua attività in campo.' },
      4: { title: 'Conferma e attiva il tuo spazio', subtitle: 'Verifica il riepilogo della richiesta prima di completare la registrazione.' },
    },
    step3: {
      academyNameLabel: 'Nome dell’Accademia o Scuola *',
      councilNameLabel: 'Comune o Ente Sportivo *',
      clubNameLabel: 'Nome del Circolo o Centro Sportivo *',
      clubNamePlaceholder: 'Es. Padel Club Milano Nord',
      courtsLabel: 'Numero di campi',
      courtOptionSingleTemplate: '{n} campi',
      courtOptionPlus: '12+ campi',
      cityLabel: 'Città *',
      cityPlaceholder: 'Es. Milano',
      domoticaTitle: 'Automazione luci e accessi',
      domoticaDesc: 'Collega accensione fari LED e serrature elettroniche con PIN temporaneo.',
      teamNameLabel: 'Nome della Squadra *',
      federationNameLabel: 'Nome della Federazione *',
      organizerNameLabel: 'Nome del Circuito o Torneo *',
      entityPlaceholder: 'Es. Circuito Regionale',
      categoryLabel: 'Categoria',
      scopeLabel: 'Ambito',
      cityScopeLabel: 'Città / Area *',
      cityScopePlaceholder: 'Es. Roma',
      coachModeLabel: 'Modalità di lavoro',
      coachModes: ['Autonomo / Libero Professionista', 'In Staff di Circolo Sportivo', 'Direttore di Scuola Padel'],
      coachCertLabel: 'Qualifica ufficiale',
      coachCerts: ['Istruttore Nazionale', 'Maestro Regionale', 'Laureato in Scienze Motorie'],
      coachExpLabel: 'Esperienza',
      coachExps: ['1 - 3 anni', '3 - 6 anni', 'Oltre 6 anni'],
      proCircuitLabel: 'Circuito principale',
      proCircuits: ['Premier Padel / FIP', 'FIP Tour / A1 Padel', 'Circuito Nazionale Assoluto'],
      proRankingLabel: 'Categoria / Classifica',
      playerLevelLabel: 'Livello di gioco stimato',
      levelLabels: {
        beginner: 'Principiante (1.0 - 2.0)',
        intermediateLow: 'Intermedio Base (2.5 - 3.0)',
        intermediateHigh: 'Intermedio Avanzato (3.5 - 4.0)',
        competition: 'Agonistico (4.5 - 5.0)',
        pro: 'Alta Competizione / Pro (5.5+)',
      },
      handLabel: 'Mano preferita',
      handRight: 'Destro',
      handLeft: 'Mancino',
      positionLabel: 'Posizione',
      posDrive: 'Destra (Drive)',
      posReves: 'Sinistra (Rovescio)',
      posBoth: 'Entrambe',
    },
    step4: {
      summaryTitle: 'Riepilogo registrazione',
      pendingValue: 'In attesa',
      profileLabel: 'Profilo:',
      nameLabel: 'Nome:',
      emailLabel: 'Email:',
      phoneLabel: 'Telefono:',
      entityLabel: 'Struttura:',
      cityLabel: 'Città:',
      whatsappOptIn: 'Ricevi conferme di prenotazione e avvisi operativi su WhatsApp.',
      acceptPre: 'Accetto le ',
      termsLink: 'Condizioni di Servizio',
      acceptMid: ' e l’',
      privacyLink: 'Informativa sulla Privacy',
      acceptPost: ' di Setmio.',
    },
    backBtn: 'Indietro',
    continueBtn: 'Continua',
    submitBtn: 'Conferma e attiva account',
    submittingBtn: 'Attivazione in corso...',
    alreadyAccount: 'Hai già un account?',
    accessBtn: 'Accedi',
    warnings: {
      selectProfileTitle: 'Seleziona il profilo',
      selectProfileDesc: 'Scegli il profilo Setmio Pro dal menu per continuare.',
      fillFieldsTitle: 'Campi obbligatori incompleti',
      fillFieldsDesc: 'Inserisci nome, un’email valida, un numero valido e una password di almeno 6 caratteri.',
      entityFieldsTitle: 'Dati mancanti',
      entityFieldsDesc: 'Indica nome e città o ambito della tua struttura per continuare.',
      termsTitle: 'Consensi mancanti',
      termsDesc: 'Accetta i termini di servizio e l’Informativa sulla Privacy per continuare.',
      authErrorTitle: 'Errore di Autenticazione',
      authErrorFallback: 'Registrazione non riuscita.',
    },
    success: {
      supabaseTitle: 'Registrazione completata',
      supabaseDesc: 'Account creato con successo. Profilo associato.',
      playerTitle: 'Profilo Setmio Player Creato',
      playerDescTemplate: 'Benvenuto {name}. Scheda giocatore attivata.',
      coachTitle: 'Profilo Setmio Pro Attivato',
      coachDescTemplate: 'Benvenuto {name}. Ambiente {target} pronto.',
      adminTitle: 'Ambiente Setmio Pro Attivato',
      adminDescTemplate: 'Benvenuto in Setmio Pro. Hai attivato {target}.',
    },
    proProfiles: [
      { id: 'club', title: 'Circoli e Club', desc: 'Campi, prenotazioni, cassa POS, domotica e white-label.' },
      { id: 'academy', title: 'Scuole e Accademie', desc: 'Gruppi, iscrizioni, maestri e valutazioni.' },
      { id: 'coach', title: 'Maestri e Coach', desc: 'Agenda personale, allievi, pacchetti e incassi.' },
      { id: 'council', title: 'Enti Pubblici', desc: 'Impianto comunale, tariffe pubbliche e residenti.' },
      { id: 'federation', title: 'Federazioni', desc: 'Tessere ufficiali, circuiti, referti e classifiche.' },
      { id: 'team', title: 'Squadre', desc: 'Rose, convocazioni, referti e formazioni.' },
      { id: 'pro_player', title: 'Giocatore Professionista', desc: 'Circuito, sponsor, clinic e brand personale.' },
      { id: 'organizer', title: 'Organizzatore di eventi', desc: 'Tornei, iscrizioni, tabelloni e circuiti.' },
    ],
  },
};
