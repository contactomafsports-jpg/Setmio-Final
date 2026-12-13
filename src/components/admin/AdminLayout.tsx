import React, { useEffect, useState } from 'react';
import { useApp, AdminTab } from '../../context/AppContext';
import {
  LogOut,
  X,
  User,
  CalendarPlus,
  Trophy,
  CreditCard,
  Award,
  GraduationCap,
} from 'lucide-react';
import { AdminHeader } from './AdminHeader';
import { PrivateMobileNav } from '../common/PrivateMobileNav';
import { getAdminNavConfig, AdminNavItem } from '../../lib/adminNavigation';
import { SetmioLogo } from '../common/SetmioLogo';
import { buildClubAdminPath } from '../../lib/bookingStatus';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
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
  } = useApp();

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

  useEffect(() => {
    if (!isAdminPanelOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsAdminPanelOpen(false);
      }
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [isAdminPanelOpen, setIsAdminPanelOpen]);

  // Configuración de navegación centralizada y unificada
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
    // Restricción de negocio: si no cuenta con infraestructura física y se intenta abrir pistas, redirigir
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

  const isPrimaryTab =
    primaryItems.some((item) => item.id === adminTab) || adminTab === 'bookings';

  return (
    <div
      data-admin-shell
      className={`min-h-screen bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-100 flex flex-col md:flex-row ${
        !isPrimaryTab ? 'pb-0' : 'pb-[calc(7.25rem+env(safe-area-inset-bottom))] md:pb-0'
      } transition-colors duration-200 w-full max-w-full overflow-x-clip font-sans`}
    >
      {/* ======================================================================
          SIDEBAR LATERAL UNIFICADO (ESCRITORIO / TABLET)
          - En Marca Blanca (Recepción): Menú único, adaptado y limpio
          - En Modo Admin SaaS: Jerarquía unificada idéntica a la navegación móvil
          ====================================================================== */}
      <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-[#071220] border-r border-slate-200 dark:border-slate-800 shrink-0 select-none">
        {/* Cabecera de Identidad en Sidebar */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          {isReception ? (
            /* Vista Recepción: Marca Blanca Propia del Club (Único encabezado limpio) */
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-9 h-9 rounded-xl text-white font-black flex items-center justify-center shrink-0 text-xs shadow-sm select-none"
                style={{ backgroundColor: currentTenant.branding?.primaryColor || '#0B1A2D' }}
              >
                {currentTenant.shortName.slice(0, 3).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="font-black text-xs text-slate-900 dark:text-white truncate tracking-wider">
                  {currentTenant.name}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-[#B7F229] font-extrabold uppercase tracking-wider flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#B7F229]" />
                  Recepción · Personal del Club
                </div>
              </div>
            </div>
          ) : (
            /* Vista Admin Club / Escuela / Profesor / Atleta: Setmio Pro Oficial */
            <div className="flex items-center gap-2.5 min-w-0">
              <SetmioLogo variant="symbol" size="sm" />
              <div className="min-w-0">
                <div className="font-black text-xs text-slate-900 dark:text-white truncate tracking-wider">
                  {roleTitle}
                </div>
                <div className="text-[10px] text-[#8B5CF6] font-extrabold uppercase tracking-wider flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#B7F229]" />
                  {roleSubtitle}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Lista de Navegación del Menú Lateral */}
        <div className="flex-1 overflow-y-auto p-3 space-y-5 text-xs scrollbar-thin">
          {isReception ? (
            /* VISTA RECEPCIÓN MARCA BLANCA: Menú Único y Adaptado (Sin duplicidad) */
            <div className="space-y-1">
              <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Operaciones del Club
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
                  (tab.id === 'staff' && adminTab === 'new_staff');
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSelectTab(tab.id)}
                    style={isActive ? { backgroundColor: currentTenant.branding?.primaryColor || '#0B1A2D' } : undefined}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-2xl font-bold transition cursor-pointer ${
                      isActive
                        ? 'text-white shadow-md'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" strokeWidth={isActive ? 2.5 : 2} />
                      <span className="truncate">{tab.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            /* VISTA ADMINISTRACIÓN: Jerarquía Estructurada y Sincronizada con Setmio Violet */
            <>
              {/* Bloque 1: Operaciones Principales (Compartidas con la barra inferior móvil) */}
              <div className="space-y-1">
                <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Operaciones Principales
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
                    (tab.id === 'matches' && adminTab === 'new_match');
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleSelectTab(tab.id)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-2xl font-bold transition cursor-pointer ${
                        isActive
                          ? 'bg-[#0B1A2D] text-white shadow-md shadow-[#0B1A2D]/20'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 shrink-0" strokeWidth={isActive ? 2.5 : 2} />
                        <span className="truncate">{tab.label}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Bloque 2: Gestión Integral & Módulos Especializados */}
              <div className="space-y-1">
                <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Gestión & Configuración
                </div>
                {secondaryItems.map((tab) => {
                  const Icon = tab.icon;
                  const isActive =
                    adminTab === tab.id ||
                    (tab.id === 'staff' && adminTab === 'new_staff');
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleSelectTab(tab.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-2xl font-medium transition cursor-pointer ${
                        isActive
                          ? 'bg-[#8B5CF6] text-white font-bold shadow-md shadow-[#8B5CF6]/25'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400" strokeWidth={isActive ? 2.5 : 1.75} />
                        <span className="truncate">{tab.label}</span>
                      </div>
                      {tab.badge && (
                        <span
                          className={`text-[9px] uppercase px-1.5 py-0.5 rounded font-bold tabular-nums shrink-0 ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-[#8B5CF6]'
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

        {/* Pie de Usuario en Sidebar */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#050c17] flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 flex items-center justify-center aspect-square"
              style={{ borderRadius: '9999px', overflow: 'hidden' }}
            >
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-full h-full object-cover block aspect-square"
                  style={{ borderRadius: '9999px', objectFit: 'cover', width: '100%', height: '100%', display: 'block' }}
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
              <div className="font-bold text-[#0B1A2D] dark:text-white truncate text-[11px]">{currentUser.name}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold truncate">
                {isReception ? 'Personal del Club' : roleSubtitle}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={logoutOrExitDemo}
            className="w-11 h-11 flex items-center justify-center text-rose-500 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-full transition cursor-pointer shrink-0"
            title={t('club.nav.logout', 'Cerrar Sesión / Salir Demo')}
            aria-label={t('club.nav.logout', 'Cerrar Sesión / Salir Demo')}
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* ======================================================================
          CONTENEDOR PRINCIPAL
          ====================================================================== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header Superior Nativo Modular (Solo en pantallas principales; oculto en secundarias y formularios) */}
        {isPrimaryTab && (
          <AdminHeader
            onOpenProfileModal={() => setIsProfileModalOpen(true)}
            onSelectTab={handleSelectTab}
          />
        )}

        {/* Contenido Dinámico de la Pestaña Activa con márgenes generosos */}
        <main className={`flex-1 px-4 py-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto ${!isPrimaryTab ? 'pt-5 sm:pt-7' : ''}`}>
          {children}
        </main>
      </div>

      {/* ======================================================================
          BARRA INFERIOR MÓVIL UNIFICADA (SOLO EN PANTALLAS PRINCIPALES)
          ====================================================================== */}
      {isPrimaryTab && (
        <PrivateMobileNav
          currentTab={adminTab}
          onSelectTab={handleSelectTab}
          onMore={() => setIsAdminPanelOpen(!isAdminPanelOpen)}
          moreOpen={isAdminPanelOpen}
        />
      )}

      {/* ======================================================================
          SHEET FLOTANTE: "CREAR" + "TODO EL CLUB" (MÓDULOS AGRUPADOS EN REJILLA 3)
          ====================================================================== */}
      {isAdminPanelOpen && (() => {
        const createActions: Array<{
          id: AdminTab;
          label: string;
          icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
          primary?: boolean;
        }> = [
          { id: 'new_booking', label: 'Nueva reserva', icon: CalendarPlus, primary: true },
          { id: 'new_match', label: 'Nueva partida', icon: Trophy },
          { id: 'pos_cafe', label: 'Cobro', icon: CreditCard },
          { id: 'tournaments', label: 'Torneo', icon: Award },
          { id: 'academy', label: 'Clase', icon: GraduationCap },
        ];

        const groupDefinitions: Array<{ title: string; ids: AdminTab[] }> = [
          {
            title: 'Operación y finanzas',
            ids: ['courts_management', 'customers', 'staff', 'invoicing'],
          },
          {
            title: 'Deporte y tienda',
            ids: ['tournaments', 'academy', 'teams', 'shop'],
          },
          {
            title: 'Web y sistema',
            ids: ['web_editor', 'domains', 'subscription', 'ai_agent', 'settings', 'dashboard'],
          },
        ];

        const assignedIds = new Set<AdminTab>();
        const groupedSections: Array<{ title: string; items: AdminNavItem[] }> = [];

        groupDefinitions.forEach((grp) => {
          const items = grp.ids
            .map((id) => secondaryItems.find((s) => s.id === id))
            .filter((item): item is AdminNavItem => Boolean(item));
          if (items.length > 0) {
            items.forEach((i) => assignedIds.add(i.id));
            groupedSections.push({ title: grp.title, items });
          }
        });

        const ungrouped = secondaryItems.filter((item) => !assignedIds.has(item.id));
        if (ungrouped.length > 0) {
          groupedSections.push({ title: 'Otros módulos', items: ungrouped });
        }

        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Crear y todo el club"
            className="fixed inset-0 z-30 flex items-end justify-center px-3 pb-[calc(104px+env(safe-area-inset-bottom))] md:items-center md:p-6"
          >
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-[#071220]/65 backdrop-blur-xs animate-in fade-in duration-[280ms] motion-reduce:animate-none"
              onClick={() => setIsAdminPanelOpen(false)}
            />

            {/* Contenedor Sheet */}
            <div className="relative z-10 w-full max-w-lg max-h-[calc(100dvh-128px)] md:max-h-[85dvh] flex flex-col rounded-3xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] shadow-[0_24px_48px_rgba(7,18,32,0.42)] overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-[280ms] ease-out motion-reduce:animate-none">
              {/* Tirador y cierre */}
              <div className="px-4 pt-3 pb-2.5 border-b border-slate-100 dark:border-[#1A314D] flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-[#B7F229] shrink-0" />
                  <h2 className="text-[18px] leading-[22px] font-bold text-[#0B1A2D] dark:text-white tracking-tight truncate">
                    Acciones y club
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAdminPanelOpen(false)}
                  className="w-11 h-11 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200/70 dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-[#132A45] transition cursor-pointer shrink-0"
                  aria-label="Cerrar acciones"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-5">
                {/* Bloque 1: Crear */}
                <section className="space-y-2.5">
                  <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-0.5">
                    Crear
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    {createActions.map((action) => {
                      const Icon = action.icon;
                      return (
                        <button
                          key={action.id}
                          type="button"
                          onClick={() => handleSelectTab(action.id)}
                          className={`rounded-[20px] p-3 flex flex-col items-center justify-center text-center gap-1.5 min-h-[82px] transition active:scale-[0.97] cursor-pointer border ${
                            action.primary
                              ? 'bg-[#B7F229] text-[#0B1A2D] border-[#B7F229] font-extrabold shadow-xs hover:bg-[#a9e41d]'
                              : 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#071220] dark:border-[#1A314D] hover:bg-[#132A45]'
                          }`}
                        >
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                              action.primary
                                ? 'bg-[#0B1A2D] text-[#B7F229]'
                                : 'bg-white/10 text-[#B7F229]'
                            }`}
                          >
                            <Icon className="w-4.5 h-4.5" strokeWidth={2.2} />
                          </div>
                          <span className="text-[12px] leading-[15px] font-bold tracking-tight line-clamp-2">
                            {action.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Bloque 2: Todo el club (módulos agrupados en rejilla de 3) */}
                <section className="space-y-4">
                  <div className="flex items-center justify-between px-0.5">
                    <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Todo el club
                    </h3>
                  </div>

                  {groupedSections.map((group) => (
                    <div key={group.title} className="space-y-2">
                      <p className="text-[12px] font-bold text-[#0B1A2D] dark:text-slate-300 px-0.5">
                        {group.title}
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {group.items.map((tab) => {
                          const Icon = tab.icon;
                          const isActive = adminTab === tab.id;
                          const isAi = tab.id === 'ai_agent';
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => handleSelectTab(tab.id)}
                              className={`relative rounded-[20px] p-2.5 flex flex-col items-center justify-center text-center gap-1.5 min-h-[82px] transition active:scale-[0.97] cursor-pointer border ${
                                isActive
                                  ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229]/20 dark:border-[#B7F229]/60'
                                  : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-100 border-slate-200/75 dark:border-[#1A314D] hover:bg-slate-100 dark:hover:bg-[#132A45]'
                              }`}
                            >
                              <div
                                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                  isActive
                                    ? 'bg-[#B7F229] text-[#0B1A2D]'
                                    : isAi
                                      ? 'bg-[#8B5CF6]/15 text-[#8B5CF6]'
                                      : 'bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-white border border-slate-200/70 dark:border-[#1A314D]'
                                }`}
                              >
                                <Icon className="w-4.5 h-4.5" strokeWidth={2} />
                              </div>
                              <span
                                className={`text-[11.5px] leading-[14px] font-bold tracking-tight line-clamp-2 ${
                                  isActive ? 'text-white' : 'text-[#0B1A2D] dark:text-slate-100'
                                }`}
                              >
                                {tab.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </section>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Modal de Perfil de Usuario */}
      {isProfileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] shadow-2xl p-6 space-y-5 text-[#0B1A2D] dark:text-white">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#1A314D]">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-[#B7F229]">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base">Mi Perfil de Usuario</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isReception ? 'Personal de Recepción del Club' : `Gestor Oficial · ${currentTenant.shortName}`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsProfileModalOpen(false)}
                className="w-11 h-11 rounded-full hover:bg-slate-100 dark:hover:bg-[#132A45] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center justify-center transition cursor-pointer shrink-0"
                aria-label="Cerrar perfil"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Ficha del Usuario */}
            <div className="flex items-center gap-4 p-4 rounded-[22px] bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D]">
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-[#0B1A2D] dark:border-[#B7F229] shadow-md"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-[#0B1A2D] text-[#B7F229] font-black text-xl flex items-center justify-center shadow-md">
                  {currentUser.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="font-extrabold text-base truncate">{currentUser.name}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {currentUser.email || (isReception ? `recepcion@${currentTenant.slug}.es` : `direccion@${currentTenant.slug}.es`)}
                </div>
                <div className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#B7F229]/22 text-[#0B1A2D] dark:text-[#B7F229]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#B7F229]" />
                  {isReception ? 'Recepción · Mostrador' : roleSubtitle}
                </div>
              </div>
            </div>

            {/* Contexto del Club / Entidad */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Entidad Vinculada:</span>
                <span className="font-bold">{currentTenant.name}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Ubicación:</span>
                <span className="font-bold">{currentTenant.city}, {currentTenant.region}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Infraestructura Física:</span>
                <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                  {hasPhysicalInfrastructure ? 'Pistas & Domótica Activas' : 'Sin instalaciones fijas'}
                </span>
              </div>
            </div>

            {/* Botones de Cierre */}
            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsProfileModalOpen(false)}
                className="min-h-[48px] px-6 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:bg-[#a6df17] text-white dark:text-[#0B1A2D] font-bold text-sm shadow-md transition cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLayout;
