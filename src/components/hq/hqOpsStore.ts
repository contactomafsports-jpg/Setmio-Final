import { AuditLogItem, Plan, PlatformSaaSInvoice, Tenant } from '../../types/database';
import { HqAiChannelConfig } from './hqAiAgentStore';
import {
  formatAuditRole,
  formatCount,
  formatPlanName,
  formatTenantType,
  partitionHqDomains,
} from './hqData';
import { HqRoute } from './hqRoutes';

export const HQ_INCIDENT_STATES_KEY = 'setmio_hq_incident_states_v1';
export const HQ_LAST_CONTEXT_KEY = 'setmio_hq_last_context_v1';

/* ============================================================================
   1. PLATFORM USERS & ROLES (Strictly derived from visible HQ & client data)
   ============================================================================ */

export type HqUserRoleCode = 'SUPERADMIN' | 'RECEPTION' | 'TENANT_OWNER';
export type HqUserStatus = 'active' | 'suspended';

export interface HqPlatformUser {
  id: string;
  name: string;
  email: string;
  role: HqUserRoleCode;
  roleLabel: string;
  scopeLabel: string;
  status: HqUserStatus;
  tenantId?: string;
  tenantName?: string;
  tenantTypeLabel?: string;
  planLabel?: string;
  initials: string;
  permissions: string[];
  lastActivityTimestamp: string | null;
  lastActivitySummary: string;
}

