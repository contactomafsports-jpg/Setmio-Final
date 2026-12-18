import type { PagesCopy } from '../pagesCopy';

export const DE_PAGES: PagesCopy = {
  contact: {
    pageTitle: 'Kontakt & Support — Setmio',
    breadcrumbCurrent: 'Kontakt',
    eyebrow: 'Setmio Direktkontakt',
    title: 'Kontaktieren Sie das Technik- und Vertriebsteam von Setmio.',
    subtitle:
      'Technische und kaufmännische Beratung für Clubs, Akademien, Trainer, Kommunen, Verbände, Teams, Profispieler und Veranstalter.',
    aiHintPre:
      'Nutzen Sie dieses Formular während der Geschäftszeiten. Für Sofortantworten öffnen Sie den ',
    aiHintStrong: 'KI-Assistenten',
    aiHintPost: ' in der Kopfzeile.',
    writeEmail: 'E-Mail schreiben',
    channels: {
      sales: {
        title: 'Vertrieb & Live-Demos',
        desc: 'Individuelle Präsentationen passend zu Ihrem Profil, aktiven Modulen und Court-Anzahl.',
      },
      support: {
        title: 'Technik & Court-Steuerung',
        desc: 'Fragen zu Schaltschränken, LED-Steuerung, PIN-Schlössern und Zahlungsanbietern.',
      },
      partners: {
        title: 'Öffentlicher Sektor & Verbände',
        desc: 'Technische Unterlagen, kommunale Ausschreibungen und Verbandsverträge.',
      },
    },
    form: {
      eyebrow: 'Kontaktformular',
      title: 'Schildern Sie uns Ihren Bedarf',
      successTitle: 'Anfrage erfolgreich empfangen',
      successDesc: 'Ein Spezialist prüft Ihre Angaben und meldet sich zu Geschäftszeiten.',
      toastTitle: 'Anfrage gesendet',
      toastDesc: 'Unser Team prüft die Daten Ihrer Organisation und meldet sich in Kürze.',
      errEmail: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.',
      errPhone: 'Bitte geben Sie eine gültige Telefonnummer ein.',
      errEntity: 'Bitte wählen Sie Ihr Organisationsprofil.',
      errRgpd: 'Bitte akzeptieren Sie die Datenschutzerklärung, um die Anfrage zu senden.',
      nameLabel: 'Vollständiger Name *',
      namePlaceholder: 'z. B. Lukas Weber',
      emailLabel: 'E-Mail-Adresse *',
      emailPlaceholder: 'kontakt@ihrclub.de',
      phoneLabel: 'Telefon / WhatsApp *',
      phonePlaceholder: '+49 170 1234567',
      entityLabel: 'Organisationsprofil *',
      entityPlaceholder: 'Profil wählen',
      entityOptions: {
        club: 'Padel-Club / Sportanlage',
        school: 'Akademie oder Trainingsschule',
        coach: 'Trainer oder Coach',
        council: 'Kommune / öffentliche Verwaltung',
        federation: 'Regional- oder Landesverband',
        team: 'Eigenständiges oder Liga-Team',
        pro: 'Profispieler',
        events: 'Event-Veranstalter',
      },
      courtsLabel: 'Plätze, Standorte oder Teamgröße',
      courtsPlaceholder: 'z. B. 6 Plätze oder 120 Schüler',
      messageLabel: 'Nachricht *',
      messagePlaceholder: 'Teilen Sie uns Ihre Ziele, Ihren Zeitplan oder Fragen zu Modulen, Einrichtung und Automation mit...',
      rgpdPre: 'Ich stimme der Verarbeitung meiner Kontaktdaten gemäß dem ',
      rgpdNotice: 'Impressum',
      rgpdMid: ' und der ',
      rgpdPrivacy: 'Datenschutzerklärung',
      rgpdPost: ' von Setmio zu.',
      submitting: 'Wird gesendet...',
      submit: 'Anfrage senden',
    },
    guarantees: {
      title: 'Setmio Betriebsgarantien',
      items: [
        'Begleitete Einrichtung und Datenmigration ohne Betriebsunterbrechung.',
        'Keine Buchungsprovisionen und keine Einbehalte auf Auszahlungen.',
        'EU-Hosting vollständig DSGVO-konform.',
        'Direkter technischer Support für Ihr Team.',
      ],
    },
    phoneBlock: {
      eyebrow: 'Direkter Telefonsupport',
      desc: 'Möchten Sie Einführung, Tarife oder Court-Automation lieber telefonisch besprechen? Sprechen Sie direkt mit unserem Technik-Team.',
    },
    faq: {
      eyebrow: 'Häufige Fragen',
      title: 'Typische Fragen vor dem Start',
      items: [
        {
          q: 'Wie funktioniert das Abonnement und was beinhaltet die Ersteinrichtung?',
          a: 'Einmalige Einrichtungsgebühr auf Anfrage passend zu Ihrem Projekt. Enthalten sind Platzkonfiguration, Preisregeln, Ihre sichere Wunschdomain, Direktzahlung und strukturierter Mitgliederimport.',
        },
        {
          q: 'Wie läuft die Datenmigration aus unserer bisherigen Software?',
          a: 'Während des begleiteten Onboardings übernimmt unser Technik-Team Mitgliederstamm, Guthaben, Trainingsgruppen und künftige Buchungen ohne Ausfallzeit im Tagesbetrieb.',
        },
        {
          q: 'Was ist für automatische Beleuchtung und PIN-Schlösser erforderlich?',
          a: 'Wir erstellen den Schaltplan für LED-Steuerung und kompatible Elektronikschlösser. Ein zugelassener Elektriker schließt das Modul direkt im Verteiler ohne Baumaßnahmen an.',
        },
        {
          q: 'Fallen Provisionen auf Buchungen oder geteilte Zahlungen an?',
          a: 'Nein. Setmio arbeitet nach der Einrichtung mit einer festen Monats- oder Jahresgebühr. 100 % der Spielerzahlungen fließen direkt auf das Bankkonto Ihrer Organisation.',
        },
        {
          q: 'Können Kommunen, Verbände, Trainer oder Profispieler teilnehmen?',
          a: 'Ja. Wir bieten maßgeschneiderte Tarife für Trainer, Teams und Profis sowie Komplettpakete für Clubs, Akademien und individuelle Angebote für Kommunen und Verbände.',
        },
        {
          q: 'Wie schützt Setmio unsere direkte Beziehung zu den Mitgliedern?',
          a: 'Website und installierbare App laufen unter Ihrer eigenen White-Label-Marke und Domain. Setmio zeigt niemals konkurrierende Clubs an und leitet keine Spieler um.',
        },
      ],
    },
  },
  demos: {
    pageTitle: 'Interaktive Demo-Umgebungen — Setmio',
    breadcrumbCurrent: 'Demos',
    eyebrow: 'Setmio Pro · Interaktive Demos',
    title: 'Testen Sie jedes Setmio-Profil live.',
    subtitle:
      'Wählen Sie ein Demo-Konto, um Belegungsplan, White-Label-Portal und echte Rollenrechte vor Ihrem Start zu testen.',
    filterAria: 'Demo-Umgebungen filtern',
    filters: {
      all: 'Alle Demos',
      business: 'Clubs, Events & Profis',
      player: 'Setmio Player',
    },
    entryLabel: 'Hauptzugang',
    setmioLabel: 'Setmio-Marke',
    whiteLabelClubLabel: 'Club-White-Label',
    whiteLabelLabel: 'White-Label',
    circuitLabel: 'Tour',
    scopeLabel: 'Bereich',
    playerAppLabel: 'Setmio-App',
    envLabel: 'Umgebung',
    cards: {
      club: {
        tag: 'Sportclub',
        title: 'Club-Administrator',
        desc: 'Komplette Club-Verwaltung mit Multi-Standort-Plan, Buchungen, Kasse (POS), Automation und eigener Club-App.',
        person: 'Mateo Varela · Administrator',
        setmioRoles: 'Administrator, Empfang & Trainer',
        whiteLabelRoles: 'Club-Spieler',
        cta: 'Zur Club-Demo',
      },
      academy: {
        tag: 'Akademie & Schule',
        title: 'Akademie / Schule',
        desc: 'Schulverwaltung nach Spielstärke, Trainerteam, Kurse, Anmeldungen und Schülerbewertungen.',
        person: 'Elena Permuy · Koordinatorin',
        setmioRoles: 'Schulverwaltung',
        whiteLabelRoles: 'Schüler',
        cta: 'Zur Akademie-Demo',
      },
      coach: {
        tag: 'Trainer',
        title: 'Selbstständiger Trainer',
        desc: 'Eigener Kalender, Stundenpakete, Technik-Tracking und direkte Abrechnung des Trainers.',
        person: 'Laura Senra · Pro-Trainerin',
        setmioRoles: 'Trainer-Panel & Spieler',
        whiteLabelRoles: 'Schüler',
        ownSub: 'Privat',
        cta: 'Zur Trainer-Demo',
      },
      proAthlete: {
        tag: 'Profi-Athlet',
        title: 'Profi-Athlet',
        desc: 'Turnierkalender, Sponsorenverträge, Showmatches und persönliches Markenportal.',
        person: 'Martín Sánchez · Profi-Athlet',
        setmioRoles: 'Profi-Athlet',
        circuitVal: 'Premier Padel / FIP',
        cta: 'Zur Profi-Demo',
      },
      organizer: {
        tag: 'Veranstalter',
        title: 'Event-Veranstalter',
        desc: 'Turniere, Multi-Club-Ligen, automatische Tableaus, Ranglisten und Turniersponsoren.',
        person: 'Nacho Castro · Veranstalter',
        setmioRoles: 'Event-Veranstalter',
        scopeVal: 'Turniere, Ligen & Standorte',
        cta: 'Zur Veranstalter-Demo',
      },
      player: {
        tag: 'B2C-App',
        title: 'Setmio Player',
        desc: 'Spieler-App mit Match-Statistiken, Partneranalyse, KI-Assistent und Multi-Club-Zugang.',
        person: 'Carlos Méndez · Spieler',
        appVal: 'Setmio Player',
        envVal: 'Multi-Club, ohne Drittanbieter-Marke',
        cta: 'Setmio Player öffnen',
      },
    },
    footerNote:
      'Jede Demo startet über ihr Hauptprofil und ermöglicht den Wechsel zwischen den zugehörigen Rollen ohne Sitzungsverlust.',
    ctaBanner: {
      eyebrow: 'Setmio Pro · Tarife mit begleiteter Einrichtung',
      title: 'Bereit für Setmio unter Ihrer eigenen Marke?',
      subtitle:
        'Starten Sie Ihre Organisationsregistrierung mit geführtem Setup, Datenübernahme und Tarifen ohne Buchungsprovision.',
      secondaryLabel: 'Preise & Pakete ansehen',
    },
  },
  blog: {
    pageTitleList: 'Blog & Praxisleitfäden — Setmio',
    pageTitleNotFound: 'Artikel nicht gefunden — Setmio Blog',
    pageTitleSuffix: ' — Setmio Blog',
    breadcrumbCurrent: 'Blog',
    listEyebrow: 'Setmio Publikationen',
    listTitle: 'Praxisleitfäden und Betriebsstandards für Padel.',
    listSubtitle:
      'Praxisnahe Analysen zu Platz-Automation, White-Label-Strategie, Akademien, Teams und Wirtschaftlichkeit.',
    searchLabel: 'Beiträge durchsuchen',
    searchPlaceholder: 'Artikel oder Thema suchen...',
    searchBtn: 'Suchen',
    clearSearchAria: 'Suche leeren',
    filterAria: 'Artikel nach Kategorie filtern',
    categories: {
      all: 'Alle',
      domotica: 'Technik & Licht',
      gestion: 'Club-Management',
      finanzas: 'Auslastung & Preise',
      escuelas: 'Akademien & Ligen',
    },
    noResultsTitle: 'Keine Beiträge passen zu Ihrer Suche.',
    noResultsDesc: 'Versuchen Sie einen anderen Begriff oder setzen Sie den Kategoriefilter zurück, um alle Leitfäden zu sehen.',
    noResultsReset: 'Filter zurücksetzen',
    readMore: 'Lesen',
    readingTimeShort: 'Min.',
    readingTimeFull: 'Min. Lesezeit',
    shareBtn: 'Teilen',
    shareCopiedTitle: 'Link kopiert',
    shareCopiedDescTemplate: 'Link zu „{title}“ in die Zwischenablage kopiert.',
    backToList: 'Zurück zu allen Artikeln',
    relatedTitle: 'Ähnliche Artikel',
    viewAll: 'Zum gesamten Blog',
    prevArticleAria: 'Vorheriger Artikel',
    nextArticleAria: 'Nächster Artikel',
    carouselAria: 'Karussell ähnlicher Artikel',
    carouselDotAriaTemplate: 'Zu Position {idx} von {total} gehen',
    notFound: {
      breadcrumb: 'Artikel nicht gefunden',
      eyebrow: 'Fehler 404 · Beitrag nicht verfügbar',
      title: 'Der gesuchte Artikel wurde nicht gefunden.',
      descBefore: 'Die Adresse ',
      descAfter: ' entspricht keinem aktuell veröffentlichten Leitfaden.',
      viewAllBtn: 'Alle Beiträge ansehen',
      homeBtn: 'Zur Startseite',
    },
    ctaBanner: {
      eyebrow: 'Setmio Pro · Modulares Abo mit geführter Einführung',
      title: 'Bringen Sie diese Praxisstandards in Ihre Organisation',
      subtitle:
        'Wir richten Ihre Plattform auf Ihrer eigenen Domain ein – mit begleiteter Einrichtung, Datenmigration und 0 % Platzprovision.',
      secondaryLabel: 'Demo erkunden',
    },
    posts: {
      'corp-blog-1': {
        category: 'Technik & Licht',
        title: 'Platz- und Lichtautomation: Energiekosten senken und Öffnungszeiten ohne Empfang erweitern',
        summary:
          'Beleuchtete leere Courts und manuelle Schlüsselübergabe drücken die Marge in Randzeiten: So arbeiten vernetzte Verteiler und temporäre PIN-Schlösser.',
        author: 'Setmio Technik-Team',
        content: `Die Automatisierung von Flutlicht und Zutrittskontrolle zählt heute zu den wirksamsten Ertragshebeln moderner Padel-Clubs.

Dauerhaftes Empfangspersonal für manuelle Lichtschalter und physische Schlüssel verursacht hohe Fixkosten sowie unnötigen Stromverbrauch, wenn Plätze ungenutzt beleuchtet bleiben.

### 1. Automatische Platzbeleuchtung

Mit vernetzten Schaltmodulen im Verteilerkasten jedes Courts:

- **Programmiertes Vorlauflicht:** LED-Strahler schalten 5 Minuten vor Buchungsbeginn automatisch ein.
- **Verzögerte Sicherheitsabschaltung:** Das Licht bleibt nach Spielende 10 Minuten an, damit Spieler sicher einpacken können.
- **Offline-Ausfallsicherheit:** Zeitpläne liegen im lokalen Speicher, sodass die Schaltung auch bei kurzen Internetstörungen zuverlässig läuft.

### 2. Autonome PIN-Zutrittskontrolle

Elektronische Codeschlösser ersetzen physische Schlüssel vollständig:

- **Eindeutiger PIN je Buchung:** Nach Bestätigung im Web oder in der App erzeugt Setmio einen 4-stelligen PIN mit Raute (#).
- **Exaktes Zeitfenster:** Der Code öffnet die Platztür von 10 Minuten vor bis 10 Minuten nach dem gebuchten Slot.
- **Echtzeit-Zutrittsprotokoll:** Jede Öffnung wird lückenlos in Setmio Pro dokumentiert.

### 3. Wirkung im Tagesbetrieb

Automatisierte Beleuchtung und Schlösser verhindern unnötige Stromkosten und eröffnen frühe Morgen- sowie späte Abendzeiten ohne zusätzliche Empfangsschichten.`,
      },
      'corp-blog-2': {
        category: 'Club-Management',
        title: 'White-Label im Padel: Warum führende Clubs auf eigene App und native Website setzen',
        summary:
          'Buchen Spieler außerhalb Ihres Kanals, sehen sie sofort Wettbewerber: Was sich mit eigener Domain und installierbarer App ohne Vermittler ändert.',
        author: 'Setmio Redaktion',
        content: `Über Jahre verließen sich viele Sportanlagen für Buchungen auf Drittanbieter-Marktplätze. Führende Betreiber wissen heute, dass dieses Modell die eigene Marke schwächt und direkte Kundenbeziehungen kappt.

### 1. Die Kosten von Buchungsplattformen

Bucht ein Mitglied über einen allgemeinen Aggregator, sieht es dort direkt Angebote umliegender Konkurrenzclubs. Der Club zahlt laufende Provisionen auf Stammkunden und verliert die direkte Ansprache.

### 2. Vorteile von Setmio Pro White-Label

Jeder Club erhält ein zu 100 % eigenes digitales Ökosystem:

- **Eigene Wunschdomain mit HTTPS:** Beispiel: *buchen.ihrpadelclub.de*.
- **Ihre Farben und offizielles Logo:** Jede Ansicht trägt konsequent die Identität Ihres Clubs.
- **Installierbare Mobile-App:** Ihr Club-Icon direkt auf dem Startbildschirm der Spieler ohne App-Store-Umweg.
- **Null Buchungsgebühren:** 100 % aller Einnahmen aus Plätzen, Training und Turnieren landen direkt auf Ihrem Clubkonto.

### 3. Höhere Bindung im eigenen Kanal

Durch die Bündelung von Platzbuchung, Akademie, offenen Matches und Pro-Shop kehren Spieler direkt in Ihr Portal zurück.`,
      },
      'corp-blog-3': {
        category: 'Auslastung & Preise',
        title: 'Dynamische Preise und Randzeiten-Monetarisierung für maximale Platzauslastung',
        summary:
          'Wochentagsvormittage prägen die Jahresmarge eines Clubs: Zeitfenster-Tarife, Bonus-Guthaben und offene Spiele steuern die Nachfrage gezielt.',
        author: 'Setmio Produktteam',
        content: `Die eigentliche Herausforderung im Clubbetrieb ist nicht die Auslastung zwischen 18:00 und 22:00 Uhr, sondern die Wirtschaftlichkeit ruhiger Vormittage und früher Nachmittage unter der Woche.

### 1. Automatische Peak- & Off-Peak-Tarife

Setmios Buchungs-Engine steuert feingranulare Zeitpreise:

- **Off-Peak-Tarif:** Attraktive Konditionen für Homeoffice-Spieler, Senioren und Studierende vor 17:00 Uhr.
- **Peak-Tarif:** Reguläre oder Premium-Preise in den nachfragestarken Abend- und Wochenendzeiten.

### 2. Club-Guthaben mit Bonusaufladung

Interne Wallet-Konten stärken Liquidität und Wiederkehr:

- **Tageszeit-Bonus:** Belohnen Sie Aufladungen, die gezielt in ruhigeren Randzeiten eingelöst werden.
- **4-fach geteilte Bezahlung:** Jeder Spieler zahlt seinen Anteil vor Spielbeginn ohne Kassenabstimmung am Tresen.

### 3. Offene Spiele Play! gegen Leerstand

Fehlen 1 oder 2 Mitspieler, informiert das System automatisch passende Spielstärken per WhatsApp oder Push-Mitteilung.`,
      },
      'corp-blog-4': {
        category: 'Akademien & Ligen',
        title: 'Akademien und Turniere ganzheitlich steuern – ganz ohne manuelle Excel-Listen',
        summary:
          'Verteilte Tabellen vervielfachen Planungsfehler zum Saisonstart: Trainingsgruppen, SEPA-Einzüge und Live-Tableaus in einem System sparen jede Woche Stunden.',
        author: 'Setmio Trainingsteam',
        content: `Die Koordination einer Padel-Akademie mit zahlreichen Trainingsgruppen sowie von Wochenend-Turnieren wird schnell unübersichtlich, sobald alles über Excel und Chatgruppen läuft.

### 1. Akademie- und Schulmodul

Setmio Pro automatisiert den kompletten Trainingszyklus:

- **Filter nach Spielstärke und Alter:** Homogene Gruppen sauber auf Plätze und Trainer verteilt.
- **Trainer- und Platzplan:** Visueller Einsatzplan ohne Doppelbelegungen oder Terminkonflikte.
- **Automatische SEPA-Lastschriften:** Monatlicher Beitragseinzug ohne manuelles Mahnwesen.

### 2. Wettbewerbe, Ligen und Turniere

Professionelle Events ohne Verwaltungsstau:

- **Online-Meldung und Zahlung je Doppel:** Automatischer Meldeschluss bei Erreichen der Maximalzahl.
- **Sofortige Auslosung und Tableaus:** Hauptfeld, Trostrunde und K.-o.-Bäume auf Knopfdruck.
- **Live-Ergebnisse mobil:** Alle Teilnehmer sehen Spielzeiten und Tabellen direkt auf dem Smartphone.`,
      },
    },
  },
  legal: {
    pageTitle: 'Rechtliches & Datenschutz — Setmio',
    breadcrumbCurrent: 'Rechtliche Hinweise',
    backLabel: 'Zur Startseite',
    eyebrow: 'Transparenz & Compliance',
    title: 'Rechtliche Hinweise & Datenschutz',
    entityAddressCorp: 'Spanien · Europäische Union',
    tabAria: 'Rechtliche Bereiche',
    tabs: {
      all: 'Gesamtdokument',
      notice: 'Impressum',
      privacy: 'Datenschutz & DSGVO',
      cookies: 'Cookie-Richtlinie',
      terms: 'Nutzungsbedingungen',
    },
    notice: {
      heading: '1. Impressum & Anbieterkennzeichnung',
      p1Before:
        'Gemäß den europäischen Informationspflichten und Artikel 10 des spanischen Gesetzes 34/2002 (LSSI-CE) wird dieses Portal betrieben von ',
      p1Mid: ', tätig innerhalb von ',
      p1Email: ' mit Kontakt-E-Mail ',
      p2Before: 'Die White-Label-Cloud-Infrastruktur wird bereitgestellt durch ',
      p2After: ' mit strikter Mandantentrennung je Organisation.',
      marianoIntro: 'Vollständige Unternehmensangaben des Betreibers (werden final ergänzt):',
      labelHolder: 'Inhaber / Firmenname:',
      labelAddress: 'Geschäftsanschrift:',
      labelTaxId: 'Steuernummer (CIF / NIF):',
      labelRegistry: 'Registerdaten:',
    },
    privacy: {
      heading: '2. Datenschutz & Privatsphäre (DSGVO)',
      p1: 'Gemäß der Verordnung (EU) 2016/679 (DSGVO) werden personenbezogene Daten aus Formularen oder Buchungen ausschließlich zur Erbringung der angeforderten Dienste sowie zur Bearbeitung technischer oder geschäftlicher Anfragen verarbeitet.',
      p2Before:
        'Alle Datensätze werden auf Servern innerhalb der Europäischen Union verschlüsselt gespeichert. Ihre Rechte auf Auskunft, Berichtigung oder Löschung können Sie geltend machen unter ',
    },
    cookies: {
      heading: '3. Cookie-Richtlinie',
      intro:
        'Cookies und vergleichbare Browserspeicher sind kleine Dateien, die technische Informationen für eine sichere und konsistente Nutzung der Plattform bereitstellen.',
      items: [
        {
          title: 'Technisch notwendige & Sitzungs-Cookies:',
          desc: 'zwingend erforderlich für sichere Anmeldung, Formularschutz und unterbrechungsfreie Navigation.',
        },
        {
          title: 'Präferenzspeicher:',
          desc: 'merkt sich ausdrückliche Nutzereinstellungen wie Hell-/Dunkelmodus, Sprache oder Ansichtsfilter.',
        },
        {
          title: 'Messung & Analyse:',
          desc: 'sofern eingesetzt, liefert aggregierte Leistungsdaten zur Fehlererkennung und Verbesserung der Bedienbarkeit ohne invasive Werbeprofile.',
        },
      ],
      outroBefore:
        'Sie können Cookies über die Datenschutzeinstellungen Ihres Browsers (Chrome, Safari, Firefox oder Edge) zulassen, blockieren oder löschen. Bei Fragen schreiben Sie bitte an ',
      configureBtn: 'Cookie-Einstellungen verwalten',
    },
    terms: {
      heading: '4. Nutzungs- & Leistungsbedingungen',
      corpItems: [
        'Setmio Pro Abonnements gelten ohne Buchungsprovisionen und inklusive begleiteter Einführung durch unser Team.',
        'Jeder Kunde behält jederzeit die volle Inhaberschaft an seinem Mitgliederstamm, seinen Finanzdaten und seiner Unternehmensdomain.',
        'Angebundene Zahlungsdienstleister zahlen direkt auf das jeweils hinterlegte Konto der Organisation aus.',
      ],
    },
  },
  login: {
    loginPageTitle: 'Anmeldung — Setmio',
    forgotPageTitle: 'Passwort zurücksetzen — Setmio',
    backHome: 'Zur Startseite',
    loginTitle: 'Setmio Benutzer-Login',
    loginSub: 'Greifen Sie auf Buchungen, offene Spiele, Turniere und Ihr Verwaltungspanel zu',
    forgotTitle: 'Passwort zurücksetzen',
    forgotSub: 'Geben Sie Ihre Konto-E-Mail ein und wir senden Ihnen einen Link zum Zurücksetzen.',
    googleBtn: 'Mit Google fortfahren · Demnächst',
    googleToastTitle: 'Google',
    googleToastDesc: 'Anmeldung mit Google folgt in Kürze',
    emailLabel: 'E-Mail-Adresse',
    emailPlaceholder: 'ihre-adresse@beispiel.de',
    passwordLabel: 'Passwort',
    showPasswordAria: 'Passwort anzeigen',
    hidePasswordAria: 'Passwort verbergen',
    rememberMe: 'Angemeldet bleiben',
    forgotLink: 'Passwort vergessen?',
    submitLogin: 'Anmelden',
    submittingLogin: 'Wird angemeldet...',
    invalidCredsFallback: 'Anmeldung fehlgeschlagen. Bitte prüfen Sie Ihre Zugangsdaten.',
    noAccount: 'Noch kein Konto?',
    registerLink: 'Registrierung anfragen',
    recoveryLabel: 'E-Mail-Adresse Ihres Kontos',
    recoverySubmit: 'Wiederherstellungslink senden',
    recoverySentTitle: 'Anweisungen gesendet',
    recoverySentBefore: 'Falls ein Konto mit ',
    recoverySentAfter: ' verknüpft ist, erhalten Sie eine E-Mail zum Zurücksetzen Ihres Passworts.',
    recoveryToastTitle: 'Anfrage gesendet',
    recoveryToastDesc: 'Falls zu dieser E-Mail ein Konto existiert, erhalten Sie Anweisungen zum Zurücksetzen.',
    backToAccess: 'Zurück zum Login',
  },
  register: {
    pageTitleTemplate: 'Registrierung · Schritt {step} von 4 — Setmio',
    stepCounterTemplate: 'Schritt {step} von 4',
    backHome: 'Zur Startseite',
    googleBtn: 'Mit Google fortfahren · Demnächst',
    googleToastTitle: 'Google',
    googleToastDesc: 'Anmeldung mit Google folgt in Kürze',
    urlPlanRefLabel: 'Ausgewählter Tarif:',
    planNames: { essential: 'Esencial', pro: 'Pro 360', club: 'Club & Academia' },
    ecosystemLabel: 'Wählen Sie Ihr Ökosystem',
    ecosystemAria: 'Ökosystem auswählen',
    proTitle: 'Setmio Pro',
    proDesc: 'Organisationen & Profis',
    playerTitle: 'Setmio Player',
    playerDesc: 'Spieler & Mitglieder',
    profileSelectLabel: 'Organisationstyp oder Profi-Profil *',
    profileSelectPlaceholder: 'Profil auswählen...',
    profileHelperText: 'Wählen Sie das Profil, das am besten zu Ihrem Club, Ihrer Akademie oder Tätigkeit passt.',
    playerCardTitle: 'Persönliches Setmio Player Konto',
    playerCardDesc:
      'Buchen Sie Plätze, prüfen Sie Ihre Statistiken, analysieren Sie Partner und greifen Sie direkt auf Ihre Clubs zu.',
    playerSummaryLabel: 'Setmio Player · Spieler & Mitglied',
    proUnselectedSummaryLabel: 'Setmio Pro · Profil noch wählen',
    profileBarPrefix: 'Profil:',
    changeBtn: 'Ändern',
    nameLabel: 'Vollständiger Name *',
    namePlaceholder: 'z. B. Lukas Weber',
    emailLabel: 'E-Mail-Adresse *',
    emailPlaceholder: 'ihre-adresse@beispiel.de',
    phoneLabel: 'Telefonnummer *',
    phonePlaceholder: '+49 170 1234567',
    passwordLabel: 'Passwort *',
    passwordPlaceholder: 'Mindestens 6 Zeichen',
    showPasswordAria: 'Passwort anzeigen',
    hidePasswordAria: 'Passwort verbergen',
    passStrength: {
      empty: 'Mindestens 6 Zeichen',
      short: 'Zu kurz (min. 6 Zeichen)',
      strong: 'Starkes Passwort',
      medium: 'Mittlere Sicherheit',
    },
    headings: {
      1: { title: 'Wählen Sie Ihr Setmio-Profil', subtitle: 'Geben Sie an, ob Sie eine Sportorganisation leiten oder Ihren Spielerbereich wünschen.' },
      2: { title: 'Zugangskonto erstellen', subtitle: 'Tragen Sie die Kontaktdaten des Verantwortlichen ein, um Ihre Umgebung zu starten.' },
      3: { title: 'Betriebsprofil konfigurieren', subtitle: 'Passen Sie die ersten Details an Ihre Aktivität auf dem Court an.' },
      4: { title: 'Bestätigen & Umgebung aktivieren', subtitle: 'Prüfen Sie Ihre Angaben vor dem Abschluss der Registrierung.' },
    },
    step3: {
      academyNameLabel: 'Name der Akademie oder Schule *',
      councilNameLabel: 'Kommune oder Sportamt *',
      clubNameLabel: 'Name des Clubs oder Sportzentrums *',
      clubNamePlaceholder: 'z. B. Padel Club München Nord',
      courtsLabel: 'Anzahl der Plätze',
      courtOptionSingleTemplate: '{n} Plätze',
      courtOptionPlus: '12+ Plätze',
      cityLabel: 'Stadt *',
      cityPlaceholder: 'z. B. München',
      domoticaTitle: 'Licht- & Zutrittsautomation',
      domoticaDesc: 'LED-Strahlersteuerung und temporäre PIN-Türschlösser einbinden.',
      teamNameLabel: 'Teamname *',
      federationNameLabel: 'Name des Verbands *',
      organizerNameLabel: 'Name der Turnierserie / Tour *',
      entityPlaceholder: 'z. B. Regional-Tour',
      categoryLabel: 'Kategorie',
      scopeLabel: 'Reichweite',
      cityScopeLabel: 'Stadt / Region *',
      cityScopePlaceholder: 'z. B. Berlin',
      coachModeLabel: 'Tätigkeitsform',
      coachModes: ['Selbstständig / Freiberuflich', 'Festangestellt im Sportclub', 'Leiter einer Padel-Akademie'],
      coachCertLabel: 'Offizielle Lizenz',
      coachCerts: ['Nationaler Padel-Trainer', 'Landestrainer', 'Sportwissenschaftler'],
      coachExpLabel: 'Erfahrung',
      coachExps: ['1 - 3 Jahre', '3 - 6 Jahre', 'Über 6 Jahre'],
      proCircuitLabel: 'Haupttour',
      proCircuits: ['Premier Padel / FIP', 'FIP Tour / A1 Padel', 'Nationale Pro-Tour'],
      proRankingLabel: 'Kategorie / Rangliste',
      playerLevelLabel: 'Geschätzte Spielstärke',
      levelLabels: {
        beginner: 'Einsteiger (1.0 - 2.0)',
        intermediateLow: 'Leicht Fortgeschritten (2.5 - 3.0)',
        intermediateHigh: 'Fortgeschritten (3.5 - 4.0)',
        competition: 'Wettkampf (4.5 - 5.0)',
        pro: 'Leistungssport / Pro (5.5+)',
      },
      handLabel: 'Schlaghand',
      handRight: 'Rechtshänder',
      handLeft: 'Linkshänder',
      positionLabel: 'Spielseite',
      posDrive: 'Rechts (Drive)',
      posReves: 'Links (Rückhand)',
      posBoth: 'Beide',
    },
    step4: {
      summaryTitle: 'Registrierungsübersicht',
      pendingValue: 'Ausstehend',
      profileLabel: 'Profil:',
      nameLabel: 'Name:',
      emailLabel: 'E-Mail:',
      phoneLabel: 'Telefon:',
      entityLabel: 'Organisation:',
      cityLabel: 'Stadt:',
      whatsappOptIn: 'Buchungsbestätigungen und Betriebshinweise per WhatsApp erhalten.',
      acceptPre: 'Ich akzeptiere die ',
      termsLink: 'Nutzungsbedingungen',
      acceptMid: ' und die ',
      privacyLink: 'Datenschutzerklärung',
      acceptPost: ' von Setmio.',
    },
    backBtn: 'Zurück',
    continueBtn: 'Weiter',
    submitBtn: 'Bestätigen & aktivieren',
    submittingBtn: 'Konto wird aktiviert...',
    alreadyAccount: 'Schon ein Konto?',
    accessBtn: 'Anmelden',
    warnings: {
      selectProfileTitle: 'Profil auswählen',
      selectProfileDesc: 'Bitte wählen Sie ein Setmio Pro Profil aus der Liste aus, um fortzufahren.',
      fillFieldsTitle: 'Pflichtfelder unvollständig',
      fillFieldsDesc: 'Bitte geben Sie Namen, eine gültige E-Mail, eine gültige Telefonnummer und ein Passwort mit mind. 6 Zeichen ein.',
      entityFieldsTitle: 'Organisationsdaten fehlen',
      entityFieldsDesc: 'Bitte geben Sie Namen und Stadt bzw. Region Ihrer Organisation an.',
      termsTitle: 'Zustimmung erforderlich',
      termsDesc: 'Bitte akzeptieren Sie die Nutzungsbedingungen und die Datenschutzerklärung.',
      authErrorTitle: 'Authentifizierungsfehler',
      authErrorFallback: 'Registrierung fehlgeschlagen.',
    },
    success: {
      supabaseTitle: 'Registrierung abgeschlossen',
      supabaseDesc: 'Konto erfolgreich erstellt. Profil verknüpft.',
      playerTitle: 'Setmio Player Profil erstellt',
      playerDescTemplate: 'Willkommen {name}. Dein Spielerprofil ist jetzt aktiv.',
      coachTitle: 'Setmio Pro Profil aktiviert',
      coachDescTemplate: 'Willkommen {name}. Deine Umgebung {target} ist bereit.',
      adminTitle: 'Setmio Pro Umgebung aktiviert',
      adminDescTemplate: 'Willkommen bei Setmio Pro. {target} wurde aktiviert.',
    },
    proProfiles: [
      { id: 'club', title: 'Clubs', desc: 'Plätze, Buchungen, Kasse (POS), Automation und White-Label.' },
      { id: 'academy', title: 'Akademien', desc: 'Gruppen, Anmeldungen, Trainer und Bewertungen.' },
      { id: 'coach', title: 'Trainer', desc: 'Eigener Kalender, Schüler, Pakete und Abrechnung.' },
      { id: 'council', title: 'Öffentliche Verwaltungen', desc: 'Kommunale Courts, Tarife und Bürgernachweise.' },
      { id: 'federation', title: 'Verbände', desc: 'Offizielle Lizenzen, Serien, Spielberichte und Ranglisten.' },
      { id: 'team', title: 'Teams', desc: 'Kader, Aufgebote, Spielberichte und Paarungen.' },
      { id: 'pro_player', title: 'Profispieler', desc: 'Turnierplan, Sponsoren, Clinics und eigene Marke.' },
      { id: 'organizer', title: 'Event-Organisator', desc: 'Turniere, Meldungen, Tableaus und Serien.' },
    ],
  },
};
