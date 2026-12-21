import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  CreditCard,
  DollarSign,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  Landmark,
  Layers,
  Pencil,
  Plus,
  Receipt,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../lib/supabase';
import { Plan, PlanTier, Tenant, TenantDomain } from '../../types/database';
import { HomeContent, loadHomeContent, resetHomeContent } from '../../content/home';
import {
  buildHqPath,
  getHqActiveSection,
  getHqBasePath,
  getHqDefaultParent,
  getHqRouteArchetype,
  HqRoute,
  parseHqPath,
} from './hqRoutes';
import {
  HQ_BADGE_DANGER,
  HQ_BADGE_NEUTRAL,
  HQ_BADGE_SUCCESS,
  HQ_BADGE_WARNING,
  HQ_BTN_PRIMARY,
  HQ_BTN_SECONDARY,
  HQ_CARD_CLASS,
  HQ_DIVIDER_LIST_CLASS,
  HQ_FORM_HELPER_CLASS,
  HQ_FORM_LABEL_CLASS,
  HQ_FORM_SECTION_CLASS,
  HQ_FORM_SECTION_TITLE_CLASS,
  HQ_INPUT_CLASS,
  HqCollapsibleTitle,
  HqDetailAction,
  HqDetailHeader,
  HqDetailMenuItem,
  HqFilterFormPage,
  HqFilterOptionGrid,
  HqFormFooter,
  HqFormHeader,
  HqInfoRow,
  HqKPIStrip,
  HqSearchFilterRow,
  HqShellProvider,
  useHqScrollReset,
} from './HqUI';
import { HqShell } from './HqShell';
import { HomeContentEditor } from './HomeContentEditor';

/* ============================================================================
   HELPERS (Pure derivation from real app data · Zero hardcoded fake metrics)
   ============================================================================ */

const ALLOWED_SUPERADMIN_EMAIL = 'contactomafsports@gmail.com';

const currencyFormatter = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 2,
});

function formatCurrency(value: number): string {
  return currencyFormatter.format(Number.isFinite(value) ? value : 0);
}

