import type { Tenant } from '../types/database';
import { SHELL_I18N } from './adminI18nShell';
import { DASHBOARD_I18N } from './adminI18nDashboard';
import { BOOKINGS_I18N } from './adminI18nBookings';
import { BOOKING_MODALS_I18N } from './adminI18nBookingModals';
import { MATCHES_I18N } from './adminI18nMatches';
import { TOURNAMENTS_I18N } from './adminI18nTournaments';
import { SCHOOL_I18N } from './adminI18nSchool';
import { FINANCE_I18N } from './adminI18nFinance';
import { SETTINGS_I18N } from './adminI18nSettings';
import { COURTS_I18N } from './adminI18nCourts';
import { AI_I18N } from './adminI18nAi';
import { CUSTOMERS_I18N } from './adminI18nCustomers';
import { STAFF_I18N } from './adminI18nStaff';
import { TEAMS_I18N } from './adminI18nTeams';
import { POS_I18N } from './adminI18nPos';
import { SHOP_I18N } from './adminI18nShop';
import { buildEsArDict, localizeAdminDemoText } from './adminI18nEsAr';

export { localizeAdminDemoText };

export type AdminBaseLanguageCode = 'es' | 'gl' | 'en' | 'it' | 'pt' | 'sv';
export type AdminLanguageCode = AdminBaseLanguageCode | 'es-AR';

export interface AdminLanguageCatalogItem {
  code: AdminLanguageCode;
  nativeName: string;
  translated: boolean;
  countryCode: string;
}

export const ADMIN_CATALOG_LANGUAGES: AdminLanguageCatalogItem[] = [
  { code: 'es', nativeName: 'Español', translated: true, countryCode: 'ES' },
  { code: 'es-AR', nativeName: 'Español (Argentina)', translated: true, countryCode: 'AR' },
  { code: 'gl', nativeName: 'Galego', translated: true, countryCode: 'GL' },
  { code: 'en', nativeName: 'English', translated: true, countryCode: 'GB' },
  { code: 'it', nativeName: 'Italiano', translated: true, countryCode: 'IT' },
  { code: 'pt', nativeName: 'Português', translated: true, countryCode: 'PT' },
  { code: 'sv', nativeName: 'Svenska', translated: true, countryCode: 'SE' },
];

export const ADMIN_DEFAULT_ACTIVE_LANGUAGES: AdminLanguageCode[] = [
  'es',
  'gl',
  'en',
  'it',
  'pt',
  'sv',
];

export const ADMIN_LOCALE_TAGS: Record<AdminLanguageCode, string> = {
  es: 'es-ES',
  'es-AR': 'es-AR',
  gl: 'gl-ES',
  en: 'en-GB',
  it: 'it-IT',
  pt: 'pt-PT',
  sv: 'sv-SE',
};

const ADMIN_CATALOG_CODES = new Set<AdminLanguageCode>(
  ADMIN_CATALOG_LANGUAGES.map((l) => l.code)
);

export function normalizeAdminLanguage(code?: string | null): AdminLanguageCode | null {
  if (!code) return null;
  const raw = code.trim().toLowerCase().replace('_', '-');
  if (raw === 'es-ar') return 'es-AR';
  const base = raw.split('-')[0];
  return ADMIN_CATALOG_CODES.has(base as AdminLanguageCode)
    ? (base as AdminLanguageCode)
    : null;
}

export function isAdminLanguageCode(code?: string | null): code is AdminLanguageCode {
  return normalizeAdminLanguage(code) !== null;
}

export function getAdminLocaleTag(lang?: string | null): string {
  const norm = normalizeAdminLanguage(lang) || 'es';
  return ADMIN_LOCALE_TAGS[norm];
}

/**
 * Returns the ordered subset of the catalog languages currently enabled on the club.
 * Defaults to the 6 base languages when empty or missing.
 */
export function getClubActiveLanguages(
  tenant?: Pick<Tenant, 'supportedLanguages' | 'defaultLanguage'> | null
): AdminLanguageCatalogItem[] {
  const raw = Array.isArray(tenant?.supportedLanguages) ? tenant!.supportedLanguages : [];
  const enabledCodes = new Set<AdminLanguageCode>();
  for (const code of raw) {
    const norm = normalizeAdminLanguage(code);
    if (norm) {
      enabledCodes.add(norm);
    }
  }
  const defaultNorm = normalizeAdminLanguage(tenant?.defaultLanguage);
  if (defaultNorm) {
    enabledCodes.add(defaultNorm);
  }
  if (enabledCodes.size === 0) {
    ADMIN_DEFAULT_ACTIVE_LANGUAGES.forEach((c) => enabledCodes.add(c));
  }
  return ADMIN_CATALOG_LANGUAGES.filter((item) => enabledCodes.has(item.code));
}

export function getClubDefaultLanguage(
  tenant?: Pick<Tenant, 'supportedLanguages' | 'defaultLanguage'> | null
): AdminLanguageCode {
  const active = getClubActiveLanguages(tenant);
  const activeCodes = active.map((l) => l.code);
  const defaultNorm = normalizeAdminLanguage(tenant?.defaultLanguage);
  if (defaultNorm && activeCodes.includes(defaultNorm)) {
    return defaultNorm;
  }
  if (activeCodes.includes('es')) return 'es';
  return activeCodes[0] || 'es';
}

export function getEffectiveAdminTranslationLang(lang?: string | null): AdminLanguageCode {
  const norm = normalizeAdminLanguage(lang);
  return norm || 'es';
}

const ES_DICT: Record<string, string> = {
  // Common / shared
  'common.back': 'Volver',
  'common.edit': 'Editar',
  'common.cancel': 'Cancelar',
  'common.save': 'Guardar',
  'common.saveChanges': 'Guardar cambios',
  'common.saving': 'Guardando...',
  'common.close': 'Cerrar',
  'common.delete': 'Eliminar',
  'common.archive': 'Archivar',
  'common.restore': 'Restaurar',
  'common.configure': 'Configurar',
  'common.active': 'Activo',
  'common.activeFem': 'Activa',
  'common.inactive': 'Inactivo',
  'common.inactiveFem': 'Inactiva',
  'common.paused': 'Pausado',
  'common.disabled': 'Desactivado',
  'common.primary': 'Principal',
  'common.all': 'Todas',
  'common.light': 'Claro',
  'common.dark': 'Oscuro',
  'common.system': 'Sistema',
  'common.yes': 'Sí',
  'common.no': 'No',
  'common.unspecified': 'Sin especificar',

  // Demo roles
  'demoRole.club-admin': 'Administrador',
  'demoRole.club-reception': 'Recepción',
  'demoRole.club-director': 'Director de escuela',
  'demoRole.club-coach': 'Profesor',
  'demoRole.club-player': 'Jugador de club',
  'demoRole.academy-admin': 'Director de escuela',
  'demoRole.academy-director': 'Director de escuela',
  'demoRole.academy-coach': 'Profesor',
  'demoRole.academy-student': 'Alumno',
  'demoRole.coach-panel': 'Panel de profesor',
  'demoRole.coach-player': 'Jugador',
  'demoRole.coach-student': 'Alumno',
  'demoRole.whiteLabel': 'Marca blanca',

  // Roles & sidebar
  'role.club.title': 'Administrador del Club',
  'role.club.subtitle': 'Gestión total del club y sedes',
  'role.reception.title': 'Recepción y Staff',
  'role.reception.subtitle': 'Operativa diaria y caja',
  'nav.group.primary': 'Principales',
  'nav.group.modules': 'Módulos y gestión',
  'nav.group.operations': 'Operaciones',
  'nav.expandMenu': 'Expandir menú',
  'nav.collapseMenu': 'Colapsar menú',
  'nav.logoutDemo': 'Cerrar sesión / Salir demo',
  'nav.more': 'Más',
  'nav.moreModulesTitle': 'Módulos y configuración',
  'nav.moreAriaLabel': 'Navegación principal',
  'nav.moreMenuLabel': 'Más secciones',
  'nav.lightMode': 'Modo claro',
  'nav.darkMode': 'Modo oscuro',
  'nav.myAccount': 'Mi cuenta',
  'nav.account': 'Cuenta',
  'nav.closeAccountMenu': 'Cerrar menú de cuenta',
  'nav.userMenu': 'Menú de usuario',
  'nav.appearance': 'Apariencia',
  'nav.language': 'Idioma',
  'nav.languages': 'Idiomas',
  'nav.demoRoles': 'Roles de esta demo',
  'nav.clubSettings': 'Ajustes del Club',
  'nav.logout': 'Cerrar sesión',
  'nav.goHome': 'Ir al inicio',
  'nav.viewPublicWeb': 'Ver web pública',
  'nav.publicWeb': 'Web pública',
  'nav.changeLanguage': 'Cambiar idioma',
  'nav.selectLanguage': 'Seleccionar idioma',
  'nav.openAiAgent': 'Abrir agente IA',

  // Bottom mobile dock short labels
  'dock.home': 'Inicio',
  'dock.agenda': 'Reservas',
  'dock.matches': 'Partidas',
  'dock.pos': 'TPV',
  'dock.more': 'Más',

  // Navigation items (labels + descriptions)
  'nav.dashboard.label': 'Inicio',
  'nav.dashboard.desc': 'Resumen operativo y KPIs',
  'nav.agenda.label': 'Reservas',
  'nav.agenda.desc': 'Pistas y ocupación diaria',
  'nav.matches.label': 'Partidas',
  'nav.matches.desc': 'Partidas abiertas y resultados',
  'nav.cafe_pos.label': 'TPV',
  'nav.cafe_pos.desc': 'Cobros rápidos y tienda',
  'nav.courts.label': 'Pistas',
  'nav.courts.desc': 'Tarifas, horarios y domótica',
  'nav.customers.label': 'Clientes y grupos',
  'nav.customers.desc': 'CRM de socios y segmentos',
  'nav.tournaments.label': 'Competiciones',
  'nav.tournaments.desc': 'Torneos, cuadros y ligas',
  'nav.school.label': 'Escuela',
  'nav.school.desc': 'Grupos, alumnos y clases',
  'nav.staff.label': 'Personal',
  'nav.staff.desc': 'Equipo, turnos y permisos',
  'nav.invoices.label': 'Facturación',
  'nav.invoices.labelSpain': 'Facturación & AEAT',
  'nav.invoices.desc': 'Facturas, recibos y cierres',
  'nav.invoices.descSpain': 'Facturas, recibos y Veri*factu',
  'nav.shop_orders.label': 'Tienda y pedidos',
  'nav.shop_orders.desc': 'Catálogo, stock y envíos',
  'nav.teams.label': 'Equipos',
  'nav.teams.desc': 'Convocatorias y ligas',
  'nav.web_editor.label': 'Web y dominio',
  'nav.web_editor.desc': 'Identidad, dominio y marca',
  'nav.subscription.label': 'Suscripción',
  'nav.subscription.desc': 'Plan, facturación y extras',
  'nav.ai_agent.label': 'Agente IA',
  'nav.ai_agent.desc': 'Canales, respuestas y datos',
  'nav.settings.label': 'Configuración',
  'nav.settings.desc': 'General, sedes, pagos e idiomas',
  'nav.pos_products.label': 'Productos TPV',
  'nav.pos_products.desc': 'Catálogo y precios rápidos',
  'nav.pos_payments.label': 'Pagos',
  'nav.pos_payments.desc': 'Cobros y conciliación',
  'nav.all_bookings.label': 'Todas las reservas',
  'nav.all_bookings.desc': 'Listado completo y filtros',
  'nav.smart_courts.label': 'Domótica IoT',
  'nav.smart_courts.desc': 'Luces LED y accesos',
  'nav.domains.label': 'Mi web y dominio',
  'nav.domains.desc': 'Dominio propio y SSL',

  // Page titles
  'page.dashboard.greeting': 'Hola, {name}',
  'page.dashboard.compact': 'Inicio',
  'page.agenda.title': 'Reservas',
  'page.matches.title': 'Partidas',
  'page.pos.title': 'TPV',
  'page.posProducts.title': 'Productos TPV',
  'page.posPayments.title': 'Pagos',
  'page.courts.title': 'Pistas y domótica',
  'page.customers.title': 'Clientes y grupos',
  'page.tournaments.title': 'Competiciones',
  'page.school.title': 'Escuela',
  'page.staff.title': 'Personal',
  'page.invoices.title': 'Facturación',
  'page.shop.title': 'Tienda y pedidos',
  'page.topSellers.title': 'Top Ventas',
  'page.teams.title': 'Equipos',
  'page.webEditor.title': 'Web y dominio',
  'page.subscription.title': 'Suscripción',
  'page.aiAgent.title': 'Agente IA',
  'page.settings.title': 'Configuración',
  'page.allBookings.title': 'Todas las reservas',
  'page.domains.title': 'Mi web y dominio',
  'page.smartCourts.title': 'Domótica IoT',

  // Section header & venue selector
  'venue.allVenues': 'Todas las sedes',
  'venue.selectorTitle': 'Sede operativa o consolidado',
  'venue.operatingVenue': 'Sede operativa',
  'venue.manageVenues': 'Gestionar sedes →',
  'venue.changeVenue': 'Cambiar sede operativa',
  'venue.toggleOpen': 'Conmutar estado de apertura de la sede',
  'venue.openUntil': 'Abierto hasta las {time}',
  'venue.closed': 'Cerrado',
  'venue.venuesCount': '{count} sedes',
  'venue.courtsCount': '{count} pistas',
  'venue.venueWord': 'Sede',

  // Settings tabs
  'settings.ariaLabel': 'Secciones de configuración',
  'settings.tab.general': 'General',
  'settings.tab.venues': 'Sedes',
  'settings.tab.languages': 'Idiomas',
  'settings.tab.payments': 'Pagos y Políticas',
  'settings.tab.promos': 'Cupones y Bonos',
  'settings.tab.ai': 'IA Multicanal',
  'settings.tab.shipping': 'Envíos',
  'settings.tab.notifications': 'Notificaciones',

  // Settings -> Languages
  'settings.lang.title': 'Idiomas del club',
  'settings.lang.subtitle': 'Activa los idiomas que ofrece el club en su panel y marca cuál es el principal. Solo los idiomas activos aparecerán en el selector de cuenta.',
  'settings.lang.primaryBadge': 'Principal',
  'settings.lang.activeBadge': 'Activo',
  'settings.lang.inactiveBadge': 'Desactivado',
  'settings.lang.pendingBadge': 'Pendiente de traducción',
  'settings.lang.setPrimary': 'Marcar como principal',
  'settings.lang.activate': 'Activar',
  'settings.lang.deactivate': 'Desactivar',
  'settings.lang.primaryProtected': 'Es el idioma principal del club y no se puede desactivar.',
  'settings.lang.summary': 'Activos: {active} de {total} · Principal: {primary}',
  'settings.lang.pendingNote': 'Los idiomas pendientes de traducción pueden listarse y activarse, pero la interfaz se mostrará en español hasta completar su traducción.',
  'settings.lang.toastEnabled': 'Idioma activado',
  'settings.lang.toastEnabledDesc': '{name} ya está disponible en el selector de cuenta.',
  'settings.lang.toastDisabled': 'Idioma desactivado',
  'settings.lang.toastDisabledDesc': '{name} ya no aparece en el selector del club.',
  'settings.lang.toastReverted': 'Has vuelto al idioma principal',
  'settings.lang.toastRevertedDesc': 'Al desactivar {disabled}, la interfaz ha cambiado a {primary}.',
  'settings.lang.toastPrimary': 'Idioma principal actualizado',
  'settings.lang.toastPrimaryDesc': '{name} es ahora el idioma principal del club.',
  'settings.lang.name.es': 'Español',
  'settings.lang.name.es-AR': 'Español (Argentina)',
  'settings.lang.name.gl': 'Gallego',
  'settings.lang.name.en': 'Inglés',
  'settings.lang.name.it': 'Italiano',
  'settings.lang.name.pt': 'Portugués',
  'settings.lang.name.sv': 'Sueco',

  // Settings -> General
  'settings.general.identityTitle': 'Datos Generales del Club',
  'settings.general.identityDesc': 'Información principal, datos fiscales, divisa operativa e impuesto por defecto.',
  'settings.general.clubName': 'Nombre del club',
  'settings.general.country': 'País del club',
  'settings.general.nif': 'NIF / CIF',
  'settings.general.taxId': 'ID fiscal / Tax ID',
  'settings.general.address': 'Dirección fiscal',
  'settings.general.addressPlaceholder': 'Calle, número, código postal y ciudad',
  'settings.general.phone': 'Teléfono de contacto',
  'settings.general.email': 'Email de recepción',
  'settings.general.currency': 'Moneda',
  'settings.currency.EUR': 'EUR (€) — Euro',
  'settings.currency.USD': 'USD ($) — Dólar estadounidense',
  'settings.currency.GBP': 'GBP (£) — Libra esterlina',
  'settings.currency.MXN': 'MXN ($) — Peso mexicano',
  'settings.currency.ARS': 'ARS ($) — Peso argentino',
  'settings.country.España': 'España',
  'settings.country.Portugal': 'Portugal',
  'settings.country.Francia': 'Francia',
  'settings.country.Italia': 'Italia',
  'settings.country.Alemania': 'Alemania',
  'settings.country.Reino Unido': 'Reino Unido',
  'settings.country.Andorra': 'Andorra',
  'settings.country.México': 'México',
  'settings.country.Argentina': 'Argentina',
  'settings.country.Estados Unidos': 'Estados Unidos',
  'settings.country.Otro': 'Otro',
  'settings.general.defaultVat': 'IVA por defecto',
  'settings.general.defaultVatForm': 'IVA por Defecto (%)',
  'settings.general.vat21': '{rate} · General',
  'settings.general.vat10': '{rate} · Reducido',
  'settings.general.vat4': '{rate} · Superreducido',
  'settings.general.vat0': '{rate} · Exento',
  'settings.general.appearanceTitle': 'Apariencia del Panel',
  'settings.general.appearanceDesc': 'Elige el contraste preferido para el equipo de gestión y recepción.',
  'settings.general.activeTheme': 'Tema activo',
  'settings.general.themeLightDesc': 'Superficies luminosas y contraste alto.',
  'settings.general.themeDarkDesc': 'Fondo nocturno cómodo para baja luz.',
  'settings.general.themeSystemDesc': 'Sigue la preferencia del dispositivo.',
  'settings.general.policiesTitle': 'Políticas de Reserva y Turnos',
  'settings.general.policiesDesc': 'Reglas de antelación, cancelaciones gratuitas y duración permitida en pistas.',
  'settings.general.advanceDays': 'Días de antelación',
  'settings.general.advanceDaysSub': 'Días visibles en calendario público.',
  'settings.general.daysSuffix': '{n} días',
  'settings.general.cancelHours': 'Cancelación libre',
  'settings.general.cancelHoursForm': 'Cancelación Libre (Horas)',
  'settings.general.cancelHoursSub': 'Antelación mínima sin penalización.',
  'settings.general.hoursBefore': '{n} h antes',
  'settings.general.splitPayment': 'Pago dividido entre jugadores',
  'settings.general.splitPaymentOn': 'Activado (1/4 por plaza)',
  'settings.general.splitPaymentOff': 'Desactivado (titular)',
  'settings.general.splitPaymentSub': 'Permite abonar la parte proporcional en partidas.',
  'settings.general.durations': 'Duración permitida en reservas',
  'settings.general.durationsDesc': 'El estándar oficial es 90 min. Puedes habilitar también 60 y 120 min.',
  'settings.general.duration90': 'Solo 90 min',
  'settings.general.durationAll': '60, 90 y 120 min',
  'settings.general.scheduleTitle': 'Horarios de Apertura',
  'settings.general.scheduleDesc': 'Franja semanal operativa para reservas online y recepción.',
  'settings.general.copyMonday': 'Copiar lunes a toda la semana',
  'settings.general.copyMondayToastTitle': 'Horarios copiados',
  'settings.general.copyMondayToastDesc': 'Aplicado {from} – {to} al borrador semanal.',
  'settings.general.from': 'De',
  'settings.general.to': 'a',
  'settings.general.noActivity': 'Sin actividad programada',
  'settings.general.closed': 'Cerrado',
  'settings.general.open': 'Abierto',
  'settings.general.lockoutsTitle': 'Bloqueos y Cierres Temporales',
  'settings.general.lockoutsDesc': 'Programa cierres de pistas por mantenimiento, torneos o festivos.',
  'settings.general.newLockout': 'Programar bloqueo',
  'settings.general.noLockouts': 'No hay bloqueos programados actualmente.',
  'settings.general.unlock': 'Desbloquear',
  'settings.general.lockoutToastTitle': 'Bloqueo programado',
  'settings.general.lockoutToastDesc': '{court} bloqueada del {date} ({from} – {to}).',
  'settings.general.lockoutRemovedTitle': 'Bloqueo eliminado',
  'settings.general.lockoutRemovedDesc': 'La pista vuelve a estar disponible.',
  'settings.general.gatewaysTitle': 'Pasarelas de Cobro Conectadas',
  'settings.general.gatewaysDesc': 'Proveedores habilitados para reservas online y cobros móviles.',
  'settings.general.gwStripeDetail': 'Visa, Mastercard y Apple Pay',
  'settings.general.gwRedsysDetail': 'Pasarela bancaria española',
  'settings.general.gwBizumDetail': 'Cobro instantáneo por móvil',
  'settings.general.gwConnected': 'Conectado',
  'settings.general.gwAvailable': 'Disponible',
  'settings.general.gwEnabled': 'Habilitado',
  'settings.general.toastIdentityTitle': 'Datos del club guardados',
  'settings.general.toastIdentityDesc': 'País ({country}), moneda ({currency}) e IVA ({vat}) actualizados.',
  'settings.general.toastAppearanceTitle': 'Apariencia actualizada',
  'settings.general.toastAppearanceDesc': 'El panel ahora usa {label}.',
  'settings.general.toastPoliciesTitle': 'Políticas de reserva guardadas',
  'settings.general.toastPoliciesDesc': '{days} días de antelación y {hours} h de cancelación libre.',
  'settings.general.toastScheduleTitle': 'Horarios actualizados',
  'settings.general.toastScheduleDesc': 'La franja semanal de apertura se ha guardado correctamente.',
  'settings.day.Lunes': 'Lunes',
  'settings.day.Martes': 'Martes',
  'settings.day.Miércoles': 'Miércoles',
  'settings.day.Jueves': 'Jueves',
  'settings.day.Viernes': 'Viernes',
  'settings.day.Sábado': 'Sábado',
  'settings.day.Domingo': 'Domingo',

  // Settings -> Venues
  'settings.venues.title': 'Sedes del club ({count})',
  'settings.venues.subtitle': 'Añade, edita, configura o archiva sedes. Por defecto cada sede hereda la configuración global del club.',
  'settings.venues.add': 'Añadir sede',
  'settings.venues.inherited': 'Heredado del club',
  'settings.venues.custom': 'Personalizado en esta sede',
  'settings.venues.courtsDetail': '{total} pistas ({indoor} indoor, {outdoor} exterior)',
  'settings.venues.archivedTitle': 'Sedes archivadas ({count})',
  'settings.venues.inheritanceTitle': 'Herencia y ajustes de {name}',
  'settings.venues.inheritanceDescOn': 'Esta sede hereda automáticamente antelación, cancelaciones, cobro y contacto del club.',
  'settings.venues.inheritanceDescOff': 'Modo personalizado activo: estos valores prevalecen sobre la configuración general del club.',
  'settings.venues.resetInheritance': 'Restablecer herencia del club',
  'settings.venues.inheritRuleDesc': 'Usa las reglas globales definidas en General y Pagos ({days} días antelación, {hours} h cancelación).',
  'settings.venues.customRuleDesc': 'Sobrescribe reglas de reserva, cobro y contacto solo para {name}.',
  'settings.venues.advanceDays': 'Días de antelación (sede)',
  'settings.venues.cancelHours': 'Cancelación libre (horas)',
  'settings.venues.paymentOption': 'Opción de cobro (sede)',
  'settings.venues.payBoth': 'Ambos (Online y En Club)',
  'settings.venues.payOnline': 'Solo Pago Online',
  'settings.venues.payCounter': 'Solo En Club (TPV)',
  'settings.venues.phone': 'Teléfono específico de sede',
  'settings.venues.email': 'Email específico de sede',
  'settings.venues.splitPayment': 'Pago dividido en esta sede',
  'settings.venues.playerMatches': 'Jugadores abren partidas',
  'settings.venues.saveBtn': 'Guardar configuración de sede',

  // Settings -> Payments
  'settings.payments.title': 'Métodos de Pago y Políticas',
  'settings.payments.subtitle': 'Configura cómo cobran las pistas y tienda, reglas por perfil y descuentos automáticos.',
  'settings.payments.saveBtn': 'Guardar pagos y políticas',
  'settings.payments.activeMethods': 'Métodos de pago activos',
  'settings.payments.globalOption': 'Opción global de cobro',
  'settings.payments.policiesTitle': 'Políticas de cobro y cancelación',
  'settings.payments.discountsTitle': 'Descuentos automáticos por perfil',

  // Settings -> Promos
  'settings.promos.couponsTitle': 'Cupones de descuento',
  'settings.promos.newCoupon': 'Nuevo cupón',
  'settings.promos.vouchersTitle': 'Bonos de clases',
  'settings.promos.newVoucher': 'Nuevo bono',

  // Settings -> AI
  'settings.ai.title': 'IA Multicanal',
  'settings.ai.subtitle': 'Proveedor de modelo, canales activos, tono y pruebas del asistente del club.',
  'settings.ai.saveBtn': 'Guardar configuración IA',

  // Settings -> Shipping
  'settings.shipping.title': 'Envíos y logística',
  'settings.shipping.subtitle': 'Tarifas de transporte, envío gratuito y conexión con transportistas.',
  'settings.shipping.saveBtn': 'Guardar envíos',

  // Settings -> Notifications
  'settings.notif.eyebrow': 'Módulo de Notificaciones',
  'settings.notif.title': 'Canales Automáticos y Plantillas del Club',
  'settings.notif.subtitle': 'Configura las vías de envío (Push In-App, WhatsApp Business API y Email) y personaliza los avisos transaccionales para socios de {club}.',
  'settings.notif.channelsTitle': 'Canales de Envío Habilitados',
  'settings.notif.sender': 'Remitente',
  'settings.notif.wabaLine': 'Línea WABA',
  'settings.notif.eventsTitle': 'Eventos Automáticos ({count})',
  'settings.notif.templateEnabled': 'Plantilla Habilitada',
  'settings.notif.activeChannels': 'Canales activos para este evento:',
  'settings.notif.subjectLabel': 'Asunto / Título de la Notificación:',
  'settings.notif.varsLabel': 'Variables dinámicas disponibles:',
  'settings.notif.varsHint': 'Haz clic para insertar en el mensaje',
  'settings.notif.bodyLabel': 'Cuerpo del Mensaje:',
  'settings.notif.testLabel': 'Simular Envío de Prueba',
  'settings.notif.testPlaceholder': 'Teléfono WhatsApp o Email de prueba...',
  'settings.notif.sendTest': 'Lanzar Prueba',
  'settings.notif.sending': 'Enviando...',
  'settings.notif.toastSavedTitle': 'Configuración de Avisos Guardada',
  'settings.notif.toastSavedDesc': 'Las plantillas, canales y automatizaciones de notificación del club están actualizadas y en producción.',
  'settings.notif.toastTestTitle': 'Prueba Enviada',
};

