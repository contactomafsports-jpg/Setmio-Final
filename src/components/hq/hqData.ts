import {
  AuditLogItem,
  Plan,
  PlatformSaaSInvoice,
  Tenant,
  TenantDomain,
  TenantType,
} from '../../types/database';

const AUDIT_ROLE_LABELS: Record<string, string> = {
  TENANT_OWNER: 'Propietario',
  TENANT_ADMIN: 'Administrador',
  RECEPTION: 'Recepción',
  SYSTEM: 'Sistema',
  SUPERADMIN: 'Superadministrador',
  COACH: 'Profesor',
  PLAYER: 'Jugador',
  TOURNAMENT_ORGANIZER: 'Organizador',
  STORE_MANAGER: 'Tienda',
  ACADEMY_MANAGER: 'Academia',
  TEAM_MANAGER: 'Equipo',
  PROFESSIONAL_PLAYER: 'Jugador profesional',
  PARENT_OR_GUARDIAN: 'Tutor',
  STAFF: 'Personal',
};

const TENANT_TYPE_LABELS: Record<TenantType, string> = {
  PADEL_CLUB: 'Club de pádel',
  ACADEMY: 'Academia',
  COACH: 'Entrenador',
  PRO_PLAYER: 'Jugador profesional',
  ONLINE_STORE: 'Tienda online',
  TOURNAMENT_ORGANIZER: 'Organizador de torneos',
  TEAM: 'Equipo',
  PROFESSIONAL: 'Profesional',
};

export const HQ_AUDIT_STORAGE_KEY = 'setmio_hq_audit_logs_v1';

const COUNTRY_LABELS: Record<string, string> = {
  ES: 'España',
  PT: 'Portugal',
  IT: 'Italia',
  FR: 'Francia',
  SE: 'Suecia',
  AR: 'Argentina',
  GB: 'Reino Unido',
  UK: 'Reino Unido',
  DE: 'Alemania',
  NL: 'Países Bajos',
  US: 'Estados Unidos',
  MX: 'México',
};

const PLAN_TIER_LABELS: Record<string, string> = {
  starter: 'Inicial',
  pro: 'Club',
  elite: 'Élite',
};

const SPANISH_DATE_LONG = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const SPANISH_DATE_SHORT = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const IVA_RATE = 0.21;

function parseFlexibleDate(input?: string | null): { date: Date | null; time: string | null } {
  if (!input) return { date: null, time: null };
  const trimmed = String(input).trim();
  if (!trimmed) return { date: null, time: null };

  // YYYY-MM-DD or YYYY-MM-DD HH:mm / YYYY-MM-DDTHH:mm...
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}:\d{2}))?/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    const parsed = new Date(year, month, day);
    if (!Number.isNaN(parsed.getTime())) {
      return { date: parsed, time: isoMatch[4] || null };
    }
  }

  const fallback = new Date(trimmed);
  if (!Number.isNaN(fallback.getTime())) {
    const timeMatch = trimmed.match(/(\d{2}:\d{2})/);
    return { date: fallback, time: timeMatch ? timeMatch[1] : null };
  }

  return { date: null, time: null };
}

export function formatSpanishDate(input?: string | null): string {
  const { date } = parseFlexibleDate(input);
  if (!date) return input || 'No disponible';
  return SPANISH_DATE_LONG.format(date);
}

export function formatSpanishDateShort(input?: string | null): string {
  const { date } = parseFlexibleDate(input);
  if (!date) return input || 'No disponible';
  return SPANISH_DATE_SHORT.format(date).replace(/\.$/, '');
}

export function formatSpanishDateTime(input?: string | null): string {
  const { date, time } = parseFlexibleDate(input);
  if (!date) return input || 'No disponible';
  const dayStr = SPANISH_DATE_SHORT.format(date).replace(/\.$/, '');
  return time ? `${dayStr}, ${time}` : dayStr;
}

export function formatCountryName(country?: string | null): string {
  const raw = (country || '').trim();
  if (!raw) return 'No indicado';
  return COUNTRY_LABELS[raw.toUpperCase()] || raw;
}

export function normalizeHqPlanName(plan: Plan): string {
  const raw = (plan.name || '').trim();
  if (plan.id === 'pro' && (!raw || raw.toLowerCase() === 'setmio pro')) {
    return 'Setmio Club';
  }
  return raw || `Setmio ${formatPlanTierLabel(plan.id)}`;
}

/**
 * Returns only paid subscription plans for /superadmin (no Free plan)
 * and ensures the club plan never collides with the 'Setmio Pro' product name.
 */