function getInitials(label: string): string {
  const parts = label
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'HQ';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function tenantStatusBadge(status: Tenant['status']) {
  if (status === 'active') return { label: 'Activo', className: HQ_BADGE_SUCCESS };
  if (status === 'trial') return { label: 'Prueba', className: HQ_BADGE_WARNING };
  return { label: 'Suspendido', className: HQ_BADGE_DANGER };
}

function domainStatusLabel(status: TenantDomain['status']): { label: string; className: string } {
  switch (status) {
    case 'active':
      return { label: 'Activo', className: HQ_BADGE_SUCCESS };
    case 'dns_configured':
      return { label: 'DNS configurado', className: HQ_BADGE_NEUTRAL };
    case 'ssl_generating':
      return { label: 'Generando SSL', className: HQ_BADGE_WARNING };
    case 'failed':
      return { label: 'Error', className: HQ_BADGE_DANGER };
    default:
      return { label: 'Pendiente verificación', className: HQ_BADGE_WARNING };
  }
}

function computeHomeContentStats(content: HomeContent) {
  let textCount = 0;
  let imageCount = 0;

  const visit = (node: unknown, key?: string) => {
    if (typeof node === 'string') {
      const trimmed = node.trim();
      if (!trimmed) return;
      if (key && /imageUrl|backgroundImageUrl/i.test(key)) {
        imageCount += 1;
        return;
      }
      if (key && /videoUrl|focalPoint|path|pageKey|id/i.test(key)) {
        return;
      }
      textCount += 1;
      return;
    }
    if (Array.isArray(node)) {
      node.forEach((item) => visit(item));
      return;
    }
    if (node && typeof node === 'object') {
      Object.entries(node as Record<string, unknown>).forEach(([k, v]) => visit(v, k));
    }
  };

  visit(content);
  const channels = content.platformSection?.aiAgent?.channels || [];
  const activeChannels = channels.filter((c) => c.enabled).length;
  const hasVideo = Boolean(content.hero?.videoUrl?.trim());
  return {
    textCount,
    imageCount,
    activeChannels,
    totalChannels: channels.length,
    hasVideo,
  };
}

function routeKeyOf(route: HqRoute): string {
  return route.id ? `${route.name}:${route.id}` : route.name;
}

/* ============================================================================
   MAIN COMPONENT
   ============================================================================ */

export const SuperadminHQ: React.FC = () => {
  const {
    tenants,
    plans,
    courts,
    updatePlan,
    switchTenant,
    setCurrentView,
    auditLogs,
    triggerDemoToast,
    currentUser,
    switchUserRole,
    logoutOrExitDemo,
    authenticatedAdminEmail,
    authSessionChecked,
    saasInvoices,
    syncSaasInvoiceVerifactu,
  } = useApp();

  /* --- Auth / Session Guard (Untouched security rules) --- */
  const [sessionConfirmed, setSessionConfirmed] = useState(
    () => authenticatedAdminEmail === ALLOWED_SUPERADMIN_EMAIL
  );

  useEffect(() => {
    let active = true;
    if (!supabase) {
      setSessionConfirmed(false);
      return;
    }
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        const email = (data.session?.user?.email || '').trim().toLowerCase();
        setSessionConfirmed(email === ALLOWED_SUPERADMIN_EMAIL);
      })
      .catch(() => {
        if (active) setSessionConfirmed(false);
      });
    return () => {
      active = false;
    };
  }, [authenticatedAdminEmail]);

  /* --- URL-Driven Routing --- */
  const [basePath] = useState<'/superadmin' | '/hq'>(() => getHqBasePath());
  const [route, setRoute] = useState<HqRoute>(() => parseHqPath());
  const originMapRef = useRef<Map<string, HqRoute>>(new Map());
  const currentRouteRef = useRef<HqRoute>(route);
  currentRouteRef.current = route;

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseHqPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (next: HqRoute, options?: { replace?: boolean; preserveOrigin?: boolean }) => {
      const prev = currentRouteRef.current;
      const nextKey = routeKeyOf(next);
      if (!options?.preserveOrigin && routeKeyOf(prev) !== nextKey) {
        originMapRef.current.set(nextKey, prev);
      }
      setRoute(next);
      if (typeof window !== 'undefined') {
        const nextUrl = buildHqPath(next, basePath);
        if (window.location.pathname !== nextUrl) {
          if (options?.replace) {
            window.history.replaceState({}, '', nextUrl);
          } else {
            window.history.pushState({}, '', nextUrl);
          }
        }
      }
    },
    [basePath]
  );

  const goBackFrom = useCallback(
    (target: HqRoute) => {
      const key = routeKeyOf(target);
      const origin = originMapRef.current.get(key);
      originMapRef.current.delete(key);
      navigate(origin || getHqDefaultParent(target), { preserveOrigin: true });
    },
    [navigate]
  );

  /* --- List Search & Filter State (Preserved when returning from filter page) --- */
  const [tenantSearch, setTenantSearch] = useState('');
  const [tenantPlanFilter, setTenantPlanFilter] = useState<'all' | PlanTier>('all');
  const [tenantStatusFilter, setTenantStatusFilter] = useState<'all' | Tenant['status']>('all');

  const [billingSearch, setBillingSearch] = useState('');
  const [billingStatusFilter, setBillingStatusFilter] = useState<'all' | 'paid' | 'pending' | 'failed'>('all');
  const [billingGatewayFilter, setBillingGatewayFilter] = useState<'all' | 'stripe' | 'sepa_b2b'>('all');
  const [billingVerifactuFilter, setBillingVerifactuFilter] = useState<'all' | 'synced' | 'pending'>('all');

  const [domainSearch, setDomainSearch] = useState('');
  const [domainSslFilter, setDomainSslFilter] = useState<'all' | 'active' | 'pending'>('all');
  const [domainTypeFilter, setDomainTypeFilter] = useState<'all' | 'custom' | 'subdomain'>('all');

  const [auditSearch, setAuditSearch] = useState('');
  const [auditRoleFilter, setAuditRoleFilter] = useState<string>('all');

  /* --- Home content snapshot (re-read when leaving editor or visiting overview/home_editor) --- */
  const [homeContent, setHomeContent] = useState<HomeContent>(() => loadHomeContent());
  useEffect(() => {
    if (route.name === 'overview' || route.name === 'home_editor') {
      setHomeContent(loadHomeContent());
    }
  }, [route.name]);

  /* --- Scroll reset on route change --- */
  const rKey = routeKeyOf(route);
  useHqScrollReset(rKey);

  /* --- Strictly Derived Aggregations --- */
  const totalMRR = useMemo(
    () =>
      tenants.reduce((acc, t) => {
        const p = plans.find((plan) => plan.id === t.planId);
        return acc + (p?.priceMonthly || 0);
      }, 0),
    [tenants, plans]
  );

  const activeTenantsCount = useMemo(
    () => tenants.filter((t) => t.status === 'active').length,
    [tenants]
  );

  const allDomains = useMemo(
    () =>
      tenants.flatMap((t) =>
        t.domains.map((domain) => ({
          domain,
          tenant: t,
        }))
      ),
    [tenants]
  );

  const sslActiveDomainsCount = useMemo(
    () => allDomains.filter((item) => item.domain.sslActive).length,
    [allDomains]
  );

  const courtsTenantCount = useMemo(
    () => new Set(courts.map((c) => c.tenantId)).size,
    [courts]
  );

  const uniqueAuditRoles = useMemo(
    () => Array.from(new Set(auditLogs.map((l) => l.role).filter(Boolean))).sort(),
    [auditLogs]
  );

  const homeStats = useMemo(() => computeHomeContentStats(homeContent), [homeContent]);

  /* --- Filtered Collections --- */
  const filteredTenants = useMemo(() => {
    const q = tenantSearch.trim().toLowerCase();
    return tenants.filter((t) => {
      if (tenantPlanFilter !== 'all' && t.planId !== tenantPlanFilter) return false;
      if (tenantStatusFilter !== 'all' && t.status !== tenantStatusFilter) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.city.toLowerCase().includes(q) ||
        t.slug.toLowerCase().includes(q) ||
        t.contactEmail.toLowerCase().includes(q)
      );
    });
  }, [tenants, tenantSearch, tenantPlanFilter, tenantStatusFilter]);

  const tenantsActiveFilters =
    (tenantPlanFilter !== 'all' ? 1 : 0) + (tenantStatusFilter !== 'all' ? 1 : 0);

  const filteredInvoices = useMemo(() => {
    const q = billingSearch.trim().toLowerCase();
    return saasInvoices.filter((inv) => {
      if (billingStatusFilter !== 'all' && inv.status !== billingStatusFilter) return false;
      if (billingGatewayFilter !== 'all' && inv.paymentGateway !== billingGatewayFilter) return false;
      if (billingVerifactuFilter !== 'all') {
        const isSynced = inv.verifactu_status === 'synced';
        if (billingVerifactuFilter === 'synced' && !isSynced) return false;
        if (billingVerifactuFilter === 'pending' && isSynced) return false;
      }
      if (!q) return true;
      return (
        inv.tenantName.toLowerCase().includes(q) ||
        inv.number.toLowerCase().includes(q) ||
        inv.customerNif.toLowerCase().includes(q)
      );
    });
  }, [saasInvoices, billingSearch, billingStatusFilter, billingGatewayFilter, billingVerifactuFilter]);

  const billingActiveFilters =
    (billingStatusFilter !== 'all' ? 1 : 0) +
    (billingGatewayFilter !== 'all' ? 1 : 0) +
    (billingVerifactuFilter !== 'all' ? 1 : 0);

  const filteredDomains = useMemo(() => {
    const q = domainSearch.trim().toLowerCase();
    return allDomains.filter(({ domain, tenant }) => {
      if (domainSslFilter === 'active' && !domain.sslActive) return false;
      if (domainSslFilter === 'pending' && domain.sslActive) return false;
      if (domainTypeFilter === 'custom' && !domain.isCustom) return false;
      if (domainTypeFilter === 'subdomain' && domain.isCustom) return false;
      if (!q) return true;
      return (
        domain.hostname.toLowerCase().includes(q) ||
        tenant.name.toLowerCase().includes(q) ||
        tenant.slug.toLowerCase().includes(q)
      );
    });
  }, [allDomains, domainSearch, domainSslFilter, domainTypeFilter]);

  const domainsActiveFilters =
    (domainSslFilter !== 'all' ? 1 : 0) + (domainTypeFilter !== 'all' ? 1 : 0);

  const filteredAuditLogs = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    return auditLogs.filter((log) => {
      if (auditRoleFilter !== 'all' && log.role !== auditRoleFilter) return false;
      if (!q) return true;
      return (
        log.action.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q) ||
        log.actor.toLowerCase().includes(q) ||
        log.target.toLowerCase().includes(q)
      );
    });
  }, [auditLogs, auditSearch, auditRoleFilter]);

  const auditActiveFilters = auditRoleFilter !== 'all' ? 1 : 0;

  /* --- Shell Action Helpers --- */
  const handlePreviewPublicHome = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    setCurrentView('public');
  }, [setCurrentView]);

  const handleOpenTenantAdmin = useCallback(
    (tenantId: string) => {
      switchTenant(tenantId);
      setCurrentView('admin');
    },
    [switchTenant, setCurrentView]
  );

  const handleOpenActiveClubAdmin = useCallback(() => {
    setCurrentView('admin');
  }, [setCurrentView]);

  const handleOpenPlayerMode = useCallback(() => {
    switchUserRole('PLAYER');
    setCurrentView('player');
  }, [switchUserRole, setCurrentView]);

  const handleCopy = useCallback(
    (text: string, label: string) => {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      triggerDemoToast('Copiado', `${label} copiado al portapapeles.`, 'info');
    },
    [triggerDemoToast]
  );

  /* --- Strict Access Guard --- */
  if (
    !authSessionChecked ||
    !sessionConfirmed ||
    authenticatedAdminEmail !== ALLOWED_SUPERADMIN_EMAIL
  ) {
    return null;
  }

  const adminEmail = currentUser.email || ALLOWED_SUPERADMIN_EMAIL;
  const pageArchetype = getHqRouteArchetype(route);
  const activeSection = getHqActiveSection(route);

  /* --- Route Content Renderer --- */
  const renderContent = () => {
    switch (route.name) {
      /* ======================================================================
         1. RESUMEN (OVERVIEW)
         ====================================================================== */
      case 'overview': {
        const pendingInvoicesList = saasInvoices.filter(
          (i) => i.status === 'pending' || i.verifactu_status !== 'synced'
        );
        return (
          <div className="space-y-6">
            <HqCollapsibleTitle
              eyebrow="Setmio HQ · Plataforma global"
              title="Resumen"
              rightSlot={
                <button
                  type="button"
                  onClick={() => navigate({ name: 'tenants' })}
                  className={HQ_BTN_SECONDARY}
                >
                  <Building2 className="w-4 h-4" />
                  <span>Ver clubes</span>
                </button>
              }
            />

            <HqKPIStrip
              items={[
                {
                  id: 'mrr',
                  label: 'MRR mensual',
                  value: formatCurrency(totalMRR),
                  hint: `${tenants.length} suscripciones activas`,
                  icon: DollarSign,
                  onClick: () => navigate({ name: 'billing' }),
                },
                {
                  id: 'tenants',
                  label: 'Empresas',
                  value: tenants.length,
                  hint: `${activeTenantsCount} en estado activo`,
                  icon: Building2,
                  onClick: () => navigate({ name: 'tenants' }),
                },
                {
                  id: 'courts',
                  label: 'Pistas registradas',
                  value: courts.length,
                  hint: courtsTenantCount > 0 ? `En ${courtsTenantCount} entidad${courtsTenantCount === 1 ? '' : 'es'}` : 'Sin pistas',
                  icon: Activity,
                },
                {
                  id: 'domains',
                  label: 'Dominios SSL',
                  value: `${sslActiveDomainsCount}/${allDomains.length}`,
                  hint: `${allDomains.length} dominios configurados`,
                  icon: Globe,
                  onClick: () => navigate({ name: 'domains' }),
                },
              ]}
            />

            <div className="grid grid-cols-1 xl:grid-cols-[1.35fr_.65fr] gap-5 items-start">
              {/* Red de clubes */}
              <section className="space-y-3" aria-labelledby="hq-overview-clubs-title">
                <div className="flex items-center justify-between gap-2 px-1">
                  <h2
                    id="hq-overview-clubs-title"
                    className="text-[16px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight"
                  >
                    Red de clubes
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'tenants' })}
                    className="text-xs font-bold text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Ver todos</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {tenants.length === 0 ? (
                  <div className={`${HQ_CARD_CLASS} p-6 text-center text-sm text-[#64748B] dark:text-slate-400`}>
                    No hay empresas registradas todavía.
                  </div>
                ) : (
                  <div className={HQ_DIVIDER_LIST_CLASS}>
                    {tenants.map((t) => {
                      const plan = plans.find((p) => p.id === t.planId);
                      const status = tenantStatusBadge(t.status);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => navigate({ name: 'tenant_detail', id: t.id })}
                          className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]/60 transition cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div className="w-10 h-10 rounded-full bg-[#0B1A2D] dark:bg-[#1A314D] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                              {getInitials(t.name)}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[14px] font-bold text-[#0B1A2D] dark:text-white break-words">
                                  {t.name}
                                </span>
                                <span className={status.className}>{status.label}</span>
                              </div>
                              <div className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 break-words">
                                {t.city}
                                {t.region ? `, ${t.region}` : ''} · {plan ? `${plan.name} (${formatCurrency(plan.priceMonthly)}/mes)` : t.planId.toUpperCase()}
                              </div>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Contenido público Setmio (derived counts only) */}
              <section className={`${HQ_CARD_CLASS} p-5 space-y-4`} aria-labelledby="hq-overview-cms-title">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      CMS · Web pública
                    </span>
                    <h2
                      id="hq-overview-cms-title"
                      className="mt-1 text-[16px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight"
                    >
                      Contenido de Inicio
                    </h2>
                  </div>
                  <div className="w-9 h-9 rounded-[12px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0">
                    <Layers className="w-4 h-4 text-[#0B1A2D] dark:text-slate-200" />
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-[#64748B] dark:text-slate-400">
                  Gestiona textos, imágenes, vídeo de portada y canales del asistente en la web pública de Setmio.
                </p>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-[14px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] p-2.5">
                    <span className="block text-[18px] font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                      {homeStats.textCount}
                    </span>
                    <span className="text-[10.5px] font-semibold text-[#64748B] dark:text-slate-400">
                      Textos
                    </span>
                  </div>
                  <div className="rounded-[14px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] p-2.5">
                    <span className="block text-[18px] font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                      {homeStats.imageCount}
                    </span>
                    <span className="text-[10.5px] font-semibold text-[#64748B] dark:text-slate-400">
                      Imágenes
                    </span>
                  </div>
                  <div className="rounded-[14px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] p-2.5">
                    <span className="block text-[18px] font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                      {homeStats.activeChannels}/{homeStats.totalChannels}
                    </span>
                    <span className="text-[10.5px] font-semibold text-[#64748B] dark:text-slate-400">
                      Canales IA
                    </span>
                  </div>
                </div>

                {/* Single lime primary CTA on Overview */}
                <button
                  type="button"
                  onClick={() => navigate({ name: 'home_editor' })}
                  className={`${HQ_BTN_PRIMARY} w-full`}
                >
                  <Pencil className="w-4 h-4" />
                  <span>Abrir editor de Inicio</span>
                </button>
              </section>
            </div>

            {/* Facturas pendientes de cobro o Veri*factu (si existen) */}
            {pendingInvoicesList.length > 0 && (
              <section className="space-y-3" aria-labelledby="hq-overview-pending-title">
                <div className="flex items-center justify-between gap-2 px-1">
                  <h2
                    id="hq-overview-pending-title"
                    className="text-[16px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight"
                  >
                    Facturas pendientes ({pendingInvoicesList.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'billing' })}
                    className="text-xs font-bold text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Ver facturación</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className={HQ_DIVIDER_LIST_CLASS}>
                  {pendingInvoicesList.map((inv) => (
                    <button
                      key={inv.id}
                      type="button"
                      onClick={() => navigate({ name: 'invoice_detail', id: inv.id })}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]/60 transition cursor-pointer"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-extrabold text-[#0B1A2D] dark:text-white">
                            {inv.number}
                          </span>
                          <span className={HQ_BADGE_WARNING}>
                            {inv.status === 'pending' ? 'Cobro pendiente' : 'AEAT pendiente'}
                          </span>
                        </div>
                        <div className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 break-words">
                          {inv.tenantName} · {formatCurrency(inv.total)}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        );
      }

      /* ======================================================================
         2. CLUBES (LIST, FILTERS, NEW, DETAIL, EDIT)
         ====================================================================== */
      case 'tenants':
        return (
          <div className="space-y-5">
            <HqCollapsibleTitle
              eyebrow={`${tenants.length} entidades registradas`}
              title="Clubes"
              rightSlot={
                <button
                  type="button"
                  onClick={() => navigate({ name: 'tenant_new' })}
                  className={HQ_BTN_PRIMARY}
                >
                  <Plus className="w-4 h-4" />
                  <span>Nuevo club</span>
                </button>
              }
            />

            <HqSearchFilterRow
              searchValue={tenantSearch}
              onSearchChange={setTenantSearch}
              placeholder="Buscar por nombre, ciudad o slug..."
              onOpenFilters={() => navigate({ name: 'tenants_filters' })}
              activeFiltersCount={tenantsActiveFilters}
            />

            {tenantsActiveFilters > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {tenantPlanFilter !== 'all' && (
                  <span className={HQ_BADGE_NEUTRAL}>Plan: {tenantPlanFilter.toUpperCase()}</span>
                )}
                {tenantStatusFilter !== 'all' && (
                  <span className={HQ_BADGE_NEUTRAL}>
                    Estado: {tenantStatusBadge(tenantStatusFilter).label}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setTenantPlanFilter('all');
                    setTenantStatusFilter('all');
                  }}
                  className="text-xs font-bold text-[#64748B] dark:text-slate-300 hover:underline cursor-pointer"
                >
                  Limpiar filtros
                </button>
              </div>
            )}

            {filteredTenants.length === 0 ? (
              <div className={`${HQ_CARD_CLASS} p-8 text-center space-y-3`}>
                <p className="text-sm font-semibold text-[#0B1A2D] dark:text-white">
                  No hay clubes que coincidan con tu búsqueda.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setTenantSearch('');
                    setTenantPlanFilter('all');
                    setTenantStatusFilter('all');
                  }}
                  className={HQ_BTN_SECONDARY}
                >
                  Limpiar búsqueda y filtros
                </button>
              </div>
            ) : (
              <div className={HQ_DIVIDER_LIST_CLASS}>
                {filteredTenants.map((t) => {
                  const plan = plans.find((p) => p.id === t.planId);
                  const status = tenantStatusBadge(t.status);
                  const primaryDomain = t.domains.find((d) => d.isPrimary) || t.domains[0];
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => navigate({ name: 'tenant_detail', id: t.id })}
                      className="w-full px-4 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]/60 transition cursor-pointer"
                    >
                      <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                        <div className="w-11 h-11 rounded-full bg-[#0B1A2D] dark:bg-[#1A314D] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                          {getInitials(t.name)}
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white break-words">
                              {t.name}
                            </span>
                            <span className={HQ_BADGE_NEUTRAL}>{plan?.name || t.planId.toUpperCase()}</span>
                            <span className={status.className}>{status.label}</span>
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                            {t.city}
                            {t.region ? `, ${t.region}` : ''} · {primaryDomain?.hostname || `${t.slug}.setmio.com`}
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );

      case 'tenants_filters':
        return (
          <TenantFiltersPage
            planFilter={tenantPlanFilter}
            statusFilter={tenantStatusFilter}
            plans={plans}
            onBack={() => goBackFrom(route)}
            onApply={(nextPlan, nextStatus) => {
              setTenantPlanFilter(nextPlan);
              setTenantStatusFilter(nextStatus);
              goBackFrom(route);
            }}
          />
        );

      case 'tenant_new':
        return (
          <TenantFormPage
            mode="create"
            plans={plans}
            onBack={() => goBackFrom(route)}
            onSave={(values) => {
              triggerDemoToast(
                'Nuevo club registrado',
                `Club "${values.name}" preparado con plan ${values.planId.toUpperCase()} en modo demostración.`,
                'success'
              );
              goBackFrom(route);
            }}
          />
        );

      case 'tenant_detail': {
        const tenant = tenants.find((t) => t.id === route.id);
        if (!tenant) {
          return (
            <div className="space-y-4 max-w-xl mx-auto text-center py-10">
              <h1 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white">
                Club no encontrado
              </h1>
              <p className="text-sm text-[#64748B] dark:text-slate-400">
                La entidad solicitada no existe en la lista actual.
              </p>
              <button
                type="button"
                onClick={() => navigate({ name: 'tenants' })}
                className={HQ_BTN_PRIMARY}
              >
                Volver a clubes
              </button>
            </div>
          );
        }

        const plan = plans.find((p) => p.id === tenant.planId);
        const status = tenantStatusBadge(tenant.status);
        const tenantInvoices = saasInvoices.filter((inv) => inv.tenantId === tenant.id);
        const tenantCourts = courts.filter((c) => c.tenantId === tenant.id);

        const actions: HqDetailAction[] = [
          {
            id: 'edit',
            label: 'Editar',
            icon: Pencil,
            variant: 'primary',
            onClick: () => navigate({ name: 'tenant_edit', id: tenant.id }),
          },
          {
            id: 'enter',
            label: 'Entrar al espacio',
            icon: Building2,
            variant: 'secondary',
            onClick: () => handleOpenTenantAdmin(tenant.id),
          },
        ];

        const menuItems: HqDetailMenuItem[] = [
          {
            id: 'public',
            label: 'Ver web pública',
            icon: Eye,
            onClick: handlePreviewPublicHome,
          },
          {
            id: 'verify',
            label: 'Verificar estado',
            icon: ShieldCheck,
            onClick: () =>
              triggerDemoToast('Estado verificado', `Entidad ${tenant.name} operativa.`, 'info'),
          },
          {
            id: 'billing',
            label: 'Ver facturación',
            icon: Receipt,
            dividerBefore: true,
            onClick: () => {
              setBillingSearch(tenant.name);
              navigate({ name: 'billing' });
            },
          },
        ];

        return (
          <div className="space-y-6 max-w-4xl mx-auto">
            <HqDetailHeader
              title={tenant.name}
              initials={getInitials(tenant.name)}
              avatarUrl={tenant.branding?.logoUrl}
              onBack={() => goBackFrom(route)}
              stickyBadge={<span className={status.className}>{status.label}</span>}
              primaryMeta={
                <>
                  <span className={status.className}>{status.label}</span>
                  <span>·</span>
                  <span>{plan?.name || tenant.planId.toUpperCase()}</span>
                  {plan && (
                    <>
                      <span>·</span>
                      <span className="tabular-nums">{formatCurrency(plan.priceMonthly)}/mes</span>
                    </>
                  )}
                </>
              }
              secondaryMeta={
                <>
                  <span>
                    {tenant.city}
                    {tenant.region ? `, ${tenant.region}` : ''}
                  </span>
                  <span>·</span>
                  <span className="font-mono text-xs">{tenant.slug}.setmio.com</span>
                </>
              }
              actions={actions}
              menuItems={menuItems}
            />

            <div className="space-y-5 text-left">
              <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Resumen de la entidad">
                <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                  <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                    Información general
                  </h2>
                </div>
                <HqInfoRow label="Nombre corto" value={tenant.shortName} />
                <HqInfoRow label="Slug" value={tenant.slug} mono />
                <HqInfoRow label="Tipo" value={tenant.type} />
                <HqInfoRow label="País / Región" value={`${tenant.country} · ${tenant.region}`} />
                <HqInfoRow label="Dirección" value={tenant.address || 'Sin dirección'} />
                <HqInfoRow label="Pistas registradas" value={tenantCourts.length} />
                <HqInfoRow label="NIF / CIF" value={tenant.taxId || 'No indicado'} mono />
              </section>

              <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Contacto">
                <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                  <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                    Contacto
                  </h2>
                </div>
                <HqInfoRow label="Correo" value={tenant.contactEmail} />
                <HqInfoRow label="Teléfono" value={tenant.contactPhone || 'No indicado'} />
                <HqInfoRow label="WhatsApp" value={tenant.whatsappNumber || 'No indicado'} />
              </section>

              <section className="space-y-2.5">
                <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white px-1">
                  Dominios ({tenant.domains.length})
                </h2>
                {tenant.domains.length === 0 ? (
                  <div className={`${HQ_CARD_CLASS} p-4 text-xs text-[#64748B] dark:text-slate-400`}>
                    Esta entidad no tiene dominios configurados.
                  </div>
                ) : (
                  <div className={HQ_DIVIDER_LIST_CLASS}>
                    {tenant.domains.map((dom) => {
                      const dStatus = domainStatusLabel(dom.status);
                      return (
                        <button
                          key={dom.id}
                          type="button"
                          onClick={() => navigate({ name: 'domain_detail', id: dom.id })}
                          className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]/60 transition cursor-pointer"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="font-mono text-xs font-bold text-[#0B1A2D] dark:text-white break-all">
                              {dom.hostname}
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1">
                              <span className={dStatus.className}>{dStatus.label}</span>
                              <span className={HQ_BADGE_NEUTRAL}>
                                {dom.sslActive ? 'SSL activo' : 'SSL pendiente'}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="space-y-2.5">
                <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white px-1">
                  Facturas SaaS ({tenantInvoices.length})
                </h2>
                {tenantInvoices.length === 0 ? (
                  <div className={`${HQ_CARD_CLASS} p-4 text-xs text-[#64748B] dark:text-slate-400`}>
                    Sin facturas emitidas para esta entidad.
                  </div>
                ) : (
                  <div className={HQ_DIVIDER_LIST_CLASS}>
                    {tenantInvoices.map((inv) => (
                      <button
                        key={inv.id}
                        type="button"
                        onClick={() => navigate({ name: 'invoice_detail', id: inv.id })}
                        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]/60 transition cursor-pointer"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-extrabold text-[#0B1A2D] dark:text-white">
                              {inv.number}
                            </span>
                            <span
                              className={
                                inv.status === 'paid' ? HQ_BADGE_SUCCESS : HQ_BADGE_WARNING
                              }
                            >
                              {inv.status === 'paid' ? 'Cobrada' : inv.status === 'pending' ? 'Pendiente' : 'Fallida'}
                            </span>
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums">
                            {inv.issueDate} · {formatCurrency(inv.total)}
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        );
      }

      case 'tenant_edit': {
        const tenant = tenants.find((t) => t.id === route.id);
        if (!tenant) {
          return (
            <div className="space-y-4 max-w-xl mx-auto text-center py-10">
              <h1 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white">
                Club no encontrado
              </h1>
              <button
                type="button"
                onClick={() => navigate({ name: 'tenants' })}
                className={HQ_BTN_PRIMARY}
              >
                Volver a clubes
              </button>
            </div>
          );
        }
        return (
          <TenantFormPage
            mode="edit"
            initialTenant={tenant}
            plans={plans}
            onBack={() => goBackFrom(route)}
            onSave={(values) => {
              triggerDemoToast(
                'Cambios registrados',
                `Datos de "${values.name}" actualizados en la vista previa (sin escritura en servidor).`,
                'info'
              );
              goBackFrom(route);
            }}
          />
        );
      }

      /* ======================================================================
         3. FACTURACIÓN SAAS (LIST, FILTERS, DETAIL)
         ====================================================================== */
      case 'billing': {
        const filteredTotal = filteredInvoices.reduce((sum, inv) => sum + inv.total, 0);
        const stripeCount = filteredInvoices.filter((i) => i.paymentGateway === 'stripe').length;
        const sepaCount = filteredInvoices.filter((i) => i.paymentGateway === 'sepa_b2b').length;

        return (
          <div className="space-y-5">
            <HqCollapsibleTitle
              eyebrow={`${saasInvoices.length} facturas SaaS`}
              title="Facturación"
              badge={
                <span className={HQ_BADGE_SUCCESS}>
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Veri*factu activo</span>
                </span>
              }
            />

            <HqKPIStrip
              items={[
                {
                  id: 'total',
                  label: 'Total listado',
                  value: formatCurrency(filteredTotal),
                  hint: `${filteredInvoices.length} factura${filteredInvoices.length === 1 ? '' : 's'}`,
                  icon: DollarSign,
                },
                {
                  id: 'stripe',
                  label: 'Canal Stripe',
                  value: stripeCount,
                  hint: 'Tarjeta recurrente',
                  icon: CreditCard,
                },
                {
                  id: 'sepa',
                  label: 'Canal SEPA B2B',
                  value: sepaCount,
                  hint: 'Adeudo directo',
                  icon: Landmark,
                },
              ]}
            />

            <HqSearchFilterRow
              searchValue={billingSearch}
              onSearchChange={setBillingSearch}
              placeholder="Buscar por factura, club o NIF..."
              onOpenFilters={() => navigate({ name: 'billing_filters' })}
              activeFiltersCount={billingActiveFilters}
            />

            {billingActiveFilters > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {billingStatusFilter !== 'all' && (
                  <span className={HQ_BADGE_NEUTRAL}>
                    Cobro: {billingStatusFilter === 'paid' ? 'Cobradas' : billingStatusFilter === 'pending' ? 'Pendientes' : 'Fallidas'}
                  </span>
                )}
                {billingGatewayFilter !== 'all' && (
                  <span className={HQ_BADGE_NEUTRAL}>
                    Pasarela: {billingGatewayFilter === 'stripe' ? 'Stripe' : 'SEPA B2B'}
                  </span>
                )}
                {billingVerifactuFilter !== 'all' && (
                  <span className={HQ_BADGE_NEUTRAL}>
                    Veri*factu: {billingVerifactuFilter === 'synced' ? 'Sincronizado' : 'Pendiente'}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setBillingStatusFilter('all');
                    setBillingGatewayFilter('all');
                    setBillingVerifactuFilter('all');
                  }}
                  className="text-xs font-bold text-[#64748B] dark:text-slate-300 hover:underline cursor-pointer"
                >
                  Limpiar filtros
                </button>
              </div>
            )}

            {filteredInvoices.length === 0 ? (
              <div className={`${HQ_CARD_CLASS} p-8 text-center space-y-3`}>
                <p className="text-sm font-semibold text-[#0B1A2D] dark:text-white">
                  No se encontraron facturas con estos filtros.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBillingSearch('');
                    setBillingStatusFilter('all');
                    setBillingGatewayFilter('all');
                    setBillingVerifactuFilter('all');
                  }}
                  className={HQ_BTN_SECONDARY}
                >
                  Limpiar filtros
                </button>
              </div>
            ) : (
              <div className={HQ_DIVIDER_LIST_CLASS}>
                {filteredInvoices.map((inv) => (
                  <button
                    key={inv.id}
                    type="button"
                    onClick={() => navigate({ name: 'invoice_detail', id: inv.id })}
                    className="w-full px-4 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]/60 transition cursor-pointer"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-xs font-extrabold text-[#0B1A2D] dark:text-white">
                          {inv.number}
                        </span>
                        <span
                          className={
                            inv.status === 'paid'
                              ? HQ_BADGE_SUCCESS
                              : inv.status === 'pending'
                                ? HQ_BADGE_WARNING
                                : HQ_BADGE_DANGER
                          }
                        >
                          {inv.status === 'paid'
                            ? 'Cobrada'
                            : inv.status === 'pending'
                              ? 'Pendiente'
                              : 'Fallida'}
                        </span>
                        <span
                          className={
                            inv.verifactu_status === 'synced' ? HQ_BADGE_NEUTRAL : HQ_BADGE_WARNING
                          }
                        >
                          {inv.verifactu_status === 'synced' ? 'AEAT OK' : 'AEAT pendiente'}
                        </span>
                      </div>
                      <div className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-white break-words">
                        {inv.tenantName}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-slate-400">
                        {inv.issueDate} · {inv.paymentGateway === 'stripe' ? 'Stripe' : 'SEPA B2B'} · {inv.planId.toUpperCase()}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[14px] font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                        {formatCurrency(inv.total)}
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#64748B]" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      }

      case 'billing_filters':
        return (
          <BillingFiltersPage
            statusFilter={billingStatusFilter}
            gatewayFilter={billingGatewayFilter}
            verifactuFilter={billingVerifactuFilter}
            onBack={() => goBackFrom(route)}
            onApply={(status, gateway, verifactu) => {
              setBillingStatusFilter(status);
              setBillingGatewayFilter(gateway);
              setBillingVerifactuFilter(verifactu);
              goBackFrom(route);
            }}
          />
        );

      case 'invoice_detail': {
        const invoice = saasInvoices.find((i) => i.id === route.id);
        if (!invoice) {
          return (
            <div className="space-y-4 max-w-xl mx-auto text-center py-10">
              <h1 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white">
                Factura no encontrada
              </h1>
              <button
                type="button"
                onClick={() => navigate({ name: 'billing' })}
                className={HQ_BTN_PRIMARY}
              >
                Volver a facturación
              </button>
            </div>
          );
        }

        const isSynced = invoice.verifactu_status === 'synced';
        const statusBadge = (
          <span
            className={
              invoice.status === 'paid'
                ? HQ_BADGE_SUCCESS
                : invoice.status === 'pending'
                  ? HQ_BADGE_WARNING
                  : HQ_BADGE_DANGER
            }
          >
            {invoice.status === 'paid'
              ? 'Cobrada'
              : invoice.status === 'pending'
                ? 'Pendiente'
                : 'Fallida'}
          </span>
        );

        const actions: HqDetailAction[] = isSynced
          ? [
              {
                id: 'download',
                label: 'Descargar PDF',
                icon: Download,
                variant: 'primary',
                onClick: () =>
                  triggerDemoToast(
                    'Descarga iniciada',
                    `Factura ${invoice.number} emitida para ${invoice.tenantName}.`,
                    'success'
                  ),
              },
            ]
          : [
              {
                id: 'sync_aeat',
                label: 'Sincronizar AEAT',
                icon: RefreshCw,
                variant: 'primary',
                onClick: () => syncSaasInvoiceVerifactu(invoice.id),
              },
            ];

        const menuItems: HqDetailMenuItem[] = [
          ...(!isSynced
            ? [
                {
                  id: 'download',
                  label: 'Descargar PDF',
                  icon: Download,
                  onClick: () =>
                    triggerDemoToast(
                      'Descarga iniciada',
                      `Factura ${invoice.number} emitida para ${invoice.tenantName}.`,
                      'success'
                    ),
                },
              ]
            : []),
          {
            id: 'resend',
            label: 'Reenviar recibo',
            icon: Send,
            onClick: () =>
              triggerDemoToast(
                'Recibo reenviado',
                `Copia de ${invoice.number} enviada a ${invoice.tenantName}.`,
                'info'
              ),
          },
          {
            id: 'tenant',
            label: 'Ver club',
            icon: Building2,
            dividerBefore: true,
            onClick: () => navigate({ name: 'tenant_detail', id: invoice.tenantId }),
          },
        ];

        return (
          <div className="space-y-6 max-w-4xl mx-auto">
            <HqDetailHeader
              title={invoice.number}
              icon={Receipt}
              onBack={() => goBackFrom(route)}
              stickyBadge={statusBadge}
              primaryMeta={
                <>
                  {statusBadge}
                  <span>·</span>
                  <span className="tabular-nums">{formatCurrency(invoice.total)}</span>
                </>
              }
              secondaryMeta={
                <>
                  <span>{invoice.tenantName}</span>
                  <span>·</span>
                  <span>Emisión: {invoice.issueDate}</span>
                </>
              }
              actions={actions}
              menuItems={menuItems}
            />

            <div className="space-y-5 text-left">
              <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Desglose económico">
                <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                  <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                    Desglose
                  </h2>
                </div>
                <HqInfoRow label="Base imponible" value={formatCurrency(invoice.amount)} />
                <HqInfoRow label="IVA" value={formatCurrency(invoice.taxAmount)} />
                <HqInfoRow label="Total factura" value={formatCurrency(invoice.total)} />
                <HqInfoRow
                  label="Periodo"
                  value={invoice.billingPeriod === 'monthly' ? 'Mensual' : 'Anual'}
                />
                <HqInfoRow label="Plan" value={invoice.planId.toUpperCase()} mono />
              </section>

              <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Datos fiscales">
                <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                  <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                    Datos fiscales
                  </h2>
                </div>
                <HqInfoRow label="Cliente" value={invoice.tenantName} />
                <HqInfoRow label="NIF / CIF" value={invoice.customerNif} mono />
                <HqInfoRow label="Dirección" value={invoice.customerAddress} />
                <HqInfoRow label="Fecha de emisión" value={invoice.issueDate} />
                <HqInfoRow label="Fecha de vencimiento" value={invoice.dueDate} />
              </section>

              <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Cobro y Veri*factu">
                <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                  <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                    Cobro y Veri*factu
                  </h2>
                </div>
                <HqInfoRow
                  label="Pasarela"
                  value={invoice.paymentGateway === 'stripe' ? 'Stripe Card' : 'SEPA B2B Direct'}
                />
                <HqInfoRow
                  label="Estado Veri*factu"
                  value={
                    <span className={isSynced ? HQ_BADGE_SUCCESS : HQ_BADGE_WARNING}>
                      {isSynced ? 'Sincronizado con AEAT' : 'Pendiente de sincronización'}
                    </span>
                  }
                />
              </section>
            </div>
          </div>
        );
      }

      /* ======================================================================
         4. PLANES (READ-ONLY LIST, DETAIL, EDIT FORM)
         ====================================================================== */
      case 'plans':
        return (
          <div className="space-y-5">
            <HqCollapsibleTitle
              eyebrow={`${plans.length} planes en catálogo`}
              title="Planes"
            />

            <div className={HQ_DIVIDER_LIST_CLASS}>
              {plans.map((p) => {
                const subCount = tenants.filter((t) => t.planId === p.id).length;
                const planMrr = subCount * p.priceMonthly;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => navigate({ name: 'plan_detail', id: p.id })}
                    className="w-full px-4 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]/60 transition cursor-pointer"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
                          {p.name}
                        </span>
                        <span className={HQ_BADGE_NEUTRAL}>{p.id.toUpperCase()}</span>
                        {p.badge && <span className={HQ_BADGE_SUCCESS}>{p.badge}</span>}
                      </div>
                      <p className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                        Máx. {p.maxCourts} pistas · {subCount} club{subCount === 1 ? '' : 'es'} · MRR {formatCurrency(planMrr)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                        {formatCurrency(p.priceMonthly)}/mes
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#64748B]" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'plan_detail': {
        const plan = plans.find((p) => p.id === route.id);
        if (!plan) {
          return (
            <div className="space-y-4 max-w-xl mx-auto text-center py-10">
              <h1 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white">
                Plan no encontrado
              </h1>
              <button
                type="button"
                onClick={() => navigate({ name: 'plans' })}
                className={HQ_BTN_PRIMARY}
              >
                Volver a planes
              </button>
            </div>
          );
        }

        const planTenants = tenants.filter((t) => t.planId === plan.id);
        const planMrr = planTenants.length * plan.priceMonthly;

        const modules = [
          { label: 'Web pública multipágina', enabled: plan.hasPublicWeb },
          { label: 'Dominio propio SSL', enabled: plan.hasCustomDomain },
          { label: 'Academia y escuela', enabled: plan.hasAcademy },
          { label: 'Torneos y ligas', enabled: plan.hasTournaments },
          { label: 'Tienda online', enabled: plan.hasStore },
          { label: 'Agente IA', enabled: plan.hasAiAgent },
          { label: 'Pistas inteligentes IoT', enabled: plan.hasSmartCourtAutomation },
          { label: 'Módulo TPV', enabled: plan.hasPosModule },
        ];

        return (
          <div className="space-y-6 max-w-4xl mx-auto">
            <HqDetailHeader
              title={plan.name}
              icon={CreditCard}
              onBack={() => goBackFrom(route)}
              stickyBadge={<span className={HQ_BADGE_NEUTRAL}>{plan.id.toUpperCase()}</span>}
              primaryMeta={
                <>
                  <span className="tabular-nums font-extrabold">
                    {formatCurrency(plan.priceMonthly)}/mes
                  </span>
                  <span>·</span>
                  <span className="tabular-nums">{formatCurrency(plan.priceYearly)}/año</span>
                </>
              }
              secondaryMeta={
                <>
                  <span>{planTenants.length} club{planTenants.length === 1 ? '' : 'es'}</span>
                  <span>·</span>
                  <span>MRR {formatCurrency(planMrr)}</span>
                </>
              }
              actions={[
                {
                  id: 'edit',
                  label: 'Editar',
                  icon: Pencil,
                  variant: 'primary',
                  onClick: () => navigate({ name: 'plan_edit', id: plan.id }),
                },
              ]}
            />

            <div className="space-y-5 text-left">
              <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Tarifas y límites">
                <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                  <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                    Tarifas y límites
                  </h2>
                </div>
                <HqInfoRow label="Descripción" value={plan.description} />
                <HqInfoRow label="Precio mensual" value={formatCurrency(plan.priceMonthly)} />
                <HqInfoRow label="Precio anual" value={formatCurrency(plan.priceYearly)} />
                <HqInfoRow label="Límite de pistas" value={plan.maxCourts} />
                <HqInfoRow label="Límite de usuarios" value={plan.maxUsers} />
                <HqInfoRow label="Almacenamiento" value={`${plan.storageLimitMb} MB`} />
              </section>

              <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Módulos incluidos">
                <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                  <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                    Módulos incluidos
                  </h2>
                </div>
                {modules.map((mod) => (
                  <HqInfoRow
                    key={mod.label}
                    label={mod.label}
                    value={
                      <span className={mod.enabled ? HQ_BADGE_SUCCESS : HQ_BADGE_NEUTRAL}>
                        {mod.enabled ? 'Incluido' : 'No incluido'}
                      </span>
                    }
                  />
                ))}
              </section>

              <section className="space-y-2.5">
                <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white px-1">
                  Clubes en este plan ({planTenants.length})
                </h2>
                {planTenants.length === 0 ? (
                  <div className={`${HQ_CARD_CLASS} p-4 text-xs text-[#64748B] dark:text-slate-400`}>
                    Ningún club utiliza este plan actualmente.
                  </div>
                ) : (
                  <div className={HQ_DIVIDER_LIST_CLASS}>
                    {planTenants.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => navigate({ name: 'tenant_detail', id: t.id })}
                        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]/60 transition cursor-pointer"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-[14px] font-bold text-[#0B1A2D] dark:text-white break-words">
                            {t.name}
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400">
                            {t.city}
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        );
      }

      case 'plan_edit': {
        const plan = plans.find((p) => p.id === route.id);
        if (!plan) {
          return (
            <div className="space-y-4 max-w-xl mx-auto text-center py-10">
              <h1 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white">
                Plan no encontrado
              </h1>
              <button
                type="button"
                onClick={() => navigate({ name: 'plans' })}
                className={HQ_BTN_PRIMARY}
              >
                Volver a planes
              </button>
            </div>
          );
        }
        return (
          <PlanEditFormPage
            plan={plan}
            onBack={() => goBackFrom(route)}
            onSave={(patch) => {
              updatePlan(plan.id, patch);
              triggerDemoToast(
                'Plan actualizado',
                `Cambios aplicados en el plan ${plan.name}.`,
                'success'
              );
              goBackFrom(route);
            }}
          />
        );
      }

      /* ======================================================================
         5. DOMINIOS (LIST, FILTERS, DETAIL)
         ====================================================================== */
      case 'domains': {
        const pendingCount = allDomains.length - sslActiveDomainsCount;
        return (
          <div className="space-y-5">
            <HqCollapsibleTitle
              eyebrow={`${allDomains.length} dominios registrados`}
              title="Dominios"
            />

            <HqKPIStrip
              items={[
                {
                  id: 'total',
                  label: 'Total',
                  value: allDomains.length,
                  icon: Globe,
                },
                {
                  id: 'active',
                  label: 'SSL activos',
                  value: sslActiveDomainsCount,
                  icon: CheckCircle2,
                },
                {
                  id: 'pending',
                  label: 'SSL pendientes',
                  value: pendingCount,
                  icon: Clock,
                },
              ]}
            />

            <HqSearchFilterRow
              searchValue={domainSearch}
              onSearchChange={setDomainSearch}
              placeholder="Buscar por hostname o club..."
              onOpenFilters={() => navigate({ name: 'domains_filters' })}
              activeFiltersCount={domainsActiveFilters}
            />

            {domainsActiveFilters > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {domainSslFilter !== 'all' && (
                  <span className={HQ_BADGE_NEUTRAL}>
                    SSL: {domainSslFilter === 'active' ? 'Activo' : 'Pendiente'}
                  </span>
                )}
                {domainTypeFilter !== 'all' && (
                  <span className={HQ_BADGE_NEUTRAL}>
                    Tipo: {domainTypeFilter === 'custom' ? 'Propio' : 'Subdominio'}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setDomainSslFilter('all');
                    setDomainTypeFilter('all');
                  }}
                  className="text-xs font-bold text-[#64748B] dark:text-slate-300 hover:underline cursor-pointer"
                >
                  Limpiar filtros
                </button>
              </div>
            )}

            {filteredDomains.length === 0 ? (
              <div className={`${HQ_CARD_CLASS} p-8 text-center space-y-3`}>
                <p className="text-sm font-semibold text-[#0B1A2D] dark:text-white">
                  No se encontraron dominios con estos filtros.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDomainSearch('');
                    setDomainSslFilter('all');
                    setDomainTypeFilter('all');
                  }}
                  className={HQ_BTN_SECONDARY}
                >
                  Limpiar filtros
                </button>
              </div>
            ) : (
              <div className={HQ_DIVIDER_LIST_CLASS}>
                {filteredDomains.map(({ domain, tenant }) => {
                  const st = domainStatusLabel(domain.status);
                  return (
                    <button
                      key={domain.id}
                      type="button"
                      onClick={() => navigate({ name: 'domain_detail', id: domain.id })}
                      className="w-full px-4 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]/60 transition cursor-pointer"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="font-mono text-[13.5px] font-bold text-[#0B1A2D] dark:text-white break-all">
                          {domain.hostname}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={st.className}>{st.label}</span>
                          <span className={domain.sslActive ? HQ_BADGE_SUCCESS : HQ_BADGE_WARNING}>
                            {domain.sslActive ? 'SSL activo' : 'SSL pendiente'}
                          </span>
                          <span className={HQ_BADGE_NEUTRAL}>
                            {domain.isCustom ? 'Propio' : 'Subdominio'}
                          </span>
                        </div>
                        <div className="text-xs text-[#64748B] dark:text-slate-400">
                          {tenant.name}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      }

      case 'domains_filters':
        return (
          <DomainFiltersPage
            sslFilter={domainSslFilter}
            typeFilter={domainTypeFilter}
            onBack={() => goBackFrom(route)}
            onApply={(ssl, type) => {
              setDomainSslFilter(ssl);
              setDomainTypeFilter(type);
              goBackFrom(route);
            }}
          />
        );

      case 'domain_detail': {
        const entry = allDomains.find((item) => item.domain.id === route.id);
        if (!entry) {
          return (
            <div className="space-y-4 max-w-xl mx-auto text-center py-10">
              <h1 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white">
                Dominio no encontrado
              </h1>
              <button
                type="button"
                onClick={() => navigate({ name: 'domains' })}
                className={HQ_BTN_PRIMARY}
              >
                Volver a dominios
              </button>
            </div>
          );
        }

        const { domain, tenant } = entry;
        const st = domainStatusLabel(domain.status);
        return (
          <div className="space-y-6 max-w-4xl mx-auto">
            <HqDetailHeader
              title={domain.hostname}
              icon={Globe}
              onBack={() => goBackFrom(route)}
              stickyBadge={<span className={st.className}>{st.label}</span>}
              primaryMeta={
                <>
                  <span className={st.className}>{st.label}</span>
                  <span>·</span>
                  <span>{domain.sslActive ? 'SSL activo' : 'SSL pendiente'}</span>
                </>
              }
              secondaryMeta={
                <>
                  <span>{tenant.name}</span>
                  <span>·</span>
                  <span>{domain.isCustom ? 'Dominio propio' : 'Subdominio Setmio'}</span>
                </>
              }
              actions={[
                {
                  id: 'tenant',
                  label: 'Ver club',
                  icon: Building2,
                  variant: 'primary',
                  onClick: () => navigate({ name: 'tenant_detail', id: tenant.id }),
                },
              ]}
              menuItems={[
                {
                  id: 'copy',
                  label: 'Copiar hostname',
                  icon: Copy,
                  onClick: () => handleCopy(domain.hostname, 'Hostname'),
                },
                {
                  id: 'open',
                  label: 'Abrir en pestaña',
                  icon: ExternalLink,
                  href: `https://${domain.hostname}`,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                },
              ]}
            />

            <div className="space-y-5 text-left">
              <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Estado DNS y SSL">
                <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                  <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                    Estado DNS y SSL
                  </h2>
                </div>
                <HqInfoRow label="Entidad" value={tenant.name} />
                <HqInfoRow label="Principal" value={domain.isPrimary ? 'Sí' : 'No'} />
                <HqInfoRow label="Tipo" value={domain.isCustom ? 'Dominio propio' : 'Subdominio'} />
                <HqInfoRow label="SSL" value={domain.sslActive ? 'Activo' : 'Pendiente'} />
                <HqInfoRow label="Verificado" value={domain.dnsVerifiedAt || 'No verificado'} />
              </section>

              <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Registro DNS esperado">
                <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                  <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                    Registro DNS esperado
                  </h2>
                </div>
                <HqInfoRow label="Tipo" value={domain.dnsExpected.type} mono />
                <HqInfoRow label="Nombre" value={domain.dnsExpected.name} mono />
                <HqInfoRow label="Valor" value={domain.dnsExpected.value} mono />
                <HqInfoRow label="TTL" value={`${domain.dnsExpected.ttl}s`} mono />
              </section>
            </div>
          </div>
        );
      }

      /* ======================================================================
         6. AUDITORÍA (LIST, FILTERS, DETAIL)
         ====================================================================== */
      case 'audit': {
        const uniqueActors = new Set(auditLogs.map((l) => l.actor)).size;
        return (
          <div className="space-y-5">
            <HqCollapsibleTitle
              eyebrow={`${auditLogs.length} registros`}
              title="Auditoría"
            />

            <HqKPIStrip
              items={[
                { id: 'logs', label: 'Registros', value: auditLogs.length, icon: FileText },
                { id: 'actors', label: 'Actores', value: uniqueActors, icon: ShieldCheck },
                { id: 'roles', label: 'Roles', value: uniqueAuditRoles.length, icon: Clock },
              ]}
            />

            <HqSearchFilterRow
              searchValue={auditSearch}
              onSearchChange={setAuditSearch}
              placeholder="Buscar por acción, actor o detalle..."
              onOpenFilters={() => navigate({ name: 'audit_filters' })}
              activeFiltersCount={auditActiveFilters}
            />

            {auditActiveFilters > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className={HQ_BADGE_NEUTRAL}>Rol: {auditRoleFilter}</span>
                <button
                  type="button"
                  onClick={() => setAuditRoleFilter('all')}
                  className="text-xs font-bold text-[#64748B] dark:text-slate-300 hover:underline cursor-pointer"
                >
                  Limpiar filtros
                </button>
              </div>
            )}

            {filteredAuditLogs.length === 0 ? (
              <div className={`${HQ_CARD_CLASS} p-8 text-center space-y-3`}>
                <p className="text-sm font-semibold text-[#0B1A2D] dark:text-white">
                  No hay eventos que coincidan con tu filtro.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setAuditSearch('');
                    setAuditRoleFilter('all');
                  }}
                  className={HQ_BTN_SECONDARY}
                >
                  Limpiar filtros
                </button>
              </div>
            ) : (
              <div className={HQ_DIVIDER_LIST_CLASS}>
                {filteredAuditLogs.map((log) => (
                  <button
                    key={log.id}
                    type="button"
                    onClick={() => navigate({ name: 'audit_detail', id: log.id })}
                    className="w-full px-4 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]/60 transition cursor-pointer"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[14px] font-bold text-[#0B1A2D] dark:text-white break-words">
                          {log.action}
                        </span>
                        <span className={HQ_BADGE_NEUTRAL}>{log.role}</span>
                      </div>
                      <p className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                        {log.actor} · {log.timestamp}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      }

      case 'audit_filters':
        return (
          <AuditFiltersPage
            roleFilter={auditRoleFilter}
            roles={uniqueAuditRoles}
            onBack={() => goBackFrom(route)}
            onApply={(role) => {
              setAuditRoleFilter(role);
              goBackFrom(route);
            }}
          />
        );

      case 'audit_detail': {
        const log = auditLogs.find((l) => l.id === route.id);
        if (!log) {
          return (
            <div className="space-y-4 max-w-xl mx-auto text-center py-10">
              <h1 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white">
                Evento no encontrado
              </h1>
              <button
                type="button"
                onClick={() => navigate({ name: 'audit' })}
                className={HQ_BTN_PRIMARY}
              >
                Volver a auditoría
              </button>
            </div>
          );
        }

        return (
          <div className="space-y-6 max-w-4xl mx-auto">
            <HqDetailHeader
              title={log.action}
              icon={Clock}
              onBack={() => goBackFrom(route)}
              stickyBadge={<span className={HQ_BADGE_NEUTRAL}>{log.role}</span>}
              primaryMeta={
                <>
                  <span className={HQ_BADGE_NEUTRAL}>{log.role}</span>
                  <span>·</span>
                  <span>{log.actor}</span>
                </>
              }
              secondaryMeta={<span>{log.timestamp}</span>}
              actions={[
                {
                  id: 'back',
                  label: 'Volver a lista',
                  icon: FileText,
                  variant: 'secondary',
                  onClick: () => goBackFrom(route),
                },
              ]}
            />

            <div className="space-y-5 text-left">
              <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Metadatos del evento">
                <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                  <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                    Metadatos
                  </h2>
                </div>
                <HqInfoRow label="ID" value={log.id} mono />
                <HqInfoRow label="Actor" value={log.actor} />
                <HqInfoRow label="Rol" value={log.role} />
                <HqInfoRow label="Objetivo" value={log.target} />
                <HqInfoRow label="Fecha y hora" value={log.timestamp} mono />
                {log.venueName && <HqInfoRow label="Sede" value={log.venueName} />}
              </section>

              <section className={`${HQ_CARD_CLASS} p-5 space-y-2`}>
                <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                  Detalle
                </h2>
                <p className="text-sm leading-relaxed text-[#64748B] dark:text-slate-300 break-words">
                  {log.details}
                </p>
              </section>
            </div>
          </div>
        );
      }

      /* ======================================================================
         7. EDITAR INICIO (READ-ONLY FIRST + DEDICATED EDIT FORM PAGE)
         ====================================================================== */
      case 'home_editor': {
        const channels = homeContent.platformSection?.aiAgent?.channels || [];
        return (
          <div className="space-y-6">
            <HqCollapsibleTitle
              eyebrow="CMS · Web pública Setmio"
              title="Editar Inicio"
              rightSlot={
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePreviewPublicHome}
                    className={HQ_BTN_SECONDARY}
                  >
                    <Eye className="w-4 h-4" />
                    <span>Ver Inicio</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'home_editor_edit' })}
                    className={HQ_BTN_PRIMARY}
                  >
                    <Pencil className="w-4 h-4" />
                    <span>Editar</span>
                  </button>
                </div>
              }
            />

            <HqKPIStrip
              items={[
                { id: 'texts', label: 'Textos configurados', value: homeStats.textCount, icon: FileText },
                { id: 'images', label: 'Imágenes asignadas', value: homeStats.imageCount, icon: Layers },
                {
                  id: 'channels',
                  label: 'Canales IA activos',
                  value: `${homeStats.activeChannels}/${homeStats.totalChannels}`,
                  icon: Activity,
                },
              ]}
            />

            <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Portada Hero">
              <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                  Portada principal (Hero)
                </h2>
              </div>
              <HqInfoRow label="Título (H1)" value={homeContent.hero.title} />
              <HqInfoRow label="Subtítulo" value={homeContent.hero.subtitle} />
              <HqInfoRow label="Botón principal" value={homeContent.hero.primaryCta} />
              <HqInfoRow label="Botón secundario" value={homeContent.hero.secondaryCta} />
              <HqInfoRow label="Imagen" value={homeContent.hero.imageUrl || 'No definida'} mono />
              <HqInfoRow label="Vídeo" value={homeStats.hasVideo ? 'Configurado' : 'Sin vídeo'} />
              <HqInfoRow
                label="Transición inicial"
                value={homeContent.introBrand.enabled ? 'Activada' : 'Desactivada'}
              />
            </section>

            <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Secciones principales">
              <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                  Bloques editoriales
                </h2>
              </div>
              <HqInfoRow label="Sección plataforma" value={homeContent.platformSection.title} />
              <HqInfoRow label="Módulos Setmio Pro" value={homeContent.proSection.modules.length} />
              <HqInfoRow label="Perfiles Setmio Pro" value={homeContent.proSection.roles.length} />
              <HqInfoRow label="Puntos Setmio Player" value={homeContent.playerSection.points.length} />
              <HqInfoRow label="Correo de contacto" value={homeContent.ctaSection.contactEmail} />
            </section>

            <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Canales del Agente IA">
              <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                  Canales del Agente IA
                </h2>
              </div>
              {channels.map((ch) => (
                <HqInfoRow
                  key={ch.id}
                  label={ch.name}
                  value={
                    <span className={ch.enabled ? HQ_BADGE_SUCCESS : HQ_BADGE_NEUTRAL}>
                      {ch.enabled ? 'Activo' : 'Inactivo'}
                    </span>
                  }
                />
              ))}
            </section>
          </div>
        );
      }

      case 'home_editor_edit':
        return (
          <div className="space-y-5 pb-32 max-w-4xl mx-auto">
            <HqFormHeader
              eyebrow="CMS · Web pública Setmio"
              title="Editar Inicio"
              onBack={() => goBackFrom(route)}
              rightSlot={
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      resetHomeContent();
                      setHomeContent(loadHomeContent());
                      triggerDemoToast(
                        'Inicio restaurado',
                        'Se han restablecido los contenidos originales.',
                        'info'
                      );
                      goBackFrom(route);
                    }}
                    className="min-h-[44px] px-3.5 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Restaurar</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePreviewPublicHome}
                    className="min-h-[44px] px-3.5 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Ver Inicio</span>
                  </button>
                </div>
              }
            />

            <HomeContentEditor
              formId="hq-home-editor-form"
              hideToolbar
              onSaved={(title, desc, type) => {
                setHomeContent(loadHomeContent());
                triggerDemoToast(title, desc, type);
                if (type === 'success') {
                  goBackFrom(route);
                }
              }}
              onPreviewHome={handlePreviewPublicHome}
            />

            <HqFormFooter
              formId="hq-home-editor-form"
              onCancel={() => goBackFrom(route)}
              cancelLabel="Cancelar"
              submitLabel="Guardar cambios"
            />
          </div>
        );
    }
  };

  return (
    <HqShellProvider routeKey={rKey} pageArchetype={pageArchetype}>
      <HqShell
        activeSection={activeSection}
        onNavigate={(next) => navigate(next)}
        onOpenActiveClubAdmin={handleOpenActiveClubAdmin}
        onOpenPlayerMode={handleOpenPlayerMode}
        onOpenPublicWeb={handlePreviewPublicHome}
        onLogout={logoutOrExitDemo}
        adminEmail={adminEmail}
      >
        {renderContent()}
      </HqShell>
    </HqShellProvider>
  );
};

/* ============================================================================
   SUB-PAGE FILTER & FORM COMPONENTS
   ============================================================================ */

const TenantFiltersPage: React.FC<{
  planFilter: 'all' | PlanTier;
  statusFilter: 'all' | Tenant['status'];
  plans: Plan[];
  onBack: () => void;
  onApply: (plan: 'all' | PlanTier, status: 'all' | Tenant['status']) => void;
}> = ({ planFilter, statusFilter, plans, onBack, onApply }) => {
  const [plan, setPlan] = useState<'all' | PlanTier>(planFilter);
  const [status, setStatus] = useState<'all' | Tenant['status']>(statusFilter);

  return (
    <HqFilterFormPage
      eyebrow="Clubes"
      onBack={onBack}
      onApply={() => onApply(plan, status)}
      onClear={() => onApply('all', 'all')}
    >
      <HqFilterOptionGrid
        label="Plan"
        value={plan}
        onChange={setPlan}
        options={[
          { value: 'all', label: 'Todos los planes' },
          ...plans.map((p) => ({ value: p.id, label: p.name })),
        ]}
      />
      <HqFilterOptionGrid
        label="Estado"
        value={status}
        onChange={setStatus}
        options={[
          { value: 'all', label: 'Todos' },
          { value: 'active', label: 'Activo' },
          { value: 'trial', label: 'En prueba' },
          { value: 'suspended', label: 'Suspendido' },
        ]}
      />
    </HqFilterFormPage>
  );
};

const TenantFormPage: React.FC<{
  mode: 'create' | 'edit';
  initialTenant?: Tenant;
  plans: Plan[];
  onBack: () => void;
  onSave: (values: { name: string; city: string; planId: PlanTier; contactEmail: string }) => void;
}> = ({ mode, initialTenant, plans, onBack, onSave }) => {
  const [name, setName] = useState(initialTenant?.name || '');
  const [city, setCity] = useState(initialTenant?.city || '');
  const [planId, setPlanId] = useState<PlanTier>(initialTenant?.planId || 'pro');
  const [contactEmail, setContactEmail] = useState(initialTenant?.contactEmail || '');
  const formId = 'hq-tenant-form';

  return (
    <div className="space-y-5 pb-32 max-w-3xl mx-auto">
      <HqFormHeader
        eyebrow="Clubes"
        title={mode === 'create' ? 'Nuevo club' : 'Editar club'}
        onBack={onBack}
      />

      <form
        id={formId}
        onSubmit={(e) => {
          e.preventDefault();
          onSave({ name: name.trim(), city: city.trim(), planId, contactEmail: contactEmail.trim() });
        }}
        className="space-y-5"
      >
        <section className={HQ_FORM_SECTION_CLASS}>
          <h2 className={HQ_FORM_SECTION_TITLE_CLASS}>Datos básicos</h2>

          <div>
            <label htmlFor="hq-tenant-name" className={HQ_FORM_LABEL_CLASS}>
              Nombre comercial
            </label>
            <input
              id="hq-tenant-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Club Pádel Vigo"
              className={HQ_INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="hq-tenant-city" className={HQ_FORM_LABEL_CLASS}>
              Ciudad
            </label>
            <input
              id="hq-tenant-city"
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Ej. Vigo, Galicia"
              className={HQ_INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="hq-tenant-email" className={HQ_FORM_LABEL_CLASS}>
              Correo de contacto
            </label>
            <input
              id="hq-tenant-email"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="contacto@club.com"
              className={HQ_INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="hq-tenant-plan" className={HQ_FORM_LABEL_CLASS}>
              Plan de suscripción
            </label>
            <select
              id="hq-tenant-plan"
              value={planId}
              onChange={(e) => setPlanId(e.target.value as PlanTier)}
              className={HQ_INPUT_CLASS}
            >
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({formatCurrency(p.priceMonthly)}/mes)
                </option>
              ))}
            </select>
            <p className={`${HQ_FORM_HELPER_CLASS} mt-1.5`}>
              En este entorno de demostración los cambios de entidad no se escriben en base de datos.
            </p>
          </div>
        </section>
      </form>

      <HqFormFooter
        formId={formId}
        onCancel={onBack}
        submitLabel={mode === 'create' ? 'Crear club' : 'Guardar cambios'}
      />
    </div>
  );
};

const BillingFiltersPage: React.FC<{
  statusFilter: 'all' | 'paid' | 'pending' | 'failed';
  gatewayFilter: 'all' | 'stripe' | 'sepa_b2b';
  verifactuFilter: 'all' | 'synced' | 'pending';
  onBack: () => void;
  onApply: (
    status: 'all' | 'paid' | 'pending' | 'failed',
    gateway: 'all' | 'stripe' | 'sepa_b2b',
    verifactu: 'all' | 'synced' | 'pending'
  ) => void;
}> = ({ statusFilter, gatewayFilter, verifactuFilter, onBack, onApply }) => {
  const [status, setStatus] = useState(statusFilter);
  const [gateway, setGateway] = useState(gatewayFilter);
  const [verifactu, setVerifactu] = useState(verifactuFilter);

  return (
    <HqFilterFormPage
      eyebrow="Facturación"
      onBack={onBack}
      onApply={() => onApply(status, gateway, verifactu)}
      onClear={() => onApply('all', 'all', 'all')}
    >
      <HqFilterOptionGrid
        label="Estado de cobro"
        value={status}
        onChange={setStatus}
        options={[
          { value: 'all', label: 'Todas' },
          { value: 'paid', label: 'Cobradas' },
          { value: 'pending', label: 'Pendientes' },
          { value: 'failed', label: 'Fallidas' },
        ]}
      />
      <HqFilterOptionGrid
        label="Pasarela"
        value={gateway}
        onChange={setGateway}
        options={[
          { value: 'all', label: 'Todas' },
          { value: 'stripe', label: 'Stripe' },
          { value: 'sepa_b2b', label: 'SEPA B2B' },
        ]}
      />
      <HqFilterOptionGrid
        label="Veri*factu"
        value={verifactu}
        onChange={setVerifactu}
        options={[
          { value: 'all', label: 'Todos' },
          { value: 'synced', label: 'Sincronizado' },
          { value: 'pending', label: 'Pendiente' },
        ]}
      />
    </HqFilterFormPage>
  );
};

const PlanEditFormPage: React.FC<{
  plan: Plan;
  onBack: () => void;
  onSave: (patch: Partial<Plan>) => void;
}> = ({ plan, onBack, onSave }) => {
  const [name, setName] = useState(plan.name);
  const [description, setDescription] = useState(plan.description);
  const [priceMonthly, setPriceMonthly] = useState(String(plan.priceMonthly));
  const [priceYearly, setPriceYearly] = useState(String(plan.priceYearly));
  const [maxCourts, setMaxCourts] = useState(String(plan.maxCourts));
  const [maxUsers, setMaxUsers] = useState(String(plan.maxUsers));
  const [storageLimitMb, setStorageLimitMb] = useState(String(plan.storageLimitMb));
  const [hasPublicWeb, setHasPublicWeb] = useState(plan.hasPublicWeb);
  const [hasCustomDomain, setHasCustomDomain] = useState(plan.hasCustomDomain);
  const [hasAcademy, setHasAcademy] = useState(plan.hasAcademy);
  const [hasTournaments, setHasTournaments] = useState(plan.hasTournaments);
  const [hasStore, setHasStore] = useState(plan.hasStore);
  const [hasAiAgent, setHasAiAgent] = useState(plan.hasAiAgent);
  const [hasSmartCourtAutomation, setHasSmartCourtAutomation] = useState(
    plan.hasSmartCourtAutomation
  );
  const [hasPosModule, setHasPosModule] = useState(plan.hasPosModule);
  const formId = 'hq-plan-edit-form';

  const toggles = [
    { id: 'pub', label: 'Web pública multipágina', checked: hasPublicWeb, set: setHasPublicWeb },
    { id: 'dom', label: 'Dominio propio SSL', checked: hasCustomDomain, set: setHasCustomDomain },
    { id: 'aca', label: 'Academia y escuela', checked: hasAcademy, set: setHasAcademy },
    { id: 'tor', label: 'Torneos y ligas', checked: hasTournaments, set: setHasTournaments },
    { id: 'sto', label: 'Tienda online', checked: hasStore, set: setHasStore },
    { id: 'ai', label: 'Agente IA', checked: hasAiAgent, set: setHasAiAgent },
    {
      id: 'iot',
      label: 'Pistas inteligentes IoT',
      checked: hasSmartCourtAutomation,
      set: setHasSmartCourtAutomation,
    },
    { id: 'pos', label: 'Módulo TPV', checked: hasPosModule, set: setHasPosModule },
  ];

  return (
    <div className="space-y-5 pb-32 max-w-3xl mx-auto">
      <HqFormHeader eyebrow="Planes" title={`Editar ${plan.name}`} onBack={onBack} />

      <form
        id={formId}
        onSubmit={(e) => {
          e.preventDefault();
          onSave({
            name: name.trim() || plan.name,
            description: description.trim(),
            priceMonthly: Math.max(0, parseFloat(priceMonthly) || 0),
            priceYearly: Math.max(0, parseFloat(priceYearly) || 0),
            maxCourts: Math.max(1, parseInt(maxCourts, 10) || 1),
            maxUsers: Math.max(1, parseInt(maxUsers, 10) || 1),
            storageLimitMb: Math.max(100, parseInt(storageLimitMb, 10) || 100),
            hasPublicWeb,
            hasCustomDomain,
            hasAcademy,
            hasTournaments,
            hasStore,
            hasAiAgent,
            hasSmartCourtAutomation,
            hasPosModule,
          });
        }}
        className="space-y-5"
      >
        <section className={HQ_FORM_SECTION_CLASS}>
          <h2 className={HQ_FORM_SECTION_TITLE_CLASS}>Identidad y tarifas</h2>

          <div>
            <label htmlFor="hq-plan-name" className={HQ_FORM_LABEL_CLASS}>
              Nombre del plan
            </label>
            <input
              id="hq-plan-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={HQ_INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="hq-plan-desc" className={HQ_FORM_LABEL_CLASS}>
              Descripción
            </label>
            <textarea
              id="hq-plan-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={HQ_INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="hq-plan-monthly" className={HQ_FORM_LABEL_CLASS}>
                Precio mensual (€)
              </label>
              <input
                id="hq-plan-monthly"
                type="number"
                step="0.01"
                min="0"
                value={priceMonthly}
                onChange={(e) => setPriceMonthly(e.target.value)}
                className={HQ_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="hq-plan-yearly" className={HQ_FORM_LABEL_CLASS}>
                Precio anual (€)
              </label>
              <input
                id="hq-plan-yearly"
                type="number"
                step="0.01"
                min="0"
                value={priceYearly}
                onChange={(e) => setPriceYearly(e.target.value)}
                className={HQ_INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="hq-plan-courts" className={HQ_FORM_LABEL_CLASS}>
                Máx. pistas
              </label>
              <input
                id="hq-plan-courts"
                type="number"
                min="1"
                value={maxCourts}
                onChange={(e) => setMaxCourts(e.target.value)}
                className={HQ_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="hq-plan-users" className={HQ_FORM_LABEL_CLASS}>
                Máx. usuarios
              </label>
              <input
                id="hq-plan-users"
                type="number"
                min="1"
                value={maxUsers}
                onChange={(e) => setMaxUsers(e.target.value)}
                className={HQ_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="hq-plan-storage" className={HQ_FORM_LABEL_CLASS}>
                Almacenamiento (MB)
              </label>
              <input
                id="hq-plan-storage"
                type="number"
                min="100"
                value={storageLimitMb}
                onChange={(e) => setStorageLimitMb(e.target.value)}
                className={HQ_INPUT_CLASS}
              />
            </div>
          </div>
        </section>

        <section className={HQ_FORM_SECTION_CLASS}>
          <h2 className={HQ_FORM_SECTION_TITLE_CLASS}>Módulos incluidos</h2>
          <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
            {toggles.map((t) => (
              <label
                key={t.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 cursor-pointer"
              >
                <span className="text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-100">
                  {t.label}
                </span>
                <input
                  type="checkbox"
                  checked={t.checked}
                  onChange={(e) => t.set(e.target.checked)}
                  className="w-4 h-4 accent-[#0B1A2D] dark:accent-[#B7F229] cursor-pointer"
                />
              </label>
            ))}
          </div>
        </section>
      </form>

      <HqFormFooter formId={formId} onCancel={onBack} submitLabel="Guardar cambios" />
    </div>
  );
};

const DomainFiltersPage: React.FC<{
  sslFilter: 'all' | 'active' | 'pending';
  typeFilter: 'all' | 'custom' | 'subdomain';
  onBack: () => void;
  onApply: (ssl: 'all' | 'active' | 'pending', type: 'all' | 'custom' | 'subdomain') => void;
}> = ({ sslFilter, typeFilter, onBack, onApply }) => {
  const [ssl, setSsl] = useState(sslFilter);
  const [type, setType] = useState(typeFilter);

  return (
    <HqFilterFormPage
      eyebrow="Dominios"
      onBack={onBack}
      onApply={() => onApply(ssl, type)}
      onClear={() => onApply('all', 'all')}
    >
      <HqFilterOptionGrid
        label="Certificado SSL"
        value={ssl}
        onChange={setSsl}
        options={[
          { value: 'all', label: 'Todos' },
          { value: 'active', label: 'SSL activo' },
          { value: 'pending', label: 'SSL pendiente' },
        ]}
      />
      <HqFilterOptionGrid
        label="Tipo de dominio"
        value={type}
        onChange={setType}
        options={[
          { value: 'all', label: 'Todos' },
          { value: 'custom', label: 'Dominio propio' },
          { value: 'subdomain', label: 'Subdominio' },
        ]}
      />
    </HqFilterFormPage>
  );
};

const AuditFiltersPage: React.FC<{
  roleFilter: string;
  roles: string[];
  onBack: () => void;
  onApply: (role: string) => void;
}> = ({ roleFilter, roles, onBack, onApply }) => {
  const [role, setRole] = useState(roleFilter);

  return (
    <HqFilterFormPage
      eyebrow="Auditoría"
      onBack={onBack}
      onApply={() => onApply(role)}
      onClear={() => onApply('all')}
    >
      <HqFilterOptionGrid
        label="Rol"
        value={role}
        onChange={setRole}
        options={[
          { value: 'all', label: 'Todos los roles' },
          ...roles.map((r) => ({ value: r, label: r })),
        ]}
      />
    </HqFilterFormPage>
  );
};

export default SuperadminHQ;