const GL_DICT: Record<string, string> = {
  // Common / shared
  'common.back': 'Volver',
  'common.edit': 'Editar',
  'common.cancel': 'Cancelar',
  'common.save': 'Gardar',
  'common.saveChanges': 'Gardar cambios',
  'common.saving': 'Gardando...',
  'common.close': 'Pechar',
  'common.delete': 'Eliminar',
  'common.archive': 'Arquivar',
  'common.restore': 'Restaurar',
  'common.configure': 'Configurar',
  'common.active': 'Activo',
  'common.activeFem': 'Activa',
  'common.inactive': 'Inactivo',
  'common.inactiveFem': 'Inactiva',
  'common.paused': 'Pausado',
  'common.disabled': 'Desactivado',
  'common.primary': 'Principal',
  'common.all': 'Todas',
  'common.light': 'Claro',
  'common.dark': 'Escuro',
  'common.system': 'Sistema',
  'common.yes': 'Si',
  'common.no': 'Non',
  'common.unspecified': 'Sen especificar',

  // Demo roles
  'demoRole.club-admin': 'Administrador',
  'demoRole.club-reception': 'Recepción',
  'demoRole.club-director': 'Director de escola',
  'demoRole.club-coach': 'Profesor',
  'demoRole.club-player': 'Xogador de club',
  'demoRole.academy-admin': 'Director de escola',
  'demoRole.academy-director': 'Director de escola',
  'demoRole.academy-coach': 'Profesor',
  'demoRole.academy-student': 'Alumno',
  'demoRole.coach-panel': 'Panel de profesor',
  'demoRole.coach-player': 'Xogador',
  'demoRole.coach-student': 'Alumno',
  'demoRole.whiteLabel': 'Marca branca',

  // Roles & sidebar
  'role.club.title': 'Administrador do Club',
  'role.club.subtitle': 'Xestión total do club e sedes',
  'role.reception.title': 'Recepción e Staff',
  'role.reception.subtitle': 'Operativa diaria e caixa',
  'nav.group.primary': 'Principais',
  'nav.group.modules': 'Módulos e xestión',
  'nav.group.operations': 'Operacións',
  'nav.expandMenu': 'Expandir menú',
  'nav.collapseMenu': 'Contraer menú',
  'nav.logoutDemo': 'Pechar sesión / Saír demo',
  'nav.more': 'Máis',
  'nav.moreModulesTitle': 'Módulos e configuración',
  'nav.moreAriaLabel': 'Navegación principal',
  'nav.moreMenuLabel': 'Máis seccións',
  'nav.lightMode': 'Modo claro',
  'nav.darkMode': 'Modo escuro',
  'nav.myAccount': 'A miña conta',
  'nav.account': 'Conta',
  'nav.closeAccountMenu': 'Pechar menú de conta',
  'nav.userMenu': 'Menú de usuario',
  'nav.appearance': 'Aparencia',
  'nav.language': 'Idioma',
  'nav.languages': 'Idiomas',
  'nav.demoRoles': 'Roles desta demo',
  'nav.clubSettings': 'Axustes do Club',
  'nav.logout': 'Pechar sesión',
  'nav.goHome': 'Ir ao inicio',
  'nav.viewPublicWeb': 'Ver web pública',
  'nav.publicWeb': 'Web pública',
  'nav.changeLanguage': 'Cambiar idioma',
  'nav.selectLanguage': 'Seleccionar idioma',
  'nav.openAiAgent': 'Abrir axente IA',

  // Bottom mobile dock short labels
  'dock.home': 'Inicio',
  'dock.agenda': 'Reservas',
  'dock.matches': 'Partidas',
  'dock.pos': 'TPV',
  'dock.more': 'Máis',

  // Navigation items
  'nav.dashboard.label': 'Inicio',
  'nav.dashboard.desc': 'Resumo operativo e KPIs',
  'nav.agenda.label': 'Reservas',
  'nav.agenda.desc': 'Pistas e ocupación diaria',
  'nav.matches.label': 'Partidas',
  'nav.matches.desc': 'Partidas abertas e resultados',
  'nav.cafe_pos.label': 'TPV',
  'nav.cafe_pos.desc': 'Cobros rápidos e tenda',
  'nav.courts.label': 'Pistas',
  'nav.courts.desc': 'Tarifas, horarios e domótica',
  'nav.customers.label': 'Clientes e grupos',
  'nav.customers.desc': 'CRM de socios e segmentos',
  'nav.tournaments.label': 'Competicións',
  'nav.tournaments.desc': 'Torneos, cadros e ligas',
  'nav.school.label': 'Escola',
  'nav.school.desc': 'Grupos, alumnado e clases',
  'nav.staff.label': 'Persoal',
  'nav.staff.desc': 'Equipo, quendas e permisos',
  'nav.invoices.label': 'Facturación',
  'nav.invoices.labelSpain': 'Facturación e AEAT',
  'nav.invoices.desc': 'Facturas, recibos e peches',
  'nav.invoices.descSpain': 'Facturas, recibos e Veri*factu',
  'nav.shop_orders.label': 'Tenda e pedidos',
  'nav.shop_orders.desc': 'Catálogo, stock e envíos',
  'nav.teams.label': 'Equipos',
  'nav.teams.desc': 'Convocatorias e ligas',
  'nav.web_editor.label': 'Web e dominio',
  'nav.web_editor.desc': 'Identidade, dominio e marca',
  'nav.subscription.label': 'Subscrición',
  'nav.subscription.desc': 'Plan, facturación e extras',
  'nav.ai_agent.label': 'Axente IA',
  'nav.ai_agent.desc': 'Canles, respostas e datos',
  'nav.settings.label': 'Configuración',
  'nav.settings.desc': 'Xeral, sedes, pagos e idiomas',
  'nav.pos_products.label': 'Produtos TPV',
  'nav.pos_products.desc': 'Catálogo e prezos rápidos',
  'nav.pos_payments.label': 'Pagos',
  'nav.pos_payments.desc': 'Cobros e conciliación',
  'nav.all_bookings.label': 'Todas as reservas',
  'nav.all_bookings.desc': 'Listaxe completa e filtros',
  'nav.smart_courts.label': 'Domótica IoT',
  'nav.smart_courts.desc': 'Luces LED e accesos',
  'nav.domains.label': 'A miña web e dominio',
  'nav.domains.desc': 'Dominio propio e SSL',

  // Page titles
  'page.dashboard.greeting': 'Ola, {name}',
  'page.dashboard.compact': 'Inicio',
  'page.agenda.title': 'Reservas',
  'page.matches.title': 'Partidas',
  'page.pos.title': 'TPV',
  'page.posProducts.title': 'Produtos TPV',
  'page.posPayments.title': 'Pagos',
  'page.courts.title': 'Pistas e domótica',
  'page.customers.title': 'Clientes e grupos',
  'page.tournaments.title': 'Competicións',
  'page.school.title': 'Escola',
  'page.staff.title': 'Persoal',
  'page.invoices.title': 'Facturación',
  'page.shop.title': 'Tenda e pedidos',
  'page.topSellers.title': 'Máis vendidos',
  'page.teams.title': 'Equipos',
  'page.webEditor.title': 'Web e dominio',
  'page.subscription.title': 'Subscrición',
  'page.aiAgent.title': 'Axente IA',
  'page.settings.title': 'Configuración',
  'page.allBookings.title': 'Todas as reservas',
  'page.domains.title': 'A miña web e dominio',
  'page.smartCourts.title': 'Domótica IoT',

  // Section header & venue selector
  'venue.allVenues': 'Todas as sedes',
  'venue.selectorTitle': 'Sede operativa ou consolidado',
  'venue.operatingVenue': 'Sede operativa',
  'venue.manageVenues': 'Xestionar sedes →',
  'venue.changeVenue': 'Cambiar sede operativa',
  'venue.toggleOpen': 'Alternar estado de apertura da sede',
  'venue.openUntil': 'Aberto · {time}',
  'venue.closed': 'Pechado',
  'venue.venuesCount': '{count} sedes',
  'venue.courtsCount': '{count} pistas',
  'venue.venueWord': 'Sede',

  // Settings tabs
  'settings.ariaLabel': 'Seccións de configuración',
  'settings.tab.general': 'Xeral',
  'settings.tab.venues': 'Sedes',
  'settings.tab.languages': 'Idiomas',
  'settings.tab.payments': 'Pagos e Políticas',
  'settings.tab.promos': 'Cupóns e Bonos',
  'settings.tab.ai': 'IA Multicanle',
  'settings.tab.shipping': 'Envíos',
  'settings.tab.notifications': 'Notificacións',

  // Settings -> Languages
  'settings.lang.title': 'Idiomas do club',
  'settings.lang.subtitle': 'Activa os idiomas que ofrece o club no seu panel e marca cal é o principal. Só os idiomas activos aparecerán no selector de conta.',
  'settings.lang.primaryBadge': 'Principal',
  'settings.lang.activeBadge': 'Activo',
  'settings.lang.inactiveBadge': 'Desactivado',
  'settings.lang.pendingBadge': 'Pendente de tradución',
  'settings.lang.setPrimary': 'Marcar como principal',
  'settings.lang.activate': 'Activar',
  'settings.lang.deactivate': 'Desactivar',
  'settings.lang.primaryProtected': 'É o idioma principal do club e non se pode desactivar.',
  'settings.lang.summary': 'Activos: {active} de {total} · Principal: {primary}',
  'settings.lang.pendingNote': 'Os idiomas pendentes de tradución poden listarse e activarse, pero a interface amosarase en español ata completar a súa tradución.',
  'settings.lang.toastEnabled': 'Idioma activado',
  'settings.lang.toastEnabledDesc': '{name} xa está dispoñible no selector de conta.',
  'settings.lang.toastDisabled': 'Idioma desactivado',
  'settings.lang.toastDisabledDesc': '{name} xa non aparece no selector do club.',
  'settings.lang.toastReverted': 'Volviches ao idioma principal',
  'settings.lang.toastRevertedDesc': 'Ao desactivar {disabled}, a interface cambiou a {primary}.',
  'settings.lang.toastPrimary': 'Idioma principal actualizado',
  'settings.lang.toastPrimaryDesc': '{name} é agora o idioma principal do club.',
  'settings.lang.name.es': 'Español',
  'settings.lang.name.es-AR': 'Español (Argentina)',
  'settings.lang.name.gl': 'Galego',
  'settings.lang.name.en': 'Inglés',
  'settings.lang.name.it': 'Italiano',
  'settings.lang.name.pt': 'Portugués',
  'settings.lang.name.sv': 'Sueco',

  // Settings -> General
  'settings.general.identityTitle': 'Datos Xerais do Club',
  'settings.general.identityDesc': 'Información principal, datos fiscais, divisa operativa e imposto por defecto.',
  'settings.general.clubName': 'Nome do club',
  'settings.general.country': 'País do club',
  'settings.general.nif': 'NIF / CIF',
  'settings.general.taxId': 'ID fiscal / Tax ID',
  'settings.general.address': 'Enderezo fiscal',
  'settings.general.addressPlaceholder': 'Rúa, número, código postal e cidade',
  'settings.general.phone': 'Teléfono de contacto',
  'settings.general.email': 'Correo de recepción',
  'settings.general.currency': 'Moeda',
  'settings.currency.EUR': 'EUR (€) — Euro',
  'settings.currency.USD': 'USD ($) — Dólar estadounidense',
  'settings.currency.GBP': 'GBP (£) — Libra esterlina',
  'settings.currency.MXN': 'MXN ($) — Peso mexicano',
  'settings.currency.ARS': 'ARS ($) — Peso arxentino',
  'settings.country.España': 'España',
  'settings.country.Portugal': 'Portugal',
  'settings.country.Francia': 'Francia',
  'settings.country.Italia': 'Italia',
  'settings.country.Alemania': 'Alemaña',
  'settings.country.Reino Unido': 'Reino Unido',
  'settings.country.Andorra': 'Andorra',
  'settings.country.México': 'México',
  'settings.country.Argentina': 'Arxentina',
  'settings.country.Estados Unidos': 'Estados Unidos',
  'settings.country.Otro': 'Outro',
  'settings.general.defaultVat': 'IVE por defecto',
  'settings.general.defaultVatForm': 'IVE por Defecto (%)',
  'settings.general.vat21': '{rate} · Xeral',
  'settings.general.vat10': '{rate} · Reducido',
  'settings.general.vat4': '{rate} · Superreducido',
  'settings.general.vat0': '{rate} · Exento',
  'settings.general.appearanceTitle': 'Aparencia do Panel',
  'settings.general.appearanceDesc': 'Escolle o contraste preferido para o equipo de xestión e recepción.',
  'settings.general.activeTheme': 'Tema activo',
  'settings.general.themeLightDesc': 'Superficies luminosas e contraste alto.',
  'settings.general.themeDarkDesc': 'Fondo nocturno cómodo para pouca luz.',
  'settings.general.themeSystemDesc': 'Segue a preferencia do dispositivo.',
  'settings.general.policiesTitle': 'Políticas de Reserva e Quendas',
  'settings.general.policiesDesc': 'Regras de antelación, cancelacións gratuítas e duración permitida en pistas.',
  'settings.general.advanceDays': 'Días de antelación',
  'settings.general.advanceDaysSub': 'Días visibles no calendario público.',
  'settings.general.daysSuffix': '{n} días',
  'settings.general.cancelHours': 'Cancelación libre',
  'settings.general.cancelHoursForm': 'Cancelación Libre (Horas)',
  'settings.general.cancelHoursSub': 'Antelación mínima sen penalización.',
  'settings.general.hoursBefore': '{n} h antes',
  'settings.general.splitPayment': 'Pago dividido entre xogadores',
  'settings.general.splitPaymentOn': 'Activado (1/4 por praza)',
  'settings.general.splitPaymentOff': 'Desactivado (titular)',
  'settings.general.splitPaymentSub': 'Permite aboar a parte proporcional nas partidas.',
  'settings.general.durations': 'Duración permitida en reservas',
  'settings.general.durationsDesc': 'O estándar oficial é 90 min. Podes habilitar tamén 60 e 120 min.',
  'settings.general.duration90': 'Só 90 min',
  'settings.general.durationAll': '60, 90 e 120 min',
  'settings.general.scheduleTitle': 'Horarios de Apertura',
  'settings.general.scheduleDesc': 'Franxa semanal operativa para reservas online e recepción.',
  'settings.general.copyMonday': 'Copiar luns a toda a semana',
  'settings.general.copyMondayToastTitle': 'Horarios copiados',
  'settings.general.copyMondayToastDesc': 'Aplicado {from} – {to} ao borrador semanal.',
  'settings.general.from': 'De',
  'settings.general.to': 'a',
  'settings.general.noActivity': 'Sen actividade programada',
  'settings.general.closed': 'Pechado',
  'settings.general.open': 'Aberto',
  'settings.general.lockoutsTitle': 'Bloqueos e Peches Temporais',
  'settings.general.lockoutsDesc': 'Programa peches de pistas por mantemento, torneos ou festivos.',
  'settings.general.newLockout': 'Programar bloqueo',
  'settings.general.noLockouts': 'Non hai bloqueos programados actualmente.',
  'settings.general.unlock': 'Desbloquear',
  'settings.general.lockoutToastTitle': 'Bloqueo programado',
  'settings.general.lockoutToastDesc': '{court} bloqueada o {date} ({from} – {to}).',
  'settings.general.lockoutRemovedTitle': 'Bloqueo eliminado',
  'settings.general.lockoutRemovedDesc': 'A pista volve estar dispoñible.',
  'settings.general.gatewaysTitle': 'Pasarelas de Cobro Conectadas',
  'settings.general.gatewaysDesc': 'Provedores habilitados para reservas online e cobros móbiles.',
  'settings.general.gwStripeDetail': 'Visa, Mastercard e Apple Pay',
  'settings.general.gwRedsysDetail': 'Pasarela bancaria española',
  'settings.general.gwBizumDetail': 'Cobro instantáneo por móbil',
  'settings.general.gwConnected': 'Conectado',
  'settings.general.gwAvailable': 'Dispoñible',
  'settings.general.gwEnabled': 'Habilitado',
  'settings.general.toastIdentityTitle': 'Datos do club gardados',
  'settings.general.toastIdentityDesc': 'País ({country}), moeda ({currency}) e IVE ({vat}) actualizados.',
  'settings.general.toastAppearanceTitle': 'Aparencia actualizada',
  'settings.general.toastAppearanceDesc': 'O panel agora usa {label}.',
  'settings.general.toastPoliciesTitle': 'Políticas de reserva gardadas',
  'settings.general.toastPoliciesDesc': '{days} días de antelación e {hours} h de cancelación libre.',
  'settings.general.toastScheduleTitle': 'Horarios actualizados',
  'settings.general.toastScheduleDesc': 'A franxa semanal de apertura gardouse correctamente.',
  'settings.day.Lunes': 'Luns',
  'settings.day.Martes': 'Martes',
  'settings.day.Miércoles': 'Mércores',
  'settings.day.Jueves': 'Xoves',
  'settings.day.Viernes': 'Venres',
  'settings.day.Sábado': 'Sábado',
  'settings.day.Domingo': 'Domingo',

  // Settings -> Venues
  'settings.venues.title': 'Sedes do club ({count})',
  'settings.venues.subtitle': 'Engade, edita, configura ou arquiva sedes. Por defecto cada sede herda a configuración global do club.',
  'settings.venues.add': 'Engadir sede',
  'settings.venues.inherited': 'Herdado do club',
  'settings.venues.custom': 'Personalizado nesta sede',
  'settings.venues.courtsDetail': '{total} pistas ({indoor} indoor, {outdoor} exterior)',
  'settings.venues.archivedTitle': 'Sedes arquivadas ({count})',
  'settings.venues.inheritanceTitle': 'Herdanza e axustes de {name}',
  'settings.venues.inheritanceDescOn': 'Esta sede herda automaticamente antelación, cancelacións, cobro e contacto do club.',
  'settings.venues.inheritanceDescOff': 'Modo personalizado activo: estes valores prevalecen sobre a configuración xeral do club.',
  'settings.venues.resetInheritance': 'Restablecer herdanza do club',
  'settings.venues.inheritRuleDesc': 'Usa as regras globais definidas en Xeral e Pagos ({days} días antelación, {hours} h cancelación).',
  'settings.venues.customRuleDesc': 'Sobrescribe regras de reserva, cobro e contacto só para {name}.',
  'settings.venues.advanceDays': 'Días de antelación (sede)',
  'settings.venues.cancelHours': 'Cancelación libre (horas)',
  'settings.venues.paymentOption': 'Opción de cobro (sede)',
  'settings.venues.payBoth': 'Ambos (Online e No Club)',
  'settings.venues.payOnline': 'Só Pago Online',
  'settings.venues.payCounter': 'Só No Club (TPV)',
  'settings.venues.phone': 'Teléfono específico de sede',
  'settings.venues.email': 'Correo específico de sede',
  'settings.venues.splitPayment': 'Pago dividido nesta sede',
  'settings.venues.playerMatches': 'Xogadores abren partidas',
  'settings.venues.saveBtn': 'Gardar configuración de sede',

  // Settings -> Payments
  'settings.payments.title': 'Métodos de Pago e Políticas',
  'settings.payments.subtitle': 'Configura como cobran as pistas e tenda, regras por perfil e descontos automáticos.',
  'settings.payments.saveBtn': 'Gardar pagos e políticas',
  'settings.payments.activeMethods': 'Métodos de pago activos',
  'settings.payments.globalOption': 'Opción global de cobro',
  'settings.payments.policiesTitle': 'Políticas de cobro e cancelación',
  'settings.payments.discountsTitle': 'Descontos automáticos por perfil',

  // Settings -> Promos
  'settings.promos.couponsTitle': 'Cupóns de desconto',
  'settings.promos.newCoupon': 'Novo cupón',
  'settings.promos.vouchersTitle': 'Bonos de clases',
  'settings.promos.newVoucher': 'Novo bono',

  // Settings -> AI
  'settings.ai.title': 'IA Multicanle',
  'settings.ai.subtitle': 'Provedor de modelo, canles activas, ton e probas do asistente do club.',
  'settings.ai.saveBtn': 'Gardar configuración IA',

  // Settings -> Shipping
  'settings.shipping.title': 'Envíos e loxística',
  'settings.shipping.subtitle': 'Tarifas de transporte, envío gratuíto e conexión con transportistas.',
  'settings.shipping.saveBtn': 'Gardar envíos',

  // Settings -> Notifications
  'settings.notif.eyebrow': 'Módulo de Notificacións',
  'settings.notif.title': 'Canles Automáticas e Modelos do Club',
  'settings.notif.subtitle': 'Configura as vías de envío (Push In-App, WhatsApp Business API e Email) e personaliza os avisos transaccionais para socios de {club}.',
  'settings.notif.channelsTitle': 'Canles de Envío Habilitadas',
  'settings.notif.sender': 'Remitente',
  'settings.notif.wabaLine': 'Liña WABA',
  'settings.notif.eventsTitle': 'Eventos Automáticos ({count})',
  'settings.notif.templateEnabled': 'Modelo Habilitado',
  'settings.notif.activeChannels': 'Canles activas para este evento:',
  'settings.notif.subjectLabel': 'Asunto / Título da Notificación:',
  'settings.notif.varsLabel': 'Variables dinámicas dispoñibles:',
  'settings.notif.varsHint': 'Preme para inserir na mensaxe',
  'settings.notif.bodyLabel': 'Corpo da Mensaxe:',
  'settings.notif.testLabel': 'Simular Envío de Proba',
  'settings.notif.testPlaceholder': 'Teléfono WhatsApp ou correo de proba...',
  'settings.notif.sendTest': 'Lanzar Proba',
  'settings.notif.sending': 'Enviando...',
  'settings.notif.toastSavedTitle': 'Configuración de Avisos Gardada',
  'settings.notif.toastSavedDesc': 'Os modelos, canles e automatizacións de notificación do club están actualizados e en produción.',
  'settings.notif.toastTestTitle': 'Proba Enviada',
};

