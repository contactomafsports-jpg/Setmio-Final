import {
  Layers,
  Calendar,
  CreditCard,
  Users,
  Trophy,
  GraduationCap,
  Receipt,
  ShoppingBag,
  Globe,
  Briefcase,
  Settings,
  LayoutDashboard,
  Building2,
  UserCheck,
  Bot,
  LucideIcon,
} from 'lucide-react';
import { AdminTab, ClubVenue, UserSession } from '../context/AppContext';
import { Tenant } from '../types/database';
import { adminT } from './adminI18n';

export interface AdminNavItem {
  id: AdminTab;
  label: string;
  icon: LucideIcon;
  desc?: string;
  badge?: string;
  colorClass?: string;
  isPrimary: boolean;
}

export interface AdminNavConfig {
  roleTitle: string;
  roleSubtitle: string;
  isReception: boolean;
  isCoach: boolean;
  isAcademy: boolean;
  isProAthlete: boolean;
  isOrganizer: boolean;
  isClub: boolean;
  hasPhysicalInfrastructure: boolean;
  hasMultipleVenues: boolean;
  primaryItems: AdminNavItem[];
  secondaryItems: AdminNavItem[];
  allItems: AdminNavItem[];
}

export const ADMIN_ROLE_LABELS_ES: Record<string, string> = {
  SUPERADMIN: 'Superadministrador',
  TENANT_OWNER: 'Propietario',
  TENANT_ADMIN: 'Admin Club',
  RECEPTION: 'Recepción',
  COACH: 'Profesor',
  ACADEMY_MANAGER: 'Dirección Escuela',
  PROFESSIONAL_PLAYER: 'Atleta Pro',
  TOURNAMENT_ORGANIZER: 'Organizador',
  STAFF: 'Personal',
  STORE_MANAGER: 'Tienda',
  TEAM_MANAGER: 'Equipos',
  PLAYER: 'Jugador',
  PARENT_OR_GUARDIAN: 'Tutor Legal',
};

export function getRoleLabelEs(role?: string | null): string {
  if (!role) return 'Personal';
  const normalized = role.trim().toUpperCase();
  if (ADMIN_ROLE_LABELS_ES[normalized]) return ADMIN_ROLE_LABELS_ES[normalized];
  return role;
}

export function getRoleLabel(role?: string | null, lang?: string | null): string {
  if (!role) return adminT(lang, 'role.code.STAFF', undefined, 'Personal');
  const normalized = role.trim().toUpperCase();
  const key = `role.code.${normalized}`;
  const translated = adminT(lang, key, undefined, '');
  if (translated && translated !== key) return translated;
  return ADMIN_ROLE_LABELS_ES[normalized] || role;
}

const ADMIN_TAB_PARENT: Partial<Record<AdminTab, AdminTab>> = {
  bookings: 'agenda',
  all_bookings: 'agenda',
  booking_detail: 'agenda',
  edit_booking: 'agenda',
  new_booking: 'agenda',
  new_match: 'matches',
  new_customer: 'customers',
  new_staff: 'staff',
  new_product: 'shop',
  new_cafe_product: 'pos_cafe',
  smart_courts: 'courts_management',
  domains: 'web_editor',
};

export function canAccessAdminTab(tab: AdminTab, navConfig: AdminNavConfig): boolean {
  if (tab === 'dashboard') {
    return navConfig.allItems.some((item) => item.id === 'dashboard') || navConfig.allItems.length === 0;
  }
  const requiredTab = ADMIN_TAB_PARENT[tab] || tab;
  return navConfig.allItems.some((item) => item.id === requiredTab);
}

