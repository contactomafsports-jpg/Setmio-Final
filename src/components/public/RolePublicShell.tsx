import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { getClubFontStack, getClubMonogram, getClubThemeCssVars } from '../../lib/clubTheme';
import { Menu, X, Mail, Phone, MapPin, MessageCircle } from 'lucide-react';
import { ThemeMenuButton } from '../common/ThemeMenuButton';

export interface RoleNavLink {
  id: string;
  label: string;
}

interface RolePublicShellProps {
  brandName: string;
  brandSubtitle?: string;
  navLinks: RoleNavLink[];
  ctaLabel: string;
  onCtaClick: () => void;
  contactEmail?: string;
  contactPhone?: string;
  locationLabel?: string;
  whatsappNumber?: string;
  whatsappMessage?: string;
  cssVarOverrides?: Record<string, string>;
  children: React.ReactNode;
}

export const RolePublicShell: React.FC<RolePublicShellProps> = ({
  brandName,
  brandSubtitle,
  navLinks,
  ctaLabel,
  onCtaClick,
  contactEmail,
  contactPhone,
  locationLabel,
  whatsappNumber,
  whatsappMessage,
  cssVarOverrides,
  children,
}) => {
  const { currentTenant } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  const fontStack = getClubFontStack(currentTenant.branding?.fontFamily);
  const monogram = getClubMonogram(brandName, currentTenant.shortName);
  const themeVars = {
    ...getClubThemeCssVars(currentTenant.branding),
    ...(cssVarOverrides || {}),
  } as React.CSSProperties;

  useEffect(() => {
    if (mobileMenuOpen) {
      wasOpenRef.current = true;
      document.body.style.overflow = 'hidden';
      closeButtonRef.current?.focus();

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          setMobileMenuOpen(false);
        }
      };

      const handleResize = () => {
        if (window.innerWidth >= 1024) {
          setMobileMenuOpen(false);
        }
      };

      document.addEventListener('keydown', handleKeyDown);
      window.addEventListener('resize', handleResize);
      return () => {
        document.body.style.overflow = '';
        document.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('resize', handleResize);
      };
    }

    document.body.style.overflow = '';
    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      menuButtonRef.current?.focus();
    }
    return undefined;
  }, [mobileMenuOpen]);

  const scrollToSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePrimaryCta = () => {
    setMobileMenuOpen(false);
    onCtaClick();
  };

  const whatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}${
        whatsappMessage ? `?text=${encodeURIComponent(whatsappMessage)}` : ''
      }`
    : null;

  return (
    <div
      data-club-whitelabel="true"
      data-role-public-web={currentTenant.type.toLowerCase()}
      style={{ ...themeVars, fontFamily: fontStack.body }}
      className="min-h-screen flex flex-col bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-100 transition-colors duration-200 selection:bg-[var(--club-accent)] selection:text-[var(--club-accent-ink)]"
    >
      {/* Clean 3-zone top bar: [Brand] — [4-5 links] — [1 primary action + theme toggle] */}
      <header className="sticky top-0 z-50 w-full bg-white/95 dark:bg-[#0B1A2D]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-[#1A314D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Single-line brand mark */}
          <button
            type="button"
            onClick={() => scrollToSection('top')}
            className="flex items-center gap-2.5 min-w-0 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--club-accent)] rounded-lg py-1"
            aria-label={brandName}
          >
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-extrabold tracking-tight shrink-0"
              style={{
                backgroundColor: 'var(--club-primary)',
                color: 'var(--club-primary-ink)',
              }}
            >
              {monogram}
            </span>
            <span
              style={{ fontFamily: fontStack.heading }}
              className="text-[15px] sm:text-base font-bold tracking-tight text-[#0B1A2D] dark:text-white whitespace-nowrap truncate max-w-[180px] sm:max-w-[240px]"
            >
              {brandName}
            </span>
          </button>

          {/* Zone 2: Desktop nav links */}
          <nav
            aria-label="Navegación principal"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            {navLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => scrollToSection(link.id)}
                className="whitespace-nowrap shrink-0 hover:text-[#0B1A2D] dark:hover:text-white hover:underline underline-offset-8 decoration-2 decoration-[var(--club-accent)] transition-colors cursor-pointer py-1"
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Theme toggle + primary action (desktop) / menu toggle (mobile) */}
          <div className="flex items-center gap-2 shrink-0">
            <ThemeMenuButton
              buttonClassName="w-10 h-10 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#132A45] transition-colors cursor-pointer shrink-0"
              iconClassName="w-[18px] h-[18px]"
            />

            <button
              type="button"
              onClick={handlePrimaryCta}
              className="hidden sm:inline-flex items-center justify-center min-h-[40px] px-5 py-2 rounded-full bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ctaLabel}
            </button>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileMenuOpen}
              aria-controls="role-mobile-menu-dialog"
              className="lg:hidden w-10 h-10 rounded-full flex items-center justify-center text-[#0B1A2D] dark:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] transition-colors cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu sheet rendered outside backdrop-blur header so fixed positioning sits above hero & TopBarDemo */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-[999] bg-black/45 dark:bg-black/65 flex flex-col"
          onClick={() => setMobileMenuOpen(false)}
          role="presentation"
        >
          <div
            id="role-mobile-menu-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={`Menú de ${brandName}`}
            className="w-full max-h-[100dvh] bg-white dark:bg-[#0B1A2D] border-b border-slate-200 dark:border-[#1A314D] shadow-2xl flex flex-col overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-16 px-4 sm:px-6 flex items-center justify-between gap-4 border-b border-slate-200/80 dark:border-[#1A314D] shrink-0">
              <button
                type="button"
                onClick={() => scrollToSection('top')}
                className="flex items-center gap-2.5 min-w-0 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--club-accent)] rounded-lg py-1"
                aria-label={brandName}
              >
                <span
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-extrabold tracking-tight shrink-0"
                  style={{
                    backgroundColor: 'var(--club-primary)',
                    color: 'var(--club-primary-ink)',
                  }}
                >
                  {monogram}
                </span>
                <span
                  style={{ fontFamily: fontStack.heading }}
                  className="text-[15px] sm:text-base font-bold tracking-tight text-[#0B1A2D] dark:text-white whitespace-nowrap truncate max-w-[200px]"
                >
                  {brandName}
                </span>
              </button>

              <div className="flex items-center gap-2 shrink-0">
                <ThemeMenuButton
                  buttonClassName="w-10 h-10 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#132A45] transition-colors cursor-pointer shrink-0"
                  iconClassName="w-[18px] h-[18px]"
                />
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Cerrar menú"
                  className="w-10 h-10 rounded-full flex items-center justify-center text-[#0B1A2D] dark:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="px-4 sm:px-6 py-5 flex flex-col gap-6">
              <nav aria-label="Navegación móvil" className="divide-y divide-slate-200/80 dark:divide-[#1A314D]">
                {navLinks.map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => scrollToSection(link.id)}
                    className="w-full min-h-[52px] flex items-center justify-between text-left text-base font-semibold text-[#0B1A2D] dark:text-white hover:text-[var(--club-emphasis-light)] dark:hover:text-[var(--club-emphasis-dark)] transition-colors cursor-pointer"
                  >
                    <span>{link.label}</span>
                  </button>
                ))}
              </nav>

              <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-[#1A314D]">
                <button
                  type="button"
                  onClick={handlePrimaryCta}
                  className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)] text-sm font-bold transition-opacity cursor-pointer"
                >
                  {ctaLabel}
                </button>
                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full min-h-[48px] px-6 py-3 rounded-full border border-slate-300 dark:border-[#1A314D] text-[#0B1A2D] dark:text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors hover:bg-slate-50 dark:hover:bg-[#132A45]"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>Contactar por WhatsApp</span>
                  </a>
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={() => setMobileMenuOpen(false)}
            className="flex-1 w-full cursor-pointer"
          />
        </div>
      )}

      {/* Main page content */}
      <main id="top" className="flex-1">
        {children}
      </main>

      {/* Quiet, role-specific footer */}
      <footer className="bg-white dark:bg-[var(--club-brand-dark)] text-slate-600 dark:text-slate-300 border-t border-slate-200/80 dark:border-[var(--club-brand-border)] transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-slate-200/80 dark:border-[var(--club-brand-border)]">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-extrabold tracking-tight shrink-0"
                  style={{
                    backgroundColor: 'var(--club-accent)',
                    color: 'var(--club-accent-ink)',
                  }}
                >
                  {monogram}
                </span>
                <span
                  style={{ fontFamily: fontStack.heading }}
                  className="text-base font-bold text-[#0B1A2D] dark:text-white tracking-tight"
                >
                  {brandName}
                </span>
              </div>
              {brandSubtitle && (
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-sm">
                  {brandSubtitle}
                </p>
              )}
            </div>

            <div className="md:col-span-3 space-y-3">
              <h2 className="text-xs font-semibold text-[#0B1A2D] dark:text-white tracking-wide">Secciones</h2>
              <ul className="space-y-2 text-sm">
                {navLinks.map((link) => (
                  <li key={link.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(link.id)}
                      className="text-slate-600 dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition-colors cursor-pointer"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h2 className="text-xs font-semibold text-[#0B1A2D] dark:text-white tracking-wide">Contacto</h2>
              <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                {contactEmail && (
                  <li className="flex items-center gap-2.5 min-w-0">
                    <Mail className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />
                    <a
                      href={`mailto:${contactEmail}`}
                      className="hover:text-[#0B1A2D] dark:hover:text-white transition-colors truncate"
                    >
                      {contactEmail}
                    </a>
                  </li>
                )}
                {contactPhone && (
                  <li className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />
                    <span className="tabular-nums">{contactPhone}</span>
                  </li>
                )}
                {locationLabel && (
                  <li className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0 mt-0.5" />
                    <span>{locationLabel}</span>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span>© {new Date().getFullYear()} {brandName}. Todos los derechos reservados.</span>
            <span>Web oficial</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

interface RoleHeroMediaProps {
  src: string;
  alt: string;
  captionTitle: string;
  captionMeta: string;
  className?: string;
}

export const RoleHeroMedia: React.FC<RoleHeroMediaProps> = ({
  src,
  alt,
  captionTitle,
  captionMeta,
  className = 'h-[320px] sm:h-[400px] lg:h-full lg:min-h-[440px]',
}) => {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative rounded-2xl overflow-hidden border border-[var(--club-brand-border)] bg-gradient-to-br from-[#132A45] via-[#0E2239] to-[#071220] w-full ${className}`}
    >
      {!failed && (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-center"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
      <div className="absolute bottom-5 left-5 right-5 text-white space-y-1">
        <div className="text-base font-bold leading-tight">{captionTitle}</div>
        <div className="text-xs text-slate-200">{captionMeta}</div>
      </div>
    </div>
  );
};