const EN_DICT: Record<string, string> = {
  // Common / shared
  'common.back': 'Back',
  'common.edit': 'Edit',
  'common.cancel': 'Cancel',
  'common.save': 'Save',
  'common.saveChanges': 'Save changes',
  'common.saving': 'Saving...',
  'common.close': 'Close',
  'common.delete': 'Delete',
  'common.archive': 'Archive',
  'common.restore': 'Restore',
  'common.configure': 'Configure',
  'common.active': 'Active',
  'common.activeFem': 'Active',
  'common.inactive': 'Inactive',
  'common.inactiveFem': 'Inactive',
  'common.paused': 'Paused',
  'common.disabled': 'Disabled',
  'common.primary': 'Primary',
  'common.all': 'All',
  'common.light': 'Light',
  'common.dark': 'Dark',
  'common.system': 'System',
  'common.yes': 'Yes',
  'common.no': 'No',
  'common.unspecified': 'Not set',

  // Demo roles
  'demoRole.club-admin': 'Administrator',
  'demoRole.club-reception': 'Reception',
  'demoRole.club-director': 'Academy director',
  'demoRole.club-coach': 'Coach',
  'demoRole.club-player': 'Club player',
  'demoRole.academy-admin': 'Academy director',
  'demoRole.academy-director': 'Academy director',
  'demoRole.academy-coach': 'Coach',
  'demoRole.academy-student': 'Student',
  'demoRole.coach-panel': 'Coach panel',
  'demoRole.coach-player': 'Player',
  'demoRole.coach-student': 'Student',
  'demoRole.whiteLabel': 'White-label',

  // Roles & sidebar
  'role.club.title': 'Club Administrator',
  'role.club.subtitle': 'Full club & venue management',
  'role.reception.title': 'Reception & Staff',
  'role.reception.subtitle': 'Daily operations & register',
  'nav.group.primary': 'Main',
  'nav.group.modules': 'Modules & management',
  'nav.group.operations': 'Operations',
  'nav.expandMenu': 'Expand menu',
  'nav.collapseMenu': 'Collapse menu',
  'nav.logoutDemo': 'Sign out / Exit demo',
  'nav.more': 'More',
  'nav.moreModulesTitle': 'Modules & settings',
  'nav.moreAriaLabel': 'Main navigation',
  'nav.moreMenuLabel': 'More sections',
  'nav.lightMode': 'Light mode',
  'nav.darkMode': 'Dark mode',
  'nav.myAccount': 'My account',
  'nav.account': 'Account',
  'nav.closeAccountMenu': 'Close account menu',
  'nav.userMenu': 'User menu',
  'nav.appearance': 'Appearance',
  'nav.language': 'Language',
  'nav.languages': 'Languages',
  'nav.demoRoles': 'Demo roles',
  'nav.clubSettings': 'Club settings',
  'nav.logout': 'Sign out',
  'nav.goHome': 'Go home',
  'nav.viewPublicWeb': 'View public website',
  'nav.publicWeb': 'Public site',
  'nav.changeLanguage': 'Change language',
  'nav.selectLanguage': 'Select language',
  'nav.openAiAgent': 'Open AI agent',

  // Bottom mobile dock short labels
  'dock.home': 'Home',
  'dock.agenda': 'Bookings',
  'dock.matches': 'Matches',
  'dock.pos': 'POS',
  'dock.more': 'More',

  // Navigation items
  'nav.dashboard.label': 'Home',
  'nav.dashboard.desc': 'Operations overview & KPIs',
  'nav.agenda.label': 'Bookings',
  'nav.agenda.desc': 'Courts & daily schedule',
  'nav.matches.label': 'Matches',
  'nav.matches.desc': 'Open matches & results',
  'nav.cafe_pos.label': 'POS',
  'nav.cafe_pos.desc': 'Quick checkout & shop',
  'nav.courts.label': 'Courts',
  'nav.courts.desc': 'Pricing, hours & automation',
  'nav.customers.label': 'Customers & groups',
  'nav.customers.desc': 'Member CRM & segments',
  'nav.tournaments.label': 'Competitions',
  'nav.tournaments.desc': 'Tournaments, draws & leagues',
  'nav.school.label': 'Academy',
  'nav.school.desc': 'Groups, students & lessons',
  'nav.staff.label': 'Staff',
  'nav.staff.desc': 'Team, shifts & permissions',
  'nav.invoices.label': 'Invoicing',
  'nav.invoices.labelSpain': 'Invoicing & AEAT',
  'nav.invoices.desc': 'Invoices, receipts & closes',
  'nav.invoices.descSpain': 'Invoices, receipts & Veri*factu',
  'nav.shop_orders.label': 'Shop & orders',
  'nav.shop_orders.desc': 'Catalog, stock & shipping',
  'nav.teams.label': 'Teams',
  'nav.teams.desc': 'Call-ups & leagues',
  'nav.web_editor.label': 'Website & domain',
  'nav.web_editor.desc': 'Brand, domain & pages',
  'nav.subscription.label': 'Subscription',
  'nav.subscription.desc': 'Plan, billing & add-ons',
  'nav.ai_agent.label': 'AI Agent',
  'nav.ai_agent.desc': 'Channels, replies & data',
  'nav.settings.label': 'Settings',
  'nav.settings.desc': 'General, venues, payments & languages',
  'nav.pos_products.label': 'POS Products',
  'nav.pos_products.desc': 'Quick catalog & pricing',
  'nav.pos_payments.label': 'Payments',
  'nav.pos_payments.desc': 'Charges & reconciliation',
  'nav.all_bookings.label': 'All bookings',
  'nav.all_bookings.desc': 'Full list & filters',
  'nav.smart_courts.label': 'IoT Automation',
  'nav.smart_courts.desc': 'LED lighting & access',
  'nav.domains.label': 'Website & domain',
  'nav.domains.desc': 'Custom domain & SSL',

  // Page titles
  'page.dashboard.greeting': 'Hi, {name}',
  'page.dashboard.compact': 'Home',
  'page.agenda.title': 'Bookings',
  'page.matches.title': 'Matches',
  'page.pos.title': 'POS',
  'page.posProducts.title': 'POS Products',
  'page.posPayments.title': 'Payments',
  'page.courts.title': 'Courts & automation',
  'page.customers.title': 'Customers & groups',
  'page.tournaments.title': 'Competitions',
  'page.school.title': 'Academy',
  'page.staff.title': 'Staff',
  'page.invoices.title': 'Invoicing',
  'page.shop.title': 'Shop & orders',
  'page.topSellers.title': 'Top Sellers',
  'page.teams.title': 'Teams',
  'page.webEditor.title': 'Website & domain',
  'page.subscription.title': 'Subscription',
  'page.aiAgent.title': 'AI Agent',
  'page.settings.title': 'Settings',
  'page.allBookings.title': 'All bookings',
  'page.domains.title': 'Website & domain',
  'page.smartCourts.title': 'IoT Automation',

  // Section header & venue selector
  'venue.allVenues': 'All venues',
  'venue.selectorTitle': 'Active venue or all locations',
  'venue.operatingVenue': 'Active venue',
  'venue.manageVenues': 'Manage venues →',
  'venue.changeVenue': 'Switch active venue',
  'venue.toggleOpen': 'Toggle venue open status',
  'venue.openUntil': 'Open · {time}',
  'venue.closed': 'Closed',
  'venue.venuesCount': '{count} venues',
  'venue.courtsCount': '{count} courts',
  'venue.venueWord': 'Venue',

  // Settings tabs
  'settings.ariaLabel': 'Settings sections',
  'settings.tab.general': 'General',
  'settings.tab.venues': 'Venues',
  'settings.tab.languages': 'Languages',
  'settings.tab.payments': 'Payments & Policies',
  'settings.tab.promos': 'Coupons & Vouchers',
  'settings.tab.ai': 'Multichannel AI',
  'settings.tab.shipping': 'Shipping',
  'settings.tab.notifications': 'Notifications',

  // Settings -> Languages
  'settings.lang.title': 'Club languages',
  'settings.lang.subtitle': 'Enable the languages your club offers in this panel and choose the primary one. Only active languages appear in the account switcher.',
  'settings.lang.primaryBadge': 'Primary',
  'settings.lang.activeBadge': 'Active',
  'settings.lang.inactiveBadge': 'Disabled',
  'settings.lang.pendingBadge': 'Pending translation',
  'settings.lang.setPrimary': 'Set as primary',
  'settings.lang.activate': 'Enable',
  'settings.lang.deactivate': 'Disable',
  'settings.lang.primaryProtected': 'This is the club primary language and cannot be disabled.',
  'settings.lang.summary': 'Active: {active} of {total} · Primary: {primary}',
  'settings.lang.pendingNote': 'Languages pending translation can be listed and enabled, and will display in Spanish until their translation is complete.',
  'settings.lang.toastEnabled': 'Language enabled',
  'settings.lang.toastEnabledDesc': '{name} is now available in the account selector.',
  'settings.lang.toastDisabled': 'Language disabled',
  'settings.lang.toastDisabledDesc': '{name} is no longer shown in the club selector.',
  'settings.lang.toastReverted': 'Switched back to primary language',
  'settings.lang.toastRevertedDesc': 'After disabling {disabled}, the interface reverted to {primary}.',
  'settings.lang.toastPrimary': 'Primary language updated',
  'settings.lang.toastPrimaryDesc': '{name} is now the club primary language.',
  'settings.lang.name.es': 'Spanish',
  'settings.lang.name.es-AR': 'Spanish (Argentina)',
  'settings.lang.name.gl': 'Galician',
  'settings.lang.name.en': 'English',
  'settings.lang.name.it': 'Italian',
  'settings.lang.name.pt': 'Portuguese',
  'settings.lang.name.sv': 'Swedish',

  // Settings -> General
  'settings.general.identityTitle': 'Club Details',
  'settings.general.identityDesc': 'Core identity, tax information, operating currency and default tax rate.',
  'settings.general.clubName': 'Club name',
  'settings.general.country': 'Club country',
  'settings.general.nif': 'Tax ID (NIF / CIF)',
  'settings.general.taxId': 'Tax ID',
  'settings.general.address': 'Billing address',
  'settings.general.addressPlaceholder': 'Street, number, postcode and city',
  'settings.general.phone': 'Contact phone',
  'settings.general.email': 'Reception email',
  'settings.general.currency': 'Currency',
  'settings.currency.EUR': 'EUR (€) — Euro',
  'settings.currency.USD': 'USD ($) — US dollar',
  'settings.currency.GBP': 'GBP (£) — British pound',
  'settings.currency.MXN': 'MXN ($) — Mexican peso',
  'settings.currency.ARS': 'ARS ($) — Argentine peso',
  'settings.country.España': 'Spain',
  'settings.country.Portugal': 'Portugal',
  'settings.country.Francia': 'France',
  'settings.country.Italia': 'Italy',
  'settings.country.Alemania': 'Germany',
  'settings.country.Reino Unido': 'United Kingdom',
  'settings.country.Andorra': 'Andorra',
  'settings.country.México': 'Mexico',
  'settings.country.Argentina': 'Argentina',
  'settings.country.Estados Unidos': 'United States',
  'settings.country.Otro': 'Other',
  'settings.general.defaultVat': 'Default VAT',
  'settings.general.defaultVatForm': 'Default VAT (%)',
  'settings.general.vat21': '{rate} · Standard',
  'settings.general.vat10': '{rate} · Reduced',
  'settings.general.vat4': '{rate} · Super-reduced',
  'settings.general.vat0': '{rate} · Exempt',
  'settings.general.appearanceTitle': 'Panel Appearance',
  'settings.general.appearanceDesc': 'Choose the preferred contrast for management and reception.',
  'settings.general.activeTheme': 'Active theme',
  'settings.general.themeLightDesc': 'Bright surfaces with crisp contrast.',
  'settings.general.themeDarkDesc': 'Comfortable dark palette for low light.',
  'settings.general.themeSystemDesc': 'Matches your device preference.',
  'settings.general.policiesTitle': 'Booking Policies & Slots',
  'settings.general.policiesDesc': 'Advance window, free cancellation rules and allowed court durations.',
  'settings.general.advanceDays': 'Advance booking days',
  'settings.general.advanceDaysSub': 'Days visible on the public calendar.',
  'settings.general.daysSuffix': '{n} days',
  'settings.general.cancelHours': 'Free cancellation',
  'settings.general.cancelHoursForm': 'Free Cancellation (Hours)',
  'settings.general.cancelHoursSub': 'Minimum notice without penalty.',
  'settings.general.hoursBefore': '{n} h before',
  'settings.general.splitPayment': 'Split payment between players',
  'settings.general.splitPaymentOn': 'Enabled (1/4 per player)',
  'settings.general.splitPaymentOff': 'Disabled (booking owner)',
  'settings.general.splitPaymentSub': 'Lets players pay their share in matches.',
  'settings.general.durations': 'Allowed booking durations',
  'settings.general.durationsDesc': 'Official standard is 90 min. You can also allow 60 and 120 min.',
  'settings.general.duration90': '90 min only',
  'settings.general.durationAll': '60, 90 & 120 min',
  'settings.general.scheduleTitle': 'Opening Hours',
  'settings.general.scheduleDesc': 'Weekly schedule for online bookings and reception.',
  'settings.general.copyMonday': 'Copy Monday to entire week',
  'settings.general.copyMondayToastTitle': 'Hours copied',
  'settings.general.copyMondayToastDesc': 'Applied {from} – {to} to the weekly draft.',
  'settings.general.from': 'From',
  'settings.general.to': 'to',
  'settings.general.noActivity': 'No scheduled activity',
  'settings.general.closed': 'Closed',
  'settings.general.open': 'Open',
  'settings.general.lockoutsTitle': 'Temporary Closures & Blocks',
  'settings.general.lockoutsDesc': 'Schedule court closures for maintenance, tournaments or holidays.',
  'settings.general.newLockout': 'Schedule block',
  'settings.general.noLockouts': 'No blocks are currently scheduled.',
  'settings.general.unlock': 'Unlock',
  'settings.general.lockoutToastTitle': 'Block scheduled',
  'settings.general.lockoutToastDesc': '{court} blocked on {date} ({from} – {to}).',
  'settings.general.lockoutRemovedTitle': 'Block removed',
  'settings.general.lockoutRemovedDesc': 'The court is available again.',
  'settings.general.gatewaysTitle': 'Connected Payment Gateways',
  'settings.general.gatewaysDesc': 'Providers enabled for online bookings and mobile payments.',
  'settings.general.gwStripeDetail': 'Visa, Mastercard, and Apple Pay',
  'settings.general.gwRedsysDetail': 'Spanish bank gateway',
  'settings.general.gwBizumDetail': 'Instant mobile payment',
  'settings.general.gwConnected': 'Connected',
  'settings.general.gwAvailable': 'Available',
  'settings.general.gwEnabled': 'Enabled',
  'settings.general.toastIdentityTitle': 'Club details saved',
  'settings.general.toastIdentityDesc': 'Country ({country}), currency ({currency}) and VAT ({vat}) updated.',
  'settings.general.toastAppearanceTitle': 'Appearance updated',
  'settings.general.toastAppearanceDesc': 'The panel now uses {label}.',
  'settings.general.toastPoliciesTitle': 'Booking policies saved',
  'settings.general.toastPoliciesDesc': '{days} advance days and {hours} h free cancellation.',
  'settings.general.toastScheduleTitle': 'Hours updated',
  'settings.general.toastScheduleDesc': 'Weekly opening hours were saved successfully.',
  'settings.day.Lunes': 'Monday',
  'settings.day.Martes': 'Tuesday',
  'settings.day.Miércoles': 'Wednesday',
  'settings.day.Jueves': 'Thursday',
  'settings.day.Viernes': 'Friday',
  'settings.day.Sábado': 'Saturday',
  'settings.day.Domingo': 'Sunday',

  // Settings -> Venues
  'settings.venues.title': 'Club venues ({count})',
  'settings.venues.subtitle': 'Add, edit, configure or archive venues. Each venue inherits global club settings by default.',
  'settings.venues.add': 'Add venue',
  'settings.venues.inherited': 'Inherited from club',
  'settings.venues.custom': 'Customized for this venue',
  'settings.venues.courtsDetail': '{total} courts ({indoor} indoor, {outdoor} outdoor)',
  'settings.venues.archivedTitle': 'Archived venues ({count})',
  'settings.venues.inheritanceTitle': 'Inheritance & settings for {name}',
  'settings.venues.inheritanceDescOn': 'This venue automatically inherits advance window, cancellations, payments and contact details from the club.',
  'settings.venues.inheritanceDescOff': 'Custom mode active: these values override the global club settings.',
  'settings.venues.resetInheritance': 'Reset club inheritance',
  'settings.venues.inheritRuleDesc': 'Uses global rules from General & Payments ({days} advance days, {hours} h cancellation).',
  'settings.venues.customRuleDesc': 'Overrides booking, payment and contact rules only for {name}.',
  'settings.venues.advanceDays': 'Advance booking days (venue)',
  'settings.venues.cancelHours': 'Free cancellation (hours)',
  'settings.venues.paymentOption': 'Payment option (venue)',
  'settings.venues.payBoth': 'Both (Online & At Club)',
  'settings.venues.payOnline': 'Online Payment Only',
  'settings.venues.payCounter': 'At Club Only (POS)',
  'settings.venues.phone': 'Venue phone',
  'settings.venues.email': 'Venue email',
  'settings.venues.splitPayment': 'Split payment at this venue',
  'settings.venues.playerMatches': 'Players can open matches',
  'settings.venues.saveBtn': 'Save venue settings',

  // Settings -> Payments
  'settings.payments.title': 'Payment Methods & Policies',
  'settings.payments.subtitle': 'Configure court and shop payment methods, profile rules and automatic discounts.',
  'settings.payments.saveBtn': 'Save payments & policies',
  'settings.payments.activeMethods': 'Active payment methods',
  'settings.payments.globalOption': 'Global payment option',
  'settings.payments.policiesTitle': 'Payment & cancellation policies',
  'settings.payments.discountsTitle': 'Automatic profile discounts',

  // Settings -> Promos
  'settings.promos.couponsTitle': 'Discount coupons',
  'settings.promos.newCoupon': 'New coupon',
  'settings.promos.vouchersTitle': 'Lesson vouchers',
  'settings.promos.newVoucher': 'New voucher',

  // Settings -> AI
  'settings.ai.title': 'Multichannel AI',
  'settings.ai.subtitle': 'Model provider, active channels, tone and assistant sandbox.',
  'settings.ai.saveBtn': 'Save AI settings',

  // Settings -> Shipping
  'settings.shipping.title': 'Shipping & logistics',
  'settings.shipping.subtitle': 'Shipping rates, free delivery threshold and carrier integrations.',
  'settings.shipping.saveBtn': 'Save shipping',

  // Settings -> Notifications
  'settings.notif.eyebrow': 'Notifications Module',
  'settings.notif.title': 'Automated Channels & Club Templates',
  'settings.notif.subtitle': 'Configure delivery channels (In-App Push, WhatsApp Business API and Email) and customize transactional notices for members of {club}.',
  'settings.notif.channelsTitle': 'Enabled Delivery Channels',
  'settings.notif.sender': 'Sender',
  'settings.notif.wabaLine': 'WABA line',
  'settings.notif.eventsTitle': 'Automated Events ({count})',
  'settings.notif.templateEnabled': 'Template Enabled',
  'settings.notif.activeChannels': 'Active channels for this event:',
  'settings.notif.subjectLabel': 'Notification Subject / Title:',
  'settings.notif.varsLabel': 'Available dynamic variables:',
  'settings.notif.varsHint': 'Click to insert into message',
  'settings.notif.bodyLabel': 'Message Body:',
  'settings.notif.testLabel': 'Simulate Test Send',
  'settings.notif.testPlaceholder': 'Test WhatsApp phone or email...',
  'settings.notif.sendTest': 'Send Test',
  'settings.notif.sending': 'Sending...',
  'settings.notif.toastSavedTitle': 'Notification Settings Saved',
  'settings.notif.toastSavedDesc': 'Club templates, channels and notification automations have been updated.',
  'settings.notif.toastTestTitle': 'Test Sent',
};

