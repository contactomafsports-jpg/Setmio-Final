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
  Film,
  Globe,
  History,
  Landmark,
  Layers,
  Pencil,
  Plus,
  Receipt,
  RefreshCw,
  Repeat,
  RotateCcw,
  Save,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../lib/supabase';
import { AuditLogItem, Plan, PlanTier, Tenant, TenantDomain } from '../../types/database';
import { HomeContent, loadHomeContent } from '../../content/home';
import { PublicLanguageCode } from '../../lib/publicEsAr';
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
  HqSwitchRow,
  useHqScrollReset,
} from './HqUI';
import { HqShell } from './HqShell';
import { HomeContentEditor } from './HomeContentEditor';
import {
  HOME_CMS_LANGUAGE_OPTIONS,
  HomeCmsState,
  countCustomizedLanguages,
  discardHomeCmsDraft,
  getHomeContentForMode,
  getHomeLanguageName,
  getLanguageBadgeState,
  isRtlLanguage,
  loadHomeCmsState,
  publishHomeCms,
  restoreHomeCmsLanguage,
} from './homeCmsStore';
import {
  HomeCmsHistoryPage,
  HomeCmsHistoryRow,
  HomeCmsLanguageStrip,
  HomeCmsPreviewPage,
  HomeHeroPreviewCard,
} from './HomeCmsViews';
import {
  HqAiChannelConfig,
  HqAiChannelId,
  HqAiConnectionStatus,
  formatAiConnectionStatus,
  formatAiTone,
  loadHqAiChannels,
  resetHqAiChannel,
  saveHqAiChannel,
} from './hqAiAgentStore';
import {
  HqAiAgentDetailPage,
  HqAiAgentEditPage,
  HqAiAgentFiltersPage,
  HqAiAgentListPage,
} from './HqAiAgentViews';
import {
  HqIncidentSeverity,
  HqIncidentStatus,
  HqUserRoleCode,
  HqUserStatus,
  buildHqPlatformIncidents,
  buildHqPlatformUsers,
  consumeHqViewContext,
  formatIncidentStatus,
  loadHqIncidentStatusOverrides,
  saveHqIncidentStatusOverride,
  saveHqViewContext,
} from './hqOpsStore';
import {
  HqIncidentDetailPage,
  HqIncidentsFiltersPage,
  HqIncidentsListPage,
  HqUserDetailPage,
  HqUsersFiltersPage,
  HqUsersListPage,
  HqViewSwitchSheet,
} from './HqOpsViews';
import {
  appendHqAuditLog,
  buildHqSubscriptions,
  formatAuditCategory,
  formatAuditRole,
  formatCount,
  formatCountryName,
  formatInvoiceGateway,
  formatPlanName,
  formatPlanTierLabel,
  formatSpanishDate,
  formatSpanishDateShort,
  formatSpanishDateTime,
  formatTenantType,
  getHqClientTaxId,
  getHqPlans,
  HqSubscriptionStatus,
  loadHqAuditLogs,
  partitionHqDomains,
  resolveHqInvoices,
} from './hqData';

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
  if (status === 'suspended') return { label: 'Suspendido', className: HQ_BADGE_DANGER };
  return { label: 'Pendiente', className: HQ_BADGE_WARNING };
}

