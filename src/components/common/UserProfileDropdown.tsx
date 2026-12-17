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
} from 'lucide-react';
import { OfficialFlag } from './OfficialFlag';
import { i18n } from '../../i18n';
import { SUPPORTED_LANGUAGES, SupportedLanguage } from '../../lib/i18n';
import { canAccessAdminTab, getAdminNavConfig } from '../../lib/adminNavigation';

interface UserProfileDropdownProps {
  variant?: 'admin' | 'player' | 'coach';
  onOpenProfileModal?: () => void;
  onSelectTab?: (tab: AdminTab) => void;
  onOpenLegalModal?: () => void;
}

export const UserProfileDropdown: React.FC<UserProfileDropdownProps> = ({
  variant = 'admin',
  onOpenProfileModal,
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
    setAdminTab,
    setCurrentView,
    switchDemoAccount,
    activeDemoAccount,
    isMultiVenue,
    getAccessibleVenues,
    t,
  } = useApp();

  const [isOpen, setIsOpen] = useState(false);
  const [isLanguageExpanded, setIsLanguageExpanded] = useState(false);
  const [avatarImgError, setAvatarImgError] = useState(false);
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

  const adminNavConfig = getAdminNavConfig(
    currentTenant,
    currentUser,
    isMultiVenue,
    getAccessibleVenues()
  );
  const canOpenClubSettings =
    variant === 'admin' && canAccessAdminTab('settings', adminNavConfig);
  const isReceptionRole = currentUser.role === 'RECEPTION' || currentUser.role === 'STAFF';

  const applyThemeMode = (mode: 'light' | 'dark') => {
    if (setTheme) {
      setTheme(mode);
    }
    if (isInternalThemeVariant && setAdminTheme) {
      setAdminTheme(mode);
    } else if (setClubTheme) {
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
        className="flex items-center gap-1.5 p-1 rounded-full border border-transparent hover:border-slate-200 dark:hover:border-[#1A314D] hover:bg-slate-100/70 dark:hover:bg-[#0E2239] transition group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B7F229] cursor-pointer"
        aria-label="Menú de usuario"
        aria-expanded={isOpen}
      >
        <div
          className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-slate-200 dark:border-[#1A314D] bg-[#0B1A2D] flex items-center justify-center shadow-2xs aspect-square"
          style={{ borderRadius: '9999px', overflow: 'hidden' }}
        >
          {currentUser.avatarUrl && !avatarImgError ? (
            <img
              src={currentUser.avatarUrl}
              alt={currentUser.name}
              className="w-full h-full object-cover rounded-full block aspect-square"
              style={{ borderRadius: '9999px', objectFit: 'cover', width: '100%', height: '100%', display: 'block' }}
              loading="eager"
              referrerPolicy="no-referrer"
              onError={() => setAvatarImgError(true)}
            />
          ) : (
            <span className="text-[#B7F229] font-bold text-xs bg-[#0B1A2D] w-full h-full flex items-center justify-center select-none">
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
        <div className="hidden sm:block absolute right-0 mt-2.5 w-[296px] rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-xl p-3.5 z-50 animate-in fade-in-50 zoom-in-95 duration-150 text-[#0B1A2D] dark:text-slate-100">
          {/* Cabecera compacta de usuario */}
          <div className="flex items-center gap-3 pb-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
            <div
              className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-[#E5E7EB] dark:border-[#1A314D] bg-[#0B1A2D] dark:bg-[#132A45] flex items-center justify-center aspect-square"
              style={{ borderRadius: '9999px', overflow: 'hidden' }}
            >
              {currentUser.avatarUrl && !avatarImgError ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-full h-full object-cover rounded-full block aspect-square"
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarImgError(true)}
                />
              ) : (
                <span className="text-[#B7F229] font-bold text-xs bg-[#0B1A2D] dark:bg-[#132A45] w-full h-full flex items-center justify-center select-none">
                  {userInitials}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-bold text-[14px] text-[#0B1A2D] dark:text-white truncate leading-snug">
                {currentUser.name}
              </div>
              <div className="text-[11.5px] text-[#64748B] dark:text-slate-400 truncate mt-0.5">
                {variant === 'admin' && currentTenant?.shortName
                  ? `${currentTenant.shortName} · ${isReceptionRole ? 'Recepción' : currentUser.email || 'Admin'}`
                  : currentUser.email || `usuario@${currentTenant.slug || 'club'}.es`}
              </div>
            </div>
          </div>

          {/* Toggles rápidos en línea (Apariencia + Idioma ligero) */}
          <div className="py-2.5 border-b border-[#E5E7EB] dark:border-[#1A314D] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 flex items-center gap-2">
                {isDark ? (
                  <Moon className="w-3.5 h-3.5 text-[#B7F229] shrink-0" />
                ) : (
                  <Sun className="w-3.5 h-3.5 text-[#0B1A2D] shrink-0" />
                )}
                <span>Apariencia</span>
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
                  <span>Claro</span>
                </button>
                <button
                  type="button"
                  onClick={() => applyThemeMode('dark')}
                  className={`relative z-10 flex-1 py-1 rounded-full flex items-center justify-center gap-1 transition-colors cursor-pointer select-none whitespace-nowrap ${
                    isDark ? 'text-[#B7F229] font-bold' : 'text-slate-500 hover:text-[#0B1A2D]'
                  }`}
                >
                  <span>Oscuro</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 flex items-center gap-2">
                  <Globe className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
                  <span>Idioma</span>
                </span>
                <button
                  type="button"
                  onClick={() => setIsLanguageExpanded((prev) => !prev)}
                  className="flex items-center gap-1.5 px-2.5 py-1 min-h-[32px] rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[11.5px] font-semibold text-[#0B1A2D] dark:text-slate-100 hover:border-[#0B1A2D]/30 dark:hover:border-[#B7F229]/40 cursor-pointer transition whitespace-nowrap"
                >
                  <OfficialFlag code={language} />
                  <span className="uppercase">{language}</span>
                  <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-150 ${isLanguageExpanded ? 'rotate-180' : ''}`} />
                </button>
              </div>

              {isLanguageExpanded && (
                <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar pb-0.5">
                  {SUPPORTED_LANGUAGES.map((l) => {
                    const isSelected = language === l.code;
                    return (
                      <button
                        key={l.code}
                        type="button"
                        onClick={() => {
                          handleLanguageChange(l.code);
                          setIsLanguageExpanded(false);
                        }}
                        className={`inline-flex items-center gap-1.5 min-h-[32px] px-2.5 py-1 rounded-full text-[11.5px] whitespace-nowrap shrink-0 transition cursor-pointer border ${
                          isSelected
                            ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:border-[#B7F229] dark:text-[#0B1A2D] font-bold'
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

          {/* Roles demo rápidos (Club y Setmio) */}
          <div className="py-2.5 border-b border-[#E5E7EB] dark:border-[#1A314D] space-y-1.5">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
              Roles Demo
            </div>
            <div className="flex flex-wrap gap-1">
              {[
                { label: 'Admin Club', active: activeDemoAccount === 'club' && currentUser.role === 'TENANT_OWNER', onClick: () => switchDemoAccount('club', 'admin') },
                { label: 'Recepción', active: activeDemoAccount === 'club' && currentUser.role === 'RECEPTION', onClick: () => switchDemoAccount('club', 'reception') },
                { label: 'Profesor Club', active: activeDemoAccount === 'club' && currentUser.role === 'COACH', onClick: () => switchDemoAccount('club', 'coach') },
                { label: 'Jugador Club', active: activeDemoAccount === 'club' && currentUser.role === 'PLAYER', onClick: () => switchDemoAccount('club', 'player') },
                { label: 'Profesor Setmio', active: activeDemoAccount === 'coach', setmio: true, onClick: () => switchDemoAccount('coach') },
                { label: 'Atleta Pro', active: activeDemoAccount === 'pro_athlete', setmio: true, onClick: () => switchDemoAccount('pro_athlete') },
                { label: 'Jugador Setmio', active: activeDemoAccount === 'setmio_player', setmio: true, onClick: () => switchDemoAccount('setmio_player') },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    item.onClick();
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                    item.active
                      ? item.setmio
                        ? 'bg-[#8B5CF6] text-white'
                        : 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                      : item.setmio
                      ? 'bg-[#8B5CF6]/10 text-[#6D28D9] dark:text-[#C4B5FD] hover:bg-[#8B5CF6]/20'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Acciones ligeras */}
          <div className="pt-1.5 space-y-0.5">
            {variant !== 'admin' && (
              <button
                type="button"
                onClick={handleOpenProfile}
                className="w-full min-h-[40px] flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-100 text-[13px] font-semibold transition text-left cursor-pointer"
              >
                <User className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                <span>{t('club.menu.myProfile', 'Mi Perfil')}</span>
              </button>
            )}

            {canOpenClubSettings && (
              <button
                type="button"
                onClick={handleGoToSettings}
                className="w-full min-h-[40px] flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-100 text-[13px] font-semibold transition text-left cursor-pointer"
              >
                <Settings className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
                <span>{t('club.menu.clubSettings', 'Ajustes del Club')}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="w-full min-h-[40px] flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-[13px] font-semibold transition text-left cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{t('club.nav.logout', 'Cerrar Sesión')}</span>
            </button>
          </div>
        </div>
      )}

      {/* SHEET MÓVIL LIGERO (< 640px) */}
      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Cuenta"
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
                    className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-[#E5E7EB] dark:border-[#1A314D] bg-[#0B1A2D] dark:bg-[#132A45] flex items-center justify-center aspect-square"
                    style={{ borderRadius: '9999px', overflow: 'hidden' }}
                  >
                    {currentUser.avatarUrl && !avatarImgError ? (
                      <img
                        src={currentUser.avatarUrl}
                        alt={currentUser.name}
                        className="w-full h-full object-cover rounded-full block aspect-square"
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarImgError(true)}
                      />
                    ) : (
                      <span className="text-[#B7F229] font-bold text-xs bg-[#0B1A2D] dark:bg-[#132A45] w-full h-full flex items-center justify-center select-none">
                        {userInitials}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-[15px] text-[#0B1A2D] dark:text-white truncate leading-snug">
                      {currentUser.name}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                      {variant === 'admin' && currentTenant?.shortName
                        ? `${currentTenant.shortName} · ${isReceptionRole ? 'Recepción' : currentUser.email || 'Admin'}`
                        : currentUser.email || `usuario@${currentTenant.slug || 'club'}.es`}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="w-10 h-10 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
                  aria-label="Cerrar menú de cuenta"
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
                        <Moon className="w-4 h-4 text-[#B7F229] shrink-0" />
                      ) : (
                        <Sun className="w-4 h-4 text-[#0B1A2D] shrink-0" />
                      )}
                      <span className="text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-100">
                        Apariencia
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
                        <span>Claro</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => applyThemeMode('dark')}
                        className={`relative z-10 flex-1 py-1.5 rounded-full flex items-center justify-center gap-1 transition-colors cursor-pointer select-none whitespace-nowrap ${
                          isDark ? 'text-[#B7F229] font-bold' : 'text-slate-500'
                        }`}
                      >
                        <Moon className="w-3.5 h-3.5 shrink-0" />
                        <span>Oscuro</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Globe className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                        <span className="text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-100">
                          Idioma
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsLanguageExpanded((prev) => !prev)}
                        className="flex items-center gap-2 px-3 py-1.5 min-h-[36px] rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-slate-100 cursor-pointer transition whitespace-nowrap"
                      >
                        <OfficialFlag code={language} />
                        <span>{SUPPORTED_LANGUAGES.find((l) => l.code === language)?.name || 'Español'}</span>
                        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${isLanguageExpanded ? 'rotate-180' : ''}`} />
                      </button>
                    </div>

                    {isLanguageExpanded && (
                      <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar pt-1">
                        {SUPPORTED_LANGUAGES.map((l) => {
                          const isSelected = language === l.code;
                          return (
                            <button
                              key={l.code}
                              type="button"
                              onClick={() => {
                                handleLanguageChange(l.code);
                                setIsLanguageExpanded(false);
                              }}
                              className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-full text-xs whitespace-nowrap shrink-0 transition cursor-pointer border ${
                                isSelected
                                  ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:border-[#B7F229] dark:text-[#0B1A2D] font-bold'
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

                {/* Roles demo rápidos (Club y Setmio) */}
                <div className="py-3 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    Roles Demo
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: 'Admin Club', active: activeDemoAccount === 'club' && currentUser.role === 'TENANT_OWNER', onClick: () => switchDemoAccount('club', 'admin') },
                      { label: 'Recepción', active: activeDemoAccount === 'club' && currentUser.role === 'RECEPTION', onClick: () => switchDemoAccount('club', 'reception') },
                      { label: 'Profesor Club', active: activeDemoAccount === 'club' && currentUser.role === 'COACH', onClick: () => switchDemoAccount('club', 'coach') },
                      { label: 'Jugador Club', active: activeDemoAccount === 'club' && currentUser.role === 'PLAYER', onClick: () => switchDemoAccount('club', 'player') },
                      { label: 'Profesor Setmio', active: activeDemoAccount === 'coach', setmio: true, onClick: () => switchDemoAccount('coach') },
                      { label: 'Atleta Pro', active: activeDemoAccount === 'pro_athlete', setmio: true, onClick: () => switchDemoAccount('pro_athlete') },
                      { label: 'Jugador Setmio', active: activeDemoAccount === 'setmio_player', setmio: true, onClick: () => switchDemoAccount('setmio_player') },
                    ].map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => {
                          setIsOpen(false);
                          item.onClick();
                        }}
                        className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                          item.active
                            ? item.setmio
                              ? 'bg-[#8B5CF6] text-white'
                              : 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                            : item.setmio
                            ? 'bg-[#8B5CF6]/10 text-[#6D28D9] dark:text-[#C4B5FD]'
                            : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D]'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Lista ligera de acciones */}
                <div className="py-1.5 space-y-0.5">
                  {variant !== 'admin' && (
                    <button
                      type="button"
                      onClick={handleOpenProfile}
                      className="w-full min-h-[46px] flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-100 text-[14px] font-semibold transition text-left cursor-pointer"
                    >
                      <User className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                      <span>{t('club.menu.myProfile', 'Mi Perfil')}</span>
                    </button>
                  )}

                  {canOpenClubSettings && (
                    <button
                      type="button"
                      onClick={handleGoToSettings}
                      className="w-full min-h-[46px] flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-100 text-[14px] font-semibold transition text-left cursor-pointer"
                    >
                      <Settings className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
                      <span>{t('club.menu.clubSettings', 'Ajustes del Club')}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full min-h-[46px] flex items-center gap-3 px-2 py-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-[14px] font-semibold transition text-left cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 text-rose-500 shrink-0" />
                    <span>{t('club.nav.logout', 'Cerrar Sesión')}</span>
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