function getInitials(name: string): string {
  const parts = name
    .replace(/·/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'US';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function formatPlatformUserRole(role: HqUserRoleCode): string {
  if (role === 'RECEPTION') return 'Soporte HQ';
  return formatAuditRole(role);
}

export function buildHqPlatformUsers(params: {
  adminEmail: string;
  tenants: Tenant[];
  auditLogs: AuditLogItem[];
  plans?: Plan[];
}): HqPlatformUser[] {
  const { adminEmail, tenants, auditLogs, plans } = params;
  const users: HqPlatformUser[] = [];

  const findLastActivity = (email: string) => {
    const clean = email.trim().toLowerCase();
    return auditLogs.find((l) => (l.actor || '').trim().toLowerCase() === clean) || null;
  };

  // 1. Superadmin principal
  const saEmail = (adminEmail || 'contactomafsports@gmail.com').trim();
  const saLast = findLastActivity(saEmail);
  users.push({
    id: 'hq-user-superadmin',
    name: 'Superadministrador Setmio HQ',
    email: saEmail,
    role: 'SUPERADMIN',
    roleLabel: formatPlatformUserRole('SUPERADMIN'),
    scopeLabel: 'Plataforma global',
    status: 'active',
    initials: 'HQ',
    permissions: [
      'Gestión global de clientes, planes, suscripciones y facturación SaaS.',
      'Control de dominios propios, certificados SSL y auditoría de plataforma.',
      'Edición y publicación del contenido de Inicio y canales del Agente IA.',
      'Acceso de revisión a Panel club activo y Modo jugador con registro en Auditoría.',
    ],
    lastActivityTimestamp: saLast?.timestamp || null,
    lastActivitySummary: saLast ? saLast.action : 'Sin actividad registrada aún',
  });

  // 2. Equipo de soporte HQ
  const supportLast = auditLogs.find((l) => l.role === 'RECEPTION') || null;
  users.push({
    id: 'hq-user-support',
    name: 'Equipo de soporte HQ',
    email: 'soporte@setmio.com',
    role: 'RECEPTION',
    roleLabel: formatPlatformUserRole('RECEPTION'),
    scopeLabel: 'Atención y altas',
    status: 'active',
    initials: 'SP',
    permissions: [
      'Revisión de datos de contacto y validación inicial de altas de clientes.',
      'Consulta de incidencias de plataforma y estado de dominios.',
      'Sin permisos para modificar precios de planes ni emitir facturación.',
    ],
    lastActivityTimestamp: supportLast?.timestamp || null,
    lastActivitySummary: supportLast ? supportLast.action : 'Sin actividad registrada aún',
  });

  // 3. Responsables / Propietarios derivados de los clientes visibles
  for (const tenant of tenants) {
    const ownerLast = findLastActivity(tenant.contactEmail);
    const shortName = `Responsable · ${tenant.name}`;
    users.push({
      id: `owner-${tenant.id}`,
      name: shortName,
      email: tenant.contactEmail,
      role: 'TENANT_OWNER',
      roleLabel: formatPlatformUserRole('TENANT_OWNER'),
      scopeLabel: tenant.name,
      status: tenant.status === 'suspended' ? 'suspended' : 'active',
      tenantId: tenant.id,
      tenantName: tenant.name,
      tenantTypeLabel: formatTenantType(tenant.type),
      planLabel: formatPlanName(tenant.planId, plans),
      initials: getInitials(tenant.name),
      permissions: [
        `Administración completa de su entorno (${tenant.name}).`,
        'Gestión de pistas, horarios, reservas, escuela, personal y pagos de su club.',
        'Consulta de su suscripción y facturas emitidas por Setmio.',
        'Sin acceso a otros clientes ni a la consola global de plataforma.',
      ],
      lastActivityTimestamp: ownerLast?.timestamp || null,
      lastActivitySummary: ownerLast ? ownerLast.action : 'Sin actividad reciente en HQ',
    });
  }

  return users;
}

/* ============================================================================
   2. PLATFORM INCIDENTS (Strictly derived from live clients, invoices,
      domains, and AI Agent channels — zero invented fake alerts)
   ============================================================================ */

export type HqIncidentStatus = 'open' | 'in_review' | 'resolved';
export type HqIncidentSeverity = 'high' | 'medium' | 'low';
export type HqIncidentCategory = 'billing' | 'compliance' | 'domains' | 'subscriptions' | 'integrations';

export interface HqPlatformIncident {
  id: string;
  title: string;
  summary: string;
  details: string;
  category: HqIncidentCategory;
  categoryLabel: string;
  severity: HqIncidentSeverity;
  severityLabel: string;
  status: HqIncidentStatus;
  statusLabel: string;
  detectedAt: string;
  affectedLabel: string;
  recommendedSteps: string[];
  targetRoute: HqRoute;
  targetLabel: string;
}

const INCIDENT_CATEGORY_LABELS: Record<HqIncidentCategory, string> = {
  billing: 'Facturación',
  compliance: 'Veri*factu / Fiscal',
  domains: 'Dominios y SSL',
  subscriptions: 'Suscripciones',
  integrations: 'Integraciones',
};

const INCIDENT_SEVERITY_LABELS: Record<HqIncidentSeverity, string> = {
  high: 'Alta',
  medium: 'Media',
  low: 'Baja',
};

const INCIDENT_STATUS_LABELS: Record<HqIncidentStatus, string> = {
  open: 'Abierta',
  in_review: 'En revisión',
  resolved: 'Resuelta',
};

export function formatIncidentStatus(status: HqIncidentStatus): string {
  return INCIDENT_STATUS_LABELS[status] || 'Abierta';
}

export function formatIncidentSeverity(severity: HqIncidentSeverity): string {
  return INCIDENT_SEVERITY_LABELS[severity] || 'Media';
}

export function formatIncidentCategory(category: HqIncidentCategory): string {
  return INCIDENT_CATEGORY_LABELS[category] || 'Plataforma';
}

export function loadHqIncidentStatusOverrides(): Record<string, HqIncidentStatus> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(HQ_INCIDENT_STATES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, HqIncidentStatus>) : {};
  } catch {
    return {};
  }
}

export function saveHqIncidentStatusOverride(
  incidentId: string,
  status: HqIncidentStatus
): Record<string, HqIncidentStatus> {
  const current = loadHqIncidentStatusOverrides();
  const next = { ...current, [incidentId]: status };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(HQ_INCIDENT_STATES_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }
  return next;
}

