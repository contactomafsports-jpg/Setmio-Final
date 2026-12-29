import React, { useEffect, useRef, useState } from 'react';
import { useApp, AdminTab } from '../../context/AppContext';
import {
  LogOut,
  X,
  User,
  ChevronRight,
  ChevronDown,
  Check,
  Sun,
  Moon,
  Globe,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { AdminHeader } from './AdminHeader';
import { PrivateMobileNav } from '../common/PrivateMobileNav';
import { OfficialFlag } from '../common/OfficialFlag';
import { getAdminNavConfig, AdminNavItem, canAccessAdminTab } from '../../lib/adminNavigation';
import {
  adminT,
  formatAdminUserDisplayName,
  getClubActiveLanguages,
} from '../../lib/adminI18n';
import { getDemoRoleOptions } from '../../lib/demoRoles';
import { SetmioLogo } from '../common/SetmioLogo';
import { buildClubAdminPath } from '../../lib/bookingStatus';
import { NewBookingModal } from './NewBookingModal';
import { NewMatchModal } from './NewMatchModal';
import { AdminAIChatModal } from './AdminAIChatModal';
import { getInitials } from './modalShared';
import {
  AdminShellProvider,
  AdminTaskSheet,
  ADMIN_DIVIDER_LIST_CLASS,
  useAdminShell,
} from './AdminUI';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const AdminLayoutShell: React.FC<AdminLayoutProps> = ({ children }) => {
  const {
    currentTenant,
    adminTab,
    setAdminTab,
    currentUser,
    logoutOrExitDemo,
    setSelectedCustomerId,
    isMultiVenue,
    venues,
    triggerDemoToast,
    adminLanguage,
    setAdminLanguage,
    isAdminPanelOpen,
    setIsAdminPanelOpen,
    adminTheme,
    setTheme,
    toggleTheme,
    bookings,
    openMatches,
    bookingFormSheet,
    closeBookingFormSheet,
    matchFormSheet,
    closeMatchFormSheet,
    switchDemoAccount,
    activeDemoAccount,
    currentView,
    isWhiteLabelPlayerPreview,
    consumeScrollSnapshot,
    clearMatchDetailReturnTab,
  } = useApp();

  const { pageArchetype, heroOverlayHeader, isSidebarCollapsed, toggleSidebarCollapsed } = useAdminShell();
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isProfileLangExpanded, setIsProfileLangExpanded] = useState(false);
  const displayUserName = formatAdminUserDisplayName(
    currentUser.name,
    currentUser.role,
    adminLanguage
  );
  const skipMoreScrollRestoreRef = useRef(false);

  useEffect(() => {
    if (!isProfileModalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsProfileModalOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isProfileModalOpen]);

  const navConfig = getAdminNavConfig(currentTenant, currentUser, isMultiVenue, venues, adminLanguage);

  useEffect(() => {
    const root = document.documentElement;
    if (navConfig.isReception) {
      root.style.removeProperty('--color-primary');
      root.style.removeProperty('--color-secondary');
      root.style.removeProperty('--color-accent');
      return;
    }
    const branding = currentTenant.branding;
    root.style.setProperty('--color-primary', branding?.primaryColor || '#0B1A2D');
    root.style.setProperty('--color-secondary', branding?.secondaryColor || '#64748B');
    root.style.setProperty('--color-accent', branding?.accentColor || '#B7F229');
    return () => {
      root.style.removeProperty('--color-primary');
      root.style.removeProperty('--color-secondary');
      root.style.removeProperty('--color-accent');
    };
  }, [currentTenant.branding, navConfig.isReception]);
  const activeClubLanguages = getClubActiveLanguages(currentTenant);
  const isClubAdmin = currentTenant?.type === 'PADEL_CLUB';
  const {
    roleTitle,
    roleSubtitle,
    isReception,
    hasPhysicalInfrastructure,
    primaryItems,
    secondaryItems,
    allItems,
  } = navConfig;

  const scopedRoleOptions = getDemoRoleOptions({
    activeDemoAccount,
    currentUserRole: currentUser.role,
    currentView,
    isWhiteLabelPlayerPreview,
    language: isClubAdmin ? adminLanguage : undefined,
  });

  const handleSelectTab = (tab: AdminTab) => {
    if (!canAccessAdminTab(tab, navConfig)) {
      triggerDemoToast(
        'Acceso restringido',
        'Esta sección es exclusiva del administrador del club.',
        'warning'
      );
      return;
    }
    if (tab === 'courts_management' && !hasPhysicalInfrastructure && !navConfig.isOrganizer) {
      triggerDemoToast(
        'Módulo Restringido',
        'La gestión de pistas e instalaciones físicas requiere infraestructura propia.',
        'warning'
      );
      return;
    }

    if (isAdminPanelOpen) {
      skipMoreScrollRestoreRef.current = true;
    }
    const isSameTab = tab === adminTab;

    if (tab === 'customers') {
      setSelectedCustomerId(null);
      if (
        typeof window !== 'undefined' &&
        /\/gestion\/(?:clientes|jugadores|socios)\/[^/]+/.test(window.location.pathname) &&
        !window.location.pathname.endsWith('/grupos') &&
        !window.location.pathname.endsWith('/nuevo')
      ) {
        window.history.pushState({}, '', buildClubAdminPath('/gestion/clientes', currentTenant.slug));
      }
    }
    consumeScrollSnapshot(`origin:${tab}`);
    consumeScrollSnapshot('origin:dashboard_matches_x');
    clearMatchDetailReturnTab();
    setAdminTab(tab);
    setIsAdminPanelOpen(false);
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: (isSameTab ? 'smooth' : 'instant') as ScrollBehavior,
    });
  };

  // Barra inferior móvil solo en Principal; oculta en Secundaria, Detalle y Formularios
  const showMobileBottomDock = pageArchetype === 'principal';

  // Simple 1-column list for "Más" strictly excluding primary dock destinations/labels (no duplicates, no mixed create grid)
  const primaryIds = new Set(primaryItems.slice(0, 4).map((p) => p.id));
  const primaryLabels = new Set(primaryItems.slice(0, 4).map((p) => p.label.trim().toLowerCase()));
  const moreListItems: AdminNavItem[] = secondaryItems.filter(
    (item) => !primaryIds.has(item.id) && !primaryLabels.has(item.label.trim().toLowerCase())
  );

  return (
    <div
      data-admin-shell
      data-has-dock={showMobileBottomDock ? 'true' : 'false'}
      className={`min-h-screen bg-[#F5F7F8] dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-slate-100 flex flex-col md:flex-row ${
        showMobileBottomDock ? 'pb-[calc(6.75rem+env(safe-area-inset-bottom))] md:pb-0' : 'pb-0'
      } w-full max-w-full font-sans`}
    >
      {/* SIDEBAR LATERAL COLAPSABLE (ESCRITORIO / TABLET) */}
      <aside
        className={`hidden md:flex flex-col bg-white dark:bg-[#071220] border-r border-[#E5E7EB] dark:border-[#1A314D] shrink-0 select-none transition-[width] duration-200 ${
          isSidebarCollapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <div
          className={`h-14 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center shrink-0 ${
            isSidebarCollapsed ? 'justify-center px-2' : 'justify-between px-4 gap-2'
          }`}
        >
          {!isSidebarCollapsed && (
            <div className="flex items-center gap-2.5 min-w-0">
              <SetmioLogo variant="symbol" size="sm" />
              <div className="min-w-0">
                <div className="font-extrabold text-xs text-[#0B1A2D] dark:text-white truncate tracking-tight">
                  {isReception ? 'Setmio · Recepción' : roleTitle}
                </div>
                <div className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold uppercase tracking-wider truncate">
                  {isReception ? 'Mostrador operativo' : roleSubtitle}
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={toggleSidebarCollapsed}
            className="w-10 h-10 rounded-full text-[#64748B] dark:text-slate-300 hover:bg-[#F5F7F8] dark:hover:bg-[#0E2239] hover:text-[#0B1A2D] dark:hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
            title={isSidebarCollapsed ? adminT(adminLanguage, 'nav.expandMenu') : adminT(adminLanguage, 'nav.collapseMenu')}
            aria-label={isSidebarCollapsed ? adminT(adminLanguage, 'nav.expandMenu') : adminT(adminLanguage, 'nav.collapseMenu')}
            aria-expanded={!isSidebarCollapsed}
          >
            {isSidebarCollapsed ? (
              <PanelLeftOpen className="w-[18px] h-[18px]" />
            ) : (
              <PanelLeftClose className="w-[18px] h-[18px]" />
            )}
          </button>
        </div>

        <div
          className={`flex-1 overflow-y-auto text-xs scrollbar-thin ${
            isSidebarCollapsed ? 'p-2.5 space-y-2' : 'p-3 space-y-5'
          }`}
        >
          {isReception ? (
            <div className={isSidebarCollapsed ? 'space-y-1.5' : 'space-y-1'}>
              {!isSidebarCollapsed && (
                <div className="px-3 text-[10px] font-bold text-[#64748B] uppercase tracking-wider">
                  {adminT(adminLanguage, 'nav.group.operations')}
                </div>
              )}
              {allItems.map((tab) => {
                const Icon = tab.icon;
                const isActive =
                  adminTab === tab.id ||
                  (tab.id === 'agenda' &&
                    (adminTab === 'all_bookings' ||
                      adminTab === 'bookings' ||
                      adminTab === 'booking_detail' ||
                      adminTab === 'edit_booking' ||
                      adminTab === 'new_booking')) ||
                  (tab.id === 'matches' && adminTab === 'new_match') ||
                  (tab.id === 'staff' && adminTab === 'new_staff') ||
                  (tab.id === 'customers' && adminTab === 'new_customer') ||
                  (tab.id === 'shop' && adminTab === 'new_product') ||
                  (tab.id === 'pos_cafe' && adminTab === 'new_cafe_product');
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSelectTab(tab.id)}
                    title={isSidebarCollapsed ? tab.label : undefined}
                    aria-label={tab.label}
                    className={`transition cursor-pointer ${
                      isSidebarCollapsed
                        ? `w-11 h-11 mx-auto flex items-center justify-center rounded-full ${
                            isActive
                              ? 'bg-[#B7F229] text-[#0B1A2D] shadow-2xs'
                              : 'text-[#64748B] dark:text-slate-300 hover:bg-[#F5F7F8] dark:hover:bg-[#0E2239] hover:text-[#0B1A2D] dark:hover:text-white'
                          }`
                        : `w-full flex items-center justify-between px-3 py-2.5 rounded-full font-bold ${
                            isActive
                              ? 'bg-[#B7F229] text-[#0B1A2D] shadow-2xs'
                              : 'text-[#64748B] dark:text-slate-300 hover:bg-[#F5F7F8] dark:hover:bg-[#0E2239] hover:text-[#0B1A2D] dark:hover:text-white'
                          }`
                    }`}
                  >
                    {isSidebarCollapsed ? (
                      <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={isActive ? 2.4 : 1.9} />
                    ) : (
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 shrink-0" strokeWidth={isActive ? 2.4 : 1.9} />
                        <span className="truncate">{tab.label}</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <>
              <div className={isSidebarCollapsed ? 'space-y-1.5' : 'space-y-1'}>
                {!isSidebarCollapsed && (
                  <div className="px-3 text-[10px] font-bold text-[#64748B] uppercase tracking-wider">
                    {adminT(adminLanguage, 'nav.group.primary')}
                  </div>
                )}
                {primaryItems.map((tab) => {
                  const Icon = tab.icon;
                  const isActive =
                    adminTab === tab.id ||
                    (tab.id === 'agenda' &&
                      (adminTab === 'all_bookings' ||
                        adminTab === 'bookings' ||
                        adminTab === 'booking_detail' ||
                        adminTab === 'edit_booking' ||
                        adminTab === 'new_booking')) ||
                    (tab.id === 'matches' && adminTab === 'new_match') ||
                    (tab.id === 'pos_cafe' && adminTab === 'new_cafe_product');
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleSelectTab(tab.id)}
                      title={isSidebarCollapsed ? tab.label : undefined}
                      aria-label={tab.label}
                      className={`transition cursor-pointer ${
                        isSidebarCollapsed
                          ? `w-11 h-11 mx-auto flex items-center justify-center rounded-full ${
                              isActive
                                ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] shadow-2xs'
                                : 'text-[#64748B] dark:text-slate-300 hover:bg-[#F5F7F8] dark:hover:bg-[#0E2239] hover:text-[#0B1A2D] dark:hover:text-white'
                            }`
                          : `w-full flex items-center justify-between px-3 py-2.5 rounded-full font-bold ${
                              isActive
                                ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] shadow-2xs'
                                : 'text-[#64748B] dark:text-slate-300 hover:bg-[#F5F7F8] dark:hover:bg-[#0E2239] hover:text-[#0B1A2D] dark:hover:text-white'
                            }`
                      }`}
                    >
                      {isSidebarCollapsed ? (
                        <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={isActive ? 2.4 : 1.9} />
                      ) : (
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon className="w-4 h-4 shrink-0" strokeWidth={isActive ? 2.4 : 1.9} />
                          <span className="truncate">{tab.label}</span>
                        </div>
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
                  <div className="px-3 text-[10px] font-bold text-[#64748B] uppercase tracking-wider">
                    {adminT(adminLanguage, 'nav.group.modules')}
                  </div>
                )}
                {secondaryItems.map((tab) => {
                  const Icon = tab.icon;
                  const isActive =
                    adminTab === tab.id ||
                    (tab.id === 'staff' && adminTab === 'new_staff') ||
                    (tab.id === 'customers' && adminTab === 'new_customer') ||
                    (tab.id === 'shop' && adminTab === 'new_product');
                  const isAi = tab.id === 'ai_agent';
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleSelectTab(tab.id)}
                      title={isSidebarCollapsed ? tab.label : undefined}
                      aria-label={tab.label}
                      className={`transition cursor-pointer ${
                        isSidebarCollapsed
                          ? `w-11 h-11 mx-auto flex items-center justify-center rounded-full ${
                              isActive
                                ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] shadow-2xs'
                                : isAi
                                  ? 'text-[#0B1A2D] dark:text-white bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 hover:bg-[#8B5CF6]/22'
                                  : 'text-[#64748B] dark:text-slate-300 hover:bg-[#F5F7F8] dark:hover:bg-[#0E2239] hover:text-[#0B1A2D] dark:hover:text-white'
                            }`
                          : `w-full flex items-center justify-between px-3 py-2 rounded-full font-semibold ${
                              isActive
                                ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] font-bold shadow-2xs'
                                : 'text-[#64748B] dark:text-slate-300 hover:bg-[#F5F7F8] dark:hover:bg-[#0E2239] hover:text-[#0B1A2D] dark:hover:text-white'
                            }`
                      }`}
                    >
                      {isSidebarCollapsed ? (
                        <Icon
                          className={`w-[18px] h-[18px] shrink-0 ${
                            isActive
                              ? 'text-[#B7F229] dark:text-[#0B1A2D]'
                              : isAi
                                ? 'text-[#8B5CF6]'
                                : 'text-[#64748B] dark:text-slate-300'
                          }`}
                          strokeWidth={isActive ? 2.3 : 1.9}
                        />
                      ) : (
                        <>
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Icon
                              className={`w-4 h-4 shrink-0 ${
                                isActive
                                  ? 'text-[#B7F229] dark:text-[#0B1A2D]'
                                  : isAi
                                    ? 'text-[#8B5CF6]'
                                    : 'text-[#64748B] dark:text-slate-400'
                              }`}
                              strokeWidth={isActive ? 2.3 : 1.8}
                            />
                            <span className="truncate">{tab.label}</span>
                          </div>
                          {tab.badge && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full font-bold tabular-nums shrink-0 bg-[#F5F7F8] text-[#0B1A2D] border border-[#E5E7EB] dark:bg-[#071220] dark:text-slate-200 dark:border-[#1A314D]">
                              {tab.badge}
                            </span>
                          )}
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        <div
          className={`border-t border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] flex items-center text-xs shrink-0 ${
            isSidebarCollapsed ? 'justify-center p-2.5' : 'justify-between p-3'
          }`}
        >
          <button
            type="button"
            onClick={() => setIsProfileModalOpen(true)}
            title={isSidebarCollapsed ? `${adminT(adminLanguage, 'nav.account')} · ${displayUserName}` : undefined}
            aria-label={`${adminT(adminLanguage, 'nav.account')} · ${displayUserName}`}
            className={`flex items-center text-left cursor-pointer group ${
              isSidebarCollapsed ? 'justify-center w-11 h-11 rounded-full hover:bg-white dark:hover:bg-[#0E2239] transition' : 'gap-2 min-w-0 flex-1'
            }`}
          >
            <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-[#E5E7EB] dark:border-[#1A314D] bg-[#0B1A2D] flex items-center justify-center aspect-square">
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={displayUserName}
                  className="w-full h-full object-cover block aspect-square"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <span className="text-[#B7F229] font-black text-xs bg-[#0B1A2D] w-full h-full flex items-center justify-center select-none">
                  {getInitials(currentUser.name)}
                </span>
              )}
            </div>
            {!isSidebarCollapsed && (
              <div className="min-w-0">
                <div className="font-bold text-[#0B1A2D] dark:text-white truncate text-[11px] group-hover:underline">
                  {displayUserName}
                </div>
                <div className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold truncate">
                  {isReception ? `${adminT(adminLanguage, 'role.reception.title')} · ${currentTenant.shortName}` : roleSubtitle}
                </div>
              </div>
            )}
          </button>

          {!isSidebarCollapsed && (
            <button
              type="button"
              onClick={logoutOrExitDemo}
              className="w-10 h-10 flex items-center justify-center text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-white dark:hover:bg-[#0E2239] rounded-full transition cursor-pointer shrink-0"
              title={adminT(adminLanguage, 'nav.logoutDemo')}
              aria-label={adminT(adminLanguage, 'nav.logoutDemo')}
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>

      {/* CONTENEDOR PRINCIPAL */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Cabecera Superior Unificada (o superpuesta sobre hero si heroOverlayHeader) */}
        <div
          className={
            heroOverlayHeader
              ? 'sticky top-0 z-40 h-0 overflow-visible pointer-events-none shrink-0'
              : 'sticky top-0 z-40 shrink-0'
          }
        >
          <AdminHeader
            onOpenProfileModal={() => setIsProfileModalOpen(true)}
            onSelectTab={handleSelectTab}
          />
        </div>

        {/* Contenido Dinámico */}
        <main className="flex-1 min-w-0 px-4 py-5 sm:p-7 lg:p-9 max-w-7xl w-full mx-auto animate-demo-content-enter motion-reduce:animate-none">
          {children}
        </main>
      </div>

      {/* BARRA INFERIOR MÓVIL UNIFICADA (Solo Principal; oculta en Secundaria, Detalle y Formularios) */}
      {showMobileBottomDock && (
        <PrivateMobileNav
          currentTab={adminTab}
          onSelectTab={handleSelectTab}
          onMore={() => setIsAdminPanelOpen(!isAdminPanelOpen)}
          moreOpen={isAdminPanelOpen}
        />
      )}

      {/* SHEET "MÁS": Lista simple de una sola columna sin duplicados ni mezclar crear/navegar */}
      <AdminTaskSheet
        isOpen={isAdminPanelOpen}
        onClose={() => setIsAdminPanelOpen(false)}
        shouldRestoreScrollOnClose={() => {
          if (skipMoreScrollRestoreRef.current) {
            skipMoreScrollRestoreRef.current = false;
            return false;
          }
          return true;
        }}
        title={adminT(adminLanguage, 'nav.more')}
        subtitle={navConfig.isReception ? 'Mostrador operativo' : adminT(adminLanguage, 'nav.moreModulesTitle')}
      >
        <div className={ADMIN_DIVIDER_LIST_CLASS}>
          {moreListItems.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              adminTab === tab.id ||
              (tab.id === 'staff' && adminTab === 'new_staff') ||
              (tab.id === 'customers' && adminTab === 'new_customer') ||
              (tab.id === 'shop' && adminTab === 'new_product');
            const isAi = tab.id === 'ai_agent';

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                className={`w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 text-left transition cursor-pointer ${
                  isActive
                    ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                    : 'hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]/60 text-[#0B1A2D] dark:text-white'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isActive
                        ? 'bg-[#B7F229] text-[#0B1A2D] dark:bg-[#0B1A2D] dark:text-[#B7F229]'
                        : isAi
                          ? 'bg-[#8B5CF6] text-white'
                          : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D]'
                    }`}
                  >
                    <Icon className="w-4 h-4" strokeWidth={2} />
                  </div>
                  <span className="text-[14px] font-bold truncate">{tab.label}</span>
                  {tab.badge && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 bg-[#F5F7F8] text-[#0B1A2D] border border-[#E5E7EB] dark:bg-[#071220] dark:text-slate-200 dark:border-[#1A314D]">
                      {tab.badge}
                    </span>
                  )}
                </div>

                {isActive ? (
                  <Check className="w-4 h-4 text-[#B7F229] dark:text-[#0B1A2D] shrink-0" />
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
            {adminTheme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-[#B7F229]" />
                <span>{adminT(adminLanguage, 'nav.lightMode')}</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-[#0B1A2D]" />
                <span>{adminT(adminLanguage, 'nav.darkMode')}</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsAdminPanelOpen(false);
              setIsProfileModalOpen(true);
            }}
            className="flex-1 min-h-[44px] px-3.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <User className="w-4 h-4" />
            <span>{adminT(adminLanguage, 'nav.myAccount')}</span>
          </button>
        </div>
      </AdminTaskSheet>

      {/* Sheet ligero de Cuenta (desde "Más") */}
      {isProfileModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={adminT(adminLanguage, 'nav.account')}
          className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#071220]/70 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setIsProfileModalOpen(false)}
        >
          <div
            className="w-full sm:max-w-sm max-h-[80dvh] rounded-t-[24px] sm:rounded-[24px] bg-white dark:bg-[#0E2239] border-t sm:border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xl flex flex-col overflow-hidden text-[#0B1A2D] dark:text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[#E5E7EB] dark:bg-[#1A314D] mx-auto mt-2.5 sm:hidden shrink-0" />

            {/* Cabecera ligera de usuario */}
            <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-[#E5E7EB] dark:border-[#1A314D] shrink-0">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                {currentUser.avatarUrl ? (
                  <img
                    src={currentUser.avatarUrl}
                    alt={displayUserName}
                    className="w-11 h-11 rounded-full object-cover border border-[#E5E7EB] dark:border-[#1A314D] shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-[#0B1A2D] text-[#B7F229] font-black text-sm flex items-center justify-center shrink-0">
                    {getInitials(currentUser.name)}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-[15px] leading-snug truncate">{displayUserName}</div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                    {isReception ? adminT(adminLanguage, 'role.reception.subtitle') : roleSubtitle} · {currentTenant.shortName}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsProfileModalOpen(false)}
                className="w-10 h-10 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
                aria-label={adminT(adminLanguage, 'nav.closeAccountMenu')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto px-4 sm:px-5 py-2 pb-[max(1rem,env(safe-area-inset-bottom))] divide-y divide-[#E5E7EB]/80 dark:divide-[#1A314D]">
              {/* Apariencia e Idioma rápidos */}
              <div className="py-3 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {adminTheme === 'dark' ? (
                      <Moon className="w-4 h-4 text-[#B7F229] shrink-0" />
                    ) : (
                      <Sun className="w-4 h-4 text-[#0B1A2D] shrink-0" />
                    )}
                    <span className="text-[13.5px] font-semibold">{adminT(adminLanguage, 'nav.appearance')}</span>
                  </div>
                  <div className="relative flex items-center bg-[#F5F7F8] dark:bg-[#071220] p-1 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] w-36 shrink-0">
                    <span
                      aria-hidden="true"
                      className={`absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full transition-transform duration-200 pointer-events-none ${
                        adminTheme === 'dark'
                          ? 'left-1 translate-x-full bg-[#132A45] border border-[#1A314D]'
                          : 'left-1 translate-x-0 bg-white border border-[#E5E7EB] shadow-2xs'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setTheme('light')}
                      className={`relative z-10 flex-1 py-1.5 rounded-full text-xs flex items-center justify-center gap-1 cursor-pointer ${
                        adminTheme !== 'dark' ? 'text-[#0B1A2D] font-bold' : 'text-slate-400 font-semibold'
                      }`}
                    >
                      <Sun className="w-3.5 h-3.5" />
                      <span>{adminT(adminLanguage, 'common.light')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTheme('dark')}
                      className={`relative z-10 flex-1 py-1.5 rounded-full text-xs flex items-center justify-center gap-1 cursor-pointer ${
                        adminTheme === 'dark' ? 'text-[#B7F229] font-bold' : 'text-[#64748B] font-semibold'
                      }`}
                    >
                      <Moon className="w-3.5 h-3.5" />
                      <span>{adminT(adminLanguage, 'common.dark')}</span>
                    </button>
                  </div>
                </div>

                {isClubAdmin && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Globe className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                        <span className="text-[13.5px] font-semibold">
                          {adminT(adminLanguage, 'nav.language')}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsProfileLangExpanded((prev) => !prev)}
                        className="flex items-center gap-2 px-3 py-1.5 min-h-[36px] rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-slate-100 cursor-pointer transition whitespace-nowrap"
                      >
                        <OfficialFlag code={adminLanguage} />
                        <span>
                          {activeClubLanguages.find((l) => l.code === adminLanguage)?.nativeName || 'Español'}
                        </span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
                            isProfileLangExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>

                    {isProfileLangExpanded && (
                      <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar pt-1">
                        {activeClubLanguages.map((l) => {
                          const isSelected = adminLanguage === l.code;
                          return (
                            <button
                              key={l.code}
                              type="button"
                              onClick={() => {
                                setAdminLanguage(l.code);
                                setIsProfileLangExpanded(false);
                              }}
                              className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-full text-xs whitespace-nowrap shrink-0 transition cursor-pointer border ${
                                isSelected
                                  ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:border-[#B7F229] dark:text-[#0B1A2D] font-bold'
                                  : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <OfficialFlag code={l.code} />
                              <span>{l.nativeName}</span>
                              {isSelected && <Check className="w-3 h-3 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Cambio de rol limitado estrictamente a esta demo */}
              {scopedRoleOptions.length > 1 && (
                <div className="py-3 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    {adminT(adminLanguage, 'nav.demoRoles')}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {scopedRoleOptions.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          setIsProfileModalOpen(false);
                          switchDemoAccount(activeDemoAccount, option.subRole);
                        }}
                        className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer inline-flex items-center gap-1 ${
                          option.active
                            ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                            : 'bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200'
                        }`}
                      >
                        <span>{option.label}</span>
                        {option.brand === 'Marca blanca' && (
                          <span
                            className={`text-[10px] font-semibold ${
                              option.active ? 'opacity-80' : 'text-[#64748B] dark:text-slate-400'
                            }`}
                          >
                            · {option.brandLabel}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Acciones ligeras */}
              <div className="py-1.5 space-y-0.5">
                {canAccessAdminTab('settings', navConfig) && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileModalOpen(false);
                      handleSelectTab('settings');
                    }}
                    className="w-full min-h-[46px] flex items-center justify-between gap-3 px-2 py-2 rounded-xl hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-100 text-[13.5px] font-semibold transition text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-3">
                      <Settings className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
                      <span>{adminT(adminLanguage, 'nav.clubSettings')}</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setIsProfileModalOpen(false);
                    logoutOrExitDemo();
                  }}
                  className="w-full min-h-[46px] flex items-center gap-3 px-2 py-2 rounded-xl text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[13.5px] font-semibold transition text-left cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
                  <span>{adminT(adminLanguage, 'nav.logout')}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sheets unificados 92-96% de Nueva/Editar Reserva y Nueva/Editar Partida */}
      {bookingFormSheet?.open && (
        <NewBookingModal
          isOpen={true}
          onClose={closeBookingFormSheet}
          variant="sheet"
          syncAgendaDate={bookingFormSheet.syncAgendaDate ?? false}
          editingBooking={
            bookingFormSheet.mode === 'edit' && bookingFormSheet.bookingId
              ? bookings.find((b) => b.id === bookingFormSheet.bookingId) || null
              : null
          }
          defaultDate={bookingFormSheet.draft?.date}
          defaultTime={bookingFormSheet.draft?.time}
          defaultCourtId={bookingFormSheet.draft?.courtId}
          defaultVenueId={bookingFormSheet.draft?.venueId}
          defaultCustomerId={bookingFormSheet.draft?.customerId}
          defaultCustomerName={bookingFormSheet.draft?.customerName}
        />
      )}

      {matchFormSheet?.open && (
        <NewMatchModal
          isOpen={true}
          onClose={closeMatchFormSheet}
          variant="sheet"
          editingMatch={
            matchFormSheet.mode === 'edit' && matchFormSheet.matchId
              ? openMatches.find((m) => m.id === matchFormSheet.matchId) || null
              : null
          }
          defaultDate={matchFormSheet.defaultDate}
          defaultCourtId={matchFormSheet.defaultCourtId}
          defaultVenueId={matchFormSheet.defaultVenueId}
        />
      )}

      {/* Chat directo de gestión del Agente IA */}
      <AdminAIChatModal />
    </div>
  );
};

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const { adminTab, currentTenant, currentUser, isMultiVenue, venues, adminLanguage } = useApp();
  const navConfig = getAdminNavConfig(currentTenant, currentUser, isMultiVenue, venues, adminLanguage);
  const primaryTabIds = navConfig.primaryItems.slice(0, 4).map((item) => item.id);

  return (
    <AdminShellProvider adminTab={adminTab} primaryTabIds={primaryTabIds}>
      <AdminLayoutShell>{children}</AdminLayoutShell>
    </AdminShellProvider>
  );
};

export default AdminLayout;
