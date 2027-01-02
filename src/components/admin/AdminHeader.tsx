import React, { useState, useRef, useEffect } from 'react';
import { useApp, AdminTab } from '../../context/AppContext';
import {
  Sparkles,
  ExternalLink,
  ChevronDown,
  Check,
  Globe,
  ArrowLeft,
} from 'lucide-react';
import { NotificationsPopover } from '../common/NotificationsPopover';
import { UserProfileDropdown } from '../common/UserProfileDropdown';
import { OfficialFlag } from '../common/OfficialFlag';
import { canAccessAdminTab, getAdminNavConfig } from '../../lib/adminNavigation';
import { adminT, getClubActiveLanguages } from '../../lib/adminI18n';
import { getDemoRoleOptions } from '../../lib/demoRoles';
import { SetmioLogo } from '../common/SetmioLogo';
import { useAdminShell } from './AdminUI';

interface AdminHeaderProps {
  onOpenProfileModal?: () => void;
  onSelectTab?: (tab: AdminTab) => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  onOpenProfileModal,
  onSelectTab,
}) => {
  const {
    currentTenant,
    currentUser,
    viewEntityWeb,
    adminLanguage,
    setAdminLanguage,
    isMultiVenue,
    venues,
    setAdminTab,
    switchDemoAccount,
    activeDemoAccount,
    currentView,
    isWhiteLabelPlayerPreview,
    openAdminAiChat,
  } = useApp();

  const {
    pageArchetype,
    stickyTitle,
    isTitleCollapsed,
    heroOverlayHeader,
    bannerOverlayHeader,
    isBannerPastHeader,
    backAction,
    statusBadge,
    seamlessHeaderSurface,
    stickyBannerUrl,
    stickyBannerObjectPositionClass,
    stickyAvatarUrl,
    stickyAvatarInitials,
    isSidebarCollapsed,
  } = useAdminShell();

  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [stickyAvatarImgError, setStickyAvatarImgError] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setStickyAvatarImgError(false);
  }, [stickyAvatarUrl]);

  const isProAthleteAdmin =
    currentTenant.type === 'PRO_PLAYER' || currentUser.role === 'PROFESSIONAL_PLAYER';

  const navConfig = getAdminNavConfig(currentTenant, currentUser, isMultiVenue, venues, adminLanguage);
  const { isReception } = navConfig;
  const canOpenAiAgent = canAccessAdminTab('ai_agent', navConfig);
  const activeClubLanguages = getClubActiveLanguages(currentTenant);

  const scopedRoleOptions = getDemoRoleOptions({
    activeDemoAccount,
    currentUserRole: currentUser.role,
    currentView,
    isWhiteLabelPlayerPreview,
    language: currentTenant?.type === 'PADEL_CLUB' ? adminLanguage : undefined,
  });

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangDropdownOpen(false);
      }
    };
    if (langDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [langDropdownOpen]);

  const showCollapsedTitle = isTitleCollapsed && Boolean(stickyTitle);

  const isSubPageMode =
    pageArchetype === 'secundaria' || pageArchetype === 'detalle' || pageArchetype === 'formulario';
  const effectiveBackAction =
    pageArchetype === 'secundaria' || pageArchetype === 'detalle'
      ? backAction || (() => (onSelectTab ? onSelectTab('dashboard') : setAdminTab('dashboard')))
      : null;

  const isBannerOverlayActive = Boolean(heroOverlayHeader && bannerOverlayHeader);
  const isBannerBarOpaque =
    !isBannerOverlayActive || isBannerPastHeader || showCollapsedTitle;
  const isOverlayActive =
    Boolean(heroOverlayHeader) && !bannerOverlayHeader && !showCollapsedTitle;
  const isSeamlessTopActive = Boolean(seamlessHeaderSurface) && !showCollapsedTitle;
  const showBannerPhotoBar = Boolean(isBannerOverlayActive && isBannerBarOpaque);
  const isDetailTopNoBorder =
    (pageArchetype === 'detalle' || pageArchetype === 'secundaria') &&
    !showCollapsedTitle &&
    !showBannerPhotoBar;

  return (
    <header
      data-admin-header="true"
      aria-hidden={isOverlayActive || undefined}
      className={`relative flex h-14 min-h-14 py-1 w-full px-3.5 sm:px-6 items-center justify-between gap-2.5 transition-[opacity,background-color,border-color] duration-200 shrink-0 ${
        isOverlayActive
          ? 'opacity-0 pointer-events-none border-b border-transparent'
          : !isBannerBarOpaque
            ? 'opacity-100 pointer-events-none bg-transparent border-b border-transparent'
            : showBannerPhotoBar
              ? 'pointer-events-auto opacity-100 bg-[#0B1A2D] border-b border-white/15'
              : isSeamlessTopActive
                ? 'pointer-events-auto opacity-100 bg-white dark:bg-[#0E2239] border-b border-transparent'
                : isDetailTopNoBorder
                  ? 'pointer-events-auto opacity-100 bg-[#F5F7F8]/92 dark:bg-[#0B1A2D]/92 backdrop-blur-md border-b border-transparent'
                  : 'pointer-events-auto opacity-100 bg-[#F5F7F8]/92 dark:bg-[#0B1A2D]/92 backdrop-blur-md border-b border-[#E5E7EB]/85 dark:border-[#1A314D]'
      }`}
    >
      {/* Fondo de banner recortado dentro de la barra superior al hacer scroll */}
      {isBannerOverlayActive && (
        <div
          data-admin-header-banner="true"
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-200 ${
            showBannerPhotoBar ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {stickyBannerUrl ? (
            <img
              src={stickyBannerUrl}
              alt=""
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover ${stickyBannerObjectPositionClass || 'object-center'} scale-[1.03] block`}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-[#071220] via-[#0B1A2D] to-[#132A45]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#071220]/82 via-[#071220]/66 to-[#071220]/76 backdrop-blur-[2px]" />
        </div>
      )}

      {/* Left: fixed-height slot preventing layout jump when title collapses on scroll */}
      <div className="relative z-10 flex items-center gap-2.5 min-w-0 flex-1 min-h-10">
        {isSubPageMode ? (
          <div className="relative flex items-center gap-2.5 min-w-0 flex-1 min-h-10">
            {!isOverlayActive && effectiveBackAction && (
              <button
                type="button"
                onClick={effectiveBackAction}
                className={`w-11 h-11 min-w-[44px] min-h-[44px] rounded-full inline-flex items-center justify-center transition active:scale-95 cursor-pointer shrink-0 pointer-events-auto ${
                  isBannerOverlayActive
                    ? 'bg-[#0B1A2D]/75 hover:bg-[#0B1A2D]/90 border border-white/25 text-white backdrop-blur-md shadow-sm'
                    : isSeamlessTopActive
                      ? 'bg-[#F5F7F8] dark:bg-[#0B1A2D] border border-[#E5E7EB] dark:border-[#1E3A5A] text-[#0B1A2D] dark:text-white hover:bg-[#E5E7EB]/70 dark:hover:bg-[#132A45]'
                      : 'bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-[#E5E7EB]/50 dark:hover:bg-[#132A45]'
                }`}
                title={adminT(adminLanguage, 'common.back')}
                aria-label={adminT(adminLanguage, 'common.back')}
              >
                <ArrowLeft className="w-4.5 h-4.5 stroke-[2.2]" />
              </button>
            )}
            {pageArchetype === 'formulario' ? (
              <div className="relative flex items-center min-w-0 flex-1 h-10 overflow-hidden">
                <div
                  aria-hidden={showCollapsedTitle || undefined}
                  className={`inline-flex min-w-0 max-w-[135px] items-center transition-opacity duration-150 motion-reduce:transition-none ${
                    showCollapsedTitle ? 'opacity-0 pointer-events-none' : 'opacity-100'
                  }`}
                >
                  <SetmioLogo variant="horizontal" size="md" className="max-w-full" />
                </div>
                <div
                  aria-hidden={!showCollapsedTitle || undefined}
                  className={`absolute inset-0 flex items-center gap-2 min-w-0 transition-opacity duration-150 motion-reduce:transition-none ${
                    showCollapsedTitle ? 'opacity-100' : 'opacity-0 pointer-events-none'
                  }`}
                >
                  {(stickyAvatarUrl || stickyAvatarInitials) && (
                    <div
                      data-admin-header-avatar="true"
                      aria-hidden="true"
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden border border-[#E5E7EB] dark:border-[#1A314D] bg-[#0B1A2D] dark:bg-[#0E2239] flex items-center justify-center shrink-0"
                    >
                      {stickyAvatarUrl && !stickyAvatarImgError ? (
                        <img
                          src={stickyAvatarUrl}
                          alt=""
                          referrerPolicy="no-referrer"
                          onError={() => setStickyAvatarImgError(true)}
                          className="w-full h-full object-cover block"
                        />
                      ) : (
                        <span className="text-[11px] font-extrabold tracking-tight text-white dark:text-[#B7F229] select-none">
                          {stickyAvatarInitials}
                        </span>
                      )}
                    </div>
                  )}
                  <span
                    className={`text-[14.5px] sm:text-[15px] leading-tight font-extrabold tracking-tight truncate ${
                      showBannerPhotoBar
                        ? 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]'
                        : 'text-[#0B1A2D] dark:text-white'
                    }`}
                  >
                    {stickyTitle}
                  </span>
                </div>
              </div>
            ) : (
              showCollapsedTitle && (
                <div className="flex items-center gap-2 min-w-0 transition-opacity duration-150 motion-reduce:transition-none opacity-100">
                  {(stickyAvatarUrl || stickyAvatarInitials) && (
                    <div
                      data-admin-header-avatar="true"
                      aria-hidden="true"
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden border border-[#E5E7EB] dark:border-[#1A314D] bg-[#0B1A2D] dark:bg-[#0E2239] flex items-center justify-center shrink-0"
                    >
                      {stickyAvatarUrl && !stickyAvatarImgError ? (
                        <img
                          src={stickyAvatarUrl}
                          alt=""
                          referrerPolicy="no-referrer"
                          onError={() => setStickyAvatarImgError(true)}
                          className="w-full h-full object-cover block"
                        />
                      ) : (
                        <span className="text-[11px] font-extrabold tracking-tight text-white dark:text-[#B7F229] select-none">
                          {stickyAvatarInitials}
                        </span>
                      )}
                    </div>
                  )}
                  <span
                    className={`text-[14.5px] sm:text-[15px] leading-tight font-extrabold tracking-tight truncate ${
                      showBannerPhotoBar
                        ? 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]'
                        : 'text-[#0B1A2D] dark:text-white'
                    }`}
                  >
                    {stickyTitle}
                  </span>
                </div>
              )
            )}
          </div>
        ) : (
          <div className="relative flex items-center min-w-0 h-10 flex-1 overflow-hidden">
            {/* Logo real de Setmio siempre montado en la misma posición y tamaño: fundido limpio al hacer scroll */}
            <div
              aria-hidden={showCollapsedTitle || undefined}
              className={`inline-flex items-center min-w-0 transition-opacity duration-150 motion-reduce:transition-none ${
                showCollapsedTitle ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
            >
              <button
                type="button"
                tabIndex={showCollapsedTitle ? -1 : 0}
                onClick={() => onSelectTab?.('dashboard')}
                className="inline-flex min-w-0 max-w-[140px] sm:max-w-[170px] items-center rounded-md p-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B7F229] cursor-pointer shrink-0"
                title={adminT(adminLanguage, 'nav.goHome')}
                aria-label={adminT(adminLanguage, 'nav.goHome')}
              >
                <SetmioLogo variant="horizontal" size="md" className="max-w-full" />
              </button>

              {/* Selector de rol limitado estrictamente a los roles de la demo activa */}
              {scopedRoleOptions.length > 1 && (
                <div className="hidden lg:flex items-center ml-3 bg-white dark:bg-[#0E2239] p-1 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] gap-0.5 shrink-0">
                  {scopedRoleOptions.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      tabIndex={showCollapsedTitle ? -1 : 0}
                      onClick={() => switchDemoAccount(activeDemoAccount, option.subRole)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                        option.active
                          ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                          : 'text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Título colapsado con fundido limpio en el mismo hueco */}
            <div
              aria-hidden={!showCollapsedTitle || undefined}
              className={`absolute inset-0 inline-flex items-center min-w-0 w-full transition-opacity duration-150 motion-reduce:transition-none ${
                showCollapsedTitle ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              <span className="block w-full text-[15.5px] leading-tight font-extrabold text-[#0B1A2D] dark:text-white tracking-tight truncate whitespace-nowrap">
                {stickyTitle || adminT(adminLanguage, 'nav.dashboard.label')}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Right: Status badge (when scrolled/detail) + user profile menu on all views */}
      {isSubPageMode ? (
        <div className="relative z-10 flex items-center gap-1.5 sm:gap-2 shrink-0 pointer-events-auto">
          {(pageArchetype === 'secundaria' || pageArchetype === 'detalle') &&
          (showCollapsedTitle || isBannerOverlayActive) &&
          statusBadge ? (
            <div className="animate-in fade-in duration-150 motion-reduce:animate-none">
              {statusBadge}
            </div>
          ) : null}
          <UserProfileDropdown
            variant="admin"
            onOpenProfileModal={onOpenProfileModal}
            onSelectTab={onSelectTab}
          />
        </div>
      ) : (
      <div className="relative z-10 flex items-center gap-1 sm:gap-1.5 shrink-0 overflow-visible">
        {isProAthleteAdmin && (
          <button
            type="button"
            onClick={() => viewEntityWeb(currentTenant.slug)}
            className="hidden md:inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-full bg-white hover:bg-[#F5F7F8] dark:bg-[#0E2239] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 text-xs font-bold border border-[#E5E7EB] dark:border-[#1A314D] transition cursor-pointer"
            title={adminT(adminLanguage, 'nav.viewPublicWeb')}
          >
            <Globe className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
            <span className="truncate max-w-[120px]">{adminT(adminLanguage, 'nav.publicWeb')}</span>
            <ExternalLink className="w-3 h-3 text-[#64748B]" />
          </button>
        )}

        {/* Selector de Idiomas (Desktop; filtrado a idiomas activos del club) */}
        <div className="hidden md:block relative" ref={langRef}>
          <button
            type="button"
            onClick={() => setLangDropdownOpen(!langDropdownOpen)}
            className="min-h-[38px] px-2.5 py-1.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 transition flex items-center gap-1.5 text-xs font-bold cursor-pointer"
            title={adminT(adminLanguage, 'nav.changeLanguage')}
            aria-label={adminT(adminLanguage, 'nav.selectLanguage')}
          >
            <OfficialFlag code={adminLanguage} />
            <span className="uppercase text-[11px] font-bold tabular-nums">
              {adminLanguage.toUpperCase()}
            </span>
            <ChevronDown className="w-3 h-3 text-[#64748B]" />
          </button>

          {langDropdownOpen && (
            <div className="absolute top-full right-0 mt-2 w-56 max-h-80 overflow-y-auto bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[20px] shadow-xl py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="px-3 py-1.5 text-[10px] font-bold text-[#64748B] uppercase tracking-wider border-b border-[#E5E7EB] dark:border-[#1A314D]">
                {adminT(adminLanguage, 'nav.languages')}
              </div>
              {activeClubLanguages.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => {
                    setAdminLanguage(l.code);
                    setLangDropdownOpen(false);
                  }}
                  className={`w-full px-3 py-2 text-xs text-left flex items-center justify-between hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer ${
                    adminLanguage === l.code
                      ? 'text-[#0B1A2D] dark:text-[#B7F229] font-bold bg-[#B7F229]/20'
                      : 'text-[#0B1A2D] dark:text-slate-200 font-medium'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <OfficialFlag code={l.code} />
                    <span>{l.nativeName}</span>
                  </span>
                  {adminLanguage === l.code && (
                    <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notificaciones */}
        <NotificationsPopover variant="admin" />

        {/* Acceso directo al chat de gestión del Agente IA (solo roles autorizados) */}
        {canOpenAiAgent && (
          <button
            type="button"
            onClick={openAdminAiChat}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer relative shrink-0 text-[#8B5CF6] hover:bg-[#8B5CF6]/10 active:scale-95"
            title={adminT(adminLanguage, 'nav.ai_agent.label')}
            aria-label={adminT(adminLanguage, 'nav.openAiAgent')}
          >
            <Sparkles className="w-[18px] h-[18px]" />
          </button>
        )}

        {/* Cuenta / Perfil (único lugar del header donde se muestra club/cuenta) */}
        <UserProfileDropdown
          variant="admin"
          onOpenProfileModal={onOpenProfileModal}
          onSelectTab={onSelectTab}
        />
      </div>
      )}
    </header>
  );
};

export default AdminHeader;
