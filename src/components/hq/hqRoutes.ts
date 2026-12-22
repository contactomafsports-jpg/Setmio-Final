export type HqPageArchetype = 'principal' | 'secundaria' | 'detalle' | 'formulario';

export type HqRouteName =
  | 'overview'
  | 'tenants'
  | 'tenants_filters'
  | 'tenant_new'
  | 'tenant_detail'
  | 'tenant_edit'
  | 'billing'
  | 'billing_filters'
  | 'invoice_detail'
  | 'plans'
  | 'plan_detail'
  | 'plan_edit'
  | 'subscriptions'
  | 'subscriptions_filters'
  | 'subscription_detail'
  | 'domains'
  | 'domains_filters'
  | 'domain_detail'
  | 'audit'
  | 'audit_filters'
  | 'audit_detail'
  | 'home_editor'
  | 'home_editor_edit'
  | 'home_editor_preview'
  | 'home_editor_history'
  | 'ai_agent'
  | 'ai_agent_filters'
  | 'ai_agent_detail'
  | 'ai_agent_edit'
  | 'users'
  | 'users_filters'
  | 'user_detail'
  | 'incidents'
  | 'incidents_filters'
  | 'incident_detail';

export interface HqRoute {
  name: HqRouteName;
  id?: string;
}

export type HqNavSection =
  | 'overview'
  | 'tenants'
  | 'billing'
  | 'plans'
  | 'subscriptions'
  | 'domains'
  | 'audit'
  | 'home_editor'
  | 'ai_agent'
  | 'users'
  | 'incidents';

export function getHqBasePath(pathname?: string): '/superadmin' | '/hq' {
  const path = pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '/superadmin');
  if (path === '/hq' || path.startsWith('/hq/')) return '/hq';
  const nested = path.match(/^\/(?:p|club)\/[^/]+\/(hq|superadmin)(?:\/|$)/);
  if (nested?.[1] === 'hq') return '/hq';
  return '/superadmin';
}

export function buildHqPath(route: HqRoute, basePath?: '/superadmin' | '/hq'): string {
  const base = basePath ?? getHqBasePath();
  const enc = (val?: string) => encodeURIComponent(val || '');
  switch (route.name) {
    case 'overview':
      return base;
    case 'tenants':
      return `${base}/clubes`;
    case 'tenants_filters':
      return `${base}/clubes/filtros`;
    case 'tenant_new':
      return `${base}/clubes/nuevo`;
    case 'tenant_detail':
      return `${base}/clubes/${enc(route.id)}`;
    case 'tenant_edit':
      return `${base}/clubes/${enc(route.id)}/editar`;
    case 'billing':
      return `${base}/facturacion`;
    case 'billing_filters':
      return `${base}/facturacion/filtros`;
    case 'invoice_detail':
      return `${base}/facturacion/${enc(route.id)}`;
    case 'plans':
      return `${base}/planes`;
    case 'plan_detail':
      return `${base}/planes/${enc(route.id)}`;
    case 'plan_edit':
      return `${base}/planes/${enc(route.id)}/editar`;
    case 'subscriptions':
      return `${base}/suscripciones`;
    case 'subscriptions_filters':
      return `${base}/suscripciones/filtros`;
    case 'subscription_detail':
      return `${base}/suscripciones/${enc(route.id)}`;
    case 'domains':
      return `${base}/dominios`;
    case 'domains_filters':
      return `${base}/dominios/filtros`;
    case 'domain_detail':
      return `${base}/dominios/${enc(route.id)}`;
    case 'audit':
      return `${base}/auditoria`;
    case 'audit_filters':
      return `${base}/auditoria/filtros`;
    case 'audit_detail':
      return `${base}/auditoria/${enc(route.id)}`;
    case 'home_editor':
      return `${base}/inicio`;
    case 'home_editor_edit':
      return `${base}/inicio/editar`;
    case 'home_editor_preview':
      return `${base}/inicio/vista-previa`;
    case 'home_editor_history':
      return `${base}/inicio/historial`;
    case 'ai_agent':
      return `${base}/agente-ia`;
    case 'ai_agent_filters':
      return `${base}/agente-ia/filtros`;
    case 'ai_agent_detail':
      return `${base}/agente-ia/${enc(route.id)}`;
    case 'ai_agent_edit':
      return `${base}/agente-ia/${enc(route.id)}/editar`;
    case 'users':
      return `${base}/usuarios`;
    case 'users_filters':
      return `${base}/usuarios/filtros`;
    case 'user_detail':
      return `${base}/usuarios/${enc(route.id)}`;
    case 'incidents':
      return `${base}/incidencias`;
    case 'incidents_filters':
      return `${base}/incidencias/filtros`;
    case 'incident_detail':
      return `${base}/incidencias/${enc(route.id)}`;
    default:
      return base;
  }
}

