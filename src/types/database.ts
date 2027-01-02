import { SupportedLanguage } from '../lib/i18n';

export type TenantType =
  | 'PADEL_CLUB'
  | 'ACADEMY'
  | 'COACH'
  | 'PRO_PLAYER'
  | 'ONLINE_STORE'
  | 'TOURNAMENT_ORGANIZER'
  | 'TEAM'
  | 'PROFESSIONAL';

export type UserRole =
  | 'SUPERADMIN'
  | 'TENANT_OWNER'
  | 'TENANT_ADMIN'
  | 'RECEPTION'
  | 'COACH'
  | 'PLAYER'
  | 'TOURNAMENT_ORGANIZER'
  | 'STORE_MANAGER'
  | 'ACADEMY_MANAGER'
  | 'TEAM_MANAGER'
  | 'PROFESSIONAL_PLAYER'
  | 'PARENT_OR_GUARDIAN'
  | 'STAFF';

export type PlanTier = 'free' | 'starter' | 'pro' | 'elite';

export interface Plan {
  id: PlanTier;
  name: string;
  description: string;
  priceMonthly: number;
  priceYearly: number;
  currency: string;
  maxCourts: number;
  maxUsers: number;
  hasPublicWeb: boolean;
  hasCustomDomain: boolean;
  hasAcademy: boolean;
  hasTournaments: boolean;
  hasStore: boolean;
  hasAiAgent: boolean;
  hasSmartCourtAutomation: boolean;
  hasPosModule: boolean;
  storageLimitMb: number;
  badge?: string;
}

export interface TenantBranding {
  logoUrl?: string;
  iconUrl?: string;
  primaryColor: string; // e.g. '#0B1A2D'
  secondaryColor: string; // e.g. '#0B1A2D'
  accentColor: string; // e.g. '#B7F229'
  fontFamily?: 'plus-jakarta' | 'manrope' | 'outfit' | 'oswald';
  publicThemeMode?: 'light' | 'dark' | 'system';
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta?: string;
  heroSecondaryCta?: string;
  heroImageUrl: string;
  heroMediaType?: 'image' | 'video' | 'minimal';
  heroVideoUrl?: string;
  badgeText: string;
  footerDescription?: string;
  seoTitle?: string;
  seoDescription?: string;
  ogImageUrl?: string;
  memberFeeNote?: string;
  memberRulesNote?: string;
}

export interface TenantDomain {
  id: string;
  tenantId: string;
  hostname: string;
  isPrimary: boolean;
  isCustom: boolean;
  status: 'pending_verification' | 'dns_configured' | 'ssl_generating' | 'active' | 'failed';
  dnsExpected: {
    type: 'CNAME' | 'A';
    name: string;
    value: string;
    ttl: number;
  };
  dnsVerifiedAt?: string;
  sslActive: boolean;
}

export interface SponsorItem {
  id: string;
  name: string;
  category: string;
  logoText: string;
  websiteUrl?: string;
}

