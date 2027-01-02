import type { PagesCopy } from '../pagesCopy';

export const FR_PAGES: PagesCopy = {
  contact: {
    pageTitle: 'Contact et Support — Setmio',
    breadcrumbCurrent: 'Contact',
    eyebrow: 'Contact Direct Setmio',
    title: 'Contactez l’équipe technique et commerciale de Setmio.',
    subtitle:
      'Conseil technique et commercial pour clubs, académies, coachs, municipalités, fédérations, équipes, joueurs pro et organisateurs d’événements.',
    aiHintPre:
      'Pour parler avec notre équipe, utilisez ce formulaire aux heures ouvrées. Pour des réponses instantanées, ouvrez l’',
    aiHintStrong: 'Assistant IA',
    aiHintPost: ' dans l’en-tête.',
    writeEmail: 'Envoyer un email',
    channels: {
      sales: {
        title: 'Commercial & Démos',
        desc: 'Présentations personnalisées selon votre profil, modules actifs et nombre de terrains.',
      },
      support: {
        title: 'Support Technique & Contrôle',
        desc: 'Questions sur les tableaux électriques, l’éclairage LED, l’accès par PIN et les paiements.',
      },
      partners: {
        title: 'Secteur Public & Fédérations',
        desc: 'Dossiers techniques, marchés publics et conventions multi-sites.',
      },
    },
    form: {
      eyebrow: 'Formulaire de Contact',
      title: 'Décrivez les besoins de votre structure',
      successTitle: 'Demande reçue avec succès',
      successDesc: 'Un spécialiste étudiera votre demande et vous répondra aux heures ouvrées.',
      toastTitle: 'Demande envoyée',
      toastDesc: 'Notre équipe va examiner vos informations et vous recontacter rapidement.',
      errEmail: 'Saisissez une adresse email valide.',
      errPhone: 'Saisissez un numéro de téléphone valide.',
      errEntity: 'Sélectionnez votre profil d’organisation.',
      errRgpd: 'Acceptez la politique de confidentialité pour envoyer votre demande.',
      nameLabel: 'Nom complet *',
      namePlaceholder: 'ex. Julien Moreau',
      emailLabel: 'Email *',
      emailPlaceholder: 'contact@votreclub.fr',
      phoneLabel: 'Téléphone / WhatsApp *',
      phonePlaceholder: '+33 6 12 34 56 78',
      entityLabel: 'Profil de structure *',
      entityPlaceholder: 'Choisissez votre profil',
      entityOptions: {
        club: 'Club de padel / complexe sportif',
        school: 'Académie ou école',
        coach: 'Coach ou moniteur',
        council: 'Collectivité publique / mairie',
        federation: 'Fédération régionale ou nationale',
        team: 'Équipe indépendante ou de ligue',
        pro: 'Joueur professionnel',
        events: 'Organisateur d’événements',
      },
      courtsLabel: 'Terrains, sites ou effectif',
      courtsPlaceholder: 'ex. 6 terrains ou 120 élèves',
      messageLabel: 'Message *',
      messagePlaceholder: 'Précisez vos objectifs, échéances ou questions sur les modules, l’installation et la domotique...',
      rgpdPre: 'J’accepte le traitement de mes données selon les ',
      rgpdNotice: 'Mentions Légales',
      rgpdMid: ' et la ',
      rgpdPrivacy: 'Politique de Confidentialité',
      rgpdPost: ' de Setmio.',
      submitting: 'Envoi en cours...',
      submit: 'Envoyer la demande',
    },
    guarantees: {
      title: 'Garanties opérationnelles Setmio',
      items: [
        'Déploiement guidé et migration assistée sans interrompre votre club.',
        'Zéro commission par réservation et zéro retenue sur vos encaissements.',
        'Hébergement dans l’Union Européenne conforme au RGPD.',
        'Support technique et accompagnement direct.',
      ],
    },
    phoneBlock: {
      eyebrow: 'Ligne téléphonique directe',
      desc: 'Vous préférez échanger par téléphone sur le déploiement, les offres ou la domotique ? Appelez directement notre équipe.',
    },
    faq: {
      eyebrow: 'Questions Fréquentes',
      title: 'Questions courantes avant de démarrer',
      items: [
        {
          q: 'Comment fonctionne l’abonnement et que comprend la mise en service initiale ?',
          a: 'Frais de déploiement uniques : établis sur devis selon votre structure. Ils incluent la configuration des terrains, des grilles tarifaires, votre domaine sécurisé, le paiement direct et l’import structuré des membres.',
        },
        {
          q: 'Comment s’effectue la migration de données depuis notre outil actuel ?',
          a: 'Lors de la mise en route accompagnée, notre équipe technique importe votre base membres, soldes portefeuille, groupes d’académie et réservations futures sans stopper votre activité.',
        },
        {
          q: 'Que faut-il pour installer l’éclairage automatique et les serrures par PIN ?',
          a: 'Nous fournissons le schéma électrique pour le pilotage LED automatique et les serrures compatibles. Un électricien qualifié réalise le raccordement en tableau sans gros œuvre.',
        },
        {
          q: 'Y a-t-il des commissions sur les réservations ou les paiements partagés ?',
          a: 'Non. Setmio fonctionne par abonnement mensuel ou annuel fixe après la mise en service. 100 % des règlements des joueurs sont versés directement sur le compte bancaire de votre structure.',
        },
        {
          q: 'Collectivités, fédérations, coachs ou joueurs pro peuvent-ils souscrire ?',
          a: 'Oui. Nous proposons des formules dédiées aux coachs, équipes et athlètes pro, ainsi que des déploiements complets pour clubs, académies et solutions sur mesure pour mairies et fédérations.',
        },
        {
          q: 'Comment Setmio protège-t-il notre relation directe avec nos membres ?',
          a: 'Votre site et votre application installable fonctionnent sous votre marque blanche et votre propre domaine. Setmio n’affiche jamais de clubs concurrents ni ne redirige vos joueurs.',
        },
      ],
    },
  },
  demos: {
    pageTitle: 'Environnements Démo Interactifs — Setmio',
    breadcrumbCurrent: 'Démos',
    eyebrow: 'Setmio Pro · Environnements Interactifs',
    title: 'Explorez chaque profil Setmio en direct.',
    subtitle:
      'Choisissez un compte de démonstration pour tester le planning, la marque blanche et les droits réels de chaque rôle.',
    filterAria: 'Filtrer les environnements de démonstration',
    filters: {
      all: 'Toutes les démos',
      business: 'Clubs, Événements & Pros',
      player: 'Setmio Player',
    },
    entryLabel: 'Accès principal',
    setmioLabel: 'Marque Setmio',
    whiteLabelClubLabel: 'Marque blanche du club',
    whiteLabelLabel: 'Marque blanche',
    circuitLabel: 'Circuit',
    scopeLabel: 'Périmètre',
    playerAppLabel: 'App Setmio',
    envLabel: 'Environnement',
    cards: {
      club: {
        tag: 'Club sportif',
        title: 'Administrateur Club',
        desc: 'Gestion complète de club avec planning multi-sites, réservations, caisse TPV, domotique et application du club.',
        person: 'Mateo Varela · Administrateur',
        setmioRoles: 'Administrateur, Accueil et Coach',
        whiteLabelRoles: 'Joueur du club',
        cta: 'Ouvrir la Démo Club',
      },
      academy: {
        tag: 'Académie et école',
        title: 'Académie / École',
        desc: 'Gestion d’école par niveaux, équipe pédagogique, cours, inscriptions et évaluations élèves.',
        person: 'Iago Barreiro · Directeur d’école',
        setmioRoles: 'Administration de l’école',
        whiteLabelRoles: 'Élève',
        cta: 'Ouvrir la Démo Académie',
      },
      coach: {
        tag: 'Coach indépendant',
        title: 'Coach Indépendant',
        desc: 'Agenda personnel, carnets de séances, suivi technique et encaissements directs du coach.',
        person: 'Carlos Varela · Coach Pro',
        setmioRoles: 'Espace Coach et Joueur',
        whiteLabelRoles: 'Élève',
        ownSub: 'Dédié',
        cta: 'Ouvrir la Démo Coach',
      },
      proAthlete: {
        tag: 'Athlète Pro',
        title: 'Athlète Professionnel',
        desc: 'Calendrier de compétition, accords sponsors, exhibitions et portail personnel.',
        person: 'Martín Sánchez · Athlète Pro',
        setmioRoles: 'Athlète professionnel',
        circuitVal: 'Premier Padel / FIP',
        cta: 'Ouvrir la Démo Athlète Pro',
      },
      organizer: {
        tag: 'Organisateur',
        title: 'Organisateur d’Événements',
        desc: 'Tournois, ligues multi-sites, tableaux automatiques, classements et sponsors du circuit.',
        person: 'Nacho Castro · Organisateur',
        setmioRoles: 'Organisateur d’événements',
        scopeVal: 'Tournois, Ligues & Sites',
        cta: 'Ouvrir la Démo Organisateur',
      },
      player: {
        tag: 'App B2C',
        title: 'Setmio Player',
        desc: 'Application joueur avec statistiques, analyse des paires, assistant IA et accès multi-clubs.',
        person: 'Carlos Méndez · Joueur',
        appVal: 'Setmio Player',
        envVal: 'Multi-clubs, sans marque tierce',
        cta: 'Ouvrir Setmio Player',
      },
    },
    footerNote:
      'Chaque démo s’ouvre sur son profil principal et permet de basculer entre les rôles propres à cet environnement sans perdre votre session.',
    ctaBanner: {
      eyebrow: 'Setmio Pro · Offres avec accompagnement',
      title: 'Prêt à lancer Setmio sous votre propre marque ?',
      subtitle:
        'Démarrez votre inscription avec mise en service guidée, migration des données et zéro commission par réservation.',
      secondaryLabel: 'Voir tarifs et offres',
    },
  },
  blog: {
    pageTitleList: 'Blog & Guides Opérationnels — Setmio',
    pageTitleNotFound: 'Article introuvable — Blog Setmio',
    pageTitleSuffix: ' — Blog Setmio',
    breadcrumbCurrent: 'Blog',
    listEyebrow: 'Publications Setmio',
    listTitle: 'Guides opérationnels et standards de gestion pour le padel.',
    listSubtitle:
      'Analyses pratiques sur l’automatisation des terrains, la marque blanche, les académies et la rentabilité.',
    searchLabel: 'Rechercher des articles',
    searchPlaceholder: 'Rechercher un article...',
    searchBtn: 'Rechercher',
    clearSearchAria: 'Effacer la recherche',
    filterAria: 'Filtrer les articles par catégorie',
    categories: {
      all: 'Tous',
      domotica: 'Tech & Éclairage',
      gestion: 'Gestion de Clubs',
      finanzas: 'Occupation & Tarifs',
      escuelas: 'Écoles & Tournois',
    },
    noResultsTitle: 'Aucune publication ne correspond à votre recherche.',
    noResultsDesc: 'Essayez un autre mot-clé ou réinitialisez le filtre pour parcourir tous nos guides.',
    noResultsReset: 'Réinitialiser les filtres',
    readMore: 'Lire',
    readingTimeShort: 'min',
    readingTimeFull: 'min de lecture',
    shareBtn: 'Partager',
    shareCopiedTitle: 'Lien copié',
    shareCopiedDescTemplate: 'Lien de « {title} » copié dans le presse-papiers.',
    backToList: 'Retour aux publications',
    relatedTitle: 'Articles associés',
    viewAll: 'Voir tout le blog',
    prevArticleAria: 'Article précédent',
    nextArticleAria: 'Article suivant',
    carouselAria: 'Carrousel d’articles associés',
    carouselDotAriaTemplate: 'Aller à la position {idx} sur {total}',
    notFound: {
      breadcrumb: 'Article introuvable',
      eyebrow: 'Erreur 404 · Publication indisponible',
      title: 'Nous n’avons pas trouvé l’article demandé.',
      descBefore: 'L’adresse ',
      descAfter: ' ne correspond à aucun guide publié actuellement.',
      viewAllBtn: 'Voir toutes les publications',
      homeBtn: 'Retour à l’accueil',
    },
    ctaBanner: {
      eyebrow: 'Setmio Pro · Abonnement modulaire avec déploiement guidé',
      title: 'Appliquez ces bonnes pratiques dans votre structure',
      subtitle:
        'Nous configurons votre plateforme sur votre domaine dédié avec mise en service accompagnée et zéro commission par terrain.',
      secondaryLabel: 'Explorer la démo',
    },
    posts: {
      'corp-blog-1': {
        category: 'Tech & Éclairage',
        title: 'Automatisation des terrains et lumières : réduire la facture électrique et élargir les horaires sans accueil',
        summary:
          'Éclairer des pistes vides et remettre des clés à la main pénalise les créneaux creux : voici comment fonctionnent tableaux connectés et serrures à code PIN temporaire.',
        author: 'Équipe Technique Setmio',
        content: `L’automatisation de l’éclairage et du contrôle d’accès constitue aujourd’hui l’un des principaux leviers de rentabilité pour les clubs de padel.

Dépendre d’une présence permanente à l’accueil pour actionner des interrupteurs manuels et distribuer des clés génère des coûts fixes élevés et du gaspillage électrique dès qu’un court reste allumé sans joueurs.

### 1. Pilotage automatique de l’éclairage sur court

Grâce au module connecté dans le tableau électrique de chaque terrain :

- **Allumage programmé de courtoisie :** Les projecteurs LED s’allument automatiquement 5 minutes avant le début du créneau.
- **Extinction différée de sécurité :** La lumière reste active 10 minutes après la fin du match afin de ranger le matériel sereinement.
- **Continuité hors connexion :** Le planning horaire reste stocké en mémoire locale pour fonctionner même lors d’une coupure internet passagère.

### 2. Contrôle d’accès autonome par serrure électronique

Les digicodes extérieurs suppriment la contrainte des clés physiques :

- **Code PIN unique par réservation :** Dès confirmation sur le web ou l’application membre, Setmio génère un code PIN à 4 chiffres suivi de dièse (#).
- **Fenêtre horaire stricte :** Le code ouvre l’accès de 10 minutes avant jusqu’à 10 minutes après le créneau réservé.
- **Journal des entrées en temps réel :** Chaque ouverture est enregistrée dans l’historique de Setmio Pro.

### 3. Impact opérationnel au quotidien

Automatiser éclairage et serrures supprime la consommation inutile et permet d’ouvrir des créneaux tôt le matin ou tard le soir sans allonger les plages d’accueil.`,
      },
      'corp-blog-2': {
        category: 'Gestion de Clubs',
        title: 'Marque Blanche en Padel : pourquoi les clubs leaders choisissent leur propre App et site natif',
        summary:
          'Quand un joueur réserve hors de votre canal, il voit des clubs concurrents : ce qui change avec votre domaine propre et une app installable sans intermédiaire.',
        author: 'Rédaction Setmio',
        content: `Pendant des années, de nombreux complexes sportifs ont dépendu de places de marché tierces pour gérer leurs réservations. Les dirigeants constatent aujourd’hui que ce modèle dilue leur marque et coupe le lien direct avec leurs membres.

### 1. Le coût caché des agrégateurs de réservation

Lorsqu’un adhérent passe par un portail générique, l’application met en avant les disponibilités de clubs concurrents voisins. Le club paie des commissions récurrentes sur ses propres habitués.

### 2. Les atouts de la Marque Blanche Setmio Pro

Chaque club bénéficie d’un écosystème 100 % personnalisé :

- **Domaine web dédié en HTTPS :** Exemple : *reserver.votreclubpadel.fr*.
- **Couleurs et blason officiels :** L’interface porte intégralement l’identité de votre centre.
- **Application mobile installable :** L’icône du club sur l’écran d’accueil des membres sans barrière de store.
- **Zéro commission par réservation :** 100 % des recettes terrains, cours et tournois arrivent directement sur le compte bancaire du club.

### 3. Meilleure fidélisation sur votre canal direct

En réunissant réservations, académie, parties ouvertes et boutique sous votre identité, vos joueurs reviennent directement chez vous sans distraction externe.`,
      },
      'corp-blog-3': {
        category: 'Occupation & Tarifs',
        title: 'Tarification dynamique et monétisation des heures creuses pour maximiser le taux d’occupation',
        summary:
          'Les matinées en semaine pèsent lourd dans la marge annuelle : grilles horaires, porte-monnaie bonifié et matchs ouverts fluidifient la demande.',
        author: 'Équipe Produit Setmio',
        content: `Le véritable enjeu d’un club n’est pas de remplir les terrains entre 18 h et 22 h, mais de rentabiliser les heures calmes en semaine le matin et en début d’après-midi.

### 1. Grilles tarifaires automatiques (Heures pleines / creuses)

Le moteur de planning Setmio gère des tarifs granulaires selon le créneau :

- **Tarif Heures Creuses :** Tarifs incitatifs pour télétravailleurs, seniors et étudiants jouant avant 17 h.
- **Tarif Heures Pleines :** Grille standard ou premium en soirée et le week-end.

### 2. Porte-monnaie club avec recharges bonifiées

Le crédit interne sécurise la trésorerie du complexe :

- **Bonus valable en heures creuses :** Récompensez les recharges utilisables sur les créneaux calmes de journée.
- **Paiement partagé entre les 4 joueurs :** Chacun règle sa part avant d’entrer sur le court, sans encaissement de monnaie au comptoir.

### 3. Matchs ouverts Play! pour combler les créneaux

Lorsqu’il manque 1 ou 2 joueurs, l’alerte automatique prévient les membres de niveau équivalent par WhatsApp ou notification mobile.`,
      },
      'corp-blog-4': {
        category: 'Écoles & Tournois',
        title: 'Gestion unifiée des académies et tournois : réduire la charge administrative manuelle',
        summary:
          'Tableurs et groupes dispersés multiplient les erreurs à chaque trimestre ; unifier niveaux, prélèvements SEPA et tableaux fait gagner des heures chaque semaine.',
        author: 'Pôle Formation Setmio',
        content: `Piloter une école de padel multi-niveaux et organiser des tournois le week-end devient vite ingérable à coup de fichiers tableur et de discussions WhatsApp dispersées.

### 1. Module École et Académies

Setmio Pro automatise tout le cycle pédagogique :

- **Groupes par niveau et âge :** Constitution d’équipes homogènes affectées aux courts et aux coachs.
- **Planning visuel des entraîneurs :** Affectation claire sans conflit d’horaires ni double réservation.
- **Prélèvements SEPA automatiques :** Encaissement mensuel sans relance manuelle ni suivi papier.

### 2. Compétitions, Ligues et Tournois

Organisez des épreuves fluides sous votre propre marque :

- **Inscription et paiement en ligne par paire :** Clôture automatique dès que le tableau est complet.
- **Génération automatique des tableaux :** Phases de poules, tableau final et consolante.
- **Scores en direct sur mobile :** Chaque participant consulte son prochain horaire et le classement en temps réel.`,
      },
    },
  },
  legal: {
    pageTitle: 'Mentions Légales & Protection des Données — Setmio',
    breadcrumbCurrent: 'Mentions Légales',
    backLabel: 'Retour à l’accueil',
    eyebrow: 'Transparence & Conformité',
    title: 'Mentions Légales & Protection des Données',
    entityAddressCorp: 'Espagne · Union Européenne',
    tabAria: 'Sections légales',
    tabs: {
      all: 'Document complet',
      notice: 'Mentions légales',
      privacy: 'Confidentialité & RGPD',
      cookies: 'Politique de Cookies',
      terms: 'Conditions d’utilisation',
    },
    notice: {
      heading: '1. Mentions Légales et Identification',
      p1Before:
        'Conformément aux obligations légales européennes et à l’article 10 de la loi 34/2002 (LSSI-CE), ce portail est exploité par ',
      p1Mid: ', opérant au sein de ',
      p1Email: ' avec l’adresse de contact ',
      p2Before: 'L’infrastructure cloud en marque blanche est fournie par ',
      p2After: ' avec cloisonnement strict des données par organisation.',
      marianoIntro: 'Coordonnées légales complètes de la société éditrice (en attente d’insertion définitive) :',
      labelHolder: 'Titulaire / Raison sociale :',
      labelAddress: 'Siège social :',
      labelTaxId: 'Identifiant fiscal (CIF / NIF) :',
      labelRegistry: 'Immatriculation :',
    },
    privacy: {
      heading: '2. Confidentialité et Protection des Données (RGPD)',
      p1: 'Conformément au Règlement (UE) 2016/679 (RGPD), les données personnelles recueillies via les formulaires ou réservations sont traitées exclusivement pour fournir les services demandés et répondre aux demandes techniques ou commerciales.',
      p2Before:
        'Les données sont hébergées sur des serveurs situés dans l’Union Européenne avec chiffrement en transit et au repos. Vous pouvez exercer vos droits d’accès, de rectification ou de suppression en écrivant à ',
    },
    cookies: {
      heading: '3. Politique de Cookies',
      intro:
        'Les cookies et dispositifs de stockage navigateur équivalents permettent à la plateforme de conserver les informations techniques indispensables à une navigation sûre et fluide.',
      items: [
        {
          title: 'Cookies techniques et de session :',
          desc: 'strictement nécessaires à l’authentification sécurisée, à la protection des formulaires et à la continuité de navigation.',
        },
        {
          title: 'Stockage des préférences :',
          desc: 'mémorise les choix explicites de l’utilisateur tels que le thème clair/sombre, la langue ou les filtres d’affichage.',
        },
        {
          title: 'Mesure et analytique :',
          desc: 'le cas échéant, fournit des statistiques agrégées pour détecter les anomalies techniques et améliorer l’ergonomie sans profilage publicitaire invasif.',
        },
      ],
      outroBefore:
        'Vous pouvez autoriser, bloquer ou supprimer les cookies via les paramètres de votre navigateur (Chrome, Safari, Firefox ou Edge). Pour toute question relative à cette politique, écrivez à ',
      configureBtn: 'Configurer les préférences de cookies',
    },
    terms: {
      heading: '4. Conditions Générales de Service',
      corpItems: [
        'Les abonnements Setmio Pro s’entendent sans commission sur les réservations et avec mise en service guidée par notre équipe.',
        'Chaque client reste à tout moment plein propriétaire de sa base membres, de ses données comptables et de son nom de domaine.',
        'Les prestataires de paiement connectés reversent directement sur le compte bancaire désigné par chaque organisation.',
      ],
    },
  },
  login: {
    loginPageTitle: 'Connexion utilisateur — Setmio',
    forgotPageTitle: 'Mot de passe oublié — Setmio',
    backHome: 'Retour à l’accueil',
    loginTitle: 'Connexion Utilisateurs Setmio',
    loginSub: 'Accédez à vos réservations, matchs ouverts, tournois et espace de gestion',
    forgotTitle: 'Réinitialiser le mot de passe',
    forgotSub: 'Saisissez l’adresse email de votre compte pour recevoir un lien de réinitialisation.',
    googleBtn: 'Continuer avec Google · Bientôt disponible',
    googleToastTitle: 'Google',
    googleToastDesc: 'La connexion avec Google arrive bientôt',
    emailLabel: 'Adresse email',
    emailPlaceholder: 'vous@exemple.fr',
    passwordLabel: 'Mot de passe',
    showPasswordAria: 'Afficher le mot de passe',
    hidePasswordAria: 'Masquer le mot de passe',
    rememberMe: 'Se souvenir de moi',
    forgotLink: 'Mot de passe oublié ?',
    submitLogin: 'Accéder à mon compte',
    submittingLogin: 'Connexion...',
    invalidCredsFallback: 'Échec de l’authentification. Vérifiez vos identifiants.',
    noAccount: 'Pas encore de compte ?',
    registerLink: 'Demander l’inscription',
    recoveryLabel: 'Email de votre compte',
    recoverySubmit: 'Envoyer le lien de récupération',
    recoverySentTitle: 'Instructions envoyées',
    recoverySentBefore: 'Si un compte est associé à ',
    recoverySentAfter: ', vous recevrez un email avec le lien de réinitialisation.',
    recoveryToastTitle: 'Demande envoyée',
    recoveryToastDesc: 'Si un compte correspond à cette adresse, vous recevrez les instructions de réinitialisation.',
    backToAccess: 'Retour à la connexion',
  },
  register: {
    pageTitleTemplate: 'Inscription · Étape {step} sur 4 — Setmio',
    stepCounterTemplate: 'Étape {step} sur 4',
    backHome: 'Retour à l’accueil',
    googleBtn: 'Continuer avec Google · Bientôt disponible',
    googleToastTitle: 'Google',
    googleToastDesc: 'La connexion avec Google arrive bientôt',
    urlPlanRefLabel: 'Offre sélectionnée :',
    planNames: { essential: 'Esencial', pro: 'Pro 360', club: 'Club & Academia' },
    ecosystemLabel: 'Choisissez votre écosystème',
    ecosystemAria: 'Sélectionner l’écosystème',
    proTitle: 'Setmio Pro',
    proDesc: 'Organisations et professionnels',
    playerTitle: 'Setmio Player',
    playerDesc: 'Joueurs et membres',
    profileSelectLabel: 'Type de structure ou profil professionnel *',
    profileSelectPlaceholder: 'Sélectionnez votre profil...',
    profileHelperText: 'Choisissez le profil correspondant à votre club, académie ou activité pour adapter le formulaire.',
    playerCardTitle: 'Compte Personnel Setmio Player',
    playerCardDesc:
      'Réservez vos terrains, suivez vos statistiques, analysez vos paires et accédez à vos clubs depuis un espace personnel unique.',
    playerSummaryLabel: 'Setmio Player · Joueur et Membre',
    proUnselectedSummaryLabel: 'Setmio Pro · Profil à sélectionner',
    profileBarPrefix: 'Profil :',
    changeBtn: 'Modifier',
    nameLabel: 'Nom complet *',
    namePlaceholder: 'Ex. Julien Moreau',
    emailLabel: 'Email *',
    emailPlaceholder: 'vous@exemple.fr',
    phoneLabel: 'Téléphone *',
    phonePlaceholder: '+33 6 12 34 56 78',
    passwordLabel: 'Mot de passe *',
    passwordPlaceholder: 'Minimum 6 caractères',
    showPasswordAria: 'Afficher le mot de passe',
    hidePasswordAria: 'Masquer le mot de passe',
    passStrength: {
      empty: 'Minimum 6 caractères',
      short: 'Trop court (6 caractères min.)',
      strong: 'Mot de passe robuste',
      medium: 'Sécurité moyenne',
    },
    headings: {
      1: { title: 'Choisissez votre profil Setmio', subtitle: 'Indiquez si vous gérez une structure sportive ou souhaitez votre espace joueur.' },
      2: { title: 'Créez votre compte d’accès', subtitle: 'Renseignez les coordonnées du titulaire pour initialiser votre espace.' },
      3: { title: 'Configurez votre profil opérationnel', subtitle: 'Adaptez les paramètres initiaux à votre activité sur piste.' },
      4: { title: 'Confirmez et activez votre espace', subtitle: 'Vérifiez le récapitulatif avant de finaliser votre inscription.' },
    },
    step3: {
      academyNameLabel: 'Nom de l’Académie ou École *',
      councilNameLabel: 'Mairie ou Service des Sports *',
      clubNameLabel: 'Nom du Club ou Complexe *',
      clubNamePlaceholder: 'Ex. Padel Club Lyon Nord',
      courtsLabel: 'Nombre de terrains',
      courtOptionSingleTemplate: '{n} terrains',
      courtOptionPlus: '12+ terrains',
      cityLabel: 'Ville *',
      cityPlaceholder: 'Ex. Lyon',
      domoticaTitle: 'Automatisation éclairage et accès',
      domoticaDesc: 'Connecter allumage LED et serrures à code PIN temporaire.',
      teamNameLabel: 'Nom de l’Équipe *',
      federationNameLabel: 'Nom de la Fédération *',
      organizerNameLabel: 'Nom du Circuit ou Tournoi *',
      entityPlaceholder: 'Ex. Circuit Régional',
      categoryLabel: 'Catégorie',
      scopeLabel: 'Périmètre',
      cityScopeLabel: 'Ville / Zone *',
      cityScopePlaceholder: 'Ex. Marseille',
      coachModeLabel: 'Statut d’exercice',
      coachModes: ['Indépendant / Libéral', 'Salarié en Club Sportif', 'Directeur d’Académie Padel'],
      coachCertLabel: 'Diplôme officiel',
      coachCerts: ['TFP Padel / Moniteur National', 'Éducateur Régional', 'Licence STAPS / BEES'],
      coachExpLabel: 'Expérience',
      coachExps: ['1 - 3 ans', '3 - 6 ans', 'Plus de 6 ans'],
      proCircuitLabel: 'Circuit principal',
      proCircuits: ['Premier Padel / FIP', 'FIP Tour / A1 Padel', 'Circuit National Élite'],
      proRankingLabel: 'Catégorie / Classement',
      playerLevelLabel: 'Niveau de jeu estimé',
      levelLabels: {
        beginner: 'Initiation (1.0 - 2.0)',
        intermediateLow: 'Intermédiaire (2.5 - 3.0)',
        intermediateHigh: 'Confirmé (3.5 - 4.0)',
        competition: 'Compétition (4.5 - 5.0)',
        pro: 'Haut Niveau / Pro (5.5+)',
      },
      handLabel: 'Main dominante',
      handRight: 'Droitier',
      handLeft: 'Gaucher',
      positionLabel: 'Côté de jeu',
      posDrive: 'Droite',
      posReves: 'Gauche',
      posBoth: 'Les deux',
    },
    step4: {
      summaryTitle: 'Récapitulatif d’inscription',
      pendingValue: 'En attente',
      profileLabel: 'Profil :',
      nameLabel: 'Nom :',
      emailLabel: 'Email :',
      phoneLabel: 'Téléphone :',
      entityLabel: 'Structure :',
      cityLabel: 'Ville :',
      whatsappOptIn: 'Recevoir les confirmations de réservation et alertes par WhatsApp.',
      acceptPre: 'J’accepte les ',
      termsLink: 'Conditions d’Utilisation',
      acceptMid: ' et la ',
      privacyLink: 'Politique de Confidentialité',
      acceptPost: ' de Setmio.',
    },
    backBtn: 'Retour',
    continueBtn: 'Continuer',
    submitBtn: 'Confirmer et activer',
    submittingBtn: 'Activation en cours...',
    alreadyAccount: 'Vous avez déjà un compte ?',
    accessBtn: 'Se connecter',
    warnings: {
      selectProfileTitle: 'Sélectionnez votre profil',
      selectProfileDesc: 'Choisissez un profil Setmio Pro dans la liste pour continuer.',
      fillFieldsTitle: 'Champs obligatoires incomplets',
      fillFieldsDesc: 'Saisissez un nom, un email valide, un numéro valide et un mot de passe d’au moins 6 caractères.',
      entityFieldsTitle: 'Informations manquantes',
      entityFieldsDesc: 'Indiquez le nom et la ville ou zone de votre structure pour continuer.',
      termsTitle: 'Conditions requises',
      termsDesc: 'Acceptez les Conditions d’Utilisation et la Politique de Confidentialité pour continuer.',
      authErrorTitle: 'Erreur d’authentification',
      authErrorFallback: 'Échec de l’inscription.',
    },
    success: {
      supabaseTitle: 'Inscription terminée',
      supabaseDesc: 'Compte créé avec succès. Profil associé.',
      playerTitle: 'Profil Setmio Player Créé',
      playerDescTemplate: 'Bienvenue {name}. Votre fiche joueur est active.',
      coachTitle: 'Profil Setmio Pro Activé',
      coachDescTemplate: 'Bienvenue {name}. Votre espace {target} est prêt.',
      adminTitle: 'Espace Setmio Pro Activé',
      adminDescTemplate: 'Bienvenue sur Setmio Pro. {target} est actif.',
    },
    proProfiles: [
      { id: 'club', title: 'Clubs', desc: 'Terrains, réservations, caisse TPV, domotique et marque blanche.' },
      { id: 'academy', title: 'Écoles', desc: 'Groupes, inscriptions, coachs et évaluations.' },
      { id: 'coach', title: 'Coachs', desc: 'Agenda privé, élèves, carnets et encaissements.' },
      { id: 'council', title: 'Collectivités Publiques', desc: 'Terrains municipaux, tarifs publics et résidents.' },
      { id: 'federation', title: 'Fédérations', desc: 'Licences officielles, circuits, feuilles de match et classements.' },
      { id: 'team', title: 'Équipes', desc: 'Effectifs, convocations, compositions et résultats.' },
      { id: 'pro_player', title: 'Joueur Professionnel', desc: 'Calendrier, sponsors, stages et marque personnelle.' },
      { id: 'organizer', title: 'Organisateur d’événements', desc: 'Tournois, inscriptions, tableaux et circuits.' },
    ],
  },
};
