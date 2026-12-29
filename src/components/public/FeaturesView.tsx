import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Cpu,
  CreditCard,
  Globe,
  GraduationCap,
  Shield,
  ShoppingBag,
  Trophy,
} from 'lucide-react';
import { useApp, PublicPage } from '../../context/AppContext';
import { usePublicLanguage } from '../../context/PublicLanguageContext';
import { getCorporateCommon, getFeaturesCopy, getHomeLocalized, getPagesCopy } from '../../locales/corporate';
import { SetmioLogo } from '../common/SetmioLogo';
import { RoleSelectorModal } from '../common/RoleSelectorModal';
import {
  CorporateContainer,
  CorporateDirectAttentionBand,
  CorporateEyebrow,
  CorporatePrimaryButton,
  CorporateSecondaryButton,
  navigateCorporateRoute,
} from './corporate/CorporatePrimitives';
import {
  CORPORATE_MODULES,
  FeatureModuleDetail,
  LEGACY_MODULE_SLUG_REDIRECTS,
} from './corporate/corporateData';
import { FeatureModulePreview } from './corporate/FeatureModulePreview';

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

export const FeaturesRevealBlock: React.FC<{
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
  const clampedDelay = !reducedMotion && delayMs ? Math.min(delayMs, 60) : 0;

  return (
    <div
      ref={ref}
      style={clampedDelay ? { transitionDelay: `${clampedDelay}ms` } : undefined}
      className={`transition-[opacity,transform] duration-[480ms] ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2.5'
      } ${className}`}
    >
      {children}
    </div>
  );
};

const FEATURES_BTN_PRIMARY_BASE =
  'inline-flex max-w-full min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-[#B7F229] bg-[#B7F229] text-[#0B1A2D] font-semibold text-sm px-6 py-[14px] transition-[transform,box-shadow] duration-[180ms] ease-out md:hover:-translate-y-[2px] md:hover:shadow-[0_10px_24px_rgba(11,26,45,0.16)] dark:md:hover:shadow-[0_10px_24px_rgba(183,242,41,0.20)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-none cursor-pointer active:scale-[0.985] motion-reduce:active:scale-100 disabled:opacity-60 disabled:cursor-not-allowed whitespace-normal text-center leading-snug';

const FEATURES_BTN_SECONDARY_ON_DARK =
  'inline-flex max-w-full min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-white bg-transparent hover:bg-white/15 text-white font-semibold text-sm px-6 py-[14px] transition-colors duration-200 cursor-pointer active:scale-[0.98] whitespace-normal text-center leading-snug';

export const FeaturesPrimaryButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { icon?: React.ReactNode }
> = ({ children, className = '', icon, ...props }) => (
  <button
    type="button"
    {...props}
    className={`${FEATURES_BTN_PRIMARY_BASE} ${className}`}
  >
    <span>{children}</span>
    {icon !== undefined ? icon : <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />}
  </button>
);

export const FeaturesSecondaryButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { icon?: React.ReactNode }
> = ({ children, className = '', icon, ...props }) => (
  <button
    type="button"
    {...props}
    className={`inline-flex max-w-full min-h-[44px] items-center justify-center gap-2 rounded-full border border-slate-300/90 dark:border-white/[0.18] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] hover:border-[#0B1A2D] dark:hover:border-[#B7F229]/60 text-[#0B1A2D] dark:text-white font-semibold text-sm px-6 py-[14px] dark:shadow-[0_6px_16px_rgba(3,9,20,0.32)] transition-[transform,color,background-color,border-color,box-shadow] duration-[180ms] ease-out md:hover:-translate-y-[2px] md:hover:shadow-[0_8px_20px_rgba(11,26,45,0.08)] dark:md:hover:shadow-[0_8px_20px_rgba(3,9,20,0.36)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-none cursor-pointer active:scale-[0.985] motion-reduce:active:scale-100 disabled:opacity-60 whitespace-normal text-center leading-snug ${className}`}
  >
    {icon}
    <span>{children}</span>
  </button>
);

export const FeaturesCtaBanner: React.FC<{
  eyebrow?: string;
  title: string;
  subtitle: string;
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  tertiaryLabel?: string;
  onTertiary?: () => void;
}> = ({
  eyebrow = 'Setmio Pro · Módulos conectados con alta guiada',
  title,
  subtitle,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
  tertiaryLabel,
  onTertiary,
}) => (
  <section className="rounded-3xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)] border border-white/[0.14] dark:border-white/[0.22] dark:shadow-[0_20px_50px_rgba(3,9,20,0.56)] pt-10 sm:pt-14 lg:pt-16 pb-8 sm:pb-12 lg:pb-14 px-7 sm:px-12 lg:px-14 text-white">
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
      <div className="space-y-3.5 max-w-2xl">
        <div className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#B7F229]">
          <span className="h-[2px] w-4 bg-[#B7F229]" aria-hidden="true" />
          <span>{eyebrow}</span>
        </div>
        <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-[1.12] text-white text-balance font-display">
          {title}
        </h2>
        <p className="text-sm sm:text-base text-slate-300 dark:text-slate-200 leading-relaxed">
          {subtitle}
        </p>
      </div>

      <div className="flex flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <FeaturesPrimaryButton onClick={onPrimary}>
            {primaryLabel}
          </FeaturesPrimaryButton>
          {secondaryLabel && onSecondary && (
            <button
              type="button"
              onClick={onSecondary}
              className={FEATURES_BTN_SECONDARY_ON_DARK}
            >
              <span>{secondaryLabel}</span>
            </button>
          )}
        </div>
        {tertiaryLabel && onTertiary && (
          <button
            type="button"
            onClick={onTertiary}
            className="inline-flex max-w-full min-h-[44px] items-center justify-center gap-2 rounded-full border border-white/35 bg-white/[0.06] hover:bg-white/[0.14] hover:border-[#B7F229] text-white hover:text-[#B7F229] font-semibold text-sm px-6 py-2.5 transition-colors duration-200 cursor-pointer active:scale-[0.98] whitespace-normal text-center leading-snug"
          >
            <span>{tertiaryLabel}</span>
          </button>
        )}
      </div>
    </div>
  </section>
);