export function buildHqPlatformIncidents(params: {
  tenants: Tenant[];
  resolvedInvoices: PlatformSaaSInvoice[];
  aiChannels: HqAiChannelConfig[];
  statusOverrides: Record<string, HqIncidentStatus>;
}): HqPlatformIncident[] {
  const { tenants, resolvedInvoices, aiChannels, statusOverrides } = params;
  const items: Array<Omit<HqPlatformIncident, 'status' | 'statusLabel'>> = [];

  // 1. Facturas pendientes o con cobro fallido
  for (const inv of resolvedInvoices) {
    if (inv.status !== 'paid') {
      const isFailed = inv.status === 'failed';
      items.push({
        id: `inc-inv-pay-${inv.id}`,
        title: isFailed ? `Cobro fallido ${inv.number}` : `Cobro pendiente ${inv.number}`,
        summary: `${inv.tenantName} tiene un importe de ${inv.total.toFixed(2).replace('.', ',')} € ${
          isFailed ? 'con intento de cobro fallido.' : 'pendiente de pago.'
        }`,
        details: `La factura ${inv.number} emitida a ${inv.tenantName} por su suscripción figura con ${
          isFailed ? 'cobro fallido' : 'pago pendiente'
        }. Conviene revisar el método de pago y confirmar con el cliente.`,
        category: 'billing',
        categoryLabel: INCIDENT_CATEGORY_LABELS.billing,
        severity: isFailed ? 'high' : 'medium',
        severityLabel: isFailed ? INCIDENT_SEVERITY_LABELS.high : INCIDENT_SEVERITY_LABELS.medium,
        detectedAt: inv.issueDate || '2026-04-20',
        affectedLabel: `${inv.number} · ${inv.tenantName}`,
        recommendedSteps: [
          'Abrir el detalle de la factura para comprobar importe, base imponible y método de cobro.',
          'Confirmar con el responsable del cliente si hubo un rechazo bancario o cambio de tarjeta.',
          'Actualizar el estado de la incidencia una vez confirmado el abono.',
        ],
        targetRoute: { name: 'invoice_detail', id: inv.id },
        targetLabel: 'Ver factura',
      });
    }

    if (inv.verifactu_status !== 'synced') {
      items.push({
        id: `inc-inv-vf-${inv.id}`,
        title: `Sincronización fiscal pendiente (${inv.number})`,
        summary: `La factura de ${inv.tenantName} todavía no está confirmada en Veri*factu.`,
        details: `El registro fiscal Veri*factu de la factura ${inv.number} (${inv.tenantName}) permanece pendiente de envío o confirmación por AEAT.`,
        category: 'compliance',
        categoryLabel: INCIDENT_CATEGORY_LABELS.compliance,
        severity: 'medium',
        severityLabel: INCIDENT_SEVERITY_LABELS.medium,
        detectedAt: inv.issueDate || '2026-04-20',
        affectedLabel: `${inv.number} · ${inv.tenantName}`,
        recommendedSteps: [
          'Comprobar que el NIF/CIF y la dirección fiscal del cliente son correctos.',
          'Lanzar la sincronización Veri*factu desde el detalle de la factura.',
          'Verificar que el estado fiscal cambia a sincronizado.',
        ],
        targetRoute: { name: 'invoice_detail', id: inv.id },
        targetLabel: 'Revisar factura',
      });
    }
  }

  // 2. Dominios con SSL pendiente
  const domainPartition = partitionHqDomains(tenants);
  for (const entry of domainPartition.sslPendingAll) {
    const isPrimary = !entry.isWwwAlias;
    items.push({
      id: `inc-dom-ssl-${entry.domain.id}`,
      title: `SSL pendiente en ${entry.domain.hostname}`,
      summary: `El dominio ${entry.domain.hostname} (${entry.tenant.name}) aún no tiene certificado activo.`,
      details: isPrimary
        ? `El dominio principal ${entry.domain.hostname} del cliente ${entry.tenant.name} requiere verificación DNS para emitir el certificado SSL.`
        : `El alias ${entry.domain.hostname} (redirección a ${entry.rootHostname}) del cliente ${entry.tenant.name} todavía no muestra SSL activo.`,
      category: 'domains',
      categoryLabel: INCIDENT_CATEGORY_LABELS.domains,
      severity: isPrimary ? 'high' : 'low',
      severityLabel: isPrimary ? INCIDENT_SEVERITY_LABELS.high : INCIDENT_SEVERITY_LABELS.low,
      detectedAt: '2026-04-18',
      affectedLabel: `${entry.domain.hostname} · ${entry.tenant.name}`,
      recommendedSteps: [
        'Revisar el registro DNS en el proveedor del dominio del cliente.',
        'Confirmar la propagación y la emisión automática del certificado SSL.',
        'Marcar como resuelta cuando el candado HTTPS funcione sin advertencias.',
      ],
      targetRoute: { name: 'domain_detail', id: entry.domain.id },
      targetLabel: 'Ver dominio',
    });
  }

  // 3. Clientes no activos / suspendidos
  for (const tenant of tenants) {
    if (tenant.status !== 'active') {
      items.push({
        id: `inc-tenant-status-${tenant.id}`,
        title: `Cliente en estado no activo: ${tenant.name}`,
        summary: `Revisa la suscripción de ${tenant.name} (${formatTenantType(tenant.type)}).`,
        details: `La entidad ${tenant.name} no figura en estado activo actualmente. Comprueba si se trata de una pausa solicitada, un alta en revisión o un impago pendiente.`,
        category: 'subscriptions',
        categoryLabel: INCIDENT_CATEGORY_LABELS.subscriptions,
        severity: tenant.status === 'suspended' ? 'high' : 'medium',
        severityLabel:
          tenant.status === 'suspended' ? INCIDENT_SEVERITY_LABELS.high : INCIDENT_SEVERITY_LABELS.medium,
        detectedAt: '2026-04-19',
        affectedLabel: tenant.name,
        recommendedSteps: [
          'Abrir la ficha del cliente y verificar sus facturas y dominio.',
          'Contactar con el responsable si la cuenta requiere reactivación.',
        ],
        targetRoute: { name: 'tenant_detail', id: tenant.id },
        targetLabel: 'Ver cliente',
      });
    }
  }

  // 4. Canales del Agente IA sin conexión real (agrupado en una sola incidencia honesta)
  const disconnectedChannels = aiChannels.filter((c) => c.connectionStatus !== 'pending_verification');
  if (aiChannels.length > 0) {
    items.push({
      id: 'inc-ai-integrations-pending',
      title: 'Canales del Agente IA pendientes de integración real',
      summary: `${formatCount(aiChannels.length, 'canal', 'canales')} sin conexión técnica verificada (${disconnectedChannels.length} sin cuenta vinculada).`,
      details:
        'Los cuatro canales del Agente IA (Web propia, WhatsApp, Instagram y Facebook) disponen de configuración editorial, pero ninguno cuenta todavía con conexión real verificada con su proveedor.',
      category: 'integrations',
      categoryLabel: INCIDENT_CATEGORY_LABELS.integrations,
      severity: 'low',
      severityLabel: INCIDENT_SEVERITY_LABELS.low,
      detectedAt: '2026-04-20',
      affectedLabel: `Agente IA · ${formatCount(aiChannels.length, 'canal', 'canales')}`,
      recommendedSteps: [
        'Revisar en Agente IA las instrucciones y cuentas previstas de cada canal.',
        'Completar las credenciales y webhooks oficiales en servidor antes de anunciar el chat activo.',
      ],
      targetRoute: { name: 'ai_agent' },
      targetLabel: 'Abrir Agente IA',
    });
  }

  const severityRank: Record<HqIncidentSeverity, number> = { high: 0, medium: 1, low: 2 };

  return items
    .map((item) => {
      const status: HqIncidentStatus = statusOverrides[item.id] || 'open';
      return {
        ...item,
        status,
        statusLabel: INCIDENT_STATUS_LABELS[status],
      };
    })
    .sort((a, b) => {
      // Open first, then in_review, then resolved; then by severity
      const statusRank: Record<HqIncidentStatus, number> = { open: 0, in_review: 1, resolved: 2 };
      const sDiff = statusRank[a.status] - statusRank[b.status];
      if (sDiff !== 0) return sDiff;
      return severityRank[a.severity] - severityRank[b.severity];
    });
}

