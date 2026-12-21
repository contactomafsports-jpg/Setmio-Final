import React, { useState, useEffect, useRef } from 'react';
import { useApp, PublicPage } from '../../context/AppContext';
import { SUPPORTED_LANGUAGES } from '../../lib/i18n';
import { i18n } from '../../i18n';
import { getContrastTextColor, getClubFontStack, getClubMonogram } from '../../lib/clubTheme';
import { usePublicSelectedVenue, resolvePublicVenueDetails } from '../../lib/publicVenue';
import {
  Menu,
  X,
  ShoppingBag,
  User,
  Calendar,
  Phone,
  ChevronRight,
  Sun,
  Moon,
  Sparkles,
  MapPin,
  Trophy,
  GraduationCap,
  Store,
  Check,
  ChevronDown,
  Building2,
  Users,
  Shield,
  LogOut,
  Home,
  LayoutGrid,
} from 'lucide-react';

interface NavbarProps {
  onOpenCart: () => void;
  onOpenAuth: () => void;
  onOpenDemo?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenCart, onOpenAuth }) => {
  const {
    currentTenant,
    currentUser,
    courts,
    venues,
    publicPage,
    setPublicPage,
    setCurrentView,
    enterWhiteLabelPlayerPreview,
    cart,
    theme,
    toggleTheme,
    setTheme,
    language,
    setLanguage,
    logoutOrExitDemo,
    isMultiVenue,
    t,
  } = useApp();

  const concreteVenues = venues.filter((v) => v.id !== 'all' && !v.archived);
  const showVenueUI = isMultiVenue && concreteVenues.length > 1;
  const {
    selectedVenueObj,
    primaryVenueId,
    activeVenue,
  } = usePublicSelectedVenue(currentTenant.id, concreteVenues, showVenueUI);
  const activeVenueDetails = resolvePublicVenueDetails(activeVenue, currentTenant);
  const scopedCourtsCount = courts.filter(
    (c) =>
      (!c.tenantId || c.tenantId === currentTenant.id) &&
      (showVenueUI || !c.venueId || c.venueId === primaryVenueId)
  ).length;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  const primaryHex = currentTenant.branding?.primaryColor || '#0B1A2D';
  const accentHex = currentTenant.branding?.accentColor || '#B7F229';
  const primaryInk = getContrastTextColor(primaryHex);
  const accentInk = getContrastTextColor(accentHex);
  const fontStack = getClubFontStack(currentTenant.branding?.fontFamily);
  const clubMark = getClubMonogram(currentTenant.name, currentTenant.shortName);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const cartItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const clubLanguages = SUPPORTED_LANGUAGES.filter((l) =>
    (currentTenant.supportedLanguages || ['es', 'gl', 'en']).includes(l.code)
  );
  const availableLanguages = clubLanguages.length > 0 ? clubLanguages : SUPPORTED_LANGUAGES.slice(0, 3);
  const currentLangOption =
    availableLanguages.find((l) => l.code === language) || availableLanguages[0];

  const getNavLinksForTenant = (): { id: PublicPage; label: string }[] => {
    if (currentTenant.type === 'COACH') {
      return [
        { id: 'home', label: 'Inicio' },
        { id: 'contact', label: 'Contacto' },
      ];
    }
    if (currentTenant.type === 'ACADEMY') {
      return [
        { id: 'home', label: 'Inicio' },
        { id: 'academy', label: 'Escuela' },
        { id: 'contact', label: 'Contacto' },
      ];
    }
    if (currentTenant.type === 'PRO_PLAYER') {
      return [
        { id: 'home', label: 'Inicio' },
        { id: 'shop', label: 'Tienda' },
        { id: 'contact', label: 'Contacto' },
      ];
    }
    return [
      { id: 'home', label: t('nav.home', 'Inicio') },
      { id: 'courts', label: t('nav.courts', 'Pistas') },
      { id: 'matches', label: t('nav.matches', 'Partidos') },
      { id: 'academy', label: t('nav.academy', 'Escuela') },
      { id: 'tournaments', label: t('nav.tournaments', 'Torneos') },
      { id: 'teams', label: t('nav.teams', 'Equipos') },
      { id: 'shop', label: t('nav.shop', 'Tienda') },
    ];
  };

  const visibleMainNavLinks = getNavLinksForTenant();

  const handleNavClick = (pageId: PublicPage) => {
    setPublicPage(pageId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <header
        style={{ fontFamily: fontStack.body }}
        className="sticky top-0 z-50 w-full max-w-full bg-white/90 dark:bg-[#0B1A2D]/92 backdrop-blur-md border-b border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white transition-colors duration-200"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3">
            {/* Pure White-Label Brand Logo & Club Name */}
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className="min-w-0 flex items-center gap-2.5 text-left focus:outline-none group cursor-pointer"
            >
              {currentTenant.branding.logoUrl ? (
                <img
                  src={currentTenant.branding.logoUrl}
                  alt={currentTenant.name}
                  referrerPolicy="no-referrer"
                  className="h-9 w-auto max-w-[130px] object-contain shrink-0"
                />
              ) : (
                <span
                  className="w-9 h-9 rounded-lg flex items-center justify-center font-extrabold text-[11px] tracking-tight shrink-0 shadow-xs"
                  style={{ backgroundColor: primaryHex, color: accentHex }}
                >
                  {clubMark}
                </span>
              )}

              <div className="min-w-0">
                <div
                  style={{ fontFamily: fontStack.heading }}
                  className="text-sm sm:text-[15px] font-bold tracking-tight truncate leading-tight text-[#0B1A2D] dark:text-white"
                >
                  {currentTenant.name}
                </div>
                <div className="text-[11px] text-[#64748B] dark:text-slate-400 truncate leading-tight hidden sm:block">
                  {currentTenant.city}, {currentTenant.region}
                </div>
              </div>
            </button>

            {/* Desktop Navigation */}
            <nav
              className="hidden xl:flex items-center gap-0.5"
              aria-label="Navegación del club"
            >
              {visibleMainNavLinks.map((link) => {
                const isActive = publicPage === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => handleNavClick(link.id)}
                    className={`px-3.5 py-1.5 text-[13px] font-semibold rounded-full transition-colors relative cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'text-[#0B1A2D] dark:text-white bg-slate-100/80 dark:bg-white/10'
                        : 'text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-white/5'
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <span
                        className="absolute bottom-0 left-3.5 right-3.5 h-0.5 rounded-full"
                        style={{ backgroundColor: accentHex }}
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Language Switcher */}
              <div className="relative" ref={langMenuRef}>
                <button
                  type="button"
                  onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                  className="px-3 py-1.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 transition flex items-center gap-1 text-xs font-semibold cursor-pointer"
                  title="Cambiar idioma"
                  aria-label="Seleccionar idioma"
                >
                  <span className="text-sm leading-none">{currentLangOption?.flag || '🌐'}</span>
                  <span className="hidden sm:inline font-mono uppercase text-[11px] font-bold">
                    {language.toUpperCase()}
                  </span>
                  <ChevronDown className="w-3 h-3 text-[#64748B]" />
                </button>

                {langDropdownOpen && (
                  <div className="absolute top-full right-0 mt-2 w-48 bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-2xl shadow-xl py-1.5 z-50">
                    {availableLanguages.map((l) => (
                      <button
                        key={l.code}
                        type="button"
                        onClick={() => {
                          i18n.changeLanguage(l.code);
                          setLanguage(l.code);
                          setLangDropdownOpen(false);
                        }}
                        className={`w-full px-3.5 py-2 text-xs text-left flex items-center justify-between hover:bg-slate-50 dark:hover:bg-white/5 transition cursor-pointer ${
                          language === l.code
                            ? 'font-bold text-[#0B1A2D] dark:text-white'
                            : 'text-[#64748B] dark:text-slate-300 font-medium'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{l.flag}</span>
                          <span>{l.name}</span>
                        </span>
                        {language === l.code && (
                          <Check className="w-3.5 h-3.5 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Light / Dark Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                className="hidden sm:flex p-2 rounded-full text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/5 transition-colors cursor-pointer"
                title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                aria-label="Cambiar modo claro u oscuro"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-300" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>

              {/* Cart */}
              <button
                type="button"
                onClick={onOpenCart}
                className="relative hidden md:flex p-2 rounded-full text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/5 transition cursor-pointer"
                title="Cesta de compra"
                aria-label="Abrir carrito"
              >
                <ShoppingBag className="w-4 h-4" />
                {cartItemsCount > 0 && (
                  <span
                    className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-[10px] font-black flex items-center justify-center"
                    style={{ backgroundColor: accentHex, color: accentInk }}
                  >
                    {cartItemsCount}
                  </span>
                )}
              </button>

              {/* Auth */}
              <button
                type="button"
                onClick={onOpenAuth}
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] hover:bg-slate-50 dark:hover:bg-white/5 text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 transition cursor-pointer whitespace-nowrap"
              >
                <User className="w-3.5 h-3.5" />
                <span>{currentUser ? currentUser.name.split(' ')[0] : 'Iniciar Sesión'}</span>
              </button>

              {/* Single Accent Pill CTA */}
              <button
                type="button"
                onClick={() => handleNavClick('booking')}
                style={{ backgroundColor: accentHex, color: accentInk }}
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-bold text-xs transition hover:opacity-90 active:scale-[0.98] cursor-pointer whitespace-nowrap shadow-xs"
              >
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                <span>Reservar</span>
              </button>

              {/* Hamburger Menu Drawer Trigger */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="p-2 rounded-full text-[#0B1A2D] dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition cursor-pointer"
                aria-label="Abrir menú del club"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* CLUB NAVIGATION DRAWER (MOBILE + FULL SECTION INDEX) */}
      {mobileMenuOpen && (
        <div
          style={{ fontFamily: fontStack.body }}
          className="fixed inset-0 z-[9999] animate-in fade-in duration-150"
        >
          <div
            className="fixed inset-0 bg-[#0B1A2D]/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          <div className="fixed inset-y-0 right-0 z-[10000] h-dvh w-full max-w-sm bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white shadow-2xl flex flex-col overflow-y-auto border-l border-[#E5E7EB] dark:border-[#1A314D]">
            {/* Drawer Header */}
            <div className="px-4 py-3.5 sm:px-5 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-3 shrink-0 sticky top-0 z-10 bg-white/95 dark:bg-[#0B1A2D]/95 backdrop-blur-md">
              <div className="flex items-center gap-3 min-w-0">
                {currentTenant.branding.logoUrl ? (
                  <img
                    src={currentTenant.branding.logoUrl}
                    alt={currentTenant.name}
                    className="w-9 h-9 rounded-lg object-contain bg-white border border-[#E5E7EB] p-1 shrink-0"
                  />
                ) : (
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center font-extrabold text-xs shrink-0"
                    style={{ backgroundColor: primaryHex, color: accentHex }}
                  >
                    {clubMark}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="font-bold text-sm truncate">{currentTenant.name}</div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400 truncate">
                    {currentTenant.city}, {currentTenant.region}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="w-9 h-9 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] hover:text-[#0B1A2D] dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition flex items-center justify-center cursor-pointer shrink-0"
                aria-label="Cerrar menú"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Unified Scrollable Content — zero empty center void */}
            <div className="p-4 sm:p-5 space-y-4">
              {/* Primary Reserve CTA */}
              <button
                type="button"
                onClick={() => handleNavClick('booking')}
                style={{ backgroundColor: accentHex, color: accentInk }}
                className="w-full px-5 py-3 rounded-full font-bold text-sm flex items-center justify-between transition hover:opacity-95 active:scale-[0.99] cursor-pointer shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 shrink-0" />
                  <div className="text-left">
                    <div className="leading-tight">Reservar Pista</div>
                    <div className="text-[11px] opacity-80 font-medium">
                      {showVenueUI
                        ? `${scopedCourtsCount} pistas en ${concreteVenues.length} sedes`
                        : `${scopedCourtsCount} pistas en ${currentTenant.city}`}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>

              {/* Navigation Card */}
              <div className="rounded-2xl bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-2 space-y-0.5">
                <div className="px-3 pt-1.5 pb-1 text-[10px] font-bold text-[#64748B] dark:text-slate-400 uppercase tracking-wider">
                  Navegación del club
                </div>
                {[
                  { id: 'home', label: 'Inicio', icon: Home },
                  { id: 'courts', label: 'Pistas y Tarifas', icon: LayoutGrid },
                  { id: 'matches', label: 'Partidos Abiertos Play!', icon: Users },
                  { id: 'academy', label: 'Escuela de Pádel', icon: GraduationCap },
                  { id: 'tournaments', label: 'Torneos y Ligas', icon: Trophy },
                  { id: 'teams', label: 'Equipos del Club', icon: Shield },
                  { id: 'shop', label: 'Tienda Oficial', icon: Store },
                  { id: 'contact', label: showVenueUI ? 'Sedes y Contacto' : 'Ubicación y Contacto', icon: MapPin },
                ].map((item) => {
                  const Icon = item.icon;
                  const isActive = publicPage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id as PublicPage)}
                      className={`w-full text-left px-3 py-2.5 rounded-full text-xs flex items-center justify-between transition cursor-pointer ${
                        isActive
                          ? 'bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white font-bold shadow-2xs border border-[#E5E7EB] dark:border-[#1A314D]'
                          : 'text-[#475569] dark:text-slate-300 font-semibold hover:bg-white/70 dark:hover:bg-white/5 hover:text-[#0B1A2D] dark:hover:text-white border border-transparent'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive
                              ? 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
                              : 'text-[#64748B] dark:text-slate-400'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      <ChevronRight className="w-4 h-4 opacity-40 shrink-0" />
                    </button>
                  );
                })}
              </div>

              {/* Actions Card — directly attached below navigation */}
              <div className="rounded-2xl bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-3.5 space-y-2.5">
                <div className="px-0.5 text-[10px] font-bold text-[#64748B] dark:text-slate-400 uppercase tracking-wider">
                  Preferencias y accesos
                </div>

                {/* Theme Mode Switch */}
                <div className="p-1 rounded-full bg-white dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    style={theme === 'light' ? { backgroundColor: primaryHex, color: primaryInk } : undefined}
                    className={`flex-1 py-2 px-3 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      theme === 'light'
                        ? ''
                        : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" />
                    <span>Claro</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    style={theme === 'dark' ? { backgroundColor: accentHex, color: accentInk } : undefined}
                    className={`flex-1 py-2 px-3 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      theme === 'dark'
                        ? ''
                        : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" />
                    <span>Oscuro</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuth();
                    }}
                    className="py-2.5 px-3 rounded-full bg-white dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-85 transition"
                  >
                    <User className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{currentUser ? 'Mi Cuenta' : 'Acceso Socio'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      enterWhiteLabelPlayerPreview();
                    }}
                    className="py-2.5 px-3 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#071220] text-[#0B1A2D] dark:text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-85 transition"
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]" />
                    <span className="truncate">Área Jugador</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setCurrentView('admin');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    style={{ backgroundColor: primaryHex, color: primaryInk }}
                    className="flex-1 py-2.5 px-3 rounded-full font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-90 transition"
                  >
                    <Building2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Panel de Gestión</span>
                  </button>

                  {currentUser && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        logoutOrExitDemo();
                      }}
                      className="p-2.5 rounded-full bg-white dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-rose-600 cursor-pointer shrink-0"
                      aria-label="Cerrar sesión"
                      title="Cerrar sesión"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Compact Contact Line */}
              <div className="text-center text-[11px] text-[#64748B] dark:text-slate-400 flex items-center justify-center gap-1.5 pt-0.5 pb-2">
                <Phone className="w-3 h-3 shrink-0" />
                <span className="tabular-nums font-medium">{activeVenueDetails.phone}</span>
                <span aria-hidden="true">·</span>
                <span>{showVenueUI && selectedVenueObj ? selectedVenueObj.shortName : activeVenueDetails.city}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