interface FeaturesViewProps {
  onBack?: () => void;
  onOpenOnboarding?: () => void;
  onOpenDemo?: () => void;
}

export const MODULE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'cuadrante-reservas': Calendar,
  'escuela-academias': GraduationCap,
  'torneos-ligas': Trophy,
  'equipos-convocatorias': Shield,
  'pagos-divididos': CreditCard,
  'tpv-facturacion': ShoppingBag,
  'asistente-ia': Bot,
  'marca-blanca': Globe,
  'domotica-accesos': Cpu,
};

type ModuleFilter = 'all' | FeatureModuleDetail['category'];

export const RelatedModulesCarousel: React.FC<{
  modules: FeatureModuleDetail[];
  onSelectModule: (id: string) => void;
  onBackToCatalog: () => void;
  reducedMotion: boolean;
}> = ({ modules, onSelectModule, onBackToCatalog, reducedMotion }) => {
  const { publicLanguage: language } = usePublicLanguage();
  const copy = getFeaturesCopy(language);
  const carouselDotAriaTemplate = getPagesCopy(language).blog.carouselDotAriaTemplate;
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [totalStops, setTotalStops] = useState(1);
  const [isScrollable, setIsScrollable] = useState(false);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const syncScrollState = () => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const left = el.scrollLeft;
    const scrollable = maxScroll > 8 && modules.length > 1;
    setIsScrollable(scrollable);
    setCanPrev(scrollable && left > 6);
    setCanNext(scrollable && maxScroll - left > 6);

    if (!scrollable) {
      setTotalStops(1);
      setActiveIdx(0);
      return;
    }

    const firstCard = el.firstElementChild as HTMLElement | null;
    const cardWidth = firstCard ? firstCard.getBoundingClientRect().width : 300;
    const gap = 20;
    const stride = Math.max(1, cardWidth + gap);
    const stops = Math.max(2, Math.min(modules.length, Math.round(maxScroll / stride) + 1));
    setTotalStops(stops);

    if (maxScroll - left <= 12) {
      setActiveIdx(stops - 1);
      return;
    }
    const step = maxScroll / Math.max(1, stops - 1);
    const computed = Math.round(left / step);
    setActiveIdx(Math.min(stops - 1, Math.max(0, computed)));
  };

  useEffect(() => {
    setActiveIdx(0);
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
    syncScrollState();
    window.addEventListener('resize', syncScrollState);
    return () => window.removeEventListener('resize', syncScrollState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modules.map((m) => m.id).join(',')]);

  const scrollToIndex = (targetIdx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const clamped = Math.min(totalStops - 1, Math.max(0, targetIdx));
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const targetLeft =
      clamped === totalStops - 1
        ? maxScroll
        : (maxScroll * clamped) / Math.max(1, totalStops - 1);
    el.scrollTo({
      left: targetLeft,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
    setActiveIdx(clamped);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0B1A2D] dark:text-white font-display">
            {copy.relatedHeading}
          </h2>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-300">
            {copy.relatedCountTemplate.replace('{count}', String(modules.length))}
          </span>
        </div>
        <button
          type="button"
          onClick={onBackToCatalog}
          className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer shrink-0"
        >
          {copy.viewAllModules}
        </button>
      </div>

      <div className="flex items-center gap-3 md:gap-4">
        {isScrollable && (
          <button
            type="button"
            onClick={() => scrollToIndex(activeIdx - 1)}
            disabled={!canPrev}
            aria-label={copy.prevRelatedAria}
            className="hidden md:inline-flex items-center justify-center w-10 h-10 rounded-full border border-slate-300 dark:border-white/[0.18] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] dark:shadow-[0_8px_20px_rgba(3,9,20,0.36)] text-[#0B1A2D] dark:text-white hover:border-[#0B1A2D] dark:hover:border-[#B7F229] disabled:opacity-35 disabled:cursor-not-allowed transition-colors duration-200 motion-reduce:transition-none shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
          </button>
        )}

        <div
          ref={trackRef}
          onScroll={syncScrollState}
          role="region"
          aria-label={copy.relatedHeading}
          className="flex-1 min-w-0 flex items-stretch gap-5 overflow-x-auto snap-x snap-mandatory hide-scrollbar py-1"
        >
          {modules.map((mod) => {
            const ModIcon = MODULE_ICONS[mod.id] || Calendar;
            const modHref = mod.id === 'domotica-accesos' ? '/domotica' : `/modulos/${mod.id}`;
            const modCopy = copy.modules[mod.id];
            return (
              <a
                key={mod.id}
                href={modHref}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectModule(mod.id);
                }}
                className="w-[288px] sm:w-[330px] lg:w-[calc((100%-2.5rem)/3)] shrink-0 snap-start text-start p-6 rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] md:hover:-translate-y-[2px] md:hover:border-[#B7F229]/70 dark:md:hover:border-[#B7F229]/60 md:hover:shadow-md md:hover:shadow-[#0B1A2D]/5 dark:md:hover:shadow-[0_14px_32px_rgba(3,9,20,0.48)] transition-[transform,border-color,box-shadow] duration-[180ms] ease-out motion-reduce:transform-none motion-reduce:transition-none flex flex-col justify-between gap-4 cursor-pointer group min-w-0 focus-visible:outline-3 focus-visible:outline-[#B7F229] focus-visible:outline-offset-2"
              >
                <div className="space-y-3 min-w-0">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono font-bold">
                    <span className="inline-flex items-center gap-2 text-[#0B1A2D] dark:text-[#B7F229]">
                      <span className="w-7 h-7 rounded-lg bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_14%,#0B1A2D)] text-[#B7F229] inline-flex items-center justify-center shrink-0">
                        <ModIcon className="w-3.5 h-3.5" />
                      </span>
                      <span className="tabular-nums">{mod.order}</span>
                    </span>
                    <span className="font-sans font-medium text-slate-500 dark:text-slate-300 truncate">
                      {modCopy?.categoryLabel || mod.categoryLabel}
                    </span>
                  </div>
                  <div className="text-base font-bold text-[#0B1A2D] dark:text-white font-display group-hover:underline decoration-[#0B1A2D]/40 dark:decoration-[#B7F229]/60 underline-offset-4">
                    {modCopy?.title || mod.title}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-200 leading-relaxed">
                    {modCopy?.shortDesc || mod.shortDesc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                  <span>{copy.viewDetail}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 md:group-hover:translate-x-[3px] motion-reduce:transform-none rtl:rotate-180" />
                </span>
              </a>
            );
          })}
        </div>

        {isScrollable && (
          <button
            type="button"
            onClick={() => scrollToIndex(activeIdx + 1)}
            disabled={!canNext}
            aria-label={copy.nextRelatedAria}
            className="hidden md:inline-flex items-center justify-center w-10 h-10 rounded-full border border-slate-300 dark:border-white/[0.18] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] dark:shadow-[0_8px_20px_rgba(3,9,20,0.36)] text-[#0B1A2D] dark:text-white hover:border-[#0B1A2D] dark:hover:border-[#B7F229] disabled:opacity-35 disabled:cursor-not-allowed transition-colors duration-200 motion-reduce:transition-none shrink-0 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        )}
      </div>

      {isScrollable && totalStops > 1 && (
        <div className="flex items-center justify-center gap-3 pt-1">
          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalStops }).map((_, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => scrollToIndex(idx)}
                  aria-label={carouselDotAriaTemplate
                    .replace('{idx}', String(idx + 1))
                    .replace('{total}', String(totalStops))}
                  aria-current={active ? 'true' : undefined}
                  className={`h-2 rounded-full transition-all duration-200 motion-reduce:transition-none cursor-pointer ${
                    active
                      ? 'w-6 bg-[#0B1A2D] dark:bg-[#B7F229]'
                      : 'w-2 bg-slate-300 dark:bg-white/[0.22] hover:bg-slate-400 dark:hover:bg-slate-400'
                  }`}
                />
              );
            })}
          </div>
          <span className="text-[11px] font-mono tabular-nums font-semibold text-slate-500 dark:text-slate-300">
            {activeIdx + 1} / {totalStops}
          </span>
        </div>
      )}
    </div>
  );
};

