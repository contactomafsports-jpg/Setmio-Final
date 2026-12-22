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

/**
 * Ensures every SaaS invoice points to an existing client in `tenants`
 * even if localStorage still holds a stale cached invoice referencing an old ID
 * (e.g. `tenant-rias-baixas`). Preserves all invoice statuses/fields untouched.
 */
export function resolveHqInvoices(
  invoices: PlatformSaaSInvoice[],
  tenants: Tenant[]
): PlatformSaaSInvoice[] {
  if (!tenants.length) return invoices;
  const tenantById = new Map(tenants.map((t) => [t.id, t]));
  const invoicedTenantIds = new Set(
    invoices.filter((inv) => tenantById.has(inv.tenantId)).map((inv) => inv.tenantId)
  );

  return invoices.map((inv) => {
    const existing = tenantById.get(inv.tenantId);
    if (existing) {
      return {
        ...inv,
        tenantName: existing.name,
        planId: existing.planId,
      };
    }

    const fallbackTenant =
      tenants.find((t) => t.planId === inv.planId && !invoicedTenantIds.has(t.id)) ||
      tenants.find((t) => t.planId === inv.planId) ||
      tenants.find((t) => !invoicedTenantIds.has(t.id)) ||
      tenants[0];

    invoicedTenantIds.add(fallbackTenant.id);
    return {
      ...inv,
      tenantId: fallbackTenant.id,
      tenantName: fallbackTenant.name,
      planId: fallbackTenant.planId,
      customerAddress: fallbackTenant.address || inv.customerAddress,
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
  const resolvedInvoices = resolveHqInvoices(invoices, tenants);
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
      details: `Confirmación de renovación del plan ${ownerClient.planId.toUpperCase()} y datos fiscales en la plataforma.`,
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
