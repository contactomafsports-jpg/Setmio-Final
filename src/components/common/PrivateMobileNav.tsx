import React from 'react';
import { LayoutGrid } from 'lucide-react';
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

  const renderPrimaryItem = (item: (typeof primaryNavItems)[number]) => {
    const Icon = item.icon;
    const isActive =
      !moreOpen &&
      (currentTab === item.id ||
        (item.id === 'agenda' && currentTab === 'bookings'));

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onSelectTab(item.id)}
        className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-2xl transition-colors duration-150 active:scale-95 cursor-pointer min-w-0 ${
          isActive
            ? 'text-[#0B1A2D] dark:text-[#B7F229]'
            : 'text-slate-500 dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
        }`}
        aria-current={isActive ? 'page' : undefined}
      >
        <div
          className={`px-3 py-1 rounded-full transition-colors ${
            isActive
              ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/20'
              : 'bg-transparent'
          }`}
        >
          <Icon
            className={`w-5 h-5 transition-colors ${
              isActive ? 'text-[#0B1A2D] dark:text-[#B7F229]' : ''
            }`}
            strokeWidth={isActive ? 2.4 : 1.75}
          />
        </div>
        <span
          className={`text-[11px] leading-tight tracking-tight truncate max-w-full ${
            isActive ? 'font-bold' : 'font-medium'
          }`}
        >
          {item.label}
        </span>
      </button>
    );
  };

  return (
    <nav
      aria-label="Navegación principal de club"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#0B1A2D]/95 backdrop-blur-md border-t border-slate-200/80 dark:border-white/10 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_24px_rgba(11,26,45,0.06)] dark:shadow-[0_-8px_28px_rgba(0,0,0,0.4)]"
    >
      <div className="h-16 max-w-lg mx-auto px-2 grid grid-cols-5 items-center gap-1">
        {primaryNavItems.slice(0, 2).map(renderPrimaryItem)}

        {/* 3ª pestaña plana: Panel */}
        <button
          type="button"
          onClick={onMore}
          className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-2xl transition-colors duration-150 active:scale-95 cursor-pointer min-w-0 ${
            moreOpen
              ? 'text-[#0B1A2D] dark:text-[#B7F229]'
              : 'text-slate-500 dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
          }`}
          aria-label="Abrir Panel de Control"
          aria-expanded={moreOpen}
        >
          <div
            className={`px-3 py-1 rounded-full transition-colors ${
              moreOpen
                ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/20'
                : 'bg-transparent'
            }`}
          >
            <LayoutGrid
              className={`w-5 h-5 transition-colors ${
                moreOpen ? 'text-[#0B1A2D] dark:text-[#B7F229]' : ''
              }`}
              strokeWidth={moreOpen ? 2.4 : 1.75}
            />
          </div>
          <span
            className={`text-[11px] leading-tight tracking-tight truncate max-w-full ${
              moreOpen ? 'font-bold' : 'font-medium'
            }`}
          >
            Panel
          </span>
        </button>

        {primaryNavItems.slice(2, 4).map(renderPrimaryItem)}
      </div>
    </nav>
  );
};

export default PrivateMobileNav;