const IT_DICT: Record<string, string> = {
  // Common / shared
  'common.back': 'Indietro',
  'common.edit': 'Modifica',
  'common.cancel': 'Annulla',
  'common.save': 'Salva',
  'common.saveChanges': 'Salva modifiche',
  'common.saving': 'Salvataggio...',
  'common.close': 'Chiudi',
  'common.delete': 'Elimina',
  'common.archive': 'Archivia',
  'common.restore': 'Ripristina',
  'common.configure': 'Configura',
  'common.active': 'Attivo',
  'common.activeFem': 'Attiva',
  'common.inactive': 'Inattivo',
  'common.inactiveFem': 'Inattiva',
  'common.paused': 'In pausa',
  'common.disabled': 'Disattivato',
  'common.primary': 'Principale',
  'common.all': 'Tutte',
  'common.light': 'Chiaro',
  'common.dark': 'Scuro',
  'common.system': 'Sistema',
  'common.yes': 'Sì',
  'common.no': 'No',
  'common.unspecified': 'Non specificato',

  // Demo roles
  'demoRole.club-admin': 'Amministratore',
  'demoRole.club-reception': 'Reception',
  'demoRole.club-director': 'Direttore scuola',
  'demoRole.club-coach': 'Maestro',
  'demoRole.club-player': 'Giocatore del club',
  'demoRole.academy-admin': 'Direttore scuola',
  'demoRole.academy-director': 'Direttore scuola',
  'demoRole.academy-coach': 'Maestro',
  'demoRole.academy-student': 'Allievo',
  'demoRole.coach-panel': 'Pannello maestro',
  'demoRole.coach-player': 'Giocatore',
  'demoRole.coach-student': 'Allievo',
  'demoRole.whiteLabel': 'White-label',

  // Roles & sidebar
  'role.club.title': 'Amministratore del Club',
  'role.club.subtitle': 'Gestione completa di club e sedi',
  'role.reception.title': 'Reception e Staff',
  'role.reception.subtitle': 'Operatività giornaliera e cassa',
  'nav.group.primary': 'Principali',
  'nav.group.modules': 'Moduli e gestione',
  'nav.group.operations': 'Operazioni',
  'nav.expandMenu': 'Espandi menu',
  'nav.collapseMenu': 'Comprimi menu',
  'nav.logoutDemo': 'Esci / Chiudi demo',
  'nav.more': 'Altro',
  'nav.moreModulesTitle': 'Moduli e impostazioni',
  'nav.moreAriaLabel': 'Navigazione principale',
  'nav.moreMenuLabel': 'Altre sezioni',
  'nav.lightMode': 'Modalità chiara',
  'nav.darkMode': 'Modalità scura',
  'nav.myAccount': 'Il mio account',
  'nav.account': 'Account',
  'nav.closeAccountMenu': 'Chiudi menu account',
  'nav.userMenu': 'Menu utente',
  'nav.appearance': 'Aspetto',
  'nav.language': 'Lingua',
  'nav.languages': 'Lingue',
  'nav.demoRoles': 'Ruoli di questa demo',
  'nav.clubSettings': 'Impostazioni del Club',
  'nav.logout': 'Esci',
  'nav.goHome': 'Vai alla home',
  'nav.viewPublicWeb': 'Vedi sito pubblico',
  'nav.publicWeb': 'Sito pubblico',
  'nav.changeLanguage': 'Cambia lingua',
  'nav.selectLanguage': 'Seleziona lingua',
  'nav.openAiAgent': 'Apri agente IA',

  // Bottom mobile dock short labels
  'dock.home': 'Home',
  'dock.agenda': 'Prenotazioni',
  'dock.matches': 'Partite',
  'dock.pos': 'POS',
  'dock.more': 'Altro',

  // Navigation items
  'nav.dashboard.label': 'Home',
  'nav.dashboard.desc': 'Riepilogo operativo e KPI',
  'nav.agenda.label': 'Prenotazioni',
  'nav.agenda.desc': 'Campi e agenda giornaliera',
  'nav.matches.label': 'Partite',
  'nav.matches.desc': 'Partite aperte e risultati',
  'nav.cafe_pos.label': 'POS',
  'nav.cafe_pos.desc': 'Incassi rapidi e negozio',
  'nav.courts.label': 'Campi',
  'nav.courts.desc': 'Tariffe, orari e domotica',
  'nav.customers.label': 'Clienti e gruppi',
  'nav.customers.desc': 'CRM soci e segmenti',
  'nav.tournaments.label': 'Competizioni',
  'nav.tournaments.desc': 'Tornei, tabelloni e leghe',
  'nav.school.label': 'Scuola',
  'nav.school.desc': 'Gruppi, allievi e lezioni',
  'nav.staff.label': 'Personale',
  'nav.staff.desc': 'Team, turni e permessi',
  'nav.invoices.label': 'Fatturazione',
  'nav.invoices.labelSpain': 'Fatturazione & AEAT',
  'nav.invoices.desc': 'Fatture, ricevute e chiusure',
  'nav.invoices.descSpain': 'Fatture, ricevute e Veri*factu',
  'nav.shop_orders.label': 'Negozio e ordini',
  'nav.shop_orders.desc': 'Catalogo, stock e spedizioni',
  'nav.teams.label': 'Squadre',
  'nav.teams.desc': 'Convocazioni e campionati',
  'nav.web_editor.label': 'Sito e dominio',
  'nav.web_editor.desc': 'Identità, dominio e brand',
  'nav.subscription.label': 'Abbonamento',
  'nav.subscription.desc': 'Piano, fatturazione ed extra',
  'nav.ai_agent.label': 'Agente IA',
  'nav.ai_agent.desc': 'Canali, risposte e dati',
  'nav.settings.label': 'Impostazioni',
  'nav.settings.desc': 'Generali, sedi, pagamenti e lingue',
  'nav.pos_products.label': 'Prodotti POS',
  'nav.pos_products.desc': 'Catalogo e prezzi rapidi',
  'nav.pos_payments.label': 'Pagamenti',
  'nav.pos_payments.desc': 'Incassi e riconciliazione',
  'nav.all_bookings.label': 'Tutte le prenotazioni',
  'nav.all_bookings.desc': 'Elenco completo e filtri',
  'nav.smart_courts.label': 'Domotica IoT',
  'nav.smart_courts.desc': 'Luci LED e accessi',
  'nav.domains.label': 'Il mio sito e dominio',
  'nav.domains.desc': 'Dominio personalizzato e SSL',

  // Page titles
  'page.dashboard.greeting': 'Ciao, {name}',
  'page.dashboard.compact': 'Home',
  'page.agenda.title': 'Prenotazioni',
  'page.matches.title': 'Partite',
  'page.pos.title': 'POS',
  'page.posProducts.title': 'Prodotti POS',
  'page.posPayments.title': 'Pagamenti',
  'page.courts.title': 'Campi e domotica',
  'page.customers.title': 'Clienti e gruppi',
  'page.tournaments.title': 'Competizioni',
  'page.school.title': 'Scuola',
  'page.staff.title': 'Personale',
  'page.invoices.title': 'Fatturazione',
  'page.shop.title': 'Negozio e ordini',
  'page.topSellers.title': 'Più venduti',
  'page.teams.title': 'Squadre',
  'page.webEditor.title': 'Sito e dominio',
  'page.subscription.title': 'Abbonamento',
  'page.aiAgent.title': 'Agente IA',
  'page.settings.title': 'Impostazioni',
  'page.allBookings.title': 'Tutte le prenotazioni',
  'page.domains.title': 'Il mio sito e dominio',
  'page.smartCourts.title': 'Domotica IoT',

  // Section header & venue selector
  'venue.allVenues': 'Tutte le sedi',
  'venue.selectorTitle': 'Sede operativa o consolidato',
  'venue.operatingVenue': 'Sede operativa',
  'venue.manageVenues': 'Gestisci sedi →',
  'venue.changeVenue': 'Cambia sede operativa',
  'venue.toggleOpen': 'Cambia stato di apertura della sede',
  'venue.openUntil': 'Aperto · {time}',
  'venue.closed': 'Chiuso',
  'venue.venuesCount': '{count} sedi',
  'venue.courtsCount': '{count} campi',
  'venue.venueWord': 'Sede',

  // Settings tabs
  'settings.ariaLabel': 'Sezioni impostazioni',
  'settings.tab.general': 'Generali',
  'settings.tab.venues': 'Sedi',
  'settings.tab.languages': 'Lingue',
  'settings.tab.payments': 'Pagamenti e Regole',
  'settings.tab.promos': 'Coupon e Pacchetti',
  'settings.tab.ai': 'IA Multicanale',
  'settings.tab.shipping': 'Spedizioni',
  'settings.tab.notifications': 'Notifiche',

  // Settings -> Languages
  'settings.lang.title': 'Lingue del club',
  'settings.lang.subtitle': 'Attiva le lingue offerte dal club nel pannello e scegli quella principale. Solo le lingue attive compaiono nel selettore account.',
  'settings.lang.primaryBadge': 'Principale',
  'settings.lang.activeBadge': 'Attiva',
  'settings.lang.inactiveBadge': 'Disattivata',
  'settings.lang.pendingBadge': 'Traduzione in attesa',
  'settings.lang.setPrimary': 'Imposta come principale',
  'settings.lang.activate': 'Attiva',
  'settings.lang.deactivate': 'Disattiva',
  'settings.lang.primaryProtected': 'È la lingua principale del club e non può essere disattivata.',
  'settings.lang.summary': 'Attive: {active} su {total} · Principale: {primary}',
  'settings.lang.pendingNote': 'Le lingue in attesa di traduzione possono essere attivate e verranno mostrate in spagnolo fino al completamento.',
  'settings.lang.toastEnabled': 'Lingua attivata',
  'settings.lang.toastEnabledDesc': '{name} è ora disponibile nel selettore account.',
  'settings.lang.toastDisabled': 'Lingua disattivata',
  'settings.lang.toastDisabledDesc': '{name} non compare più nel selettore del club.',
  'settings.lang.toastReverted': 'Ritorno alla lingua principale',
  'settings.lang.toastRevertedDesc': 'Disattivando {disabled}, l’interfaccia è passata a {primary}.',
  'settings.lang.toastPrimary': 'Lingua principale aggiornata',
  'settings.lang.toastPrimaryDesc': '{name} è ora la lingua principale del club.',
  'settings.lang.name.es': 'Spagnolo',
  'settings.lang.name.es-AR': 'Spagnolo (Argentina)',
  'settings.lang.name.gl': 'Galiziano',
  'settings.lang.name.en': 'Inglese',
  'settings.lang.name.it': 'Italiano',
  'settings.lang.name.pt': 'Portoghese',
  'settings.lang.name.sv': 'Svedese',

  // Settings -> General
  'settings.general.identityTitle': 'Dati Generali del Club',
  'settings.general.identityDesc': 'Identità principale, dati fiscali, valuta operativa e aliquota IVA predefinita.',
  'settings.general.clubName': 'Nome del club',
  'settings.general.country': 'Paese del club',
  'settings.general.nif': 'Partita IVA / NIF',
  'settings.general.taxId': 'Codice fiscale / Tax ID',
  'settings.general.address': 'Indirizzo fiscale',
  'settings.general.addressPlaceholder': 'Via, numero, CAP e città',
  'settings.general.phone': 'Telefono di contatto',
  'settings.general.email': 'Email reception',
  'settings.general.currency': 'Valuta',
  'settings.currency.EUR': 'EUR (€) — Euro',
  'settings.currency.USD': 'USD ($) — Dollaro statunitense',
  'settings.currency.GBP': 'GBP (£) — Sterlina britannica',
  'settings.currency.MXN': 'MXN ($) — Peso messicano',
  'settings.currency.ARS': 'ARS ($) — Peso argentino',
  'settings.country.España': 'Spagna',
  'settings.country.Portugal': 'Portogallo',
  'settings.country.Francia': 'Francia',
  'settings.country.Italia': 'Italia',
  'settings.country.Alemania': 'Germania',
  'settings.country.Reino Unido': 'Regno Unito',
  'settings.country.Andorra': 'Andorra',
  'settings.country.México': 'Messico',
  'settings.country.Argentina': 'Argentina',
  'settings.country.Estados Unidos': 'Stati Uniti',
  'settings.country.Otro': 'Altro',
  'settings.general.defaultVat': 'IVA predefinita',
  'settings.general.defaultVatForm': 'IVA predefinita (%)',
  'settings.general.vat21': '{rate} · Ordinaria',
  'settings.general.vat10': '{rate} · Ridotta',
  'settings.general.vat4': '{rate} · Super-ridotta',
  'settings.general.vat0': '{rate} · Esente',
  'settings.general.appearanceTitle': 'Aspetto del Pannello',
  'settings.general.appearanceDesc': 'Scegli il contrasto preferito per il team di gestione e reception.',
  'settings.general.activeTheme': 'Tema attivo',
  'settings.general.themeLightDesc': 'Superfici luminose e contrasto elevato.',
  'settings.general.themeDarkDesc': 'Palette notturna confortevole con poca luce.',
  'settings.general.themeSystemDesc': 'Segue la preferenza del dispositivo.',
  'settings.general.policiesTitle': 'Politiche di Prenotazione e Turni',
  'settings.general.policiesDesc': 'Anticipo prenotazioni, cancellazione gratuita e durate consentite sui campi.',
  'settings.general.advanceDays': 'Giorni di anticipo',
  'settings.general.advanceDaysSub': 'Giorni visibili sul calendario pubblico.',
  'settings.general.daysSuffix': '{n} giorni',
  'settings.general.cancelHours': 'Cancellazione gratuita',
  'settings.general.cancelHoursForm': 'Cancellazione gratuita (Ore)',
  'settings.general.cancelHoursSub': 'Preavviso minimo senza penale.',
  'settings.general.hoursBefore': '{n} h prima',
  'settings.general.splitPayment': 'Pagamento diviso tra giocatori',
  'settings.general.splitPaymentOn': 'Attivo (1/4 per quota)',
  'settings.general.splitPaymentOff': 'Disattivo (titolare)',
  'settings.general.splitPaymentSub': 'Permette di pagare la propria quota nelle partite.',
  'settings.general.durations': 'Durate consentite nelle prenotazioni',
  'settings.general.durationsDesc': 'Lo standard ufficiale è 90 min. Puoi abilitare anche 60 e 120 min.',
  'settings.general.duration90': 'Solo 90 min',
  'settings.general.durationAll': '60, 90 e 120 min',
  'settings.general.scheduleTitle': 'Orari di Apertura',
  'settings.general.scheduleDesc': 'Orario settimanale operativo per prenotazioni online e reception.',
  'settings.general.copyMonday': 'Copia lunedì su tutta la settimana',
  'settings.general.copyMondayToastTitle': 'Orari copiati',
  'settings.general.copyMondayToastDesc': 'Applicato {from} – {to} alla bozza settimanale.',
  'settings.general.from': 'Dalle',
  'settings.general.to': 'alle',
  'settings.general.noActivity': 'Nessuna attività programmata',
  'settings.general.closed': 'Chiuso',
  'settings.general.open': 'Aperto',
  'settings.general.lockoutsTitle': 'Blocchi e Chiusure Temporanee',
  'settings.general.lockoutsDesc': 'Programma chiusure campi per manutenzione, tornei o festività.',
  'settings.general.newLockout': 'Programma blocco',
  'settings.general.noLockouts': 'Nessun blocco programmato al momento.',
  'settings.general.unlock': 'Sblocca',
  'settings.general.lockoutToastTitle': 'Blocco programmato',
  'settings.general.lockoutToastDesc': '{court} bloccato il {date} ({from} – {to}).',
  'settings.general.lockoutRemovedTitle': 'Blocco rimosso',
  'settings.general.lockoutRemovedDesc': 'Il campo è di nuovo disponibile.',
  'settings.general.gatewaysTitle': 'Gateway di Pagamento Connessi',
  'settings.general.gatewaysDesc': 'Provider abilitati per prenotazioni online e pagamenti mobili.',
  'settings.general.gwStripeDetail': 'Visa, Mastercard e Apple Pay',
  'settings.general.gwRedsysDetail': 'Gateway bancario spagnolo',
  'settings.general.gwBizumDetail': 'Pagamento istantaneo da mobile',
  'settings.general.gwConnected': 'Connesso',
  'settings.general.gwAvailable': 'Disponibile',
  'settings.general.gwEnabled': 'Abilitato',
  'settings.general.toastIdentityTitle': 'Dati del club salvati',
  'settings.general.toastIdentityDesc': 'Paese ({country}), valuta ({currency}) e IVA ({vat}) aggiornati.',
  'settings.general.toastAppearanceTitle': 'Aspetto aggiornato',
  'settings.general.toastAppearanceDesc': 'Il pannello usa ora {label}.',
  'settings.general.toastPoliciesTitle': 'Regole di prenotazione salvate',
  'settings.general.toastPoliciesDesc': '{days} giorni di anticipo e {hours} h di cancellazione gratuita.',
  'settings.general.toastScheduleTitle': 'Orari aggiornati',
  'settings.general.toastScheduleDesc': 'L’orario settimanale è stato salvato correttamente.',
  'settings.day.Lunes': 'Lunedì',
  'settings.day.Martes': 'Martedì',
  'settings.day.Miércoles': 'Mercoledì',
  'settings.day.Jueves': 'Giovedì',
  'settings.day.Viernes': 'Venerdì',
  'settings.day.Sábado': 'Sabato',
  'settings.day.Domingo': 'Domenica',

  // Settings -> Venues
  'settings.venues.title': 'Sedi del club ({count})',
  'settings.venues.subtitle': 'Aggiungi, modifica, configura o archivia sedi. Ogni sede eredita di default le impostazioni globali del club.',
  'settings.venues.add': 'Aggiungi sede',
  'settings.venues.inherited': 'Ereditato dal club',
  'settings.venues.custom': 'Personalizzato per questa sede',
  'settings.venues.courtsDetail': '{total} campi ({indoor} indoor, {outdoor} outdoor)',
  'settings.venues.archivedTitle': 'Sedi archiviate ({count})',
  'settings.venues.inheritanceTitle': 'Ereditarietà e opzioni di {name}',
  'settings.venues.inheritanceDescOn': 'Questa sede eredita automaticamente anticipo, cancellazioni, pagamenti e contatti dal club.',
  'settings.venues.inheritanceDescOff': 'Modalità personalizzata attiva: questi valori prevalgono sulle impostazioni globali.',
  'settings.venues.resetInheritance': 'Ripristina ereditarietà del club',
  'settings.venues.inheritRuleDesc': 'Usa le regole globali di Generali e Pagamenti ({days} giorni anticipo, {hours} h cancellazione).',
  'settings.venues.customRuleDesc': 'Sostituisce regole di prenotazione, pagamento e contatti solo per {name}.',
  'settings.venues.advanceDays': 'Giorni di anticipo (sede)',
  'settings.venues.cancelHours': 'Cancellazione gratuita (ore)',
  'settings.venues.paymentOption': 'Opzione di pagamento (sede)',
  'settings.venues.payBoth': 'Entrambi (Online e Al Club)',
  'settings.venues.payOnline': 'Solo Pagamento Online',
  'settings.venues.payCounter': 'Solo Al Club (POS)',
  'settings.venues.phone': 'Telefono della sede',
  'settings.venues.email': 'Email della sede',
  'settings.venues.splitPayment': 'Pagamento diviso in questa sede',
  'settings.venues.playerMatches': 'Giocatori aprono partite',
  'settings.venues.saveBtn': 'Salva impostazioni sede',

  // Settings -> Payments
  'settings.payments.title': 'Metodi di Pagamento e Regole',
  'settings.payments.subtitle': 'Configura gli incassi per campi e negozio, regole per profilo e sconti automatici.',
  'settings.payments.saveBtn': 'Salva pagamenti e regole',
  'settings.payments.activeMethods': 'Metodi di pagamento attivi',
  'settings.payments.globalOption': 'Opzione globale di incasso',
  'settings.payments.policiesTitle': 'Regole di pagamento e cancellazione',
  'settings.payments.discountsTitle': 'Sconti automatici per profilo',

  // Settings -> Promos
  'settings.promos.couponsTitle': 'Coupon sconto',
  'settings.promos.newCoupon': 'Nuovo coupon',
  'settings.promos.vouchersTitle': 'Pacchetti lezioni',
  'settings.promos.newVoucher': 'Nuovo pacchetto',

  // Settings -> AI
  'settings.ai.title': 'IA Multicanale',
  'settings.ai.subtitle': 'Modello, canali attivi, tono e test dell’assistente del club.',
  'settings.ai.saveBtn': 'Salva impostazioni IA',

  // Settings -> Shipping
  'settings.shipping.title': 'Spedizioni e logistica',
  'settings.shipping.subtitle': 'Tariffe di spedizione, soglia gratuita e corrieri collegati.',
  'settings.shipping.saveBtn': 'Salva spedizioni',

  // Settings -> Notifications
  'settings.notif.eyebrow': 'Modulo Notifiche',
  'settings.notif.title': 'Canali Automatici e Modelli del Club',
  'settings.notif.subtitle': 'Configura i canali di invio (Push In-App, WhatsApp Business API ed Email) e personalizza gli avvisi per i soci di {club}.',
  'settings.notif.channelsTitle': 'Canali di Invio Abilitati',
  'settings.notif.sender': 'Mittente',
  'settings.notif.wabaLine': 'Linea WABA',
  'settings.notif.eventsTitle': 'Eventi Automatici ({count})',
  'settings.notif.templateEnabled': 'Modello Abilitato',
  'settings.notif.activeChannels': 'Canali attivi per questo evento:',
  'settings.notif.subjectLabel': 'Oggetto / Titolo della Notifica:',
  'settings.notif.varsLabel': 'Variabili dinamiche disponibili:',
  'settings.notif.varsHint': 'Clicca per inserire nel messaggio',
  'settings.notif.bodyLabel': 'Corpo del Messaggio:',
  'settings.notif.testLabel': 'Simula Invio di Prova',
  'settings.notif.testPlaceholder': 'Telefono WhatsApp o Email di prova...',
  'settings.notif.sendTest': 'Invia Prova',
  'settings.notif.sending': 'Invio...',
  'settings.notif.toastSavedTitle': 'Impostazioni Notifiche Salvate',
  'settings.notif.toastSavedDesc': 'Modelli, canali e automazioni di notifica del club sono aggiornati.',
  'settings.notif.toastTestTitle': 'Prova Inviata',
};