export interface Tenant {
  id: string;
  slug: string; // 'sanmateo', 'martinsanchez', 'galiciastore', etc.
  custom_domain?: string | null; // e.g. 'padelsanmateo.com'
  name: string;
  shortName: string;
  taxId?: string;
  type: TenantType;
  planId: PlanTier;
  status: 'active' | 'suspended' | 'trial';
  isDemo: boolean;
  demo_locked?: boolean; // Section 10: locked demo tenant properties
  supportedLanguages: (SupportedLanguage | 'sv' | 'es-AR')[];
  defaultLanguage?: SupportedLanguage | 'sv' | 'es-AR';
  country: string;
  city: string;
  region: string;
  address: string;
  timezone: string;
  currency: string;
  locale: string;
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  branding: TenantBranding;
  /** Public routes available to this club's white-label website. */
  publicPages?: string[];
  domains: TenantDomain[];
  settings: {
    bookingAdvanceDays: number;
    cancellationWindowHours: number;
    splitPaymentAllowed: boolean;
    playerMatchCreationAllowed: boolean;
    isMultiVenue?: boolean;
    openingHours: {
      days: string;
      hours: string;
    }[];
    whatsappWidgetEnabled: boolean;
    whatsappGreetingMessage: string;
    chatWidgetMode?: 'whatsapp' | 'ai' | 'both';
    purchasePolicies?: string;
    paymentMethods?: {
      cash: boolean;
      manualPos: boolean;
      stripeTerminal: boolean;
      stripeTerminalReaderCode?: string;
      stripeTerminalStatus?: 'connected' | 'disconnected' | 'pairing';
      pushCharge: boolean;
      wallet: boolean;
      onlineGateway: boolean;
    };
    policies?: {
      requireOnlinePayment: boolean;
      allowCounterPayment: boolean;
      cancellationRefundType: 'full' | 'partial' | 'penalty' | 'no_refund';
      cancellationWindowHours: number;
      cancellationPenaltyPercent: number;
      memberCourtDiscountPercent: number;
      memberShopDiscountPercent: number;
    };
    coupons?: DiscountCoupon[];
    classVouchers?: ClassVoucher[];
    globalPaymentOption?: 'both' | 'online_only' | 'counter_only';
    categoryPaymentRules?: {
      membersAllowedMethods: ('online' | 'counter' | 'wallet')[];
      nonMembersAllowedMethods: ('online' | 'counter')[];
      requireOnlineForNonMembers: boolean;
    };
    discountRules?: {
      memberCourtDiscountPercent: number;
      memberMatchDiscountPercent: number;
      memberAcademyDiscountPercent: number;
      memberTournamentDiscountPercent: number;
      staffDiscountPercent: number;
      coachDiscountPercent: number;
    };
  };
  // Specific contextual metadata
  proPlayerStats?: {
    fipRanking: number;
    premierRanking: number;
    titlesCount: number;
    matchesWon: number;
    matchesPlayed: number;
    partnerName: string;
    dominantHand: string;
    position: string;
    racketModel: string;
  };
  coachStats?: {
    certifications: string[];
    hourlyRate: number;
    activeStudents: number;
    weeklyLessons: number;
    rating: number;
  };
  sponsors?: SponsorItem[];
}

export interface VenueSettingsOverride {
  inheritClubSettings: boolean;
  bookingAdvanceDays?: number;
  cancellationWindowHours?: number;
  splitPaymentAllowed?: boolean;
  playerMatchCreationAllowed?: boolean;
  globalPaymentOption?: 'both' | 'online_only' | 'counter_only';
  openingHours?: { days: string; hours: string }[];
  contactPhone?: string;
  contactEmail?: string;
}

export interface Club {
  id: string;
  slug: string;
  name: string;
  short_name?: string;
  custom_domain?: string | null;
  plan_id?: string;
  city?: string;
  address?: string;
  contact_email?: string;
  contact_phone?: string;
  whatsapp_number?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatarUrl?: string;
  playLevel: number; // e.g. 3.75
  dominantHand: 'right' | 'left';
  preferredPosition: 'drive' | 'reves' | 'both';
  isSuperadmin: boolean;
  preferredLanguage?: SupportedLanguage;
}

export interface Court {
  id: string;
  tenantId: string;
  name: string;
  sport?: 'padel' | 'tennis' | 'pickleball';
  courtType: 'indoor' | 'outdoor' | 'covered';
  surface: string; // 'Mondo Supercourt WPT'
  isPanoramic: boolean;
  isSingle: boolean;
  hasLights: boolean;
  hourlyRate: number;
  displayOrder: number;
  photoUrl: string;
  smartDeviceId?: string;
  isLightOn?: boolean;
  isDoorOpen?: boolean;
  isDeviceOnline?: boolean;
  accessPin?: string;
  venueId?: string;
  venueName?: string;
}

