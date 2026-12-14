import React, { useEffect, useState } from 'react';
import { useApp, AdminTab } from '../../context/AppContext';
import { LogOut, X, User, ChevronRight, Check, Sun, Moon } from 'lucide-react';
import { AdminHeader } from './AdminHeader';
import { PrivateMobileNav } from '../common/PrivateMobileNav';
import { getAdminNavConfig, AdminNavItem } from '../../lib/adminNavigation';
import { SetmioLogo } from '../common/SetmioLogo';
import { buildClubAdminPath } from '../../lib/bookingStatus';
import { NewBookingModal } from './NewBookingModal';
import { NewMatchModal } from './NewMatchModal';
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
    t,
    isAdminPanelOpen,
    setIsAdminPanelOpen,
    adminTheme,
    toggleAdminTheme,
    bookings,
    openMatches,
    bookingFormSheet,
    closeBookingFormSheet,
    matchFormSheet,
    closeMatchFormSheet,
  } = useApp();

  const { pageArchetype } = useAdminShell();
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const branding = currentTenant.branding;
    root.style.setProperty('--color-primary', branding?.primaryColor || '#0B1A2D');
    root.style.setProperty('--color-secondary', branding?.secondaryColor || '#64748B');
    root.style.setProperty('--color-accent', branding?.accentColor || '#B7F229');
    return () => {
      root.style.removeProperty('--color-primary');
      root.style.removeProperty('--color-secondary');
      root.style.removeProperty('--color-accent');
    };
  }, [currentTenant.branding]);

  const navConfig = getAdminNavConfig(currentTenant, currentUser, isMultiVenue, venues);
  const {
    roleTitle,
    roleSubtitle,
    isReception,
    hasPhysicalInfrastructure,
    primaryItems,
    secondaryItems,
    allItems,
  } = navConfig;

  const handleSelectTab = (tab: AdminTab) => {
    if (tab === 'courts_management' && !hasPhysicalInfrastructure && !navConfig.isOrganizer) {
      triggerDemoToast(
        'Módulo Restringido',
        'La gestión de pistas e instalaciones físicas requiere infraestructura propia.',
        'warning'
      );
      return;
    }

    if (tab === 'customers') {
      setSelectedCustomerId(null);
      if (typeof window !== 'undefined' && window.location.pathname.includes('/gestion/jugadores/')) {
        window.history.pushState({}, '', buildClubAdminPath('/gestion/jugadores', currentTenant.slug));
      }
    }
    setAdminTab(tab);
    setIsAdminPanelOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Bottom bar appears on BOTH 'principal' and 'secundaria', hidden on 'detalle' & 'formulario'
  const showMobileBottomDock =
    pageArchetype === 'principal' || pageArchetype === 'secundaria';

  // Simple 1-column list for "Más" strictly excluding primary dock destinations/labels (no duplicates, no mixed create grid)
  const primaryIds = new Set(primaryItems.slice(0, 4).map((p) => p.id));
  const primaryLabels = new Set(primaryItems.slice(0, 4).map((p) => p.label.trim().toLowerCase()));
  const moreListItems: AdminNavItem[] = secondaryItems.filter(
    (item) => !primaryIds.has(item.id) && !primaryLabels.has(item.label.trim().toLowerCase())
  );

  return (
    <div
      data-admin-shell
      className={`min-h-screen bg-[#F5F7F8] dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-slate-100 flex flex-col md:flex-row ${
        showMobileBottomDock ? 'pb-[calc(6.75rem+env(safe-area-inset-bottom))] md:pb-0' : 'pb-0'
      } transition-colors duration-200 w-full max-w-full overflow-x-clip font-sans`}
    >
      {/* SIDEBAR LATERAL UNIFICADO (ESCRITORIO / TABLET) */}
      <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-[#071220] border-r border-[#E5E7EB] dark:border-[#1A314D] shrink-0 select-none">
        <div className="h-14 px-4 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <SetmioLogo variant="symbol" size="sm" />
            <div className="min-w-0">
              <div className="font-extrabold text-xs text-[#0B1A2D] dark:text-white truncate tracking-tight">
                {isReception ? 'Recepción' : roleTitle}
              </div>
              <div className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold uppercase tracking-wider truncate">
                {isReception ? 'Mostrador operativo' : roleSubtitle}
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-5 text-xs scrollbar-thin">
          {isReception ? (
            <div className="space-y-1">
              <div className="px-3 text-[10px] font-bold text-[#64748B] uppercase tracking-wider">
                Operaciones
              </div>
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
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-full font-bold transition cursor-pointer ${
                      isActive
                        ? 'bg-[#B7F229] text-[#0B1A2D] shadow-2xs'
                        : 'text-[#64748B] dark:text-slate-300 hover:bg-[#F5F7F8] dark:hover:bg-[#0E2239] hover:text-[#0B1A2D] dark:hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" strokeWidth={isActive ? 2.4 : 1.9} />
                      <span className="truncate">{tab.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <>
              <div className="space-y-1">
                <div className="px-3 text-[10px] font-bold text-[#64748B] uppercase tracking-wider">
                  Principales
                </div>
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
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-full font-bold transition cursor-pointer ${
                        isActive
                          ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] shadow-2xs'
                          : 'text-[#64748B] dark:text-slate-300 hover:bg-[#F5F7F8] dark:hover:bg-[#0E2239] hover:text-[#0B1A2D] dark:hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 shrink-0" strokeWidth={isActive ? 2.4 : 1.9} />
                        <span className="truncate">{tab.label}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1">
                <div className="px-3 text-[10px] font-bold text-[#64748B] uppercase tracking-wider">
                  Módulos y gestión
                </div>
                {secondaryItems.map((tab) => {
                  const Icon = tab.icon;
                  const isActive =
                    adminTab === tab.id ||
                    (tab.id === 'staff' && adminTab === 'new_staff') ||
                    (tab.id === 'customers' && adminTab === 'new_customer') ||
                    (tab.id === 'shop' && adminTab === 'new_product');
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleSelectTab(tab.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-full font-semibold transition cursor-pointer ${
                        isActive
                          ? 'bg-[#8B5CF6] text-white font-bold shadow-2xs'
                          : 'text-[#64748B] dark:text-slate-300 hover:bg-[#F5F7F8] dark:hover:bg-[#0E2239] hover:text-[#0B1A2D] dark:hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-white' : 'text-[#64748B] dark:text-slate-400'
                          }`}
                          strokeWidth={isActive ? 2.3 : 1.8}
                        />
                        <span className="truncate">{tab.label}</span>
                      </div>
                      {tab.badge && (
                        <span
                          className={`text-[9px] uppercase px-1.5 py-0.5 rounded-full font-bold tabular-nums shrink-0 ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-[#8B5CF6]/12 text-[#8B5CF6] dark:text-[#C4B5FD]'
                          }`}
                        >
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        <div className="p-3 border-t border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#050c17] flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => setIsProfileModalOpen(true)}
            className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer group"
          >
            <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-[#E5E7EB] dark:border-[#1A314D] bg-[#0B1A2D] flex items-center justify-center aspect-square">
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-full h-full object-cover block aspect-square"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <span className="text-[#B7F229] font-black text-xs bg-[#0B1A2D] w-full h-full flex items-center justify-center select-none">
                  {currentUser.name.slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <div className="font-bold text-[#0B1A2D] dark:text-white truncate text-[11px] group-hover:underline">
                {currentUser.name}
              </div>
              <div className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold truncate">
                {isReception ? 'Personal del Club' : roleSubtitle}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={logoutOrExitDemo}
            className="w-10 h-10 flex items-center justify-center text-rose-500 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-full transition cursor-pointer shrink-0"
            title={t('club.nav.logout', 'Cerrar Sesión / Salir Demo')}
            aria-label={t('club.nav.logout', 'Cerrar Sesión / Salir Demo')}
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* CONTENEDOR PRINCIPAL */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Cabecera Superior Unificada en todas las pantallas */}
        <AdminHeader
          onOpenProfileModal={() => setIsProfileModalOpen(true)}
          onSelectTab={handleSelectTab}
        />

        {/* Contenido Dinámico */}
        <main className="flex-1 px-4 py-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* BARRA INFERIOR MÓVIL UNIFICADA (Principal + Secundarias; oculta en Detalle y Formularios largos) */}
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
        title="Más"
        subtitle="Módulos y configuración"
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
                    ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229]/15 dark:text-[#B7F229]'
                    : 'hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]/60 text-[#0B1A2D] dark:text-white'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isActive
                        ? 'bg-[#B7F229] text-[#0B1A2D]'
                        : isAi
                          ? 'bg-[#8B5CF6]/15 text-[#8B5CF6]'
                          : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D]'
                    }`}
                  >
                    <Icon className="w-4 h-4" strokeWidth={2} />
                  </div>
                  <span className="text-[14px] font-bold truncate">{tab.label}</span>
                  {tab.badge && (
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0 ${
                        isActive
                          ? 'bg-white/15 text-white dark:bg-[#B7F229]/20 dark:text-[#B7F229]'
                          : 'bg-[#8B5CF6]/12 text-[#8B5CF6] dark:text-[#C4B5FD]'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </div>

                {isActive ? (
                  <Check className="w-4 h-4 text-[#B7F229] shrink-0" />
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
            onClick={toggleAdminTheme}
            className="flex-1 min-h-[44px] px-3.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {adminTheme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-[#B7F229]" />
                <span>Modo claro</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-[#0B1A2D]" />
                <span>Modo oscuro</span>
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
            <span>Mi cuenta</span>
          </button>
        </div>
      </AdminTaskSheet>

      {/* Modal de Perfil de Usuario (Cuenta — aquí sí se muestra el Club) */}
      {isProfileModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071220]/70 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => setIsProfileModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-[24px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xl p-6 space-y-5 text-[#0B1A2D] dark:text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-[#B7F229]">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base">Mi Cuenta</h3>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    {isReception ? 'Personal de Recepción' : `Gestor Oficial · ${currentTenant.shortName}`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsProfileModalOpen(false)}
                className="w-10 h-10 rounded-full hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
                aria-label="Cerrar perfil"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-[20px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-14 h-14 rounded-2xl object-cover border border-[#0B1A2D]/20 dark:border-[#B7F229]/40"
                />
              ) : (
                <div className="w-14 h-14 rounded-2xl bg-[#0B1A2D] text-[#B7F229] font-black text-lg flex items-center justify-center">
                  {currentUser.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="font-extrabold text-base truncate">{currentUser.name}</div>
                <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                  {currentUser.email || (isReception ? `recepcion@${currentTenant.slug}.es` : `direccion@${currentTenant.slug}.es`)}
                </div>
                <div className="mt-1.5 inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#B7F229]/22 text-[#0B1A2D] dark:text-[#B7F229]">
                  {isReception ? 'Recepción · Mostrador' : roleSubtitle}
                </div>
              </div>
            </div>

            <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] text-xs">
              <div className="flex justify-between py-2.5">
                <span className="text-[#64748B] dark:text-slate-400 font-medium">Club / Entidad</span>
                <span className="font-bold">{currentTenant.name}</span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-[#64748B] dark:text-slate-400 font-medium">Ubicación</span>
                <span className="font-bold">{currentTenant.city}, {currentTenant.region}</span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-[#64748B] dark:text-slate-400 font-medium">Infraestructura</span>
                <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                  {hasPhysicalInfrastructure ? 'Pistas y domótica activas' : 'Sin instalaciones fijas'}
                </span>
              </div>
            </div>

            <div className="pt-1 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setIsProfileModalOpen(false)}
                className="min-h-[46px] px-6 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-sm transition cursor-pointer"
              >
                Cerrar
              </button>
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
    </div>
  );
};

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const { adminTab } = useApp();
  return (
    <AdminShellProvider adminTab={adminTab}>
      <AdminLayoutShell>{children}</AdminLayoutShell>
    </AdminShellProvider>
  );
};

export default AdminLayout;