const PT_DICT: Record<string, string> = {
  // Common / shared
  'common.back': 'Voltar',
  'common.edit': 'Editar',
  'common.cancel': 'Cancelar',
  'common.save': 'Guardar',
  'common.saveChanges': 'Guardar alterações',
  'common.saving': 'A guardar...',
  'common.close': 'Fechar',
  'common.delete': 'Eliminar',
  'common.archive': 'Arquivar',
  'common.restore': 'Restaurar',
  'common.configure': 'Configurar',
  'common.active': 'Ativo',
  'common.activeFem': 'Ativa',
  'common.inactive': 'Inativo',
  'common.inactiveFem': 'Inativa',
  'common.paused': 'Em pausa',
  'common.disabled': 'Desativado',
  'common.primary': 'Principal',
  'common.all': 'Todas',
  'common.light': 'Claro',
  'common.dark': 'Escuro',
  'common.system': 'Sistema',
  'common.yes': 'Sim',
  'common.no': 'Não',
  'common.unspecified': 'Por definir',

  // Demo roles
  'demoRole.club-admin': 'Administrador',
  'demoRole.club-reception': 'Receção',
  'demoRole.club-director': 'Diretor de escola',
  'demoRole.club-coach': 'Treinador',
  'demoRole.club-player': 'Jogador do clube',
  'demoRole.academy-admin': 'Diretor de escola',
  'demoRole.academy-director': 'Diretor de escola',
  'demoRole.academy-coach': 'Treinador',
  'demoRole.academy-student': 'Aluno',
  'demoRole.coach-panel': 'Painel do treinador',
  'demoRole.coach-player': 'Jogador',
  'demoRole.coach-student': 'Aluno',
  'demoRole.whiteLabel': 'Marca branca',

  // Roles & sidebar
  'role.club.title': 'Administrador do Clube',
  'role.club.subtitle': 'Gestão total do clube e unidades',
  'role.reception.title': 'Receção e Staff',
  'role.reception.subtitle': 'Operação diária e caixa',
  'nav.group.primary': 'Principais',
  'nav.group.modules': 'Módulos e gestão',
  'nav.group.operations': 'Operações',
  'nav.expandMenu': 'Expandir menu',
  'nav.collapseMenu': 'Recolher menu',
  'nav.logoutDemo': 'Terminar sessão / Sair demo',
  'nav.more': 'Mais',
  'nav.moreModulesTitle': 'Módulos e definições',
  'nav.moreAriaLabel': 'Navegação principal',
  'nav.moreMenuLabel': 'Mais secções',
  'nav.lightMode': 'Modo claro',
  'nav.darkMode': 'Modo escuro',
  'nav.myAccount': 'A minha conta',
  'nav.account': 'Conta',
  'nav.closeAccountMenu': 'Fechar menu da conta',
  'nav.userMenu': 'Menu de utilizador',
  'nav.appearance': 'Aparência',
  'nav.language': 'Idioma',
  'nav.languages': 'Idiomas',
  'nav.demoRoles': 'Funções desta demo',
  'nav.clubSettings': 'Definições do Clube',
  'nav.logout': 'Terminar sessão',
  'nav.goHome': 'Ir para início',
  'nav.viewPublicWeb': 'Ver site público',
  'nav.publicWeb': 'Site público',
  'nav.changeLanguage': 'Mudar idioma',
  'nav.selectLanguage': 'Selecionar idioma',
  'nav.openAiAgent': 'Abrir agente IA',

  // Bottom mobile dock short labels
  'dock.home': 'Início',
  'dock.agenda': 'Reservas',
  'dock.matches': 'Jogos',
  'dock.pos': 'POS',
  'dock.more': 'Mais',

  // Navigation items
  'nav.dashboard.label': 'Início',
  'nav.dashboard.desc': 'Resumo operacional e KPIs',
  'nav.agenda.label': 'Reservas',
  'nav.agenda.desc': 'Campos e ocupação diária',
  'nav.matches.label': 'Jogos',
  'nav.matches.desc': 'Jogos abertos e resultados',
  'nav.cafe_pos.label': 'POS',
  'nav.cafe_pos.desc': 'Pagamentos rápidos e loja',
  'nav.courts.label': 'Campos',
  'nav.courts.desc': 'Tarifas, horários e domótica',
  'nav.customers.label': 'Clientes e grupos',
  'nav.customers.desc': 'CRM de sócios e segmentos',
  'nav.tournaments.label': 'Competições',
  'nav.tournaments.desc': 'Torneios, quadros e ligas',
  'nav.school.label': 'Escola',
  'nav.school.desc': 'Grupos, alunos e aulas',
  'nav.staff.label': 'Equipa',
  'nav.staff.desc': 'Equipa, turnos e permissões',
  'nav.invoices.label': 'Faturação',
  'nav.invoices.labelSpain': 'Faturação & AEAT',
  'nav.invoices.desc': 'Faturas, recibos e fechos',
  'nav.invoices.descSpain': 'Faturas, recibos e Veri*factu',
  'nav.shop_orders.label': 'Loja e encomendas',
  'nav.shop_orders.desc': 'Catálogo, stock e envios',
  'nav.teams.label': 'Equipas',
  'nav.teams.desc': 'Convocatórias e ligas',
  'nav.web_editor.label': 'Site e domínio',
  'nav.web_editor.desc': 'Identidade, domínio e marca',
  'nav.subscription.label': 'Subscrição',
  'nav.subscription.desc': 'Plano, faturação e extras',
  'nav.ai_agent.label': 'Agente IA',
  'nav.ai_agent.desc': 'Canais, respostas e dados',
  'nav.settings.label': 'Definições',
  'nav.settings.desc': 'Geral, unidades, pagamentos e idiomas',
  'nav.pos_products.label': 'Produtos POS',
  'nav.pos_products.desc': 'Catálogo e preços rápidos',
  'nav.pos_payments.label': 'Pagamentos',
  'nav.pos_payments.desc': 'Cobranças e conciliação',
  'nav.all_bookings.label': 'Todas as reservas',
  'nav.all_bookings.desc': 'Lista completa e filtros',
  'nav.smart_courts.label': 'Domótica IoT',
  'nav.smart_courts.desc': 'Luzes LED e acessos',
  'nav.domains.label': 'O meu site e domínio',
  'nav.domains.desc': 'Domínio próprio e SSL',

  // Page titles
  'page.dashboard.greeting': 'Olá, {name}',
  'page.dashboard.compact': 'Início',
  'page.agenda.title': 'Reservas',
  'page.matches.title': 'Jogos',
  'page.pos.title': 'POS',
  'page.posProducts.title': 'Produtos POS',
  'page.posPayments.title': 'Pagamentos',
  'page.courts.title': 'Campos e domótica',
  'page.customers.title': 'Clientes e grupos',
  'page.tournaments.title': 'Competições',
  'page.school.title': 'Escola',
  'page.staff.title': 'Equipa',
  'page.invoices.title': 'Faturação',
  'page.shop.title': 'Loja e encomendas',
  'page.topSellers.title': 'Mais vendidos',
  'page.teams.title': 'Equipas',
  'page.webEditor.title': 'Site e domínio',
  'page.subscription.title': 'Subscrição',
  'page.aiAgent.title': 'Agente IA',
  'page.settings.title': 'Definições',
  'page.allBookings.title': 'Todas as reservas',
  'page.domains.title': 'O meu site e domínio',
  'page.smartCourts.title': 'Domótica IoT',

  // Section header & venue selector
  'venue.allVenues': 'Todas as unidades',
  'venue.selectorTitle': 'Unidade operativa ou consolidado',
  'venue.operatingVenue': 'Unidade operativa',
  'venue.manageVenues': 'Gerir unidades →',
  'venue.changeVenue': 'Mudar unidade operativa',
  'venue.toggleOpen': 'Alternar estado de abertura da unidade',
  'venue.openUntil': 'Aberto · {time}',
  'venue.closed': 'Fechado',
  'venue.venuesCount': '{count} unidades',
  'venue.courtsCount': '{count} campos',
  'venue.venueWord': 'Unidade',

  // Settings tabs
  'settings.ariaLabel': 'Secções de definições',
  'settings.tab.general': 'Geral',
  'settings.tab.venues': 'Unidades',
  'settings.tab.languages': 'Idiomas',
  'settings.tab.payments': 'Pagamentos e Regras',
  'settings.tab.promos': 'Cupões e Vales',
  'settings.tab.ai': 'IA Multicanal',
  'settings.tab.shipping': 'Envios',
  'settings.tab.notifications': 'Notificações',

  // Settings -> Languages
  'settings.lang.title': 'Idiomas do clube',
  'settings.lang.subtitle': 'Ative os idiomas disponíveis no painel do clube e defina o principal. Apenas os idiomas ativos surgem no seletor de conta.',
  'settings.lang.primaryBadge': 'Principal',
  'settings.lang.activeBadge': 'Ativo',
  'settings.lang.inactiveBadge': 'Desativado',
  'settings.lang.pendingBadge': 'Tradução pendente',
  'settings.lang.setPrimary': 'Definir como principal',
  'settings.lang.activate': 'Ativar',
  'settings.lang.deactivate': 'Desativar',
  'settings.lang.primaryProtected': 'É o idioma principal do clube e não pode ser desativado.',
  'settings.lang.summary': 'Ativos: {active} de {total} · Principal: {primary}',
  'settings.lang.pendingNote': 'Os idiomas com tradução pendente podem ser ativados e são apresentados em espanhol até ficarem concluídos.',
  'settings.lang.toastEnabled': 'Idioma ativado',
  'settings.lang.toastEnabledDesc': '{name} já está disponível no seletor de conta.',
  'settings.lang.toastDisabled': 'Idioma desativado',
  'settings.lang.toastDisabledDesc': '{name} deixou de surgir no seletor do clube.',
  'settings.lang.toastReverted': 'Voltou ao idioma principal',
  'settings.lang.toastRevertedDesc': 'Ao desativar {disabled}, a interface regressou a {primary}.',
  'settings.lang.toastPrimary': 'Idioma principal atualizado',
  'settings.lang.toastPrimaryDesc': '{name} é agora o idioma principal do clube.',
  'settings.lang.name.es': 'Espanhol',
  'settings.lang.name.es-AR': 'Espanhol (Argentina)',
  'settings.lang.name.gl': 'Galego',
  'settings.lang.name.en': 'Inglês',
  'settings.lang.name.it': 'Italiano',
  'settings.lang.name.pt': 'Português',
  'settings.lang.name.sv': 'Sueco',

  // Settings -> General
  'settings.general.identityTitle': 'Dados Gerais do Clube',
  'settings.general.identityDesc': 'Identidade principal, dados fiscais, moeda operativa e taxa de IVA predefinida.',
  'settings.general.clubName': 'Nome do clube',
  'settings.general.country': 'País do clube',
  'settings.general.nif': 'NIF / NIPC',
  'settings.general.taxId': 'ID fiscal / Tax ID',
  'settings.general.address': 'Morada fiscal',
  'settings.general.addressPlaceholder': 'Rua, número, código postal e cidade',
  'settings.general.phone': 'Telefone de contacto',
  'settings.general.email': 'Email da receção',
  'settings.general.currency': 'Moeda',
  'settings.currency.EUR': 'EUR (€) — Euro',
  'settings.currency.USD': 'USD ($) — Dólar norte-americano',
  'settings.currency.GBP': 'GBP (£) — Libra esterlina',
  'settings.currency.MXN': 'MXN ($) — Peso mexicano',
  'settings.currency.ARS': 'ARS ($) — Peso argentino',
  'settings.country.España': 'Espanha',
  'settings.country.Portugal': 'Portugal',
  'settings.country.Francia': 'França',
  'settings.country.Italia': 'Itália',
  'settings.country.Alemania': 'Alemanha',
  'settings.country.Reino Unido': 'Reino Unido',
  'settings.country.Andorra': 'Andorra',
  'settings.country.México': 'México',
  'settings.country.Argentina': 'Argentina',
  'settings.country.Estados Unidos': 'Estados Unidos',
  'settings.country.Otro': 'Outro',
  'settings.general.defaultVat': 'IVA predefinido',
  'settings.general.defaultVatForm': 'IVA predefinido (%)',
  'settings.general.vat21': '{rate} · Geral',
  'settings.general.vat10': '{rate} · Reduzido',
  'settings.general.vat4': '{rate} · Super-reduzido',
  'settings.general.vat0': '{rate} · Isento',
  'settings.general.appearanceTitle': 'Aparência do Painel',
  'settings.general.appearanceDesc': 'Escolha o contraste preferido para a equipa de gestão e receção.',
  'settings.general.activeTheme': 'Tema ativo',
  'settings.general.themeLightDesc': 'Superfícies luminosas e alto contraste.',
  'settings.general.themeDarkDesc': 'Fundo noturno confortável com pouca luz.',
  'settings.general.themeSystemDesc': 'Segue a preferência do dispositivo.',
  'settings.general.policiesTitle': 'Políticas de Reserva e Turnos',
  'settings.general.policiesDesc': 'Regras de antecedência, cancelamento gratuito e durações permitidas nos campos.',
  'settings.general.advanceDays': 'Dias de antecedência',
  'settings.general.advanceDaysSub': 'Dias visíveis no calendário público.',
  'settings.general.daysSuffix': '{n} dias',
  'settings.general.cancelHours': 'Cancelamento gratuito',
  'settings.general.cancelHoursForm': 'Cancelamento gratuito (Horas)',
  'settings.general.cancelHoursSub': 'Antecedência mínima sem penalização.',
  'settings.general.hoursBefore': '{n} h antes',
  'settings.general.splitPayment': 'Pagamento dividido entre jogadores',
  'settings.general.splitPaymentOn': 'Ativo (1/4 por lugar)',
  'settings.general.splitPaymentOff': 'Desativado (titular)',
  'settings.general.splitPaymentSub': 'Permite pagar a parte proporcional nos jogos.',
  'settings.general.durations': 'Duração permitida nas reservas',
  'settings.general.durationsDesc': 'O padrão oficial é 90 min. Também pode ativar 60 e 120 min.',
  'settings.general.duration90': 'Só 90 min',
  'settings.general.durationAll': '60, 90 e 120 min',
  'settings.general.scheduleTitle': 'Horários de Abertura',
  'settings.general.scheduleDesc': 'Horário semanal operativo para reservas online e receção.',
  'settings.general.copyMonday': 'Copiar segunda para toda a semana',
  'settings.general.copyMondayToastTitle': 'Horários copiados',
  'settings.general.copyMondayToastDesc': 'Aplicado {from} – {to} ao rascunho semanal.',
  'settings.general.from': 'De',
  'settings.general.to': 'a',
  'settings.general.noActivity': 'Sem atividade agendada',
  'settings.general.closed': 'Fechado',
  'settings.general.open': 'Aberto',
  'settings.general.lockoutsTitle': 'Bloqueios e Fechos Temporários',
  'settings.general.lockoutsDesc': 'Agende fechos de campos para manutenção, torneios ou feriados.',
  'settings.general.newLockout': 'Agendar bloqueio',
  'settings.general.noLockouts': 'Não existem bloqueios agendados de momento.',
  'settings.general.unlock': 'Desbloquear',
  'settings.general.lockoutToastTitle': 'Bloqueio agendado',
  'settings.general.lockoutToastDesc': '{court} bloqueado a {date} ({from} – {to}).',
  'settings.general.lockoutRemovedTitle': 'Bloqueio removido',
  'settings.general.lockoutRemovedDesc': 'O campo voltou a ficar disponível.',
  'settings.general.gatewaysTitle': 'Gateways de Pagamento Ligadas',
  'settings.general.gatewaysDesc': 'Fornecedores ativos para reservas online e pagamentos móveis.',
  'settings.general.gwStripeDetail': 'Visa, Mastercard e Apple Pay',
  'settings.general.gwRedsysDetail': 'Gateway bancária espanhola',
  'settings.general.gwBizumDetail': 'Pagamento móvel instantâneo',
  'settings.general.gwConnected': 'Ligado',
  'settings.general.gwAvailable': 'Disponível',
  'settings.general.gwEnabled': 'Ativado',
  'settings.general.toastIdentityTitle': 'Dados do clube guardados',
  'settings.general.toastIdentityDesc': 'País ({country}), moeda ({currency}) e IVA ({vat}) atualizados.',
  'settings.general.toastAppearanceTitle': 'Aparência atualizada',
  'settings.general.toastAppearanceDesc': 'O painel utiliza agora {label}.',
  'settings.general.toastPoliciesTitle': 'Políticas de reserva guardadas',
  'settings.general.toastPoliciesDesc': '{days} dias de antecedência e {hours} h de cancelamento gratuito.',
  'settings.general.toastScheduleTitle': 'Horários atualizados',
  'settings.general.toastScheduleDesc': 'O horário semanal foi guardado com sucesso.',
  'settings.day.Lunes': 'Segunda-feira',
  'settings.day.Martes': 'Terça-feira',
  'settings.day.Miércoles': 'Quarta-feira',
  'settings.day.Jueves': 'Quinta-feira',
  'settings.day.Viernes': 'Sexta-feira',
  'settings.day.Sábado': 'Sábado',
  'settings.day.Domingo': 'Domingo',

  // Settings -> Venues
  'settings.venues.title': 'Unidades do clube ({count})',
  'settings.venues.subtitle': 'Adicione, edite, configure ou arquive unidades. Por predefinição cada unidade herda as definições globais do clube.',
  'settings.venues.add': 'Adicionar unidade',
  'settings.venues.inherited': 'Herdado do clube',
  'settings.venues.custom': 'Personalizado nesta unidade',
  'settings.venues.courtsDetail': '{total} campos ({indoor} indoor, {outdoor} exterior)',
  'settings.venues.archivedTitle': 'Unidades arquivadas ({count})',
  'settings.venues.inheritanceTitle': 'Herança e definições de {name}',
  'settings.venues.inheritanceDescOn': 'Esta unidade herda automaticamente antecedência, cancelamentos, cobrança e contacto do clube.',
  'settings.venues.inheritanceDescOff': 'Modo personalizado ativo: estes valores prevalecem sobre as definições gerais do clube.',
  'settings.venues.resetInheritance': 'Repor herança do clube',
  'settings.venues.inheritRuleDesc': 'Usa as regras globais de Geral e Pagamentos ({days} dias antecedência, {hours} h cancelamento).',
  'settings.venues.customRuleDesc': 'Substitui regras de reserva, cobrança e contacto apenas para {name}.',
  'settings.venues.advanceDays': 'Dias de antecedência (unidade)',
  'settings.venues.cancelHours': 'Cancelamento gratuito (horas)',
  'settings.venues.paymentOption': 'Opção de pagamento (unidade)',
  'settings.venues.payBoth': 'Ambos (Online e No Clube)',
  'settings.venues.payOnline': 'Apenas Pagamento Online',
  'settings.venues.payCounter': 'Apenas No Clube (POS)',
  'settings.venues.phone': 'Telefone da unidade',
  'settings.venues.email': 'Email da unidade',
  'settings.venues.splitPayment': 'Pagamento dividido nesta unidade',
  'settings.venues.playerMatches': 'Jogadores abrem jogos',
  'settings.venues.saveBtn': 'Guardar definições da unidade',

  // Settings -> Payments
  'settings.payments.title': 'Métodos de Pagamento e Regras',
  'settings.payments.subtitle': 'Configure os pagamentos de campos e loja, regras por perfil e descontos automáticos.',
  'settings.payments.saveBtn': 'Guardar pagamentos e regras',
  'settings.payments.activeMethods': 'Métodos de pagamento ativos',
  'settings.payments.globalOption': 'Opção global de cobrança',
  'settings.payments.policiesTitle': 'Políticas de cobrança e cancelamento',
  'settings.payments.discountsTitle': 'Descontos automáticos por perfil',

  // Settings -> Promos
  'settings.promos.couponsTitle': 'Cupões de desconto',
  'settings.promos.newCoupon': 'Novo cupão',
  'settings.promos.vouchersTitle': 'Pacotes de aulas',
  'settings.promos.newVoucher': 'Novo pacote',

  // Settings -> AI
  'settings.ai.title': 'IA Multicanal',
  'settings.ai.subtitle': 'Modelo, canais ativos, tom e testes do assistente do clube.',
  'settings.ai.saveBtn': 'Guardar definições IA',

  // Settings -> Shipping
  'settings.shipping.title': 'Envios e logística',
  'settings.shipping.subtitle': 'Tarifas de envio, portes grátis e integração com transportadoras.',
  'settings.shipping.saveBtn': 'Guardar envios',

  // Settings -> Notifications
  'settings.notif.eyebrow': 'Módulo de Notificações',
  'settings.notif.title': 'Canais Automáticos e Modelos do Clube',
  'settings.notif.subtitle': 'Configure os canais de envio (Push In-App, WhatsApp Business API e Email) e personalize os avisos para sócios de {club}.',
  'settings.notif.channelsTitle': 'Canais de Envio Ativos',
  'settings.notif.sender': 'Remetente',
  'settings.notif.wabaLine': 'Linha WABA',
  'settings.notif.eventsTitle': 'Eventos Automáticos ({count})',
  'settings.notif.templateEnabled': 'Modelo Ativo',
  'settings.notif.activeChannels': 'Canais ativos para este evento:',
  'settings.notif.subjectLabel': 'Assunto / Título da Notificação:',
  'settings.notif.varsLabel': 'Variáveis dinâmicas disponíveis:',
  'settings.notif.varsHint': 'Clique para inserir na mensagem',
  'settings.notif.bodyLabel': 'Corpo da Mensagem:',
  'settings.notif.testLabel': 'Simular Envio de Teste',
  'settings.notif.testPlaceholder': 'Telemóvel WhatsApp ou email de teste...',
  'settings.notif.sendTest': 'Enviar Teste',
  'settings.notif.sending': 'A enviar...',
  'settings.notif.toastSavedTitle': 'Definições de Avisos Guardadas',
  'settings.notif.toastSavedDesc': 'Modelos, canais e automatizações de notificação do clube atualizados.',
  'settings.notif.toastTestTitle': 'Teste Enviado',
};