export interface Booking {
  id: string;
  tenantId: string;
  venueId?: string;
  venueName?: string;
  venueShortName?: string;
  category?: 'match' | 'academy' | 'private' | 'tournament' | 'maintenance';
  title?: string;
  mode?: 'friendly' | 'competitive';
  gender?: 'male' | 'female' | 'mixed';
  courtId: string;
  courtName: string;
  creatorId: string;
  creatorName: string;
  startTime: string; // ISO string
  endTime: string; // ISO string
  status: 'confirmed' | 'pending' | 'completed' | 'canceled' | 'no_show';
  totalPrice: number;
  paymentStatus: 'paid' | 'pending' | 'partially_paid' | 'refunded';
  isSplitPayment: boolean;
  participants: {
    name: string;
    paid: boolean;
    amount: number;
    avatar?: string;
    level?: number;
  }[];
  accessPin?: string;
  notes?: string;
  matchScore?: string;
  isScoreHiddenInPublicProfile?: boolean;
}

export interface CustomerItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  memberNum: string;
  level: number;
  balance: number;
  isMember: boolean;
  matches: number;
  avatarUrl?: string;
  venueId?: string;
  hand?: string;
  position?: string;
  status?: string;
  createdAt?: string;
  paymentMethodPermission?: 'default' | 'all' | 'online_only' | 'counter_allowed';
  customDiscountType?: 'none' | 'percent' | 'free_tariff' | 'staff' | 'coach';
  customDiscountPercent?: number;
  roleInClub?: 'member' | 'coach' | 'staff' | 'vip' | 'regular';
  tags?: string[];
  internalNotes?: string;
  rgpdEmailConsent?: boolean;
  rgpdWhatsappConsent?: boolean;
}

export interface OpenMatchSlotRequest {
  id: string;
  playerName: string;
  playerLevel: number;
  playerEmail?: string;
  playerPhone?: string;
  position?: 'drive' | 'reves' | 'both';
  status: 'pending' | 'accepted' | 'rejected';
  requestedAt: string;
  paid?: boolean;
}

export interface OpenMatch {
  id: string;
  tenantId: string;
  venueId?: string;
  venueName?: string;
  venueShortName?: string;
  courtId: string;
  courtName: string;
  creatorName: string;
  creatorLevel: number;
  startTime: string;
  durationMinutes: number;
  minLevel: number;
  maxLevel: number;
  pricePerPlayer: number;
  memberPricePerPlayer?: number;
  status: 'open' | 'full' | 'completed' | 'canceled';
  mode?: 'competitive' | 'friendly';
  matchScore?: string;
  isScoreHiddenInPublicProfile?: boolean;
  visibility?: 'public' | 'private' | 'group';
  restrictedGroupId?: string;
  restrictedGroupName?: string;
  gender?: 'male' | 'female' | 'mixed';
  isClubCreated?: boolean;
  paymentPolicy?: 'online_only' | 'counter_only' | 'both';
  paymentMode?: 'split' | 'single';
  positionMode?: 'fixed' | 'recommended';
  slotRequests?: OpenMatchSlotRequest[];
  players: {
    id: string;
    name: string;
    level: number;
    position: 'drive' | 'reves' | 'both';
    paid: boolean;
    customPrice?: number;
    pair?: 1 | 2;
    isPositionFixed?: boolean;
  }[];
}

export interface Coach {
  id: string;
  tenantId: string;
  venueId?: string;
  venueName?: string;
  name: string;
  roleTitle: string;
  bio: string;
  certification: string;
  hourlyRate: number;
  rating: number;
  photoUrl: string;
}

export interface AcademyGroup {
  id: string;
  tenantId: string;
  venueId?: string;
  venueName?: string;
  coachId: string;
  coachName: string;
  name: string;
  levelCategory: 'iniciacion' | 'intermedio' | 'competicion' | 'menores';
  maxStudents: number;
  currentStudents: number;
  monthlyFee: number;
  schedule: string;
}

