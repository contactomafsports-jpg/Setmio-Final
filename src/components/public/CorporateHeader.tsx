import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Menu,
  Moon,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { useApp, PublicPage } from '../../context/AppContext';
import { SUPPORTED_LANGUAGES, SupportedLanguage } from '../../lib/i18n';
import { getCorporateCommon, getSolutionsCopy } from '../../locales/corporate';
import { SetmioLogo } from '../common/SetmioLogo';
import { SETMIO_PRO_SEGMENTS } from './corporate/corporateData';
import { navigateCorporateRoute } from './corporate/CorporatePrimitives';

interface CorporateHeaderProps {
  onOpenDemo?: () => void;
  onOpenAuth?: () => void;
  onOpenRegister?: () => void;
}

const renderLangFlag = (code: SupportedLanguage) => {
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

let hasPlayedHeaderEntrance = false;
type HeroHeaderStage = 'top' | 'blur' | 'solid';
type MobileDrawerGroup = 'pro' | 'player' | null;

function getContextDrawerGroup(
  page: PublicPage,
  search: string,
  pathname: string
): MobileDrawerGroup {
  const params = new URLSearchParams(search);
  const productParam = params.get('producto');
  if (
    page === 'players_app' ||
    pathname === '/para-jugadores' ||
    pathname === '/player' ||
    (page === 'pricing' && productParam === 'player')
  ) {
    return 'player';
  }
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

export function CorporateHeader({ onOpenDemo, onOpenAuth, onOpenRegister }: CorporateHeaderProps) {
  const {
    language,
    setLanguage,
    corporateTheme,
    toggleCorporateTheme,
    publicPage,
    setPublicPage,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [mobileOpenGroup, setMobileOpenGroup] = useState<MobileDrawerGroup>(() => {
    if (typeof window === 'undefined') return null;
    return getContextDrawerGroup(publicPage, window.location.search, window.location.pathname);
  });
  const [isPlayerCapabilitiesActive, setIsPlayerCapabilitiesActive] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.hash === '#capacidades';
  });
  const [currentSearch, setCurrentSearch] = useState<string>(() =>
    typeof window === 'undefined' ? '' : window.location.search
  );
  const [langOpen, setLangOpen] = useState(false);
  const [heroHeaderStage, setHeroHeaderStage] = useState<HeroHeaderStage>('top');

  const solutionsRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  const [headerEntered, setHeaderEntered] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    if (hasPlayedHeaderEntrance) return true;
    if (publicPage !== 'home') {
      hasPlayedHeaderEntrance = true;
      return true;
    }
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || window.scrollY > 24) {
      hasPlayedHeaderEntrance = true;
      return true;
    }
    return false;
  });

  const common = getCorporateCommon(language);
  const solutionsCopy = getSolutionsCopy(language);
  const currentLangOption =
    SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  const closeAll = () => {
    setMobileOpen(false);
    setSolutionsOpen(false);
    setLangOpen(false);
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
    if (headerEntered || typeof window === 'undefined') return;
    if (
      publicPage !== 'home' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
      window.scrollY > 24
    ) {
      hasPlayedHeaderEntrance = true;
      setHeaderEntered(true);
      return;
    }

    const completeEntrance = () => {
      hasPlayedHeaderEntrance = true;
      setHeaderEntered(true);
    };

    window.addEventListener('setmio:hero-entrance', completeEntrance, { once: true });
    const safetyTimer = window.setTimeout(completeEntrance, 2000);
    return () => {
      window.removeEventListener('setmio:hero-entrance', completeEntrance);
      window.clearTimeout(safetyTimer);
    };
  }, [headerEntered, publicPage]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (solutionsRef.current && !solutionsRef.current.contains(target)) {
        setSolutionsOpen(false);
      }
      if (langRef.current && !langRef.current.contains(target)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
    if (!mobileOpen && !langOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        setLangOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, langOpen]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const computeCapabilitiesActive = () => {
      const pathname = window.location.pathname;
      const isPlayerRoute =
        publicPage === 'players_app' || pathname === '/para-jugadores' || pathname === '/player';
      if (!isPlayerRoute) {
        setIsPlayerCapabilitiesActive(false);
        return;
      }
      if (window.location.hash === '#capacidades') {
        setIsPlayerCapabilitiesActive(true);
        return;
      }
      const capEl = document.getElementById('capacidades');
      if (capEl) {
        const threshold = Math.min(260, window.innerHeight * 0.45);
        setIsPlayerCapabilitiesActive(capEl.getBoundingClientRect().top <= threshold);
        return;
      }
      setIsPlayerCapabilitiesActive(false);
    };

    const syncLocationContext = () => {
      setCurrentSearch(window.location.search);
      setMobileOpenGroup(
        getContextDrawerGroup(publicPage, window.location.search, window.location.pathname)
      );
      computeCapabilitiesActive();
    };

    syncLocationContext();

    const handlePlayerSectionEvent = (event: Event) => {
      const detail = (event as CustomEvent<{ section?: 'overview' | 'capacidades' }>).detail;
      if (detail?.section === 'capacidades') {
        setIsPlayerCapabilitiesActive(true);
      } else if (detail?.section === 'overview') {
        setIsPlayerCapabilitiesActive(false);
      }
    };

    window.addEventListener('popstate', syncLocationContext);
    window.addEventListener('hashchange', syncLocationContext);
    window.addEventListener('setmio:player-section-active', handlePlayerSectionEvent);
    return () => {
      window.removeEventListener('popstate', syncLocationContext);
      window.removeEventListener('hashchange', syncLocationContext);
      window.removeEventListener('setmio:player-section-active', handlePlayerSectionEvent);
    };
  }, [publicPage, mobileOpen]);

  const navigate = (path: string, page?: PublicPage, event?: React.MouseEvent) => {
    event?.preventDefault();
    if (path === '/para-jugadores') {
      setIsPlayerCapabilitiesActive(false);
    } else if (path === '/para-jugadores#capacidades') {
      setIsPlayerCapabilitiesActive(true);
    }
    closeAll();
    navigateCorporateRoute(path, page || publicPage, setPublicPage, 'instant');
  };

  const handleSelectLanguage = (code: SupportedLanguage) => {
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
  const isPlayerPricingActive = publicPage === 'pricing' && pricingProductParam === 'player';
  const isGeneralPricingActive =
    publicPage === 'pricing' && pricingProductParam !== 'pro' && pricingProductParam !== 'player';
  const isPlayerOverviewActive = publicPage === 'players_app' && !isPlayerCapabilitiesActive;
  const isPlayerCapsNavActive = publicPage === 'players_app' && isPlayerCapabilitiesActive;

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
        : 'text-[#64748B] dark:text-white/75 hover:text-[#0B1A2D] dark:hover:text-white'
    }`;
  };

  const mobileLinkClass = (active: boolean) =>
    `w-full flex items-center justify-between py-3.5 px-2.5 rounded-xl text-[15px] transition-colors ${
      active
        ? 'font-bold text-[#0B1A2D] dark:text-[#B7F229] bg-[#F5F7F8] dark:bg-white/[0.06]'
        : 'font-semibold text-[#0B1A2D] dark:text-white hover:bg-[#F5F7F8] dark:hover:bg-white/[0.06]'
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
          className={`relative z-10 mx-auto flex h-16 max-w-[1180px] items-center justify-between gap-1 sm:gap-3 px-3 sm:px-6 lg:px-8 transition-[transform,opacity] duration-[500ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
            headerEntered ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'
          }`}
        >
          {/* Brand Logo */}
          <a
            href="/"
            onClick={(e) => navigate('/', 'home', e)}
            className="flex items-center cursor-pointer focus:outline-none shrink-0 max-w-[108px] sm:max-w-none"
            title={common.nav.backToHome}
            aria-label={common.nav.backToHome}
          >
            <SetmioLogo
              variant="horizontal"
              size="sm"
              showSubtitle={true}
              theme={isOverHero ? 'dark' : 'auto'}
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
                type="button"
                onClick={() => {
                  setLangOpen(false);
                  setSolutionsOpen((v) => !v);
                }}
                aria-expanded={solutionsOpen}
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
                <div className="absolute start-0 top-10 z-50 w-[340px] max-h-[calc(100vh-5rem)] overflow-y-auto rounded-2xl border border-[#E5E7EB] dark:border-white/[0.14] bg-white dark:bg-[#0B1A2D] p-3 shadow-xl shadow-[#0B1A2D]/15 dark:shadow-[#0B1A2D]/70">
                  <div className="px-3 py-1.5 flex items-center justify-between border-b border-[#E5E7EB] dark:border-white/[0.12] mb-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#64748B] dark:text-white/60">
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
                    className="mb-1.5 flex items-center justify-between rounded-xl px-3 py-2 text-start text-xs font-bold bg-[#F5F7F8] dark:bg-white/[0.06] text-[#0B1A2D] dark:text-[#B7F229] hover:border-[#0B1A2D]/30 border border-transparent transition-colors group"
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
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-start text-xs font-medium text-[#0B1A2D] dark:text-white/90 hover:bg-[#F5F7F8] dark:hover:bg-white/[0.06] transition-colors cursor-pointer group"
                      >
                        <span className="flex items-center gap-2.5">
                          <span className="font-mono text-[10px] text-[#64748B] dark:text-white/55">
                            {seg.order}
                          </span>
                          <span className="font-semibold group-hover:text-[#0B1A2D] dark:group-hover:text-[#B7F229]">
                            {getSegmentShortTitle(seg.id, seg.shortTitle)}
                          </span>
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#64748B] dark:text-white/50 group-hover:text-[#0B1A2D] dark:group-hover:text-[#B7F229] transition-colors rtl:rotate-180" />
                      </a>
                    ))}
                  </div>

                  <div className="mt-2.5 pt-2.5 border-t border-[#E5E7EB] dark:border-white/[0.12] space-y-1.5">
                    <div className="px-3 flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8B5CF6] dark:text-white">
                        {common.nav.setmioPlayerTag}
                      </span>
                    </div>
                    <a
                      href="/para-jugadores"
                      onClick={(e) => navigate('/para-jugadores', 'players_app', e)}
                      className="w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-start bg-[#F5F7F8] dark:bg-white/[0.05] hover:border-[#8B5CF6] border border-[#E5E7EB] dark:border-[#8B5CF6]/45 transition-colors cursor-pointer"
                    >
                      <div>
                        <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                          {common.nav.setmioPlayerTitle}
                        </div>
                        <div className="text-[11px] text-[#64748B] dark:text-white/70">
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
              className={navLinkClass(publicPage === 'features')}
            >
              {common.nav.features}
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
                  className="absolute end-0 top-12 md:top-11 z-50 w-60 max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain rounded-2xl border border-[#E5E7EB] dark:border-white/[0.14] bg-white dark:bg-[#0B1A2D] p-1.5 shadow-xl shadow-[#0B1A2D]/15 dark:shadow-[#0B1A2D]/80 flex flex-col gap-0.5"
                >
                  {SUPPORTED_LANGUAGES.map((lang) => {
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
                            : 'text-[#0B1A2D] dark:text-white/90 hover:bg-[#F5F7F8] dark:hover:bg-white/[0.06] font-medium'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          {renderLangFlag(lang.code)}
                          <span className="truncate">{displayName}</span>
                        </span>
                        <span className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`text-[10px] font-mono uppercase ${
                              isSelected ? 'text-[#0B1A2D]' : 'text-[#64748B] dark:text-white/60'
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

            {/* Theme Toggle: clean borderless icon inside 44x44 touch target */}
            <button
              type="button"
              onClick={toggleCorporateTheme}
              className={`order-3 md:order-2 inline-flex h-11 w-11 items-center justify-center bg-transparent border-0 p-0 shadow-none transition-colors duration-[250ms] ease-out motion-reduce:transition-none cursor-pointer shrink-0 ${
                isOverHero
                  ? 'text-white hover:text-white/80'
                  : 'text-[#0B1A2D] dark:text-white hover:text-[#0B1A2D]/75 dark:hover:text-white/80'
              }`}
              aria-label={corporateTheme === 'dark' ? common.nav.themeLight : common.nav.themeDark}
              title={corporateTheme === 'dark' ? common.nav.themeLight : common.nav.themeDark}
            >
              {corporateTheme === 'dark' ? (
                <Sun className="h-[19px] w-[19px]" />
              ) : (
                <Moon className="h-[19px] w-[19px]" />
              )}
            </button>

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
          className="fixed inset-x-0 top-16 bottom-0 z-[45] flex flex-col overflow-hidden bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={common.nav.mobileMenu}
        >
          <>
              {/* Smooth Internal Scrollable Links Area (always clears pinned CTA footer) */}
              <nav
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
                      <ArrowRight className="w-4 h-4 text-[#64748B] dark:text-white/55 shrink-0 rtl:rotate-180" />
                    </a>
                  </div>

                  {/* Productos Hierarchy: Setmio Pro + Setmio Player (exclusive single open accordion) */}
                  <div className="py-2.5 space-y-1.5">
                    <div className="px-2.5 pt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#64748B] dark:text-white/60">
                      {common.nav.products}
                    </div>

                    {/* Setmio Pro Sub-accordion */}
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          setMobileOpenGroup((prev) => (prev === 'pro' ? null : 'pro'))
                        }
                        className={`${mobileLinkClass(isProGroupActive)} cursor-pointer`}
                        aria-expanded={mobileOpenGroup === 'pro'}
                      >
                        <span className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-[#B7F229] shrink-0" aria-hidden="true" />
                          <span>{common.nav.setmioProBrand}</span>
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#64748B] dark:text-white/55 transition-transform duration-200 shrink-0 ${
                            mobileOpenGroup === 'pro' ? 'rotate-180 text-[#0B1A2D] dark:text-[#B7F229]' : ''
                          }`}
                        />
                      </button>

                      {mobileOpenGroup === 'pro' && (
                        <div className="mt-1 mb-2 ms-3 ps-3.5 border-s-2 border-[#B7F229]/70 dark:border-[#B7F229]/60 space-y-0.5">
                          <a
                            href="/pro"
                            onClick={(e) => navigate('/pro', 'pro', e)}
                            className={`min-h-[44px] flex items-center justify-between rounded-xl px-2.5 py-2 text-[13px] transition-colors ${
                              publicPage === 'pro'
                                ? 'bg-[#F5F7F8] dark:bg-white/[0.06] font-bold text-[#0B1A2D] dark:text-[#B7F229]'
                                : 'font-medium text-[#0B1A2D]/85 dark:text-white/85 hover:bg-[#F5F7F8] dark:hover:bg-white/[0.05]'
                            }`}
                          >
                            <span>{common.nav.overview}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#64748B] dark:text-white/50 shrink-0 rtl:rotate-180" />
                          </a>
                          <a
                            href="/soluciones"
                            onClick={(e) => navigate('/soluciones', 'solutions', e)}
                            className={`min-h-[44px] flex items-center justify-between rounded-xl px-2.5 py-2 text-[13px] transition-colors ${
                              isSolutionsActive
                                ? 'bg-[#F5F7F8] dark:bg-white/[0.06] font-bold text-[#0B1A2D] dark:text-[#B7F229]'
                                : 'font-medium text-[#0B1A2D]/85 dark:text-white/85 hover:bg-[#F5F7F8] dark:hover:bg-white/[0.05]'
                            }`}
                          >
                            <span>{common.nav.solutionsByProfile}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#64748B] dark:text-white/50 shrink-0 rtl:rotate-180" />
                          </a>
                          <a
                            href="/funcionalidades"
                            onClick={(e) => navigate('/funcionalidades', 'features', e)}
                            className={`min-h-[44px] flex items-center justify-between rounded-xl px-2.5 py-2 text-[13px] transition-colors ${
                              publicPage === 'features' || publicPage.startsWith('module_')
                                ? 'bg-[#F5F7F8] dark:bg-white/[0.06] font-bold text-[#0B1A2D] dark:text-[#B7F229]'
                                : 'font-medium text-[#0B1A2D]/85 dark:text-white/85 hover:bg-[#F5F7F8] dark:hover:bg-white/[0.05]'
                            }`}
                          >
                            <span>{common.nav.modules}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#64748B] dark:text-white/50 shrink-0 rtl:rotate-180" />
                          </a>
                          <a
                            href="/domotica"
                            onClick={(e) => navigate('/domotica', 'modules', e)}
                            className={`min-h-[44px] flex items-center justify-between rounded-xl px-2.5 py-2 text-[13px] transition-colors ${
                              publicPage === 'modules'
                                ? 'bg-[#F5F7F8] dark:bg-white/[0.06] font-bold text-[#0B1A2D] dark:text-[#B7F229]'
                                : 'font-medium text-[#0B1A2D]/85 dark:text-white/85 hover:bg-[#F5F7F8] dark:hover:bg-white/[0.05]'
                            }`}
                          >
                            <span>{common.nav.domotica}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#64748B] dark:text-white/50 shrink-0 rtl:rotate-180" />
                          </a>
                          <a
                            href="/precios?producto=pro"
                            onClick={(e) => navigate('/precios?producto=pro', 'pricing', e)}
                            className={`min-h-[44px] flex items-center justify-between rounded-xl px-2.5 py-2 text-[13px] transition-colors ${
                              isProPricingActive
                                ? 'bg-[#F5F7F8] dark:bg-white/[0.06] font-bold text-[#0B1A2D] dark:text-[#B7F229]'
                                : 'font-medium text-[#0B1A2D]/85 dark:text-white/85 hover:bg-[#F5F7F8] dark:hover:bg-white/[0.05]'
                            }`}
                          >
                            <span>{common.nav.proPricing}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#64748B] dark:text-white/50 shrink-0 rtl:rotate-180" />
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Setmio Player Sub-accordion */}
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          setMobileOpenGroup((prev) => (prev === 'player' ? null : 'player'))
                        }
                        className={`${mobileLinkClass(publicPage === 'players_app')} cursor-pointer`}
                        aria-expanded={mobileOpenGroup === 'player'}
                      >
                        <span className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-[#8B5CF6] shrink-0" aria-hidden="true" />
                          <span>{common.nav.setmioPlayerTitle}</span>
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#64748B] dark:text-white/55 transition-transform duration-200 shrink-0 ${
                            mobileOpenGroup === 'player' ? 'rotate-180 text-[#8B5CF6]' : ''
                          }`}
                        />
                      </button>

                      {mobileOpenGroup === 'player' && (
                        <div className="mt-1 mb-1 ms-3 ps-3.5 border-s-2 border-[#8B5CF6]/70 space-y-0.5">
                          <a
                            href="/para-jugadores"
                            onClick={(e) => navigate('/para-jugadores', 'players_app', e)}
                            className={`min-h-[44px] flex items-center justify-between rounded-xl px-2.5 py-2 text-[13px] transition-colors ${
                              isPlayerOverviewActive
                                ? 'bg-[#F5F7F8] dark:bg-white/[0.06] font-bold text-[#0B1A2D] dark:text-white'
                                : 'font-medium text-[#0B1A2D]/85 dark:text-white/85 hover:bg-[#F5F7F8] dark:hover:bg-white/[0.05]'
                            }`}
                          >
                            <span>{common.nav.overview}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#64748B] dark:text-white/50 shrink-0 rtl:rotate-180" />
                          </a>
                          <a
                            href="/para-jugadores#capacidades"
                            onClick={(e) => navigate('/para-jugadores#capacidades', 'players_app', e)}
                            className={`min-h-[44px] flex items-center justify-between rounded-xl px-2.5 py-2 text-[13px] transition-colors ${
                              isPlayerCapsNavActive
                                ? 'bg-[#F5F7F8] dark:bg-white/[0.06] font-bold text-[#0B1A2D] dark:text-[#B7F229]'
                                : 'font-medium text-[#0B1A2D]/85 dark:text-white/85 hover:bg-[#F5F7F8] dark:hover:bg-white/[0.05]'
                            }`}
                          >
                            <span>{common.nav.playerCapabilities}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#64748B] dark:text-white/50 shrink-0 rtl:rotate-180" />
                          </a>
                          <a
                            href="/precios?producto=player"
                            onClick={(e) => navigate('/precios?producto=player', 'pricing', e)}
                            className={`min-h-[44px] flex items-center justify-between rounded-xl px-2.5 py-2 text-[13px] transition-colors ${
                              isPlayerPricingActive
                                ? 'bg-[#F5F7F8] dark:bg-white/[0.06] font-bold text-[#0B1A2D] dark:text-white'
                                : 'font-medium text-[#0B1A2D]/85 dark:text-white/85 hover:bg-[#F5F7F8] dark:hover:bg-white/[0.05]'
                            }`}
                          >
                            <span>{common.nav.playerPricing}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#64748B] dark:text-white/50 shrink-0 rtl:rotate-180" />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Explorar Section: Precios, Blog, Contacto (zero duplicates) */}
                  <div className="py-2.5 space-y-1">
                    <div className="px-2.5 pt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#64748B] dark:text-white/60">
                      {common.nav.explore}
                    </div>

                    <a
                      href="/precios"
                      onClick={(e) => navigate('/precios', 'pricing', e)}
                      className={mobileLinkClass(isGeneralPricingActive)}
                    >
                      <span>{common.nav.pricing}</span>
                      <ArrowRight className="w-4 h-4 text-[#64748B] dark:text-white/55 shrink-0 rtl:rotate-180" />
                    </a>

                    <a
                      href="/blog"
                      onClick={(e) => navigate('/blog', 'blog', e)}
                      className={mobileLinkClass(publicPage === 'blog' || publicPage === 'article')}
                    >
                      <span>{common.nav.blog}</span>
                      <ArrowRight className="w-4 h-4 text-[#64748B] dark:text-white/55 shrink-0 rtl:rotate-180" />
                    </a>

                    <a
                      href="/contacto"
                      onClick={(e) => navigate('/contacto', 'contact', e)}
                      className={mobileLinkClass(publicPage === 'contact')}
                    >
                      <span>{common.nav.contact}</span>
                      <ArrowRight className="w-4 h-4 text-[#64748B] dark:text-white/55 shrink-0 rtl:rotate-180" />
                    </a>
                  </div>
                </div>
              </nav>

              {/* Pinned Bottom Action Dock (compact so scrollable rows stay unobstructed) */}
              <div className="shrink-0 border-t border-[#E5E7EB] dark:border-white/[0.12] bg-[#F5F7F8] dark:bg-[#0B1A2D] px-4 sm:px-6 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] space-y-2">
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