const SV_DICT: Record<string, string> = {
  // Common / shared
  'common.back': 'Tillbaka',
  'common.edit': 'Redigera',
  'common.cancel': 'Avbryt',
  'common.save': 'Spara',
  'common.saveChanges': 'Spara ändringar',
  'common.saving': 'Sparar...',
  'common.close': 'Stäng',
  'common.delete': 'Ta bort',
  'common.archive': 'Arkivera',
  'common.restore': 'Återställ',
  'common.configure': 'Konfigurera',
  'common.active': 'Aktiv',
  'common.activeFem': 'Aktiv',
  'common.inactive': 'Inaktiv',
  'common.inactiveFem': 'Inaktiv',
  'common.paused': 'Pausad',
  'common.disabled': 'Inaktiverad',
  'common.primary': 'Standard',
  'common.all': 'Alla',
  'common.light': 'Ljust',
  'common.dark': 'Mörkt',
  'common.system': 'System',
  'common.yes': 'Ja',
  'common.no': 'Nej',
  'common.unspecified': 'Ej angivet',

  // Demo roles
  'demoRole.club-admin': 'Administratör',
  'demoRole.club-reception': 'Reception',
  'demoRole.club-director': 'Akademichef',
  'demoRole.club-coach': 'Tränare',
  'demoRole.club-player': 'Klubbspelare',
  'demoRole.academy-admin': 'Akademichef',
  'demoRole.academy-director': 'Akademichef',
  'demoRole.academy-coach': 'Tränare',
  'demoRole.academy-student': 'Elev',
  'demoRole.coach-panel': 'Tränarpanel',
  'demoRole.coach-player': 'Spelare',
  'demoRole.coach-student': 'Elev',
  'demoRole.whiteLabel': 'White-label',

  // Roles & sidebar
  'role.club.title': 'Klubbadministratör',
  'role.club.subtitle': 'Full kontroll över klubb och anläggningar',
  'role.reception.title': 'Reception och personal',
  'role.reception.subtitle': 'Daglig drift och kassa',
  'nav.group.primary': 'Huvudmeny',
  'nav.group.modules': 'Moduler och hantering',
  'nav.group.operations': 'Drift',
  'nav.expandMenu': 'Expandera meny',
  'nav.collapseMenu': 'Minimera meny',
  'nav.logoutDemo': 'Logga ut / Avsluta demo',
  'nav.more': 'Mer',
  'nav.moreModulesTitle': 'Moduler och inställningar',
  'nav.moreAriaLabel': 'Huvudnavigering',
  'nav.moreMenuLabel': 'Fler avsnitt',
  'nav.lightMode': 'Ljust läge',
  'nav.darkMode': 'Mörkt läge',
  'nav.myAccount': 'Mitt konto',
  'nav.account': 'Konto',
  'nav.closeAccountMenu': 'Stäng kontomeny',
  'nav.userMenu': 'Användarmeny',
  'nav.appearance': 'Utseende',
  'nav.language': 'Språk',
  'nav.languages': 'Språk',
  'nav.demoRoles': 'Roller i denna demo',
  'nav.clubSettings': 'Klubbinställningar',
  'nav.logout': 'Logga ut',
  'nav.goHome': 'Gå till översikt',
  'nav.viewPublicWeb': 'Visa publik webbplats',
  'nav.publicWeb': 'Publik webb',
  'nav.changeLanguage': 'Byt språk',
  'nav.selectLanguage': 'Välj språk',
  'nav.openAiAgent': 'Öppna AI-agent',

  // Bottom mobile dock short labels
  'dock.home': 'Hem',
  'dock.agenda': 'Bokningar',
  'dock.matches': 'Matcher',
  'dock.pos': 'Kassa',
  'dock.more': 'Mer',

  // Navigation items
  'nav.dashboard.label': 'Hem',
  'nav.dashboard.desc': 'Driftöversikt och nyckeltal',
  'nav.agenda.label': 'Bokningar',
  'nav.agenda.desc': 'Banor och dagsschema',
  'nav.matches.label': 'Matcher',
  'nav.matches.desc': 'Öppna matcher och resultat',
  'nav.cafe_pos.label': 'Kassa',
  'nav.cafe_pos.desc': 'Snabbkassa och butik',
  'nav.courts.label': 'Banor',
  'nav.courts.desc': 'Priser, tider och styrning',
  'nav.customers.label': 'Kunder och grupper',
  'nav.customers.desc': 'Medlems-CRM och segment',
  'nav.tournaments.label': 'Tävlingar',
  'nav.tournaments.desc': 'Turneringar, lottningar och ligor',
  'nav.school.label': 'Akademi',
  'nav.school.desc': 'Grupper, elever och träningar',
  'nav.staff.label': 'Personal',
  'nav.staff.desc': 'Team, pass och behörigheter',
  'nav.invoices.label': 'Fakturering',
  'nav.invoices.labelSpain': 'Fakturering & AEAT',
  'nav.invoices.desc': 'Fakturor, kvitton och avslut',
  'nav.invoices.descSpain': 'Fakturor, kvitton och Veri*factu',
  'nav.shop_orders.label': 'Butik och ordrar',
  'nav.shop_orders.desc': 'Sortiment, lager och frakt',
  'nav.teams.label': 'Lag',
  'nav.teams.desc': 'Kallelser och seriespel',
  'nav.web_editor.label': 'Webb och domän',
  'nav.web_editor.desc': 'Varumärke, domän och sidor',
  'nav.subscription.label': 'Prenumeration',
  'nav.subscription.desc': 'Plan, fakturering och tillägg',
  'nav.ai_agent.label': 'AI-agent',
  'nav.ai_agent.desc': 'Kanaler, svar och data',
  'nav.settings.label': 'Inställningar',
  'nav.settings.desc': 'Allmänt, anläggningar, betalning och språk',
  'nav.pos_products.label': 'Kassaprodukter',
  'nav.pos_products.desc': 'Snabbkatalog och priser',
  'nav.pos_payments.label': 'Betalningar',
  'nav.pos_payments.desc': 'Betalningar och avstämning',
  'nav.all_bookings.label': 'Alla bokningar',
  'nav.all_bookings.desc': 'Fullständig lista och filter',
  'nav.smart_courts.label': 'IoT-styrning',
  'nav.smart_courts.desc': 'LED-belysning och passage',
  'nav.domains.label': 'Min webb och domän',
  'nav.domains.desc': 'Egen domän och SSL',

  // Page titles
  'page.dashboard.greeting': 'Hej, {name}',
  'page.dashboard.compact': 'Hem',
  'page.agenda.title': 'Bokningar',
  'page.matches.title': 'Matcher',
  'page.pos.title': 'Kassa',
  'page.posProducts.title': 'Kassaprodukter',
  'page.posPayments.title': 'Betalningar',
  'page.courts.title': 'Banor och styrning',
  'page.customers.title': 'Kunder och grupper',
  'page.tournaments.title': 'Tävlingar',
  'page.school.title': 'Akademi',
  'page.staff.title': 'Personal',
  'page.invoices.title': 'Fakturering',
  'page.shop.title': 'Butik och ordrar',
  'page.topSellers.title': 'Bästsäljare',
  'page.teams.title': 'Lag',
  'page.webEditor.title': 'Webb och domän',
  'page.subscription.title': 'Prenumeration',
  'page.aiAgent.title': 'AI-agent',
  'page.settings.title': 'Inställningar',
  'page.allBookings.title': 'Alla bokningar',
  'page.domains.title': 'Min webb och domän',
  'page.smartCourts.title': 'IoT-styrning',

  // Section header & venue selector
  'venue.allVenues': 'Alla anläggningar',
  'venue.selectorTitle': 'Aktiv anläggning eller samlad vy',
  'venue.operatingVenue': 'Aktiv anläggning',
  'venue.manageVenues': 'Hantera anläggningar →',
  'venue.changeVenue': 'Byt aktiv anläggning',
  'venue.toggleOpen': 'Växla öppettidsstatus',
  'venue.openUntil': 'Öppet · {time}',
  'venue.closed': 'Stängt',
  'venue.venuesCount': '{count} anläggningar',
  'venue.courtsCount': '{count} banor',
  'venue.venueWord': 'Anläggning',

  // Settings tabs
  'settings.ariaLabel': 'Inställningsavsnitt',
  'settings.tab.general': 'Allmänt',
  'settings.tab.venues': 'Anläggningar',
  'settings.tab.languages': 'Språk',
  'settings.tab.payments': 'Betalning & regler',
  'settings.tab.promos': 'Kuponger & klippkort',
  'settings.tab.ai': 'Flerkanals-AI',
  'settings.tab.shipping': 'Frakt',
  'settings.tab.notifications': 'Aviseringar',

  // Settings -> Languages
  'settings.lang.title': 'Klubbspråk',
  'settings.lang.subtitle': 'Aktivera vilka språk klubben erbjuder i panelen och välj standardspråk. Endast aktiva språk visas i kontoväljaren.',
  'settings.lang.primaryBadge': 'Standard',
  'settings.lang.activeBadge': 'Aktivt',
  'settings.lang.inactiveBadge': 'Inaktiverat',
  'settings.lang.pendingBadge': 'Översättning pågår',
  'settings.lang.setPrimary': 'Ange som standard',
  'settings.lang.activate': 'Aktivera',
  'settings.lang.deactivate': 'Inaktivera',
  'settings.lang.primaryProtected': 'Detta är klubbens standardspråk och kan inte inaktiveras.',
  'settings.lang.summary': 'Aktiva: {active} av {total} · Standard: {primary}',
  'settings.lang.pendingNote': 'Språk med pågående översättning kan aktiveras och visas på spanska tills de är klara.',
  'settings.lang.toastEnabled': 'Språk aktiverat',
  'settings.lang.toastEnabledDesc': '{name} är nu tillgängligt i kontoväljaren.',
  'settings.lang.toastDisabled': 'Språk inaktiverat',
  'settings.lang.toastDisabledDesc': '{name} visas inte längre i klubbens väljare.',
  'settings.lang.toastReverted': 'Återställt till standardspråk',
  'settings.lang.toastRevertedDesc': 'När {disabled} inaktiverades bytte gränssnittet till {primary}.',
  'settings.lang.toastPrimary': 'Standardspråk uppdaterat',
  'settings.lang.toastPrimaryDesc': '{name} är nu klubbens standardspråk.',
  'settings.lang.name.es': 'Spanska',
  'settings.lang.name.es-AR': 'Spanska (Argentina)',
  'settings.lang.name.gl': 'Galiciska',
  'settings.lang.name.en': 'Engelska',
  'settings.lang.name.it': 'Italienska',
  'settings.lang.name.pt': 'Portugisiska',
  'settings.lang.name.sv': 'Svenska',

  // Settings -> General
  'settings.general.identityTitle': 'Klubbuppgifter',
  'settings.general.identityDesc': 'Grunduppgifter, skatte-ID, valuta och standardmoms.',
  'settings.general.clubName': 'Klubbnamn',
  'settings.general.country': 'Klubbens land',
  'settings.general.nif': 'Org.nr / NIF',
  'settings.general.taxId': 'Skatte-ID / Tax ID',
  'settings.general.address': 'Faktureringsadress',
  'settings.general.addressPlaceholder': 'Gata, nummer, postnummer och ort',
  'settings.general.phone': 'Kontakttelefon',
  'settings.general.email': 'Receptionens e-post',
  'settings.general.currency': 'Valuta',
  'settings.currency.EUR': 'EUR (€) — Euro',
  'settings.currency.USD': 'USD ($) — Amerikansk dollar',
  'settings.currency.GBP': 'GBP (£) — Brittiskt pund',
  'settings.currency.MXN': 'MXN ($) — Mexikansk peso',
  'settings.currency.ARS': 'ARS ($) — Argentinsk peso',
  'settings.country.España': 'Spanien',
  'settings.country.Portugal': 'Portugal',
  'settings.country.Francia': 'Frankrike',
  'settings.country.Italia': 'Italien',
  'settings.country.Alemania': 'Tyskland',
  'settings.country.Reino Unido': 'Storbritannien',
  'settings.country.Andorra': 'Andorra',
  'settings.country.México': 'Mexiko',
  'settings.country.Argentina': 'Argentina',
  'settings.country.Estados Unidos': 'USA',
  'settings.country.Otro': 'Annat',
  'settings.general.defaultVat': 'Standardmoms',
  'settings.general.defaultVatForm': 'Standardmoms (%)',
  'settings.general.vat21': '{rate} · Normal',
  'settings.general.vat10': '{rate} · Reducerad',
  'settings.general.vat4': '{rate} · Extra reducerad',
  'settings.general.vat0': '{rate} · Momsfri',
  'settings.general.appearanceTitle': 'Panelens utseende',
  'settings.general.appearanceDesc': 'Välj önskad kontrast för administration och reception.',
  'settings.general.activeTheme': 'Aktivt tema',
  'settings.general.themeLightDesc': 'Ljusa ytor med hög kontrast.',
  'settings.general.themeDarkDesc': 'Behagligt mörkt tema i svagt ljus.',
  'settings.general.themeSystemDesc': 'Följer enhetens inställning.',
  'settings.general.policiesTitle': 'Bokningsregler och tider',
  'settings.general.policiesDesc': 'Hur långt i förväg man kan boka, fri avbokning och tillåtna längder.',
  'settings.general.advanceDays': 'Bokningsfönster (dagar)',
  'settings.general.advanceDaysSub': 'Dagar som visas i publik kalender.',
  'settings.general.daysSuffix': '{n} dagar',
  'settings.general.cancelHours': 'Fri avbokning',
  'settings.general.cancelHoursForm': 'Fri avbokning (timmar)',
  'settings.general.cancelHoursSub': 'Minsta framförhållning utan avgift.',
  'settings.general.hoursBefore': '{n} h innan',
  'settings.general.splitPayment': 'Delad betalning mellan spelare',
  'settings.general.splitPaymentOn': 'Aktiverad (1/4 per plats)',
  'settings.general.splitPaymentOff': 'Inaktiverad (bokaren)',
  'settings.general.splitPaymentSub': 'Låter spelare betala sin egen andel i matcher.',
  'settings.general.durations': 'Tillåtna bokningslängder',
  'settings.general.durationsDesc': 'Officiell standard är 90 min. Du kan även tillåta 60 och 120 min.',
  'settings.general.duration90': 'Endast 90 min',
  'settings.general.durationAll': '60, 90 och 120 min',
  'settings.general.scheduleTitle': 'Öppettider',
  'settings.general.scheduleDesc': 'Veckoschema för onlinebokning och reception.',
  'settings.general.copyMonday': 'Kopiera måndag till hela veckan',
  'settings.general.copyMondayToastTitle': 'Tider kopierade',
  'settings.general.copyMondayToastDesc': 'Tillämpade {from} – {to} på veckoutkastet.',
  'settings.general.from': 'Från',
  'settings.general.to': 'till',
  'settings.general.noActivity': 'Ingen planerad verksamhet',
  'settings.general.closed': 'Stängt',
  'settings.general.open': 'Öppet',
  'settings.general.lockoutsTitle': 'Tillfälliga avstängningar',
  'settings.general.lockoutsDesc': 'Schemalägg banstängningar för underhåll, turneringar eller helgdagar.',
  'settings.general.newLockout': 'Blockera bana',
  'settings.general.noLockouts': 'Inga planerade avstängningar just nu.',
  'settings.general.unlock': 'Lås upp',
  'settings.general.lockoutToastTitle': 'Avstängning sparad',
  'settings.general.lockoutToastDesc': '{court} blockerad {date} ({from} – {to}).',
  'settings.general.lockoutRemovedTitle': 'Avstängning borttagen',
  'settings.general.lockoutRemovedDesc': 'Banan är tillgänglig igen.',
  'settings.general.gatewaysTitle': 'Anslutna betalningslösningar',
  'settings.general.gatewaysDesc': 'Leverantörer aktiverade för online- och mobilbetalningar.',
  'settings.general.gwStripeDetail': 'Visa, Mastercard och Apple Pay',
  'settings.general.gwRedsysDetail': 'Spansk banklösning',
  'settings.general.gwBizumDetail': 'Direkt mobilbetalning',
  'settings.general.gwConnected': 'Ansluten',
  'settings.general.gwAvailable': 'Tillgänglig',
  'settings.general.gwEnabled': 'Aktiverad',
  'settings.general.toastIdentityTitle': 'Klubbuppgifter sparade',
  'settings.general.toastIdentityDesc': 'Land ({country}), valuta ({currency}) och moms ({vat}) uppdaterades.',
  'settings.general.toastAppearanceTitle': 'Utseende uppdaterat',
  'settings.general.toastAppearanceDesc': 'Panelen använder nu {label}.',
  'settings.general.toastPoliciesTitle': 'Bokningsregler sparade',
  'settings.general.toastPoliciesDesc': '{days} dagars framförhållning och {hours} h fri avbokning.',
  'settings.general.toastScheduleTitle': 'Öppettider uppdaterade',
  'settings.general.toastScheduleDesc': 'Veckans öppettider har sparats.',
  'settings.day.Lunes': 'Måndag',
  'settings.day.Martes': 'Tisdag',
  'settings.day.Miércoles': 'Onsdag',
  'settings.day.Jueves': 'Torsdag',
  'settings.day.Viernes': 'Fredag',
  'settings.day.Sábado': 'Lördag',
  'settings.day.Domingo': 'Söndag',

  // Settings -> Venues
  'settings.venues.title': 'Klubbens anläggningar ({count})',
  'settings.venues.subtitle': 'Lägg till, redigera, konfigurera eller arkivera anläggningar. Som standard ärver varje anläggning klubbens globala inställningar.',
  'settings.venues.add': 'Lägg till anläggning',
  'settings.venues.inherited': 'Ärvt från klubben',
  'settings.venues.custom': 'Anpassat för denna anläggning',
  'settings.venues.courtsDetail': '{total} banor ({indoor} inomhus, {outdoor} utomhus)',
  'settings.venues.archivedTitle': 'Arkiverade anläggningar ({count})',
  'settings.venues.inheritanceTitle': 'Arv och inställningar för {name}',
  'settings.venues.inheritanceDescOn': 'Denna anläggning ärver automatiskt bokningsfönster, avbokningar, betalning och kontaktuppgifter från klubben.',
  'settings.venues.inheritanceDescOff': 'Anpassat läge aktivt: dessa värden gäller före klubbens allmänna inställningar.',
  'settings.venues.resetInheritance': 'Återställ klubbarv',
  'settings.venues.inheritRuleDesc': 'Använder globala regler från Allmänt och Betalning ({days} dagar i förväg, {hours} h avbokning).',
  'settings.venues.customRuleDesc': 'Ersätter boknings-, betalnings- och kontaktregler endast för {name}.',
  'settings.venues.advanceDays': 'Bokningsfönster (anläggning)',
  'settings.venues.cancelHours': 'Fri avbokning (timmar)',
  'settings.venues.paymentOption': 'Betalningsalternativ (anläggning)',
  'settings.venues.payBoth': 'Båda (online och på plats)',
  'settings.venues.payOnline': 'Endast onlinebetalning',
  'settings.venues.payCounter': 'Endast på plats (kassa)',
  'settings.venues.phone': 'Anläggningens telefon',
  'settings.venues.email': 'Anläggningens e-post',
  'settings.venues.splitPayment': 'Delad betalning här',
  'settings.venues.playerMatches': 'Spelare kan öppna matcher',
  'settings.venues.saveBtn': 'Spara anläggning',

  // Settings -> Payments
  'settings.payments.title': 'Betalningsmetoder & regler',
  'settings.payments.subtitle': 'Konfigurera betalning för banor och butik, profilregler och automatiska rabatter.',
  'settings.payments.saveBtn': 'Spara betalning & regler',
  'settings.payments.activeMethods': 'Aktiva betalningsmetoder',
  'settings.payments.globalOption': 'Globalt betalningsalternativ',
  'settings.payments.policiesTitle': 'Betalnings- och avbokningsregler',
  'settings.payments.discountsTitle': 'Automatiska profilrabatter',

  // Settings -> Promos
  'settings.promos.couponsTitle': 'Rabattkuponger',
  'settings.promos.newCoupon': 'Ny kupong',
  'settings.promos.vouchersTitle': 'Klippkort för lektioner',
  'settings.promos.newVoucher': 'Nytt klippkort',

  // Settings -> AI
  'settings.ai.title': 'Flerkanals-AI',
  'settings.ai.subtitle': 'Modell, aktiva kanaler, tonfall och testläge för klubbens assistent.',
  'settings.ai.saveBtn': 'Spara AI-inställningar',

  // Settings -> Shipping
  'settings.shipping.title': 'Frakt och logistik',
  'settings.shipping.subtitle': 'Fraktavgifter, fri frakt-gräns och koppling till transportörer.',
  'settings.shipping.saveBtn': 'Spara frakt',

  // Settings -> Notifications
  'settings.notif.eyebrow': 'Aviseringsmodul',
  'settings.notif.title': 'Automatiska kanaler & klubbmallar',
  'settings.notif.subtitle': 'Konfigurera utskickskanaler (Push i appen, WhatsApp Business API och e-post) och anpassa meddelanden för medlemmar i {club}.',
  'settings.notif.channelsTitle': 'Aktiverade utskickskanaler',
  'settings.notif.sender': 'Avsändare',
  'settings.notif.wabaLine': 'WABA-linje',
  'settings.notif.eventsTitle': 'Automatiska händelser ({count})',
  'settings.notif.templateEnabled': 'Mall aktiverad',
  'settings.notif.activeChannels': 'Aktiva kanaler för denna händelse:',
  'settings.notif.subjectLabel': 'Ämne / titel:',
  'settings.notif.varsLabel': 'Tillgängliga dynamiska variabler:',
  'settings.notif.varsHint': 'Klicka för att infoga i meddelandet',
  'settings.notif.bodyLabel': 'Meddelandetext:',
  'settings.notif.testLabel': 'Simulera testutskick',
  'settings.notif.testPlaceholder': 'WhatsApp-nummer eller e-post för test...',
  'settings.notif.sendTest': 'Skicka test',
  'settings.notif.sending': 'Skickar...',
  'settings.notif.toastSavedTitle': 'Aviseringsinställningar sparade',
  'settings.notif.toastSavedDesc': 'Klubbens mallar, kanaler och automatiseringar har uppdaterats.',
  'settings.notif.toastTestTitle': 'Test skickat',
};

