import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Calendar,
  Check,
  ChevronRight,
  Link2,
  Smartphone,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useApp, PublicPage } from '../../context/AppContext';
import { getCorporateCommon, getHomeLocalized, getSolutionsCopy } from '../../locales/corporate';
import {
  CorporateContainer,
  CorporateEyebrow,
  navigateCorporateRoute,
} from './corporate/CorporatePrimitives';
import { usePrefersReducedMotion } from './FeaturesView';
import padelPlayerHeroImg from '../../assets/images/padel_player_action_natural_1797131399139.jpg';

interface ParaJugadoresPageProps {
  onBack?: () => void;
  onOpenDemo: () => void;
  onOpenRegister?: () => void;
}

export function ParaJugadoresPage({
  onBack: _onBack,
  onOpenDemo,
  onOpenRegister: _onOpenRegister,
}: ParaJugadoresPageProps) {
  const { setCurrentView, setPublicPage, language } = useApp();
  const common = getCorporateCommon(language);
  const p = getSolutionsCopy(language).playerAppSection;
  const homeLoc = getHomeLocalized(language);
  const playerMockup = homeLoc.playerSection.mockup;
  const reducedMotion = usePrefersReducedMotion();
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [heroEntered, setHeroEntered] = useState<boolean>(() => reducedMotion);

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

  const levelParts = playerMockup.levelLabel.trim().split(/\s+/);
  const levelLabelText = levelParts[0] || 'Nivel';
  const levelValueText = levelParts.slice(1).join(' ') || '4,15';

  const revealClass = (visible: boolean) =>
    `transition-[opacity,transform] duration-[560ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
      visible || reducedMotion ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
    }`;

  return (
    <div className="bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white transition-colors duration-200 overflow-x-clip">
      {/* 1. HERO FULL-BLEED SETMIO PLAYER — FOTO ACCIÓN NATURAL, VELO SUPERIOR BLANCO MIGAS, DEGRADADO NAVY-VIOLETA >=70% Y MINI TARJETA SOLAPADA */}
      <section className="relative isolate overflow-hidden bg-[#0B1A2D] text-white min-h-[78svh] sm:min-h-[calc(100svh-5.25rem)] lg:min-h-[calc(100svh-5rem)] flex flex-col justify-between">
        {/* Foto de acción natural (sin posado, sin botón flotante) */}
        <div className="absolute inset-0 -z-20 pointer-events-none bg-[linear-gradient(145deg,#0B1A2D_0%,#132945_55%,#2D1F5E_100%)]">
          {!heroImgFailed && (
            <img
              src={padelPlayerHeroImg}
              alt={p.mediaAlt}
              fetchPriority="high"
              decoding="sync"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover object-[50%_20%] sm:object-[52%_24%]"
            />
          )}
        </div>

        {/* Velo degradado inferior: azul profundo #0B1A2D a violeta #8B5CF6 (>= 70% opacidad en zona de texto) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 pointer-events-none bg-[linear-gradient(0deg,rgba(11,26,45,0.95)_0%,rgba(11,26,45,0.86)_30%,rgba(11,26,45,0.72)_52%,rgba(11,26,45,0.18)_76%,rgba(11,26,45,0)_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 pointer-events-none bg-[linear-gradient(14deg,rgba(11,26,45,0.28)_0%,rgba(139,92,246,0.44)_36%,rgba(139,92,246,0.16)_60%,rgba(139,92,246,0)_82%)]"
        />
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-0 -z-10 pointer-events-none bg-[linear-gradient(90deg,rgba(11,26,45,0.74)_0%,rgba(11,26,45,0.34)_52%,rgba(11,26,45,0.10)_100%)]"
        />

        {/* Migas con velo superior blanco (y adaptación dark en modo oscuro) */}
        <div className="relative z-10 w-full bg-[linear-gradient(180deg,rgba(255,255,255,0.96)_0%,rgba(255,255,255,0.84)_54%,rgba(255,255,255,0)_100%)] dark:bg-[linear-gradient(180deg,rgba(11,26,45,0.94)_0%,rgba(11,26,45,0.78)_54%,rgba(11,26,45,0)_100%)] pt-3 pb-10 sm:pt-4 sm:pb-12">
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
                className="inline-flex min-h-[44px] sm:min-h-0 items-center font-medium text-[#64748B] dark:text-white/75 hover:text-[#0B1A2D] dark:hover:text-white transition-colors cursor-pointer shrink-0"
              >
                {common.breadcrumbs.home}
              </a>
              <ChevronRight
                className="w-3.5 h-3.5 text-[#64748B]/75 dark:text-white/50 shrink-0 rtl:rotate-180"
                aria-hidden="true"
              />
              <span className="font-semibold text-[#0B1A2D] dark:text-white">
                {p.breadcrumb}
              </span>
            </nav>
          </CorporateContainer>
        </div>

        {/* Contenido principal abajo: eyebrow, título, subtítulo max 2 líneas y CTAs */}
        <div className="relative z-10 w-full pt-10 pb-20 sm:pb-24">
          <CorporateContainer>
            <div className="max-w-2xl space-y-4 sm:space-y-5 text-start">
              <div
                style={reducedMotion ? undefined : { transitionDelay: '0ms' }}
                className={revealClass(heroEntered)}
              >
                <CorporateEyebrow accent="violet" className="!text-white/90">
                  {p.eyebrow}
                </CorporateEyebrow>
              </div>

              <h1
                style={reducedMotion ? undefined : { transitionDelay: '70ms' }}
                className={`text-[30px] sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-white leading-[1.06] font-display text-balance ${revealClass(
                  heroEntered
                )}`}
              >
                {p.title}
              </h1>

              <p
                style={reducedMotion ? undefined : { transitionDelay: '140ms' }}
                className={`text-sm sm:text-base lg:text-[17px] text-white/90 leading-relaxed max-w-xl sm:line-clamp-2 ${revealClass(
                  heroEntered
                )}`}
              >
                {p.subtitle}
              </p>

              <div
                style={reducedMotion ? undefined : { transitionDelay: '210ms' }}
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
          </CorporateContainer>
        </div>
      </section>

      {/* Mini tarjeta Nivel, Racha y Próximo partido solapada sobre el borde inferior del hero */}
      <div className="relative z-20 bg-[#F5F7F8] dark:bg-white/[0.03]">
        <CorporateContainer>
          <div
            style={reducedMotion ? undefined : { transitionDelay: '280ms' }}
            className={`-mt-12 sm:-mt-14 ${revealClass(heroEntered)}`}
          >
            <div className="rounded-2xl bg-white dark:bg-[#0B1A2D] border border-[#E5E7EB] dark:border-white/[0.16] shadow-xl shadow-[#0B1A2D]/12 dark:shadow-[0_18px_40px_rgba(0,0,0,0.45)] p-4 sm:p-5 grid grid-cols-1 min-[480px]:grid-cols-3 gap-3.5 sm:gap-0 min-[480px]:divide-x rtl:min-[480px]:divide-x-reverse divide-y min-[480px]:divide-y-0 divide-[#E5E7EB] dark:divide-white/[0.12]">
              <div className="min-[480px]:pe-5 flex items-center justify-between min-[480px]:block gap-2">
                <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#64748B] dark:text-white/65">
                  {levelLabelText}
                </div>
                <div className="min-[480px]:mt-1 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#8B5CF6] shrink-0" aria-hidden="true" />
                  <span className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-[#0B1A2D] dark:text-white leading-none">
                    {levelValueText}
                  </span>
                </div>
              </div>

              <div className="pt-3.5 min-[480px]:pt-0 min-[480px]:px-5 flex items-center justify-between min-[480px]:block gap-2">
                <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#64748B] dark:text-white/65">
                  {playerMockup.streakLabel}
                </div>
                <div className="min-[480px]:mt-1 flex items-center gap-1.5 text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-[#8B5CF6] leading-none">
                  <TrendingUp className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{playerMockup.streakValue}</span>
                </div>
              </div>

              <div className="pt-3.5 min-[480px]:pt-0 min-[480px]:ps-5 flex items-center justify-between min-[480px]:block gap-2">
                <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#64748B] dark:text-white/65">
                  {playerMockup.nextMatchLabel}
                </div>
                <div className="min-[480px]:mt-1 flex items-center gap-2 text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white leading-snug">
                  <Calendar className="w-4 h-4 text-[#8B5CF6] shrink-0" aria-hidden="true" />
                  <span className="tabular-nums">{playerMockup.nextMatchDate}</span>
                </div>
              </div>
            </div>
          </div>
        </CorporateContainer>
      </div>

      {/* 2. 4 CORE PILLARS */}
      <section
        id="capacidades"
        className="scroll-mt-24 py-10 sm:py-16 bg-[#F5F7F8] dark:bg-white/[0.03] border-b border-slate-200/80 dark:border-white/[0.10]"
      >
        <CorporateContainer className="space-y-8 text-start">
          <div className="max-w-2xl space-y-2.5">
            <CorporateEyebrow accent="lime">{p.pillarsEyebrow}</CorporateEyebrow>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1A2D] dark:text-white font-display">
              {p.pillarsTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 items-stretch">
            {p.pillars.map((pillar, idx) => {
              const Icon = pillarIcons[idx % pillarIcons.length];
              return (
                <article
                  key={pillar.number}
                  className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-white/[0.04] border border-slate-200/90 dark:border-white/[0.10] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/50 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#0B1A2D]/5 dark:hover:shadow-black/25 motion-reduce:transform-none motion-reduce:transition-none space-y-4 min-w-0"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-white/[0.08] text-[#B7F229] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                      {pillar.number}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-bold text-[#0B1A2D] dark:text-white font-display leading-snug">
                    {pillar.title}
                  </h3>

                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {pillar.desc}
                  </p>

                  <ul className="space-y-2 pt-3 border-t border-slate-100 dark:border-white/[0.10] text-xs text-slate-700 dark:text-slate-300">
                    {pillar.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2 leading-relaxed">
                        <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </CorporateContainer>
      </section>

      {/* 3. DISCREET CLUB CALLOUT */}
      <section className="py-10 sm:py-14">
        <CorporateContainer>
          <div className="rounded-2xl bg-[#F5F7F8] dark:bg-white/[0.04] border border-[#E5E7EB] dark:border-white/[0.10] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-start">
            <div className="space-y-1 min-w-0">
              <div className="text-sm font-bold text-[#0B1A2D] dark:text-white font-display">
                {p.calloutTitle}
              </div>
              <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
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
        </CorporateContainer>
      </section>
    </div>
  );
}

export default ParaJugadoresPage;