export function getHqPlans(plans: Plan[]): Plan[] {
  return plans
    .filter((p) => p.id !== 'free' && (p.priceMonthly > 0 || p.priceYearly > 0))
    .map((p) => ({
      ...p,
      name: normalizeHqPlanName(p),
    }));
}

export function formatPlanTierLabel(planId?: string | null): string {
  const key = (planId || '').trim().toLowerCase();
  return PLAN_TIER_LABELS[key] || (planId ? planId.charAt(0).toUpperCase() + planId.slice(1) : 'Plan');
}

export function formatPlanName(planId?: string | null, plans: Plan[] = []): string {
  if (!planId) return 'Sin plan asignado';
  const normalizedPlans = getHqPlans(plans);
  const matched = normalizedPlans.find((p) => p.id === planId);
  if (matched?.name) return matched.name;
  const fallback = plans.find((p) => p.id === planId);
  if (fallback) return normalizeHqPlanName(fallback);
  if (planId === 'pro') return 'Setmio Club';
  const label = formatPlanTierLabel(planId);
  return label.startsWith('Setmio') ? label : `Setmio ${label}`;
}

export function formatAuditCategory(log: AuditLogItem): string {
  const text = `${log.action} ${log.target}`.toLowerCase();
  if (/veri\*factu|factura|aeat|cobro|pago/.test(text)) return 'Facturación';
  if (/dominio|ssl|dns|alias www/.test(text)) return 'Dominios';
  if (/plan|catálogo|catalogo|tarifa|suscripci/.test(text)) return 'Planes';
  if (/inicio|portada|editorial|cms/.test(text)) return 'Contenido de Inicio';
  if (/acceso|sesión|sesion|login/.test(text)) return 'Acceso';
  if (/alta de cliente|cliente/.test(text)) return 'Clientes';
  return 'Plataforma';
}

export function formatInvoiceGateway(
  gateway: PlatformSaaSInvoice['paymentGateway'],
  compact = false
): string {
  if (gateway === 'stripe') return compact ? 'Stripe' : 'Tarjeta (Stripe)';
  return compact ? 'SEPA B2B' : 'Adeudo directo SEPA B2B';
}

export function formatAuditRole(role: string): string {
  const key = (role || '').trim().toUpperCase();
  return AUDIT_ROLE_LABELS[key] || role || 'Sistema';
}

export function formatTenantType(type: TenantType): string {
  return TENANT_TYPE_LABELS[type] || type;
}

