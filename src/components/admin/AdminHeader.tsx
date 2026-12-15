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
import { SUPPORTED_LANGUAGES } from '../../lib/i18n';
import { i18n } from '../../i18n';
import { getAdminNavConfig } from '../../lib/adminNavigation';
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
    language,
    setLanguage,
    isMultiVenue,
    venues,
    adminTab,
    setAdminTab,
    switchDemoAccount,
    activeDemoAccount,
  } = useApp();

  const {
    pageArchetype,
    stickyTitle,
    isTitleCollapsed,
    backAction,
    statusBadge,
    isSidebarCollapsed,
  } = useAdminShell();

  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  const isProAthleteAdmin =
    currentTenant.type === 'PRO_PLAYER' || currentUser.role === 'PROFESSIONAL_PLAYER';

  const navConfig = getAdminNavConfig(currentTenant, currentUser, isMultiVenue, venues);
  const { isReception } = navConfig;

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

  // Secundaria: barra fija con volver + título + dato relevante derecha SOLO cuando el título sale de pantalla
  if (pageArchetype === 'secundaria') {
    if (!showCollapsedTitle) {
      return null;
    }
    const secondaryBack =
      backAction || (() => (onSelectTab ? onSelectTab('dashboard') : setAdminTab('dashboard')));

    return (
      <header
        className={`fixed top-0 left-0 right-0 ${
          isSidebarCollapsed ? 'md:left-[76px]' : 'md:left-64'
        } z-40 h-14 px-3.5 sm:px-6 flex items-center justify-between gap-2.5 bg-[#F5F7F8]/95 dark:bg-[#0B1A2D]/95 backdrop-blur-md border-b border-[#E5E7EB]/85 dark:border-[#1A314D] shadow-2xs animate-in fade-in slide-in-from-top-1 duration-150 motion-reduce:animate-none transition-[left] duration-200`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={secondaryBack}
            className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-[#E5E7EB]/50 dark:hover:bg-[#132A45] inline-flex items-center justify-center transition active:scale-95 cursor-pointer shrink-0"
            title="Volver"
            aria-label="Volver"
          >
            <ArrowLeft className="w-4 h-4 stroke-[2.2]" />
          </button>
          <span className="text-[14px] sm:text-[15px] leading-tight font-extrabold text-[#0B1A2D] dark:text-white tracking-tight break-words line-clamp-1">
            {stickyTitle}
          </span>
        </div>

        {statusBadge && (
          <div className="flex items-center gap-2 shrink-0">{statusBadge}</div>
        )}
      </header>
    );
  }

  const isSubPageMode = pageArchetype === 'detalle' || pageArchetype === 'formulario';
  const effectiveBackAction =
    pageArchetype === 'detalle'
      ? backAction || (() => (onSelectTab ? onSelectTab('dashboard') : setAdminTab('dashboard')))
      : null;

  return (
    <header className="flex sticky top-0 z-40 min-h-14 py-1.5 w-full px-3.5 sm:px-6 items-center justify-between gap-2.5 bg-[#F5F7F8]/92 dark:bg-[#0B1A2D]/92 backdrop-blur-md border-b border-[#E5E7EB]/85 dark:border-[#1A314D] transition-colors shrink-0">
      {/* Left: fixed-height slot preventing layout jump when title collapses on scroll */}
      <div className="flex items-center gap-2.5 min-w-0 flex-1 min-h-10">
        {isSubPageMode ? (
          <div className="relative flex items-center gap-2.5 min-w-0 flex-1 min-h-10">
            {effectiveBackAction && (
              <button
                type="button"
                onClick={effectiveBackAction}
                className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-[#E5E7EB]/50 dark:hover:bg-[#132A45] inline-flex items-center justify-center transition active:scale-95 cursor-pointer shrink-0"
                title="Volver"
                aria-label="Volver"
              >
                <ArrowLeft className="w-4.5 h-4.5 stroke-[2.2]" />
              </button>
            )}
            {pageArchetype === 'formulario' && !showCollapsedTitle && (
              <div className="inline-flex min-w-0 max-w-[135px] items-center transition-opacity duration-200">
                <SetmioLogo variant="horizontal" size="md" className="max-w-full" />
              </div>
            )}
            <span
              className={`text-[14.5px] sm:text-[15px] leading-tight font-bold text-[#0B1A2D] dark:text-white tracking-tight truncate transition-all duration-200 motion-reduce:transition-none ${
                showCollapsedTitle
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-1 pointer-events-none absolute left-14'
              }`}
              aria-hidden={!showCollapsedTitle}
            >
              {stickyTitle}
            </span>
          </div>
        ) : (
          <div className="relative flex items-center min-w-0 min-h-10 flex-1">
            {/* Brand wordmark (default on non-scrolled top) */}
            <button
              type="button"
              onClick={() => onSelectTab?.('dashboard')}
              className={`inline-flex min-w-0 max-w-[140px] sm:max-w-[170px] items-center rounded-md p-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B7F229] transition-all duration-200 motion-reduce:transition-none cursor-pointer ${
                showCollapsedTitle
                  ? 'opacity-0 -translate-y-1 pointer-events-none absolute left-0'
                  : 'opacity-100 translate-y-0'
              }`}
              title="Ir al inicio"
              aria-label="Ir al inicio"
            >
              <SetmioLogo variant="horizontal" size="md" className="max-w-full" />
            </button>

            {/* Título de sección al hacer scroll en vistas principales (sin logo) */}
            {pageArchetype === 'principal' && (
              <div
                className={`inline-flex items-center min-w-0 max-w-full transition-all duration-200 motion-reduce:transition-none ${
                  showCollapsedTitle
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-1 pointer-events-none absolute left-0'
                }`}
                aria-hidden={!showCollapsedTitle}
              >
                <span className="text-[15.5px] leading-tight font-extrabold text-[#0B1A2D] dark:text-white tracking-tight whitespace-nowrap">
                  {stickyTitle || 'Inicio'}
                </span>
              </div>
            )}

            {/* Demo role quick switcher (Desktop lg+ compact pill bar for Club & Setmio roles) */}
            {!showCollapsedTitle && (
              <div className="hidden lg:flex items-center ml-3 bg-white dark:bg-[#0E2239] p-1 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] gap-0.5">
                <button
                  type="button"
                  onClick={() => switchDemoAccount('club', 'admin')}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                    activeDemoAccount === 'club' && currentUser.role === 'TENANT_OWNER'
                      ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                      : 'text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white'
                  }`}
                >
                  Admin Club
                </button>
                <button
                  type="button"
                  onClick={() => switchDemoAccount('club', 'reception')}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                    activeDemoAccount === 'club' && isReception
                      ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                      : 'text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white'
                  }`}
                >
                  Recepción
                </button>
                <button
                  type="button"
                  onClick={() => switchDemoAccount('club', 'coach')}
                  className="px-2.5 py-1 rounded-full text-[11px] font-bold text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white transition cursor-pointer whitespace-nowrap"
                >
                  Profesor Club
                </button>
                <button
                  type="button"
                  onClick={() => switchDemoAccount('club', 'player')}
                  className="px-2.5 py-1 rounded-full text-[11px] font-bold text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white transition cursor-pointer whitespace-nowrap"
                >
                  Jugador
                </button>
                <span className="h-3.5 w-px bg-[#E5E7EB] dark:bg-[#1A314D] mx-0.5" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => switchDemoAccount('coach')}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                    activeDemoAccount === 'coach'
                      ? 'bg-[#8B5CF6] text-white'
                      : 'text-[#64748B] hover:text-[#8B5CF6] dark:hover:text-[#C4B5FD]'
                  }`}
                >
                  Profesor Setmio
                </button>
                <button
                  type="button"
                  onClick={() => switchDemoAccount('pro_athlete')}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                    activeDemoAccount === 'pro_athlete'
                      ? 'bg-[#8B5CF6] text-white'
                      : 'text-[#64748B] hover:text-[#8B5CF6] dark:hover:text-[#C4B5FD]'
                  }`}
                >
                  Atleta Pro
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right: Reduced bar in detail/form mode vs unified top bar actions */}
      {isSubPageMode ? (
        <div className="flex items-center gap-2 shrink-0">
          {pageArchetype === 'detalle' && statusBadge ? statusBadge : null}
        </div>
      ) : (
      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        {isProAthleteAdmin && (
          <button
            type="button"
            onClick={() => viewEntityWeb(currentTenant.slug)}
            className="hidden md:inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-full bg-white hover:bg-[#F5F7F8] dark:bg-[#0E2239] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 text-xs font-bold border border-[#E5E7EB] dark:border-[#1A314D] transition cursor-pointer"
            title="Ver web pública"
          >
            <Globe className="w-3.5 h-3.5 text-[#8B5CF6]" />
            <span className="truncate max-w-[120px]">Web pública</span>
            <ExternalLink className="w-3 h-3 text-[#64748B]" />
          </button>
        )}

        {/* Selector de Idiomas (Desktop; también accesible desde Cuenta en móvil) */}
        <div className="hidden md:block relative" ref={langRef}>
          <button
            type="button"
            onClick={() => setLangDropdownOpen(!langDropdownOpen)}
            className="min-h-[38px] px-2.5 py-1.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 transition flex items-center gap-1.5 text-xs font-bold cursor-pointer"
            title="Cambiar idioma"
            aria-label="Seleccionar idioma"
          >
            <OfficialFlag code={language} />
            <span className="uppercase text-[11px] font-bold tabular-nums">
              {language.toUpperCase()}
            </span>
            <ChevronDown className="w-3 h-3 text-[#64748B]" />
          </button>

          {langDropdownOpen && (
            <div className="absolute top-full right-0 mt-2 w-56 max-h-80 overflow-y-auto bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[20px] shadow-xl py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="px-3 py-1.5 text-[10px] font-bold text-[#64748B] uppercase tracking-wider border-b border-[#E5E7EB] dark:border-[#1A314D]">
                Idiomas
              </div>
              {SUPPORTED_LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => {
                    i18n.changeLanguage(l.code);
                    setLanguage(l.code);
                    setLangDropdownOpen(false);
                  }}
                  className={`w-full px-3 py-2 text-xs text-left flex items-center justify-between hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer ${
                    language === l.code
                      ? 'text-[#0B1A2D] dark:text-[#B7F229] font-bold bg-[#B7F229]/20'
                      : 'text-[#0B1A2D] dark:text-slate-200 font-medium'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <OfficialFlag code={l.code} />
                    <span>{l.name}</span>
                  </span>
                  {language === l.code && (
                    <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notificaciones */}
        <NotificationsPopover variant="admin" />

        {/* Acceso directo a Agente IA */}
        <button
          type="button"
          onClick={() => {
            if (typeof window !== 'undefined') {
              window.history.pushState({}, '', '/gestion/agente-ia');
            }
            if (onSelectTab) {
              onSelectTab('ai_agent');
            } else {
              setAdminTab('ai_agent');
            }
          }}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer relative shrink-0 ${
            adminTab === 'ai_agent'
              ? 'bg-[#B7F229] text-[#0B1A2D] shadow-2xs'
              : 'text-[#8B5CF6] hover:bg-[#8B5CF6]/12'
          }`}
          title="Agente IA"
          aria-label="Abrir Agente IA"
          aria-current={adminTab === 'ai_agent' ? 'page' : undefined}
        >
          <Sparkles className="w-[18px] h-[18px]" />
        </button>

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
