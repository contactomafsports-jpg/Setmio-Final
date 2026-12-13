import React, { useEffect } from 'react';
import {
  ArrowRight,
  Bot,
  Check,
  ChevronRight,
  Link2,
  Smartphone,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useApp, PublicPage } from '../../context/AppContext';
import { getCorporateCommon, getSolutionsCopy } from '../../locales/corporate';
import {
  CorporateContainer,
  CorporateEyebrow,
  CorporateMediaFrame,
  CorporatePrimaryButton,
  CorporateSecondaryButton,
  navigateCorporateRoute,
} from './corporate/CorporatePrimitives';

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

  void _onBack;
  void _onOpenRegister;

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

  return (
    <div className="bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white transition-colors duration-200 overflow-x-clip">
      {/* 1. COMPACT HERO & SINGLE-LINE BREADCRUMB */}
      <section className="border-b border-slate-200/80 dark:border-white/[0.10] py-7 sm:py-11">
        <CorporateContainer className="space-y-6 sm:space-y-8">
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
              className="inline-flex min-h-[44px] sm:min-h-0 items-center font-medium text-[#64748B] dark:text-white/70 hover:text-[#0B1A2D] dark:hover:text-white transition-colors cursor-pointer shrink-0"
            >
              {common.breadcrumbs.home}
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/70 dark:text-white/45 shrink-0 rtl:rotate-180" aria-hidden="true" />
            <span className="font-semibold text-[#0B1A2D] dark:text-white">
              {p.breadcrumb}
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center animate-float-in">
            <div className="lg:col-span-6 space-y-5 min-w-0 text-start">
              <CorporateEyebrow accent="violet">
                {p.eyebrow}
              </CorporateEyebrow>

              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.08] font-display text-balance">
                {p.title}
              </h1>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {p.subtitle}
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                <CorporatePrimaryButton
                  onClick={handleOpenPlayerPortal}
                  icon={<Smartphone className="w-4 h-4 shrink-0" />}
                >
                  {p.primaryCta}
                </CorporatePrimaryButton>

                <CorporateSecondaryButton onClick={onOpenDemo}>
                  {p.secondaryCta}
                </CorporateSecondaryButton>
              </div>
            </div>

            <div className="lg:col-span-6 min-w-0">
              <CorporateMediaFrame
                src="/media/para-jugadores.jpg"
                alt={p.mediaAlt}
                aspectClass="aspect-[4/3]"
                fallbackLabel={p.mediaFallback}
              />
            </div>
          </div>
        </CorporateContainer>
      </section>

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

