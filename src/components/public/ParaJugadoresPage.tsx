import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Bot,
  Check,
  ChevronRight,
  Link2,
  Smartphone,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useApp, PublicPage } from '../../context/AppContext';
import { usePublicLanguage } from '../../context/PublicLanguageContext';
import { getCorporateCommon, getHomeLocalized, getSolutionsCopy } from '../../locales/corporate';
import {
  CorporateContainer,
  CorporateEyebrow,
  navigateCorporateRoute,
} from './corporate/CorporatePrimitives';
import { FeaturesRevealBlock, usePrefersReducedMotion } from './FeaturesView';
import padelPlayerHeroImg from '../../assets/images/padel_player_action_natural_1797131399139.jpg';

interface ParaJugadoresPageProps {
  onBack?: () => void;
  onOpenDemo: () => void;
  onOpenRegister?: () => void;
}

function splitPlayerHeadlineLines(title: string): string[] {
  const normalized = title.trim().replace(/\s+([^\s,،]+[,،])/g, '\u00A0$1');
  if (!normalized) return [''];
  const commaMatch = normalized.match(/^(.+?[,،])\s+(.+)$/);
  if (commaMatch) {
    return [commaMatch[1], commaMatch[2]];
  }
  const words = normalized.split(/\s+/);
  if (words.length >= 4) {
    const mid = Math.ceil(words.length / 2);
    return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
  }
  return [normalized];
}

const PlayerFirstSectionReveal: React.FC<{
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  reducedMotion?: boolean;
}> = ({ children, className = '', delayMs = 0, reducedMotion = false }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<boolean>(() => {
    if (reducedMotion || typeof window === 'undefined') return true;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
    return !('IntersectionObserver' in window);
  });

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return;
    }
    if (visible || typeof window === 'undefined') return;
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.04, rootMargin: '0px 0px -16px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [visible, reducedMotion]);

  const show = reducedMotion || visible;

  return (
    <div
      ref={ref}
      style={!reducedMotion && delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`transition-[opacity,transform] duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      } ${className}`}
    >
      {children}
    </div>
  );
};

