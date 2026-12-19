import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useApp, AdminTab } from '../../context/AppContext';
import {
  User,
  Settings,
  LogOut,
  ChevronDown,
  Sun,
  Moon,
  Globe,
  Check,
  X,
  Calendar,
} from 'lucide-react';
import { OfficialFlag } from './OfficialFlag';
import { i18n } from '../../i18n';
import { SUPPORTED_LANGUAGES, SupportedLanguage } from '../../lib/i18n';
import { canAccessAdminTab, getAdminNavConfig } from '../../lib/adminNavigation';
import {
  adminT,
  formatAdminUserDisplayName,
  getClubActiveLanguages,
  AdminLanguageCode,
} from '../../lib/adminI18n';
import { getDemoRoleOptions } from '../../lib/demoRoles';
import { getClubThemeCssVars, getLuminance } from '../../lib/clubTheme';
import { playerT } from '../../lib/playerI18n';

interface UserProfileDropdownProps {
  variant?: 'admin' | 'player' | 'coach';
  onOpenProfileModal?: () => void;
  onOpenMyBookings?: () => void;
  onSelectTab?: (tab: AdminTab) => void;
  onOpenLegalModal?: () => void;
}

export const UserProfileDropdown: React.FC<UserProfileDropdownProps> = ({
  variant = 'admin',
  onOpenProfileModal,
  onOpenMyBookings,
  onSelectTab,
}) => {
  const {
    currentUser,
    currentTenant,
    logoutOrExitDemo,
    theme,
    setTheme,
    adminTheme,
    setAdminTheme,
    setClubTheme,
    language,
    setLanguage,
    adminLanguage,
    setAdminLanguage,
    setAdminTab,
    currentView,
    isWhiteLabelPlayerPreview,
    switchDemoAccount,
    activeDemoAccount,
    isMultiVenue,
    getAccessibleVenues,
    t,
  } = useApp();

  const [isOpen, setIsOpen] = useState(false);
  const [isLanguageExpanded, setIsLanguageExpanded] = useState(false);
  const [avatarImgError, setAvatarImgError] = useState(false);
  useEffect(() => {
    setAvatarImgError(false);
  }, [currentUser.avatarUrl]);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const mobileSheetRef = useRef<HTMLDivElement>(null);

  // Close on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const inDesktop = dropdownRef.current?.contains(target);
      const inMobileSheet = mobileSheetRef.current?.contains(target);
      if (!inDesktop && !inMobileSheet) {
        setIsOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const isInternalThemeVariant = variant === 'admin' || variant === 'coach';
  const isDark = isInternalThemeVariant ? adminTheme === 'dark' : theme === 'dark';

  const isClubAdminVariant = variant === 'admin' && currentTenant?.type === 'PADEL_CLUB';
  const isWhiteLabelClubPlayer = variant === 'player' && isWhiteLabelPlayerPreview;
  const isClubScopedLang = isClubAdminVariant || isWhiteLabelClubPlayer;
  const activeMenuLang = isClubScopedLang ? adminLanguage : language;
  const availableLanguages = isClubScopedLang
    ? getClubActiveLanguages(currentTenant).map((l) => ({ code: l.code as SupportedLanguage | 'sv' | 'es-AR', name: l.nativeName }))
    : SUPPORTED_LANGUAGES;
  const selectMenuLanguage = (code: SupportedLanguage | 'sv' | 'es-AR') => {
    if (isClubScopedLang) {
      setAdminLanguage(code as AdminLanguageCode);
    } else {
      handleLanguageChange(code as SupportedLanguage);
    }
  };

  const adminNavConfig = getAdminNavConfig(
    currentTenant,
    currentUser,
    isMultiVenue,
    getAccessibleVenues(),
    isClubScopedLang ? adminLanguage : undefined
  );
  const canOpenClubSettings =
    variant === 'admin' && canAccessAdminTab('settings', adminNavConfig);
  const isReceptionRole = currentUser.role === 'RECEPTION' || currentUser.role === 'STAFF';

  const scopedRoleOptions = getDemoRoleOptions({
    activeDemoAccount,
    currentUserRole: currentUser.role,
    currentView,
    isWhiteLabelPlayerPreview,
    language: isClubScopedLang ? adminLanguage : undefined,
  });

  const clubThemeVars = isWhiteLabelClubPlayer
    ? getClubThemeCssVars(currentTenant.branding)
    : undefined;

  const wlPrimaryHex = currentTenant.branding?.primaryColor?.trim() || '#0B1A2D';
  const wlAccentHex = currentTenant.branding?.accentColor?.trim() || '#B7F229';
  const wlActiveBg = isDark ? wlAccentHex : wlPrimaryHex;
  const wlActiveInk = getLuminance(wlActiveBg) > 0.2 ? '#0B1A2D' : '#FFFFFF';
  const activePillInlineStyle: React.CSSProperties | undefined = isWhiteLabelClubPlayer
    ? {
        backgroundColor: wlActiveBg,
        borderColor: wlActiveBg,
        color: wlActiveInk,
      }
    : undefined;

  const focusRingClass = isWhiteLabelClubPlayer
    ? 'focus-visible:ring-[var(--club-primary)] dark:focus-visible:ring-[var(--club-accent)]'
    : 'focus-visible:ring-[#B7F229]';
  const avatarBgClass = isWhiteLabelClubPlayer
    ? 'bg-[var(--club-primary)] dark:bg-[var(--club-accent)]'
    : 'bg-[#0B1A2D] dark:bg-[#132A45]';
  const avatarTextClass = isWhiteLabelClubPlayer
    ? 'text-[var(--club-primary-ink)] dark:text-[var(--club-accent-ink)]'
    : 'text-[#B7F229] bg-[#0B1A2D] dark:bg-[#132A45]';
  const activePillClass = isWhiteLabelClubPlayer
    ? 'font-bold shadow-2xs'
    : 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:border-[#B7F229] dark:text-[#0B1A2D] font-bold';
  const darkAccentTextClass = isWhiteLabelClubPlayer
    ? 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
    : 'text-[#B7F229]';
  const secondaryIconClass = isWhiteLabelClubPlayer
    ? 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
    : 'text-[#8B5CF6]';
  const hoverBorderClass = isWhiteLabelClubPlayer
    ? 'hover:border-[var(--club-emphasis-light)]/40 dark:hover:border-[var(--club-emphasis-dark)]/40'
    : 'hover:border-[#0B1A2D]/30 dark:hover:border-[#B7F229]/40';
  const useClubLabels = isClubScopedLang;

  const applyThemeMode = (mode: 'light' | 'dark') => {
    if (setTheme) {
      setTheme(mode);
    }
    if (setAdminTheme) {
      setAdminTheme(mode);
    }
    if (setClubTheme) {
      setClubTheme(mode);
    }
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      if (mode === 'dark') {
        root.classList.add('dark');
        root.classList.remove('light');
      } else {
        root.classList.remove('dark');
        root.classList.add('light');
      }
    }
  };

  const handleLanguageChange = (langCode: SupportedLanguage | string) => {
    i18n.changeLanguage(langCode);
    setLanguage(langCode as SupportedLanguage);
  };

  const handleGoToSettings = () => {
    setIsOpen(false);
    if (!canOpenClubSettings) return;
    if (onSelectTab) {
      onSelectTab('settings');
    } else {
      setAdminTab('settings');
    }
  };

  const handleOpenProfile = () => {
    setIsOpen(false);
    if (onOpenProfileModal) {
      onOpenProfileModal();
    } else if (variant === 'player') {
      if (typeof window !== 'undefined') {
        window.history.pushState(null, '', '/jugador/perfil');
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
    }
  };

  const handleLogout = () => {
    setIsOpen(false);
    logoutOrExitDemo();
  };

  const displayUserName = isClubAdminVariant
    ? formatAdminUserDisplayName(currentUser.name, currentUser.role, adminLanguage)
    : variant === 'coach' && currentTenant?.type === 'PADEL_CLUB'
    ? formatAdminUserDisplayName(currentUser.name, currentUser.role, 'es')
    : currentUser.name;

  const userInitials = currentUser.name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Botón Disparador (Avatar del Usuario) */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 p-1 rounded-full border border-transparent hover:border-slate-200 dark:hover:border-[#1A314D] hover:bg-slate-100/70 dark:hover:bg-[#0E2239] transition group focus-visible:outline-none focus-visible:ring-2 ${focusRingClass} cursor-pointer`}
        aria-label={useClubLabels ? adminT(adminLanguage, 'nav.userMenu') : 'Menú de usuario'}
        aria-expanded={isOpen}
      >
        <div
          className={`w-8 h-8 rounded-full overflow-hidden shrink-0 border border-slate-200 dark:border-[#1A314D] ${avatarBgClass} flex items-center justify-center shadow-2xs aspect-square`}
          style={{ borderRadius: '9999px', overflow: 'hidden' }}
        >
          {currentUser.avatarUrl && !avatarImgError ? (
            <img
              src={currentUser.avatarUrl}
              alt={displayUserName}
              className="w-full h-full object-cover rounded-full block aspect-square"
              style={{ borderRadius: '9999px', objectFit: 'cover', width: '100%', height: '100%', display: 'block' }}
              loading="eager"
              referrerPolicy="no-referrer"
              onError={() => setAvatarImgError(true)}
            />
          ) : (
            <span className={`${avatarTextClass} font-bold text-xs w-full h-full flex items-center justify-center select-none`}>
              {userInitials}
            </span>
          )}
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 group-hover:text-[#0B1A2D] dark:group-hover:text-white transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* MENÚ DESPLEGABLE DESKTOP (hidden sm:block) + SHEET MÓVIL LIGERO (sm:hidden via portal) */}
      {isOpen && (
        <div
          style={clubThemeVars}
          className="hidden sm:block absolute right-0 mt-2.5 w-[296px] rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-xl p-3.5 z-50 animate-in fade-in-50 zoom-in-95 duration-150 text-[#0B1A2D] dark:text-slate-100"
        >
          {/* Cabecera compacta de usuario */}
          <div className="flex items-center gap-3 pb-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
            <div
              className={`w-10 h-10 rounded-full overflow-hidden shrink-0 border border-[#E5E7EB] dark:border-[#1A314D] ${avatarBgClass} flex items-center justify-center aspect-square`}
              style={{ borderRadius: '9999px', overflow: 'hidden' }}
            >
              {currentUser.avatarUrl && !avatarImgError ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={displayUserName}
                  className="w-full h-full object-cover rounded-full block aspect-square"
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarImgError(true)}
                />
              ) : (
                <span className={`${avatarTextClass} font-bold text-xs w-full h-full flex items-center justify-center select-none`}>
                  {userInitials}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-bold text-[14px] text-[#0B1A2D] dark:text-white truncate leading-snug">
                {displayUserName}
              </div>
              <div className="text-[11.5px] text-[#64748B] dark:text-slate-400 truncate mt-0.5">
                {variant === 'admin' && currentTenant?.shortName
                  ? `${currentTenant.shortName} · ${isReceptionRole ? (isClubAdminVariant ? adminT(adminLanguage, 'demoRole.club-reception') : 'Recepción') : currentUser.email || (isClubAdminVariant ? adminT(adminLanguage, 'role.fallbackAdmin') : 'Admin')}`
                  : currentUser.email || `usuario@${currentTenant.slug || 'club'}.es`}
              </div>
            </div>
          </div>

          {/* Toggles rápidos en línea (Apariencia + Idioma ligero) */}
          <div className="py-2.5 border-b border-[#E5E7EB] dark:border-[#1A314D] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 flex items-center gap-2">
                {isDark ? (
                  <Moon className={`w-3.5 h-3.5 ${darkAccentTextClass} shrink-0`} />
                ) : (
                  <Sun className="w-3.5 h-3.5 text-[#0B1A2D] shrink-0" />
                )}
                <span>{useClubLabels ? adminT(adminLanguage, 'nav.appearance') : 'Apariencia'}</span>
              </span>

              <div className="relative flex items-center bg-[#F5F7F8] dark:bg-[#071220] p-0.5 rounded-full text-[11.5px] font-semibold border border-[#E5E7EB] dark:border-[#1A314D] w-32 shrink-0">
                <span
                  aria-hidden="true"
                  className={`absolute top-0.5 bottom-0.5 w-[calc(50%-2px)] rounded-full transition-transform duration-200 ease-out pointer-events-none ${
                    isDark
                      ? 'left-0.5 translate-x-full bg-[#132A45] border border-[#1E3B5C] shadow-xs'
                      : 'left-0.5 translate-x-0 bg-white border border-slate-200/80 shadow-xs'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => applyThemeMode('light')}
                  className={`relative z-10 flex-1 py-1 rounded-full flex items-center justify-center gap-1 transition-colors cursor-pointer select-none whitespace-nowrap ${
                    !isDark ? 'text-[#0B1A2D] font-bold' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>{useClubLabels ? adminT(adminLanguage, 'common.light') : 'Claro'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => applyThemeMode('dark')}
                  className={`relative z-10 flex-1 py-1 rounded-full flex items-center justify-center gap-1 transition-colors cursor-pointer select-none whitespace-nowrap ${
                    isDark ? `${darkAccentTextClass} font-bold` : 'text-slate-500 hover:text-[#0B1A2D]'
                  }`}
                >
                  <span>{useClubLabels ? adminT(adminLanguage, 'common.dark') : 'Oscuro'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 flex items-center gap-2">
                  <Globe className={`w-3.5 h-3.5 ${secondaryIconClass} shrink-0`} />
                  <span>{useClubLabels ? adminT(adminLanguage, 'nav.language') : 'Idioma'}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setIsLanguageExpanded((prev) => !prev)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 min-h-[32px] rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[11.5px] font-semibold text-[#0B1A2D] dark:text-slate-100 ${hoverBorderClass} cursor-pointer transition whitespace-nowrap`}
                >
                  <OfficialFlag code={activeMenuLang} />
                  <span className="uppercase">{activeMenuLang}</span>
                  <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-150 ${isLanguageExpanded ? 'rotate-180' : ''}`} />
                </button>
              </div>

              {isLanguageExpanded && (
                <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar pb-0.5">
                  {availableLanguages.map((l) => {
                    const isSelected = activeMenuLang === l.code;
                    return (
                      <button
                        key={l.code}
                        type="button"
                        onClick={() => {
                          selectMenuLanguage(l.code);
                          setIsLanguageExpanded(false);
                        }}
                        style={isSelected ? activePillInlineStyle : undefined}
                        className={`inline-flex items-center gap-1.5 min-h-[32px] px-2.5 py-1 rounded-full text-[11.5px] whitespace-nowrap shrink-0 transition cursor-pointer border ${
                          isSelected
                            ? activePillClass
                            : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <OfficialFlag code={l.code} />
                        <span>{l.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Roles disponibles dentro de esta demo (sin saltos fuera del entorno) */}
          {scopedRoleOptions.length > 1 && (
            <div className="py-2.5 border-b border-[#E5E7EB] dark:border-[#1A314D] space-y-1.5">
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                {useClubLabels ? adminT(adminLanguage, 'nav.demoRoles') : 'Roles de esta demo'}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {scopedRoleOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      switchDemoAccount(activeDemoAccount, option.subRole);
                    }}
                    style={option.active ? activePillInlineStyle : undefined}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer inline-flex items-center gap-1 border ${
                      option.active
                        ? activePillClass
                        : `bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D] ${hoverBorderClass}`
                    }`}
                  >
                    <span>{option.label}</span>
                    {option.brand === 'Marca blanca' && (
                      <span
                        className={`text-[9.5px] font-semibold ${
                          option.active ? 'opacity-90' : 'text-[#64748B] dark:text-slate-400'
                        }`}
                      >
                        · {useClubLabels ? option.brandLabel : option.brand}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Acciones ligeras */}
          <div className="pt-1.5 space-y-0.5">
            {isWhiteLabelClubPlayer && onOpenMyBookings && (
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onOpenMyBookings();
                }}
                className="w-full min-h-[40px] flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-100 text-[13px] font-semibold transition text-left cursor-pointer"
              >
                <Calendar className={`w-4 h-4 ${secondaryIconClass} shrink-0`} />
                <span>{playerT(adminLanguage, 'nav.myBookings')}</span>
              </button>
            )}

            {variant !== 'admin' && (
              <button
                type="button"
                onClick={handleOpenProfile}
                className="w-full min-h-[40px] flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-100 text-[13px] font-semibold transition text-left cursor-pointer"
              >
                <User className={`w-4 h-4 ${secondaryIconClass} shrink-0`} />
                <span>{useClubLabels ? adminT(adminLanguage, 'nav.myAccount', undefined, 'Mi perfil') : t('club.menu.myProfile', 'Mi Perfil')}</span>
              </button>
            )}

            {canOpenClubSettings && (
              <button
                type="button"
                onClick={handleGoToSettings}
                className="w-full min-h-[40px] flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-100 text-[13px] font-semibold transition text-left cursor-pointer"
              >
                <Settings className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
                <span>{isClubAdminVariant ? adminT(adminLanguage, 'nav.clubSettings') : t('club.menu.clubSettings', 'Ajustes del Club')}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="w-full min-h-[40px] flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-[13px] font-semibold transition text-left cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{useClubLabels ? adminT(adminLanguage, 'nav.logout') : t('club.nav.logout', 'Cerrar Sesión')}</span>
            </button>
          </div>
        </div>
      )}

      {/* SHEET MÓVIL LIGERO (< 640px) */}
      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            style={clubThemeVars}
            role="dialog"
            aria-modal="true"
            aria-label={useClubLabels ? adminT(adminLanguage, 'nav.account') : 'Cuenta'}
            className="sm:hidden fixed inset-0 z-[120] flex items-end justify-center bg-[#071220]/70 backdrop-blur-xs animate-in fade-in duration-150"
            onClick={() => setIsOpen(false)}
          >
            <div
              ref={mobileSheetRef}
              className="w-full max-h-[78dvh] rounded-t-[24px] bg-white dark:bg-[#0E2239] border-t border-[#E5E7EB] dark:border-[#1A314D] shadow-2xl flex flex-col overflow-hidden text-[#0B1A2D] dark:text-slate-100"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-10 h-1 rounded-full bg-[#E5E7EB] dark:bg-[#1A314D] mx-auto mt-2.5 shrink-0" />

              {/* Cabecera compacta: avatar + nombre + club/correo + cerrar */}
              <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D] shrink-0">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    className={`w-10 h-10 rounded-full overflow-hidden shrink-0 border border-[#E5E7EB] dark:border-[#1A314D] ${avatarBgClass} flex items-center justify-center aspect-square`}
                    style={{ borderRadius: '9999px', overflow: 'hidden' }}
                  >
                    {currentUser.avatarUrl && !avatarImgError ? (
                      <img
                        src={currentUser.avatarUrl}
                        alt={displayUserName}
                        className="w-full h-full object-cover rounded-full block aspect-square"
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarImgError(true)}
                      />
                    ) : (
                      <span className={`${avatarTextClass} font-bold text-xs w-full h-full flex items-center justify-center select-none`}>
                        {userInitials}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-[15px] text-[#0B1A2D] dark:text-white truncate leading-snug">
                      {displayUserName}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                      {variant === 'admin' && currentTenant?.shortName
                        ? `${currentTenant.shortName} · ${isReceptionRole ? (isClubAdminVariant ? adminT(adminLanguage, 'demoRole.club-reception') : 'Recepción') : currentUser.email || (isClubAdminVariant ? adminT(adminLanguage, 'role.fallbackAdmin') : 'Admin')}`
                        : currentUser.email || `usuario@${currentTenant.slug || 'club'}.es`}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="w-10 h-10 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
                  aria-label={useClubLabels ? adminT(adminLanguage, 'nav.closeAccountMenu') : 'Cerrar menú de cuenta'}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="overflow-y-auto px-4 py-2 pb-[max(1rem,env(safe-area-inset-bottom))] divide-y divide-[#E5E7EB]/80 dark:divide-[#1A314D]">
                {/* Preferencias compactas en línea */}
                <div className="py-3 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {isDark ? (
                        <Moon className={`w-4 h-4 ${darkAccentTextClass} shrink-0`} />
                      ) : (
                        <Sun className="w-4 h-4 text-[#0B1A2D] shrink-0" />
                      )}
                      <span className="text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-100">
                        {useClubLabels ? adminT(adminLanguage, 'nav.appearance') : 'Apariencia'}
                      </span>
                    </div>

                    <div className="relative flex items-center bg-[#F5F7F8] dark:bg-[#071220] p-1 rounded-full text-xs font-semibold border border-[#E5E7EB] dark:border-[#1A314D] w-36 shrink-0">
                      <span
                        aria-hidden="true"
                        className={`absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full transition-transform duration-200 ease-out pointer-events-none ${
                          isDark
                            ? 'left-1 translate-x-full bg-[#132A45] border border-[#1E3B5C] shadow-xs'
                            : 'left-1 translate-x-0 bg-white border border-slate-200/80 shadow-xs'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => applyThemeMode('light')}
                        className={`relative z-10 flex-1 py-1.5 rounded-full flex items-center justify-center gap-1 transition-colors cursor-pointer select-none whitespace-nowrap ${
                          !isDark ? 'text-[#0B1A2D] font-bold' : 'text-slate-400'
                        }`}
                      >
                        <Sun className="w-3.5 h-3.5 shrink-0" />
                        <span>{useClubLabels ? adminT(adminLanguage, 'common.light') : 'Claro'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => applyThemeMode('dark')}
                        className={`relative z-10 flex-1 py-1.5 rounded-full flex items-center justify-center gap-1 transition-colors cursor-pointer select-none whitespace-nowrap ${
                          isDark ? `${darkAccentTextClass} font-bold` : 'text-slate-500'
                        }`}
                      >
                        <Moon className="w-3.5 h-3.5 shrink-0" />
                        <span>{useClubLabels ? adminT(adminLanguage, 'common.dark') : 'Oscuro'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Globe className={`w-4 h-4 ${secondaryIconClass} shrink-0`} />
                        <span className="text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-100">
                          {useClubLabels ? adminT(adminLanguage, 'nav.language') : 'Idioma'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsLanguageExpanded((prev) => !prev)}
                        className="flex items-center gap-2 px-3 py-1.5 min-h-[36px] rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-slate-100 cursor-pointer transition whitespace-nowrap"
                      >
                        <OfficialFlag code={activeMenuLang} />
                        <span>{availableLanguages.find((l) => l.code === activeMenuLang)?.name || 'Español'}</span>
                        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${isLanguageExpanded ? 'rotate-180' : ''}`} />
                      </button>
                    </div>

                    {isLanguageExpanded && (
                      <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar pt-1">
                        {availableLanguages.map((l) => {
                          const isSelected = activeMenuLang === l.code;
                          return (
                            <button
                              key={l.code}
                              type="button"
                              onClick={() => {
                                selectMenuLanguage(l.code);
                                setIsLanguageExpanded(false);
                              }}
                              style={isSelected ? activePillInlineStyle : undefined}
                              className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-full text-xs whitespace-nowrap shrink-0 transition cursor-pointer border ${
                                isSelected
                                  ? activePillClass
                                  : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <OfficialFlag code={l.code} />
                              <span>{l.name}</span>
                              {isSelected && <Check className="w-3 h-3 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Roles disponibles dentro de esta demo (sin saltos fuera del entorno) */}
                {scopedRoleOptions.length > 1 && (
                  <div className="py-3 space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      {useClubLabels ? adminT(adminLanguage, 'nav.demoRoles') : 'Roles de esta demo'}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {scopedRoleOptions.map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => {
                            setIsOpen(false);
                            switchDemoAccount(activeDemoAccount, option.subRole);
                          }}
                          style={option.active ? activePillInlineStyle : undefined}
                          className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer inline-flex items-center gap-1 border ${
                            option.active
                              ? activePillClass
                              : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
                          }`}
                        >
                          <span>{option.label}</span>
                          {option.brand === 'Marca blanca' && (
                            <span
                              className={`text-[10px] font-semibold ${
                                option.active ? 'opacity-90' : 'text-[#64748B] dark:text-slate-400'
                              }`}
                            >
                              · {useClubLabels ? option.brandLabel : option.brand}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Lista ligera de acciones */}
                <div className="py-1.5 space-y-0.5">
                  {isWhiteLabelClubPlayer && onOpenMyBookings && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsOpen(false);
                        onOpenMyBookings();
                      }}
                      className="w-full min-h-[46px] flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-100 text-[14px] font-semibold transition text-left cursor-pointer"
                    >
                      <Calendar className={`w-4 h-4 ${secondaryIconClass} shrink-0`} />
                      <span>{playerT(adminLanguage, 'nav.myBookings')}</span>
                    </button>
                  )}

                  {variant !== 'admin' && (
                    <button
                      type="button"
                      onClick={handleOpenProfile}
                      className="w-full min-h-[46px] flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-100 text-[14px] font-semibold transition text-left cursor-pointer"
                    >
                      <User className={`w-4 h-4 ${secondaryIconClass} shrink-0`} />
                      <span>{useClubLabels ? adminT(adminLanguage, 'nav.myAccount', undefined, 'Mi perfil') : t('club.menu.myProfile', 'Mi Perfil')}</span>
                    </button>
                  )}

                  {canOpenClubSettings && (
                    <button
                      type="button"
                      onClick={handleGoToSettings}
                      className="w-full min-h-[46px] flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-100 text-[14px] font-semibold transition text-left cursor-pointer"
                    >
                      <Settings className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
                      <span>{isClubAdminVariant ? adminT(adminLanguage, 'nav.clubSettings') : t('club.menu.clubSettings', 'Ajustes del Club')}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full min-h-[46px] flex items-center gap-3 px-2 py-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-[14px] font-semibold transition text-left cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 text-rose-500 shrink-0" />
                    <span>{useClubLabels ? adminT(adminLanguage, 'nav.logout') : t('club.nav.logout', 'Cerrar Sesión')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default UserProfileDropdown;
