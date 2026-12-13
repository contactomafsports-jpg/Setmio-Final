import type { SupportedLanguage } from '../../lib/i18n';

export interface ProOverviewCopy {
  breadcrumbCurrent: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  primaryCta: string;
  secondaryCta: string;
  heroImageAlt: string;
  heroClubBadge: string;
  heroStatusLabel: string;
  platformEyebrow: string;
  platformTitle: string;
  platformSubtitle: string;
  exitsEyebrow: string;
  exitsTitle: string;
  exitsSubtitle: string;
  exits: {
    profiles: {
      badge: string;
      title: string;
      desc: string;
      cta: string;
    };
    modules: {
      badge: string;
      title: string;
      desc: string;
      cta: string;
    };
    pricing: {
      badge: string;
      title: string;
      desc: string;
      cta: string;
    };
  };
  domoticaHintPre: string;
  domoticaHintLink: string;
  ctaEyebrow: string;
  ctaTitle: string;
  ctaSubtitle: string;
}

const PRO_COPY: Record<SupportedLanguage, ProOverviewCopy> = {
  es: {
    breadcrumbCurrent: 'Setmio Pro',
    heroEyebrow: 'Setmio Pro · Plataforma para profesionales del pádel',
    heroTitle: 'Todo tu club, escuela o circuito en una sola plataforma con tu marca.',
    heroSubtitle:
      'Setmio Pro unifica reservas sin comisiones por pista, cobros, escuela, torneos, domótica, web pública, app de marca blanca para clientes y personal y asistente IA omnicanal.',
    primaryCta: 'Solicitar alta',
    secondaryCta: 'Explorar demo',
    heroImageAlt: 'Club de pádel real gestionado con Setmio Pro al atardecer',
    heroClubBadge: 'Tu club · Marca blanca',
    heroStatusLabel: 'Panel de control y app del club unificados',
    platformEyebrow: 'Arquitectura Setmio Pro',
    platformTitle: 'Tu marca delante del jugador. Todo el control detrás.',
    platformSubtitle:
      'Pensada para clubes, academias, entrenadores, administraciones públicas, federaciones, equipos y organizadores de eventos.',
    exitsEyebrow: 'Explora Setmio Pro en detalle',
    exitsTitle: 'Elige por dónde seguir conociendo la plataforma.',
    exitsSubtitle:
      'Consulta la solución adaptada a tu perfil profesional, revisa los 9 módulos operativos o compara planes sin comisiones por pista.',
    exits: {
      profiles: {
        badge: '8 perfiles profesionales',
        title: 'Soluciones por perfil',
        desc: 'Descubre cómo se adapta Setmio Pro a clubes, escuelas, profesores, administraciones, federaciones, equipos, atletas y torneos.',
        cta: 'Ver los 8 perfiles',
      },
      modules: {
        badge: '9 módulos conectados',
        title: 'Catálogo de módulos',
        desc: 'Reservas, escuela, torneos, cobros y TPV, socios y personal, domótica IoT, tienda, web marca blanca y asistente IA.',
        cta: 'Explorar los 9 módulos',
      },
      pricing: {
        badge: '0% comisiones por pista',
        title: 'Precios Setmio Pro',
        desc: 'Planes mensuales o anuales por escala (Esencial, Club & Academia, Pro 360 y A medida) con migración asistida.',
        cta: 'Ver precios Setmio Pro',
      },
    },
    domoticaHintPre: '¿Buscas automatizar luces LED y accesos por PIN?',
    domoticaHintLink: 'Ver domótica para pistas',
    ctaEyebrow: 'Setmio Pro · Alta guiada',
    ctaTitle: '¿Listo para centralizar tu operativa con tu propia marca?',
    ctaSubtitle:
      'Te acompañamos en el alta, configuramos tu dominio y preparamos tus pistas, tarifas y escuela sin comisiones por reserva.',
  },
  gl: {
    breadcrumbCurrent: 'Setmio Pro',
    heroEyebrow: 'Setmio Pro · Plataforma para profesionais do pádel',
    heroTitle: 'Todo o teu club, escola ou circuíto nunha soa plataforma coa túa marca.',
    heroSubtitle:
      'Setmio Pro unifica reservas sen comisións por pista, cobros, escola, torneos, domótica, web pública, app de marca branca para clientes e persoal e asistente IA omnicanle.',
    primaryCta: 'Solicitar alta',
    secondaryCta: 'Explorar demo',
    heroImageAlt: 'Club de pádel real xestionado con Setmio Pro ao solpor',
    heroClubBadge: 'O teu club · Marca branca',
    heroStatusLabel: 'Panel de control e app do club unificados',
    platformEyebrow: 'Arquitectura Setmio Pro',
    platformTitle: 'A túa marca diante do xogador. Todo o control detrás.',
    platformSubtitle:
      'Pensada para clubs, academias, adestradores, administracións públicas, federacións, equipos e organizadores de eventos.',
    exitsEyebrow: 'Explora Setmio Pro en detalle',
    exitsTitle: 'Elixe por onde seguir coñecendo a plataforma.',
    exitsSubtitle:
      'Consulta a solución adaptada ao teu perfil profesional, revisa os 9 módulos operativos ou compara plans sen comisións por pista.',
    exits: {
      profiles: {
        badge: '8 perfís profesionais',
        title: 'Solucións por perfil',
        desc: 'Descubre como se adapta Setmio Pro a clubs, escolas, profesores, administracións, federacións, equipos, atletas e torneos.',
        cta: 'Ver os 8 perfís',
      },
      modules: {
        badge: '9 módulos conectados',
        title: 'Catálogo de módulos',
        desc: 'Reservas, escola, torneos, cobros e TPV, socios e persoal, domótica IoT, tenda, web marca branca e asistente IA.',
        cta: 'Explorar os 9 módulos',
      },
      pricing: {
        badge: '0% comisións por pista',
        title: 'Prezos Setmio Pro',
        desc: 'Plans mensuais ou anuais por escala (Esencial, Club & Academia, Pro 360 e Á medida) con migración asistida.',
        cta: 'Ver prezos Setmio Pro',
      },
    },
    domoticaHintPre: 'Buscas automatizar luces LED e accesos por PIN?',
    domoticaHintLink: 'Ver domótica para pistas',
    ctaEyebrow: 'Setmio Pro · Alta guiada',
    ctaTitle: 'Listo para centralizar a túa operativa coa túa propia marca?',
    ctaSubtitle:
      'Acompañámoste na alta, configuramos o teu dominio e preparamos as túas pistas, tarifas e escola sen comisións por reserva.',
  },
  en: {
    breadcrumbCurrent: 'Setmio Pro',
    heroEyebrow: 'Setmio Pro · Platform for padel professionals',
    heroTitle: 'Your entire club, academy, or tour on one white-label platform.',
    heroSubtitle:
      'Setmio Pro unifies zero-fee court bookings, billing, academy management, tournaments, IoT automation, your public website, a white-label client & staff app, and an omnichannel AI Assistant.',
    primaryCta: 'Get started',
    secondaryCta: 'Explore demo',
    heroImageAlt: 'Modern padel club managed with Setmio Pro at dusk',
    heroClubBadge: 'Your club · White-label',
    heroStatusLabel: 'Unified management console and club app',
    platformEyebrow: 'Setmio Pro Architecture',
    platformTitle: 'Your brand in front of players. Full operational control behind.',
    platformSubtitle:
      'Built for padel clubs, academies, coaches, public municipalities, federations, teams, pro athletes, and event organizers.',
    exitsEyebrow: 'Explore Setmio Pro in depth',
    exitsTitle: 'Choose where to go next.',
    exitsSubtitle:
      'Review solutions tailored to your professional role, inspect all 9 connected modules, or compare zero-commission plans.',
    exits: {
      profiles: {
        badge: '8 professional profiles',
        title: 'Solutions by profile',
        desc: 'See how Setmio Pro adapts to clubs, schools, coaches, councils, federations, teams, pro players, and tournament organizers.',
        cta: 'View all 8 profiles',
      },
      modules: {
        badge: '9 connected modules',
        title: 'Module catalog',
        desc: 'Bookings, academy, tournaments, POS & payments, members & staff, IoT automation, pro-shop, white-label web, and AI Assistant.',
        cta: 'Explore all 9 modules',
      },
      pricing: {
        badge: '0% booking fees',
        title: 'Setmio Pro pricing',
        desc: 'Monthly or annual plans by club scale (Esencial, Club & Academia, Pro 360, and Custom) with guided onboarding.',
        cta: 'View Setmio Pro pricing',
      },
    },
    domoticaHintPre: 'Looking to automate LED lighting and PIN court access?',
    domoticaHintLink: 'View court automation',
    ctaEyebrow: 'Setmio Pro · Guided onboarding',
    ctaTitle: 'Ready to run your entire operation under your own brand?',
    ctaSubtitle:
      'We guide your setup, connect your domain, and configure courts, pricing rules, and academy groups with zero commission per booking.',
  },
  pt: {
    breadcrumbCurrent: 'Setmio Pro',
    heroEyebrow: 'Setmio Pro · Plataforma para profissionais de padel',
    heroTitle: 'Todo o seu clube, escola ou circuito numa única plataforma com a sua marca.',
    heroSubtitle:
      'A Setmio Pro unifica reservas sem comissões por campo, faturação, escola, torneios, domótica, site público, app em marca branca para clientes e equipa e assistente IA omnicanal.',
    primaryCta: 'Solicitar adesão',
    secondaryCta: 'Explorar demo',
    heroImageAlt: 'Clube de padel gerido com a Setmio Pro ao entardecer',
    heroClubBadge: 'O seu clube · Marca branca',
    heroStatusLabel: 'Painel de gestão e app do clube unificados',
    platformEyebrow: 'Arquitetura Setmio Pro',
    platformTitle: 'A sua marca perante o jogador. Todo o controlo nos bastidores.',
    platformSubtitle:
      'Criada para clubes, academias, treinadores, câmaras municipais, federações, equipas e organizadores de eventos.',
    exitsEyebrow: 'Explore a Setmio Pro ao detalhe',
    exitsTitle: 'Escolha por onde continuar a conhecer a plataforma.',
    exitsSubtitle:
      'Veja a solução para o seu perfil profissional, explore os 9 módulos operacionais ou compare planos sem comissões por campo.',
    exits: {
      profiles: {
        badge: '8 perfis profissionais',
        title: 'Soluções por perfil',
        desc: 'Descubra como a Setmio Pro se adapta a clubes, escolas, treinadores, municípios, federações, equipas, atletas e torneios.',
        cta: 'Ver os 8 perfis',
      },
      modules: {
        badge: '9 módulos ligados',
        title: 'Catálogo de módulos',
        desc: 'Reservas, escola, torneios, pagamentos e POS, sócios e equipa, domótica IoT, loja, web marca branca e assistente IA.',
        cta: 'Explorar os 9 módulos',
      },
      pricing: {
        badge: '0% comissões por campo',
        title: 'Preços Setmio Pro',
        desc: 'Planos mensais ou anuais por dimensão (Esencial, Club & Academia, Pro 360 e À medida) com migração assistida.',
        cta: 'Ver preços Setmio Pro',
      },
    },
    domoticaHintPre: 'Procura automatizar luzes LED e acessos por PIN?',
    domoticaHintLink: 'Ver domótica para campos',
    ctaEyebrow: 'Setmio Pro · Adesão guiada',
    ctaTitle: 'Pronto para centralizar a sua operação com a sua própria marca?',
    ctaSubtitle:
      'Acompanhamos o arranque, configuramos o seu domínio e preparamos os seus campos, tarifas e escola sem comissões por reserva.',
  },
  fr: {
    breadcrumbCurrent: 'Setmio Pro',
    heroEyebrow: 'Setmio Pro · Plateforme pour les professionnels du padel',
    heroTitle: 'Tout votre club, académie ou circuit dans une seule plateforme à votre marque.',
    heroSubtitle:
      'Setmio Pro réunit réservations sans commission, encaissements, école, tournois, domotique, site web public, application en marque blanche pour clients et équipe, et assistant IA omnicanal.',
    primaryCta: 'S’inscrire',
    secondaryCta: 'Explorer la démo',
    heroImageAlt: 'Club de padel géré avec Setmio Pro au crépuscule',
    heroClubBadge: 'Votre club · Marque blanche',
    heroStatusLabel: 'Console de gestion et app du club unifiées',
    platformEyebrow: 'Architecture Setmio Pro',
    platformTitle: 'Votre marque face au joueur. Tout le pilotage en coulisses.',
    platformSubtitle:
      'Conçue pour les clubs, académies, coachs, collectivités, fédérations, équipes et organisateurs d’événements.',
    exitsEyebrow: 'Explorer Setmio Pro en détail',
    exitsTitle: 'Choisissez votre prochaine étape.',
    exitsSubtitle:
      'Consultez la solution adaptée à votre profil, parcourez les 9 modules connectés ou comparez les forfaits sans commission.',
    exits: {
      profiles: {
        badge: '8 profils professionnels',
        title: 'Solutions par profil',
        desc: 'Découvrez comment Setmio Pro s’adapte aux clubs, écoles, coachs, collectivités, fédérations, équipes et tournois.',
        cta: 'Voir les 8 profils',
      },
      modules: {
        badge: '9 modules connectés',
        title: 'Catalogue des modules',
        desc: 'Réservations, école, tournois, caisse POS, membres et équipe, domotique IoT, boutique, site marque blanche et assistant IA.',
        cta: 'Explorer les 9 modules',
      },
      pricing: {
        badge: '0% de commission',
        title: 'Tarifs Setmio Pro',
        desc: 'Forfaits mensuels ou annuels (Esencial, Club & Academia, Pro 360 et Sur mesure) avec accompagnement.',
        cta: 'Voir les tarifs Setmio Pro',
      },
    },
    domoticaHintPre: 'Vous souhaitez automatiser l’éclairage LED et les accès par PIN ?',
    domoticaHintLink: 'Voir la domotique des pistes',
    ctaEyebrow: 'Setmio Pro · Mise en service guidée',
    ctaTitle: 'Prêt à centraliser votre activité sous votre propre marque ?',
    ctaSubtitle:
      'Nous configurons votre domaine, vos pistes, vos tarifs et votre école sans aucune commission par réservation.',
  },
  de: {
    breadcrumbCurrent: 'Setmio Pro',
    heroEyebrow: 'Setmio Pro · Plattform für Padel-Profis',
    heroTitle: 'Ihr gesamter Club, Ihre Akademie oder Turnierserie auf einer White-Label-Plattform.',
    heroSubtitle:
      'Setmio Pro vereint provisionsfreie Platzbuchungen, Kasse & Abrechnung, Padelschule, Turniere, IoT-Automation, öffentliche Website, White-Label-App für Mitglieder und Team sowie einen Omnichannel-KI-Assistenten.',
    primaryCta: 'Registrieren',
    secondaryCta: 'Demo erkunden',
    heroImageAlt: 'Padel-Club mit Setmio Pro in der Abenddämmerung',
    heroClubBadge: 'Ihr Club · White-Label',
    heroStatusLabel: 'Verwaltungskonsole und Club-App vereint',
    platformEyebrow: 'Setmio Pro Architektur',
    platformTitle: 'Ihre Marke für Spieler sichtbar. Volle Kontrolle im Hintergrund.',
    platformSubtitle:
      'Entwickelt für Clubs, Akademien, Trainer, Kommunen, Verbände, Teams, Profispieler und Turnierveranstalter.',
    exitsEyebrow: 'Setmio Pro im Detail entdecken',
    exitsTitle: 'Wählen Sie Ihren nächsten Bereich.',
    exitsSubtitle:
      'Entdecken Sie Lösungen für Ihren Profiltyp, prüfen Sie alle 9 Module oder vergleichen Sie provisionsfreie Tarife.',
    exits: {
      profiles: {
        badge: '8 Profi-Profile',
        title: 'Lösungen nach Profil',
        desc: 'Erfahren Sie, wie sich Setmio Pro an Clubs, Schulen, Trainer, Städte, Verbände, Teams und Turniere anpasst.',
        cta: 'Alle 8 Profile ansehen',
      },
      modules: {
        badge: '9 vernetzte Module',
        title: 'Modulkatalog',
        desc: 'Buchungen, Schule, Turniere, Kasse POS, Mitglieder & Team, IoT-Automation, Shop, White-Label-Web und KI-Assistent.',
        cta: 'Alle 9 Module entdecken',
      },
      pricing: {
        badge: '0 % Buchungsgebühr',
        title: 'Setmio Pro Preise',
        desc: 'Monats- oder Jahrestarife (Esencial, Club & Academia, Pro 360 und Individuell) inklusive Onboarding.',
        cta: 'Setmio Pro Preise ansehen',
      },
    },
    domoticaHintPre: 'LED-Flutlicht und PIN-Zutritt automatisch steuern?',
    domoticaHintLink: 'Zur Platzautomation',
    ctaEyebrow: 'Setmio Pro · Geführtes Onboarding',
    ctaTitle: 'Bereit für Ihren gesamten Betrieb unter eigener Marke?',
    ctaSubtitle:
      'Wir richten Ihre Domain, Plätze, Tarife und Schule gemeinsam ein — dauerhaft ohne Buchungsprovision.',
  },
  it: {
    breadcrumbCurrent: 'Setmio Pro',
    heroEyebrow: 'Setmio Pro · Piattaforma per professionisti del padel',
    heroTitle: 'Tutto il tuo club, accademia o circuito su un’unica piattaforma con il tuo brand.',
    heroSubtitle:
      'Setmio Pro unisce prenotazioni senza commissioni, incassi, scuola, tornei, domotica IoT, sito web pubblico, app white-label per soci e staff e Assistente IA omnicanale.',
    primaryCta: 'Richiedi attivazione',
    secondaryCta: 'Esplora demo',
    heroImageAlt: 'Club di padel gestito con Setmio Pro al tramonto',
    heroClubBadge: 'Il tuo club · White-label',
    heroStatusLabel: 'Console di gestione e app del club unificate',
    platformEyebrow: 'Architettura Setmio Pro',
    platformTitle: 'Il tuo brand davanti al giocatore. Tutto il controllo dietro.',
    platformSubtitle:
      'Pensata per club, accademie, maestri, enti pubblici, federazioni, squadre, giocatori pro e organizzatori di tornei.',
    exitsEyebrow: 'Esplora Setmio Pro nel dettaglio',
    exitsTitle: 'Scegli da dove continuare.',
    exitsSubtitle:
      'Scopri la soluzione per il tuo profilo professionale, analizza i 9 moduli operativi o confronta i piani senza commissioni.',
    exits: {
      profiles: {
        badge: '8 profili professionali',
        title: 'Soluzioni per profilo',
        desc: 'Scopri come Setmio Pro si adatta a club, scuole, maestri, comuni, federazioni, squadre, atleti pro e tornei.',
        cta: 'Vedi gli 8 profili',
      },
      modules: {
        badge: '9 moduli connessi',
        title: 'Catalogo moduli',
        desc: 'Prenotazioni, scuola, tornei, POS e pagamenti, soci e staff, domotica IoT, shop, web white-label e Assistente IA.',
        cta: 'Esplora i 9 moduli',
      },
      pricing: {
        badge: '0% commissioni sui campi',
        title: 'Prezzi Setmio Pro',
        desc: 'Piani mensili o annuali (Esencial, Club & Academia, Pro 360 e Su misura) con avvio guidato.',
        cta: 'Vedi prezzi Setmio Pro',
      },
    },
    domoticaHintPre: 'Vuoi automatizzare luci LED e accessi tramite PIN?',
    domoticaHintLink: 'Vedi domotica per campi',
    ctaEyebrow: 'Setmio Pro · Attivazione guidata',
    ctaTitle: 'Pronto a centralizzare la gestione con il tuo brand?',
    ctaSubtitle:
      'Ti guidiamo nell’attivazione configurando dominio, campi, tariffe e scuola senza commissioni sulle prenotazioni.',
  },
  ca: {
    breadcrumbCurrent: 'Setmio Pro',
    heroEyebrow: 'Setmio Pro · Plataforma per a professionals del pàdel',
    heroTitle: 'Tot el teu club, escola o circuit en una sola plataforma amb la teva marca.',
    heroSubtitle:
      'Setmio Pro unifica reserves sense comissions per pista, cobraments, escola, tornejos, domòtica, web pública, app de marca blanca per a clients i personal i assistent IA omnicanal.',
    primaryCta: 'Sol·licitar alta',
    secondaryCta: 'Explorar demo',
    heroImageAlt: 'Club de pàdel real gestionat amb Setmio Pro al capvespre',
    heroClubBadge: 'El teu club · Marca blanca',
    heroStatusLabel: 'Panell de control i app del club unificats',
    platformEyebrow: 'Arquitectura Setmio Pro',
    platformTitle: 'La teva marca davant del jugador. Tot el control darrere.',
    platformSubtitle:
      'Pensada per a clubs, acadèmies, entrenadors, administracions públiques, federacions, equips i organitzadors d’esdeveniments.',
    exitsEyebrow: 'Explora Setmio Pro en detall',
    exitsTitle: 'Tria per on seguir coneixent la plataforma.',
    exitsSubtitle:
      'Consulta la solució adaptada al teu perfil professional, revisa els 9 mòduls operatius o compara plans sense comissions.',
    exits: {
      profiles: {
        badge: '8 perfils professionals',
        title: 'Solucions per perfil',
        desc: 'Descobreix com s’adapta Setmio Pro a clubs, escoles, professors, administracions, federacions, equips i tornejos.',
        cta: 'Veure els 8 perfils',
      },
      modules: {
        badge: '9 mòduls connectats',
        title: 'Catàleg de mòduls',
        desc: 'Reserves, escola, tornejos, cobraments i TPV, socis i personal, domòtica IoT, botiga, web marca blanca i assistent IA.',
        cta: 'Explorar els 9 mòduls',
      },
      pricing: {
        badge: '0% comissions per pista',
        title: 'Preus Setmio Pro',
        desc: 'Plans mensuals o anuals per escala (Esencial, Club & Academia, Pro 360 i A mida) amb migració assistida.',
        cta: 'Veure preus Setmio Pro',
      },
    },
    domoticaHintPre: 'Busques automatitzar llums LED i accessos per PIN?',
    domoticaHintLink: 'Veure domòtica per a pistes',
    ctaEyebrow: 'Setmio Pro · Alta guiada',
    ctaTitle: 'A punt per centralitzar la teva operativa amb la teva pròpia marca?',
    ctaSubtitle:
      'T’acompanyem en l’alta, configurem el teu domini i preparem les teves pistes, tarifes i escola sense comissions.',
  },
  va: {
    breadcrumbCurrent: 'Setmio Pro',
    heroEyebrow: 'Setmio Pro · Plataforma per a professionals del pàdel',
    heroTitle: 'Tot el teu club, escola o circuit en una sola plataforma amb la teua marca.',
    heroSubtitle:
      'Setmio Pro unifica reserves sense comissions per pista, cobraments, escola, tornejos, domòtica, web pública, app de marca blanca per a clients i personal i assistent IA omnicanal.',
    primaryCta: 'Sol·licitar alta',
    secondaryCta: 'Explorar demo',
    heroImageAlt: 'Club de pàdel real gestionat amb Setmio Pro al capvespre',
    heroClubBadge: 'El teu club · Marca blanca',
    heroStatusLabel: 'Panell de control i app del club unificats',
    platformEyebrow: 'Arquitectura Setmio Pro',
    platformTitle: 'La teua marca davant del jugador. Tot el control darrere.',
    platformSubtitle:
      'Pensada per a clubs, acadèmies, entrenadors, administracions públiques, federacions, equips i organitzadors d’esdeveniments.',
    exitsEyebrow: 'Explora Setmio Pro en detall',
    exitsTitle: 'Tria per on seguir coneixent la plataforma.',
    exitsSubtitle:
      'Consulta la solució adaptada al teu perfil professional, revisa els 9 mòduls operatius o compara plans sense comissions.',
    exits: {
      profiles: {
        badge: '8 perfils professionals',
        title: 'Solucions per perfil',
        desc: 'Descobrix com s’adapta Setmio Pro a clubs, escoles, professors, administracions, federacions, equips i tornejos.',
        cta: 'Veure els 8 perfils',
      },
      modules: {
        badge: '9 mòduls connectats',
        title: 'Catàleg de mòduls',
        desc: 'Reserves, escola, tornejos, cobraments i TPV, socis i personal, domòtica IoT, tenda, web marca blanca i assistent IA.',
        cta: 'Explorar els 9 mòduls',
      },
      pricing: {
        badge: '0% comissions per pista',
        title: 'Preus Setmio Pro',
        desc: 'Plans mensuals o anuals per escala (Esencial, Club & Academia, Pro 360 i A mida) amb migració assistida.',
        cta: 'Veure preus Setmio Pro',
      },
    },
    domoticaHintPre: 'Busques automatitzar llums LED i accessos per PIN?',
    domoticaHintLink: 'Veure domòtica per a pistes',
    ctaEyebrow: 'Setmio Pro · Alta guiada',
    ctaTitle: 'Preparat per a centralitzar la teua operativa amb la teua pròpia marca?',
    ctaSubtitle:
      'T’acompanyem en l’alta, configurem el teu domini i preparem les teues pistes, tarifes i escola sense comissions.',
  },
  eu: {
    breadcrumbCurrent: 'Setmio Pro',
    heroEyebrow: 'Setmio Pro · Padel profesionaleentzako plataforma',
    heroTitle: 'Zure klub, eskola edo zirkuitu osoa plataforma bakarrean zure markarekin.',
    heroSubtitle:
      'Setmio Prok pistako komisiorik gabeko erreserbak, kobrantzak, eskola, txapelketak, domotika, web publikoa, bezero eta langileentzako marka zuriko app-a eta omnikanaleko IA laguntzailea batzen ditu.',
    primaryCta: 'Alta eskatu',
    secondaryCta: 'Demoa arakatu',
    heroImageAlt: 'Setmio Prorekin kudeatutako padel kluba ilunabarrean',
    heroClubBadge: 'Zure kluba · Marka zuria',
    heroStatusLabel: 'Kontrol-panela eta klubeko app-a bateratuta',
    platformEyebrow: 'Setmio Pro Arkitektura',
    platformTitle: 'Zure marka jokalariaren aurrean. Kontrol osoa atzealdean.',
    platformSubtitle:
      'Klub, akademia, entrenatzaile, administrazio publiko, federazio, talde eta ekitaldi antolatzaileentzat diseinatua.',
    exitsEyebrow: 'Arakatu Setmio Pro xehetasunez',
    exitsTitle: 'Aukeratu nondik jarraitu plataforma ezagutzen.',
    exitsSubtitle:
      'Kontsultatu zure profil profesionalerako soluzioa, berrikusi 9 modulu operatiboak edo alderatu komisiorik gabeko planak.',
    exits: {
      profiles: {
        badge: '8 profil profesional',
        title: 'Profilaren araberako soluzioak',
        desc: 'Ikusi nola egokitzen den Setmio Pro klub, eskola, irakasle, administrazio, federazio, talde eta txapelketetara.',
        cta: '8 profilak ikusi',
      },
      modules: {
        badge: '9 modulu konektatuta',
        title: 'Moduluen katalogoa',
        desc: 'Erreserbak, eskola, txapelketak, TPV eta ordainketak, bazkideak eta langileak, IoT domotika, denda, web zuria eta IA laguntzailea.',
        cta: '9 moduluak arakatu',
      },
      pricing: {
        badge: '% 0 komisio pistako',
        title: 'Setmio Pro prezioak',
        desc: 'Hileko edo urteko planak eskalaren arabera (Esencial, Club & Academia, Pro 360 eta Neurrira) lagundutako migrazioarekin.',
        cta: 'Setmio Pro prezioak ikusi',
      },
    },
    domoticaHintPre: 'LED argiak eta PIN bidezko sarbideak automatizatu nahi dituzu?',
    domoticaHintLink: 'Ikusi pistetarako domotika',
    ctaEyebrow: 'Setmio Pro · Alta gidatua',
    ctaTitle: 'Prest zaude zure kudeaketa zure markarekin zentralizatzeko?',
    ctaSubtitle:
      'Altan laguntzen dizugu, zure domeinua konfiguratzen dugu eta pistak, tarifak eta eskola prestatzen ditugu komisiorik gabe.',
  },
  ar: {
    breadcrumbCurrent: 'Setmio Pro',
    heroEyebrow: 'Setmio Pro · منصة احترافية لإدارة البادل',
    heroTitle: 'ناديك أو أكاديميتك أو بطولاتك بالكامل في منصة واحدة بهويتك الخاصة.',
    heroSubtitle:
      'تجمع Setmio Pro حجوزات الملاعب بدون عمولة، والمدفوعات، والأكاديمية، والبطولات، والأتمتة الذكية، والموقع العام، وتطبيق العملاء والموظفين بالهوية البيضاء، والمساعد الذكي متعدد القنوات.',
    primaryCta: 'طلب الاشتراك',
    secondaryCta: 'استكشاف العرض',
    heroImageAlt: 'نادي بادل مُدار عبر Setmio Pro عند الغروب',
    heroClubBadge: 'ناديك · هوية بيضاء',
    heroStatusLabel: 'لوحة تحكم وتطبيق نادٍ موحدان',
    platformEyebrow: 'بنية Setmio Pro',
    platformTitle: 'هويتك أمام اللاعب. والتحكم الكامل خلف الكواليس.',
    platformSubtitle:
      'مصممة للأندية والأكاديميات والمدربين والجهات الحكومية والاتحادات والفرق واللاعبين المحترفين ومنظمي البطولات.',
    exitsEyebrow: 'استكشف Setmio Pro بالتفصيل',
    exitsTitle: 'اختر وجهتك التالية داخل المنصة.',
    exitsSubtitle:
      'تصفح الحلول المخصصة لدورك المهني، أو استعرض الوحدات التشغيلية التسع، أو قارن خطط الأسعار بدون عمولة.',
    exits: {
      profiles: {
        badge: '8 ملفات احترافية',
        title: 'حلول حسب الملف المهني',
        desc: 'اكتشف كيف تتكيف Setmio Pro مع الأندية والمدارس والمدربين والبلديات والاتحادات والفرق والمنظمين.',
        cta: 'عرض الملفات الثمانية',
      },
      modules: {
        badge: '9 وحدات مترابطة',
        title: 'دليل الوحدات التشغيلية',
        desc: 'الحجوزات، الأكاديمية، البطولات، المدفوعات ونقطة البيع، الأعضاء والموظفين، الأتمتة الذكية، المتجر، الموقع والمحاور الذكي.',
        cta: 'استكشاف الوحدات التسع',
      },
      pricing: {
        badge: '0% عمولة على الحجوزات',
        title: 'أسعار Setmio Pro',
        desc: 'خطط شهرية أو سنوية مرنة (Esencial و Club & Academia و Pro 360 وخطط مخصصة) مع ترحيل بيانات مُرشد.',
        cta: 'عرض أسعار Setmio Pro',
      },
    },
    domoticaHintPre: 'هل تبحث عن أتمتة إضاءة LED والأقفال برمز PIN؟',
    domoticaHintLink: 'استعراض أتمتة الملاعب',
    ctaEyebrow: 'Setmio Pro · تفعيل مُرشد',
    ctaTitle: 'مستعد لتوحيد عمليات ناديك بهويتك الخاصة؟',
    ctaSubtitle:
      'نرافقك في التفعيل ونضبط نطاقك وملاعبك وأسعارك وأكاديميتك دون أي عمولة على كل حجز.',
  },
};

export function getProOverviewCopy(language: SupportedLanguage): ProOverviewCopy {
  return PRO_COPY[language] || PRO_COPY.es;
}
