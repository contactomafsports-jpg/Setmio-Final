import React from 'react';
import { MoreHorizontal } from 'lucide-react';
import { useApp, AdminTab } from '../../context/AppContext';
import { getAdminNavConfig } from '../../lib/adminNavigation';
import { adminT } from '../../lib/adminI18n';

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
  const { currentTenant, currentUser, isMultiVenue, venues, language, adminLanguage } = useApp();
  const isRtl = language === 'ar';

  const navConfig = getAdminNavConfig(currentTenant, currentUser, isMultiVenue, venues, adminLanguage);
  const primaryNavItems = navConfig.primaryItems.slice(0, 4);

  const isTabMatched = (tabId: AdminTab) => {
    if (currentTab === tabId) return true;
    if (tabId === 'agenda' && currentTab === 'bookings') {
      return true;
    }
    return false;
  };

  const getShortLabel = (id: AdminTab, fallback: string) => {
    if (id === 'pos_cafe') return adminT(adminLanguage, 'dock.pos');
    if (id === 'dashboard') return adminT(adminLanguage, 'dock.home');
    if (id === 'agenda') return adminT(adminLanguage, 'dock.agenda');
    if (id === 'matches') return adminT(adminLanguage, 'dock.matches');
    return fallback;
  };

  let activeIndex = -1;
  if (moreOpen) {
    activeIndex = 4;
  } else {
    const matchedPrimary = primaryNavItems.findIndex((item) => isTabMatched(item.id));
    if (matchedPrimary >= 0) {
      activeIndex = matchedPrimary;
    } else {
      // Any secondary page highlights "Más" cleanly
      activeIndex = 4;
    }
  }

  const offsetIndex = activeIndex >= 0 ? activeIndex : 0;

  return (
    <nav
      aria-label={adminT(adminLanguage, 'nav.moreAriaLabel')}
      className="fixed bottom-[max(0.625rem,env(safe-area-inset-bottom))] inset-x-3 z-40 mx-auto max-w-md md:hidden pointer-events-none"
    >
      <div className="pointer-events-auto relative rounded-full bg-[#0B1A2D]/95 dark:bg-[color-mix(in_srgb,#FFFFFF_8%,#0B1A2D)]/95 backdrop-blur-md border border-white/[0.18] p-1 shadow-[0_12px_30px_rgba(11,26,45,0.42)] dark:shadow-[0_14px_34px_rgba(3,9,20,0.68)]">
        {/* Sliding active lime pill matching public web MobileCorporateDock */}
        <div
          aria-hidden="true"
          className="absolute inset-1 pointer-events-none grid grid-cols-5"
        >
          <div
            style={{
              transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
              transform: `translateX(${(isRtl ? -1 : 1) * offsetIndex * 100}%)`,
            }}
            className={`h-full w-full rounded-full bg-[#B7F229] shadow-[0_4px_12px_rgba(183,242,41,0.22)] transition-[transform,opacity] duration-[240ms] motion-reduce:transition-none ${
              activeIndex >= 0 ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>

        <div className="relative z-10 grid grid-cols-5 items-center">
          {primaryNavItems.map((item, idx) => {
            const Icon = item.icon;
            const isActive = activeIndex === idx;
            const label = getShortLabel(item.id, item.label);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[46px] px-1 py-1.5 rounded-full flex flex-col items-center justify-center gap-0.5 text-[11px] leading-none tracking-[-0.01em] transition-colors duration-[220ms] motion-reduce:transition-none cursor-pointer min-w-0 ${
                  isActive
                    ? 'text-[#0B1A2D] font-bold'
                    : 'text-white/80 hover:text-white font-medium'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-transform duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:scale-100 ${
                    isActive ? 'scale-105' : 'scale-100'
                  }`}
                  strokeWidth={isActive ? 2.25 : 1.85}
                />
                <span className="whitespace-nowrap truncate max-w-full">{label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={onMore}
            aria-expanded={moreOpen}
            aria-label={adminT(adminLanguage, 'nav.moreMenuLabel')}
            className={`min-h-[46px] px-1 py-1.5 rounded-full flex flex-col items-center justify-center gap-0.5 text-[11px] leading-none tracking-[-0.01em] transition-colors duration-[220ms] motion-reduce:transition-none cursor-pointer min-w-0 ${
              activeIndex === 4
                ? 'text-[#0B1A2D] font-bold'
                : 'text-white/80 hover:text-white font-medium'
            }`}
          >
            <MoreHorizontal
              className={`w-4 h-4 shrink-0 transition-transform duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                activeIndex === 4 ? 'scale-105' : 'scale-100'
              }`}
              strokeWidth={activeIndex === 4 ? 2.25 : 1.85}
            />
            <span className="whitespace-nowrap">{adminT(adminLanguage, 'dock.more')}</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default PrivateMobileNav;