export function parseHqPath(pathname?: string): HqRoute {
  const rawPath = (pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '/superadmin'))
    .replace(/\/+$/, '');
  const stripped = rawPath
    .replace(/^\/(?:p|club)\/[^/]+\/(?:superadmin|hq)/, '')
    .replace(/^\/(?:superadmin|hq)/, '');
  const segments = stripped.split('/').filter(Boolean).map((s) => {
    try {
      return decodeURIComponent(s);
    } catch {
      return s;
    }
  });

  if (segments.length === 0) return { name: 'overview' };

  const [s0, s1, s2] = segments;

  if (s0 === 'clubes' || s0 === 'clientes' || s0 === 'tenants') {
    if (!s1) return { name: 'tenants' };
    if (s1 === 'filtros') return { name: 'tenants_filters' };
    if (s1 === 'nuevo') return { name: 'tenant_new' };
    if (s2 === 'editar') return { name: 'tenant_edit', id: s1 };
    return { name: 'tenant_detail', id: s1 };
  }

  if (s0 === 'facturacion' || s0 === 'billing') {
    if (!s1) return { name: 'billing' };
    if (s1 === 'filtros') return { name: 'billing_filters' };
    return { name: 'invoice_detail', id: s1 };
  }

  if (s0 === 'planes' || s0 === 'plans') {
    if (!s1) return { name: 'plans' };
    if (s2 === 'editar') return { name: 'plan_edit', id: s1 };
    return { name: 'plan_detail', id: s1 };
  }

  if (s0 === 'suscripciones' || s0 === 'subscriptions') {
    if (!s1) return { name: 'subscriptions' };
    if (s1 === 'filtros') return { name: 'subscriptions_filters' };
    return { name: 'subscription_detail', id: s1 };
  }

  if (s0 === 'dominios' || s0 === 'domains') {
    if (!s1) return { name: 'domains' };
    if (s1 === 'filtros') return { name: 'domains_filters' };
    return { name: 'domain_detail', id: s1 };
  }

  if (s0 === 'auditoria' || s0 === 'audit') {
    if (!s1) return { name: 'audit' };
    if (s1 === 'filtros') return { name: 'audit_filters' };
    return { name: 'audit_detail', id: s1 };
  }

  if (s0 === 'inicio' || s0 === 'home-editor' || s0 === 'home') {
    if (s1 === 'editar') return { name: 'home_editor_edit' };
    if (s1 === 'vista-previa' || s1 === 'preview') return { name: 'home_editor_preview' };
    if (s1 === 'historial' || s1 === 'history') return { name: 'home_editor_history' };
    return { name: 'home_editor' };
  }

  if (s0 === 'agente-ia' || s0 === 'ai-agent') {
    if (!s1) return { name: 'ai_agent' };
    if (s1 === 'filtros') return { name: 'ai_agent_filters' };
    if (s2 === 'editar') return { name: 'ai_agent_edit', id: s1 };
    return { name: 'ai_agent_detail', id: s1 };
  }

  if (s0 === 'usuarios' || s0 === 'users') {
    if (!s1) return { name: 'users' };
    if (s1 === 'filtros') return { name: 'users_filters' };
    return { name: 'user_detail', id: s1 };
  }

  if (s0 === 'incidencias' || s0 === 'incidents') {
    if (!s1) return { name: 'incidents' };
    if (s1 === 'filtros') return { name: 'incidents_filters' };
    return { name: 'incident_detail', id: s1 };
  }

  return { name: 'overview' };
}

