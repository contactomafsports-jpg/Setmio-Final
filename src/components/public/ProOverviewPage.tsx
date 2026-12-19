import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Building2,
  ChevronRight,
  Cpu,
  Globe,
  Instagram,
  Layers,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tag,
  Users,
} from 'lucide-react';
import { PublicPage, useApp } from '../../context/AppContext';
import { usePublicLanguage } from '../../context/PublicLanguageContext';
import {
  getCorporateCommon,
  getHomeLocalized,
  getProOverviewCopy,
} from '../../locales/corporate';
import {
  CorporateContainer,
  CorporateDirectAttentionBand,
  CorporateEyebrow,
  navigateCorporateRoute,
} from './corporate/CorporatePrimitives';
import { SetmioLogo } from '../common/SetmioLogo';
import { FeaturesRevealBlock, usePrefersReducedMotion } from './FeaturesView';

interface ProOverviewPageProps {
  onBack?: () => void;
  onOpenDemo?: () => void;
  onOpenRegister?: () => void;
}

const PRO_BTN_PRIMARY =
  'inline-flex w-full sm:w-auto max-w-full min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-[#B7F229] bg-[#B7F229] hover:bg-[#B7F229]/90 text-[#0B1A2D] font-semibold text-sm px-6 py-[13px] transition-[transform,box-shadow,background-color] duration-200 ease-out md:hover:-translate-y-[1px] md:hover:shadow-[0_10px_24px_rgba(11,26,45,0.18)] dark:md:hover:shadow-[0_10px_24px_rgba(183,242,41,0.22)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-none cursor-pointer active:scale-[0.98] whitespace-nowrap text-center leading-snug';

const PRO_BTN_SECONDARY_ON_DARK =
  'inline-flex w-full sm:w-auto max-w-full min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-white bg-transparent hover:bg-white/15 text-white font-semibold text-sm px-6 py-[13px] transition-colors duration-200 motion-reduce:transition-none cursor-pointer active:scale-[0.98] whitespace-nowrap text-center leading-snug';

function splitProHeadlineLines(title: string): string[] {
  const normalized = title.trim().replace(/\s+([^\s,،]+[,،])/g, '\u00A0$1');
  if (!normalized) return [''];

  const commaMatch = normalized.match(/^(.+?[,،])\s+(.+)$/);
  if (commaMatch) {
    const line1 = commaMatch[1];
    const rest = commaMatch[2].trim();
    const clauseBreak = rest.match(
      /^(.+?)\s+((?:en|nunha|on|numa|dans|auf|su|في)\s+.+)$/i
    );
    if (clauseBreak && clauseBreak[1].trim().split(/\s+/).length >= 2) {
      return [line1, clauseBreak[1].trim(), clauseBreak[2].trim()];
    }
    const restWords = rest.split(/\s+/);
    if (restWords.length >= 6) {
      return [line1, restWords.slice(0, 3).join(' '), restWords.slice(3).join(' ')];
    }
    return [line1, rest];
  }

  const words = normalized.split(/\s+/);
  if (words.length >= 4) {
    const mid = Math.ceil(words.length / 2);
    return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
  }
  return [normalized];
}