export interface PlayerGroupMember {
  id: string;
  name: string;
  level: number;
  phone: string;
  email: string;
  isMember: boolean;
  avatarUrl?: string;
}

export interface PlayerGroup {
  id: string;
  tenantId: string;
  venueId?: string;
  name: string;
  description: string;
  category: 'level' | 'academy' | 'venue' | 'social';
  minLevel?: number;
  maxLevel?: number;
  memberCount: number;
  playerNames: string[];
  members?: PlayerGroupMember[];
  createdAt: string;
  lastConvocatoriaAt?: string;
  lastConvocatoriaSubject?: string;
  isWhatsAppReplacement?: boolean;
}

export interface PlayerGroupConvocatoria {
  id: string;
  tenantId: string;
  groupId: string;
  groupName: string;
  type: 'match' | 'class' | 'general';
  relatedId?: string; // matchId or classId
  title: string;
  message: string;
  actionUrl: string;
  recipientsCount: number;
  sentAt: string;
  channels: ('push' | 'email' | 'whatsapp')[];
  isTest?: boolean;
}

export interface TournamentSponsor {
  id: string;
  name: string;
  logoUrl: string;
  websiteUrl: string;
  description: string;
}

export interface RegisteredPair {
  id: string;
  tournamentId?: string;
  participantType?: 'pair' | 'player' | 'team';
  teamName?: string;
  captainName?: string;
  rosterNames?: string[];
  player1: {
    id: string;
    name: string;
    email: string;
    phone: string;
    level: number;
    avatarUrl?: string;
  };
  player2: {
    id: string;
    name: string;
    email: string;
    phone: string;
    level: number;
    avatarUrl?: string;
  };
  category: string;
  paymentStatus: 'paid' | 'pending';
  paymentMethod: 'online' | 'club' | 'wallet';
  status: 'confirmed' | 'pending_partner';
  createdAt: string;
}

export interface TournamentBracketMatch {
  id: string;
  category?: string;
  bracketGroup?: 'main' | 'consolation';
  round: 'Cuartos' | 'Semifinal' | 'Final' | string;
  matchIndex: number;
  seed1?: string;
  team1: string;
  seed2?: string;
  team2: string;
  score?: string;
  scheduledTime?: string;
  scheduledAt?: string;
  courtName?: string;
  courtId?: string;
  status?: 'live' | 'completed' | 'scheduled';
  liveStatusLabel?: string;
  set1Team1?: number;
  set1Team2?: number;
  set2Team1?: number;
  set2Team2?: number;
  set3Team1?: number;
  set3Team2?: number;
  winner?: 1 | 2;
  isCompleted: boolean;
}

export type TournamentFormat =
  | 'elimination'
  | 'league'
  | 'pozo'
  | 'league_and_elimination'
  | 'americano'
  | 'mexicano'
  | 'club_ranking'
  | 'teams'
  | 'consolation';

export interface Tournament {
  id: string;
  tenantId: string;
  venueId?: string;
  venueName?: string;
  title: string;
  slug: string;
  dates: string;
  registrationDeadline: string;
  entryFee: number;
  entryFeeScope?: 'player' | 'pair' | 'team';
  bannerUrl: string;
  posterUrl?: string;
  categories: {
    name: string;
    gender?: 'masculino' | 'femenino' | 'mixto';
    divisionLabel?: string;
    ageGroup?: string;
    teamsCount: number;
    maxTeams: number;
  }[];
  status: 'upcoming' | 'registration_open' | 'in_progress' | 'completed';
  format?: TournamentFormat;
  rankingCategory?: string; // e.g. 'Circuito Setmio Oro'
  rankingPoints?: {
    champion: number;
    finalist: number;
    semifinalist: number;
    quarterfinalist: number;
  };
  paymentMethod?: 'online' | 'club' | 'both';
  officialBall?: string;
  welcomePack?: string;
  rulesSummary?: string;
  sponsors?: TournamentSponsor[];
  registeredPairs?: RegisteredPair[];
  brackets?: TournamentBracketMatch[];
  prizes: string;
  description: string;
}

