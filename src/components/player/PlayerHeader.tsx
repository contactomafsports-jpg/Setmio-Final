import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Menu,
  ShoppingCart,
} from 'lucide-react';
import { NotificationsPopover } from '../common/NotificationsPopover';
import { UserProfileDropdown } from '../common/UserProfileDropdown';
import { CartDrawer } from '../public/CartDrawer';
import { getClubMonogram } from '../../lib/clubTheme';
import { playerT } from '../../lib/playerI18n';

interface PlayerHeaderProps {
  onToggleMobileDrawer?: () => void;
  onOpenPublicProfile?: () => void;
  onOpenMyBookings?: () => void;
  onOpenLegalModal?: () => void;
  onOpenShop?: () => void;
}

export const PlayerHeader: React.FC<PlayerHeaderProps> = ({
  onToggleMobileDrawer,
  onOpenPublicProfile,
  onOpenMyBookings,
  onOpenLegalModal,
  onOpenShop,
}) => {
  const {
    currentTenant,
    cart,
    isWhiteLabelPlayerPreview,
    activeDemoAccount,
    adminLanguage,
  } = useApp();

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const logoUrl = currentTenant.branding?.logoUrl?.trim() || '';
  useEffect(() => {
    setLogoError(false);
  }, [logoUrl]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const clubMonogram = getClubMonogram(currentTenant.name, currentTenant.shortName);
  const hasTopDemoBanner = isWhiteLabelPlayerPreview || activeDemoAccount === 'coach';

  return (
    <>
      <header
        className={`sticky ${
          hasTopDemoBanner ? 'top-10' : 'top-0'
        } z-40 h-14 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-2.5 transition-colors backdrop-blur-md ${
          isWhiteLabelPlayerPreview
            ? 'bg-[#F5F7F8]/92 dark:bg-[#0B1A2D]/92 border-b border-[#E5E7EB]/85 dark:border-[#1A314D]'
            : 'bg-white/90 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 shadow-xs'
        }`}
      >
        {/* Left: Club brand (white-label) or Setmio Player (neutral B2C) */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          {!isWhiteLabelPlayerPreview && onToggleMobileDrawer && (
            <button
              type="button"
              onClick={onToggleMobileDrawer}
              className="lg:hidden p-1.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              aria-label="Menú lateral"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            {isWhiteLabelPlayerPreview ? (
              <>
                {logoUrl && !logoError ? (
                  <img
                    src={logoUrl}
                    alt={currentTenant.shortName || currentTenant.name}
                    referrerPolicy="no-referrer"
                    onError={() => setLogoError(true)}
                    className="w-9 h-9 rounded-xl object-contain bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-0.5 shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-xl bg-[var(--club-primary)] text-[var(--club-primary-ink)] dark:bg-[#132A45] dark:text-white dark:border dark:border-[#1A314D] font-extrabold text-xs flex items-center justify-center shrink-0 select-none tracking-tight">
                    {clubMonogram}
                  </div>
                )}
                <span className="font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-none">
                  <span className="sm:hidden text-[14px] whitespace-nowrap">
                    {currentTenant.shortName || currentTenant.name}
                  </span>
                  <span className="hidden sm:inline text-base whitespace-nowrap">
                    {currentTenant.type === 'COACH' ? currentTenant.shortName : currentTenant.name}
                  </span>
                </span>
              </>
            ) : (
              <>
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white font-black text-sm flex items-center justify-center shadow-xs shrink-0 select-none">
                  S
                </div>
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-black text-sm sm:text-base tracking-tight text-slate-900 dark:text-white leading-none">
                    Setmio Player
                  </span>
                  <span className="hidden sm:inline-flex items-center text-[10px] font-extrabold text-cyan-700 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-950/80 px-2 py-0.5 rounded-md border border-cyan-200/60 dark:border-cyan-800/60">
                    {activeDemoAccount === 'coach' ? 'Marca Setmio · Jugador' : 'B2C Multi-Club Neutra'}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right: Notifications, Cart, Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <NotificationsPopover variant="player" />

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className={`relative flex items-center justify-center transition cursor-pointer ${
              isWhiteLabelPlayerPreview
                ? 'w-10 h-10 rounded-full text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/[0.08]'
                : 'p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title={isWhiteLabelPlayerPreview ? playerT(adminLanguage, 'nav.shop') : 'Ver Detalles del Carrito'}
            aria-label={isWhiteLabelPlayerPreview ? playerT(adminLanguage, 'nav.shop') : 'Carrito de compra'}
          >
            <ShoppingCart className={isWhiteLabelPlayerPreview ? 'w-[18px] h-[18px]' : 'w-4 h-4'} />
            {cartCount > 0 && (
              <span
                className={`absolute ${
                  isWhiteLabelPlayerPreview
                    ? '-top-0.5 -right-0.5 min-w-[17px] h-4 px-1 rounded-full bg-[var(--club-primary)] text-[var(--club-primary-ink)] dark:bg-white dark:text-[#0B1A2D] ring-white dark:ring-[#0B1A2D]'
                    : 'top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-emerald-500 text-white ring-white dark:ring-slate-900'
                } font-black text-[9px] flex items-center justify-center leading-none ring-2 animate-in zoom-in-75 duration-150 tabular-nums`}
              >
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            )}
          </button>

          <UserProfileDropdown
            variant="player"
            onOpenProfileModal={onOpenPublicProfile}
            onOpenMyBookings={isWhiteLabelPlayerPreview ? undefined : onOpenMyBookings}
            onOpenLegalModal={onOpenLegalModal}
          />
        </div>
      </header>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onContinueShopping={onOpenShop}
        usePlayerCopy={isWhiteLabelPlayerPreview}
      />
    </>
  );
};

export default PlayerHeader;
