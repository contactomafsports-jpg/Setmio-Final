import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  Bot,
  Building2,
  Check,
  ChevronRight,
  Clock,
  CreditCard,
  ExternalLink,
  Eye,
  Globe,
  Layers,
  LayoutDashboard,
  LogOut,
  Moon,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Receipt,
  Repeat,
  Search,
  ShieldCheck,
  Sun,
  User,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AuditLogItem } from '../../types/database';
import { SetmioLogo } from '../common/SetmioLogo';
import { HqNavSection, HqRoute } from './hqRoutes';
import { HQ_DIVIDER_LIST_CLASS, HqTaskSheet, useHqShell } from './HqUI';
import { formatCount, formatSpanishDateTime, partitionHqDomains, resolveHqInvoices } from './hqData';

interface HqNavItem {
  id: HqNavSection;
  label: string;
  dockLabel?: string;
  icon: LucideIcon;
  route: HqRoute;
  badge?: string | number;
}

export interface HqShellProps {
  activeSection: HqNavSection;
  onNavigate: (route: HqRoute) => void;
  onOpenActiveClubAdmin: () => void;
  onOpenPlayerMode: () => void;
  onOpenPublicWeb: () => void;
  onLogout: () => void;
  adminEmail: string;
  platformAuditCount?: number;
  platformUsersCount?: number;
  openIncidentsCount?: number;
  activeTenantName?: string;
  latestPlatformAudit?: AuditLogItem[];
  children: React.ReactNode;
}