export interface ClubTeamPlayer {
  id: string;
  name: string;
  level: number;
  hand: 'diestro' | 'zurdo';
  position: 'drive' | 'reves' | 'ambas';
  avatarUrl?: string;
}

export interface ClubTeam {
  id: string;
  tenantId?: string;
  venueId?: string;
  venueName?: string;
  name: string;
  category: string; // e.g. '1ª Categoría Gallega', 'Veteranos +40'
  gender: 'masculino' | 'femenino' | 'mixto' | 'menores';
  division?: string;
  coach: string;
  captain: string;
  photoUrl: string;
  players: ClubTeamPlayer[];
  matchesWon?: number;
  matchesPlayed?: number;
  nextMatch?: {
    opponent: string;
    date: string;
    time: string;
    location: string;
  };
  updatedAt?: string;
}

export interface Product {
  id: string;
  tenantId: string;
  venueId?: string;
  category: 'palas' | 'zapatillas' | 'paleteros' | 'ropa' | 'accesorios';
  name: string;
  brand: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  venueStock?: Record<string, number>;
  isFeatured: boolean;
  imageUrl: string;
  images?: string[];
  description: string;
  specs: Record<string, string>;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface BlogPost {
  id: string;
  tenantId: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  coverImage: string;
  author: string;
  category: string;
  readingTime: number;
  publishedAt: string;
  titleKey?: string;
  excerptKey?: string;
  summaryKey?: string;
  authorKey?: string;
  readingTimeKey?: string;
  tagsKey?: string;
}

export interface PageBlock {
  id: string;
  type:
    | 'hero'
    | 'quick_booking'
    | 'courts_grid'
    | 'advantages_grid'
    | 'tournaments_banner'
    | 'academy_teaser'
    | 'teams_showcase'
    | 'open_matches_preview'
    | 'featured_products'
    | 'rates_table'
    | 'venues_map'
    | 'latest_blog'
    | 'contact_card'
    | 'membership_rules'
    | 'faq_section'
    | 'ranking_kpis'
    | 'sponsors_grid'
    | 'coaching_services';
  title?: string;
  subtitle?: string;
  ctaText?: string;
  badgeText?: string;
  isVisible: boolean;
  order: number;
  customData?: Record<string, unknown>;
}

export interface SmartCourtDevice {
  id: string;
  tenantId: string;
  courtId: string;
  courtName: string;
  name: string;
  deviceType: 'light_relay' | 'pin_pad_lock' | 'smart_meter';
  provider: 'Shelly Cloud Pro' | 'Salto KS Cloud' | 'Sonoff IoT' | 'Tuya Pro';
  status: 'connected_demo' | 'online' | 'offline';
  ipOrCloudId: string;
  relayState: boolean;
  currentAccessPin?: string;
  lastSync: string;
}

export interface CafeProduct {
  id: string;
  tenantId?: string;
  venueId?: string;
  venueName?: string;
  name: string;
  category: 'Bebidas' | 'Café' | 'Snacks' | 'Bocadillos' | 'Grip/Pelotas' | 'Reserva Pista' | 'Recarga Monedero' | string;
  price: number;
  stock: number;
  active?: boolean;
  isFeatured?: boolean;
  imageUrl?: string;
}

export interface POSTransactionLineItem {
  name: string;
  qty: number;
  unitPrice: number;
  category?: string;
  origin?: 'TPV' | 'Tienda' | 'Reserva' | 'Monedero';
}

export type PaymentChannel = 'counter' | 'online' | 'app';

export type PaymentConceptType =
  | 'booking_share'
  | 'booking_full'
  | 'pos_consumption'
  | 'wallet_topup'
  | 'membership_fee';

export interface POSTransactionItem {
  id: string;
  time: string;
  date?: string;
  dateIso?: string;
  shift?: string;
  concept: string;
  conceptType?: PaymentConceptType;
  amount: number;
  paymentMethod: string;
  status?: 'completed' | 'pending' | 'refunded';
  channel?: PaymentChannel;
  venueId?: string;
  venueName?: string;
  customerId?: string;
  customerName?: string;
  participantName?: string;
  cashierName?: string;
  bookingId?: string;
  matchId?: string;
  invoiceId?: string;
  items?: POSTransactionLineItem[];
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  target: string;
  details: string;
  venueId?: string;
  venueName?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'booking' | 'match' | 'tournament' | 'system' | 'payment';
  timestamp: string;
  read: boolean;
  actionUrl?: string;
  originSection?: string;
  originLabel?: string;
  targetId?: string;
  venueId?: string;
  metadata?: Record<string, string | number | undefined>;
}

export interface DiscountCoupon {
  id: string;
  code: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  scope: 'global' | 'shop' | 'courts';
  active: boolean;
  expiresAt?: string;
}

export interface ClassVoucher {
  id: string;
  title: string;
  classesCount: number;
  price: number;
  validityDays: number;
  active: boolean;
}

export interface RankingLeaderboardEntry {
  id: string;
  rank: number;
  playerId: string;
  playerName: string;
  avatarUrl?: string;
  isMember: boolean;
  level: number;
  points: number;
  matchesWon: number;
  matchesPlayed: number;
  streak: string;
}

export interface ClubRanking {
  id: string;
  tenantId: string;
  name: string;
  category: string;
  season: string;
  description: string;
  active: boolean;
  linkedTournamentIds: string[];
  leaderboard: RankingLeaderboardEntry[];
}

// ==========================================
// MÓDULO DE PAGOS, FACTURACIÓN Y VERI*FACTU
// ==========================================

export type VerifactuStatus = 'pending' | 'synced' | 'error' | 'opt_out';

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  taxPercent: number; // 21, 10, 0
  total: number;
}

