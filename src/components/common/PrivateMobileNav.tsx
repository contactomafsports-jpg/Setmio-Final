import React from 'react';
import { Plus } from 'lucide-react';
import { useApp, AdminTab } from '../../context/AppContext';
import { getAdminNavConfig } from '../../lib/adminNavigation';

interface PrivateMobileNavProps {
  currentTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  onMore: () => void;
  moreOpen: boolean;
}

export const PrivateMobileNav: React.FC<PrivateMobileNavProps> = ({
  currentTab,
  onSelectTab,
  onMore,
  moreOpen,
}) => {
  const { currentTenant, currentUser, isMultiVenue, venues } = useApp();

  const navConfig = getAdminNavConfig(currentTenant, currentUser, isMultiVenue, venues);
  const primaryNavItems = navConfig.primaryItems;

  const isItemActive = (tabId: AdminTab) =>
    !moreOpen &&
    (currentTab === tabId || (tabId === 'agenda' && currentTab === 'bookings'));

  const getShortLabel = (id: AdminTab, fallback: string) => {
    if (id === 'pos_cafe') return 'TPV';
    return fallback;
  };

  // Mapeo de columnas en la rejilla de 5 espacios [0, 1, +, 3, 4]
  let activeSlotIndex = -1;
  primaryNavItems.slice(0, 4).forEach((item, idx) => {
    if (isItemActive(item.id)) {
      activeSlotIndex = idx < 2 ? idx : idx + 1;
    }
  });
  const showActivePill = !moreOpen && activeSlotIndex >= 0;

  const renderPrimaryItem = (item: (typeof primaryNavItems)[number]) => {
    const Icon = item.icon;
    const isActive = isItemActive(item.id);
    const label = getShortLabel(item.id, item.label);

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onSelectTab(item.id)}
        className={`relative z-10 flex flex-col items-center justify-center gap-1 h-[56px] px-1 rounded-[14px] transition-colors duration-200 motion-reduce:transition-none active:scale-95 cursor-pointer min-w-0 ${
          isActive
            ? 'text-white'
            : 'text-slate-300/80 hover:text-white'
        }`}
        aria-current={isActive ? 'page' : undefined}
      >
        <Icon
          className={`w-6 h-6 transition-colors duration-200 motion-reduce:transition-none ${
            isActive ? 'text-[#B7F229]' : 'text-slate-300/85'
          }`}
          strokeWidth={isActive ? 2.25 : 1.75}
        />
        <span
          className={`text-[11px] leading-[13px] tracking-tight truncate max-w-full ${
            isActive ? 'font-bold text-white' : 'font-medium text-slate-300/85'
          }`}
        >
          {label}
        </span>
      </button>
    );
  };

  return (
    <nav
      aria-label="Navegación principal de club"
      className="md:hidden fixed bottom-[max(12px,env(safe-area-inset-bottom))] inset-x-0 mx-auto w-[min(492px,calc(100%-32px))] z-40 rounded-[26px] bg-[#0B1A2D]/95 dark:bg-[#071220]/95 backdrop-blur-md border border-white/[0.14] dark:border-white/[0.11] shadow-[0_14px_34px_rgba(11,26,45,0.28),inset_0_1px_0_rgba(255,255,255,0.08)] dark:shadow-[0_18px_40px_rgba(0,0,0,0.58),inset_0_1px_0_rgba(255,255,255,0.06)]"
    >
      <div className="relative h-[68px] px-1.5 grid grid-cols-5 items-center">
        {/* Indicador deslizante de pestaña activa (píldora blanca al 14%, radio 14px, 240ms) */}
        <div
          aria-hidden="true"
          className="absolute inset-x-1.5 inset-y-1.5 pointer-events-none"
        >
          <div
            className="w-1/5 h-full px-0.5 transition-all duration-[240ms] ease-out motion-reduce:transition-none"
            style={{
              transform: `translateX(${Math.max(activeSlotIndex, 0) * 100}%)`,
              opacity: showActivePill ? 1 : 0,
            }}
          >
            <div className="w-full h-full rounded-[14px] bg-white/[0.14]" />
          </div>
        </div>

        {primaryNavItems.slice(0, 2).map(renderPrimaryItem)}

        {/* Botón central elevado 56px: acción Crear y acceso a Todo el club */}
        <div className="relative z-10 flex items-center justify-center">
          <button
            type="button"
            onClick={onMore}
            aria-label={moreOpen ? 'Cerrar menú Crear' : 'Crear'}
            aria-expanded={moreOpen}
            className="w-14 h-14 -mt-5 rounded-full bg-[#B7F229] text-[#0B1A2D] shadow-[0_10px_24px_rgba(183,242,41,0.35)] ring-4 ring-[#0B1A2D] dark:ring-[#071220] flex items-center justify-center transition-transform duration-[240ms] ease-out motion-reduce:transition-none active:scale-95 cursor-pointer"
          >
            <Plus
              className={`w-6 h-6 transition-transform duration-[240ms] ease-out motion-reduce:transition-none ${
                moreOpen ? 'rotate-45' : 'rotate-0'
              }`}
              strokeWidth={2.5}
            />
          </button>
        </div>

        {primaryNavItems.slice(2, 4).map(renderPrimaryItem)}
      </div>
    </nav>
  );
};

export default PrivateMobileNav;
