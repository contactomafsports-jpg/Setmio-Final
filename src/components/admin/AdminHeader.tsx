import React, { useState, useRef, useEffect } from 'react';
import { useApp, AdminTab } from '../../context/AppContext';
import {
  Sparkles,
  ExternalLink,
  Sun,
  Moon,
  ChevronDown,
  Check,
  Globe,
  Building2,
} from 'lucide-react';
import { NotificationsPopover } from '../common/NotificationsPopover';
import { UserProfileDropdown } from '../common/UserProfileDropdown';
import { OfficialFlag } from '../common/OfficialFlag';
import { SUPPORTED_LANGUAGES } from '../../lib/i18n';
import { i18n } from '../../i18n';
import { getAdminNavConfig } from '../../lib/adminNavigation';
import { SetmioLogo } from '../common/SetmioLogo';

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
    theme,
    toggleTheme,
    language,
    setLanguage,
    isMultiVenue,
    venues,
    selectedVenueId,
    selectedVenue,
    setSelectedVenueId,
    isConsolidatedView,
    adminTab,
    setAdminTab,
    switchDemoAccount,
    activeDemoAccount,
  } = useApp();

  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [venueDropdownOpen, setVenueDropdownOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);
  const venueRef = useRef<HTMLDivElement>(null);

  const isProAthleteAdmin =
    currentTenant.type === 'PRO_PLAYER' || currentUser.role === 'PROFESSIONAL_PLAYER';

  const navConfig = getAdminNavConfig(currentTenant, currentUser, isMultiVenue, venues);
  const { hasMultipleVenues, isReception } = navConfig;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangDropdownOpen(false);
      }
      if (venueRef.current && !venueRef.current.contains(e.target as Node)) {
        setVenueDropdownOpen(false);
      }
    };
    if (langDropdownOpen || venueDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [langDropdownOpen, venueDropdownOpen]);

  const currentLangOption =
    SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  return (
    <>
      <header className="sticky top-0 z-40 w-full px-3.5 sm:px-6 py-2.5 flex items-center justify-between gap-2 bg-slate-50/80 dark:bg-[#0B1A2D]/80 backdrop-blur-md transition-colors">
        {/* Left: BRANDING CONDICIONAL (Recepción = Marca Blanca Club / Admin = Oficial Setmio Pro) */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {isReception ? (
            /* Vista Recepción: Marca Blanca propia del Club de ejemplo */
            <div className="flex items-center gap-2.5 shrink-0">
              <div
                className="w-8 h-8 rounded-xl text-white font-black text-xs flex items-center justify-center shadow-xs shrink-0 select-none"
                style={{ backgroundColor: currentTenant.branding?.primaryColor || '#0B1A2D' }}
              >
                {currentTenant.shortName.slice(0, 3).toUpperCase()}
              </div>
              <div className="flex items-center gap-2">
                <span className="font-black text-sm sm:text-base tracking-tight text-slate-900 dark:text-white leading-none">
                  {currentTenant.name}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-extrabold text-[#0B1A2D] dark:text-[#B7F229] bg-[#B7F229]/22 dark:bg-[#B7F229]/20 border border-[#B7F229]/50 px-2 py-0.5 rounded-md">
                  Recepción · Personal del Club
                </span>
              </div>
            </div>
          ) : (
            /* Admin de club / escuela / profesor / atleta: wordmark oficial adaptable al tema */
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => onSelectTab?.('dashboard')}
                className="inline-flex min-w-0 max-w-[148px] items-center rounded-md p-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B7F229] sm:max-w-[190px]"
                title="Ir al inicio de Setmio"
                aria-label="Ir al inicio de Setmio"
              >
                <SetmioLogo variant="horizontal" size="md" className="max-w-full" />
              </button>
              <div className="flex items-center gap-2">
                {isProAthleteAdmin ? (
                  <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-extrabold text-white bg-[#0B1A2D] border border-[#8B5CF6]/40 px-2 py-0.5 rounded-md">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6]" />
                    Atleta Pro · {currentTenant.shortName}
                  </span>
                ) : currentTenant.type === 'ACADEMY' ? (
                  <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-extrabold text-[#0B1A2D] dark:text-white bg-[#8B5CF6]/15 border border-[#8B5CF6]/35 px-2 py-0.5 rounded-md">
                    Admin Escuela · {currentTenant.shortName}
                  </span>
                ) : currentTenant.type === 'COACH' ? (
                  <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-extrabold text-[#0B1A2D] dark:text-white bg-[#8B5CF6]/15 border border-[#8B5CF6]/35 px-2 py-0.5 rounded-md">
                    Admin Profesor · {currentTenant.shortName}
                  </span>
                ) : (
                  <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-extrabold text-[#0B1A2D] dark:text-white bg-[#8B5CF6]/15 border border-[#8B5CF6]/35 px-2 py-0.5 rounded-md">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B7F229]" />
                    SaaS Pro · {currentTenant.shortName}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Selector Rápido de Roles Anidados (Demo Club) */}
          {activeDemoAccount === 'club' && (
            <div className="hidden xl:flex items-center ml-2 bg-slate-100 dark:bg-[#0E2239] p-1 rounded-full border border-slate-200 dark:border-[#1A314D]">
              <button
                type="button"
                onClick={() => switchDemoAccount('club', 'admin')}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                  currentUser.role === 'TENANT_OWNER'
                    ? 'bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-[#B7F229] shadow-xs'
                    : 'text-slate-500 hover:text-[#0B1A2D] dark:hover:text-white'
                }`}
              >
                Admin Club
              </button>
              <button
                type="button"
                onClick={() => switchDemoAccount('club', 'player')}
                className="px-3 py-1 rounded-full text-[11px] font-bold text-slate-500 hover:text-[#0B1A2D] dark:hover:text-white transition cursor-pointer"
              >
                Jugador Club [MB]
              </button>
              <button
                type="button"
                onClick={() => switchDemoAccount('club', 'coach')}
                className="px-3 py-1 rounded-full text-[11px] font-bold text-slate-500 hover:text-[#0B1A2D] dark:hover:text-white transition cursor-pointer"
              >
                Profesor [MB]
              </button>
              <button
                type="button"
                onClick={() => switchDemoAccount('club', 'reception')}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                  isReception
                    ? 'bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-[#B7F229] shadow-xs'
                    : 'text-slate-500 hover:text-[#0B1A2D] dark:hover:text-white'
                }`}
              >
                Recepción [MB]
              </button>
            </div>
          )}

          {/* Selector Global de Sede Activa (SOLO si el Club gestiona múltiples localizaciones físicas) */}
          {hasMultipleVenues && (
            <div className="hidden lg:flex items-center ml-1 sm:ml-2">
              <div className="relative" ref={venueRef}>
                <button
                  type="button"
                  onClick={() => setVenueDropdownOpen(!venueDropdownOpen)}
                  className="min-h-[38px] px-3 py-1.5 rounded-full border border-[#B7F229]/55 bg-[#B7F229]/18 hover:bg-[#B7F229]/28 text-[#0B1A2D] dark:text-[#B7F229] transition flex items-center gap-1.5 text-xs font-bold cursor-pointer"
                  title="Cambiar sede asignada"
                >
                  <Building2 className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <span className="truncate max-w-[170px]">
                    {selectedVenue?.shortName || selectedVenue?.name || 'Sede'}
                  </span>
                  <ChevronDown className="w-3 h-3 opacity-70" />
                </button>

                {venueDropdownOpen && (
                  <div className="absolute top-full left-0 mt-2 w-64 bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] rounded-[22px] shadow-2xl py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-[#1A314D] flex items-center justify-between">
                      <span>Sedes Asignadas</span>
                      <span className="text-[#0B1A2D] dark:text-[#B7F229] font-bold text-[9px] bg-[#B7F229]/22 px-1.5 py-0.5 rounded">
                        {isConsolidatedView ? 'Consolidado' : 'Sede Única'}
                      </span>
                    </div>
                    <div className="max-h-56 overflow-y-auto py-1">
                      {venues.map((v) => {
                        const isSelected = selectedVenueId === v.id;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => {
                              setSelectedVenueId(v.id);
                              setVenueDropdownOpen(false);
                            }}
                            className={`w-full px-3 py-2 text-xs text-left flex items-center justify-between hover:bg-slate-50 dark:hover:bg-[#132A45] transition ${
                              isSelected
                                ? 'bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229] font-bold'
                                : 'text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <div className="truncate">
                              <div className="font-bold">{v.name}</div>
                              <div className="text-[10px] text-slate-400 font-normal tabular-nums">{v.city} · {v.courtsCount} pistas</div>
                            </div>
                            {isSelected && <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 ml-1" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right: Acciones del Header */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Web Oficial / Marca Blanca (para atleta pro) */}
          {isProAthleteAdmin && (
            <button
              type="button"
              onClick={() => viewEntityWeb(currentTenant.slug)}
              className="hidden md:inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-[#0E2239] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 text-xs font-bold border border-slate-200 dark:border-[#1A314D] transition cursor-pointer shadow-xs"
              title={`Ver Web Oficial de Marca Blanca de ${currentTenant.name}`}
            >
              <Globe className="w-3.5 h-3.5 text-[#8B5CF6]" />
              <span className="truncate max-w-[130px]">Web Marca Blanca</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </button>
          )}

          {/* Selector de Idiomas */}
          <div className="hidden md:block relative" ref={langRef}>
            <button
              type="button"
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              className="min-h-[38px] px-2.5 py-1.5 rounded-full border border-slate-200 dark:border-[#1A314D] bg-white dark:bg-[#0E2239] hover:bg-slate-50 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 transition flex items-center gap-1.5 text-xs font-bold cursor-pointer"
              title="Cambiar idioma de la plataforma"
              aria-label="Seleccionar idioma"
            >
              <OfficialFlag code={language} />
              <span className="hidden sm:inline uppercase text-[11px] font-bold tabular-nums">
                {language.toUpperCase()}
              </span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {langDropdownOpen && (
              <div className="absolute top-full right-0 mt-2 w-56 max-h-80 overflow-y-auto bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] rounded-[22px] shadow-2xl py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-[#1A314D]">
                  Idiomas Soportados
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
                    className={`w-full px-3 py-2 text-xs text-left flex items-center justify-between hover:bg-slate-50 dark:hover:bg-[#132A45] transition ${
                      language === l.code
                        ? 'text-[#0B1A2D] dark:text-[#B7F229] font-bold bg-[#B7F229]/20'
                        : 'text-[#0B1A2D] dark:text-slate-200 font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <OfficialFlag code={l.code} />
                      <span>{l.name}</span>
                    </span>
                    {language === l.code && <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Conmutador directo de Tema Claro / Oscuro */}
          <button
            type="button"
            onClick={toggleTheme}
            className="hidden md:inline-flex w-11 h-11 rounded-full items-center justify-center text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#0E2239] transition cursor-pointer shrink-0"
            title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            aria-label="Cambiar tema"
          >
            {theme === 'dark' ? (
              <Sun className="w-[18px] h-[18px] text-[#B7F229]" />
            ) : (
              <Moon className="w-[18px] h-[18px] text-[#0B1A2D]" />
            )}
          </button>

          {/* Elementos de la derecha flotantes y limpios sin cajas */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* 1. Centro Global de Notificaciones (Campanita con badge dinámico) */}
            <NotificationsPopover variant="admin" />

            {/* 2. Acceso directo a la sección Agente IA (Paleta Oficial #0B1A2D + #B7F229) */}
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
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer relative shrink-0 ${
                adminTab === 'ai_agent'
                  ? 'bg-[#B7F229] text-[#0B1A2D] shadow-sm ring-2 ring-[#B7F229]/30'
                  : 'text-[#8B5CF6] hover:bg-[#8B5CF6]/12'
              }`}
              title="Agente IA"
              aria-label="Abrir Agente IA"
              aria-current={adminTab === 'ai_agent' ? 'page' : undefined}
            >
              <Sparkles className="w-[18px] h-[18px]" />
            </button>

            {/* 3. Avatar del Usuario con Menú Desplegable Unificado */}
            <UserProfileDropdown
              variant="admin"
              onOpenProfileModal={onOpenProfileModal}
              onSelectTab={onSelectTab}
            />
          </div>
        </div>
      </header>
    </>
  );
};

export default AdminHeader;