export function ParaJugadoresPage({
  onBack: _onBack,
  onOpenDemo,
  onOpenRegister: _onOpenRegister,
}: ParaJugadoresPageProps) {
  const { setCurrentView, setPublicPage } = useApp();
  const { publicLanguage: language } = usePublicLanguage();
  const common = getCorporateCommon(language);
  const p = getSolutionsCopy(language).playerAppSection;
  const ex = getHomeLocalized(language).extras;
  const reducedMotion = usePrefersReducedMotion();
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [heroEntered, setHeroEntered] = useState<boolean>(() => reducedMotion);
  const [heroPassed, setHeroPassed] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const mediaLayerRef = useRef<HTMLDivElement>(null);
  const veilDynamicRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);

  void _onBack;
  void _onOpenRegister;

  useEffect(() => {
    if (reducedMotion) {
      setHeroEntered(true);
      return;
    }
    let raf1 = 0;
    let raf2 = 0;
    setHeroEntered(false);
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setHeroEntered(true);
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rafId = 0;

    const applyHeroScroll = () => {
      rafId = 0;
      const heroEl = heroRef.current;
      const scrollY = window.scrollY || 0;

      if (!heroEl) {
        setHeroPassed(scrollY > 140);
        return;
      }

      const rect = heroEl.getBoundingClientRect();
      const heroHeight = Math.max(rect.height, 360);
      const progress = Math.max(0, Math.min(1, scrollY / (heroHeight * 0.85)));

      if (mediaLayerRef.current) {
        if (reducedMotion) {
          mediaLayerRef.current.style.transform = '';
        } else {
          const translateY = (progress * 24).toFixed(1);
          const scale = (1 + progress * 0.025).toFixed(4);
          mediaLayerRef.current.style.transform = `translate3d(0, ${translateY}px, 0) scale(${scale})`;
        }
      }

      if (veilDynamicRef.current) {
        veilDynamicRef.current.style.opacity = reducedMotion ? '0' : (progress * 0.45).toFixed(3);
      }

      if (scrollCueRef.current) {
        scrollCueRef.current.style.opacity = reducedMotion
          ? scrollY > 120
            ? '0'
            : '1'
          : Math.max(0, 1 - progress * 2.5).toFixed(3);
      }

      setHeroPassed(scrollY > 120 || rect.bottom < window.innerHeight * 0.65);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyHeroScroll);
      }
    };

    applyHeroScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = p.pageTitle;
    }
  }, [p.pageTitle]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let reachedCapacidades = false;

    const dispatchActiveSection = (section: 'overview' | 'capacidades') => {
      window.dispatchEvent(
        new CustomEvent('setmio:player-section-active', { detail: { section } })
      );
    };

    const syncActiveSection = (isInitialMount = false) => {
      const capEl = document.getElementById('capacidades');
      if (!capEl) {
        dispatchActiveSection('overview');
        return;
      }
      const rect = capEl.getBoundingClientRect();
      const threshold = Math.min(260, window.innerHeight * 0.45);
      if (rect.top <= threshold) {
        reachedCapacidades = true;
        dispatchActiveSection('capacidades');
        return;
      }
      if (isInitialMount && window.location.hash === '#capacidades') {
        dispatchActiveSection('capacidades');
        return;
      }
      if (window.location.hash === '#capacidades' && !reachedCapacidades) {
        return;
      }
      dispatchActiveSection('overview');
    };

    if (window.location.hash === '#capacidades') {
      dispatchActiveSection('capacidades');
      window.setTimeout(() => {
        document.getElementById('capacidades')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      syncActiveSection(true);
    }

    const handleScroll = () => syncActiveSection(false);
    const handleHashChange = () => {
      reachedCapacidades = false;
      if (window.location.hash === '#capacidades') {
        dispatchActiveSection('capacidades');
      } else {
        syncActiveSection(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const navigate = (path: string, page: PublicPage) => {
    navigateCorporateRoute(path, page, setPublicPage);
  };

  const handleOpenPlayerPortal = () => {
    setCurrentView('player');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const pillarIcons = [TrendingUp, Users, Bot, Link2];

  const revealClass = (visible: boolean) =>
    `transition-[opacity,transform] duration-[560ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
      visible || reducedMotion ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
    }`;

  const playerHeadlineLines = splitPlayerHeadlineLines(p.title);

  return (
    <div className="bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white transition-colors duration-200 overflow-x-clip">
      {/* 1. HERO FULL-BLEED SETMIO PLAYER — SANGRE COMPLETA, ESCALA SUAVE + PARALLAX LEVE + VELOS LOCALES */}
      <section
        ref={heroRef}
        className="relative isolate overflow-hidden bg-[#0B1A2D] text-white min-h-[calc(100svh-4rem)] flex flex-col justify-between border-b border-white/[0.12]"
      >
        {/* Foto de acción natural a sangre completa con settle y parallax leve */}
        <div
          ref={mediaLayerRef}
          className="absolute inset-0 -z-20 pointer-events-none overflow-hidden will-change-transform motion-reduce:transform-none bg-[linear-gradient(145deg,#0B1A2D_0%,#0B1A2D_60%,rgba(139,92,246,0.35)_100%)]"
        >
          {!heroImgFailed && (
            <img
              src={padelPlayerHeroImg}
              alt={p.mediaAlt}
              fetchPriority="high"
              decoding="sync"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className={`w-full h-full object-cover object-[50%_20%] sm:object-[52%_24%] ${
                heroEntered && !reducedMotion ? 'animate-hero-media-settle' : ''
              }`}
            />
          )}
        </div>

        {/* Velos degradados de contraste (#0B1A2D + matiz violeta #8B5CF6 en claro y oscuro) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 pointer-events-none bg-[linear-gradient(0deg,rgba(11,26,45,0.98)_0%,rgba(11,26,45,0.92)_38%,rgba(11,26,45,0.80)_58%,rgba(11,26,45,0.42)_78%,rgba(11,26,45,0.18)_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 pointer-events-none bg-[linear-gradient(14deg,rgba(11,26,45,0.30)_0%,rgba(139,92,246,0.44)_36%,rgba(139,92,246,0.16)_60%,rgba(139,92,246,0)_82%)]"
        />
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-0 -z-10 pointer-events-none bg-[linear-gradient(90deg,rgba(11,26,45,0.82)_0%,rgba(11,26,45,0.46)_52%,rgba(11,26,45,0.14)_100%)]"
        />
        <div
          ref={veilDynamicRef}
          aria-hidden="true"
          className="absolute inset-0 -z-10 pointer-events-none bg-[#0B1A2D] opacity-0"
        />

        {/* Migas con velo superior adaptado a claro y oscuro */}
        <div className="relative z-10 w-full bg-[linear-gradient(180deg,rgba(255,255,255,0.97)_0%,rgba(255,255,255,0.88)_54%,rgba(255,255,255,0)_100%)] dark:bg-[linear-gradient(180deg,rgba(11,26,45,0.96)_0%,rgba(11,26,45,0.82)_54%,rgba(11,26,45,0)_100%)] pt-3 pb-12 sm:pt-4 sm:pb-14">
          <CorporateContainer>
            <nav
              aria-label={common.breadcrumbs.ariaLabel}
              className="flex items-center gap-1.5 text-xs whitespace-nowrap min-w-0"
            >
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/', 'home');
                }}
                className="inline-flex min-h-[44px] sm:min-h-0 items-center font-medium text-[#0B1A2D]/75 dark:text-white/80 hover:text-[#0B1A2D] dark:hover:text-white transition-colors cursor-pointer shrink-0"
              >
                {common.breadcrumbs.home}
              </a>
              <ChevronRight
                className="w-3.5 h-3.5 text-[#0B1A2D]/55 dark:text-white/55 shrink-0 rtl:rotate-180"
                aria-hidden="true"
              />
              <span className="font-semibold text-[#0B1A2D] dark:text-white">
                {p.breadcrumb}
              </span>
            </nav>
          </CorporateContainer>
        </div>

        {/* Contenido principal abajo: SETMIO PLAYER, título por líneas escalonado, subtítulo, CTAs y DESLIZA */}
        <div className="relative z-10 w-full pt-8 pb-[calc(clamp(5.25rem,11svh,6.5rem)+env(safe-area-inset-bottom))] lg:pb-10">
          <CorporateContainer>
            <div className="max-w-2xl space-y-4 sm:space-y-5 text-start">
              <div
                style={reducedMotion ? undefined : { transitionDelay: '0ms' }}
                className={revealClass(heroEntered)}
              >
                <CorporateEyebrow accent="violet" className="!text-white/95">
                  {p.eyebrow}
                </CorporateEyebrow>
              </div>

              <h1 className="text-[30px] sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-white leading-[1.06] font-display">
                {playerHeadlineLines.map((line, idx) => (
                  <span
                    key={`${line}-${idx}`}
                    style={
                      reducedMotion ? undefined : { transitionDelay: `${70 + idx * 80}ms` }
                    }
                    className={`block transition-[opacity,transform] duration-[640ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
                      heroEntered || reducedMotion
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-0 translate-y-[20px]'
                    }`}
                  >
                    {line}
                  </span>
                ))}
              </h1>

              <p
                style={reducedMotion ? undefined : { transitionDelay: '220ms' }}
                className={`text-sm sm:text-base lg:text-[17px] text-white/90 leading-relaxed max-w-xl ${revealClass(
                  heroEntered
                )}`}
              >
                {p.subtitle}
              </p>

              <div
                style={reducedMotion ? undefined : { transitionDelay: '300ms' }}
                className={`flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1 ${revealClass(
                  heroEntered
                )}`}
              >
                <button
                  type="button"
                  onClick={handleOpenPlayerPortal}
                  className="inline-flex w-full sm:w-auto min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-[#8B5CF6] bg-[#8B5CF6] hover:bg-[#8B5CF6]/90 text-white font-semibold text-sm px-6 py-3 shadow-lg shadow-[#8B5CF6]/25 transition-[transform,background-color,box-shadow] duration-200 ease-out md:hover:-translate-y-[1px] motion-reduce:transition-none motion-reduce:hover:translate-y-0 cursor-pointer active:scale-[0.98] whitespace-nowrap"
                >
                  <Smartphone className="w-4 h-4 shrink-0" />
                  <span>{p.primaryCta}</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenDemo}
                  className="inline-flex w-full sm:w-auto min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-white bg-transparent hover:bg-white/15 text-white font-semibold text-sm px-6 py-3 transition-colors duration-200 motion-reduce:transition-none cursor-pointer active:scale-[0.98] whitespace-nowrap"
                >
                  <span>{p.secondaryCta}</span>
                </button>
              </div>
            </div>

            <div
              ref={scrollCueRef}
              className={`mt-6 sm:mt-8 lg:mt-9 flex justify-center ${
                heroPassed ? 'pointer-events-none' : ''
              }`}
            >
              <button
                type="button"
                tabIndex={heroPassed ? -1 : 0}
                onClick={() => {
                  document.getElementById('capacidades')?.scrollIntoView({
                    behavior: reducedMotion ? 'auto' : 'smooth',
                    block: 'start',
                  });
                }}
                style={reducedMotion ? undefined : { transitionDelay: '380ms' }}
                className={`group inline-flex min-w-[44px] min-h-[44px] px-2 py-1 flex-col items-center justify-center gap-1.5 text-white hover:text-white focus-visible:text-white transition-[opacity,transform,color] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 cursor-pointer focus-visible:outline-none ${
                  heroEntered || reducedMotion
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-[12px]'
                }`}
                aria-label={ex.scrollDownAria}
              >
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] drop-shadow-[0_1px_4px_rgba(11,26,45,0.85)]">
                  {ex.scrollDownLabel}
                </span>
                <span className="w-10 h-10 rounded-full border border-white/65 bg-[#0B1A2D]/80 text-white shadow-[0_4px_14px_rgba(11,26,45,0.55)] backdrop-blur-sm flex items-center justify-center transition-[transform,background-color,border-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:bg-[#8B5CF6]/30 group-focus-visible:bg-[#8B5CF6]/30 group-hover:border-[#8B5CF6] group-focus-visible:border-[#8B5CF6] group-hover:scale-105 group-focus-visible:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-visible:scale-100">
                  <ArrowDown
                    className={`w-4 h-4 ${
                      heroEntered && !reducedMotion ? 'animate-hero-scroll-arrow' : ''
                    } motion-reduce:animate-none`}
                  />
                </span>
              </button>
            </div>
          </CorporateContainer>
        </div>
      </section>

      {/* 2. PRIMERA SECCIÓN CON MOTION PREMIUM EN TARJETAS — 4 CORE PILLARS */}
      <section
        id="capacidades"
        className="scroll-mt-24 py-10 sm:py-16 bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_3%,#0B1A2D)] border-b border-[#E5E7EB] dark:border-white/[0.12]"
      >
        <CorporateContainer className="space-y-8 text-start">
          <PlayerFirstSectionReveal reducedMotion={reducedMotion}>
            <div className="max-w-2xl space-y-2.5">
              <CorporateEyebrow accent="lime">{p.pillarsEyebrow}</CorporateEyebrow>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1A2D] dark:text-white font-display">
                {p.pillarsTitle}
              </h2>
            </div>
          </PlayerFirstSectionReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 items-stretch">
            {p.pillars.map((pillar, idx) => {
              const Icon = pillarIcons[idx % pillarIcons.length];
              return (
                <PlayerFirstSectionReveal
                  key={pillar.number}
                  delayMs={idx * 70}
                  reducedMotion={reducedMotion}
                  className="flex"
                >
                  <article className="w-full p-6 sm:p-7 rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#0B1A2D]/5 dark:hover:shadow-[0_16px_38px_rgba(3,9,20,0.52)] motion-reduce:transform-none motion-reduce:transition-none space-y-4 min-w-0">
                    <div className="flex items-center justify-between gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-white/[0.12] text-[#B7F229] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-mono text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                        {pillar.number}
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-bold text-[#0B1A2D] dark:text-white font-display leading-snug">
                      {pillar.title}
                    </h3>

                    <p className="text-sm text-[#64748B] dark:text-slate-200 leading-relaxed">
                      {pillar.desc}
                    </p>

                    <ul className="space-y-2 pt-3 border-t border-[#E5E7EB] dark:border-white/[0.15] text-xs text-[#0B1A2D]/85 dark:text-slate-200">
                      {pillar.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2 leading-relaxed">
                          <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                </PlayerFirstSectionReveal>
              );
            })}
          </div>
        </CorporateContainer>
      </section>

      {/* 3. CIERRE COMPACTO PLAYER — ANTES DEL BLOQUE PRO */}
      <section className="pt-10 sm:pt-14 pb-3 sm:pb-4">
        <CorporateContainer>
          <FeaturesRevealBlock reducedMotion={reducedMotion}>
            <div className="rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#8B5CF6_16%,color-mix(in_srgb,#FFFFFF_10%,#0B1A2D))] border border-[#E5E7EB] dark:border-[#8B5CF6]/55 dark:shadow-[0_20px_50px_rgba(3,9,20,0.56)] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 text-start">
              <div className="space-y-2 max-w-xl min-w-0">
                <CorporateEyebrow accent="violet">{p.eyebrow}</CorporateEyebrow>
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0B1A2D] dark:text-white font-display leading-snug">
                  {p.closingTitle}
                </h2>
                <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-200 leading-relaxed">
                  {p.closingSubtitle}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 shrink-0">
                <a
                  href="/registro/paso-1?track=player"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/registro/paso-1?track=player', 'register_step_1');
                  }}
                  className="inline-flex w-full sm:w-auto min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-[#8B5CF6] bg-[#8B5CF6] hover:bg-[#8B5CF6]/90 text-white font-semibold text-sm px-6 py-2.5 shadow-sm shadow-[#8B5CF6]/20 transition-[transform,background-color] duration-200 ease-out md:hover:-translate-y-[1px] motion-reduce:transition-none motion-reduce:hover:translate-y-0 cursor-pointer active:scale-[0.98] whitespace-nowrap"
                >
                  <span>{p.closingPrimaryCta}</span>
                  <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                </a>

                <button
                  type="button"
                  onClick={() => {
                    window.dispatchEvent(
                      new CustomEvent('setmio:open-corporate-ai', {
                        detail: { context: 'player' },
                      })
                    );
                  }}
                  className="inline-flex w-full sm:w-auto min-h-[44px] items-center justify-center gap-2 rounded-full border-[1.5px] border-[#0B1A2D] dark:border-white bg-white dark:bg-transparent hover:bg-[#0B1A2D]/5 dark:hover:bg-white/10 text-[#0B1A2D] dark:text-white font-semibold text-sm px-5 py-2.5 transition-colors duration-200 motion-reduce:transition-none cursor-pointer active:scale-[0.98] whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4 text-[#8B5CF6] dark:text-[#B7F229] shrink-0" />
                  <span>{p.closingSecondaryCta}</span>
                </button>
              </div>
            </div>
          </FeaturesRevealBlock>
        </CorporateContainer>
      </section>

      {/* 4. DISCREET CLUB CALLOUT (SECONDARY CROSS-SELL) */}
      <section className="pt-3 sm:pt-4 pb-10 sm:pb-14">
        <CorporateContainer>
          <FeaturesRevealBlock reducedMotion={reducedMotion}>
            <div className="rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-start">
              <div className="space-y-1 min-w-0">
                <div className="text-sm font-bold text-[#0B1A2D] dark:text-white font-display">
                  {p.calloutTitle}
                </div>
                <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-200 leading-relaxed">
                  {p.calloutDesc}
                </p>
              </div>
              <a
                href="/soluciones/clubes"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/soluciones/clubes', 'solution_clubs');
                }}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border-[1.5px] border-[#0B1A2D] dark:border-white bg-transparent hover:bg-[#0B1A2D]/5 dark:hover:bg-white/10 text-[#0B1A2D] dark:text-white font-semibold text-xs sm:text-sm px-5 py-2.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                <span>{p.calloutCta}</span>
                <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
              </a>
            </div>
          </FeaturesRevealBlock>
        </CorporateContainer>
      </section>
    </div>
  );
}

export default ParaJugadoresPage;