function subscriptionStatusBadge(status: HqSubscriptionStatus) {
  if (status === 'active') return { label: 'Activa', className: HQ_BADGE_SUCCESS };
  if (status === 'suspended') return { label: 'Suspendida', className: HQ_BADGE_DANGER };
  return { label: 'Pendiente', className: HQ_BADGE_WARNING };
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
    currentTenant,
    plans,
    courts,
    updatePlan,
    switchTenant,
    setCurrentView,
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
  const [domainScopeFilter, setDomainScopeFilter] = useState<'all' | 'primary' | 'www_alias'>('all');

  const [subSearch, setSubSearch] = useState('');
  const [subPlanFilter, setSubPlanFilter] = useState<'all' | PlanTier>('all');
  const [subStatusFilter, setSubStatusFilter] = useState<'all' | HqSubscriptionStatus>('all');

  const [auditSearch, setAuditSearch] = useState('');
  const [auditRoleFilter, setAuditRoleFilter] = useState<string>('all');

  /* --- Normalized paid plans only (no Free plan, 'Setmio Club' for clubs) --- */
  const hqPlans = useMemo(() => getHqPlans(plans), [plans]);

  /* --- Platform-only HQ audit logs (never club-internal IoT events) --- */
  const [hqAuditLogs, setHqAuditLogs] = useState<AuditLogItem[]>(() =>
    loadHqAuditLogs(tenants, getHqPlans(plans), saasInvoices)
  );
  const recordHqAudit = useCallback(
    (entry: Omit<AuditLogItem, 'id' | 'timestamp'>) => {
      setHqAuditLogs((prev) => appendHqAuditLog(prev, entry));
    },
    []
  );

  /* --- Platform AI Agent channel configurations (honest connection state, localStorage) --- */
  const [aiChannels, setAiChannels] = useState<HqAiChannelConfig[]>(() => loadHqAiChannels());
  const [aiSearch, setAiSearch] = useState('');
  const [aiEnabledFilter, setAiEnabledFilter] = useState<'all' | 'enabled' | 'disabled'>('all');
  const [aiConnectionFilter, setAiConnectionFilter] = useState<'all' | HqAiConnectionStatus>('all');

  /* --- Platform Users, Incidents & View Switch Context --- */
  const [usersSearch, setUsersSearch] = useState('');
  const [usersRoleFilter, setUsersRoleFilter] = useState<'all' | HqUserRoleCode>('all');
  const [usersStatusFilter, setUsersStatusFilter] = useState<'all' | HqUserStatus>('all');

  const [incidentsSearch, setIncidentsSearch] = useState('');
  const [incidentsStatusFilter, setIncidentsStatusFilter] = useState<'all' | HqIncidentStatus>('all');
  const [incidentsSeverityFilter, setIncidentsSeverityFilter] = useState<'all' | HqIncidentSeverity>('all');
  const [incidentOverrides, setIncidentOverrides] = useState<Record<string, HqIncidentStatus>>(() =>
    loadHqIncidentStatusOverrides()
  );

  const [viewSwitchMode, setViewSwitchMode] = useState<'club_admin' | 'player_mode' | null>(null);

  /* --- Home content & multi-language CMS snapshot --- */
  const [homeContent, setHomeContent] = useState<HomeContent>(() => loadHomeContent());
  const [homeCmsState, setHomeCmsState] = useState<HomeCmsState>(() => loadHomeCmsState());
  const [homeLanguage, setHomeLanguage] = useState<PublicLanguageCode>('es');
  const homeDraftTriggerRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    if (
      route.name === 'overview' ||
      route.name === 'home_editor' ||
      route.name === 'home_editor_preview' ||
      route.name === 'home_editor_history' ||
      route.name === 'ai_agent' ||
      route.name === 'ai_agent_detail' ||
      route.name === 'ai_agent_edit'
    ) {
      setHomeContent(loadHomeContent());
      setHomeCmsState(loadHomeCmsState());
      setAiChannels(loadHqAiChannels());
    }
  }, [route.name]);

  /* --- Scroll reset on route change --- */
  const rKey = routeKeyOf(route);
  useHqScrollReset(rKey);

  /* --- Strictly Derived Aggregations --- */
  const resolvedInvoices = useMemo(
    () => resolveHqInvoices(saasInvoices, tenants, hqPlans),
    [saasInvoices, tenants, hqPlans]
  );

  const subscriptions = useMemo(
    () => buildHqSubscriptions(tenants, hqPlans, resolvedInvoices),
    [tenants, hqPlans, resolvedInvoices]
  );

  const filteredSubscriptions = useMemo(() => {
    const q = subSearch.trim().toLowerCase();
    return subscriptions.filter((sub) => {
      if (subPlanFilter !== 'all' && sub.planId !== subPlanFilter) return false;
      if (subStatusFilter !== 'all' && sub.status !== subStatusFilter) return false;
      if (!q) return true;
      return (
        sub.tenantName.toLowerCase().includes(q) ||
        sub.planName.toLowerCase().includes(q) ||
        sub.city.toLowerCase().includes(q) ||
        formatTenantType(sub.tenantType).toLowerCase().includes(q)
      );
    });
  }, [subscriptions, subSearch, subPlanFilter, subStatusFilter]);

  const subsActiveFilters =
    (subPlanFilter !== 'all' ? 1 : 0) + (subStatusFilter !== 'all' ? 1 : 0);

  const totalMRR = useMemo(
    () =>
      tenants.reduce((acc, t) => {
        const p = hqPlans.find((plan) => plan.id === t.planId);
        return acc + (p?.priceMonthly || 0);
      }, 0),
    [tenants, hqPlans]
  );

  const activeTenantsCount = useMemo(
    () => tenants.filter((t) => t.status === 'active').length,
    [tenants]
  );

  const domainPartition = useMemo(() => partitionHqDomains(tenants), [tenants]);
  const allDomains = domainPartition.all;
  const primaryDomains = domainPartition.primary;
  const wwwAliasDomains = domainPartition.wwwAliases;
  const sslActivePrimaryCount = domainPartition.sslActivePrimary.length;

  const courtsTenantCount = useMemo(
    () => new Set(courts.map((c) => c.tenantId)).size,
    [courts]
  );

  const uniqueAuditRoles = useMemo(
    () => Array.from(new Set(hqAuditLogs.map((l) => l.role).filter(Boolean))).sort(),
    [hqAuditLogs]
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
    return resolvedInvoices.filter((inv) => {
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
  }, [resolvedInvoices, billingSearch, billingStatusFilter, billingGatewayFilter, billingVerifactuFilter]);

  const billingActiveFilters =
    (billingStatusFilter !== 'all' ? 1 : 0) +
    (billingGatewayFilter !== 'all' ? 1 : 0) +
    (billingVerifactuFilter !== 'all' ? 1 : 0);

  const filteredDomains = useMemo(() => {
    const q = domainSearch.trim().toLowerCase();
    return allDomains.filter(({ domain, tenant, isWwwAlias, rootHostname }) => {
      if (domainSslFilter === 'active' && !domain.sslActive) return false;
      if (domainSslFilter === 'pending' && domain.sslActive) return false;
      if (domainTypeFilter === 'custom' && !domain.isCustom) return false;
      if (domainTypeFilter === 'subdomain' && domain.isCustom) return false;
      if (domainScopeFilter === 'primary' && isWwwAlias) return false;
      if (domainScopeFilter === 'www_alias' && !isWwwAlias) return false;
      if (!q) return true;
      return (
        domain.hostname.toLowerCase().includes(q) ||
        (rootHostname || '').toLowerCase().includes(q) ||
        tenant.name.toLowerCase().includes(q) ||
        tenant.slug.toLowerCase().includes(q)
      );
    });
  }, [allDomains, domainSearch, domainSslFilter, domainTypeFilter, domainScopeFilter]);

  const domainsActiveFilters =
    (domainSslFilter !== 'all' ? 1 : 0) +
    (domainTypeFilter !== 'all' ? 1 : 0) +
    (domainScopeFilter !== 'all' ? 1 : 0);

  const filteredAuditLogs = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    return hqAuditLogs.filter((log) => {
      if (auditRoleFilter !== 'all' && log.role !== auditRoleFilter) return false;
      if (!q) return true;
      return (
        log.action.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q) ||
        log.actor.toLowerCase().includes(q) ||
        log.target.toLowerCase().includes(q) ||
        formatAuditRole(log.role).toLowerCase().includes(q)
      );
    });
  }, [hqAuditLogs, auditSearch, auditRoleFilter]);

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
      const target = tenants.find((t) => t.id === tenantId) || currentTenant;
      recordHqAudit({
        actor: currentUser.email || ALLOWED_SUPERADMIN_EMAIL,
        role: 'SUPERADMIN',
        action: 'Acceso a Panel club activo',
        target: target.name,
        details: `Entrada desde Setmio HQ al panel de gestión de ${target.name} (${formatTenantType(target.type)}).`,
      });
      saveHqViewContext({
        mode: 'club_admin',
        tenantId: target.id,
        tenantName: target.name,
      });
      switchTenant(target.id);
      triggerDemoToast(
        `Viendo ${target.name}`,
        'Para volver a superadministrador, abre /superadmin o usa el menú de cuenta.',
        'info'
      );
      setCurrentView('admin');
    },
    [tenants, currentTenant, recordHqAudit, currentUser.email, switchTenant, triggerDemoToast, setCurrentView]
  );

  const handleOpenActiveClubAdmin = useCallback(() => {
    setViewSwitchMode('club_admin');
  }, []);

  const handleOpenPlayerMode = useCallback(() => {
    setViewSwitchMode('player_mode');
  }, []);

  const handleConfirmViewSwitch = useCallback(
    (target: Tenant, mode: 'club_admin' | 'player_mode') => {
      const label = mode === 'club_admin' ? 'Panel club activo' : 'Modo jugador';
      recordHqAudit({
        actor: currentUser.email || ALLOWED_SUPERADMIN_EMAIL,
        role: 'SUPERADMIN',
        action: `Acceso a ${label}`,
        target: target.name,
        details: `Cambio de vista desde Setmio HQ hacia ${label} de ${target.name} (${formatTenantType(target.type)}).`,
      });
      saveHqViewContext({
        mode,
        tenantId: target.id,
        tenantName: target.name,
      });
      switchTenant(target.id);
      setViewSwitchMode(null);
      triggerDemoToast(
        `${label} · ${target.name}`,
        'Para volver a superadministrador, abre /superadmin o usa el selector de cuenta.',
        'info'
      );
      if (mode === 'player_mode') {
        switchUserRole('PLAYER');
        setCurrentView('player');
      } else {
        setCurrentView('admin');
      }
    },
    [recordHqAudit, currentUser.email, switchTenant, switchUserRole, triggerDemoToast, setCurrentView]
  );

  /* --- Derived Platform Users & Incidents --- */
  const hqUsers = useMemo(
    () =>
      buildHqPlatformUsers({
        adminEmail: currentUser.email || ALLOWED_SUPERADMIN_EMAIL,
        tenants,
        auditLogs: hqAuditLogs,
        plans: hqPlans,
      }),
    [currentUser.email, tenants, hqAuditLogs, hqPlans]
  );

  const hqIncidents = useMemo(
    () =>
      buildHqPlatformIncidents({
        tenants,
        resolvedInvoices,
        aiChannels,
        statusOverrides: incidentOverrides,
      }),
    [tenants, resolvedInvoices, aiChannels, incidentOverrides]
  );

  const openIncidentsCount = useMemo(
    () => hqIncidents.filter((inc) => inc.status !== 'resolved').length,
    [hqIncidents]
  );

  /* --- Log return to Setmio HQ when coming back from Panel club activo / Modo jugador --- */
  const returnLoggedRef = useRef(false);
  useEffect(() => {
    if (returnLoggedRef.current) return;
    if (!sessionConfirmed) return;
    const prevCtx = consumeHqViewContext();
    if (!prevCtx) return;
    returnLoggedRef.current = true;
    const fromLabel = prevCtx.mode === 'player_mode' ? 'Modo jugador' : 'Panel club activo';
    recordHqAudit({
      actor: currentUser.email || ALLOWED_SUPERADMIN_EMAIL,
      role: 'SUPERADMIN',
      action: 'Regreso a Setmio HQ',
      target: prevCtx.tenantName,
      details: `Retorno al panel de superadministrador tras revisar ${fromLabel} de ${prevCtx.tenantName}.`,
    });
    triggerDemoToast(
      'De vuelta en Setmio HQ',
      `Se ha registrado el regreso desde ${fromLabel} (${prevCtx.tenantName}) en Auditoría.`,
      'info'
    );
  }, [sessionConfirmed, currentUser.email, recordHqAudit, triggerDemoToast]);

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
        const pendingInvoicesList = resolvedInvoices.filter(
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
                  <span>Ver clientes</span>
                </button>
              }
            />

            <HqKPIStrip
              items={[
                {
                  id: 'mrr',
                  label: 'MRR mensual',
                  value: formatCurrency(totalMRR),
                  hint:
                    activeTenantsCount === tenants.length
                      ? formatCount(activeTenantsCount, 'suscripción activa', 'suscripciones activas')
                      : `${activeTenantsCount} activas de ${tenants.length}`,
                  icon: DollarSign,
                  onClick: () => navigate({ name: 'billing' }),
                },
                {
                  id: 'tenants',
                  label: 'Clientes',
                  value: tenants.length,
                  hint: `${activeTenantsCount} en estado activo`,
                  icon: Building2,
                  onClick: () => navigate({ name: 'tenants' }),
                },
                {
                  id: 'courts',
                  label: 'Pistas registradas',
                  value: courts.length,
                  hint:
                    courtsTenantCount > 0
                      ? `En ${formatCount(courtsTenantCount, 'cliente', 'clientes')}`
                      : 'Sin pistas',
                  icon: Activity,
                },
                {
                  id: 'domains',
                  label: 'Dominios SSL',
                  value: `${sslActivePrimaryCount}/${primaryDomains.length}`,
                  hint:
                    wwwAliasDomains.length > 0
                      ? `+${formatCount(wwwAliasDomains.length, 'alias www', 'alias www')}`
                      : formatCount(primaryDomains.length, 'dominio principal', 'dominios principales'),
                  icon: Globe,
                  onClick: () => navigate({ name: 'domains' }),
                },
              ]}
            />

            <div className="grid grid-cols-1 xl:grid-cols-[1.35fr_.65fr] gap-5 items-start">
              {/* Red de clientes */}
              <section className="space-y-3" aria-labelledby="hq-overview-clients-title">
                <div className="flex items-center justify-between gap-2 px-1">
                  <h2
                    id="hq-overview-clients-title"
                    className="text-[16px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight"
                  >
                    Red de clientes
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
                    No hay clientes registrados todavía.
                  </div>
                ) : (
                  <div className={HQ_DIVIDER_LIST_CLASS}>
                    {tenants.map((t) => {
                      const plan = hqPlans.find((p) => p.id === t.planId);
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
                                {t.region ? `, ${t.region}` : ''} · {plan ? `${plan.name} (${formatCurrency(plan.priceMonthly)}/mes)` : formatPlanName(t.planId, hqPlans)}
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
         2. CLIENTES (LIST, FILTERS, NEW, DETAIL, EDIT)
         ====================================================================== */
      case 'tenants':
        return (
          <div className="space-y-5">
            <HqCollapsibleTitle
              eyebrow={formatCount(tenants.length, 'cliente registrado', 'clientes registrados')}
              title="Clientes"
              rightSlot={
                <button
                  type="button"
                  onClick={() => navigate({ name: 'tenant_new' })}
                  className={HQ_BTN_PRIMARY}
                >
                  <Plus className="w-4 h-4" />
                  <span>Nuevo cliente</span>
                </button>
              }
            />

            <HqSearchFilterRow
              searchValue={tenantSearch}
              onSearchChange={setTenantSearch}
              placeholder="Buscar cliente o ciudad..."
              onOpenFilters={() => navigate({ name: 'tenants_filters' })}
              activeFiltersCount={tenantsActiveFilters}
            />

            {tenantsActiveFilters > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {tenantPlanFilter !== 'all' && (
                  <span className={HQ_BADGE_NEUTRAL}>
                    Plan: {formatPlanName(tenantPlanFilter, hqPlans)}
                  </span>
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
                  No hay clientes que coincidan con tu búsqueda.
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
                  const tCourts = courts.filter((c) => c.tenantId === t.id).length;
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
                            <span className={HQ_BADGE_NEUTRAL}>{formatPlanName(t.planId, hqPlans)}</span>
                            <span className={status.className}>{status.label}</span>
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                            {formatTenantType(t.type)} · {t.city}
                            {tCourts > 0 ? ` · ${formatCount(tCourts, 'pista', 'pistas')}` : ''} · {primaryDomain?.hostname || `${t.slug}.setmio.com`}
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
            plans={hqPlans}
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
            plans={hqPlans}
            onBack={() => goBackFrom(route)}
            onSave={(values) => {
              triggerDemoToast(
                'Nuevo cliente registrado',
                `Cliente "${values.name}" preparado con plan ${formatPlanName(values.planId, hqPlans)} en modo demostración.`,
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
                Cliente no encontrado
              </h1>
              <p className="text-sm text-[#64748B] dark:text-slate-400">
                El cliente solicitado no existe en la lista actual.
              </p>
              <button
                type="button"
                onClick={() => navigate({ name: 'tenants' })}
                className={HQ_BTN_PRIMARY}
              >
                Volver a clientes
              </button>
            </div>
          );
        }

        const plan = hqPlans.find((p) => p.id === tenant.planId);
        const status = tenantStatusBadge(tenant.status);
        const tenantInvoices = resolvedInvoices.filter((inv) => inv.tenantId === tenant.id);
        const tenantCourts = courts.filter((c) => c.tenantId === tenant.id);
        const tenantTaxId = getHqClientTaxId(tenant, resolvedInvoices);
        const tenantDomainEntries = allDomains.filter((item) => item.tenant.id === tenant.id);
        const tenantPrimaryCount = tenantDomainEntries.filter((d) => !d.isWwwAlias).length;
        const tenantAliasCount = tenantDomainEntries.filter((d) => d.isWwwAlias).length;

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
              triggerDemoToast('Estado verificado', `Cliente ${tenant.name} operativo.`, 'info'),
          },
          {
            id: 'subscription',
            label: 'Ver suscripción',
            icon: Repeat,
            dividerBefore: true,
            onClick: () => navigate({ name: 'subscription_detail', id: tenant.id }),
          },
          {
            id: 'billing',
            label: 'Ver facturación',
            icon: Receipt,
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
                  <span>{formatPlanName(tenant.planId, hqPlans)}</span>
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
              <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Resumen del cliente">
                <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                  <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                    Información general
                  </h2>
                </div>
                <HqInfoRow label="Nombre corto" value={tenant.shortName} />
                <HqInfoRow label="Dirección web" value={`${tenant.slug}.setmio.com`} />
                <HqInfoRow label="Tipo" value={formatTenantType(tenant.type)} />
                <HqInfoRow label="Plan" value={formatPlanName(tenant.planId, hqPlans)} />
                <HqInfoRow
                  label="País y región"
                  value={`${formatCountryName(tenant.country)}${tenant.region ? ` · ${tenant.region}` : ''}`}
                />
                <HqInfoRow label="Dirección" value={tenant.address || 'No indicada'} />
                <HqInfoRow label="Pistas registradas" value={tenantCourts.length} />
                <HqInfoRow label="NIF / CIF" value={tenantTaxId || 'No registrado'} />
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
                  Dominios ({formatCount(tenantPrimaryCount, 'principal', 'principales')}
                  {tenantAliasCount > 0 ? ` + ${tenantAliasCount} alias www` : ''})
                </h2>
                {tenantDomainEntries.length === 0 ? (
                  <div className={`${HQ_CARD_CLASS} p-4 text-xs text-[#64748B] dark:text-slate-400`}>
                    Este cliente no tiene dominios configurados.
                  </div>
                ) : (
                  <div className={HQ_DIVIDER_LIST_CLASS}>
                    {tenantDomainEntries.map(({ domain: dom, isWwwAlias, rootHostname }) => {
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
                              {isWwwAlias && (
                                <span className={HQ_BADGE_NEUTRAL}>Alias www</span>
                              )}
                            </div>
                            {isWwwAlias && rootHostname && (
                              <div className="text-[11.5px] text-[#64748B] dark:text-slate-400 mt-1">
                                Redirige a {rootHostname}
                              </div>
                            )}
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
                    Sin facturas emitidas para este cliente.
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
                            {formatSpanishDateShort(inv.issueDate)} · {formatCurrency(inv.total)}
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
                Cliente no encontrado
              </h1>
              <button
                type="button"
                onClick={() => navigate({ name: 'tenants' })}
                className={HQ_BTN_PRIMARY}
              >
                Volver a clientes
              </button>
            </div>
          );
        }
        return (
          <TenantFormPage
            mode="edit"
            initialTenant={tenant}
            plans={hqPlans}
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
        const filteredBase = filteredInvoices.reduce((sum, inv) => sum + inv.amount, 0);
        const pendingAttentionCount = filteredInvoices.filter(
          (i) => i.status !== 'paid' || i.verifactu_status !== 'synced'
        ).length;
        const invoicedClientsCount = new Set(resolvedInvoices.map((i) => i.tenantId)).size;

        return (
          <div className="space-y-5">
            <HqCollapsibleTitle
              eyebrow={formatCount(resolvedInvoices.length, 'factura SaaS', 'facturas SaaS')}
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
                  label: 'Total c/IVA',
                  value: formatCurrency(filteredTotal),
                  hint: `Base ${formatCurrency(filteredBase)}`,
                  icon: DollarSign,
                },
                {
                  id: 'pending',
                  label: 'Pendientes',
                  value: pendingAttentionCount,
                  hint: 'Cobro o AEAT',
                  icon: Clock,
                },
                {
                  id: 'clients',
                  label: 'Facturados',
                  value: `${invoicedClientsCount}/${tenants.length}`,
                  hint: 'Clientes con factura',
                  icon: Landmark,
                },
              ]}
            />

            <HqSearchFilterRow
              searchValue={billingSearch}
              onSearchChange={setBillingSearch}
              placeholder="Buscar factura o cliente..."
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
                        {formatSpanishDateShort(inv.issueDate)} · {formatInvoiceGateway(inv.paymentGateway, true)} · {formatPlanName(inv.planId, hqPlans)}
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
        const invoice = resolvedInvoices.find((i) => i.id === route.id);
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
                onClick: () => {
                  syncSaasInvoiceVerifactu(invoice.id);
                  recordHqAudit({
                    actor: adminEmail,
                    role: 'SUPERADMIN',
                    action: 'Sincronización Veri*factu lanzada',
                    target: `${invoice.number} · ${invoice.tenantName}`,
                    details: `Envío manual de la factura SaaS ${invoice.number} (${formatCurrency(invoice.total)}) a AEAT.`,
                  });
                },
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
            label: 'Ver cliente',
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
                  <span>Emisión: {formatSpanishDateShort(invoice.issueDate)}</span>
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
                <HqInfoRow label="IVA (21 %)" value={formatCurrency(invoice.taxAmount)} />
                <HqInfoRow label="Total factura" value={formatCurrency(invoice.total)} />
                <HqInfoRow
                  label="Periodo"
                  value={invoice.billingPeriod === 'monthly' ? 'Mensual' : 'Anual'}
                />
                <HqInfoRow label="Plan" value={formatPlanName(invoice.planId, hqPlans)} />
              </section>

              <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Datos fiscales">
                <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                  <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                    Datos fiscales
                  </h2>
                </div>
                <HqInfoRow label="Cliente" value={invoice.tenantName} />
                <HqInfoRow label="NIF / CIF" value={invoice.customerNif || 'No registrado'} />
                <HqInfoRow label="Dirección" value={invoice.customerAddress || 'No indicada'} />
                <HqInfoRow label="Fecha de emisión" value={formatSpanishDate(invoice.issueDate)} />
                <HqInfoRow label="Fecha de vencimiento" value={formatSpanishDate(invoice.dueDate)} />
              </section>

              <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Cobro y Veri*factu">
                <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                  <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                    Cobro y Veri*factu
                  </h2>
                </div>
                <HqInfoRow
                  label="Pasarela"
                  value={formatInvoiceGateway(invoice.paymentGateway)}
                />
                <HqInfoRow
                  label="Estado Veri*factu"
                  value={
                    <span className={isSynced ? HQ_BADGE_SUCCESS : HQ_BADGE_WARNING}>
                      {isSynced ? 'Sincronizada con AEAT' : 'Pendiente de sincronización'}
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
              eyebrow={`${formatCount(hqPlans.length, 'plan de suscripción', 'planes de suscripción')}`}
              title="Planes"
            />

            <div className={HQ_DIVIDER_LIST_CLASS}>
              {hqPlans.map((p) => {
                const planTenants = tenants.filter((t) => t.planId === p.id);
                const subCount = planTenants.length;
                const tenantIdSet = new Set(planTenants.map((t) => t.id));
                const planCourtsCount = courts.filter((c) => tenantIdSet.has(c.tenantId)).length;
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
                        <span className={HQ_BADGE_NEUTRAL}>{formatPlanTierLabel(p.id)}</span>
                        {p.badge && <span className={HQ_BADGE_SUCCESS}>{p.badge}</span>}
                      </div>
                      <p className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                        {formatCount(subCount, 'cliente', 'clientes')} · {formatCount(planCourtsCount, 'pista', 'pistas')} (Máx. {formatCount(p.maxCourts, 'pista', 'pistas')}) · MRR {formatCurrency(planMrr)}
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
        const plan = hqPlans.find((p) => p.id === route.id);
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
        const planTenantIds = new Set(planTenants.map((t) => t.id));
        const planCourtsCount = courts.filter((c) => planTenantIds.has(c.tenantId)).length;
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
              stickyBadge={<span className={HQ_BADGE_NEUTRAL}>{formatPlanTierLabel(plan.id)}</span>}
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
                  <span>{formatCount(planTenants.length, 'cliente', 'clientes')}</span>
                  <span>·</span>
                  <span>{formatCount(planCourtsCount, 'pista', 'pistas')}</span>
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
                <HqInfoRow
                  label="Límite de pistas"
                  value={`Máx. ${formatCount(plan.maxCourts, 'pista', 'pistas')}`}
                />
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
                  Clientes en este plan ({planTenants.length})
                </h2>
                {planTenants.length === 0 ? (
                  <div className={`${HQ_CARD_CLASS} p-4 text-xs text-[#64748B] dark:text-slate-400`}>
                    Ningún cliente utiliza este plan actualmente.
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
        const plan = hqPlans.find((p) => p.id === route.id);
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
              recordHqAudit({
                actor: adminEmail,
                role: 'SUPERADMIN',
                action: 'Plan de plataforma actualizado',
                target: patch.name || plan.name,
                details: `Tarifa mensual ${formatCurrency(patch.priceMonthly ?? plan.priceMonthly)} · Máx. ${formatCount(patch.maxCourts ?? plan.maxCourts, 'pista', 'pistas')}.`,
              });
              triggerDemoToast(
                'Plan actualizado',
                `Cambios aplicados en el plan ${patch.name || plan.name}.`,
                'success'
              );
              goBackFrom(route);
            }}
          />
        );
      }

      /* ======================================================================
         4B. SUSCRIPCIONES (SEPARATE FROM FACTURAS · IN MÁS & SIDEBAR)
         ====================================================================== */
      case 'subscriptions': {
        const activeSubsCount = subscriptions.filter((s) => s.status === 'active').length;
        const pendingSubsCount = subscriptions.filter((s) => s.status !== 'active').length;
        const filteredMonthlySum = filteredSubscriptions.reduce((sum, s) => {
          const p = hqPlans.find((pl) => pl.id === s.planId);
          return sum + (p?.priceMonthly ?? s.amount);
        }, 0);

        return (
          <div className="space-y-5">
            <HqCollapsibleTitle
              eyebrow={formatCount(subscriptions.length, 'suscripción registrada', 'suscripciones registradas')}
              title="Suscripciones"
            />

            <HqKPIStrip
              items={[
                {
                  id: 'mrr',
                  label: 'MRR mensual',
                  value: formatCurrency(filteredMonthlySum),
                  hint: `${formatCount(filteredSubscriptions.length, 'cliente', 'clientes')}`,
                  icon: DollarSign,
                },
                {
                  id: 'active',
                  label: 'Activas',
                  value: activeSubsCount,
                  hint: `De ${subscriptions.length} clientes`,
                  icon: CheckCircle2,
                },
                {
                  id: 'pending',
                  label: 'Por revisar',
                  value: pendingSubsCount,
                  hint: 'Pendiente o susp.',
                  icon: Clock,
                },
              ]}
            />

            <HqSearchFilterRow
              searchValue={subSearch}
              onSearchChange={setSubSearch}
              placeholder="Buscar cliente o plan..."
              onOpenFilters={() => navigate({ name: 'subscriptions_filters' })}
              activeFiltersCount={subsActiveFilters}
            />

            {subsActiveFilters > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {subPlanFilter !== 'all' && (
                  <span className={HQ_BADGE_NEUTRAL}>
                    Plan: {formatPlanName(subPlanFilter, hqPlans)}
                  </span>
                )}
                {subStatusFilter !== 'all' && (
                  <span className={HQ_BADGE_NEUTRAL}>
                    Estado: {subscriptionStatusBadge(subStatusFilter).label}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSubPlanFilter('all');
                    setSubStatusFilter('all');
                  }}
                  className="text-xs font-bold text-[#64748B] dark:text-slate-300 hover:underline cursor-pointer"
                >
                  Limpiar filtros
                </button>
              </div>
            )}

            {filteredSubscriptions.length === 0 ? (
              <div className={`${HQ_CARD_CLASS} p-8 text-center space-y-3`}>
                <p className="text-sm font-semibold text-[#0B1A2D] dark:text-white">
                  No hay suscripciones que coincidan con tu búsqueda.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubSearch('');
                    setSubPlanFilter('all');
                    setSubStatusFilter('all');
                  }}
                  className={HQ_BTN_SECONDARY}
                >
                  Limpiar búsqueda y filtros
                </button>
              </div>
            ) : (
              <div className={HQ_DIVIDER_LIST_CLASS}>
                {filteredSubscriptions.map((sub) => {
                  const st = subscriptionStatusBadge(sub.status);
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => navigate({ name: 'subscription_detail', id: sub.id })}
                      className="w-full px-4 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]/60 transition cursor-pointer"
                    >
                      <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                        <div className="w-11 h-11 rounded-full bg-[#0B1A2D] dark:bg-[#1A314D] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                          {getInitials(sub.tenantName)}
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white break-words">
                              {sub.tenantName}
                            </span>
                            <span className={HQ_BADGE_NEUTRAL}>{sub.planName}</span>
                            <span className={st.className}>{st.label}</span>
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                            {formatTenantType(sub.tenantType)} · Renueva {formatSpanishDateShort(sub.nextRenewalDate)}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[14px] font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                          {formatCurrency(sub.amount)}/{sub.billingPeriod === 'yearly' ? 'año' : 'mes'}
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#64748B]" />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      }

      case 'subscriptions_filters':
        return (
          <SubscriptionsFiltersPage
            planFilter={subPlanFilter}
            statusFilter={subStatusFilter}
            plans={hqPlans}
            onBack={() => goBackFrom(route)}
            onApply={(nextPlan, nextStatus) => {
              setSubPlanFilter(nextPlan);
              setSubStatusFilter(nextStatus);
              goBackFrom(route);
            }}
          />
        );

      case 'subscription_detail': {
        const sub = subscriptions.find((s) => s.id === route.id);
        if (!sub) {
          return (
            <div className="space-y-4 max-w-xl mx-auto text-center py-10">
              <h1 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white">
                Suscripción no encontrada
              </h1>
              <button
                type="button"
                onClick={() => navigate({ name: 'subscriptions' })}
                className={HQ_BTN_PRIMARY}
              >
                Volver a suscripciones
              </button>
            </div>
          );
        }

        const st = subscriptionStatusBadge(sub.status);
        const subInvoices = resolvedInvoices.filter((inv) => inv.tenantId === sub.tenantId);

        return (
          <div className="space-y-6 max-w-4xl mx-auto">
            <HqDetailHeader
              title={sub.tenantName}
              initials={getInitials(sub.tenantName)}
              avatarUrl={sub.avatarUrl}
              onBack={() => goBackFrom(route)}
              stickyBadge={<span className={st.className}>{st.label}</span>}
              primaryMeta={
                <>
                  <span className={st.className}>{st.label}</span>
                  <span>·</span>
                  <span>{sub.planName}</span>
                  <span>·</span>
                  <span className="tabular-nums">
                    {formatCurrency(sub.amount)}/{sub.billingPeriod === 'yearly' ? 'año' : 'mes'}
                  </span>
                </>
              }
              secondaryMeta={
                <span>
                  Próxima renovación: {formatSpanishDate(sub.nextRenewalDate)}
                  {sub.isEstimatedRenewal ? ' (estimada)' : ''}
                </span>
              }
              actions={[
                {
                  id: 'client',
                  label: 'Ver cliente',
                  icon: Building2,
                  variant: 'primary',
                  onClick: () => navigate({ name: 'tenant_detail', id: sub.tenantId }),
                },
              ]}
              menuItems={[
                {
                  id: 'plan',
                  label: 'Ver plan',
                  icon: CreditCard,
                  onClick: () => navigate({ name: 'plan_detail', id: sub.planId }),
                },
                {
                  id: 'billing',
                  label: 'Ver facturación',
                  icon: Receipt,
                  dividerBefore: true,
                  onClick: () => {
                    setBillingSearch(sub.tenantName);
                    navigate({ name: 'billing' });
                  },
                },
              ]}
            />

            <div className="space-y-5 text-left">
              <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Resumen de la suscripción">
                <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                  <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                    Resumen de la suscripción
                  </h2>
                </div>
                <HqInfoRow label="Cliente" value={sub.tenantName} />
                <HqInfoRow label="Tipo" value={formatTenantType(sub.tenantType)} />
                <HqInfoRow label="Plan" value={sub.planName} />
                <HqInfoRow
                  label="Estado"
                  value={<span className={st.className}>{st.label}</span>}
                />
                <HqInfoRow
                  label="Ciclo"
                  value={sub.billingPeriod === 'yearly' ? 'Anual' : 'Mensual'}
                />
                <HqInfoRow
                  label="Próxima renovación"
                  value={`${formatSpanishDate(sub.nextRenewalDate)}${sub.isEstimatedRenewal ? ' (estimada)' : ''}`}
                />
                <HqInfoRow
                  label="Método de pago"
                  value={sub.paymentGateway ? formatInvoiceGateway(sub.paymentGateway) : 'Pendiente de asignar'}
                />
              </section>

              <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Importe por ciclo">
                <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                  <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                    Importe por ciclo
                  </h2>
                </div>
                <HqInfoRow label="Base imponible" value={formatCurrency(sub.amount)} />
                <HqInfoRow label="IVA (21 %)" value={formatCurrency(sub.taxAmount)} />
                <HqInfoRow label="Total por ciclo" value={formatCurrency(sub.totalAmount)} />
              </section>

              <section className="space-y-2.5">
                <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white px-1">
                  Facturas vinculadas ({subInvoices.length})
                </h2>
                {subInvoices.length === 0 ? (
                  <div className={`${HQ_CARD_CLASS} p-4 text-xs text-[#64748B] dark:text-slate-400`}>
                    Sin facturas emitidas todavía para esta suscripción.
                  </div>
                ) : (
                  <div className={HQ_DIVIDER_LIST_CLASS}>
                    {subInvoices.map((inv) => (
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
                            <span className={inv.status === 'paid' ? HQ_BADGE_SUCCESS : HQ_BADGE_WARNING}>
                              {inv.status === 'paid' ? 'Cobrada' : inv.status === 'pending' ? 'Pendiente' : 'Fallida'}
                            </span>
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums">
                            {formatSpanishDateShort(inv.issueDate)} · {formatCurrency(inv.total)}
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

      /* ======================================================================
         5. DOMINIOS (LIST, FILTERS, DETAIL)
         ====================================================================== */
      case 'domains': {
        return (
          <div className="space-y-5">
            <HqCollapsibleTitle
              eyebrow={`${formatCount(primaryDomains.length, 'dominio principal', 'dominios principales')}${
                wwwAliasDomains.length > 0 ? ` · ${wwwAliasDomains.length} alias www` : ''
              }`}
              title="Dominios"
            />

            <HqKPIStrip
              items={[
                {
                  id: 'primary',
                  label: 'Principales',
                  value: primaryDomains.length,
                  hint: '1 por cliente',
                  icon: Globe,
                },
                {
                  id: 'active',
                  label: 'SSL activos',
                  value: sslActivePrimaryCount,
                  hint: `De ${primaryDomains.length} principales`,
                  icon: CheckCircle2,
                },
                {
                  id: 'alias',
                  label: 'Alias www',
                  value: wwwAliasDomains.length,
                  hint: 'Redirecciones',
                  icon: ExternalLink,
                },
              ]}
            />

            <HqSearchFilterRow
              searchValue={domainSearch}
              onSearchChange={setDomainSearch}
              placeholder="Buscar dominio o cliente..."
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
                {domainScopeFilter !== 'all' && (
                  <span className={HQ_BADGE_NEUTRAL}>
                    Alcance: {domainScopeFilter === 'primary' ? 'Principales' : 'Alias www'}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setDomainSslFilter('all');
                    setDomainTypeFilter('all');
                    setDomainScopeFilter('all');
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
                    setDomainScopeFilter('all');
                  }}
                  className={HQ_BTN_SECONDARY}
                >
                  Limpiar filtros
                </button>
              </div>
            ) : (
              <div className={HQ_DIVIDER_LIST_CLASS}>
                {filteredDomains.map(({ domain, tenant, isWwwAlias, rootHostname }) => {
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
                            {isWwwAlias ? 'Alias www' : domain.isCustom ? 'Propio' : 'Subdominio'}
                          </span>
                        </div>
                        <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                          {isWwwAlias && rootHostname
                            ? `Alias de ${rootHostname} · ${tenant.name}`
                            : tenant.name}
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
            scopeFilter={domainScopeFilter}
            onBack={() => goBackFrom(route)}
            onApply={(ssl, type, scope) => {
              setDomainSslFilter(ssl);
              setDomainTypeFilter(type);
              setDomainScopeFilter(scope);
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

        const { domain, tenant, isWwwAlias, rootHostname } = entry;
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
                  {isWwwAlias && (
                    <>
                      <span>·</span>
                      <span className={HQ_BADGE_NEUTRAL}>Alias www</span>
                    </>
                  )}
                </>
              }
              secondaryMeta={
                <>
                  <span>{tenant.name}</span>
                  <span>·</span>
                  <span>
                    {isWwwAlias && rootHostname
                      ? `Redirige a ${rootHostname}`
                      : domain.isCustom
                        ? 'Dominio propio'
                        : 'Subdominio Setmio'}
                  </span>
                </>
              }
              actions={[
                {
                  id: 'tenant',
                  label: 'Ver cliente',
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
                <HqInfoRow label="Cliente" value={tenant.name} />
                <HqInfoRow
                  label="Alcance"
                  value={isWwwAlias ? 'Alias www (redirige al principal)' : 'Dominio principal'}
                />
                {isWwwAlias && rootHostname && (
                  <HqInfoRow label="Alias de" value={rootHostname} mono />
                )}
                <HqInfoRow label="Tipo" value={domain.isCustom ? 'Dominio propio' : 'Subdominio'} />
                <HqInfoRow label="SSL" value={domain.sslActive ? 'Activo' : 'Pendiente'} />
                <HqInfoRow
                  label="Verificado"
                  value={domain.dnsVerifiedAt ? formatSpanishDateTime(domain.dnsVerifiedAt) : 'Verificación pendiente'}
                />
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
        const uniqueActors = new Set(hqAuditLogs.map((l) => l.actor)).size;
        return (
          <div className="space-y-5">
            <HqCollapsibleTitle
              eyebrow={formatCount(hqAuditLogs.length, 'registro de plataforma', 'registros de plataforma')}
              title="Auditoría"
            />

            <HqKPIStrip
              items={[
                { id: 'logs', label: 'Registros', value: hqAuditLogs.length, icon: FileText },
                { id: 'actors', label: 'Actores', value: uniqueActors, icon: ShieldCheck },
                { id: 'roles', label: 'Roles', value: uniqueAuditRoles.length, icon: Clock },
              ]}
            />

            <HqSearchFilterRow
              searchValue={auditSearch}
              onSearchChange={setAuditSearch}
              placeholder="Buscar acción o actor..."
              onOpenFilters={() => navigate({ name: 'audit_filters' })}
              activeFiltersCount={auditActiveFilters}
            />

            {auditActiveFilters > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className={HQ_BADGE_NEUTRAL}>Rol: {formatAuditRole(auditRoleFilter)}</span>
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
                        <span className={HQ_BADGE_NEUTRAL}>{formatAuditRole(log.role)}</span>
                      </div>
                      <p className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                        {log.actor} · {formatSpanishDateTime(log.timestamp)}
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
        const log = hqAuditLogs.find((l) => l.id === route.id);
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
              stickyBadge={<span className={HQ_BADGE_NEUTRAL}>{formatAuditRole(log.role)}</span>}
              primaryMeta={
                <>
                  <span className={HQ_BADGE_NEUTRAL}>{formatAuditRole(log.role)}</span>
                  <span>·</span>
                  <span>{log.actor}</span>
                </>
              }
              secondaryMeta={<span>{formatSpanishDateTime(log.timestamp)}</span>}
            />

            <div className="space-y-5 text-left">
              <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Metadatos del evento">
                <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                  <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                    Metadatos
                  </h2>
                </div>
                <HqInfoRow label="Ámbito" value={formatAuditCategory(log)} />
                <HqInfoRow label="Actor" value={log.actor} />
                <HqInfoRow label="Rol" value={formatAuditRole(log.role)} />
                <HqInfoRow label="Objetivo" value={log.target} />
                <HqInfoRow label="Fecha y hora" value={formatSpanishDateTime(log.timestamp)} />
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
         7. EDITAR INICIO (CMS MULTIIDIOMA, PORTADA, VISTA PREVIA E HISTORIAL)
         ====================================================================== */
      case 'home_editor': {
        const hasDraft = homeCmsState.meta.status === 'draft';
        const effectiveMode: 'draft' | 'published' = hasDraft ? 'draft' : 'published';
        const viewedContent = getHomeContentForMode(homeCmsState, homeLanguage, effectiveMode);
        const langName = getHomeLanguageName(homeLanguage);
        const langBadge = getLanguageBadgeState(homeCmsState, homeLanguage);
        const customizedCount = countCustomizedLanguages(homeCmsState);
        const hasHeroVideo = Boolean(viewedContent.hero?.videoUrl?.trim());
        const channels = viewedContent.platformSection?.aiAgent?.channels || [];
        const latestHistory = homeCmsState.meta.history.slice(0, 3);
        const rtl = isRtlLanguage(homeLanguage);

        const handlePublishDraftFromOverview = () => {
          const next = publishHomeCms({ actor: adminEmail });
          setHomeCmsState(next);
          setHomeContent(loadHomeContent());
          recordHqAudit({
            actor: adminEmail,
            role: 'SUPERADMIN',
            action: 'Contenido de Inicio publicado',
            target: `Web pública Setmio · v${next.meta.version}`,
            details: `Publicación de los cambios pendientes de borrador (versión v${next.meta.version}).`,
          });
          triggerDemoToast(
            `Inicio publicado (v${next.meta.version})`,
            'Los cambios en borrador ya están activos.',
            'success'
          );
        };

        const handleDiscardDraft = () => {
          const next = discardHomeCmsDraft();
          setHomeCmsState(next);
          setHomeContent(loadHomeContent());
          triggerDemoToast(
            'Borrador descartado',
            `Se mantiene activa la versión publicada v${next.meta.version}.`,
            'info'
          );
        };

        return (
          <div className="space-y-5">
            <HqCollapsibleTitle
              eyebrow="CMS · Web pública Setmio"
              title="Editar Inicio"
              badge={
                <span className={hasDraft ? HQ_BADGE_WARNING : HQ_BADGE_SUCCESS}>
                  {hasDraft ? 'Borrador pendiente' : `Publicado · v${homeCmsState.meta.version}`}
                </span>
              }
              rightSlot={
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'home_editor_preview' })}
                    className={HQ_BTN_SECONDARY}
                  >
                    <Eye className="w-4 h-4" />
                    <span>Vista previa</span>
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

            {hasDraft && (
              <div className={`${HQ_CARD_CLASS} p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-amber-500/35 bg-amber-500/8 dark:bg-amber-500/10`}>
                <div className="space-y-0.5 min-w-0">
                  <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                    Hay cambios sin publicar
                  </div>
                  <p className="text-xs text-[#64748B] dark:text-slate-300">
                    Idiomas en borrador:{' '}
                    {homeCmsState.meta.draftLanguages.map((c) => getHomeLanguageName(c)).join(', ') || langName}
                    {homeCmsState.meta.draftUpdatedAt
                      ? ` · Guardado el ${formatSpanishDateTime(homeCmsState.meta.draftUpdatedAt)}`
                      : ''}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleDiscardDraft}
                    className="min-h-[40px] px-4 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-slate-200 cursor-pointer"
                  >
                    Descartar
                  </button>
                  <button
                    type="button"
                    onClick={handlePublishDraftFromOverview}
                    className="min-h-[40px] px-4 rounded-full bg-[#0B1A2D] dark:bg-[#1A314D] text-[#FFFFFF] border border-[#0B1A2D] dark:border-[#64748B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Publicar ahora</span>
                  </button>
                </div>
              </div>
            )}

            <HqKPIStrip
              items={[
                {
                  id: 'langs',
                  label: 'Idiomas',
                  value: HOME_CMS_LANGUAGE_OPTIONS.length,
                  hint: customizedCount > 0 ? formatCount(customizedCount, 'editado', 'editados') : 'Textos base',
                  icon: Globe,
                },
                {
                  id: 'status',
                  label: 'Publicación',
                  value: hasDraft ? 'Borrador' : 'Publicada',
                  hint: `Versión v${homeCmsState.meta.version}`,
                  icon: CheckCircle2,
                },
                {
                  id: 'video',
                  label: 'Vídeo portada',
                  value: hasHeroVideo ? 'Activo' : 'Sin vídeo',
                  hint: hasHeroVideo ? 'Con póster respaldo' : 'Solo imagen activa',
                  icon: Film,
                },
              ]}
            />

            {/* Selector de idioma */}
            <section className={`${HQ_CARD_CLASS} p-4 shadow-2xs`}>
              <HomeCmsLanguageStrip
                cmsState={homeCmsState}
                selectedLanguage={homeLanguage}
                onSelect={setHomeLanguage}
              />
            </section>

            {/* Portada principal (vista previa + lectura) */}
            <section className={`${HQ_CARD_CLASS} p-4 sm:p-5 space-y-4 shadow-2xs`} aria-label="Portada Hero">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                  Portada principal · {langName}
                </h2>
                <span
                  className={
                    langBadge === 'draft'
                      ? HQ_BADGE_WARNING
                      : langBadge === 'custom'
                        ? HQ_BADGE_SUCCESS
                        : HQ_BADGE_NEUTRAL
                  }
                >
                  {langBadge === 'draft'
                    ? 'Borrador'
                    : langBadge === 'custom'
                      ? 'Editado'
                      : 'Textos base'}
                </span>
              </div>

              <HomeHeroPreviewCard content={viewedContent} language={homeLanguage} compact />

              <div
                className="rounded-[16px] border border-[#E5E7EB] dark:border-[#1A314D] divide-y divide-[#E5E7EB] dark:divide-[#1A314D] overflow-hidden"
                dir={rtl ? 'rtl' : 'ltr'}
              >
                <HqInfoRow label="Título (H1)" value={viewedContent.hero.title} />
                <HqInfoRow label="Subtítulo" value={viewedContent.hero.subtitle} />
                <HqInfoRow label="Botón principal" value={viewedContent.hero.primaryCta} />
                <HqInfoRow label="Botón secundario" value={viewedContent.hero.secondaryCta} />
                <HqInfoRow
                  label="Imagen de portada"
                  value={
                    viewedContent.hero.imageUrl.startsWith('data:')
                      ? 'Imagen cargada desde el equipo'
                      : viewedContent.hero.imageUrl || 'No definida'
                  }
                />
                <HqInfoRow
                  label="Vídeo de portada"
                  value={
                    hasHeroVideo ? (
                      <span className={HQ_BADGE_SUCCESS}>Configurado</span>
                    ) : (
                      <span className={HQ_BADGE_NEUTRAL}>Sin vídeo (usa imagen)</span>
                    )
                  }
                />
                <HqInfoRow label="Encuadre" value={viewedContent.hero.focalPoint || '50% 50%'} />
                <HqInfoRow
                  label="Transición inicial"
                  value={viewedContent.introBrand.enabled ? 'Activada' : 'Desactivada'}
                />
              </div>
            </section>

            {/* Bloques editoriales del idioma seleccionado */}
            <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Bloques editoriales">
              <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                  Bloques editoriales · {langName}
                </h2>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'home_editor_edit' })}
                  className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
                >
                  Editar textos
                </button>
              </div>
              <div dir={rtl ? 'rtl' : 'ltr'} className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
                <HqInfoRow
                  label="Tarjeta Setmio Pro"
                  value={viewedContent.splitCards.pro.subtitle}
                />
                <HqInfoRow
                  label="Tarjeta Setmio Player"
                  value={viewedContent.splitCards.player.subtitle}
                />
                <HqInfoRow label="Sección plataforma" value={viewedContent.platformSection.title} />
                <HqInfoRow
                  label="Módulos Setmio Pro"
                  value={formatCount(viewedContent.proSection.modules.length, 'módulo', 'módulos')}
                />
                <HqInfoRow
                  label="Perfiles Setmio Pro"
                  value={formatCount(viewedContent.proSection.roles.length, 'perfil', 'perfiles')}
                />
                <HqInfoRow
                  label="Bloque Setmio Player"
                  value={viewedContent.playerSection.title}
                />
                <HqInfoRow label="Cierre (CTA)" value={viewedContent.ctaSection.title} />
                <HqInfoRow label="Correo de contacto" value={viewedContent.ctaSection.contactEmail} />
              </div>
            </section>

            {/* Canales del Agente IA */}
            <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Canales del Asistente IA">
              <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                  Canales del Asistente IA
                </h2>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'ai_agent' })}
                  className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] inline-flex items-center gap-1 hover:underline cursor-pointer shrink-0"
                >
                  <span>Configurar</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              {channels.map((ch) => {
                const fullCh = aiChannels.find((a) => a.id === ch.id);
                const connLabel = fullCh
                  ? formatAiConnectionStatus(fullCh.connectionStatus)
                  : 'Sin conectar';
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => navigate({ name: 'ai_agent_detail', id: ch.id })}
                    className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                  >
                    <span className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-white">
                      {ch.name}
                    </span>
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      <span className={ch.enabled ? HQ_BADGE_SUCCESS : HQ_BADGE_NEUTRAL}>
                        {ch.enabled ? 'Habilitado' : 'Deshabilitado'}
                      </span>
                      <span
                        className={
                          fullCh?.connectionStatus === 'pending_verification'
                            ? HQ_BADGE_WARNING
                            : HQ_BADGE_NEUTRAL
                        }
                      >
                        {connLabel}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-[#64748B] dark:text-slate-400" />
                    </div>
                  </button>
                );
              })}
            </section>

            {/* Estado de publicación e historial de cambios */}
            <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Publicación e historial de cambios">
              <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <History className="w-4 h-4 text-[#64748B] dark:text-slate-300 shrink-0" />
                  <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white truncate">
                    Historial de cambios
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'home_editor_history' })}
                  className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] inline-flex items-center gap-1 hover:underline cursor-pointer shrink-0"
                >
                  <span>Ver todo ({homeCmsState.meta.history.length})</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <HqInfoRow
                label="Última publicación"
                value={`${formatSpanishDateTime(homeCmsState.meta.lastPublishedAt)} · ${homeCmsState.meta.lastPublishedBy}`}
              />
              {latestHistory.map((entry) => (
                <HomeCmsHistoryRow key={entry.id} entry={entry} />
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
                <>
                  <button
                    type="button"
                    onClick={() => homeDraftTriggerRef.current?.()}
                    className="min-h-[48px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Guardar borrador</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'home_editor_preview' })}
                    className="min-h-[48px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Vista previa</span>
                  </button>
                </>
              }
            />

            <HomeContentEditor
              formId="hq-home-editor-form"
              hideToolbar
              selectedLanguage={homeLanguage}
              onLanguageChange={setHomeLanguage}
              cmsState={homeCmsState}
              actorEmail={adminEmail}
              draftTriggerRef={homeDraftTriggerRef}
              onStateChange={(next) => {
                setHomeCmsState(next);
                setHomeContent(loadHomeContent());
              }}
              onDraftSaved={(title, desc, lang) => {
                recordHqAudit({
                  actor: adminEmail,
                  role: 'SUPERADMIN',
                  action: 'Borrador de Inicio guardado',
                  target: `Web pública Setmio · ${getHomeLanguageName(lang)}`,
                  details: desc,
                });
                triggerDemoToast(title, desc, 'info');
              }}
              onRestoreLanguage={(lang) => {
                const next = restoreHomeCmsLanguage(lang, adminEmail);
                setHomeCmsState(next);
                setHomeContent(loadHomeContent());
                recordHqAudit({
                  actor: adminEmail,
                  role: 'SUPERADMIN',
                  action: 'Contenido de Inicio restaurado',
                  target: `Web pública Setmio · ${getHomeLanguageName(lang)}`,
                  details: `Se restablecieron los textos base de ${getHomeLanguageName(lang)}.`,
                });
                triggerDemoToast(
                  'Idioma restaurado',
                  `Se han restablecido los textos originales de ${getHomeLanguageName(lang)}.`,
                  'info'
                );
              }}
              onSaved={(title, desc, type) => {
                const next = loadHomeCmsState();
                setHomeCmsState(next);
                setHomeContent(loadHomeContent());
                if (type === 'success') {
                  recordHqAudit({
                    actor: adminEmail,
                    role: 'SUPERADMIN',
                    action: 'Contenido de Inicio publicado',
                    target: `Web pública Setmio · v${next.meta.version}`,
                    details: desc,
                  });
                }
                triggerDemoToast(title, desc, type);
                if (type === 'success') {
                  goBackFrom(route);
                }
              }}
              onPreviewHome={() => navigate({ name: 'home_editor_preview' })}
            />

            <HqFormFooter
              formId="hq-home-editor-form"
              summaryLeft={`Idioma activo: ${getHomeLanguageName(homeLanguage)}`}
              summaryRight={`v${homeCmsState.meta.version}`}
              onCancel={() => goBackFrom(route)}
              cancelLabel="Cancelar"
              submitLabel="Publicar cambios"
            />
          </div>
        );

      case 'home_editor_preview':
        return (
          <HomeCmsPreviewPage
            cmsState={homeCmsState}
            language={homeLanguage}
            onLanguageChange={setHomeLanguage}
            onBack={() => goBackFrom(route)}
            onEdit={() => navigate({ name: 'home_editor_edit' })}
            onPublishDraft={() => {
              const next = publishHomeCms({ actor: adminEmail });
              setHomeCmsState(next);
              setHomeContent(loadHomeContent());
              recordHqAudit({
                actor: adminEmail,
                role: 'SUPERADMIN',
                action: 'Contenido de Inicio publicado',
                target: `Web pública Setmio · v${next.meta.version}`,
                details: 'Cambios publicados desde la vista previa de Inicio.',
              });
              triggerDemoToast(
                `Inicio publicado (v${next.meta.version})`,
                'Los cambios ya están publicados.',
                'success'
              );
            }}
            onOpenPublicWeb={handlePreviewPublicHome}
          />
        );

      case 'home_editor_history':
        return (
          <HomeCmsHistoryPage
            cmsState={homeCmsState}
            onBack={() => goBackFrom(route)}
            onEdit={() => navigate({ name: 'home_editor_edit' })}
          />
        );

      /* ======================================================================
         8. AGENTE IA DE PLATAFORMA (CANALES, ESTADO REAL, DETALLE Y EDICIÓN)
         ====================================================================== */
      case 'ai_agent':
        return (
          <HqAiAgentListPage
            channels={aiChannels}
            search={aiSearch}
            onSearchChange={setAiSearch}
            enabledFilter={aiEnabledFilter}
            connectionFilter={aiConnectionFilter}
            onClearFilters={() => {
              setAiEnabledFilter('all');
              setAiConnectionFilter('all');
            }}
            onOpenFilters={() => navigate({ name: 'ai_agent_filters' })}
            onOpenChannel={(id) => navigate({ name: 'ai_agent_detail', id })}
            onOpenHomeCms={() => navigate({ name: 'home_editor' })}
          />
        );

      case 'ai_agent_filters':
        return (
          <HqAiAgentFiltersPage
            enabledFilter={aiEnabledFilter}
            connectionFilter={aiConnectionFilter}
            onBack={() => goBackFrom(route)}
            onApply={({ enabledFilter: nextEnabled, connectionFilter: nextConn }) => {
              setAiEnabledFilter(nextEnabled);
              setAiConnectionFilter(nextConn);
              goBackFrom(route);
            }}
            onClear={() => {
              setAiEnabledFilter('all');
              setAiConnectionFilter('all');
              goBackFrom(route);
            }}
          />
        );

      case 'ai_agent_detail': {
        const channel = aiChannels.find((c) => c.id === route.id) || null;
        if (!channel) {
          return (
            <div className={`${HQ_CARD_CLASS} p-8 text-center space-y-3`}>
              <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                Canal no encontrado
              </p>
              <button
                type="button"
                onClick={() => navigate({ name: 'ai_agent' })}
                className={HQ_BTN_SECONDARY}
              >
                Volver a Agente IA
              </button>
            </div>
          );
        }
        return (
          <HqAiAgentDetailPage
            channel={channel}
            onBack={() => goBackFrom(route)}
            onEdit={() => navigate({ name: 'ai_agent_edit', id: channel.id })}
            onOpenHomeCms={() => navigate({ name: 'home_editor' })}
            onResetChannel={() => {
              const next = resetHqAiChannel(channel.id);
              setAiChannels(next);
              setHomeContent(loadHomeContent());
              recordHqAudit({
                actor: adminEmail,
                role: 'SUPERADMIN',
                action: 'Canal IA restaurado',
                target: `Agente IA · ${channel.name}`,
                details: `Se han restaurado las instrucciones y ajustes base del canal ${channel.name}.`,
              });
              triggerDemoToast(
                'Canal restaurado',
                `Valores base restablecidos en ${channel.name}.`,
                'info'
              );
            }}
            onCopySummary={() => {
              const summaryText = `${channel.name} (${channel.providerLabel}) · ${
                channel.enabled ? 'Habilitado' : 'Deshabilitado'
              } · ${formatAiConnectionStatus(channel.connectionStatus)} · Tono: ${formatAiTone(
                channel.tone
              )}`;
              void navigator.clipboard?.writeText(summaryText);
              triggerDemoToast('Resumen copiado', `${channel.name} copiado al portapapeles.`, 'info');
            }}
          />
        );
      }

      case 'ai_agent_edit': {
        const channel = aiChannels.find((c) => c.id === route.id) || null;
        if (!channel) {
          return (
            <div className={`${HQ_CARD_CLASS} p-8 text-center space-y-3`}>
              <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                Canal no encontrado
              </p>
              <button
                type="button"
                onClick={() => navigate({ name: 'ai_agent' })}
                className={HQ_BTN_SECONDARY}
              >
                Volver a Agente IA
              </button>
            </div>
          );
        }
        return (
          <HqAiAgentEditPage
            channel={channel}
            onBack={() => goBackFrom(route)}
            onSave={(updated) => {
              const next = saveHqAiChannel(updated);
              setAiChannels(next);
              setHomeContent(loadHomeContent());
              setHomeCmsState(loadHomeCmsState());
              recordHqAudit({
                actor: adminEmail,
                role: 'SUPERADMIN',
                action: 'Canal IA actualizado',
                target: `Agente IA · ${updated.name}`,
                details: `Estado: ${updated.enabled ? 'habilitado' : 'deshabilitado'} · Conexión: ${formatAiConnectionStatus(
                  updated.connectionStatus
                )}.`,
              });
              triggerDemoToast(
                `${updated.name} guardado`,
                `Configuración actualizada (${formatAiConnectionStatus(updated.connectionStatus)}).`,
                'success'
              );
              goBackFrom(route);
            }}
          />
        );
      }

      /* ======================================================================
         9. USUARIOS Y ROLES DE PLATAFORMA
         ====================================================================== */
      case 'users':
        return (
          <HqUsersListPage
            users={hqUsers}
            search={usersSearch}
            onSearchChange={setUsersSearch}
            roleFilter={usersRoleFilter}
            statusFilter={usersStatusFilter}
            onClearFilters={() => {
              setUsersRoleFilter('all');
              setUsersStatusFilter('all');
            }}
            onOpenFilters={() => navigate({ name: 'users_filters' })}
            onOpenUser={(id) => navigate({ name: 'user_detail', id })}
          />
        );

      case 'users_filters':
        return (
          <HqUsersFiltersPage
            roleFilter={usersRoleFilter}
            statusFilter={usersStatusFilter}
            onBack={() => goBackFrom(route)}
            onApply={({ roleFilter: r, statusFilter: s }) => {
              setUsersRoleFilter(r);
              setUsersStatusFilter(s);
              goBackFrom(route);
            }}
            onClear={() => {
              setUsersRoleFilter('all');
              setUsersStatusFilter('all');
              goBackFrom(route);
            }}
          />
        );

      case 'user_detail': {
        const user = hqUsers.find((u) => u.id === route.id) || null;
        if (!user) {
          return (
            <div className={`${HQ_CARD_CLASS} p-8 text-center space-y-3`}>
              <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                Usuario no encontrado
              </p>
              <button
                type="button"
                onClick={() => navigate({ name: 'users' })}
                className={HQ_BTN_SECONDARY}
              >
                Volver a Usuarios
              </button>
            </div>
          );
        }
        return (
          <HqUserDetailPage
            user={user}
            auditLogs={hqAuditLogs}
            onBack={() => goBackFrom(route)}
            onOpenTenant={(tenantId) => navigate({ name: 'tenant_detail', id: tenantId })}
            onOpenAudit={() => navigate({ name: 'audit' })}
            onOpenAuditItem={(id) => navigate({ name: 'audit_detail', id })}
            onCopyEmail={() => handleCopy(user.email, 'Correo')}
          />
        );
      }

      /* ======================================================================
         10. INCIDENCIAS DE PLATAFORMA (DERIVADAS DE LA OPERATIVA REAL)
         ====================================================================== */
      case 'incidents':
        return (
          <HqIncidentsListPage
            incidents={hqIncidents}
            search={incidentsSearch}
            onSearchChange={setIncidentsSearch}
            statusFilter={incidentsStatusFilter}
            severityFilter={incidentsSeverityFilter}
            onClearFilters={() => {
              setIncidentsStatusFilter('all');
              setIncidentsSeverityFilter('all');
            }}
            onOpenFilters={() => navigate({ name: 'incidents_filters' })}
            onOpenIncident={(id) => navigate({ name: 'incident_detail', id })}
          />
        );

      case 'incidents_filters':
        return (
          <HqIncidentsFiltersPage
            statusFilter={incidentsStatusFilter}
            severityFilter={incidentsSeverityFilter}
            onBack={() => goBackFrom(route)}
            onApply={({ statusFilter: s, severityFilter: sev }) => {
              setIncidentsStatusFilter(s);
              setIncidentsSeverityFilter(sev);
              goBackFrom(route);
            }}
            onClear={() => {
              setIncidentsStatusFilter('all');
              setIncidentsSeverityFilter('all');
              goBackFrom(route);
            }}
          />
        );

      case 'incident_detail': {
        const incident = hqIncidents.find((i) => i.id === route.id) || null;
        if (!incident) {
          return (
            <div className={`${HQ_CARD_CLASS} p-8 text-center space-y-3`}>
              <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                Incidencia no encontrada
              </p>
              <button
                type="button"
                onClick={() => navigate({ name: 'incidents' })}
                className={HQ_BTN_SECONDARY}
              >
                Volver a Incidencias
              </button>
            </div>
          );
        }
        return (
          <HqIncidentDetailPage
            incident={incident}
            onBack={() => goBackFrom(route)}
            onOpenTarget={() => navigate(incident.targetRoute)}
            onChangeStatus={(nextStatus) => {
              const nextMap = saveHqIncidentStatusOverride(incident.id, nextStatus);
              setIncidentOverrides(nextMap);
              recordHqAudit({
                actor: adminEmail,
                role: 'SUPERADMIN',
                action: `Incidencia marcada como ${formatIncidentStatus(nextStatus).toLowerCase()}`,
                target: incident.title,
                details: `Estado actualizado a ${formatIncidentStatus(nextStatus)} (${incident.categoryLabel}).`,
              });
              triggerDemoToast(
                'Estado actualizado',
                `${incident.title}: ${formatIncidentStatus(nextStatus)}.`,
                'success'
              );
            }}
            onCopyDetail={() =>
              handleCopy(
                `${incident.title} · ${incident.statusLabel} · Prioridad ${incident.severityLabel} · ${incident.summary}`,
                'Incidencia'
              )
            }
          />
        );
      }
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
        platformAuditCount={hqAuditLogs.length}
        platformUsersCount={hqUsers.length}
        openIncidentsCount={openIncidentsCount}
        activeTenantName={currentTenant?.name}
        latestPlatformAudit={hqAuditLogs}
      >
        {renderContent()}
      </HqShell>

      <HqViewSwitchSheet
        mode={viewSwitchMode}
        tenants={tenants}
        defaultTenantId={currentTenant?.id || tenants[0]?.id || ''}
        onClose={() => setViewSwitchMode(null)}
        onConfirm={handleConfirmViewSwitch}
      />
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
      eyebrow="Clientes"
      onBack={onBack}
      onApply={() => onApply(plan, status)}
      canClear={plan !== 'all' || status !== 'all'}
      onClear={() => {
        setPlan('all');
        setStatus('all');
      }}
    >
      <HqFilterOptionGrid
        label="Plan"
        value={plan}
        onChange={setPlan}
        columnsClass="grid-cols-1 sm:grid-cols-2"
        options={[
          { value: 'all', label: 'Todos los planes' },
          ...plans.map((p) => ({ value: p.id, label: p.name })),
        ]}
      />
      <HqFilterOptionGrid
        label="Estado"
        value={status}
        onChange={setStatus}
        columnsClass="grid-cols-1 sm:grid-cols-3"
        options={[
          { value: 'all', label: 'Todos' },
          { value: 'active', label: 'Activo' },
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
  const defaultPlanId = (plans.find((p) => p.id === 'pro') || plans[0])?.id || 'pro';
  const [planId, setPlanId] = useState<PlanTier>(
    initialTenant && plans.some((p) => p.id === initialTenant.planId)
      ? initialTenant.planId
      : defaultPlanId
  );
  const [contactEmail, setContactEmail] = useState(initialTenant?.contactEmail || '');
  const formId = 'hq-tenant-form';

  return (
    <div className="space-y-5 pb-32 max-w-3xl mx-auto">
      <HqFormHeader
        eyebrow="Clientes"
        title={mode === 'create' ? 'Nuevo cliente' : 'Editar cliente'}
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
              placeholder="Ej. Club o Academia Pádel"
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
              placeholder="contacto@cliente.com"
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
              Los cambios se muestran únicamente en esta sesión de demostración.
            </p>
          </div>
        </section>
      </form>

      <HqFormFooter
        formId={formId}
        onCancel={onBack}
        submitLabel={mode === 'create' ? 'Crear cliente' : 'Guardar cambios'}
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
      canClear={status !== 'all' || gateway !== 'all' || verifactu !== 'all'}
      onClear={() => {
        setStatus('all');
        setGateway('all');
        setVerifactu('all');
      }}
    >
      <HqFilterOptionGrid
        label="Estado de cobro"
        value={status}
        onChange={setStatus}
        columnsClass="grid-cols-1 sm:grid-cols-2"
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
        columnsClass="grid-cols-1 sm:grid-cols-3"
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
        columnsClass="grid-cols-1 sm:grid-cols-3"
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
            priceMonthly: Math.max(1, parseFloat(priceMonthly) || 1),
            priceYearly: Math.max(1, parseFloat(priceYearly) || 1),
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
              className={`${HQ_INPUT_CLASS} resize-y`}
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
                min="1"
                value={priceMonthly}
                onChange={(e) => setPriceMonthly(e.target.value)}
                className={`${HQ_INPUT_CLASS} tabular-nums`}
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
                min="1"
                value={priceYearly}
                onChange={(e) => setPriceYearly(e.target.value)}
                className={`${HQ_INPUT_CLASS} tabular-nums`}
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
                className={`${HQ_INPUT_CLASS} tabular-nums`}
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
                className={`${HQ_INPUT_CLASS} tabular-nums`}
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
                className={`${HQ_INPUT_CLASS} tabular-nums`}
              />
            </div>
          </div>
        </section>

        <section className={HQ_FORM_SECTION_CLASS}>
          <h2 className={HQ_FORM_SECTION_TITLE_CLASS}>Módulos incluidos</h2>
          <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
            {toggles.map((t) => (
              <HqSwitchRow
                key={t.id}
                label={t.label}
                checked={t.checked}
                onChange={t.set}
              />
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
  scopeFilter: 'all' | 'primary' | 'www_alias';
  onBack: () => void;
  onApply: (
    ssl: 'all' | 'active' | 'pending',
    type: 'all' | 'custom' | 'subdomain',
    scope: 'all' | 'primary' | 'www_alias'
  ) => void;
}> = ({ sslFilter, typeFilter, scopeFilter, onBack, onApply }) => {
  const [ssl, setSsl] = useState(sslFilter);
  const [type, setType] = useState(typeFilter);
  const [scope, setScope] = useState(scopeFilter);

  return (
    <HqFilterFormPage
      eyebrow="Dominios"
      onBack={onBack}
      onApply={() => onApply(ssl, type, scope)}
      canClear={ssl !== 'all' || type !== 'all' || scope !== 'all'}
      onClear={() => {
        setSsl('all');
        setType('all');
        setScope('all');
      }}
    >
      <HqFilterOptionGrid
        label="Alcance"
        value={scope}
        onChange={setScope}
        columnsClass="grid-cols-1 sm:grid-cols-3"
        options={[
          { value: 'all', label: 'Todos' },
          { value: 'primary', label: 'Principales' },
          { value: 'www_alias', label: 'Alias www' },
        ]}
      />
      <HqFilterOptionGrid
        label="Certificado SSL"
        value={ssl}
        onChange={setSsl}
        columnsClass="grid-cols-1 sm:grid-cols-3"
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
        columnsClass="grid-cols-1 sm:grid-cols-3"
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
      canClear={role !== 'all'}
      onClear={() => setRole('all')}
    >
      <HqFilterOptionGrid
        label="Rol"
        value={role}
        onChange={setRole}
        columnsClass="grid-cols-1 sm:grid-cols-2"
        options={[
          { value: 'all', label: 'Todos los roles' },
          ...roles.map((r) => ({ value: r, label: formatAuditRole(r) })),
        ]}
      />
    </HqFilterFormPage>
  );
};

const SubscriptionsFiltersPage: React.FC<{
  planFilter: 'all' | PlanTier;
  statusFilter: 'all' | HqSubscriptionStatus;
  plans: Plan[];
  onBack: () => void;
  onApply: (plan: 'all' | PlanTier, status: 'all' | HqSubscriptionStatus) => void;
}> = ({ planFilter, statusFilter, plans, onBack, onApply }) => {
  const [plan, setPlan] = useState<'all' | PlanTier>(planFilter);
  const [status, setStatus] = useState<'all' | HqSubscriptionStatus>(statusFilter);

  return (
    <HqFilterFormPage
      eyebrow="Suscripciones"
      onBack={onBack}
      onApply={() => onApply(plan, status)}
      canClear={plan !== 'all' || status !== 'all'}
      onClear={() => {
        setPlan('all');
        setStatus('all');
      }}
    >
      <HqFilterOptionGrid
        label="Plan"
        value={plan}
        onChange={setPlan}
        columnsClass="grid-cols-1 sm:grid-cols-2"
        options={[
          { value: 'all', label: 'Todos los planes' },
          ...plans.map((p) => ({ value: p.id, label: p.name })),
        ]}
      />
      <HqFilterOptionGrid
        label="Estado"
        value={status}
        onChange={setStatus}
        columnsClass="grid-cols-1 sm:grid-cols-2"
        options={[
          { value: 'all', label: 'Todos' },
          { value: 'active', label: 'Activa' },
          { value: 'pending', label: 'Pendiente' },
          { value: 'suspended', label: 'Suspendida' },
        ]}
      />
    </HqFilterFormPage>
  );
};

export default SuperadminHQ;