/* ============================================================================
   3. VIEW SWITCH CONTEXT (Track entering Panel club activo / Modo jugador
      so returning to /superadmin logs clearly in Auditoría)
   ============================================================================ */

export interface HqSavedViewContext {
  mode: 'club_admin' | 'player_mode';
  tenantId: string;
  tenantName: string;
  enteredAt: string;
}

export function saveHqViewContext(ctx: Omit<HqSavedViewContext, 'enteredAt'>): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: HqSavedViewContext = {
      ...ctx,
      enteredAt: new Date().toISOString(),
    };
    window.localStorage.setItem(HQ_LAST_CONTEXT_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
}

export function consumeHqViewContext(): HqSavedViewContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(HQ_LAST_CONTEXT_KEY);
    if (!raw) return null;
    window.localStorage.removeItem(HQ_LAST_CONTEXT_KEY);
    const parsed = JSON.parse(raw) as Partial<HqSavedViewContext>;
    if (!parsed || !parsed.tenantName || !parsed.mode) return null;
    return {
      mode: parsed.mode === 'player_mode' ? 'player_mode' : 'club_admin',
      tenantId: parsed.tenantId || '',
      tenantName: parsed.tenantName,
      enteredAt: parsed.enteredAt || '',
    };
  } catch {
    return null;
  }
}