export const FeaturesView: React.FC<FeaturesViewProps> = ({
  onBack: _onBack,
  onOpenOnboarding,
  onOpenDemo,
}) => {
  const { setPublicPage } = useApp();
  const { publicLanguage: language } = usePublicLanguage();
  const common = getCorporateCommon(language);
  const copy = getFeaturesCopy(language);
  const homeLoc = getHomeLocalized(language);
  const laptopMockup = homeLoc.proSection.laptopMockup;
  const mobileMockup = homeLoc.proSection.mobileMockup;
  const ex = homeLoc.extras;
  const reducedMotion = usePrefersReducedMotion();
  const [filter, setFilter] = useState<ModuleFilter>('all');
  const [gridReady, setGridReady] = useState(true);
  const [chipsEntered, setChipsEntered] = useState<boolean>(() => reducedMotion);
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [notFoundSlug, setNotFoundSlug] = useState<string | null>(null);
  const [localDemoModalOpen, setLocalDemoModalOpen] = useState(false);
  const filterStripRef = useRef<HTMLDivElement>(null);
  const [filterShowFade, setFilterShowFade] = useState(false);

  void _onBack;

  useEffect(() => {
    if (reducedMotion) {
      setChipsEntered(true);
      return;
    }
    if (selectedModuleId || notFoundSlug) return;
    let raf1 = 0;
    let raf2 = 0;
    setChipsEntered(false);
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setChipsEntered(true);
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [reducedMotion, selectedModuleId, notFoundSlug]);

  const syncFilterScrollFade = () => {
    const el = filterStripRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setFilterShowFade(maxScroll > 6 && maxScroll - Math.abs(el.scrollLeft) > 6);
  };

  useEffect(() => {
    if (selectedModuleId || notFoundSlug) return;
    syncFilterScrollFade();
    window.addEventListener('resize', syncFilterScrollFade);
    return () => window.removeEventListener('resize', syncFilterScrollFade);
  }, [selectedModuleId, notFoundSlug, language]);

  const handleFilterChange = (next: ModuleFilter) => {
    if (next === filter) return;
    setFilter(next);
    if (reducedMotion) return;
    setGridReady(false);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setGridReady(true));
    });
  };

  useEffect(() => {
    const syncFromPath = () => {
      if (typeof window === 'undefined') return;
      const path = window.location.pathname.replace(/\/+$/, '') || '/';
      const search = window.location.search || '';
      if (path.startsWith('/modulos/') || path.startsWith('/funcionalidades/')) {
        const slug = path
          .replace(/^\/(modulos|funcionalidades)\//, '')
          .trim();
        const canonicalId = LEGACY_MODULE_SLUG_REDIRECTS[slug] || slug;
        if (canonicalId === 'domotica-accesos') {
          window.history.replaceState({}, '', `/domotica${search}`);
          setNotFoundSlug(null);
          setSelectedModuleId(null);
          setPublicPage('modules');
          return;
        }
        const found = CORPORATE_MODULES.find((m) => m.id === canonicalId);
        if (found) {
          const canonicalPath = `/modulos/${found.id}`;
          if (path !== canonicalPath) {
            window.history.replaceState({}, '', `${canonicalPath}${search}`);
          }
          setNotFoundSlug(null);
          setSelectedModuleId(found.id);
        } else {
          setSelectedModuleId(null);
          setNotFoundSlug(slug || 'desconocido');
        }
      } else {
        setNotFoundSlug(null);
        setSelectedModuleId(null);
      }
    };
    syncFromPath();
    window.addEventListener('popstate', syncFromPath);
    return () => window.removeEventListener('popstate', syncFromPath);
  }, [setPublicPage]);

  const navigate = (path: string, page: PublicPage) => {
    navigateCorporateRoute(path, page, setPublicPage);
  };

  const handleSelectModule = (id: string) => {
    setNotFoundSlug(null);
    if (id === 'domotica-accesos') {
      navigate('/domotica', 'modules');
      return;
    }
    setSelectedModuleId(id);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', `/modulos/${id}`);
      window.dispatchEvent(new PopStateEvent('popstate'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBackToCatalog = () => {
    setNotFoundSlug(null);
    setSelectedModuleId(null);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/funcionalidades');
      window.dispatchEvent(new PopStateEvent('popstate'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenOnboardingClick = () => {
    if (onOpenOnboarding) {
      onOpenOnboarding();
    } else if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/registro');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const handleOpenDemoClick = () => {
    if (onOpenDemo) {
      onOpenDemo();
    } else {
      setLocalDemoModalOpen(true);
    }
  };

  const selectedModule = selectedModuleId
    ? CORPORATE_MODULES.find((m) => m.id === selectedModuleId) || null
    : null;
  const selectedModuleCopy = selectedModule ? copy.modules[selectedModule.id] : undefined;

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (notFoundSlug) {
      document.title = copy.notFoundPageTitle;
      return;
    }
    document.title = selectedModule
      ? `${selectedModuleCopy?.title || selectedModule.title} | ${copy.modulePageSuffix} — Setmio`
      : copy.pageTitle;
  }, [selectedModule, selectedModuleCopy, notFoundSlug, copy]);

  // LEVEL 3 MODULE DETAIL VIEW
  if (selectedModule) {
    const Icon = MODULE_ICONS[selectedModule.id] || Calendar;
    const siblingModules = CORPORATE_MODULES.filter((m) => m.id !== selectedModule.id).sort(
      (a, b) => Number(a.order) - Number(b.order)
    );
    const modCat = selectedModuleCopy?.categoryLabel || selectedModule.categoryLabel;
    const modTitle = selectedModuleCopy?.title || selectedModule.title;
    const modBreadcrumb = selectedModuleCopy?.breadcrumbTitle || selectedModule.breadcrumbTitle || modTitle;
    const modFullDesc = selectedModuleCopy?.fullDesc || selectedModule.fullDesc;
    const modWorkflow = selectedModuleCopy?.workflowNotes || selectedModule.workflowNotes;
    const modBullets = selectedModuleCopy?.bullets || selectedModule.bullets;

    return (
      <div
        key={selectedModule.id}
        className="bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white transition-colors duration-200 overflow-x-clip"
      >
        {/* 1. BREADCRUMB & HERO SUMMARY */}
        <section className="border-b border-slate-200/80 dark:border-white/[0.12] pt-3 pb-7 sm:pt-4 sm:pb-11">
          <CorporateContainer className="space-y-6 sm:space-y-8">
            <nav
              aria-label={common.breadcrumbs.ariaLabel}
              className="flex flex-wrap items-center gap-1.5 text-xs min-w-0"
            >
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/', 'home');
                }}
                className="inline-flex min-h-[44px] sm:min-h-0 items-center font-medium text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition-colors cursor-pointer shrink-0"
              >
                {common.breadcrumbs.home}
              </a>
              <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/70 dark:text-white/55 shrink-0 rtl:rotate-180" aria-hidden="true" />
              <a
                href="/pro"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/pro', 'pro');
                }}
                className="inline-flex min-h-[44px] sm:min-h-0 items-center font-medium text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition-colors cursor-pointer shrink-0"
              >
                {common.nav.setmioProBrand}
              </a>
              <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/70 dark:text-white/55 shrink-0 rtl:rotate-180" aria-hidden="true" />
              <a
                href="/funcionalidades"
                onClick={(e) => {
                  e.preventDefault();
                  handleBackToCatalog();
                }}
                className="inline-flex min-h-[44px] sm:min-h-0 items-center font-medium text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition-colors cursor-pointer shrink-0"
              >
                {copy.breadcrumbFeatures}
              </a>
              <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/70 dark:text-white/55 shrink-0 rtl:rotate-180" aria-hidden="true" />
              <span className="font-semibold text-[#0B1A2D] dark:text-white">
                {modBreadcrumb}
              </span>
            </nav>

            <FeaturesRevealBlock reducedMotion={reducedMotion}>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                <div className="lg:col-span-8 space-y-4 sm:space-y-5 min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] text-[#B7F229] inline-flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </span>
                    <CorporateEyebrow accent="lime">
                      {selectedModule.order} · {modCat}
                    </CorporateEyebrow>
                  </div>

                  <FeaturesRevealBlock reducedMotion={reducedMotion}>
                    <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.08] font-display text-balance">
                      {modTitle}
                    </h1>
                  </FeaturesRevealBlock>

                  <FeaturesRevealBlock delayMs={70} reducedMotion={reducedMotion}>
                    <p className="text-sm sm:text-base text-slate-600 dark:text-slate-200 leading-relaxed max-w-2xl">
                      {modFullDesc}
                    </p>
                  </FeaturesRevealBlock>

                  <div className="pt-1 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                    <FeaturesPrimaryButton onClick={handleOpenOnboardingClick}>
                      {common.nav.register}
                    </FeaturesPrimaryButton>
                    <FeaturesSecondaryButton onClick={handleOpenDemoClick}>
                      {copy.ctaSecondary}
                    </FeaturesSecondaryButton>
                  </div>
                </div>

                <aside className="lg:col-span-4 rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] p-6 sm:p-7 space-y-3 min-w-0 text-start">
                  <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-300">
                    {copy.advantageLabel}
                  </div>
                  <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-200">
                    {modWorkflow.map((note) => (
                      <li key={note} className="flex items-start gap-2 leading-relaxed">
                        <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </aside>
              </div>
            </FeaturesRevealBlock>
          </CorporateContainer>
        </section>

        {/* 2. PRODUCT PREVIEW, CAPABILITIES & RELATED MODULES CAROUSEL */}
        <section className="py-10 sm:py-16 bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_3%,#0B1A2D)] border-b border-slate-200/80 dark:border-white/[0.12]">
          <CorporateContainer className="space-y-10 sm:space-y-12">
            <FeaturesRevealBlock delayMs={70} reducedMotion={reducedMotion}>
              <FeatureModulePreview module={selectedModule} reducedMotion={reducedMotion} />
            </FeaturesRevealBlock>

            <FeaturesRevealBlock delayMs={80} reducedMotion={reducedMotion}>
              <div className="rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] p-6 sm:p-8 space-y-5 text-start">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0B1A2D] dark:text-white font-display">
                    {copy.capabilitiesHeading}
                  </h2>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-300">
                    {copy.capabilitiesSub}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {modBullets.map((bullet) => (
                    <div
                      key={bullet}
                      className="p-4 sm:p-5 rounded-xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] flex items-start gap-3 text-sm text-slate-700 dark:text-slate-100 leading-relaxed"
                    >
                      <Check className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
                      <span>{bullet}</span>
                    </div>
                  ))}
                </div>
              </div>
            </FeaturesRevealBlock>

            <FeaturesRevealBlock delayMs={80} reducedMotion={reducedMotion}>
              <RelatedModulesCarousel
                modules={siblingModules}
                onSelectModule={handleSelectModule}
                onBackToCatalog={handleBackToCatalog}
                reducedMotion={reducedMotion}
              />
            </FeaturesRevealBlock>
          </CorporateContainer>
        </section>

        {/* 3. CLOSING DARK CTA BANNER & DIRECT ATTENTION */}
        <section id="cta-final" className="pt-16 sm:pt-20 pb-14 sm:pb-18 scroll-mt-24">
          <CorporateContainer className="space-y-5">
            <FeaturesRevealBlock delayMs={60} reducedMotion={reducedMotion}>
              <FeaturesCtaBanner
                eyebrow={copy.ctaEyebrow}
                title={copy.ctaTitle}
                subtitle={copy.ctaModuleSub}
                primaryLabel={common.nav.register}
                onPrimary={handleOpenOnboardingClick}
                secondaryLabel={copy.ctaSecondary}
                onSecondary={handleOpenDemoClick}
              />
            </FeaturesRevealBlock>
            <FeaturesRevealBlock delayMs={80} reducedMotion={reducedMotion}>
              <CorporateDirectAttentionBand />
            </FeaturesRevealBlock>
          </CorporateContainer>
        </section>

        <RoleSelectorModal
          isOpen={localDemoModalOpen}
          onClose={() => setLocalDemoModalOpen(false)}
        />
      </div>
    );
  }

  // EXPLICIT 404 FOR UNKNOWN MODULE SLUGS
  if (notFoundSlug) {
    return (
      <div className="bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white transition-colors duration-200 overflow-x-clip">
        <section className="border-b border-slate-200/80 dark:border-white/[0.12] pt-3 pb-10 sm:pt-4 sm:pb-16">
          <CorporateContainer className="space-y-8">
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
                className="inline-flex min-h-[44px] sm:min-h-0 items-center font-medium text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition-colors duration-150 motion-reduce:transition-none cursor-pointer shrink-0"
              >
                {common.breadcrumbs.home}
              </a>
              <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/70 dark:text-white/55 shrink-0 rtl:rotate-180" aria-hidden="true" />
              <a
                href="/funcionalidades"
                onClick={(e) => {
                  e.preventDefault();
                  handleBackToCatalog();
                }}
                className="inline-flex min-h-[44px] sm:min-h-0 items-center font-medium text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition-colors duration-150 motion-reduce:transition-none cursor-pointer shrink-0"
              >
                {copy.breadcrumbFeatures}
              </a>
              <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/70 dark:text-white/55 shrink-0 rtl:rotate-180" aria-hidden="true" />
              <span className="font-semibold text-[#0B1A2D] dark:text-white truncate min-w-0">
                {copy.notFoundTitle}
              </span>
            </nav>

            <div className="max-w-2xl rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] p-8 sm:p-10 space-y-5 text-start">
              <CorporateEyebrow accent="navy">{copy.notFoundEyebrow}</CorporateEyebrow>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.12] font-display text-balance">
                {copy.notFoundTitle}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-200 leading-relaxed">
                {copy.notFoundDescPre}
                <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_14%,#0B1A2D)] border border-slate-200 dark:border-white/[0.22]">
                  /modulos/{notFoundSlug}
                </span>
                {copy.notFoundDescPost}
              </p>
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2">
                <CorporatePrimaryButton
                  onClick={handleBackToCatalog}
                  className="rounded-full"
                >
                  {copy.viewAllModules}
                </CorporatePrimaryButton>
                <CorporateSecondaryButton
                  onClick={() => navigate('/', 'home')}
                  className="rounded-full"
                >
                  {copy.notFoundBackHome}
                </CorporateSecondaryButton>
              </div>
            </div>
          </CorporateContainer>
        </section>

        <section className="py-14 sm:py-18">
          <CorporateContainer className="space-y-6">
            <CorporateDirectAttentionBand />
          </CorporateContainer>
        </section>
      </div>
    );
  }

  // LEVEL 1 & LEVEL 2 CATALOG VIEW
  const categories: { id: ModuleFilter; label: string }[] = [
    { id: 'all', label: copy.categories.all },
    { id: 'operacion', label: copy.categories.operacion },
    { id: 'competicion', label: copy.categories.competicion },
    { id: 'escuela', label: copy.categories.escuela },
    { id: 'ingresos', label: copy.categories.ingresos },
    { id: 'ia', label: copy.categories.ia },
  ];

  const visibleModules =
    filter === 'all'
      ? CORPORATE_MODULES
      : CORPORATE_MODULES.filter((m) => m.category === filter);

  return (
    <div className="bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white transition-colors duration-200 overflow-x-clip">
      {/* 1. HERO MÓDULOS PRO — MIGAS ALTAS, PANEL OSCURO SEPARADO CON MOCKUP CORTO DEGRADADO, ÍNDICE EN PRIMERA PANTALLA Y ESPACIO BARRA INFERIOR */}
      <section className="border-b border-slate-200/80 dark:border-white/[0.12] pt-3 pb-3 sm:pt-4 sm:pb-3.5">
        <CorporateContainer>
          <div className="space-y-5 sm:space-y-6">
          <nav aria-label={common.breadcrumbs.ariaLabel} className="flex flex-wrap items-center gap-1.5 text-xs min-w-0">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/', 'home');
              }}
              className="inline-flex min-h-[44px] sm:min-h-0 items-center font-medium text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition-colors cursor-pointer shrink-0"
            >
              {common.breadcrumbs.home}
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/70 dark:text-white/55 shrink-0 rtl:rotate-180" aria-hidden="true" />
            <a
              href="/pro"
              onClick={(e) => {
                e.preventDefault();
                navigate('/pro', 'pro');
              }}
              className="inline-flex min-h-[44px] sm:min-h-0 items-center font-medium text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition-colors cursor-pointer shrink-0"
            >
              {common.nav.pro}
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/70 dark:text-white/55 shrink-0 rtl:rotate-180" aria-hidden="true" />
            <span className="font-semibold text-[#0B1A2D] dark:text-white">
              {copy.breadcrumbFeatures}
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <FeaturesRevealBlock reducedMotion={reducedMotion} className="lg:col-span-5 min-w-0">
              <div className="space-y-3.5 sm:space-y-4 text-start">
                <CorporateEyebrow accent="lime">{copy.heroEyebrow}</CorporateEyebrow>
                <h1 className="text-[28px] sm:text-4xl lg:text-[40px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.08] font-display text-balance">
                  {copy.heroTitle}
                </h1>
                <p className="text-sm sm:text-[15px] text-[#64748B] dark:text-slate-200 leading-relaxed max-w-xl">
                  {copy.heroSubtitle}
                </p>

                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                  <a
                    href="/registro/paso-1"
                    onClick={(e) => {
                      e.preventDefault();
                      handleOpenOnboardingClick();
                    }}
                    className="inline-flex w-full sm:w-auto max-w-full min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-[#B7F229] bg-[#B7F229] hover:bg-[#B7F229]/90 text-[#0B1A2D] font-semibold text-sm px-6 py-3 transition-[transform,box-shadow,background-color] duration-[180ms] ease-out md:hover:-translate-y-[2px] md:hover:shadow-[0_10px_24px_rgba(11,26,45,0.16)] dark:md:hover:shadow-[0_10px_24px_rgba(183,242,41,0.20)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-none cursor-pointer active:scale-[0.985] motion-reduce:active:scale-100 whitespace-nowrap text-center leading-snug"
                  >
                    <span>{common.nav.register}</span>
                    <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                  </a>

                  <a
                    href="/precios?producto=pro"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/precios?producto=pro', 'pricing');
                    }}
                    className="inline-flex w-full sm:w-auto max-w-full min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-[#0B1A2D] dark:border-white bg-transparent hover:bg-[#0B1A2D]/5 dark:hover:bg-white/10 text-[#0B1A2D] dark:text-white font-semibold text-sm px-6 py-3 transition-colors duration-200 motion-reduce:transition-none cursor-pointer active:scale-[0.98] whitespace-nowrap text-center leading-snug"
                  >
                    <span>{copy.viewProPricingCta}</span>
                    <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                  </a>
                </div>
              </div>
            </FeaturesRevealBlock>

            {/* Panel separado oscuro con mockup corto degradado (sin violeta) */}
            <FeaturesRevealBlock delayMs={60} reducedMotion={reducedMotion} className="lg:col-span-7 min-w-0">
              <div className="relative overflow-hidden rounded-[24px] sm:rounded-[28px] border border-[#0B1A2D]/15 dark:border-white/[0.18] bg-[#071220] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] text-white shadow-xl shadow-[#0B1A2D]/15 dark:shadow-[0_20px_50px_rgba(3,9,20,0.52)] p-4 pt-14 sm:p-5 sm:pt-16">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -end-16 w-60 h-60 rounded-full bg-[#B7F229]/[0.09] blur-3xl"
                />

                {/* Barra superior dentro del panel: enlace real /pro + etiqueta vista */}
                <div className="absolute top-3.5 inset-x-3.5 sm:top-4 sm:inset-x-5 z-20 flex items-center justify-between gap-2 pointer-events-none">
                  <a
                    href="/pro"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/pro', 'pro');
                    }}
                    className="pointer-events-auto inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1 -ms-1.5 text-xs font-medium text-white/85 hover:text-[#B7F229] hover:bg-white/[0.08] transition-colors duration-150 motion-reduce:transition-none cursor-pointer shrink-0"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
                    <span>{copy.backToProLabel}</span>
                  </a>

                  <span className="hidden sm:inline-flex items-center rounded-full bg-white/[0.10] backdrop-blur-md border border-white/[0.20] px-3 py-1.5 text-[11px] font-semibold text-white/90">
                    {ex.sampleView}
                  </span>
                </div>

                {/* Mockup corto con degradado inferior para recorte editorial limpio */}
                <div className="relative max-h-[164px] sm:max-h-[196px] overflow-hidden rounded-2xl">
                  <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-3.5 items-start">
                    {/* Desktop Club Panel */}
                    <div className="md:col-span-7 lg:col-span-8 rounded-2xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-white/[0.14] dark:border-white/[0.20] p-3.5 flex flex-col gap-3 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-white/[0.12] pb-2">
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <SetmioLogo variant="horizontal" theme="dark" size="xs" showSubtitle={false} />
                          <span className="hidden sm:inline text-white/40">|</span>
                          <span className="text-[11px] font-semibold text-white/90 leading-snug">
                            {laptopMockup.clubName}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#B7F229] shrink-0">
                          {ex.sampleDataToday}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2">
                        <div className="rounded-xl bg-white/[0.05] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-white/[0.10] dark:border-white/[0.20] px-2.5 py-2 min-w-0">
                          <div className="text-[10px] text-white/80 leading-snug">
                            {laptopMockup.bookingsTodayLabel}
                          </div>
                          <div className="text-sm sm:text-base font-extrabold font-mono tabular-nums text-white mt-0.5 leading-tight">
                            {laptopMockup.bookingsTodayValue}
                          </div>
                        </div>
                        <div className="rounded-xl bg-white/[0.05] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-white/[0.10] dark:border-white/[0.20] px-2.5 py-2 min-w-0">
                          <div className="text-[10px] text-white/80 leading-snug">
                            {laptopMockup.activePlayersLabel}
                          </div>
                          <div className="text-sm sm:text-base font-extrabold font-mono tabular-nums text-white mt-0.5 leading-tight">
                            {laptopMockup.activePlayersValue}
                          </div>
                        </div>
                        <div className="rounded-xl bg-white/[0.05] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-white/[0.10] dark:border-white/[0.20] px-2.5 py-2 min-w-0">
                          <div className="text-[10px] text-white/80 leading-snug">
                            {laptopMockup.monthlyRevenueLabel}
                          </div>
                          <div className="text-sm sm:text-base font-extrabold font-mono tabular-nums text-[#B7F229] mt-0.5 leading-tight">
                            {laptopMockup.monthlyRevenueValue}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        {laptopMockup.recentActivity.slice(0, 2).map((item, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2 rounded-lg bg-white/[0.04] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-white/[0.08] dark:border-white/[0.18] px-2.5 py-1.5 text-[11px] text-white/90 leading-snug min-w-0"
                          >
                            <span
                              aria-hidden="true"
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                idx === 0 ? 'bg-[#B7F229]' : 'bg-white/60'
                              }`}
                            />
                            <span className="truncate">{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Mobile App Preview */}
                    <div className="hidden md:flex md:col-span-5 lg:col-span-4 rounded-2xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-white/[0.16] dark:border-white/[0.20] p-3.5 flex-col gap-2.5 shadow-lg min-w-0">
                      <div className="flex items-center justify-between gap-2 border-b border-white/[0.10] pb-2">
                        <div className="min-w-0">
                          <div className="text-[10px] font-semibold uppercase tracking-[0.10em] text-white/75 truncate">
                            {ex.exampleAppClub}
                          </div>
                          <div className="text-xs font-bold text-white truncate">
                            {ex.helloMateo}
                          </div>
                        </div>
                        <span className="w-2 h-2 rounded-full bg-[#B7F229] shrink-0" aria-hidden="true" />
                      </div>

                      <div className="rounded-xl bg-white/[0.06] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-white/[0.12] dark:border-white/[0.20] p-2.5 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-semibold text-white/80">
                            {mobileMockup.matchesTitle}
                          </span>
                          <span className="inline-flex items-center rounded bg-[#B7F229] px-1.5 py-0.5 text-[9px] font-extrabold text-[#0B1A2D]">
                            {ex.paidBadge}
                          </span>
                        </div>
                        <div className="text-xs font-bold text-white leading-snug">
                          {mobileMockup.nextMatchCourt}
                        </div>
                        <div className="text-[11px] text-white/80 leading-snug">
                          {mobileMockup.nextMatchTime}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Degradado inferior de cierre del mockup */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-20 bg-[linear-gradient(180deg,rgba(7,18,32,0)_0%,rgba(7,18,32,0.82)_65%,#071220_100%)] dark:bg-[linear-gradient(180deg,rgba(28,42,60,0)_0%,rgba(28,42,60,0.84)_65%,#1C2A3C_100%)]"
                  />
                </div>
              </div>
            </FeaturesRevealBlock>
          </div>

          {/* Índice de los 9 módulos separado del mockup, visible en primera pantalla */}
          <div className="rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_10px_28px_rgba(3,9,20,0.38)] p-3 sm:p-4">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {[...CORPORATE_MODULES]
                .sort((a, b) => Number(a.order) - Number(b.order))
                .map((mod, idx) => {
                  const modCopy = copy.modules[mod.id];
                  const chipLabel = modCopy?.breadcrumbTitle || mod.breadcrumbTitle || mod.title;
                  const modHref = mod.id === 'domotica-accesos' ? '/domotica' : `/modulos/${mod.id}`;
                  return (
                    <a
                      key={mod.id}
                      href={modHref}
                      onClick={(e) => {
                        e.preventDefault();
                        handleSelectModule(mod.id);
                      }}
                      style={
                        reducedMotion
                          ? undefined
                          : { transitionDelay: `${idx * 40}ms` }
                      }
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-[opacity,transform,background-color,border-color] duration-300 ease-out motion-reduce:transition-none motion-reduce:transform-none cursor-pointer ${
                        chipsEntered
                          ? 'opacity-100 translate-y-0'
                          : 'opacity-0 translate-y-2'
                      } bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] hover:bg-[#0B1A2D] hover:text-white dark:hover:bg-[#B7F229] dark:hover:text-[#0B1A2D] border-slate-200 dark:border-white/[0.20] hover:border-[#0B1A2D] dark:hover:border-[#B7F229] text-[#0B1A2D] dark:text-white group`}
                    >
                      <span className="font-mono text-[10px] font-bold text-[#64748B] group-hover:text-[#B7F229] dark:text-[#B7F229] dark:group-hover:text-[#0B1A2D]">
                        {mod.order}
                      </span>
                      <span>{chipLabel}</span>
                    </a>
                  );
                })}
            </div>
          </div>
          </div>

          {/* Category Filters — Single-Row Horizontal Snap Slider Without Counts */}
          <div className="relative -mx-4 px-4 sm:mx-0 sm:px-0 mt-7 sm:mt-8">
            <div
              ref={filterStripRef}
              onScroll={syncFilterScrollFade}
              role="tablist"
              aria-label={copy.filterAria}
              className="flex flex-nowrap items-center gap-2 overflow-x-auto snap-x snap-mandatory hide-scrollbar scroll-smooth pt-0.5 pe-10 sm:pe-8"
            >
              {categories.map((cat) => {
                const active = filter === cat.id;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleFilterChange(cat.id)}
                    className={`snap-start inline-flex items-center min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 motion-reduce:transition-none cursor-pointer border ${
                      active
                        ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                        : 'bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] text-[#0B1A2D] dark:text-slate-200 border-slate-200/90 dark:border-white/[0.15] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/50 hover:text-[#0B1A2D] dark:hover:text-white'
                    }`}
                  >
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 end-0 w-12 sm:w-14 bg-gradient-to-l rtl:bg-gradient-to-r from-white via-white/90 to-transparent dark:from-[#0B1A2D] dark:via-[#0B1A2D]/90 dark:to-transparent transition-opacity duration-200 ${
                filterShowFade ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </div>
        </CorporateContainer>
      </section>

      {/* 2. UNIFORM MODULE CARDS CATALOG */}
      <section className="pt-4 pb-10 sm:pt-4 sm:pb-16 bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_3%,#0B1A2D)] border-b border-slate-200/80 dark:border-white/[0.12]">
        <CorporateContainer className="space-y-8">
          <div
            className={`grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 items-stretch transition-opacity duration-200 ease-out motion-reduce:transition-none ${
              gridReady || reducedMotion ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {visibleModules.map((mod, idx) => {
              const Icon = MODULE_ICONS[mod.id] || Calendar;
              const modCopy = copy.modules[mod.id];
              const modCat = modCopy?.categoryLabel || mod.categoryLabel;
              const modTitle = modCopy?.title || mod.title;
              const modShortDesc = modCopy?.shortDesc || mod.shortDesc;
              const modBullets = modCopy?.bullets || mod.bullets;

              return (
                <FeaturesRevealBlock
                  key={mod.id}
                  delayMs={(idx % 2) * 55}
                  reducedMotion={reducedMotion}
                  className="flex"
                >
                  <article className="w-full p-6 sm:p-7 rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] md:hover:-translate-y-[2px] md:hover:border-[#B7F229]/70 dark:md:hover:border-[#B7F229]/60 md:hover:shadow-md md:hover:shadow-[#0B1A2D]/5 dark:md:hover:shadow-[0_14px_32px_rgba(3,9,20,0.48)] transition-[transform,border-color,box-shadow] duration-[180ms] ease-out motion-reduce:transform-none motion-reduce:transition-none flex flex-col justify-between space-y-6 min-w-0 text-start">
                    <div className="space-y-4 min-w-0">
                      <div className="flex items-center justify-between gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_14%,#0B1A2D)] text-[#B7F229] flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-300 text-end">
                          <span className="font-mono font-bold tabular-nums me-1.5 text-[#0B1A2D] dark:text-[#B7F229]">
                            {mod.order}
                          </span>
                          · {modCat}
                        </span>
                      </div>

                      <div className="space-y-2">
                        <h2 className="text-xl font-bold text-[#0B1A2D] dark:text-white font-display leading-snug">
                          {modTitle}
                        </h2>
                        <p className="text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
                          {modShortDesc}
                        </p>
                      </div>

                      <ul className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-white/[0.12] text-xs text-slate-700 dark:text-slate-200">
                        {modBullets.slice(0, 3).map((b) => (
                          <li key={b} className="flex items-start gap-2.5">
                            <Check className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                            <span className="leading-relaxed">{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-4 border-t border-slate-100 dark:border-white/[0.12] flex items-center justify-start">
                      <a
                        href={mod.id === 'domotica-accesos' ? '/domotica' : `/modulos/${mod.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          handleSelectModule(mod.id);
                        }}
                        className="group inline-flex items-center gap-1.5 text-sm font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline underline-offset-4 transition-colors cursor-pointer shrink-0 bg-transparent border-0 p-0"
                      >
                        <span>{copy.viewDetail}</span>
                        <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-150 md:group-hover:translate-x-[3px] motion-reduce:transform-none rtl:rotate-180" />
                      </a>
                    </div>
                  </article>
                </FeaturesRevealBlock>
              );
            })}
          </div>
        </CorporateContainer>
      </section>

      {/* 3. CLOSING DARK CTA BANNER & DIRECT ATTENTION */}
      <section id="cta-final" className="pt-16 sm:pt-20 pb-14 sm:pb-18 scroll-mt-24">
        <CorporateContainer className="space-y-5">
          <FeaturesRevealBlock delayMs={60} reducedMotion={reducedMotion}>
            <FeaturesCtaBanner
              eyebrow={copy.ctaEyebrow}
              title={copy.ctaTitle}
              subtitle={copy.ctaCatalogSub}
              primaryLabel={common.nav.register}
              onPrimary={handleOpenOnboardingClick}
              secondaryLabel={copy.ctaSecondary}
              onSecondary={handleOpenDemoClick}
            />
          </FeaturesRevealBlock>
          <FeaturesRevealBlock delayMs={80} reducedMotion={reducedMotion}>
            <CorporateDirectAttentionBand />
          </FeaturesRevealBlock>
        </CorporateContainer>
      </section>

      <RoleSelectorModal
        isOpen={localDemoModalOpen}
        onClose={() => setLocalDemoModalOpen(false)}
      />
    </div>
  );
};