export interface Invoice {
  id: string;
  tenantId: string;
  venueId?: string;
  venueName?: string;
  number: string; // e.g. "FAC-2026-0842"
  series: string; // e.g. "2026", "REC-2026"
  issueDate: string; // YYYY-MM-DD
  dueDate?: string;
  status: 'paid' | 'pending' | 'canceled' | 'rectified';
  type: 'standard' | 'simplified' | 'rectificative';
  
  // Cliente / Receptor
  customerId?: string;
  customerName: string;
  customerNif?: string;
  customerEmail?: string;
  customerPhone?: string;
  customerAddress?: string;

  // Concepto y desglose
  concept: string;
  category: 'courts' | 'academy' | 'tournaments' | 'shop' | 'pos' | 'membership' | 'general';
  items: InvoiceItem[];
  subtotal: number;
  taxAmount: number;
  total: number;
  
  // Canal y método de cobro
  paymentMethod: 'online' | 'pos_terminal' | 'cash' | 'wallet' | 'bank_transfer' | 'sepa';
  paymentDate?: string;
  
  // Preparación para Veri*factu (RD 1007/2023 - Sistema de Emisión de Facturas Verificables AEAT)
  verifactu_status: VerifactuStatus;
  verifactu_hash?: string;
  verifactu_qr_data?: string;
  verifactu_synced_at?: string;
  verifactu_error_message?: string;

  linkedTransactionId?: string;
  notes?: string;
}

// Facturación SaaS de la Plataforma Setmio para Superadmin HQ
export interface PlatformSaaSInvoice {
  id: string;
  number: string;
  tenantId: string;
  tenantName: string;
  planId: PlanTier;
  amount: number;
  taxAmount: number;
  total: number;
  currency: string;
  billingPeriod: 'monthly' | 'yearly';
  issueDate: string;
  dueDate: string;
  status: 'paid' | 'pending' | 'failed';
  paymentGateway: 'stripe' | 'sepa_b2b';
  verifactu_status: VerifactuStatus;
  customerNif: string;
  customerAddress: string;
  downloadUrl?: string;
}