const BASE_ES_DICT: Record<string, string> = { ...ES_DICT, ...SHELL_I18N.es, ...DASHBOARD_I18N.es, ...BOOKINGS_I18N.es, ...BOOKING_MODALS_I18N.es, ...MATCHES_I18N.es, ...TOURNAMENTS_I18N.es, ...SCHOOL_I18N.es, ...FINANCE_I18N.es, ...SETTINGS_I18N.es, ...COURTS_I18N.es, ...AI_I18N.es, ...CUSTOMERS_I18N.es, ...STAFF_I18N.es, ...TEAMS_I18N.es, ...POS_I18N.es, ...SHOP_I18N.es };

const DICTS: Record<AdminLanguageCode, Record<string, string>> = {
  es: BASE_ES_DICT,
  'es-AR': buildEsArDict(BASE_ES_DICT),
  gl: { ...GL_DICT, ...SHELL_I18N.gl, ...DASHBOARD_I18N.gl, ...BOOKINGS_I18N.gl, ...BOOKING_MODALS_I18N.gl, ...MATCHES_I18N.gl, ...TOURNAMENTS_I18N.gl, ...SCHOOL_I18N.gl, ...FINANCE_I18N.gl, ...SETTINGS_I18N.gl, ...COURTS_I18N.gl, ...AI_I18N.gl, ...CUSTOMERS_I18N.gl, ...STAFF_I18N.gl, ...TEAMS_I18N.gl, ...POS_I18N.gl, ...SHOP_I18N.gl },
  en: { ...EN_DICT, ...SHELL_I18N.en, ...DASHBOARD_I18N.en, ...BOOKINGS_I18N.en, ...BOOKING_MODALS_I18N.en, ...MATCHES_I18N.en, ...TOURNAMENTS_I18N.en, ...SCHOOL_I18N.en, ...FINANCE_I18N.en, ...SETTINGS_I18N.en, ...COURTS_I18N.en, ...AI_I18N.en, ...CUSTOMERS_I18N.en, ...STAFF_I18N.en, ...TEAMS_I18N.en, ...POS_I18N.en, ...SHOP_I18N.en },
  it: { ...IT_DICT, ...SHELL_I18N.it, ...DASHBOARD_I18N.it, ...BOOKINGS_I18N.it, ...BOOKING_MODALS_I18N.it, ...MATCHES_I18N.it, ...TOURNAMENTS_I18N.it, ...SCHOOL_I18N.it, ...FINANCE_I18N.it, ...SETTINGS_I18N.it, ...COURTS_I18N.it, ...AI_I18N.it, ...CUSTOMERS_I18N.it, ...STAFF_I18N.it, ...TEAMS_I18N.it, ...POS_I18N.it, ...SHOP_I18N.it },
  pt: { ...PT_DICT, ...SHELL_I18N.pt, ...DASHBOARD_I18N.pt, ...BOOKINGS_I18N.pt, ...BOOKING_MODALS_I18N.pt, ...MATCHES_I18N.pt, ...TOURNAMENTS_I18N.pt, ...SCHOOL_I18N.pt, ...FINANCE_I18N.pt, ...SETTINGS_I18N.pt, ...COURTS_I18N.pt, ...AI_I18N.pt, ...CUSTOMERS_I18N.pt, ...STAFF_I18N.pt, ...TEAMS_I18N.pt, ...POS_I18N.pt, ...SHOP_I18N.pt },
  sv: { ...SV_DICT, ...SHELL_I18N.sv, ...DASHBOARD_I18N.sv, ...BOOKINGS_I18N.sv, ...BOOKING_MODALS_I18N.sv, ...MATCHES_I18N.sv, ...TOURNAMENTS_I18N.sv, ...SCHOOL_I18N.sv, ...FINANCE_I18N.sv, ...SETTINGS_I18N.sv, ...COURTS_I18N.sv, ...AI_I18N.sv, ...CUSTOMERS_I18N.sv, ...STAFF_I18N.sv, ...TEAMS_I18N.sv, ...POS_I18N.sv, ...SHOP_I18N.sv },
};

export function adminT(
  lang: string | undefined | null,
  key: string,
  params?: Record<string, string | number>,
  fallback?: string
): string {
  const effective = getEffectiveAdminTranslationLang(lang);
  let text = DICTS[effective][key] ?? DICTS.es[key] ?? fallback ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }
  }
  return text;
}

export function formatAdminNumber(
  lang: string | undefined | null,
  value: number | string | null | undefined,
  decimals = 0
): string {
  const num =
    typeof value === 'string'
      ? parseFloat(value.replace(/[^\d.-]/g, ''))
      : Number(value ?? 0);
  const safeNum = Number.isFinite(num) ? num : 0;
  const norm = normalizeAdminLanguage(lang) || 'es';
  return new Intl.NumberFormat(getAdminLocaleTag(norm), {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    ...(norm === 'es' || norm === 'es-AR' ? { useGrouping: 'always' } : {}),
  } as Intl.NumberFormatOptions).format(safeNum);
}

export function formatAdminPercent(
  lang: string | undefined | null,
  percentValue: number | string | null | undefined,
  decimals = 0
): string {
  const num =
    typeof percentValue === 'string'
      ? parseFloat(percentValue.replace(/[^\d.-]/g, ''))
      : Number(percentValue ?? 0);
  const safeRatio = (Number.isFinite(num) ? num : 0) / 100;
  return new Intl.NumberFormat(getAdminLocaleTag(lang), {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safeRatio);
}

export function formatAdminCurrency(
  lang: string | undefined | null,
  amount: number | string | null | undefined,
  currency = 'EUR',
  decimals = 2
): string {
  const num =
    typeof amount === 'string'
      ? parseFloat(amount.replace(/[^\d.-]/g, ''))
      : Number(amount ?? 0);
  const safeNum = Number.isFinite(num) ? num : 0;
  const norm = normalizeAdminLanguage(lang) || 'es';
  try {
    return new Intl.NumberFormat(getAdminLocaleTag(norm), {
      style: 'currency',
      currency: currency || 'EUR',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      ...(norm === 'es' || norm === 'es-AR' ? { useGrouping: 'always' } : {}),
    } as Intl.NumberFormatOptions).format(safeNum);
  } catch {
    return `${formatAdminNumber(norm, safeNum, decimals)}\u00A0€`;
  }
}

export function formatAdminDate(
  lang: string | undefined | null,
  isoOrDate: string | Date | null | undefined
): string {
  if (!isoOrDate) return '—';
  let dateObj: Date | null = null;
  if (isoOrDate instanceof Date) {
    dateObj = Number.isNaN(isoOrDate.getTime()) ? null : isoOrDate;
  } else {
    const raw = String(isoOrDate).trim();
    const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) {
      dateObj = new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]), 12, 0, 0);
    } else {
      const parsed = new Date(raw);
      dateObj = Number.isNaN(parsed.getTime()) ? null : parsed;
    }
  }
  if (!dateObj) return String(isoOrDate);
  return new Intl.DateTimeFormat(getAdminLocaleTag(lang), {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(dateObj);
}

export function formatAdminDateShort(
  lang: string | undefined | null,
  isoOrDateTime: string | Date | null | undefined
): string {
  if (!isoOrDateTime) return '—';
  const raw = isoOrDateTime instanceof Date ? isoOrDateTime.toISOString() : String(isoOrDateTime).trim();
  const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const dateObj = isoMatch
    ? new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]), 12, 0, 0)
    : new Date(raw);
  if (Number.isNaN(dateObj.getTime())) return raw;
  return new Intl.DateTimeFormat(getAdminLocaleTag(lang), {
    day: 'numeric',
    month: 'short',
  }).format(dateObj);
}

