import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Menu,
  Sparkles,
  X,
} from 'lucide-react';
import { ThemeMenuButton } from '../common/ThemeMenuButton';
import { useApp, PublicPage } from '../../context/AppContext';
import { usePublicLanguage } from '../../context/PublicLanguageContext';
import { PUBLIC_LANGUAGES, type PublicLanguageCode } from '../../lib/publicEsAr';
import { getCorporateCommon, getSolutionsCopy } from '../../locales/corporate';
import { PublicSetmioLogo, type PublicLogoEntranceMode } from './PublicSetmioLogo';
import { SETMIO_PRO_SEGMENTS } from './corporate/corporateData';
import { navigateCorporateRoute } from './corporate/CorporatePrimitives';

interface CorporateHeaderProps {
  onOpenDemo?: () => void;
  onOpenAuth?: () => void;
  onOpenRegister?: () => void;
  logoEntrance?: PublicLogoEntranceMode;
  hideLogo?: boolean;
}

const renderLangFlag = (code: PublicLanguageCode) => {
  const frameClass =
    'inline-block w-[18px] h-[13px] rounded-[2px] border border-[#E5E7EB] dark:border-white/25 overflow-hidden shrink-0';

  if (code === 'es') {
    return (
      <svg viewBox="0 0 24 18" className={frameClass} aria-hidden="true">
        <rect width="24" height="18" fill="#AA151B" />
        <rect y="4.5" width="24" height="9" fill="#F1BF00" />
        <rect x="4.5" y="6.2" width="3.2" height="5.2" rx="0.8" fill="#AA151B" />
        <rect x="5.3" y="7.1" width="1.6" height="3.2" fill="#F1BF00" />
      </svg>
    );
  }

  if (code === 'es-AR') {
    return (
      <svg viewBox="0 0 24 18" className={frameClass} aria-hidden="true">
        <rect width="24" height="18" fill="#74ACDF" />
        <rect y="6" width="24" height="6" fill="#FFFFFF" />
        <circle cx="12" cy="9" r="2.1" fill="#F6B40E" />
        <circle cx="12" cy="9" r="1.2" fill="#D99100" />
      </svg>
    );
  }

  if (code === 'gl') {
    return (
      <svg viewBox="0 0 24 18" className={frameClass} aria-hidden="true">
        <rect width="24" height="18" fill="#FFFFFF" />
        <polygon points="0,0 4.8,0 24,14.4 24,18 19.2,18 0,3.6" fill="#008FD5" />
      </svg>
    );
  }

  if (code === 'en') {
    return (
      <svg viewBox="0 0 24 18" className={frameClass} aria-hidden="true">
        <rect width="24" height="18" fill="#012169" />
        <path d="M0,0 L24,18 M24,0 L0,18" stroke="#FFFFFF" strokeWidth="3.2" />
        <path d="M0,0 L24,18 M24,0 L0,18" stroke="#C8102E" strokeWidth="1.4" />
        <rect y="6.5" width="24" height="5" fill="#FFFFFF" />
        <rect x="9.5" width="5" height="18" fill="#FFFFFF" />
        <rect y="7.5" width="24" height="3" fill="#C8102E" />
        <rect x="10.5" width="3" height="18" fill="#C8102E" />
      </svg>
    );
  }

  if (code === 'pt') {
    return (
      <svg viewBox="0 0 24 18" className={frameClass} aria-hidden="true">
        <rect width="9.6" height="18" fill="#006600" />
        <rect x="9.6" width="14.4" height="18" fill="#FF0000" />
        <circle cx="9.6" cy="9" r="3.6" fill="#FFCC00" />
        <circle cx="9.6" cy="9" r="2.1" fill="#FFFFFF" stroke="#003399" strokeWidth="0.9" />
      </svg>
    );
  }

  if (code === 'fr') {
    return (
      <svg viewBox="0 0 24 18" className={frameClass} aria-hidden="true">
        <rect width="8" height="18" fill="#002654" />
        <rect x="8" width="8" height="18" fill="#FFFFFF" />
        <rect x="16" width="8" height="18" fill="#CE1126" />
      </svg>
    );
  }

  if (code === 'de') {
    return (
      <svg viewBox="0 0 24 18" className={frameClass} aria-hidden="true">
        <rect width="24" height="6" fill="#000000" />
        <rect y="6" width="24" height="6" fill="#DD0000" />
        <rect y="12" width="24" height="6" fill="#FFCE00" />
      </svg>
    );
  }

  if (code === 'it') {
    return (
      <svg viewBox="0 0 24 18" className={frameClass} aria-hidden="true">
        <rect width="8" height="18" fill="#009246" />
        <rect x="8" width="8" height="18" fill="#FFFFFF" />
        <rect x="16" width="8" height="18" fill="#CE2B37" />
      </svg>
    );
  }

  if (code === 'ca') {
    return (
      <svg viewBox="0 0 24 18" className={frameClass} aria-hidden="true">
        <rect width="24" height="18" fill="#FCDD09" />
        <rect y="2" width="24" height="2" fill="#DA121A" />
        <rect y="6" width="24" height="2" fill="#DA121A" />
        <rect y="10" width="24" height="2" fill="#DA121A" />
        <rect y="14" width="24" height="2" fill="#DA121A" />
      </svg>
    );
  }

  if (code === 'eu') {
    return (
      <svg viewBox="0 0 24 18" className={frameClass} aria-hidden="true">
        <rect width="24" height="18" fill="#D52B1E" />
        <line x1="-2" y1="-1.5" x2="26" y2="19.5" stroke="#009B48" strokeWidth="3.2" />
        <line x1="26" y1="-1.5" x2="-2" y2="19.5" stroke="#009B48" strokeWidth="3.2" />
        <rect y="7.2" width="24" height="3.6" fill="#FFFFFF" />
        <rect x="10.2" width="3.6" height="18" fill="#FFFFFF" />
      </svg>
    );
  }

  if (code === 'va') {
    return (
      <svg viewBox="0 0 24 18" className={frameClass} aria-hidden="true">
        <rect width="24" height="18" fill="#FCDD09" />
        <rect y="2" width="24" height="2" fill="#DA121A" />
        <rect y="6" width="24" height="2" fill="#DA121A" />
        <rect y="10" width="24" height="2" fill="#DA121A" />
        <rect y="14" width="24" height="2" fill="#DA121A" />
        <rect width="6.5" height="18" fill="#0039A6" />
        <path
          d="M1.4 11.2h3.7l.4-3.4-1.1 1.2L3.25 7.2 2.1 9 1 7.8l.4 3.4zm0 .8h3.7v1H1.4v-1z"
          fill="#FCDD09"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 18" className={frameClass} aria-hidden="true">
      <rect width="24" height="18" fill="#006C35" />
      <path d="M5 7h14M6.5 9.2h11M7.5 5.2h9" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
      <rect x="5.5" y="11.8" width="13" height="1.2" rx="0.6" fill="#FFFFFF" />
      <polygon points="5.5,11.6 4,12.4 5.5,13.2" fill="#FFFFFF" />
    </svg>
  );
};

type HeroHeaderStage = 'top' | 'blur' | 'solid';
type MobileDrawerGroup = 'pro' | null;

function getContextDrawerGroup(
  page: PublicPage,
  search: string,
  pathname: string
): MobileDrawerGroup {
  const params = new URLSearchParams(search);
  const productParam = params.get('producto');
  if (
    page === 'pro' ||
    page === 'solutions' ||
    page.startsWith('solution_') ||
    page === 'features' ||
    page === 'modules' ||
    page.startsWith('module_') ||
    pathname === '/pro' ||
    pathname === '/setmio-pro' ||
    pathname.startsWith('/soluciones') ||
    pathname.startsWith('/funcionalidades') ||
    pathname.startsWith('/modulos') ||
    pathname === '/domotica' ||
    (page === 'pricing' && productParam === 'pro')
  ) {
    return 'pro';
  }
  return null;
}

export function CorporateHeader({
  onOpenDemo,
  onOpenAuth,
  onOpenRegister,
  logoEntrance = 'none',
  hideLogo = false,
}: CorporateHeaderProps) {
  const {
    publicPage,
    setPublicPage,
  } = useApp();
  const { publicLanguage: language, setPublicLanguage: setLanguage } = usePublicLanguage();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [mobileOpenGroup, setMobileOpenGroup] = useState<MobileDrawerGroup>(() => {
    if (typeof window === 'undefined') return null;
    return getContextDrawerGroup(publicPage, window.location.search, window.location.pathname);
  });
  const [currentSearch, setCurrentSearch] = useState<string>(() =>
    typeof window === 'undefined' ? '' : window.location.search
  );
  const [langOpen, setLangOpen] = useState(false);
  const [heroHeaderStage, setHeroHeaderStage] = useState<HeroHeaderStage>('top');

  const solutionsRef = useRef<HTMLDivElement>(null);
  const solutionsButtonRef = useRef<HTMLButtonElement>(null);
  const mobileNavRef = useRef<HTMLElement>(null);
  const mobileProGroupRef = useRef<HTMLDivElement>(null);
  const mobileProSubmenuRef = useRef<HTMLDivElement>(null);
  const mobileProToggleRef = useRef<HTMLButtonElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  const common = getCorporateCommon(language);
  const solutionsCopy = getSolutionsCopy(language);
  const currentLangOption =
    PUBLIC_LANGUAGES.find((l) => l.code === language) || PUBLIC_LANGUAGES[0];

  const closeAll = () => {
    setMobileOpen(false);
    setSolutionsOpen(false);
    setLangOpen(false);
    setMobileOpenGroup(null);
  };

  useLayoutEffect(() => {
    const computeHeroStage = (): HeroHeaderStage => {
      if (typeof window === 'undefined') return 'solid';
      if (publicPage !== 'home') return window.scrollY > 8 ? 'solid' : 'solid';
      const scrollY = window.scrollY || 0;
      const heroEl = document.getElementById('home-hero');
      if (heroEl) {
        if (heroEl.getBoundingClientRect().bottom <= 68) return 'solid';
      } else if (scrollY > window.innerHeight * 0.85) {
        return 'solid';
      }
      if (scrollY >= 32) return 'blur';
      return 'top';
    };

    const handleScroll = () => setHeroHeaderStage(computeHeroStage());
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [publicPage]);



  useEffect(() => {
    if (!solutionsOpen && !langOpen) return;
    const handlePointerOutside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (solutionsRef.current && !solutionsRef.current.contains(target)) {
        setSolutionsOpen(false);
      }
      if (langRef.current && !langRef.current.contains(target)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerOutside);
    return () => document.removeEventListener('pointerdown', handlePointerOutside);
  }, [solutionsOpen, langOpen]);

  useEffect(() => {
    if (!solutionsOpen && !langOpen) return;
    const startScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
    const handleScrollClose = (event: Event) => {
      const target = event.target;
      if (target && target !== document && target !== window) {
        if (
          (solutionsRef.current && solutionsRef.current.contains(target as Node)) ||
          (langRef.current && langRef.current.contains(target as Node))
        ) {
          return;
        }
      }
      if (Math.abs((window.scrollY || 0) - startScrollY) > 4) {
        setSolutionsOpen(false);
        setLangOpen(false);
      }
    };
    window.addEventListener('scroll', handleScrollClose, { passive: true, capture: true });
    return () => window.removeEventListener('scroll', handleScrollClose, { capture: true });
  }, [solutionsOpen, langOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, [mobileOpen]);

  useEffect(() => {
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen || mobileOpenGroup !== 'pro') return;

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (mobileProGroupRef.current && !mobileProGroupRef.current.contains(target)) {
        const focusWasInSubmenu =
          Boolean(mobileProSubmenuRef.current) &&
          mobileProSubmenuRef.current!.contains(document.activeElement);
        setMobileOpenGroup(null);
        if (focusWasInSubmenu) {
          window.requestAnimationFrame(() => {
            mobileProToggleRef.current?.focus({ preventScroll: true });
          });
        }
      }
    };

    const navEl = mobileNavRef.current;
    const startScrollTop = navEl ? navEl.scrollTop : 0;
    const handleMenuScroll = () => {
      if (!navEl) return;
      if (Math.abs(navEl.scrollTop - startScrollTop) > 4) {
        const focusWasInSubmenu =
          Boolean(mobileProSubmenuRef.current) &&
          mobileProSubmenuRef.current!.contains(document.activeElement);
        setMobileOpenGroup(null);
        if (focusWasInSubmenu) {
          window.requestAnimationFrame(() => {
            mobileProToggleRef.current?.focus({ preventScroll: true });
          });
        }
      }
    };

    document.addEventListener('click', handleOutsideClick);
    navEl?.addEventListener('scroll', handleMenuScroll, { passive: true });
    return () => {
      document.removeEventListener('click', handleOutsideClick);
      navEl?.removeEventListener('scroll', handleMenuScroll);
    };
  }, [mobileOpen, mobileOpenGroup]);

  useEffect(() => {
    if (!mobileOpen && !langOpen && !solutionsOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (mobileOpen && mobileOpenGroup === 'pro') {
          setMobileOpenGroup(null);
          window.requestAnimationFrame(() => {
            mobileProToggleRef.current?.focus({ preventScroll: true });
          });
          return;
        }
        const wasSolutionsOpen = solutionsOpen;
        setMobileOpen(false);
        setLangOpen(false);
        setSolutionsOpen(false);
        if (wasSolutionsOpen) {
          window.requestAnimationFrame(() => {
            solutionsButtonRef.current?.focus();
          });
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, mobileOpenGroup, langOpen, solutionsOpen]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const syncLocationContext = () => {
      setCurrentSearch(window.location.search);
    };

    syncLocationContext();

    window.addEventListener('popstate', syncLocationContext);
    window.addEventListener('hashchange', syncLocationContext);
    return () => {
      window.removeEventListener('popstate', syncLocationContext);
      window.removeEventListener('hashchange', syncLocationContext);
    };
  }, [publicPage]);

  const navigate = (path: string, page?: PublicPage, event?: React.MouseEvent) => {
    event?.preventDefault();
    closeAll();
    navigateCorporateRoute(path, page || publicPage, setPublicPage, 'instant');
  };

  const handleSelectLanguage = (code: PublicLanguageCode) => {
    const savedScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
    setLanguage(code);
    closeAll();
    if (typeof window !== 'undefined') {
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: savedScrollY, behavior: 'instant' });
      });
    }
  };

  const handleRegisterClick = (event?: React.MouseEvent) => {
    event?.preventDefault();
    closeAll();
    if (onOpenRegister) {
      onOpenRegister();
    } else {
      navigateCorporateRoute('/registro/paso-1', 'register_step_1', setPublicPage, 'instant');
    }
  };

  const isProGroupActive =
    publicPage === 'pro' ||
    publicPage === 'solutions' ||
    publicPage === 'solution_clubs' ||
    publicPage === 'solution_schools' ||
    publicPage === 'solution_coaches' ||
    publicPage === 'solution_councils' ||
    publicPage === 'solution_federations' ||
    publicPage === 'solution_teams' ||
    publicPage === 'solution_pro_players' ||
    publicPage === 'solution_event_organizers' ||
    publicPage === 'features' ||
    publicPage === 'modules' ||
    publicPage.startsWith('module_');

  const isSolutionsActive =
    publicPage === 'solutions' ||
    publicPage === 'solution_clubs' ||
    publicPage === 'solution_schools' ||
    publicPage === 'solution_coaches' ||
    publicPage === 'solution_councils' ||
    publicPage === 'solution_federations' ||
    publicPage === 'solution_teams' ||
    publicPage === 'solution_pro_players' ||
    publicPage === 'solution_event_organizers';

  const pricingProductParam = new URLSearchParams(currentSearch).get('producto');
  const isProPricingActive = publicPage === 'pricing' && pricingProductParam === 'pro';
  const isGeneralPricingActive =
    publicPage === 'pricing' && pricingProductParam !== 'pro' && pricingProductParam !== 'player';

  const isOverHero = publicPage === 'home' && heroHeaderStage !== 'solid' && !mobileOpen;
  const isHeroTop = publicPage === 'home' && heroHeaderStage === 'top' && !mobileOpen;
  const isHeroBlur = publicPage === 'home' && heroHeaderStage === 'blur' && !mobileOpen;

  const navLinkClass = (active: boolean) => {
    if (isOverHero) {
      return `relative py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
        active
          ? 'text-white after:absolute after:left-0 after:right-0 after:-bottom-1 after:h-[2px] after:bg-[#B7F229]'
          : 'text-white/80 hover:text-white'
      }`;
    }
    return `relative py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
      active
        ? 'text-[#0B1A2D] dark:text-white after:absolute after:left-0 after:right-0 after:-bottom-1 after:h-[2px] after:bg-[#0B1A2D] dark:after:bg-[#B7F229]'
        : 'text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
    }`;
  };

  const mobileLinkClass = (active: boolean) =>
    `w-full flex items-center justify-between py-3.5 px-2.5 rounded-xl text-[15px] transition-colors ${
      active
        ? 'font-bold text-[#0B1A2D] dark:text-[#B7F229] bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_8%,#0B1A2D)]'
        : 'font-semibold text-[#0B1A2D] dark:text-white hover:bg-[#F5F7F8] dark:hover:bg-[color-mix(in_srgb,#FFFFFF_6%,#0B1A2D)]'
    }`;

  const getSegmentShortTitle = (segId: string, fallback: string) =>
    (solutionsCopy.segments as Record<string, { shortTitle?: string } | undefined>)[segId]?.shortTitle || fallback;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 w-full max-w-full border-b transition-[background-color,color,border-color] duration-[250ms] ease-out motion-reduce:transition-none ${
          mobileOpen
            ? 'border-[#E5E7EB] dark:border-white/[0.12] bg-white dark:bg-[#0B1A2D] shadow-none'
            : isHeroBlur
              ? 'border-transparent bg-[#0B1A2D]/80 backdrop-blur-md shadow-none'
              : isHeroTop
                ? 'border-transparent bg-transparent shadow-none'
                : 'border-[#E5E7EB]/85 dark:border-white/[0.12] bg-white/95 dark:bg-[#0B1A2D]/95 backdrop-blur-md shadow-none'
        }`}
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(11,26,45,0.44)_0%,rgba(11,26,45,0.16)_65%,rgba(11,26,45,0)_100%)] transition-opacity duration-[250ms] ease-out motion-reduce:transition-none ${
            isHeroTop ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div
          className="relative z-10 mx-auto flex h-16 max-w-[1180px] items-center justify-between gap-1 sm:gap-3 px-3 sm:px-6 lg:px-8"
        >
          {/* Brand Logo */}
          <a
            href="/"
            data-public-header-logo="true"
            onClick={(e) => navigate('/', 'home', e)}
            className={`flex items-center cursor-pointer focus:outline-none shrink-0 ${
              hideLogo ? 'opacity-0' : 'opacity-100'
            }`}
            style={{ transitionProperty: 'none' }}
            title={common.nav.backToHome}
            aria-label={common.nav.backToHome}
          >
            <PublicSetmioLogo
              size="sm"
              theme={isOverHero ? 'dark' : 'auto'}
              entrance={logoEntrance}
            />
          </a>

          {/* Desktop Center Navigation */}
          <nav
            className="hidden lg:flex items-center gap-4 xl:gap-5"
            aria-label={common.nav.mainNav}
          >
            <a
              href="/"
              onClick={(e) => navigate('/', 'home', e)}
              className={navLinkClass(publicPage === 'home')}
            >
              {common.nav.home}
            </a>

            <a
              href="/pro"
              onClick={(e) => navigate('/pro', 'pro', e)}
              className={navLinkClass(publicPage === 'pro')}
            >
              {common.nav.pro}
            </a>

            {/* Solutions Dropdown (L1 + L2) */}
            <div ref={solutionsRef} className="relative">
              <button
                ref={solutionsButtonRef}
                type="button"
                onClick={() => {
                  setLangOpen(false);
                  setSolutionsOpen((v) => !v);
                }}
                aria-expanded={solutionsOpen}
                aria-controls="corporate-solutions-menu"
                className={`inline-flex items-center gap-1 cursor-pointer ${navLinkClass(isSolutionsActive)}`}
              >
                <span>{common.nav.solutions}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    solutionsOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {solutionsOpen && (
                <div
                  id="corporate-solutions-menu"
                  className="animate-corporate-dropdown motion-reduce:animate-none absolute start-0 top-10 z-50 w-[340px] max-h-[calc(100vh-5rem)] overflow-y-auto rounded-2xl border border-[#E5E7EB] dark:border-white/[0.18] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_8%,#0B1A2D)] p-3 shadow-xl shadow-[#0B1A2D]/15 dark:shadow-[0_22px_50px_rgba(3,9,20,0.72)]"
                >
                  <div className="px-3 py-1.5 flex items-center justify-between border-b border-[#E5E7EB] dark:border-white/[0.14] mb-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#64748B] dark:text-slate-300">
                      {common.nav.setmioProGroup}
                    </span>
                    <a
                      href="/soluciones"
                      onClick={(e) => navigate('/soluciones', 'solutions', e)}
                      className="text-[11px] font-semibold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
                    >
                      {common.nav.setmioProAll}
                    </a>
                  </div>

                  <a
                    href="/pro"
                    onClick={(e) => navigate('/pro', 'pro', e)}
                    className="mb-1.5 flex items-center justify-between rounded-xl px-3 py-2 text-start text-xs font-bold bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] text-[#0B1A2D] dark:text-[#B7F229] hover:border-[#0B1A2D]/30 dark:hover:border-[#B7F229]/55 border border-transparent dark:border-white/[0.12] transition-colors group"
                  >
                    <span>{`${common.nav.setmioProBrand} · ${common.nav.overview}`}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
                  </a>

                  <div className="grid grid-cols-1 gap-0.5">
                    {SETMIO_PRO_SEGMENTS.map((seg) => (
                      <a
                        key={seg.id}
                        href={seg.path}
                        onClick={(e) => navigate(seg.path, seg.pageKey, e)}
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-start text-xs font-medium text-[#0B1A2D] dark:text-white/95 hover:bg-[#F5F7F8] dark:hover:bg-white/[0.10] transition-colors cursor-pointer group"
                      >
                        <span className="flex items-center gap-2.5">
                          <span className="font-mono text-[10px] text-[#64748B] dark:text-slate-300">
                            {seg.order}
                          </span>
                          <span className="font-semibold group-hover:text-[#0B1A2D] dark:group-hover:text-[#B7F229]">
                            {getSegmentShortTitle(seg.id, seg.shortTitle)}
                          </span>
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#64748B] dark:text-slate-300 group-hover:text-[#0B1A2D] dark:group-hover:text-[#B7F229] transition-colors rtl:rotate-180" />
                      </a>
                    ))}
                  </div>

                  <div className="mt-2.5 pt-2.5 border-t border-[#E5E7EB] dark:border-white/[0.14] space-y-1.5">
                    <div className="px-3 flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8B5CF6] dark:text-[color-mix(in_srgb,#8B5CF6_55%,#FFFFFF)]">
                        {common.nav.setmioPlayerTag}
                      </span>
                    </div>
                    <a
                      href="/para-jugadores"
                      onClick={(e) => navigate('/para-jugadores', 'players_app', e)}
                      className="w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-start bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#8B5CF6_16%,color-mix(in_srgb,#FFFFFF_11%,#0B1A2D))] hover:border-[#8B5CF6] border border-[#E5E7EB] dark:border-[#8B5CF6]/55 transition-colors cursor-pointer"
                    >
                      <div>
                        <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                          {common.nav.setmioPlayerTitle}
                        </div>
                        <div className="text-[11px] text-[#64748B] dark:text-slate-200">
                          {common.nav.setmioPlayerDesc}
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 rtl:rotate-180" />
                    </a>
                  </div>
                </div>
              )}
            </div>

            <a
              href="/funcionalidades"
              onClick={(e) => navigate('/funcionalidades', 'features', e)}
              className={navLinkClass(publicPage === 'features' || publicPage.startsWith('module_'))}
            >
              {common.nav.modules}
            </a>

            <a
              href="/domotica"
              onClick={(e) => navigate('/domotica', 'modules', e)}
              className={navLinkClass(publicPage === 'modules')}
            >
              {common.nav.domotica}
            </a>

            <a
              href="/precios"
              onClick={(e) => navigate('/precios', 'pricing', e)}
              className={navLinkClass(publicPage === 'pricing')}
            >
              {common.nav.pricing}
            </a>

            <a
              href="/blog"
              onClick={(e) => navigate('/blog', 'blog', e)}
              className={navLinkClass(publicPage === 'blog' || publicPage === 'article')}
            >
              {common.nav.blog}
            </a>

            <a
              href="/contacto"
              onClick={(e) => navigate('/contacto', 'contact', e)}
              className={navLinkClass(publicPage === 'contact')}
            >
              {common.nav.contact}
            </a>
          </nav>

          {/* Desktop & Mobile Right Actions */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Unified Single-Column Language Switcher — opens the same single panel from top bar or menu row */}
            <div ref={langRef} className="relative order-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setSolutionsOpen(false);
                  setMobileOpen(false);
                  setLangOpen((v) => !v);
                }}
                aria-label={common.selectLanguage}
                title={common.selectLanguage}
                aria-expanded={langOpen}
                aria-haspopup="listbox"
                className={`inline-flex h-11 min-w-[44px] md:h-11 md:min-w-[44px] items-center justify-center gap-1.5 px-1.5 md:px-2 bg-transparent border-0 shadow-none text-xs font-semibold transition-colors duration-[250ms] motion-reduce:transition-none cursor-pointer whitespace-nowrap ${
                  isOverHero
                    ? 'text-white hover:text-white/80'
                    : 'text-[#0B1A2D] dark:text-white hover:text-[#0B1A2D]/75 dark:hover:text-white/80'
                }`}
              >
                {renderLangFlag(currentLangOption.code)}
                <span className="text-[11px] font-bold uppercase tracking-wide">
                  {language.toUpperCase()}
                </span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform duration-150 shrink-0 ${
                    isOverHero ? 'text-white/85' : 'text-[#0B1A2D] dark:text-white'
                  } ${langOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {langOpen && (
                <div
                  role="listbox"
                  aria-label={common.selectLanguage}
                  className="animate-corporate-dropdown motion-reduce:animate-none absolute end-0 top-12 md:top-11 z-50 w-60 max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain rounded-2xl border border-[#E5E7EB] dark:border-white/[0.18] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_8%,#0B1A2D)] p-1.5 shadow-xl shadow-[#0B1A2D]/15 dark:shadow-[0_22px_50px_rgba(3,9,20,0.72)] flex flex-col gap-0.5"
                >
                  {PUBLIC_LANGUAGES.map((lang) => {
                    const isSelected = language === lang.code;
                    const displayName = lang.code === 'ar' ? 'العربية' : lang.name;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleSelectLanguage(lang.code)}
                        className={`w-full min-h-[44px] flex items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-xs transition-colors cursor-pointer text-start ${
                          isSelected
                            ? 'bg-[#B7F229] text-[#0B1A2D] font-bold'
                            : 'text-[#0B1A2D] dark:text-white/95 hover:bg-[#F5F7F8] dark:hover:bg-white/[0.10] font-medium'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          {renderLangFlag(lang.code)}
                          <span className="truncate">{displayName}</span>
                        </span>
                        <span className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`text-[10px] font-mono uppercase ${
                              isSelected ? 'text-[#0B1A2D]' : 'text-[#64748B] dark:text-slate-300'
                            }`}
                          >
                            {lang.code}
                          </span>
                          {isSelected && <Check className="w-3.5 h-3.5 shrink-0 text-[#0B1A2D]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* AI Assistant Trigger: sole circular badge — subtle violet on light bar, solid violet with white icon on dark bar/hero, zero glow */}
            <button
              type="button"
              onClick={() => {
                closeAll();
                if (typeof window !== 'undefined') {
                  window.dispatchEvent(new CustomEvent('setmio:toggle-corporate-ai'));
                }
              }}
              className="group order-2 md:order-3 inline-flex h-11 w-11 md:w-auto items-center justify-center bg-transparent border-0 p-0 shadow-none cursor-pointer whitespace-nowrap shrink-0"
              aria-label={common.nav.aiAssistant}
              title={common.nav.aiAssistant}
            >
              <span
                className={`inline-flex h-9 w-9 md:h-9 md:w-auto items-center justify-center md:gap-1.5 rounded-full md:px-3.5 md:text-xs md:font-semibold shadow-none transition-colors duration-[250ms] ease-out motion-reduce:transition-none ${
                  isOverHero
                    ? 'bg-[#8B5CF6] group-hover:bg-[#8B5CF6]/90 text-white'
                    : 'bg-[#8B5CF6]/[0.12] group-hover:bg-[#8B5CF6]/[0.18] text-[#8B5CF6] dark:bg-[#8B5CF6] dark:group-hover:bg-[#8B5CF6]/90 dark:text-white'
                }`}
              >
                <Sparkles className="h-[18px] w-[18px] md:h-3.5 md:w-3.5 shrink-0 text-current" />
                <span className="hidden md:inline">{common.nav.aiAssistant}</span>
              </span>
            </button>

            {/* Theme Menu (Claro / Oscuro / Sistema): clean borderless icon inside 44x44 touch target */}
            <ThemeMenuButton
              wrapperClassName="order-3 md:order-2 shrink-0"
              buttonClassName={`inline-flex h-11 w-11 items-center justify-center bg-transparent border-0 p-0 shadow-none transition-colors duration-[250ms] ease-out motion-reduce:transition-none cursor-pointer shrink-0 ${
                isOverHero
                  ? 'text-white hover:text-white/80'
                  : 'text-[#0B1A2D] dark:text-white hover:text-[#0B1A2D]/75 dark:hover:text-white/80'
              }`}
              iconClassName="h-[19px] w-[19px]"
              labels={{
                light: common.nav.themeLight.replace(/^(Modo|Mode|Heller|Modalità|Modu|الوضع)\s+/i, '').replace(/\s+mode$/i, '') || 'Claro',
                dark: common.nav.themeDark.replace(/^(Modo|Mode|Dunkler|Modalità|Modu|الوضع)\s+/i, '').replace(/\s+mode$/i, '') || 'Oscuro',
                system: language === 'en' ? 'System' : language === 'fr' ? 'Système' : language === 'de' ? 'System' : language === 'it' ? 'Sistema' : language === 'eu' ? 'Sistema' : language === 'ar' ? 'النظام' : 'Sistema',
                ariaLabel: language === 'en' ? 'Theme' : language === 'fr' ? 'Thème' : language === 'de' ? 'Design' : language === 'it' ? 'Tema' : language === 'ar' ? 'المظهر' : 'Tema',
              }}
            />

            {/* Desktop Action Links */}
            <a
              href="/demo"
              onClick={(e) => {
                e.preventDefault();
                closeAll();
                if (onOpenDemo) {
                  onOpenDemo();
                } else {
                  navigate('/demo', 'demo');
                }
              }}
              className={`order-4 hidden xl:inline-flex h-9 items-center justify-center gap-1.5 rounded-full border-[1.5px] bg-transparent px-4 text-xs font-semibold transition-colors duration-[250ms] motion-reduce:transition-none cursor-pointer whitespace-nowrap ${
                isOverHero
                  ? 'border-white text-white hover:bg-white/10'
                  : 'border-[#0B1A2D] dark:border-white text-[#0B1A2D] dark:text-white hover:bg-[#0B1A2D]/5 dark:hover:bg-white/10'
              }`}
            >
              <span>{common.nav.demo}</span>
            </a>

            <a
              href="/login"
              onClick={(e) => {
                e.preventDefault();
                closeAll();
                if (onOpenAuth) {
                  onOpenAuth();
                } else {
                  navigate('/login', 'login');
                }
              }}
              className={`order-5 hidden lg:inline-flex h-9 items-center gap-1.5 px-2 text-xs font-semibold hover:underline transition-colors duration-[250ms] motion-reduce:transition-none cursor-pointer whitespace-nowrap ${
                isOverHero ? 'text-white' : 'text-[#0B1A2D] dark:text-white'
              }`}
              aria-label={common.nav.access}
            >
              <span>{common.nav.access}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
            </a>

            <a
              href="/registro/paso-1"
              onClick={handleRegisterClick}
              className="order-6 hidden md:inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-[#B7F229] hover:bg-[#B7F229]/90 text-[#0B1A2D] px-4 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{common.nav.register}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
            </a>

            {/* Mobile Menu Toggle: clean borderless icon inside 44x44 touch target */}
            <button
              type="button"
              onClick={() => {
                setSolutionsOpen(false);
                setLangOpen(false);
                setMobileOpen((v) => !v);
              }}
              className={`order-7 inline-flex h-11 w-11 items-center justify-center bg-transparent border-0 p-0 shadow-none transition-colors duration-[250ms] ease-out motion-reduce:transition-none lg:hidden cursor-pointer shrink-0 ${
                isOverHero
                  ? 'text-white hover:text-white/80'
                  : 'text-[#0B1A2D] dark:text-white hover:text-[#0B1A2D]/75 dark:hover:text-white/80'
              }`}
              aria-label={mobileOpen ? common.nav.closeMenu : common.nav.openMenu}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-Height Opaque Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="animate-corporate-drawer motion-reduce:animate-none fixed inset-x-0 top-16 bottom-0 z-[45] flex flex-col overflow-hidden bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={common.nav.mobileMenu}
          onClick={(e) => {
            if (
              mobileOpenGroup === 'pro' &&
              mobileProGroupRef.current &&
              !mobileProGroupRef.current.contains(e.target as Node)
            ) {
              setMobileOpenGroup(null);
            }
          }}
        >
          <>
              {/* Smooth Internal Scrollable Links Area (always clears pinned CTA footer) */}
              <nav
                ref={mobileNavRef}
                className="flex-1 min-h-0 overflow-y-auto overscroll-contain scroll-smooth px-4 sm:px-6 pt-2.5 pb-8 scroll-pb-8"
                aria-label={common.nav.mobileMenu}
              >
                <div className="divide-y divide-[#E5E7EB]/85 dark:divide-white/[0.1]">
                  <div className="py-1">
                    <a
                      href="/"
                      onClick={(e) => navigate('/', 'home', e)}
                      className={mobileLinkClass(publicPage === 'home')}
                    >
                      <span>{common.nav.home}</span>
                      <ArrowRight className="w-4 h-4 text-[#64748B] dark:text-slate-300 shrink-0 rtl:rotate-180" />
                    </a>
                  </div>

                  {/* Productos Hierarchy: Setmio Pro + Setmio Player (exclusive single open accordion) */}
                  <div className="py-2.5 space-y-1.5">
                    <div className="px-2.5 pt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#64748B] dark:text-slate-300">
                      {common.nav.products}
                    </div>

                    {/* Setmio Pro: direct link to /pro + chevron toggle for Pro profiles/modules */}
                    <div ref={mobileProGroupRef}>
                      <div
                        className={`w-full flex items-center justify-between gap-1 rounded-xl transition-colors ${
                          isProGroupActive
                            ? 'bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_8%,#0B1A2D)] text-[#0B1A2D] dark:text-[#B7F229]'
                            : 'text-[#0B1A2D] dark:text-white hover:bg-[#F5F7F8] dark:hover:bg-[color-mix(in_srgb,#FFFFFF_6%,#0B1A2D)]'
                        }`}
                      >
                        <a
                          href="/pro"
                          onClick={(e) => navigate('/pro', 'pro', e)}
                          className={`flex-1 min-h-[44px] flex items-center gap-2 py-3 ps-2.5 pe-2 text-[15px] cursor-pointer ${
                            isProGroupActive ? 'font-bold' : 'font-semibold'
                          }`}
                        >
                          <span className="w-2 h-2 rounded-full bg-[#B7F229] shrink-0" aria-hidden="true" />
                          <span>{common.nav.setmioProBrand}</span>
                        </a>
                        <button
                          ref={mobileProToggleRef}
                          type="button"
                          onClick={() =>
                            setMobileOpenGroup((prev) => (prev === 'pro' ? null : 'pro'))
                          }
                          aria-expanded={mobileOpenGroup === 'pro'}
                          aria-controls="mobile-solutions-submenu"
                          aria-label={common.nav.solutionsByProfile}
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer shrink-0"
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${
                              mobileOpenGroup === 'pro' ? 'rotate-180 text-[#0B1A2D] dark:text-[#B7F229]' : ''
                            }`}
                          />
                        </button>
                      </div>

                      {mobileOpenGroup === 'pro' && (
                        <div
                          ref={mobileProSubmenuRef}
                          id="mobile-solutions-submenu"
                          className="mt-1 mb-2 ms-3 ps-3.5 border-s-2 border-[#B7F229]/70 dark:border-[#B7F229]/60 space-y-0.5"
                        >
                          <a
                            href="/soluciones"
                            onClick={(e) => navigate('/soluciones', 'solutions', e)}
                            className={`min-h-[44px] flex items-center justify-between rounded-xl px-2.5 py-2 text-[13px] transition-colors ${
                              isSolutionsActive
                                ? 'bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_8%,#0B1A2D)] font-bold text-[#0B1A2D] dark:text-[#B7F229]'
                                : 'font-medium text-[#0B1A2D]/85 dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-white/[0.07]'
                            }`}
                          >
                            <span>{common.nav.solutionsByProfile}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#64748B] dark:text-slate-300 shrink-0 rtl:rotate-180" />
                          </a>
                          <a
                            href="/funcionalidades"
                            onClick={(e) => navigate('/funcionalidades', 'features', e)}
                            className={`min-h-[44px] flex items-center justify-between rounded-xl px-2.5 py-2 text-[13px] transition-colors ${
                              publicPage === 'features' || publicPage.startsWith('module_')
                                ? 'bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_8%,#0B1A2D)] font-bold text-[#0B1A2D] dark:text-[#B7F229]'
                                : 'font-medium text-[#0B1A2D]/85 dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-white/[0.07]'
                            }`}
                          >
                            <span>{common.nav.modules}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#64748B] dark:text-slate-300 shrink-0 rtl:rotate-180" />
                          </a>
                          <a
                            href="/domotica"
                            onClick={(e) => navigate('/domotica', 'modules', e)}
                            className={`min-h-[44px] flex items-center justify-between rounded-xl px-2.5 py-2 text-[13px] transition-colors ${
                              publicPage === 'modules'
                                ? 'bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_8%,#0B1A2D)] font-bold text-[#0B1A2D] dark:text-[#B7F229]'
                                : 'font-medium text-[#0B1A2D]/85 dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-white/[0.07]'
                            }`}
                          >
                            <span>{common.nav.domotica}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#64748B] dark:text-slate-300 shrink-0 rtl:rotate-180" />
                          </a>
                          <a
                            href="/precios?producto=pro"
                            onClick={(e) => navigate('/precios?producto=pro', 'pricing', e)}
                            className={`min-h-[44px] flex items-center justify-between rounded-xl px-2.5 py-2 text-[13px] transition-colors ${
                              isProPricingActive
                                ? 'bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_8%,#0B1A2D)] font-bold text-[#0B1A2D] dark:text-[#B7F229]'
                                : 'font-medium text-[#0B1A2D]/85 dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-white/[0.07]'
                            }`}
                          >
                            <span>{common.nav.proPricing}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#64748B] dark:text-slate-300 shrink-0 rtl:rotate-180" />
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Direct Setmio Player Row -> /para-jugadores with violet accent */}
                    <a
                      href="/para-jugadores"
                      onClick={(e) => navigate('/para-jugadores', 'players_app', e)}
                      className={`w-full min-h-[44px] flex items-center justify-between py-3.5 px-2.5 rounded-xl text-[15px] border transition-colors ${
                        publicPage === 'players_app'
                          ? 'font-bold bg-[#8B5CF6]/[0.10] dark:bg-[color-mix(in_srgb,#8B5CF6_20%,color-mix(in_srgb,#FFFFFF_7%,#0B1A2D))] border-[#8B5CF6]/55 text-[#0B1A2D] dark:text-white'
                          : 'font-semibold border-transparent text-[#0B1A2D] dark:text-white hover:bg-[#8B5CF6]/[0.06] dark:hover:bg-[#8B5CF6]/15 hover:border-[#8B5CF6]/35'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="w-2 h-2 rounded-full bg-[#8B5CF6] shrink-0" aria-hidden="true" />
                        <span>{common.nav.setmioPlayerTitle}</span>
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#8B5CF6] dark:text-[color-mix(in_srgb,#8B5CF6_55%,#FFFFFF)] shrink-0 rtl:rotate-180" />
                    </a>
                  </div>

                  {/* Explorar Section: Precios, Blog, Contacto (zero duplicates) */}
                  <div className="py-2.5 space-y-1">
                    <div className="px-2.5 pt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#64748B] dark:text-slate-300">
                      {common.nav.explore}
                    </div>

                    <a
                      href="/precios"
                      onClick={(e) => navigate('/precios', 'pricing', e)}
                      className={mobileLinkClass(isGeneralPricingActive)}
                    >
                      <span>{common.nav.pricing}</span>
                      <ArrowRight className="w-4 h-4 text-[#64748B] dark:text-slate-300 shrink-0 rtl:rotate-180" />
                    </a>

                    <a
                      href="/blog"
                      onClick={(e) => navigate('/blog', 'blog', e)}
                      className={mobileLinkClass(publicPage === 'blog' || publicPage === 'article')}
                    >
                      <span>{common.nav.blog}</span>
                      <ArrowRight className="w-4 h-4 text-[#64748B] dark:text-slate-300 shrink-0 rtl:rotate-180" />
                    </a>

                    <a
                      href="/contacto"
                      onClick={(e) => navigate('/contacto', 'contact', e)}
                      className={mobileLinkClass(publicPage === 'contact')}
                    >
                      <span>{common.nav.contact}</span>
                      <ArrowRight className="w-4 h-4 text-[#64748B] dark:text-slate-300 shrink-0 rtl:rotate-180" />
                    </a>
                  </div>
                </div>
              </nav>

              {/* Pinned Bottom Action Dock (compact so scrollable rows stay unobstructed) */}
              <div className="shrink-0 border-t border-[#E5E7EB] dark:border-white/[0.15] bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_5%,#0B1A2D)] px-4 sm:px-6 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] space-y-2">
                <a
                  href="/registro/paso-1"
                  onClick={handleRegisterClick}
                  className="w-full min-h-[44px] rounded-full bg-[#B7F229] hover:bg-[#B7F229]/90 text-[#0B1A2D] px-6 py-2.5 text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>{common.nav.register}</span>
                  <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                </a>

                <a
                  href="/demo"
                  onClick={(e) => {
                    e.preventDefault();
                    closeAll();
                    if (onOpenDemo) {
                      onOpenDemo();
                    } else {
                      navigate('/demo', 'demo');
                    }
                  }}
                  className="w-full min-h-[44px] rounded-full border-[1.5px] border-[#0B1A2D] dark:border-white bg-transparent hover:bg-[#0B1A2D]/5 dark:hover:bg-white/10 text-[#0B1A2D] dark:text-white px-6 py-2.5 text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>{common.nav.demo}</span>
                </a>

                <a
                  href="/login"
                  onClick={(e) => {
                    e.preventDefault();
                    closeAll();
                    if (onOpenAuth) {
                      onOpenAuth();
                    } else {
                      navigate('/login', 'login');
                    }
                  }}
                  className="w-full min-h-[44px] py-1.5 text-sm font-semibold text-[#0B1A2D] dark:text-white hover:underline flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>{common.nav.access}</span>
                  <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                </a>
              </div>
            </>
        </div>
      )}
    </>
  );
}

export { CorporateFooter } from '../common/CorporateFooter';