export function formatCount(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export interface HqDomainEntry {
  domain: TenantDomain;
  tenant: Tenant;
  isWwwAlias: boolean;
  rootHostname: string | null;
}

export interface HqDomainPartition {
  all: HqDomainEntry[];
  primary: HqDomainEntry[];
  wwwAliases: HqDomainEntry[];
  sslActivePrimary: HqDomainEntry[];
  sslPendingPrimary: HqDomainEntry[];
  sslPendingAll: HqDomainEntry[];
}

export function getRootHostnameForWww(hostname: string): string | null {
  const normalized = (hostname || '').trim().toLowerCase();
  if (!normalized.startsWith('www.')) return null;
  const bare = normalized.slice(4);
  return bare || null;
}

export function isWwwAliasOfTenant(domain: TenantDomain, tenantDomains: TenantDomain[]): boolean {
  const root = getRootHostnameForWww(domain.hostname);
  if (!root || domain.isPrimary) return false;
  return tenantDomains.some((d) => d.id !== domain.id && d.hostname.trim().toLowerCase() === root);
}

/**
 * Separates primary client domains from `www.` alias records belonging to the same client
 * so `www.padelsanmateo.es` is never miscounted as an independent domain or client.
 */
export function partitionHqDomains(tenants: Tenant[]): HqDomainPartition {
  const all: HqDomainEntry[] = tenants.flatMap((tenant) =>
    tenant.domains.map((domain) => {
      const wwwAlias = isWwwAliasOfTenant(domain, tenant.domains);
      return {
        domain,
        tenant,
        isWwwAlias: wwwAlias,
        rootHostname: wwwAlias ? getRootHostnameForWww(domain.hostname) : null,
      };
    })
  );

  const primary = all.filter((item) => !item.isWwwAlias);
  const wwwAliases = all.filter((item) => item.isWwwAlias);
  const sslActivePrimary = primary.filter((item) => item.domain.sslActive);
  const sslPendingPrimary = primary.filter((item) => !item.domain.sslActive);
  const sslPendingAll = all.filter((item) => !item.domain.sslActive);

  return {
    all,
    primary,
    wwwAliases,
    sslActivePrimary,
    sslPendingPrimary,
    sslPendingAll,
  };
}

function roundCurrency(value: number): number {
  return Math.round((Number.isFinite(value) ? value : 0) * 100) / 100;
}

/**
 * Single source of truth for a client's NIF/CIF across Clientes and Facturación.
 */
export function getHqClientTaxId(
  tenant: Tenant,
  invoices: PlatformSaaSInvoice[]
): string {
  const direct = (tenant.taxId || '').trim();
  if (direct) return direct;
  const linked = invoices.find((inv) => inv.tenantId === tenant.id && (inv.customerNif || '').trim());
  return linked ? linked.customerNif.trim() : '';
}

/**
 * Ensures every SaaS invoice points to an existing client in `tenants` and derives
 * base imponible, IVA (21%), total, dirección fiscal and NIF/CIF from the same
 * client and plan sources shown on their detail pages.
 */
export function resolveHqInvoices(
  invoices: PlatformSaaSInvoice[],
  tenants: Tenant[],
  plans: Plan[] = []
): PlatformSaaSInvoice[] {
  if (!tenants.length) return invoices;
  const tenantById = new Map(tenants.map((t) => [t.id, t]));
  const planById = new Map(plans.map((p) => [p.id, p]));
  const invoicedTenantIds = new Set(
    invoices.filter((inv) => tenantById.has(inv.tenantId)).map((inv) => inv.tenantId)
  );

  return invoices.map((inv) => {
    const existing = tenantById.get(inv.tenantId);
    const client =
      existing ||
      tenants.find((t) => t.planId === inv.planId && !invoicedTenantIds.has(t.id)) ||
      tenants.find((t) => t.planId === inv.planId) ||
      tenants.find((t) => !invoicedTenantIds.has(t.id)) ||
      tenants[0];

    if (!existing) {
      invoicedTenantIds.add(client.id);
    }

    const plan = planById.get(client.planId);
    const baseAmount = plan
      ? roundCurrency(inv.billingPeriod === 'yearly' ? plan.priceYearly : plan.priceMonthly)
      : roundCurrency(inv.amount);
    const taxAmount = roundCurrency(baseAmount * IVA_RATE);
    const total = roundCurrency(baseAmount + taxAmount);

    return {
      ...inv,
      tenantId: client.id,
      tenantName: client.name,
      planId: client.planId,
      amount: baseAmount,
      taxAmount,
      total,
      customerNif: (client.taxId || '').trim() || inv.customerNif,
      customerAddress: (client.address || '').trim() || inv.customerAddress,
    };
  });
}

export type HqSubscriptionStatus = 'active' | 'pending' | 'suspended';

export interface HqSubscriptionItem {
  id: string;
  tenantId: string;
  tenantName: string;
  tenantType: TenantType;
  avatarUrl?: string;
  city: string;
  planId: Plan['id'];
  planName: string;
  status: HqSubscriptionStatus;
  billingPeriod: 'monthly' | 'yearly';
  amount: number;
  taxAmount: number;
  totalAmount: number;
  nextRenewalDate: string;
  isEstimatedRenewal: boolean;
  paymentGateway: PlatformSaaSInvoice['paymentGateway'] | null;
  lastInvoice: PlatformSaaSInvoice | null;
  invoicesCount: number;
}

function addBillingPeriodIso(dateStr: string, period: 'monthly' | 'yearly'): string {
  const { date } = parseFlexibleDate(dateStr);
  const base = date || new Date();
  const next = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  if (period === 'yearly') {
    next.setFullYear(next.getFullYear() + 1);
  } else {
    next.setMonth(next.getMonth() + 1);
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${next.getFullYear()}-${pad(next.getMonth() + 1)}-${pad(next.getDate())}`;
}

function getNextMonthStartIso(): string {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${next.getFullYear()}-${pad(next.getMonth() + 1)}-${pad(next.getDate())}`;
}

/**
 * Derives one subscription record per client from visible clients,
 * paid plans (normalized without Free/Setmio Pro), and resolved invoices.
 */
export function buildHqSubscriptions(
  tenants: Tenant[],
  plans: Plan[],
  invoices: PlatformSaaSInvoice[]
): HqSubscriptionItem[] {
  const hqPlans = getHqPlans(plans);
  const planById = new Map(hqPlans.map((p) => [p.id, p]));
  const defaultPlan = hqPlans[0];

  return tenants.map((tenant) => {
    const clientInvoices = invoices
      .filter((inv) => inv.tenantId === tenant.id)
      .sort((a, b) => (b.issueDate || '').localeCompare(a.issueDate || ''));
    const lastInvoice = clientInvoices[0] || null;

    const plan = planById.get(tenant.planId) || defaultPlan;
    const billingPeriod: 'monthly' | 'yearly' = lastInvoice?.billingPeriod || 'monthly';
    const amount = plan
      ? roundCurrency(billingPeriod === 'yearly' ? plan.priceYearly : plan.priceMonthly)
      : roundCurrency(lastInvoice?.amount || 0);
    const taxAmount = roundCurrency(amount * IVA_RATE);
    const totalAmount = roundCurrency(amount + taxAmount);

    let status: HqSubscriptionStatus = 'active';
    if (tenant.status === 'suspended') {
      status = 'suspended';
    } else if (lastInvoice && lastInvoice.status !== 'paid') {
      status = 'pending';
    } else if (tenant.status !== 'active') {
      status = 'pending';
    }

    const nextRenewalDate = lastInvoice?.issueDate
      ? addBillingPeriodIso(lastInvoice.issueDate, billingPeriod)
      : getNextMonthStartIso();

    return {
      id: tenant.id,
      tenantId: tenant.id,
      tenantName: tenant.name,
      tenantType: tenant.type,
      avatarUrl: tenant.branding?.logoUrl,
      city: tenant.city,
      planId: plan?.id || tenant.planId,
      planName: plan?.name || formatPlanName(tenant.planId, plans),
      status,
      billingPeriod,
      amount,
      taxAmount,
      totalAmount,
      nextRenewalDate,
      isEstimatedRenewal: !lastInvoice,
      paymentGateway: lastInvoice?.paymentGateway || null,
      lastInvoice,
      invoicesCount: clientInvoices.length,
    };
  });
}

function formatNowTimestamp(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

function normalizePlatformAuditRole(role: string): string {
  const key = (role || '').trim().toUpperCase();
  if (key === 'SUPERADMIN' || key === 'TENANT_OWNER' || key === 'RECEPTION' || key === 'SYSTEM') {
    return key;
  }
  return 'SYSTEM';
}

/**
 * Generates platform-level HQ audit entries strictly derived from visible
 * clients, plans, domains, SaaS invoices, and Home CMS — excluding club-internal
 * IoT events (turnstiles, lights, PIN codes).
 */
export function buildPlatformAuditLogs(
  tenants: Tenant[],
  plans: Plan[],
  invoices: PlatformSaaSInvoice[]
): AuditLogItem[] {
  const resolvedInvoices = resolveHqInvoices(invoices, tenants, plans);
  const { primary, wwwAliases } = partitionHqDomains(tenants);
  const logs: AuditLogItem[] = [];

  logs.push({
    id: 'hq-aud-access-01',
    timestamp: '2026-04-20 09:15',
    actor: 'contactomafsports@gmail.com',
    role: 'SUPERADMIN',
    action: 'Acceso al panel HQ',
    target: 'Setmio HQ · Plataforma global',
    details: 'Inicio de sesión verificado en la consola de superadministración de plataforma.',
  });

  const featuredInvoice = resolvedInvoices.find((inv) => inv.verifactu_status !== 'synced') || resolvedInvoices[0];
  if (featuredInvoice) {
    logs.push({
      id: 'hq-aud-billing-01',
      timestamp: `${featuredInvoice.issueDate} 11:40`,
      actor: 'Veri*factu HQ',
      role: 'SYSTEM',
      action:
        featuredInvoice.verifactu_status === 'synced'
          ? 'Sincronización Veri*factu completada'
          : 'Factura SaaS pendiente en AEAT',
      target: `${featuredInvoice.number} · ${featuredInvoice.tenantName}`,
      details:
        featuredInvoice.verifactu_status === 'synced'
          ? `Factura ${featuredInvoice.number} validada para ${featuredInvoice.tenantName} (${featuredInvoice.total.toFixed(2).replace('.', ',')} € IVA inc.).`
          : `Factura ${featuredInvoice.number} de ${featuredInvoice.tenantName} pendiente de sincronización con AEAT.`,
    });
  }

  if (wwwAliases.length > 0) {
    const alias = wwwAliases[0];
    logs.push({
      id: 'hq-aud-domain-alias-01',
      timestamp: '2026-04-18 16:22',
      actor: 'SSL Automático HQ',
      role: 'SYSTEM',
      action: 'Alias www vinculado',
      target: alias.domain.hostname,
      details: `El alias ${alias.domain.hostname} redirige al dominio principal ${alias.rootHostname} del cliente ${alias.tenant.name}.`,
    });
  }

  if (primary.length > 0) {
    const mainDomain = primary[0];
    logs.push({
      id: 'hq-aud-domain-01',
      timestamp: '2026-04-17 10:05',
      actor: 'contactomafsports@gmail.com',
      role: 'SUPERADMIN',
      action: mainDomain.domain.sslActive
        ? 'Dominio y SSL verificados'
        : 'Revisión SSL programada',
      target: mainDomain.domain.hostname,
      details: `Configuración DNS comprobada para ${mainDomain.tenant.name} (${formatTenantType(mainDomain.tenant.type)}).`,
    });
  }

  const elitePlan = plans.find((p) => p.id === 'elite') || plans[0];
  if (elitePlan) {
    const countOnPlan = tenants.filter((t) => t.planId === elitePlan.id).length;
    logs.push({
      id: 'hq-aud-plan-01',
      timestamp: '2026-04-15 17:30',
      actor: 'contactomafsports@gmail.com',
      role: 'SUPERADMIN',
      action: 'Revisión de catálogo de planes',
      target: elitePlan.name,
      details: `Tarifa ${elitePlan.priceMonthly.toFixed(2).replace('.', ',')} €/mes y límite de ${formatCount(elitePlan.maxCourts, 'pista', 'pistas')} revisados (${formatCount(countOnPlan, 'cliente', 'clientes')}).`,
    });
  }

  if (tenants.length > 0) {
    const ownerClient = tenants[0];
    logs.push({
      id: 'hq-aud-owner-01',
      timestamp: '2026-04-14 12:18',
      actor: ownerClient.contactEmail,
      role: 'TENANT_OWNER',
      action: 'Actualización de suscripción',
      target: ownerClient.name,
      details: `Confirmación de renovación del plan ${formatPlanName(ownerClient.planId, plans)} y datos fiscales en la plataforma.`,
    });
  }

  logs.push({
    id: 'hq-aud-home-01',
    timestamp: '2026-04-12 18:45',
    actor: 'contactomafsports@gmail.com',
    role: 'SUPERADMIN',
    action: 'Revisión de contenido de Inicio',
    target: 'Web pública Setmio',
    details: 'Comprobación editorial de portada, bloques informativos y canales públicos.',
  });

  if (tenants.length > 1) {
    const secondClient = tenants[1];
    logs.push({
      id: 'hq-aud-access-02',
      timestamp: '2026-04-10 09:50',
      actor: 'Equipo de soporte HQ',
      role: 'RECEPTION',
      action: 'Validación de alta de cliente',
      target: secondClient.name,
      details: `Verificación de datos de contacto y dominio ${secondClient.domains[0]?.hostname || `${secondClient.slug}.setmio.com`} para ${formatTenantType(secondClient.type)}.`,
    });
  }

  return logs;
}

function isLegacyClubIoTLog(log: AuditLogItem): boolean {
  const combined = `${log.action} ${log.details} ${log.target}`.toLowerCase();
  return /torno|iluminación|iluminacion|foco|puerta iot|\bpin\b/.test(combined);
}

export function loadHqAuditLogs(
  tenants: Tenant[],
  plans: Plan[],
  invoices: PlatformSaaSInvoice[]
): AuditLogItem[] {
  const seed = buildPlatformAuditLogs(tenants, plans, invoices);
  if (typeof window === 'undefined') return seed;
  try {
    const raw = window.localStorage.getItem(HQ_AUDIT_STORAGE_KEY);
    if (!raw) return seed;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return seed;
    const cleaned = parsed
      .filter((item): item is AuditLogItem =>
        Boolean(item && typeof item.id === 'string' && typeof item.action === 'string')
      )
      .filter((item) => !isLegacyClubIoTLog(item))
      .map((item) => ({ ...item, role: normalizePlatformAuditRole(item.role) }));
    return cleaned.length > 0 ? cleaned : seed;
  } catch {
    return seed;
  }
}

export function appendHqAuditLog(
  existing: AuditLogItem[],
  entry: Omit<AuditLogItem, 'id' | 'timestamp'>
): AuditLogItem[] {
  const nextItem: AuditLogItem = {
    id: `hq-aud-${Date.now()}`,
    timestamp: formatNowTimestamp(),
    ...entry,
    role: normalizePlatformAuditRole(entry.role),
  };
  const next = [nextItem, ...existing].slice(0, 60);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(HQ_AUDIT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }
  return next;
}