export const HqShell: React.FC<HqShellProps> = ({
  activeSection,
  onNavigate,
  onOpenActiveClubAdmin,
  onOpenPlayerMode,
  onOpenPublicWeb,
  onLogout,
  adminEmail,
  platformAuditCount = 0,
  platformUsersCount = 0,
  openIncidentsCount = 0,
  activeTenantName,
  latestPlatformAudit = [],
  children,
}) => {
  const { tenants, plans, saasInvoices, theme, toggleTheme, setTheme } = useApp();
  const {
    pageArchetype,
    stickyTitle,
    isTitleCollapsed,
    backAction,
    statusBadge,
    isSidebarCollapsed,
    toggleSidebarCollapsed,
  } = useHqShell();

  const [moreOpen, setMoreOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!notifOpen && !profileMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (notifOpen && notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileMenuOpen && profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [notifOpen, profileMenuOpen]);

  // Derived real notification items (coherent with visible Clientes & platform logs)
  const resolvedInvoices = resolveHqInvoices(saasInvoices, tenants, plans);
  const pendingInvoices = resolvedInvoices.filter(
    (inv) => inv.status === 'pending' || inv.verifactu_status !== 'synced'
  );
  const domainPartition = partitionHqDomains(tenants);
  const pendingDomains = domainPartition.sslPendingAll;
  const latestAudit = latestPlatformAudit.slice(0, 3);
  const notifCount = pendingInvoices.length + pendingDomains.length;

  const primaryNav: HqNavItem[] = [
    { id: 'overview', label: 'Resumen', icon: LayoutDashboard, route: { name: 'overview' } },
    { id: 'tenants', label: 'Clientes', icon: Building2, route: { name: 'tenants' }, badge: tenants.length },
    { id: 'billing', label: 'Facturas', icon: Receipt, route: { name: 'billing' }, badge: resolvedInvoices.length },
    { id: 'plans', label: 'Planes', icon: CreditCard, route: { name: 'plans' } },
  ];

  const platformNav: HqNavItem[] = [
    {
      id: 'subscriptions',
      label: 'Suscripciones',
      icon: Repeat,
      route: { name: 'subscriptions' },
      badge: tenants.length,
    },
    {
      id: 'domains',
      label: 'Dominios',
      icon: Globe,
      route: { name: 'domains' },
      badge: domainPartition.primary.length,
    },
    { id: 'users', label: 'Usuarios', icon: Users, route: { name: 'users' }, badge: platformUsersCount || undefined },
    { id: 'incidents', label: 'Incidencias', icon: AlertCircle, route: { name: 'incidents' }, badge: openIncidentsCount > 0 ? openIncidentsCount : undefined },
    { id: 'audit', label: 'Auditoría', icon: Clock, route: { name: 'audit' }, badge: platformAuditCount },
    { id: 'ai_agent', label: 'Agente IA', icon: Bot, route: { name: 'ai_agent' }, badge: 4 },
    { id: 'home_editor', label: 'Editar Inicio', icon: Layers, route: { name: 'home_editor' } },
  ];

  const showMobileBottomDock = pageArchetype === 'principal';
  const showCollapsedTitle = isTitleCollapsed && Boolean(stickyTitle);
  const isSubPageMode = pageArchetype === 'detalle' || pageArchetype === 'formulario' || pageArchetype === 'secundaria';

  // Active index for floating bottom dock
  let activeDockIndex = 4;
  if (moreOpen) {
    activeDockIndex = 4;
  } else {
    const matched = primaryNav.findIndex((item) => item.id === activeSection);
    activeDockIndex = matched >= 0 ? matched : 4;
  }

  const initials = 'HQ';

  const handleNav = (route: HqRoute) => {
    setMoreOpen(false);
    setNotifOpen(false);
    setProfileMenuOpen(false);
    onNavigate(route);
  };

  return (
    <div
      data-hq-shell="true"
      data-has-dock={showMobileBottomDock ? 'true' : 'false'}
      className={`min-h-screen bg-[#F5F7F8] dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-slate-100 flex flex-col md:flex-row ${
        showMobileBottomDock ? 'pb-[calc(6.75rem+env(safe-area-inset-bottom))] md:pb-0' : 'pb-0'
      } transition-colors duration-200 w-full max-w-full font-sans overflow-x-clip`}
    >
      {/* SIDEBAR LATERAL COLAPSABLE (ESCRITORIO / TABLET) */}
      <aside
        className={`hidden md:flex flex-col bg-white dark:bg-[#071220] border-r border-[#E5E7EB] dark:border-[#1A314D] shrink-0 select-none transition-[width] duration-200 sticky top-0 h-screen ${
          isSidebarCollapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <div
          className={`h-14 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center shrink-0 ${
            isSidebarCollapsed ? 'justify-center px-2' : 'justify-between px-4 gap-2'
          }`}
        >
          {!isSidebarCollapsed && (
            <button
              type="button"
              onClick={() => handleNav({ name: 'overview' })}
              className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
            >
              <SetmioLogo variant="symbol" size="sm" />
              <div className="min-w-0">
                <div className="font-extrabold text-xs text-[#0B1A2D] dark:text-white truncate tracking-tight">
                  Setmio HQ
                </div>
                <div className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold uppercase tracking-wider truncate">
                  Plataforma global
                </div>
              </div>
            </button>
          )}

          <button
            type="button"
            onClick={toggleSidebarCollapsed}
            className="w-10 h-10 rounded-full text-[#64748B] dark:text-slate-300 hover:bg-[#F5F7F8] dark:hover:bg-[#0E2239] hover:text-[#0B1A2D] dark:hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
            title={isSidebarCollapsed ? 'Expandir menú' : 'Contraer menú'}
            aria-label={isSidebarCollapsed ? 'Expandir menú' : 'Contraer menú'}
            aria-expanded={!isSidebarCollapsed}
          >
            {isSidebarCollapsed ? (
              <PanelLeftOpen className="w-[18px] h-[18px]" />
            ) : (
              <PanelLeftClose className="w-[18px] h-[18px]" />
            )}
          </button>
        </div>

        <nav
          aria-label="Navegación principal Superadmin"
          className={`flex-1 overflow-y-auto text-xs ${
            isSidebarCollapsed ? 'p-2.5 space-y-2' : 'p-3 space-y-5'
          }`}
        >
          <div className={isSidebarCollapsed ? 'space-y-1.5' : 'space-y-1'}>
            {!isSidebarCollapsed && (
              <div className="px-3 text-[10px] font-bold text-[#64748B] dark:text-slate-400 uppercase tracking-wider">
                Principal
              </div>
            )}
            {primaryNav.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  title={isSidebarCollapsed ? item.label : undefined}
                  aria-label={item.label}
                  aria-current={isActive ? 'page' : undefined}
                  className={`transition cursor-pointer ${
                    isSidebarCollapsed
                      ? `w-11 h-11 mx-auto flex items-center justify-center rounded-full ${
                          isActive
                            ? 'bg-[#0B1A2D] text-white dark:bg-[#1A314D] dark:text-white shadow-2xs'
                            : 'text-[#64748B] dark:text-slate-300 hover:bg-[#F5F7F8] dark:hover:bg-[#0E2239] hover:text-[#0B1A2D] dark:hover:text-white'
                        }`
                      : `w-full flex items-center justify-between px-3 py-2.5 rounded-full font-bold ${
                          isActive
                            ? 'bg-[#0B1A2D] text-white dark:bg-[#1A314D] dark:text-white shadow-2xs'
                            : 'text-[#64748B] dark:text-slate-300 hover:bg-[#F5F7F8] dark:hover:bg-[#0E2239] hover:text-[#0B1A2D] dark:hover:text-white'
                        }`
                  }`}
                >
                  {isSidebarCollapsed ? (
                    <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={isActive ? 2.3 : 1.9} />
                  ) : (
                    <>
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 shrink-0" strokeWidth={isActive ? 2.3 : 1.9} />
                        <span className="truncate">{item.label}</span>
                      </div>
                      {item.badge !== undefined && (
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold tabular-nums shrink-0 ${
                            isActive
                              ? 'bg-white/15 text-white'
                              : 'bg-[#F5F7F8] text-[#0B1A2D] border border-[#E5E7EB] dark:bg-[#0E2239] dark:text-slate-200 dark:border-[#1A314D]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </button>
              );
            })}
          </div>

          <div
            className={
              isSidebarCollapsed
                ? 'space-y-1.5 pt-2 border-t border-[#E5E7EB]/80 dark:border-[#1A314D]'
                : 'space-y-1'
            }
          >
            {!isSidebarCollapsed && (
              <div className="px-3 text-[10px] font-bold text-[#64748B] dark:text-slate-400 uppercase tracking-wider">
                Plataforma
              </div>
            )}
            {platformNav.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  title={isSidebarCollapsed ? item.label : undefined}
                  aria-label={item.label}
                  aria-current={isActive ? 'page' : undefined}
                  className={`transition cursor-pointer ${
                    isSidebarCollapsed
                      ? `w-11 h-11 mx-auto flex items-center justify-center rounded-full ${
                          isActive
                            ? 'bg-[#0B1A2D] text-white dark:bg-[#1A314D] dark:text-white shadow-2xs'
                            : 'text-[#64748B] dark:text-slate-300 hover:bg-[#F5F7F8] dark:hover:bg-[#0E2239] hover:text-[#0B1A2D] dark:hover:text-white'
                        }`
                      : `w-full flex items-center justify-between px-3 py-2 rounded-full font-semibold ${
                          isActive
                            ? 'bg-[#0B1A2D] text-white dark:bg-[#1A314D] dark:text-white font-bold shadow-2xs'
                            : 'text-[#64748B] dark:text-slate-300 hover:bg-[#F5F7F8] dark:hover:bg-[#0E2239] hover:text-[#0B1A2D] dark:hover:text-white'
                        }`
                  }`}
                >
                  {isSidebarCollapsed ? (
                    <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={isActive ? 2.3 : 1.9} />
                  ) : (
                    <>
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 shrink-0" strokeWidth={isActive ? 2.3 : 1.8} />
                        <span className="truncate">{item.label}</span>
                      </div>
                      {item.badge !== undefined && (
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold tabular-nums shrink-0 ${
                            isActive
                              ? 'bg-white/15 text-white'
                              : 'bg-[#F5F7F8] text-[#0B1A2D] border border-[#E5E7EB] dark:bg-[#0E2239] dark:text-slate-200 dark:border-[#1A314D]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        <div
          className={`border-t border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] flex items-center text-xs shrink-0 ${
            isSidebarCollapsed ? 'justify-center p-2.5' : 'justify-between p-3 gap-2'
          }`}
        >
          <button
            type="button"
            onClick={() => setAccountOpen(true)}
            title={isSidebarCollapsed ? `Superadmin · ${adminEmail}` : undefined}
            aria-label="Abrir menú de cuenta"
            className={`flex items-center text-left cursor-pointer group ${
              isSidebarCollapsed
                ? 'justify-center w-11 h-11 rounded-full hover:bg-white dark:hover:bg-[#0E2239] transition'
                : 'gap-2.5 min-w-0 flex-1'
            }`}
          >
            <div className="w-8 h-8 rounded-full bg-[#0B1A2D] dark:bg-[#1A314D] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0">
              <span className="text-white font-black text-[11px] select-none">{initials}</span>
            </div>
            {!isSidebarCollapsed && (
              <div className="min-w-0">
                <div className="font-bold text-[#0B1A2D] dark:text-white truncate text-[11.5px] group-hover:underline">
                  Superadmin
                </div>
                <div className="text-[10.5px] text-[#64748B] dark:text-slate-400 font-medium truncate">
                  {adminEmail}
                </div>
              </div>
            )}
          </button>

          {!isSidebarCollapsed && (
            <button
              type="button"
              onClick={onLogout}
              className="w-10 h-10 flex items-center justify-center text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-white dark:hover:bg-[#0E2239] rounded-full transition cursor-pointer shrink-0"
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>

      {/* CONTENEDOR PRINCIPAL */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Cabecera Superior Unificada */}
        <div className="sticky top-0 z-40 shrink-0">
          <header
            data-hq-header="true"
            className="relative flex h-14 min-h-14 py-1 w-full px-3.5 sm:px-6 items-center justify-between gap-2.5 bg-[#F5F7F8]/92 dark:bg-[#0B1A2D]/92 backdrop-blur-md border-b border-[#E5E7EB]/85 dark:border-[#1A314D] transition-colors duration-200"
          >
            {/* Left slot: logo swapping smoothly to collapsed title, or back button on sub-pages */}
            <div className="flex items-center gap-2.5 min-w-0 flex-1 min-h-10">
              {isSubPageMode ? (
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  {backAction && pageArchetype !== 'formulario' && (
                    <button
                      type="button"
                      onClick={backAction}
                      className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full inline-flex items-center justify-center bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-[#E5E7EB]/50 dark:hover:bg-[#132A45] transition active:scale-95 cursor-pointer shrink-0"
                      title="Volver"
                      aria-label="Volver"
                    >
                      <ArrowLeft className="w-4.5 h-4.5 stroke-[2.2]" />
                    </button>
                  )}
                  {pageArchetype === 'formulario' && !showCollapsedTitle && (
                    <div className="inline-flex min-w-0 max-w-[140px] sm:max-w-[170px] items-center animate-in fade-in duration-150 motion-reduce:animate-none">
                      <SetmioLogo variant="horizontal" size="md" className="max-w-full" />
                    </div>
                  )}
                  {showCollapsedTitle && (
                    <span className="text-[14.5px] sm:text-[15px] leading-tight font-extrabold text-[#0B1A2D] dark:text-white tracking-tight truncate animate-in fade-in duration-150 motion-reduce:animate-none">
                      {stickyTitle}
                    </span>
                  )}
                </div>
              ) : !showCollapsedTitle ? (
                <button
                  type="button"
                  onClick={() => handleNav({ name: 'overview' })}
                  className="inline-flex min-w-0 max-w-[140px] sm:max-w-[170px] items-center rounded-md p-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B7F229] cursor-pointer animate-in fade-in duration-150 motion-reduce:animate-none"
                  title="Ir al resumen HQ"
                  aria-label="Ir al resumen HQ"
                >
                  <SetmioLogo variant="horizontal" size="md" className="max-w-full" />
                </button>
              ) : (
                <span className="block w-full text-[15.5px] leading-tight font-extrabold text-[#0B1A2D] dark:text-white tracking-tight truncate whitespace-nowrap animate-in fade-in duration-150 motion-reduce:animate-none">
                  {stickyTitle || 'Resumen'}
                </span>
              )}
            </div>

            {/* Right slot */}
            {isSubPageMode ? (
              <div className="flex items-center gap-2 shrink-0">
                {pageArchetype === 'detalle' && showCollapsedTitle && statusBadge ? (
                  <div className="animate-in fade-in duration-150 motion-reduce:animate-none">
                    {statusBadge}
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                {/* Search shortcut to Clientes */}
                <button
                  type="button"
                  onClick={() => handleNav({ name: 'tenants' })}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 hover:bg-white dark:hover:bg-[#0E2239] border border-transparent hover:border-[#E5E7EB] dark:hover:border-[#1A314D] transition cursor-pointer shrink-0"
                  title="Buscar clientes"
                  aria-label="Buscar clientes"
                >
                  <Search className="w-[18px] h-[18px]" />
                </button>

                {/* Theme toggle */}
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="hidden sm:inline-flex w-10 h-10 rounded-full items-center justify-center text-[#0B1A2D] dark:text-slate-200 hover:bg-white dark:hover:bg-[#0E2239] border border-transparent hover:border-[#E5E7EB] dark:hover:border-[#1A314D] transition cursor-pointer shrink-0"
                  title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                  aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                >
                  {theme === 'dark' ? (
                    <Sun className="w-[18px] h-[18px] text-amber-300" />
                  ) : (
                    <Moon className="w-[18px] h-[18px]" />
                  )}
                </button>

                {/* Notificaciones HQ (reales, enlazadas a detalle) */}
                <div className="relative" ref={notifRef}>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen((prev) => !prev);
                      setProfileMenuOpen(false);
                    }}
                    aria-label={notifCount > 0 ? `Notificaciones (${notifCount} pendientes)` : 'Notificaciones'}
                    aria-expanded={notifOpen}
                    className="relative w-10 h-10 rounded-full flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 hover:bg-white dark:hover:bg-[#0E2239] border border-transparent hover:border-[#E5E7EB] dark:hover:border-[#1A314D] transition cursor-pointer shrink-0"
                  >
                    <Bell className="w-[18px] h-[18px]" />
                    {notifCount > 0 && (
                      <span
                        aria-hidden="true"
                        className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#0B1A2D] dark:bg-white text-white dark:text-[#0B1A2D] text-[9.5px] font-extrabold inline-flex items-center justify-center tabular-nums"
                      >
                        {notifCount}
                      </span>
                    )}
                  </button>

                  {notifOpen && (
                    <div
                      role="region"
                      aria-label="Notificaciones HQ"
                      className="absolute right-0 top-full mt-2 w-[min(22rem,calc(100vw-1.75rem))] rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-100 motion-reduce:animate-none"
                    >
                      <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between">
                        <span className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                          Alertas de plataforma
                        </span>
                        <span className="text-[11px] font-bold text-[#64748B] dark:text-slate-400 tabular-nums">
                          {formatCount(notifCount, 'pendiente', 'pendientes')}
                        </span>
                      </div>

                      <div className="max-h-80 overflow-y-auto divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
                        {pendingInvoices.map((inv) => (
                          <button
                            key={`inv-${inv.id}`}
                            type="button"
                            onClick={() => handleNav({ name: 'invoice_detail', id: inv.id })}
                            className="w-full px-4 py-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition flex items-start gap-3 cursor-pointer"
                          >
                            <Receipt className="w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0 mt-0.5" />
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-[#0B1A2D] dark:text-white truncate">
                                Factura {inv.number}
                              </div>
                              <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                                {inv.tenantName} · {inv.status === 'pending' ? 'Cobro pendiente' : 'Veri*factu pendiente'}
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0 mt-0.5" />
                          </button>
                        ))}

                        {pendingDomains.map((item) => (
                          <button
                            key={`dom-${item.domain.id}`}
                            type="button"
                            onClick={() => handleNav({ name: 'domain_detail', id: item.domain.id })}
                            className="w-full px-4 py-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition flex items-start gap-3 cursor-pointer"
                          >
                            <Globe className="w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0 mt-0.5" />
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-[#0B1A2D] dark:text-white truncate">
                                {item.domain.hostname}
                              </div>
                              <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                                {item.tenant.name} · {item.isWwwAlias ? 'Alias www · ' : ''}SSL pendiente
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0 mt-0.5" />
                          </button>
                        ))}

                        {notifCount === 0 && latestAudit.length === 0 && (
                          <div className="px-4 py-6 text-center text-xs text-[#64748B] dark:text-slate-400">
                            Sin alertas pendientes en este momento.
                          </div>
                        )}

                        {latestAudit.map((log) => (
                          <button
                            key={`aud-${log.id}`}
                            type="button"
                            onClick={() => handleNav({ name: 'audit_detail', id: log.id })}
                            className="w-full px-4 py-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition flex items-start gap-3 cursor-pointer"
                          >
                            <Clock className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0 mt-0.5" />
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-[#0B1A2D] dark:text-white truncate">
                                {log.action}
                              </div>
                              <div className="text-[11px] text-[#64748B] dark:text-slate-400 truncate">
                                {formatSpanishDateTime(log.timestamp)}
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0 mt-0.5" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Avatar / Cuenta */}
                <div className="relative" ref={profileRef}>
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof window !== 'undefined' && window.innerWidth < 768) {
                        setAccountOpen(true);
                        return;
                      }
                      setProfileMenuOpen((prev) => !prev);
                      setNotifOpen(false);
                    }}
                    aria-label="Cuenta de superadministrador"
                    aria-expanded={profileMenuOpen}
                    className="w-9 h-9 rounded-full bg-[#0B1A2D] dark:bg-[#1A314D] border border-[#E5E7EB] dark:border-[#1A314D] text-white text-xs font-black flex items-center justify-center cursor-pointer transition hover:opacity-90 shrink-0"
                  >
                    {initials}
                  </button>

                  {profileMenuOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 top-full mt-2 w-64 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100 motion-reduce:animate-none"
                    >
                      <div className="px-3 py-2.5 border-b border-[#E5E7EB] dark:border-[#1A314D] mb-1">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0B1A2D] dark:text-white">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#64748B] dark:text-slate-300" />
                          <span>Superadministrador HQ</span>
                        </div>
                        <div className="text-[11px] font-mono text-[#64748B] dark:text-slate-400 truncate mt-0.5">
                          {adminEmail}
                        </div>
                      </div>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          toggleTheme();
                        }}
                        className="w-full min-h-[42px] px-3 rounded-[14px] text-left text-xs font-bold flex items-center gap-2.5 text-[#0B1A2D] dark:text-slate-100 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                      >
                        {theme === 'dark' ? (
                          <Sun className="w-4 h-4 text-amber-300 shrink-0" />
                        ) : (
                          <Moon className="w-4 h-4 text-[#64748B] shrink-0" />
                        )}
                        <span>{theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onOpenActiveClubAdmin();
                        }}
                        className="w-full min-h-[42px] px-3 rounded-[14px] text-left text-xs font-bold flex items-center gap-2.5 text-[#0B1A2D] dark:text-slate-100 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                      >
                        <Building2 className="w-4 h-4 text-[#64748B] dark:text-slate-300 shrink-0" />
                        <span className="min-w-0 flex flex-col">
                          <span className="leading-tight">Panel club activo</span>
                          {activeTenantName && (
                            <span className="text-[10.5px] font-medium text-[#64748B] dark:text-slate-400 truncate max-w-[170px]">
                              {activeTenantName}
                            </span>
                          )}
                        </span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onOpenPlayerMode();
                        }}
                        className="w-full min-h-[42px] px-3 rounded-[14px] text-left text-xs font-bold flex items-center gap-2.5 text-[#0B1A2D] dark:text-slate-100 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                      >
                        <User className="w-4 h-4 text-[#64748B] dark:text-slate-300 shrink-0" />
                        <span>Modo jugador</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onOpenPublicWeb();
                        }}
                        className="w-full min-h-[42px] px-3 rounded-[14px] text-left text-xs font-bold flex items-center gap-2.5 text-[#0B1A2D] dark:text-slate-100 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                      >
                        <Eye className="w-4 h-4 text-[#64748B] dark:text-slate-300 shrink-0" />
                        <span>Ver web pública</span>
                        <ExternalLink className="w-3 h-3 text-[#64748B] ml-auto" />
                      </button>

                      <div className="my-1 border-t border-[#E5E7EB] dark:border-[#1A314D]" />

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onLogout();
                        }}
                        className="w-full min-h-[42px] px-3 rounded-[14px] text-left text-xs font-bold flex items-center gap-2.5 text-rose-700 dark:text-rose-300 hover:bg-rose-500/10 transition cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 shrink-0" />
                        <span>Cerrar sesión</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </header>
        </div>

        {/* Contenido dinámico */}
        <main className="flex-1 min-w-0 px-4 py-5 sm:p-7 lg:p-9 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* BARRA INFERIOR FLOTANTE EN PÍLDORA (MÓVIL · SOLO PRINCIPAL) */}
      {showMobileBottomDock && (
        <nav
          aria-label="Navegación móvil Superadmin"
          className="fixed bottom-[max(0.625rem,env(safe-area-inset-bottom))] inset-x-3 z-40 mx-auto max-w-md md:hidden pointer-events-none"
        >
          <div className="pointer-events-auto relative rounded-full bg-[#0B1A2D]/95 dark:bg-[color-mix(in_srgb,#FFFFFF_8%,#0B1A2D)]/95 backdrop-blur-md border border-white/[0.18] p-1 shadow-[0_12px_30px_rgba(11,26,45,0.42)] dark:shadow-[0_14px_34px_rgba(3,9,20,0.68)]">
            <div aria-hidden="true" className="absolute inset-1 pointer-events-none grid grid-cols-5">
              <div
                style={{
                  transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  transform: `translateX(${activeDockIndex * 100}%)`,
                }}
                className="h-full w-full rounded-full bg-[#B7F229] shadow-[0_4px_12px_rgba(183,242,41,0.22)] transition-transform duration-[240ms] motion-reduce:transition-none"
              />
            </div>

            <div className="relative z-10 grid grid-cols-5 items-center">
              {primaryNav.map((item, idx) => {
                const Icon = item.icon;
                const isActive = activeDockIndex === idx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.route)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`min-h-[46px] px-1 py-1.5 rounded-full flex flex-col items-center justify-center gap-0.5 text-[11px] leading-none tracking-[-0.01em] transition-colors duration-[220ms] motion-reduce:transition-none cursor-pointer min-w-0 ${
                      isActive ? 'text-[#0B1A2D] font-bold' : 'text-white/80 hover:text-white font-medium'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-transform duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                        isActive ? 'scale-105' : 'scale-100'
                      }`}
                      strokeWidth={isActive ? 2.25 : 1.85}
                    />
                    <span className="whitespace-nowrap truncate max-w-full">
                      {item.dockLabel || item.label}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setMoreOpen((prev) => !prev)}
                aria-expanded={moreOpen}
                aria-label="Más secciones de superadministrador"
                className={`min-h-[46px] px-1 py-1.5 rounded-full flex flex-col items-center justify-center gap-0.5 text-[11px] leading-none tracking-[-0.01em] transition-colors duration-[220ms] motion-reduce:transition-none cursor-pointer min-w-0 ${
                  activeDockIndex === 4 ? 'text-[#0B1A2D] font-bold' : 'text-white/80 hover:text-white font-medium'
                }`}
              >
                <MoreHorizontal
                  className={`w-4 h-4 shrink-0 transition-transform duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    activeDockIndex === 4 ? 'scale-105' : 'scale-100'
                  }`}
                  strokeWidth={activeDockIndex === 4 ? 2.25 : 1.85}
                />
                <span className="whitespace-nowrap">Más</span>
              </button>
            </div>
          </div>
        </nav>
      )}

      {/* SHEET "MÁS" */}
      <HqTaskSheet
        isOpen={moreOpen}
        onClose={() => setMoreOpen(false)}
        title="Más"
        subtitle="Secciones de plataforma y accesos rápidos"
      >
        <div className={HQ_DIVIDER_LIST_CLASS}>
          {platformNav.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 text-left transition cursor-pointer ${
                  isActive
                    ? 'bg-[#0B1A2D] text-white dark:bg-[#1A314D] dark:text-white'
                    : 'hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]/60 text-[#0B1A2D] dark:text-white'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isActive
                        ? 'bg-white/15 text-white'
                        : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D]'
                    }`}
                  >
                    <Icon className="w-4 h-4" strokeWidth={2} />
                  </div>
                  <span className="text-[14px] font-bold truncate">{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 tabular-nums ${
                        isActive
                          ? 'bg-white/15 text-white'
                          : 'bg-[#F5F7F8] text-[#0B1A2D] border border-[#E5E7EB] dark:bg-[#071220] dark:text-slate-200 dark:border-[#1A314D]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
                {isActive ? (
                  <Check className="w-4 h-4 shrink-0" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-3 pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex-1 min-h-[44px] px-3.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-300" />
                <span>Claro</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-[#0B1A2D]" />
                <span>Oscuro</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setMoreOpen(false);
              setAccountOpen(true);
            }}
            className="flex-1 min-h-[44px] px-3.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <User className="w-4 h-4" />
            <span>Mi cuenta</span>
          </button>
        </div>
      </HqTaskSheet>

      {/* SHEET DE CUENTA (MÓVIL Y SIDEBAR) */}
      {accountOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Cuenta de superadministrador"
          className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#071220]/70 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setAccountOpen(false)}
        >
          <div
            className="w-full sm:max-w-sm max-h-[82dvh] rounded-t-[24px] sm:rounded-[24px] bg-white dark:bg-[#0E2239] border-t sm:border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xl flex flex-col overflow-hidden text-[#0B1A2D] dark:text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[#E5E7EB] dark:bg-[#1A314D] mx-auto mt-2.5 sm:hidden shrink-0" />
            <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-[#E5E7EB] dark:border-[#1A314D] shrink-0">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-11 h-11 rounded-full bg-[#0B1A2D] dark:bg-[#1A314D] text-white font-black text-sm flex items-center justify-center shrink-0">
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-[15px] leading-snug truncate">Superadministrador HQ</div>
                  <div className="text-xs font-mono text-[#64748B] dark:text-slate-400 truncate">
                    {adminEmail}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAccountOpen(false)}
                className="w-10 h-10 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
                aria-label="Cerrar menú de cuenta"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto px-4 sm:px-5 py-2 pb-[max(1rem,env(safe-area-inset-bottom))] divide-y divide-[#E5E7EB]/80 dark:divide-[#1A314D]">
              <div className="py-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {theme === 'dark' ? (
                      <Moon className="w-4 h-4 text-amber-300 shrink-0" />
                    ) : (
                      <Sun className="w-4 h-4 text-[#0B1A2D] shrink-0" />
                    )}
                    <span className="text-[13.5px] font-semibold">Apariencia</span>
                  </div>
                  <div className="relative flex items-center bg-[#F5F7F8] dark:bg-[#071220] p-1 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] w-36 shrink-0">
                    <span
                      aria-hidden="true"
                      className={`absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full transition-transform duration-200 pointer-events-none ${
                        theme === 'dark'
                          ? 'left-1 translate-x-full bg-[#132A45] border border-[#1A314D]'
                          : 'left-1 translate-x-0 bg-white border border-[#E5E7EB] shadow-2xs'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setTheme('light')}
                      className={`relative z-10 flex-1 py-1.5 rounded-full text-xs flex items-center justify-center gap-1 cursor-pointer ${
                        theme !== 'dark' ? 'text-[#0B1A2D] font-bold' : 'text-slate-400 font-semibold'
                      }`}
                    >
                      <Sun className="w-3.5 h-3.5" />
                      <span>Claro</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTheme('dark')}
                      className={`relative z-10 flex-1 py-1.5 rounded-full text-xs flex items-center justify-center gap-1 cursor-pointer ${
                        theme === 'dark' ? 'text-white font-bold' : 'text-[#64748B] font-semibold'
                      }`}
                    >
                      <Moon className="w-3.5 h-3.5" />
                      <span>Oscuro</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="py-1.5 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    onOpenActiveClubAdmin();
                  }}
                  className="w-full min-h-[46px] flex items-center justify-between gap-3 px-2 py-2 rounded-xl hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-100 text-[13.5px] font-semibold transition text-left cursor-pointer"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Building2 className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
                    <span className="min-w-0 flex flex-col">
                      <span className="leading-tight">Panel club activo</span>
                      {activeTenantName && (
                        <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 truncate">
                          {activeTenantName}
                        </span>
                      )}
                    </span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    onOpenPlayerMode();
                  }}
                  className="w-full min-h-[46px] flex items-center justify-between gap-3 px-2 py-2 rounded-xl hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-100 text-[13.5px] font-semibold transition text-left cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <User className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
                    <span>Modo jugador</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    onOpenPublicWeb();
                  }}
                  className="w-full min-h-[46px] flex items-center justify-between gap-3 px-2 py-2 rounded-xl hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-100 text-[13.5px] font-semibold transition text-left cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Eye className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
                    <span>Ver web pública</span>
                  </span>
                  <ExternalLink className="w-4 h-4 text-[#64748B] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    onLogout();
                  }}
                  className="w-full min-h-[46px] flex items-center gap-3 px-2 py-2 rounded-xl text-rose-700 dark:text-rose-300 hover:bg-rose-500/10 text-[13.5px] font-semibold transition text-left cursor-pointer"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span>Cerrar sesión</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