const ADMIN_TIME_FORMATTER_CACHE = new Map<string, Intl.DateTimeFormat>();

function getAdminTimeFormatter(localeTag: string): Intl.DateTimeFormat {
  let formatter = ADMIN_TIME_FORMATTER_CACHE.get(localeTag);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(localeTag, {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    ADMIN_TIME_FORMATTER_CACHE.set(localeTag, formatter);
  }
  return formatter;
}

export function formatAdminTime(
  lang: string | undefined | null,
  isoOrTime: string | Date | null | undefined
): string {
  if (!isoOrTime) return '—';
  let dateObj: Date | null = null;
  if (isoOrTime instanceof Date) {
    dateObj = Number.isNaN(isoOrTime.getTime()) ? null : isoOrTime;
  } else {
    const raw = String(isoOrTime).trim();
    const hmMatch = raw.match(/(?:T|^)(\d{1,2}):(\d{2})/);
    if (hmMatch) {
      dateObj = new Date(2026, 0, 1, Number(hmMatch[1]), Number(hmMatch[2]), 0);
    } else {
      const parsed = new Date(raw);
      dateObj = Number.isNaN(parsed.getTime()) ? null : parsed;
    }
  }
  if (!dateObj) return String(isoOrTime);
  return getAdminTimeFormatter(getAdminLocaleTag(lang)).format(dateObj);
}

export function formatAdminDateTime(
  lang: string | undefined | null,
  isoOrDate: string | Date | null | undefined
): string {
  if (!isoOrDate) return '—';
  const datePart = formatAdminDate(lang, isoOrDate);
  const timePart = formatAdminTime(lang, isoOrDate);
  if (datePart === '—') return '—';
  if (timePart === '—') return datePart;
  return `${datePart} · ${timePart}`;
}

const PAGE_TITLE_KEY_MAP: Record<string, string> = {
  Inicio: 'page.dashboard.compact',
  Reservas: 'page.agenda.title',
  Agenda: 'page.agenda.title',
  Bookings: 'page.agenda.title',
  Partidas: 'page.matches.title',
  TPV: 'page.pos.title',
  'Productos TPV': 'page.posProducts.title',
  Pagos: 'page.posPayments.title',
  'Pistas y domótica': 'page.courts.title',
  'Clientes y grupos': 'page.customers.title',
  Competiciones: 'page.tournaments.title',
  Escuela: 'page.school.title',
  Personal: 'page.staff.title',
  Facturación: 'page.invoices.title',
  'Tienda y pedidos': 'page.shop.title',
  'Top Ventas': 'page.topSellers.title',
  Equipos: 'page.teams.title',
  'Web y dominio': 'page.webEditor.title',
  Suscripción: 'page.subscription.title',
  'Agente IA': 'page.aiAgent.title',
  Configuración: 'page.settings.title',
  'Todas las reservas': 'page.allBookings.title',
  'Mi web y dominio': 'page.domains.title',
  'Domótica IoT': 'page.smartCourts.title',
};

export function formatAdminLevel(
  lang: string | undefined | null,
  level: number | string | null | undefined,
  decimals = 2
): string {
  const num =
    typeof level === 'string'
      ? parseFloat(level.replace(',', '.').replace(/[^\d.-]/g, ''))
      : Number(level ?? 0);
  const safeNum = Number.isFinite(num) ? num : 0;
  return new Intl.NumberFormat(getAdminLocaleTag(lang), {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: false,
  }).format(safeNum);
}

export function formatAdminDateLong(
  lang: string | undefined | null,
  isoOrDate: string | Date | null | undefined
): string {
  if (!isoOrDate) return '—';
  let dateObj: Date | null = null;
  if (isoOrDate instanceof Date) {
    dateObj = Number.isNaN(isoOrDate.getTime()) ? null : isoOrDate;
  } else {
    const raw = String(isoOrDate).trim();
    const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
    dateObj = isoMatch
      ? new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]), 12, 0, 0)
      : new Date(raw);
    if (Number.isNaN(dateObj.getTime())) dateObj = null;
  }
  if (!dateObj) return String(isoOrDate);
  const formatted = new Intl.DateTimeFormat(getAdminLocaleTag(lang), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(dateObj);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function formatAdminDateFull(
  lang: string | undefined | null,
  isoOrDate: string | Date | null | undefined
): string {
  if (!isoOrDate) return '—';
  let dateObj: Date | null = null;
  if (isoOrDate instanceof Date) {
    dateObj = Number.isNaN(isoOrDate.getTime()) ? null : isoOrDate;
  } else {
    const raw = String(isoOrDate).trim();
    const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
    dateObj = isoMatch
      ? new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]), 12, 0, 0)
      : new Date(raw);
    if (Number.isNaN(dateObj.getTime())) dateObj = null;
  }
  if (!dateObj) return String(isoOrDate);
  const formatted = new Intl.DateTimeFormat(getAdminLocaleTag(lang), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(dateObj);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function formatAdminWeekdayShort(
  lang: string | undefined | null,
  isoOrDate: string | Date | null | undefined
): string {
  if (!isoOrDate) return '';
  let dateObj: Date | null = null;
  if (isoOrDate instanceof Date) {
    dateObj = Number.isNaN(isoOrDate.getTime()) ? null : isoOrDate;
  } else {
    const raw = String(isoOrDate).trim();
    const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
    dateObj = isoMatch
      ? new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]), 12, 0, 0)
      : new Date(raw);
    if (Number.isNaN(dateObj.getTime())) dateObj = null;
  }
  if (!dateObj) return '';
  const wd = new Intl.DateTimeFormat(getAdminLocaleTag(lang), { weekday: 'short' }).format(dateObj);
  const clean = wd.replace(/\.$/, '');
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

export function formatAdminMonthShort(
  lang: string | undefined | null,
  isoOrDate: string | Date | null | undefined
): string {
  if (!isoOrDate) return '';
  let dateObj: Date | null = null;
  if (isoOrDate instanceof Date) {
    dateObj = Number.isNaN(isoOrDate.getTime()) ? null : isoOrDate;
  } else {
    const raw = String(isoOrDate).trim();
    const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
    dateObj = isoMatch
      ? new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]), 12, 0, 0)
      : new Date(raw);
    if (Number.isNaN(dateObj.getTime())) dateObj = null;
  }
  if (!dateObj) return '';
  return new Intl.DateTimeFormat(getAdminLocaleTag(lang), { month: 'short' })
    .format(dateObj)
    .replace(/\.$/, '');
}

const KNOWN_ROLE_SUFFIX_MAP: Record<string, string> = {
  propietario: 'role.code.TENANT_OWNER',
  'superadministrador': 'role.code.SUPERADMIN',
  'admin club': 'role.code.TENANT_ADMIN',
  'recepción': 'role.code.RECEPTION',
  'recepcion': 'role.code.RECEPTION',
  'recepción y pistas': 'role.reception.title',
  'profesor': 'role.code.COACH',
  'entrenador': 'role.code.COACH',
  'dirección escuela': 'role.code.ACADEMY_MANAGER',
  'atleta pro': 'role.code.PROFESSIONAL_PLAYER',
  'organizador': 'role.code.TOURNAMENT_ORGANIZER',
  'personal': 'role.code.STAFF',
  'tienda': 'role.code.STORE_MANAGER',
  'equipos': 'role.code.TEAM_MANAGER',
  'jugador': 'role.code.PLAYER',
  'tutor legal': 'role.code.PARENT_OR_GUARDIAN',
};

export function formatAdminUserDisplayName(
  name: string | undefined | null,
  role: string | undefined | null,
  lang: string | undefined | null
): string {
  if (!name) return '';
  const match = name.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  if (!match) return name;
  const baseName = match[1].trim();
  const suffixRaw = match[2].trim().toLowerCase();
  const mappedKey = KNOWN_ROLE_SUFFIX_MAP[suffixRaw];
  if (mappedKey) {
    return `${baseName} (${adminT(lang, mappedKey, undefined, match[2].trim())})`;
  }
  if (role) {
    const roleKey = `role.code.${role.trim().toUpperCase()}`;
    const translated = adminT(lang, roleKey, undefined, '');
    if (translated && translated !== roleKey) {
      return `${baseName} (${translated})`;
    }
  }
  return name;
}

export function translateAdminPageTitle(lang: string | undefined | null, text: string): string {
  if (!text) return text;
  const trimmed = text.trim();
  const mappedKey = PAGE_TITLE_KEY_MAP[trimmed];
  if (mappedKey) {
    return adminT(lang, mappedKey, undefined, text);
  }
  const greetingMatch = trimmed.match(/^Hola,\s+(.+)$/i);
  if (greetingMatch) {
    return adminT(lang, 'page.dashboard.greeting', { name: greetingMatch[1] }, text);
  }
  return text;
}

const ES_REL_TIME_WORDS = {
  now: 'Ahora',
  justNow: 'Ahora mismo',
  today: 'Hoy',
  yesterday: 'Ayer',
  minAgo: (n: string) => `Hace ${n} min`,
  hmAgo: (h: string, m: string) => `Hace ${h} h ${m} min`,
  hAgo: (h: string) => `Hace ${h} h`,
  dayAgo: (n: number) => `Hace ${n} ${n === 1 ? 'día' : 'días'}`,
  weekAgo: (n: number) => `Hace ${n} ${n === 1 ? 'semana' : 'semanas'}`,
  toSep: 'a',
};

const REL_TIME_WORDS: Record<
  AdminLanguageCode,
  {
    now: string;
    justNow: string;
    today: string;
    yesterday: string;
    minAgo: (n: string) => string;
    hmAgo: (h: string, m: string) => string;
    hAgo: (h: string) => string;
    dayAgo: (n: number) => string;
    weekAgo: (n: number) => string;
    toSep: string;
  }
> = {
  es: ES_REL_TIME_WORDS,
  'es-AR': ES_REL_TIME_WORDS,
  gl: {
    now: 'Agora',
    justNow: 'Agora mesmo',
    today: 'Hoxe',
    yesterday: 'Onte',
    minAgo: (n) => `Hai ${n} min`,
    hmAgo: (h, m) => `Hai ${h} h ${m} min`,
    hAgo: (h) => `Hai ${h} h`,
    dayAgo: (n) => `Hai ${n} ${n === 1 ? 'día' : 'días'}`,
    weekAgo: (n) => `Hai ${n} ${n === 1 ? 'semana' : 'semanas'}`,
    toSep: 'a',
  },
  en: {
    now: 'Now',
    justNow: 'Just now',
    today: 'Today',
    yesterday: 'Yesterday',
    minAgo: (n) => `${n} min ago`,
    hmAgo: (h, m) => `${h}h ${m}m ago`,
    hAgo: (h) => `${h}h ago`,
    dayAgo: (n) => `${n} ${n === 1 ? 'day' : 'days'} ago`,
    weekAgo: (n) => `${n} ${n === 1 ? 'week' : 'weeks'} ago`,
    toSep: 'to',
  },
  it: {
    now: 'Ora',
    justNow: 'Proprio ora',
    today: 'Oggi',
    yesterday: 'Ieri',
    minAgo: (n) => `${n} min fa`,
    hmAgo: (h, m) => `${h} h ${m} min fa`,
    hAgo: (h) => `${h} h fa`,
    dayAgo: (n) => `${n} ${n === 1 ? 'giorno' : 'giorni'} fa`,
    weekAgo: (n) => `${n} ${n === 1 ? 'settimana' : 'settimane'} fa`,
    toSep: 'a',
  },
  pt: {
    now: 'Agora',
    justNow: 'Agora mesmo',
    today: 'Hoje',
    yesterday: 'Ontem',
    minAgo: (n) => `Há ${n} min`,
    hmAgo: (h, m) => `Há ${h} h ${m} min`,
    hAgo: (h) => `Há ${h} h`,
    dayAgo: (n) => `Há ${n} ${n === 1 ? 'dia' : 'dias'}`,
    weekAgo: (n) => `Há ${n} ${n === 1 ? 'semana' : 'semanas'}`,
    toSep: 'a',
  },
  sv: {
    now: 'Nu',
    justNow: 'Nyss',
    today: 'Idag',
    yesterday: 'Igår',
    minAgo: (n) => `För ${n} min sedan`,
    hmAgo: (h, m) => `För ${h} tim ${m} min sedan`,
    hAgo: (h) => `För ${h} tim sedan`,
    dayAgo: (n) => `För ${n} ${n === 1 ? 'dag' : 'dagar'} sedan`,
    weekAgo: (n) => `För ${n} ${n === 1 ? 'vecka' : 'veckor'} sedan`,
    toSep: 'till',
  },
};

export function localizeRelativeTimestamp(
  raw: string | undefined | null,
  lang: string | undefined | null
): string {
  if (!raw) return '';
  const norm = normalizeAdminLanguage(lang) || 'es';
  if (norm === 'es' || norm === 'es-AR') return raw;
  const w = REL_TIME_WORDS[norm] || REL_TIME_WORDS.es;
  const t = raw.trim();

  if (/^ahora\s+mismo$/i.test(t)) return w.justNow;
  if (/^ahora$/i.test(t)) return w.now;

  let m = t.match(/^hoy(\s*[·,]\s*)(.+)$/i);
  if (m) return `${w.today}${m[1]}${m[2]}`;
  if (/^hoy$/i.test(t)) return w.today;

  m = t.match(/^ayer(\s*[·,]\s*)(.+)$/i);
  if (m) return `${w.yesterday}${m[1]}${m[2]}`;
  if (/^ayer$/i.test(t)) return w.yesterday;

  m = t.match(/^hace\s+(\d+)\s*min$/i);
  if (m) return w.minAgo(m[1]);

  m = t.match(/^hace\s+(\d+)\s*h\s+(\d+)\s*min$/i);
  if (m) return w.hmAgo(m[1], m[2]);

  m = t.match(/^hace\s+(\d+)\s*h$/i);
  if (m) return w.hAgo(m[1]);

  m = t.match(/^hace\s+(\d+)\s*d[ií]as?(\s*[·,]\s*.+)?$/i);
  if (m) return `${w.dayAgo(Number(m[1]))}${m[2] || ''}`;

  m = t.match(/^hace\s+(\d+)\s*semanas?(\s*[·,]\s*.+)?$/i);
  if (m) return `${w.weekAgo(Number(m[1]))}${m[2] || ''}`;

  return raw;
}

const ES_WEEKDAY_INDEX: Record<string, number> = {
  lunes: 1,
  martes: 2,
  miercoles: 3,
  miércoles: 3,
  jueves: 4,
  viernes: 5,
  sabado: 6,
  sábado: 6,
  domingo: 0,
};

function getLocalizedWeekdayName(dayIndex: number, lang: string | undefined | null, short = false): string {
  // 2026-01-04 is a Sunday (index 0)
  const d = new Date(2026, 0, 4 + dayIndex, 12, 0, 0);
  const label = new Intl.DateTimeFormat(getAdminLocaleTag(lang), {
    weekday: short ? 'short' : 'long',
  })
    .format(d)
    .replace(/\.$/, '');
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function localizeWeekdayRangeSchedule(
  raw: string | undefined | null,
  lang: string | undefined | null
): string {
  if (!raw) return '';
  const norm = normalizeAdminLanguage(lang) || 'es';
  if (norm === 'es' || norm === 'es-AR') return raw;
  const w = REL_TIME_WORDS[norm] || REL_TIME_WORDS.es;
  const m = raw.trim().match(/^([A-Za-záéíóúÁÉÍÓÚñÑ]+)\s+a\s+([A-Za-záéíóúÁÉÍÓÚñÑ]+)\s*·\s*(\d{1,2}:\d{2})\s+a\s+(\d{1,2}:\d{2})$/);
  if (!m) return raw;
  const startIdx = ES_WEEKDAY_INDEX[m[1].toLowerCase()];
  const endIdx = ES_WEEKDAY_INDEX[m[2].toLowerCase()];
  if (startIdx === undefined || endIdx === undefined) return raw;
  const d1 = getLocalizedWeekdayName(startIdx, norm);
  const d2 = getLocalizedWeekdayName(endIdx, norm);
  const timeSep = norm === 'sv' || norm === 'en' ? '–' : ` ${w.toSep} `;
  return `${d1} ${w.toSep} ${d2} · ${m[3]}${timeSep}${m[4]}`;
}

const ES_MONTH_INDEX: Record<string, number> = {
  ene: 0, enero: 0,
  feb: 1, febrero: 1,
  mar: 2, marzo: 2,
  abr: 3, abril: 3,
  may: 4, mayo: 4,
  jun: 5, junio: 5,
  jul: 6, julio: 6,
  ago: 7, agosto: 7,
  sep: 8, sept: 8, septiembre: 8, setiembre: 8,
  oct: 9, octubre: 9,
  nov: 10, noviembre: 10,
  dic: 11, diciembre: 11,
};

export function localizeSpanishDateText(
  raw: string | undefined | null,
  lang: string | undefined | null,
  mode: 'short' | 'full' | 'weekdayShort' = 'short',
  isoFallback?: string
): string {
  if (isoFallback && /^\d{4}-\d{2}-\d{2}/.test(isoFallback)) {
    const [y, mo, da] = isoFallback.slice(0, 10).split('-').map(Number);
    const dt = new Date(y, mo - 1, da, 12, 0, 0);
    if (!Number.isNaN(dt.getTime())) {
      const loc = getAdminLocaleTag(lang);
      if (mode === 'short') {
        return new Intl.DateTimeFormat(loc, { day: 'numeric', month: 'short' }).format(dt).replace(/\.$/, '');
      }
      if (mode === 'weekdayShort') {
        const wd = new Intl.DateTimeFormat(loc, { weekday: 'short' }).format(dt).replace(/\.$/, '');
        const moStr = new Intl.DateTimeFormat(loc, { month: 'short' }).format(dt).replace(/\.$/, '');
        return `${wd.charAt(0).toUpperCase() + wd.slice(1)} ${da} ${moStr}`;
      }
      const wd = new Intl.DateTimeFormat(loc, { weekday: 'long' }).format(dt);
      const moStr = new Intl.DateTimeFormat(loc, { month: 'long' }).format(dt);
      return `${wd.charAt(0).toUpperCase() + wd.slice(1)} ${da} ${moStr} ${y}`;
    }
  }
  if (!raw) return '';
  const trimmed = raw.trim();
  const norm = normalizeAdminLanguage(lang) || 'es';
  const loc = getAdminLocaleTag(norm);

  // Match ISO yyyy-mm-dd
  let m = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) {
    return localizeSpanishDateText(undefined, norm, mode, trimmed);
  }

  // Match "Miércoles 23 diciembre 2026" or "23 dic 2026" or "23 dic"
  m = trimmed.match(/^(?:([A-Za-záéíóúÁÉÍÓÚñÑ]+)\s+)?(\d{1,2})\s+([A-Za-záéíóúÁÉÍÓÚñÑ]+)\.?(\s+\d{4})?$/);
  if (m) {
    const day = Number(m[2]);
    const monKey = m[3].toLowerCase().replace(/\.$/, '');
    const monthIdx = ES_MONTH_INDEX[monKey];
    if (monthIdx !== undefined) {
      const year = m[4] ? Number(m[4].trim()) : new Date().getFullYear();
      const dt = new Date(year, monthIdx, day, 12, 0, 0);
      if (!Number.isNaN(dt.getTime())) {
        if (mode === 'short') {
          return new Intl.DateTimeFormat(loc, { day: 'numeric', month: 'short' }).format(dt).replace(/\.$/, '');
        }
        if (mode === 'weekdayShort') {
          const wd = new Intl.DateTimeFormat(loc, { weekday: 'short' }).format(dt).replace(/\.$/, '');
          const moStr = new Intl.DateTimeFormat(loc, { month: 'short' }).format(dt).replace(/\.$/, '');
          return `${wd.charAt(0).toUpperCase() + wd.slice(1)} ${day} ${moStr}`;
        }
        const hasYear = Boolean(m[4]);
        const hasWd = Boolean(m[1]);
        const moStr = new Intl.DateTimeFormat(loc, { month: hasWd ? 'long' : 'short' }).format(dt).replace(/\.$/, '');
        if (hasWd) {
          const wd = new Intl.DateTimeFormat(loc, { weekday: 'long' }).format(dt);
          return `${wd.charAt(0).toUpperCase() + wd.slice(1)} ${day} ${moStr}${hasYear ? ` ${year}` : ''}`;
        }
        return `${day} ${moStr}${hasYear ? ` ${year}` : ''}`;
      }
    }
  }
  return raw;
}