const ProPlatformReveal: React.FC<{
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

export function ProOverviewPage({
  onBack: _onBack,
  onOpenDemo: _onOpenDemo,
  onOpenRegister: _onOpenRegister,
}: ProOverviewPageProps) {
  const { setPublicPage } = useApp();
  const { publicLanguage: language } = usePublicLanguage();
  const reducedMotion = usePrefersReducedMotion();
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [heroEntered, setHeroEntered] = useState<boolean>(() => reducedMotion);
  const [heroPassed, setHeroPassed] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const mediaLayerRef = useRef<HTMLDivElement>(null);
  const veilDynamicRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);

  void _onBack;
  void _onOpenDemo;
  void _onOpenRegister;

  const common = getCorporateCommon(language);
  const copy = getProOverviewCopy(language);
  const homeLoc = getHomeLocalized(language);
  const platformCopy = homeLoc.platformSection;
  const ex = homeLoc.extras;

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
      document.title = common.pageTitles.pro;
    }
  }, [common.pageTitles.pro]);

  const navigate = (path: string, page: PublicPage, e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    navigateCorporateRoute(path, page, setPublicPage);
  };

  const revealClass = (visible: boolean) =>
    `transition-[opacity,transform] duration-[560ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
      visible || reducedMotion ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
    }`;

  const renderChannelIcon = (id: 'web' | 'whatsapp' | 'instagram' | 'facebook') => {
    switch (id) {
      case 'whatsapp':
        return <MessageCircle className="w-3.5 h-3.5" />;
      case 'instagram':
        return <Instagram className="w-3.5 h-3.5" />;
      case 'facebook':
        return <Users className="w-3.5 h-3.5" />;
      case 'web':
      default:
        return <Globe className="w-3.5 h-3.5" />;
    }
  };

  const heroTitleLines = splitProHeadlineLines(copy.heroTitle);

  return (
    <div className="bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white transition-colors duration-200 overflow-x-clip">
      {/* 1. HERO FULL-BLEED SETMIO PRO — MISMO ESQUELETO, FOTO ESCALADA SUAVE + PARALLAX LEVE + SALTO CONTROLADO SOBRE VELO OSCURO */}
      <section
        ref={heroRef}
        className="relative isolate overflow-hidden bg-[#0B1A2D] text-white min-h-[calc(100svh-4rem)] flex flex-col justify-between border-b border-white/[0.12]"
      >
        {/* Foto club premium a sangre completa con settle y parallax leve */}
        <div
          ref={mediaLayerRef}
          className="absolute inset-0 -z-20 pointer-events-none overflow-hidden will-change-transform motion-reduce:transform-none bg-[linear-gradient(145deg,#0B1A2D_0%,#0B1A2D_100%)]"
        >
          {!heroImgFailed && (
            <img
              src="/media/setmio-pro-fondo.jpg"
              alt={copy.heroImageAlt}
              fetchPriority="high"
              decoding="sync"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className={`w-full h-full object-cover object-[50%_62%] sm:object-[50%_58%] ${
                heroEntered && !reducedMotion ? 'animate-hero-media-settle' : ''
              }`}
            />
          )}
        </div>

        {/* Velos locales de contraste (#0B1A2D en claro y oscuro) cubriendo zona de texto y cielo bajo titular */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 pointer-events-none bg-[linear-gradient(0deg,rgba(11,26,45,0.98)_0%,rgba(11,26,45,0.92)_38%,rgba(11,26,45,0.82)_60%,rgba(11,26,45,0.48)_80%,rgba(11,26,45,0.22)_100%)]"
        />
        <div
          aria-hidden="true"
          className="hidden md:block absolute inset-0 -z-10 pointer-events-none bg-[linear-gradient(90deg,rgba(11,26,45,0.86)_0%,rgba(11,26,45,0.58)_52%,rgba(11,26,45,0.18)_100%)]"
        />
        <div
          ref={veilDynamicRef}
          aria-hidden="true"
          className="absolute inset-0 -z-10 pointer-events-none bg-[#0B1A2D] opacity-0"
        />

        {/* Migas altas sobre imagen con velo superior adaptado a claro y oscuro */}
        <div className="relative z-10 w-full bg-[linear-gradient(180deg,rgba(255,255,255,0.97)_0%,rgba(255,255,255,0.88)_54%,rgba(255,255,255,0)_100%)] dark:bg-[linear-gradient(180deg,rgba(11,26,45,0.96)_0%,rgba(11,26,45,0.82)_54%,rgba(11,26,45,0)_100%)] pt-3 pb-12 sm:pt-4 sm:pb-14">
          <CorporateContainer>
            <nav
              aria-label={common.breadcrumbs.ariaLabel}
              className="flex items-center gap-1.5 text-xs whitespace-nowrap min-w-0"
            >
              <a
                href="/"
                onClick={(e) => navigate('/', 'home', e)}
                className="inline-flex min-h-[44px] sm:min-h-0 items-center font-medium text-[#0B1A2D]/75 dark:text-white/80 hover:text-[#0B1A2D] dark:hover:text-white transition-colors cursor-pointer shrink-0"
              >
                {common.breadcrumbs.home}
              </a>
              <ChevronRight
                className="w-3.5 h-3.5 text-[#0B1A2D]/55 dark:text-white/55 shrink-0 rtl:rotate-180"
                aria-hidden="true"
              />
              <span className="font-semibold text-[#0B1A2D] dark:text-white">
                {copy.breadcrumbCurrent}
              </span>
            </nav>
          </CorporateContainer>
        </div>

        {/* Contenido principal abajo: SETMIO PRO, título con coma pegada y salto controlado, subtítulo, CTAs y DESLIZA */}
        <div className="relative z-10 w-full pt-8 pb-[calc(clamp(5.25rem,11svh,6.5rem)+env(safe-area-inset-bottom))] lg:pb-10">
          <CorporateContainer>
            <div className="max-w-2xl space-y-4 sm:space-y-5 text-start">
              <div
                style={reducedMotion ? undefined : { transitionDelay: '0ms' }}
                className={revealClass(heroEntered)}
              >
                <CorporateEyebrow accent="lime" className="!text-white/95">
                  {copy.heroEyebrow}
                </CorporateEyebrow>
              </div>

              <h1 className="text-[30px] sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-white leading-[1.06] font-display">
                {heroTitleLines.map((line, idx) => (
                  <span
                    key={`${line}-${idx}`}
                    style={
                      reducedMotion ? undefined : { transitionDelay: `${70 + idx * 75}ms` }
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
                style={reducedMotion ? undefined : { transitionDelay: '260ms' }}
                className={`text-sm sm:text-base lg:text-[17px] text-white/90 leading-relaxed max-w-xl ${revealClass(
                  heroEntered
                )}`}
              >
                {copy.heroSubtitle}
              </p>

              <div
                style={reducedMotion ? undefined : { transitionDelay: '330ms' }}
                className={`flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1 ${revealClass(
                  heroEntered
                )}`}
              >
                <a
                  href="/registro"
                  onClick={(e) => navigate('/registro', 'register_step_1', e)}
                  className={PRO_BTN_PRIMARY}
                >
                  <span>{copy.primaryCta}</span>
                  <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                </a>

                <a
                  href="/funcionalidades"
                  onClick={(e) => navigate('/funcionalidades', 'features', e)}
                  className={PRO_BTN_SECONDARY_ON_DARK}
                >
                  <span>{copy.secondaryCta}</span>
                </a>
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
                  document.getElementById('pro-plataforma')?.scrollIntoView({
                    behavior: reducedMotion ? 'auto' : 'smooth',
                    block: 'start',
                  });
                }}
                style={reducedMotion ? undefined : { transitionDelay: '410ms' }}
                className={`group inline-flex min-w-[44px] min-h-[44px] px-2 py-1 flex-col items-center justify-center gap-1.5 text-white hover:text-[#B7F229] focus-visible:text-[#B7F229] transition-[opacity,transform,color] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 cursor-pointer focus-visible:outline-none ${
                  heroEntered || reducedMotion
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-[12px]'
                }`}
                aria-label={ex.scrollDownAria}
              >
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] drop-shadow-[0_1px_4px_rgba(11,26,45,0.85)]">
                  {ex.scrollDownLabel}
                </span>
                <span className="w-10 h-10 rounded-full border border-white/65 bg-[#0B1A2D]/80 text-white shadow-[0_4px_14px_rgba(11,26,45,0.55)] backdrop-blur-sm flex items-center justify-center transition-[transform,background-color,border-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:bg-[#B7F229]/20 group-focus-visible:bg-[#B7F229]/20 group-hover:border-[#B7F229] group-focus-visible:border-[#B7F229] group-hover:text-[#B7F229] group-focus-visible:text-[#B7F229] group-hover:scale-105 group-focus-visible:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-visible:scale-100">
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

      {/* 2. PRIMERA SECCIÓN CON MOTION PREMIUM EN TARJETAS — Marca blanca, Web pública, Asistente IA omnicanal, App clientes/personal */}
      <section
        id="pro-plataforma"
        className="scroll-mt-16 py-12 sm:py-18 bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_3%,#0B1A2D)] border-b border-[#E5E7EB] dark:border-white/[0.12]"
      >
        <CorporateContainer className="space-y-8 sm:space-y-10">
          <ProPlatformReveal reducedMotion={reducedMotion}>
            <div className="max-w-3xl space-y-2.5 text-start">
              <CorporateEyebrow accent="lime">{copy.platformEyebrow}</CorporateEyebrow>
              <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.12] font-display text-balance">
                {copy.platformTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-200 leading-relaxed max-w-2xl">
                {copy.platformSubtitle}
              </p>
            </div>
          </ProPlatformReveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* 1. Marca blanca + Web pública propia */}
            <ProPlatformReveal reducedMotion={reducedMotion} className="flex">
              <article className="w-full p-6 sm:p-7 rounded-[24px] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] flex flex-col justify-between gap-6">
                <div className="space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-white/[0.12] text-[#B7F229] flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white font-display">
                    {platformCopy.whiteLabel.title}
                  </h3>
                  <p className="text-sm text-[#64748B] dark:text-slate-200 leading-relaxed">
                    {platformCopy.whiteLabel.description}
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="grid grid-cols-1 min-[370px]:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-2xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_14%,#0B1A2D)] border border-white/[0.14] dark:border-white/[0.22] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] text-white space-y-2.5">
                      <div className="text-[10px] font-semibold text-white/75 dark:text-slate-300">
                        {platformCopy.whiteLabel.adminLabel}
                      </div>
                      <div className="h-5 flex items-center">
                        <SetmioLogo variant="horizontal" theme="dark" size="xs" showSubtitle={false} />
                      </div>
                      <div className="space-y-1.5 pt-0.5">
                        <div className="h-2 w-4/5 rounded bg-white/20" />
                        <div className="h-2 w-3/5 rounded bg-[#B7F229]/75" />
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] space-y-2.5">
                      <div className="text-[10px] font-semibold text-[#64748B] dark:text-slate-300">
                        {platformCopy.whiteLabel.clubViewLabel}
                      </div>
                      <div className="flex items-start gap-1.5 min-w-0 min-h-[1.25rem]">
                        <span className="w-4 h-4 rounded-md bg-[#0B1A2D] dark:bg-white text-white dark:text-[#0B1A2D] text-[9px] font-black flex items-center justify-center shrink-0 mt-0.5">
                          T
                        </span>
                        <span className="text-[11px] font-bold text-[#0B1A2D] dark:text-white leading-tight">
                          {platformCopy.whiteLabel.sampleClubName} · {ex.sampleWord}
                        </span>
                      </div>
                      <div className="space-y-1.5 pt-0.5">
                        <div className="h-2 w-4/5 rounded bg-[#E5E7EB] dark:bg-white/20" />
                        <div className="h-2 w-3/5 rounded bg-[#0B1A2D]/35 dark:bg-white/35" />
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#64748B] dark:text-slate-200">
                    <span className="flex items-center gap-2 min-w-0">
                      <Globe className="w-3.5 h-3.5 shrink-0 text-[#0B1A2D] dark:text-[#B7F229]" />
                      <span className="font-semibold text-[#0B1A2D] dark:text-white break-all sm:whitespace-nowrap">
                        {platformCopy.publicWeb.domainPreview}
                      </span>
                    </span>
                    <span className="text-[10px] font-sans font-semibold text-[#64748B] dark:text-slate-300 shrink-0">
                      {ex.sampleWord}
                    </span>
                  </div>
                </div>
              </article>
            </ProPlatformReveal>

            {/* 2. App para clientes y personal */}
            <ProPlatformReveal delayMs={80} reducedMotion={reducedMotion} className="flex">
              <article className="w-full p-6 sm:p-7 rounded-[24px] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] flex flex-col justify-between gap-6">
                <div className="space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-white/[0.12] text-[#B7F229] flex items-center justify-center">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white font-display">
                    {platformCopy.appCard.title}
                  </h3>
                  <p className="text-sm text-[#64748B] dark:text-slate-200 leading-relaxed">
                    {platformCopy.appCard.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 min-[370px]:grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#0B1A2D] dark:text-[#B7F229]">
                        {platformCopy.appCard.clientsLabel}
                      </span>
                      <Smartphone className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                    </div>
                    <div className="text-xs font-extrabold text-[#0B1A2D] dark:text-white">
                      {ex.clientCardTitle}
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-300 leading-snug">
                      {ex.clientCardSub}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_15%,#0B1A2D)] border border-white/[0.14] dark:border-white/[0.22] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] text-white space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#B7F229]">
                        {platformCopy.appCard.staffLabel}
                      </span>
                      <Users className="w-3.5 h-3.5 text-[#B7F229] shrink-0" />
                    </div>
                    <div className="text-xs font-extrabold text-white">
                      {ex.staffCardTitle}
                    </div>
                    <div className="text-[11px] text-white/75 dark:text-slate-200 leading-snug">
                      {ex.staffCardSub}
                    </div>
                  </div>
                </div>
              </article>
            </ProPlatformReveal>
          </div>

          {/* 3. Asistente IA omnicanal bajo marca blanca del club */}
          <ProPlatformReveal delayMs={140} reducedMotion={reducedMotion}>
            <article className="rounded-[24px] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] p-6 sm:p-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                <div className="lg:col-span-6 space-y-3">
                  <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#8B5CF6] dark:text-white">
                    <Sparkles className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                    <span>{platformCopy.aiAgent.agentName}</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#0B1A2D] dark:text-white font-display leading-snug">
                    {platformCopy.aiAgentCard.title}
                  </h3>
                  <p className="text-sm text-[#64748B] dark:text-slate-200 leading-relaxed">
                    {platformCopy.aiAgent.whiteLabelNote}
                  </p>
                  <div className="pt-1">
                    <a
                      href="/modulos/asistente-ia"
                      onClick={(e) => navigate('/modulos/asistente-ia', 'features', e)}
                      className="group inline-flex items-center gap-1.5 text-sm font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline underline-offset-4"
                    >
                      <span>{platformCopy.aiAgent.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none rtl:rotate-180" />
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {platformCopy.aiAgent.channels.map((ch) => {
                    const isWhatsapp = ch.id === 'whatsapp';
                    return (
                      <div
                        key={ch.id}
                        className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.20] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] flex items-center justify-between gap-2.5 min-w-0"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                              isWhatsapp
                                ? 'bg-[#B7F229] text-[#0B1A2D]'
                                : 'bg-white dark:bg-white/[0.14] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-white/20'
                            }`}
                          >
                            {renderChannelIcon(ch.id)}
                          </span>
                          <span className="text-xs font-bold text-[#0B1A2D] dark:text-white truncate">
                            {ch.name}
                          </span>
                        </div>

                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md whitespace-nowrap shrink-0 ${
                            isWhatsapp
                              ? 'bg-[#B7F229] text-[#0B1A2D] uppercase tracking-wider'
                              : 'text-[#64748B] dark:text-slate-300'
                          }`}
                        >
                          {ch.badge}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </article>
          </ProPlatformReveal>
        </CorporateContainer>
      </section>

      {/* 3. BLOQUES DE SALIDA — 8 Perfiles (/soluciones), 9 Módulos (/funcionalidades), Precios Pro (/precios?producto=pro) */}
      <section className="py-12 sm:py-18 border-b border-[#E5E7EB] dark:border-white/[0.12]">
        <CorporateContainer className="space-y-8 sm:space-y-10">
          <FeaturesRevealBlock reducedMotion={reducedMotion}>
            <div className="max-w-3xl space-y-2.5 text-start">
              <CorporateEyebrow accent="navy">{copy.exitsEyebrow}</CorporateEyebrow>
              <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.12] font-display text-balance">
                {copy.exitsTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-200 leading-relaxed max-w-2xl">
                {copy.exitsSubtitle}
              </p>
            </div>
          </FeaturesRevealBlock>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 items-stretch">
            {/* Exit 1: 8 perfiles -> /soluciones */}
            <FeaturesRevealBlock delayMs={0} reducedMotion={reducedMotion} className="flex">
              <a
                href="/soluciones"
                onClick={(e) => navigate('/soluciones', 'solutions', e)}
                className="group w-full p-6 sm:p-7 rounded-[24px] bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] md:hover:border-[#0B1A2D]/40 dark:md:hover:border-[#B7F229]/60 md:hover:-translate-y-0.5 md:hover:shadow-md md:hover:shadow-[#0B1A2D]/5 dark:md:hover:shadow-[0_16px_38px_rgba(3,9,20,0.52)] transition-[transform,border-color,box-shadow] duration-200 motion-reduce:transform-none motion-reduce:transition-none flex flex-col justify-between gap-6 text-start"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-white/[0.12] text-[#B7F229] flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-bold font-mono text-[#0B1A2D] dark:text-[#B7F229]">
                      {copy.exits.profiles.badge}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white font-display">
                    {copy.exits.profiles.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-200 leading-relaxed">
                    {copy.exits.profiles.desc}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E5E7EB] dark:border-white/[0.15] flex items-center justify-between gap-2 text-sm font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                  <span className="group-hover:underline underline-offset-4">
                    {copy.exits.profiles.cta}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none rtl:rotate-180" />
                </div>
              </a>
            </FeaturesRevealBlock>

            {/* Exit 2: 9 módulos -> /funcionalidades */}
            <FeaturesRevealBlock delayMs={60} reducedMotion={reducedMotion} className="flex">
              <a
                href="/funcionalidades"
                onClick={(e) => navigate('/funcionalidades', 'features', e)}
                className="group w-full p-6 sm:p-7 rounded-[24px] bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] md:hover:border-[#0B1A2D]/40 dark:md:hover:border-[#B7F229]/60 md:hover:-translate-y-0.5 md:hover:shadow-md md:hover:shadow-[#0B1A2D]/5 dark:md:hover:shadow-[0_16px_38px_rgba(3,9,20,0.52)] transition-[transform,border-color,box-shadow] duration-200 motion-reduce:transform-none motion-reduce:transition-none flex flex-col justify-between gap-6 text-start"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-white/[0.12] text-[#B7F229] flex items-center justify-center shrink-0">
                      <Layers className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-bold font-mono text-[#0B1A2D] dark:text-[#B7F229]">
                      {copy.exits.modules.badge}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white font-display">
                    {copy.exits.modules.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-200 leading-relaxed">
                    {copy.exits.modules.desc}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E5E7EB] dark:border-white/[0.15] flex items-center justify-between gap-2 text-sm font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                  <span className="group-hover:underline underline-offset-4">
                    {copy.exits.modules.cta}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none rtl:rotate-180" />
                </div>
              </a>
            </FeaturesRevealBlock>

            {/* Exit 3: Precios Setmio Pro -> /precios?producto=pro */}
            <FeaturesRevealBlock delayMs={120} reducedMotion={reducedMotion} className="flex">
              <a
                href="/precios?producto=pro"
                onClick={(e) => navigate('/precios?producto=pro', 'pricing', e)}
                className="group w-full p-6 sm:p-7 rounded-[24px] bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-[#0B1A2D] dark:border-[#B7F229]/55 dark:shadow-[0_18px_42px_rgba(3,9,20,0.52)] text-white md:hover:border-[#B7F229] md:hover:-translate-y-0.5 md:hover:shadow-md md:hover:shadow-[#0B1A2D]/15 transition-[transform,border-color,box-shadow] duration-200 motion-reduce:transform-none motion-reduce:transition-none flex flex-col justify-between gap-6 text-start"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="w-10 h-10 rounded-xl bg-[#B7F229] text-[#0B1A2D] flex items-center justify-center shrink-0">
                      <Tag className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-bold font-mono text-[#B7F229]">
                      {copy.exits.pricing.badge}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-white font-display">
                    {copy.exits.pricing.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-white/80 dark:text-slate-200 leading-relaxed">
                    {copy.exits.pricing.desc}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/[0.18] flex items-center justify-between gap-2 text-sm font-bold text-[#B7F229]">
                  <span className="group-hover:underline underline-offset-4">
                    {copy.exits.pricing.cta}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none rtl:rotate-180" />
                </div>
              </a>
            </FeaturesRevealBlock>
          </div>

          {/* Discreet link to Domótica hardware automation */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.15] dark:shadow-[0_10px_24px_rgba(3,9,20,0.36)] px-5 py-3.5 text-xs sm:text-sm">
            <div className="flex items-center gap-2.5 text-[#64748B] dark:text-slate-200">
              <Cpu className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
              <span>{copy.domoticaHintPre}</span>
            </div>
            <a
              href="/domotica"
              onClick={(e) => navigate('/domotica', 'modules', e)}
              className="inline-flex items-center gap-1.5 font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline underline-offset-4 shrink-0"
            >
              <span>{copy.domoticaHintLink}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
            </a>
          </div>
        </CorporateContainer>
      </section>

      {/* 4. CLOSING DARK CTA BANNER & DIRECT ATTENTION */}
      <section id="cta-final" className="pt-16 sm:pt-20 pb-14 sm:pb-18 scroll-mt-24">
        <CorporateContainer className="space-y-5">
          <FeaturesRevealBlock delayMs={50} reducedMotion={reducedMotion}>
            <div className="rounded-3xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)] border border-[#0B1A2D] dark:border-white/[0.22] dark:shadow-[0_20px_50px_rgba(3,9,20,0.56)] pt-10 sm:pt-14 lg:pt-16 pb-8 sm:pb-12 lg:pb-14 px-7 sm:px-12 lg:px-14 text-white">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div className="space-y-3.5 max-w-2xl">
                  <div className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#B7F229]">
                    <span className="h-[2px] w-4 bg-[#B7F229]" aria-hidden="true" />
                    <span>{copy.ctaEyebrow}</span>
                  </div>
                  <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-[1.12] text-white text-balance font-display">
                    {copy.ctaTitle}
                  </h2>
                  <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                    {copy.ctaSubtitle}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-3 shrink-0">
                  <a
                    href="/registro"
                    onClick={(e) => navigate('/registro', 'register_step_1', e)}
                    className={PRO_BTN_PRIMARY}
                  >
                    <span>{copy.primaryCta}</span>
                    <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                  </a>
                  <a
                    href="/demo"
                    onClick={(e) => navigate('/demo', 'demo', e)}
                    className={PRO_BTN_SECONDARY_ON_DARK}
                  >
                    <span>{copy.secondaryCta}</span>
                  </a>
                </div>
              </div>
            </div>
          </FeaturesRevealBlock>

          <FeaturesRevealBlock delayMs={80} reducedMotion={reducedMotion}>
            <CorporateDirectAttentionBand />
          </FeaturesRevealBlock>
        </CorporateContainer>
      </section>
    </div>
  );
}

export default ProOverviewPage;