export function getHqRouteArchetype(route: HqRoute): HqPageArchetype {
  switch (route.name) {
    case 'tenants_filters':
    case 'billing_filters':
    case 'subscriptions_filters':
    case 'domains_filters':
    case 'audit_filters':
    case 'tenant_new':
    case 'tenant_edit':
    case 'plan_edit':
    case 'home_editor_edit':
    case 'ai_agent_filters':
    case 'ai_agent_edit':
    case 'users_filters':
    case 'incidents_filters':
      return 'formulario';
    case 'tenant_detail':
    case 'invoice_detail':
    case 'plan_detail':
    case 'subscription_detail':
    case 'domain_detail':
    case 'audit_detail':
    case 'home_editor_preview':
    case 'ai_agent_detail':
    case 'user_detail':
    case 'incident_detail':
      return 'detalle';
    case 'home_editor_history':
      return 'secundaria';
    default:
      return 'principal';
  }
}

export function getHqActiveSection(route: HqRoute): HqNavSection {
  switch (route.name) {
    case 'overview':
      return 'overview';
    case 'tenants':
    case 'tenants_filters':
    case 'tenant_new':
    case 'tenant_detail':
    case 'tenant_edit':
      return 'tenants';
    case 'billing':
    case 'billing_filters':
    case 'invoice_detail':
      return 'billing';
    case 'plans':
    case 'plan_detail':
    case 'plan_edit':
      return 'plans';
    case 'subscriptions':
    case 'subscriptions_filters':
    case 'subscription_detail':
      return 'subscriptions';
    case 'domains':
    case 'domains_filters':
    case 'domain_detail':
      return 'domains';
    case 'audit':
    case 'audit_filters':
    case 'audit_detail':
      return 'audit';
    case 'home_editor':
    case 'home_editor_edit':
    case 'home_editor_preview':
    case 'home_editor_history':
      return 'home_editor';
    case 'ai_agent':
    case 'ai_agent_filters':
    case 'ai_agent_detail':
    case 'ai_agent_edit':
      return 'ai_agent';
    case 'users':
    case 'users_filters':
    case 'user_detail':
      return 'users';
    case 'incidents':
    case 'incidents_filters':
    case 'incident_detail':
      return 'incidents';
  }
}

export function getHqDefaultParent(route: HqRoute): HqRoute {
  switch (route.name) {
    case 'tenants_filters':
    case 'tenant_new':
    case 'tenant_detail':
      return { name: 'tenants' };
    case 'tenant_edit':
      return route.id ? { name: 'tenant_detail', id: route.id } : { name: 'tenants' };
    case 'billing_filters':
    case 'invoice_detail':
      return { name: 'billing' };
    case 'plan_detail':
      return { name: 'plans' };
    case 'plan_edit':
      return route.id ? { name: 'plan_detail', id: route.id } : { name: 'plans' };
    case 'subscriptions_filters':
    case 'subscription_detail':
      return { name: 'subscriptions' };
    case 'domains_filters':
    case 'domain_detail':
      return { name: 'domains' };
    case 'audit_filters':
    case 'audit_detail':
      return { name: 'audit' };
    case 'home_editor_edit':
    case 'home_editor_preview':
    case 'home_editor_history':
      return { name: 'home_editor' };
    case 'ai_agent_filters':
    case 'ai_agent_detail':
      return { name: 'ai_agent' };
    case 'ai_agent_edit':
      return route.id ? { name: 'ai_agent_detail', id: route.id } : { name: 'ai_agent' };
    case 'users_filters':
    case 'user_detail':
      return { name: 'users' };
    case 'incidents_filters':
    case 'incident_detail':
      return { name: 'incidents' };
    default:
      return { name: 'overview' };
  }
}