export function getAdminNavConfig(
  currentTenant: Tenant,
  currentUser: UserSession,
  isMultiVenue?: boolean,
  venues?: ClubVenue[],
  language?: string
): AdminNavConfig {
  const isClubStaff =
    currentUser.role === 'RECEPTION' ||
    currentUser.role === 'STAFF' ||
    currentUser.role === 'STORE_MANAGER' ||
    currentUser.role === 'TEAM_MANAGER' ||
    (currentUser.role === 'COACH' && currentTenant.type !== 'COACH');
  const isCoach =
    !isClubStaff && (currentTenant.type === 'COACH' || currentUser.role === 'COACH');
  const isAcademy =
    currentTenant.type === 'ACADEMY' || currentUser.role === 'ACADEMY_MANAGER';
  const isProAthlete =
    currentTenant.type === 'PRO_PLAYER' || currentUser.role === 'PROFESSIONAL_PLAYER';
  const isOrganizer =
    currentTenant.type === 'TOURNAMENT_ORGANIZER' || currentUser.role === 'TOURNAMENT_ORGANIZER';
  const isReception = isClubStaff;
  const isClub = !isCoach && !isAcademy && !isProAthlete && !isOrganizer;

  // Lógica de infraestructura física:
  // Solo los clubes gestionan infraestructura física propia (pistas, domótica, control de accesos).
  // Profesores independientes, jugadores pro y organizadores NO gestionan instalaciones físicas.
  const hasPhysicalInfrastructure = isClub && !isCoach && !isProAthlete && !isOrganizer;

  // Lógica condicional de Sedes:
  // El selector y opciones de "Varias Sedes" SOLO aparecen si:
  // 1. Es un club con infraestructura física (isClub)
  // 2. NO es perfil profesional (profesor, atleta, organizador)
  // 3. NO es modo mostrador de recepción de sede fija
  // 4. Tiene habilitado multi-sede (isMultiVenue)
  // 5. Gestiona activamente más de una localización física (venues.length > 1)
  const hasMultipleVenues =
    isClub &&
    !isReception &&
    Boolean(isMultiVenue) &&
    Array.isArray(venues) &&
    venues.length > 1;

  const countryRaw = (currentTenant?.country || '').trim().toLowerCase();
  const isSpainClub =
    !countryRaw || countryRaw === 'españa' || countryRaw === 'spain' || countryRaw === 'es';

  let primaryItems: AdminNavItem[] = [];
  let secondaryItems: AdminNavItem[] = [];
  let roleTitle = 'Setmio Pro';
  let roleSubtitle = 'Admin Club (SaaS)';

  if (isReception) {
    // -------------------------------------------------------------
    // RECEPCIÓN DEL CLUB (MOSTRADOR OPERATIVO CON MARCA SETMIO)
    // Menú unificado único, adaptado, limpio y sin duplicaciones
    // -------------------------------------------------------------
    roleTitle = 'Setmio Pro';
    roleSubtitle = adminT(language, 'role.reception.subtitle', undefined, 'Recepción · Mostrador');

    primaryItems = [
      {
        id: 'dashboard',
        label: adminT(language, 'nav.dashboard.label'),
        icon: LayoutDashboard,
        desc: adminT(language, 'nav.dashboard.desc'),
        isPrimary: true,
      },
      {
        id: 'agenda',
        label: adminT(language, 'nav.agenda.label'),
        icon: Calendar,
        desc: adminT(language, 'nav.agenda.desc'),
        isPrimary: true,
      },
      {
        id: 'matches',
        label: adminT(language, 'nav.matches.label'),
        icon: Trophy,
        desc: adminT(language, 'nav.matches.desc'),
        isPrimary: true,
      },
      {
        id: 'pos_cafe',
        label: adminT(language, 'nav.cafe_pos.label'),
        icon: CreditCard,
        desc: adminT(language, 'nav.cafe_pos.desc'),
        isPrimary: true,
      },
    ];

    secondaryItems = [
      {
        id: 'courts_management',
        label: adminT(language, 'page.courts.title'),
        icon: Layers,
        desc: adminT(language, 'nav.courts.desc'),
        isPrimary: false,
      },
      {
        id: 'customers',
        label: adminT(language, 'nav.customers.label'),
        icon: Users,
        desc: adminT(language, 'nav.customers.desc'),
        isPrimary: false,
      },
      {
        id: 'tournaments',
        label: adminT(language, 'nav.tournaments.label'),
        icon: Trophy,
        desc: adminT(language, 'nav.tournaments.desc'),
        isPrimary: false,
      },
      {
        id: 'shop',
        label: adminT(language, 'nav.shop_orders.label'),
        icon: ShoppingBag,
        desc: adminT(language, 'nav.shop_orders.desc'),
        isPrimary: false,
      },
      {
        id: 'ai_agent',
        label: adminT(language, 'nav.ai_agent.label'),
        icon: Bot,
        desc: adminT(language, 'nav.ai_agent.desc'),
        isPrimary: false,
      },
    ];
  } else if (isOrganizer) {
    // -------------------------------------------------------------
    // ORGANIZADOR DE EVENTOS (COMPETICIONES Y LIGAS)
    // -------------------------------------------------------------
    roleTitle = 'Organizador de Eventos';
    roleSubtitle = 'Admin Organizador (SaaS)';

    primaryItems = [
      {
        id: 'tournaments',
        label: 'Competiciones',
        icon: Trophy,
        desc: 'Gestión de torneos, categorías y cuadros oficiales',
        isPrimary: true,
      },
      {
        id: 'matches',
        label: 'Ligas & Cuadros',
        icon: Layers,
        desc: 'Cuadros de eliminatorias, consolación y cruces',
        isPrimary: true,
      },
      {
        id: 'customers',
        label: 'Patrocinadores & Marcas',
        icon: Briefcase,
        desc: 'Sponsors comerciales y empresas colaboradoras',
        isPrimary: true,
      },
      {
        id: 'courts_management',
        label: 'Sedes del Evento',
        icon: Building2,
        desc: 'Clubes sede asociados al circuito oficial',
        isPrimary: true,
      },
    ];

    secondaryItems = [
      {
        id: 'dashboard',
        label: 'Resumen del Circuito',
        icon: LayoutDashboard,
        desc: 'Métricas de parejas, cuadros y calendario oficial',
        isPrimary: false,
      },
      {
        id: 'agenda',
        label: 'Calendario Oficial',
        icon: Calendar,
        desc: 'Fechas de pruebas y asignación de cuadrantes',
        isPrimary: false,
      },
      {
        id: 'invoicing',
        label: 'Recaudación & Premios',
        icon: Receipt,
        desc: 'Bolsa de premios y liquidación de inscripciones',
        badge: 'Premios',
        isPrimary: false,
      },
      {
        id: 'web_editor',
        label: 'Web y dominio',
        icon: Globe,
        desc: 'Web oficial del circuito, diseño, DNS y SSL',
        isPrimary: false,
      },
      {
        id: 'ai_agent',
        label: 'Agente IA',
        icon: Bot,
        desc: 'Atención multicanal en WhatsApp, redes y web',
        isPrimary: false,
      },
      {
        id: 'settings',
        label: 'Ajustes de Torneo',
        icon: Settings,
        desc: 'Reglamentos oficiales, cuotas y jueces árbitros',
        isPrimary: false,
      },
    ];
  } else if (isCoach) {
    // -------------------------------------------------------------
    // PROFESOR INDEPENDIENTE (SIN PISTAS CLUB NI TPV CLUB)
    // -------------------------------------------------------------
    roleTitle = 'Profesor Setmio';
    roleSubtitle = 'Admin Profesor (SaaS)';

    primaryItems = [
      {
        id: 'academy',
        label: 'Mis Clases',
        icon: GraduationCap,
        desc: 'Clases particulares, grupos y contenidos tácticos',
        isPrimary: true,
      },
      {
        id: 'customers',
        label: 'Alumnos',
        icon: Users,
        desc: 'Directorio de alumnos particulares y seguimiento',
        isPrimary: true,
      },
      {
        id: 'agenda',
        label: 'Calendario Personal',
        icon: Calendar,
        desc: 'Agenda privada de clases y pistas asignadas',
        isPrimary: true,
      },
      {
        id: 'settings',
        label: 'Tarifas & Bonos',
        icon: CreditCard,
        desc: 'Configuración de precios por hora y bonos',
        isPrimary: true,
      },
    ];

    secondaryItems = [
      {
        id: 'dashboard',
        label: 'Valoraciones & Reseñas',
        icon: Trophy,
        desc: 'Métricas de valoración 4,96 ★ y feedback de alumnos',
        badge: '4,96 ★',
        isPrimary: false,
      },
      {
        id: 'invoicing',
        label: 'Cobros Directos',
        icon: Receipt,
        desc: 'Honorarios particulares y cobros directos de alumnos',
        badge: 'Directo',
        isPrimary: false,
      },
      {
        id: 'web_editor',
        label: 'Web y dominio',
        icon: Globe,
        desc: 'Web personal del entrenador, diseño, DNS y SSL',
        isPrimary: false,
      },
      {
        id: 'ai_agent',
        label: 'Agente IA',
        icon: Bot,
        desc: 'Atención automática a alumnos por canales',
        isPrimary: false,
      },
      {
        id: 'subscription',
        label: 'Plan Profesor Pro',
        icon: Briefcase,
        desc: 'Suscripción Profesor Setmio activa',
        badge: 'PROFESOR',
        isPrimary: false,
      },
    ];
  } else if (isAcademy) {
    // -------------------------------------------------------------
    // ACADEMIA / ESCUELA DE PÁDEL
    // -------------------------------------------------------------
    roleTitle = 'Setmio Pro Academia';
    roleSubtitle = 'Admin Escuela (SaaS)';

    primaryItems = [
      {
        id: 'academy',
        label: 'Cursos & Grupos',
        icon: GraduationCap,
        desc: 'Cursos trimestrales, niveles y asignación de pistas',
        isPrimary: true,
      },
      {
        id: 'agenda',
        label: 'Asistencia & Horarios',
        icon: Calendar,
        desc: 'Control de asistencia diario y horarios de grupos',
        isPrimary: true,
      },
      {
        id: 'customers',
        label: 'Alumnos',
        icon: Users,
        desc: 'Expediente de alumnos, edades y tutores legales',
        isPrimary: true,
      },
      {
        id: 'invoicing',
        label: 'Pagos & Cuotas',
        icon: Receipt,
        desc: 'Cuotas periódicas, remesas y cobros de matrícula',
        isPrimary: true,
      },
    ];

    secondaryItems = [
      {
        id: 'dashboard',
        label: 'Resumen Escuela',
        icon: LayoutDashboard,
        desc: 'Ocupación de grupos, matrículas y alumnos activos',
        isPrimary: false,
      },
      {
        id: 'web_editor',
        label: 'Web y dominio',
        icon: Globe,
        desc: 'Web de la academia, diseño, DNS y SSL',
        isPrimary: false,
      },
      {
        id: 'subscription',
        label: 'Plan Escuela Pro',
        icon: Briefcase,
        desc: 'Suscripción Setmio Pro Escuela activa',
        badge: 'PRO',
        isPrimary: false,
      },
      {
        id: 'ai_agent',
        label: 'Agente IA',
        icon: Bot,
        desc: 'Consultas de escuela por WhatsApp, redes y web',
        isPrimary: false,
      },
      {
        id: 'settings',
        label: 'Ajustes de Escuela',
        icon: Settings,
        desc: 'Reglamentos, cuotas y notificaciones de escuela',
        isPrimary: false,
      },
    ];
  } else if (isProAthlete) {
    // -------------------------------------------------------------
    // JUGADOR PROFESIONAL (FIP / PREMIER PADEL)
    // -------------------------------------------------------------
    roleTitle = 'Atleta Pro';
    roleSubtitle = 'Admin Atleta Pro';

    primaryItems = [
      {
        id: 'agenda',
        label: 'Calendario de Torneos',
        icon: Calendar,
        desc: 'Pruebas del circuito FIP y Premier Pádel',
        isPrimary: true,
      },
      {
        id: 'customers',
        label: 'Patrocinadores & Marcas',
        icon: Briefcase,
        desc: 'Contratos comerciales, sponsors y activaciones',
        isPrimary: true,
      },
      {
        id: 'dashboard',
        label: 'Rendimiento Pro',
        icon: LayoutDashboard,
        desc: 'Métricas deportivas oficiales, victorias y ranking',
        isPrimary: true,
      },
      {
        id: 'matches',
        label: 'Estadísticas & FIP',
        icon: Trophy,
        desc: 'Historial de partidos oficiales FIP y palmarés',
        isPrimary: true,
      },
    ];

    secondaryItems = [
      {
        id: 'invoicing',
        label: 'Gastos de Viaje & Facturas',
        icon: Receipt,
        desc: 'Presupuestos de desplazamientos, premios y facturas',
        badge: 'Viajes',
        isPrimary: false,
      },
      {
        id: 'academy',
        label: 'Clinics & Exhibiciones VIP',
        icon: GraduationCap,
        desc: 'Partidos de exhibición y clinics comerciales',
        isPrimary: false,
      },
      {
        id: 'web_editor',
        label: 'Web y dominio',
        icon: Globe,
        desc: 'Web oficial del atleta, diseño, DNS y SSL',
        isPrimary: false,
      },
      {
        id: 'subscription',
        label: 'Plan Elite Atleta Pro',
        icon: Briefcase,
        desc: 'Suscripción Atleta Pro activa',
        badge: 'PRO',
        isPrimary: false,
      },
      {
        id: 'ai_agent',
        label: 'Agente IA',
        icon: Bot,
        desc: 'Asistente multicanal para consultas de marca y clinics',
        isPrimary: false,
      },
      {
        id: 'settings',
        label: 'Ajustes del Atleta',
        icon: Settings,
        desc: 'Notificaciones, agenda y canales preferidos',
        isPrimary: false,
      },
    ];
  } else {
    // -------------------------------------------------------------
    // CLUB DE PÁDEL (ADMINISTRACIÓN GENERAL CON PISTAS E INSTALACIONES)
    // -------------------------------------------------------------
    roleTitle = 'Setmio Pro';
    roleSubtitle = adminT(language, 'role.club.title', undefined, 'Admin Club (SaaS)');

    primaryItems = [
      {
        id: 'dashboard',
        label: adminT(language, 'nav.dashboard.label'),
        icon: LayoutDashboard,
        desc: adminT(language, 'nav.dashboard.desc'),
        isPrimary: true,
      },
      {
        id: 'agenda',
        label: adminT(language, 'nav.agenda.label'),
        icon: Calendar,
        desc: adminT(language, 'nav.agenda.desc'),
        isPrimary: true,
      },
      {
        id: 'matches',
        label: adminT(language, 'nav.matches.label'),
        icon: Trophy,
        desc: adminT(language, 'nav.matches.desc'),
        isPrimary: true,
      },
      {
        id: 'pos_cafe',
        label: adminT(language, 'nav.cafe_pos.label'),
        icon: CreditCard,
        desc: adminT(language, 'nav.cafe_pos.desc'),
        isPrimary: true,
      },
    ];

    secondaryItems = [
      {
        id: 'courts_management',
        label: adminT(language, 'page.courts.title'),
        icon: Layers,
        desc: adminT(language, 'nav.courts.desc'),
        isPrimary: false,
      },
      {
        id: 'customers',
        label: adminT(language, 'nav.customers.label'),
        icon: Users,
        desc: adminT(language, 'nav.customers.desc'),
        isPrimary: false,
      },
      {
        id: 'tournaments',
        label: adminT(language, 'nav.tournaments.label'),
        icon: Trophy,
        desc: adminT(language, 'nav.tournaments.desc'),
        isPrimary: false,
      },
      {
        id: 'academy',
        label: adminT(language, 'nav.school.label'),
        icon: GraduationCap,
        desc: adminT(language, 'nav.school.desc'),
        isPrimary: false,
      },
      {
        id: 'staff',
        label: adminT(language, 'nav.staff.label'),
        icon: UserCheck,
        desc: adminT(language, 'nav.staff.desc'),
        isPrimary: false,
      },
      {
        id: 'invoicing',
        label: isSpainClub
          ? adminT(language, 'nav.invoices.labelSpain')
          : adminT(language, 'nav.invoices.label'),
        icon: Receipt,
        desc: isSpainClub
          ? adminT(language, 'nav.invoices.descSpain')
          : adminT(language, 'nav.invoices.desc'),
        ...(isSpainClub ? { badge: 'Veri*factu' } : {}),
        isPrimary: false,
      },
      {
        id: 'shop',
        label: adminT(language, 'nav.shop_orders.label'),
        icon: ShoppingBag,
        desc: adminT(language, 'nav.shop_orders.desc'),
        isPrimary: false,
      },
      {
        id: 'teams',
        label: adminT(language, 'nav.teams.label'),
        icon: Users,
        desc: adminT(language, 'nav.teams.desc'),
        isPrimary: false,
      },
      {
        id: 'web_editor',
        label: adminT(language, 'nav.web_editor.label'),
        icon: Globe,
        desc: adminT(language, 'nav.web_editor.desc'),
        isPrimary: false,
      },
      {
        id: 'subscription',
        label: adminT(language, 'nav.subscription.label'),
        icon: Briefcase,
        desc: adminT(language, 'nav.subscription.desc'),
        badge: 'Pro 360',
        isPrimary: false,
      },
      {
        id: 'ai_agent',
        label: adminT(language, 'nav.ai_agent.label'),
        icon: Bot,
        desc: adminT(language, 'nav.ai_agent.desc'),
        isPrimary: false,
      },
      {
        id: 'settings',
        label: adminT(language, 'nav.settings.label'),
        icon: Settings,
        desc: adminT(language, 'nav.settings.desc'),
        isPrimary: false,
      },
    ];
  }

  const allItems = [...primaryItems, ...secondaryItems];

  return {
    roleTitle,
    roleSubtitle,
    isReception,
    isCoach,
    isAcademy,
    isProAthlete,
    isOrganizer,
    isClub,
    hasPhysicalInfrastructure,
    hasMultipleVenues,
    primaryItems,
    secondaryItems,
    allItems,
  };
}
