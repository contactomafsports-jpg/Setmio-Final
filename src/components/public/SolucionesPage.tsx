import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  Award,
  Building2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Info,
  Landmark,
  Medal,
  Play,
  Shield,
  Sparkles,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import { useApp, PublicPage } from '../../context/AppContext';
import {
  CorporateContainer,
  CorporateEyebrow,
  navigateCorporateRoute,
} from './corporate/CorporatePrimitives';
import {
  SETMIO_PRO_SEGMENTS,
  SetmioProSegment,
  SetmioProSegmentId,
} from './corporate/corporateData';
import { SolutionMockup } from './corporate/SolutionMockup';

export interface SolucionesPageProps {
  onBack?: () => void;
  onOpenDemo: () => void;
  onOpenRegister?: () => void;
  roleId?: string;
  onOpenRole?: (roleId: string) => void;
}

const SEGMENT_ICONS: Record<SetmioProSegmentId, React.ComponentType<{ className?: string }>> = {
  clubes: Building2,
  escuelas: GraduationCap,
  profesores: UserCheck,
  administraciones: Landmark,
  federaciones: Medal,
  equipos: Shield,
  profesionales: Award,
  'organizador-eventos': Trophy,
};

type L3Tab = 'capabilities' | 'workflow' | 'deployment';

const SOLUCIONES_BTN_PRIMARY =
  'inline-flex w-full sm:w-auto max-w-full min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-[#B7F229] bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D] font-semibold text-sm px-6 py-[14px] transition-[transform,box-shadow,background-color] duration-200 ease-out md:hover:-translate-y-[1px] md:hover:shadow-[0_10px_24px_rgba(11,26,45,0.18)] dark:md:hover:shadow-[0_10px_24px_rgba(183,242,41,0.20)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-none cursor-pointer active:scale-[0.98] whitespace-normal text-center leading-snug';

const SOLUCIONES_BTN_SECONDARY_ADAPTIVE =
  'inline-flex w-full sm:w-auto max-w-full min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-[#0B1A2D] dark:border-white bg-transparent hover:bg-[#0B1A2D]/5 dark:hover:bg-white/10 text-[#0B1A2D] dark:text-white font-semibold text-sm px-6 py-[14px] transition-colors duration-200 motion-reduce:transition-none cursor-pointer active:scale-[0.98] whitespace-normal text-center leading-snug';

const SOLUCIONES_BTN_SECONDARY_ON_DARK =
  'inline-flex w-full sm:w-auto max-w-full min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-white bg-transparent hover:bg-white/15 text-white font-semibold text-sm px-6 py-[14px] transition-colors duration-200 motion-reduce:transition-none cursor-pointer active:scale-[0.98] whitespace-normal text-center leading-snug';

function usePrefersReducedMotion(): boolean {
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

const SolutionReveal: React.FC<{
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}> = ({ children, delayMs = 0, className = '' }) => {
  const reducedMotion = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
    return !('IntersectionObserver' in window);
  });

  useEffect(() => {
    if (reducedMotion || visible || typeof window === 'undefined') {
      if (reducedMotion) setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, visible]);

  const show = reducedMotion || visible;

  return (
    <div
      ref={ref}
      style={!reducedMotion && delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`transition-[opacity,transform] duration-[400ms] ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
      } ${className}`}
    >
      {children}
    </div>
  );
};

const SolucionesCtaBanner: React.FC<{
  eyebrow: string;
  title: string;
  subtitle: string;
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel: string;
  onSecondary: () => void;
}> = ({ eyebrow, title, subtitle, primaryLabel, onPrimary, secondaryLabel, onSecondary }) => (
  <section className="rounded-3xl bg-[#0B1A2D] dark:bg-[#193352] border border-[#1A314D] dark:border-white/25 dark:shadow-[0_16px_36px_rgba(0,0,0,0.45)] pt-10 sm:pt-14 lg:pt-16 pb-8 sm:pb-12 lg:pb-14 px-7 sm:px-12 lg:px-14 text-white">
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
      <div className="space-y-3.5 max-w-2xl">
        <div className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#B7F229]">
          <span className="h-[2px] w-4 bg-[#B7F229]" aria-hidden="true" />
          <span>{eyebrow}</span>
        </div>
        <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-[1.12] text-white text-balance font-display">
          {title}
        </h2>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          {subtitle}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-3 shrink-0">
        <button type="button" onClick={onPrimary} className={SOLUCIONES_BTN_PRIMARY}>
          <span>{primaryLabel}</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>
        <button type="button" onClick={onSecondary} className={SOLUCIONES_BTN_SECONDARY_ON_DARK}>
          <Play className="w-3.5 h-3.5 fill-current shrink-0" />
          <span>{secondaryLabel}</span>
        </button>
      </div>
    </div>
  </section>
);

const CapabilityMediaBanner: React.FC<{
  imageUrl?: string;
  imageAlt?: string;
  indexLabel: string;
}> = ({ imageUrl, imageAlt, indexLabel }) => {
  const [hasError, setHasError] = useState(false);
  if (!imageUrl) return null;

  return (
    <div className="aspect-[16/10] w-full rounded-xl overflow-hidden border border-[#E5E7EB]/90 dark:border-white/[0.1] bg-[#0B1A2D]">
      {hasError ? (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#071220] via-[#0B1A2D] to-[#132A45]">
          <span className="font-mono text-xs font-bold tracking-[0.18em] text-[#B7F229]">
            {indexLabel}
          </span>
        </div>
      ) : (
        <img
          src={imageUrl}
          alt={imageAlt || ''}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover object-[50%_22%]"
        />
      )}
    </div>
  );
};

const OtherProfilesCarousel: React.FC<{
  segments: SetmioProSegment[];
  onSelectRole: (id: SetmioProSegmentId) => void;
  onViewAll: () => void;
  reducedMotion: boolean;
}> = ({ segments, onSelectRole, onViewAll, reducedMotion }) => {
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
    const scrollable = maxScroll > 8 && segments.length > 1;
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
    const gap = 16;
    const stride = Math.max(1, cardWidth + gap);
    const stops = Math.max(2, Math.min(segments.length, Math.round(maxScroll / stride) + 1));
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
  }, [segments.map((s) => s.id).join(',')]);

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
    <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0B1A2D] dark:text-white font-display">
          Otros perfiles de Setmio Pro
        </h2>
        <button
          type="button"
          onClick={onViewAll}
          className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer shrink-0"
        >
          Ver los 8 perfiles
        </button>
      </div>

      <div className="flex items-center gap-3 md:gap-4">
        {isScrollable && (
          <button
            type="button"
            onClick={() => scrollToIndex(activeIdx - 1)}
            disabled={!canPrev}
            aria-label="Perfil anterior"
            className="hidden md:inline-flex items-center justify-center w-10 h-10 rounded-full border border-slate-300 dark:border-[#244163] bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-white hover:border-[#0B1A2D] dark:hover:border-[#B7F229] disabled:opacity-35 disabled:cursor-not-allowed transition-colors duration-200 motion-reduce:transition-none shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}

        <div
          ref={trackRef}
          onScroll={syncScrollState}
          role="region"
          aria-label="Carrusel de otros perfiles de Setmio Pro"
          className="flex-1 min-w-0 flex items-stretch gap-4 overflow-x-auto snap-x snap-mandatory hide-scrollbar py-1"
        >
          {segments.map((seg) => {
            const SegIcon = SEGMENT_ICONS[seg.id];
            return (
              <a
                key={seg.id}
                href={seg.path}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectRole(seg.id);
                }}
                className="w-[272px] sm:w-[310px] lg:w-[calc((100%-2.5rem)/3.15)] shrink-0 snap-start text-left p-5 rounded-2xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] md:hover:border-[#0B1A2D]/40 dark:md:hover:border-[#B7F229]/50 transition-[transform,border-color,box-shadow] duration-200 ease-out md:hover:-translate-y-0.5 md:hover:shadow-md md:hover:shadow-[#0B1A2D]/5 dark:md:hover:shadow-black/25 motion-reduce:transform-none motion-reduce:transition-none flex flex-col justify-between gap-4 cursor-pointer group min-w-0 focus-visible:outline-3 focus-visible:outline-[#B7F229] focus-visible:outline-offset-2"
              >
                <div className="space-y-3 min-w-0">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono font-bold">
                    <span className="inline-flex items-center gap-2 text-[#0B1A2D] dark:text-[#B7F229]">
                      <span className="w-7 h-7 rounded-lg bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] inline-flex items-center justify-center shrink-0">
                        <SegIcon className="w-3.5 h-3.5" />
                      </span>
                      <span className="tabular-nums">{seg.order}</span>
                    </span>
                    <span className="font-sans font-medium text-[#64748B] dark:text-slate-300 truncate">
                      {seg.recommendedPlan}
                    </span>
                  </div>
                  <div className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white font-display group-hover:underline decoration-[#0B1A2D]/40 dark:decoration-[#B7F229]/60 underline-offset-4">
                    {seg.shortTitle}
                  </div>
                  <p className="text-xs text-[#64748B] dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {seg.headline}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                  <span>Ver solución</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 md:group-hover:translate-x-[3px] motion-reduce:transform-none" />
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
            aria-label="Siguiente perfil"
            className="hidden md:inline-flex items-center justify-center w-10 h-10 rounded-full border border-slate-300 dark:border-[#244163] bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-white hover:border-[#0B1A2D] dark:hover:border-[#B7F229] disabled:opacity-35 disabled:cursor-not-allowed transition-colors duration-200 motion-reduce:transition-none shrink-0 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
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
                  aria-label={`Ir a posición ${idx + 1} de ${totalStops}`}
                  aria-current={active ? 'true' : undefined}
                  className={`h-2 rounded-full transition-all duration-200 motion-reduce:transition-none cursor-pointer ${
                    active
                      ? 'w-6 bg-[#0B1A2D] dark:bg-[#B7F229]'
                      : 'w-2 bg-slate-300 dark:bg-[#244163] hover:bg-slate-400 dark:hover:bg-slate-500'
                  }`}
                />
              );
            })}
          </div>
          <span className="text-[11px] font-mono tabular-nums font-semibold text-slate-500 dark:text-slate-400">
            {activeIdx + 1} / {totalStops}
          </span>
        </div>
      )}
    </div>
  );
};

export function SolucionesPage({
  onBack: _onBack,
  onOpenDemo,
  onOpenRegister,
  roleId,
  onOpenRole,
}: SolucionesPageProps) {
  const { setPublicPage, t } = useApp();

  void _onBack;

  const resolveRole = (incoming?: string): SetmioProSegmentId | null => {
    if (!incoming) return null;
    if (incoming === 'clubes' || incoming === 'clubes-padel') return 'clubes';
    if (incoming === 'escuelas' || incoming === 'academias-escuelas' || incoming === 'schools') {
      return 'escuelas';
    }
    if (incoming === 'profesores' || incoming === 'entrenadores' || incoming === 'coaches') {
      return 'profesores';
    }
    if (
      incoming === 'administraciones' ||
      incoming === 'ayuntamientos' ||
      incoming === 'councils'
    ) {
      return 'administraciones';
    }
    if (incoming === 'federaciones' || incoming === 'federations') return 'federaciones';
    if (incoming === 'equipos' || incoming === 'teams') return 'equipos';
    if (
      incoming === 'profesionales' ||
      incoming === 'jugador-profesional' ||
      incoming === 'pro_players'
    ) {
      return 'profesionales';
    }
    if (
      incoming === 'organizador-eventos' ||
      incoming === 'event_organizers' ||
      incoming === 'eventos'
    ) {
      return 'organizador-eventos';
    }
    return null;
  };

  const [selectedRoleKey, setSelectedRoleKey] = useState<SetmioProSegmentId | null>(() =>
    resolveRole(roleId)
  );
  const [activeL3Tab, setActiveL3Tab] = useState<L3Tab>('capabilities');

  useEffect(() => {
    setSelectedRoleKey(resolveRole(roleId));
    setActiveL3Tab('capabilities');
  }, [roleId]);

  const navigate = (path: string, page: PublicPage) => {
    navigateCorporateRoute(path, page, setPublicPage);
  };

  const handleSelectRole = (id: SetmioProSegmentId) => {
    const seg = SETMIO_PRO_SEGMENTS.find((s) => s.id === id);
    if (!seg) return;
    setSelectedRoleKey(id);
    setActiveL3Tab('capabilities');
    onOpenRole?.(id);
    navigate(seg.path, seg.pageKey);
  };

  const handleBackToHub = () => {
    setSelectedRoleKey(null);
    navigate('/soluciones', 'solutions');
  };

  const handleRegisterClick = () => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/registro');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    onOpenRegister?.();
  };

  const reducedMotion = usePrefersReducedMotion();
  const activeSegment = selectedRoleKey
    ? SETMIO_PRO_SEGMENTS.find((s) => s.id === selectedRoleKey) || null
    : null;

  // LEVEL 2 & LEVEL 3: SEGMENT DETAIL VIEW
  if (activeSegment) {
    const ActiveIcon = SEGMENT_ICONS[activeSegment.id];
    const l3Labels: { id: L3Tab; label: string }[] = [
      { id: 'capabilities', label: 'Capacidades clave' },
      { id: 'workflow', label: 'Flujo operativo' },
      { id: 'deployment', label: 'Implantación y alcance' },
    ];
    const otherSegments = SETMIO_PRO_SEGMENTS.filter((s) => s.id !== activeSegment.id);

    return (
      <div className="bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white transition-colors duration-200 overflow-x-clip">
        {/* 1. COMPACT HERO & SUMMARY */}
        <section className="border-b border-[#E5E7EB] dark:border-[#1A314D] py-7 sm:py-11">
          <CorporateContainer className="space-y-6 sm:space-y-8">
            <nav
              aria-label="Ruta de navegación"
              className="flex items-center gap-1.5 text-xs whitespace-nowrap min-w-0"
            >
              <button
                type="button"
                onClick={() => navigate('/', 'home')}
                className="font-medium text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-[#B7F229] transition-colors cursor-pointer shrink-0"
              >
                Inicio
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/60 dark:text-slate-500 shrink-0" aria-hidden="true" />
              <button
                type="button"
                onClick={handleBackToHub}
                className="font-medium text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-[#B7F229] transition-colors cursor-pointer shrink-0"
              >
                Soluciones
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/60 dark:text-slate-500 shrink-0" aria-hidden="true" />
              <span className="font-semibold text-[#0B1A2D] dark:text-white truncate min-w-0">
                {activeSegment.shortTitle}
              </span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start animate-float-in">
              <div className="lg:col-span-8 space-y-4 sm:space-y-5 min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] inline-flex items-center justify-center shrink-0">
                    <ActiveIcon className="w-5 h-5" />
                  </span>
                  <CorporateEyebrow accent="lime">
                    {activeSegment.order} · {activeSegment.badge}
                  </CorporateEyebrow>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.08] font-display text-balance">
                  {activeSegment.headline}
                </h1>

                <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-300 leading-relaxed max-w-2xl">
                  {activeSegment.heroDetail}
                </p>

                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleRegisterClick}
                    className={SOLUCIONES_BTN_PRIMARY}
                  >
                    <span>{t('nav.register', 'Solicitar alta')}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                  <button
                    type="button"
                    onClick={onOpenDemo}
                    className={SOLUCIONES_BTN_SECONDARY_ADAPTIVE}
                  >
                    <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                    <span>Explorar demo por perfil</span>
                  </button>
                </div>
              </div>

              <aside className="lg:col-span-4 rounded-2xl bg-[#E5E7EB]/35 dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-5 sm:p-6 space-y-3.5 min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#64748B] dark:text-slate-300">
                  Resumen del perfil
                </div>
                <div className="text-base font-bold text-[#0B1A2D] dark:text-white font-display">
                  {activeSegment.title}
                </div>
                <ul className="space-y-2 text-xs text-[#0B1A2D] dark:text-slate-200 pt-2.5 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                  {activeSegment.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2 leading-relaxed">
                      <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#64748B] dark:text-slate-300">Plan recomendado</span>
                  <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229] text-right">
                    {activeSegment.recommendedPlan}
                  </span>
                </div>
              </aside>
            </div>
          </CorporateContainer>
        </section>

        {/* 1.5 ROLE-SPECIFIC PRODUCT MOCKUP */}
        <section className="py-8 sm:py-12 bg-white dark:bg-[#0B1A2D] border-b border-[#E5E7EB] dark:border-[#1A314D]">
          <CorporateContainer className="space-y-5">
            <SolutionReveal>
              <SolutionMockup segmentId={activeSegment.id} />
            </SolutionReveal>

            {activeSegment.id === 'clubes' && (
              <SolutionReveal>
                <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F7F9FC] dark:bg-[#0E2239] p-5 sm:p-6 flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] inline-flex items-center justify-center shrink-0 mt-0.5">
                    <Info className="w-4 h-4" />
                  </div>
                  <div className="space-y-1 text-xs sm:text-sm min-w-0">
                    <p className="font-bold text-[#0B1A2D] dark:text-white">
                      Esta es tu app de marca blanca. Setmio Player es otra app, independiente, para el jugador.
                    </p>
                    <p className="text-[#64748B] dark:text-slate-300 leading-relaxed">
                      ¿Quieres ofrecer Setmio Player a tus jugadores? Modelo de comercialización pendiente de definir.
                    </p>
                  </div>
                </div>
              </SolutionReveal>
            )}
          </CorporateContainer>
        </section>

        {/* 2. INTERACTIVE ARCHITECTURAL TABS & RELATED PROFILES */}
        <section className="py-10 sm:py-16 bg-[#E5E7EB]/30 dark:bg-[#081424] border-b border-[#E5E7EB] dark:border-[#1A314D]">
          <CorporateContainer className="space-y-8 sm:space-y-10">
            <div
              role="tablist"
              aria-label="Secciones de la solución"
              className="flex flex-wrap items-center gap-2"
            >
              {l3Labels.map((tab) => {
                const isSelected = activeL3Tab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveL3Tab(tab.id)}
                    className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold transition-colors duration-150 motion-reduce:transition-none cursor-pointer border-2 ${
                      isSelected
                        ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                        : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D] hover:border-[#0B1A2D] dark:hover:border-[#B7F229]/60 hover:text-[#0B1A2D] dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div key={activeL3Tab} className="animate-float-in motion-reduce:animate-none">
              {activeL3Tab === 'capabilities' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 items-stretch">
                  {activeSegment.capabilities.map((cap, idx) => (
                    <article
                      key={cap.title}
                      className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] md:hover:border-[#0B1A2D]/40 dark:md:hover:border-[#B7F229]/50 transition-[transform,border-color,box-shadow] duration-200 ease-out md:hover:-translate-y-0.5 md:hover:shadow-md md:hover:shadow-[#0B1A2D]/5 dark:md:hover:shadow-black/25 motion-reduce:transform-none motion-reduce:transition-none flex flex-col justify-between space-y-5 min-w-0"
                    >
                      <div className="space-y-4 min-w-0">
                        <CapabilityMediaBanner
                          imageUrl={cap.imageUrl}
                          imageAlt={cap.imageAlt}
                          indexLabel={`0${idx + 1}`}
                        />
                        <div className="space-y-3 min-w-0">
                          <span className="font-mono text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                            0{idx + 1}
                          </span>
                          <h2 className="text-lg font-bold text-[#0B1A2D] dark:text-white font-display leading-snug">
                            {cap.title}
                          </h2>
                          <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                            {cap.desc}
                          </p>
                          <ul className="space-y-2 pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] text-xs text-[#0B1A2D] dark:text-slate-200">
                            {cap.bullets.map((b) => (
                              <li key={b} className="flex items-start gap-2 leading-relaxed">
                                <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-medium text-[#64748B] dark:text-slate-300">
                        {cap.specLabel}
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {activeL3Tab === 'workflow' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#E5E7EB] dark:border-[#1A314D] rounded-2xl divide-y sm:divide-y-0 sm:divide-x divide-[#E5E7EB] dark:divide-[#1A314D] bg-white dark:bg-[#0E2239] overflow-hidden">
                  {activeSegment.workflow.map((step) => (
                    <div key={step.number} className="p-6 sm:p-7 space-y-2.5">
                      <span className="font-mono text-lg font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                        {step.number}
                      </span>
                      <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white font-display">
                        {step.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {activeL3Tab === 'deployment' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
                    {activeSegment.deployment.map((item) => (
                      <div
                        key={item.label}
                        className="p-6 rounded-2xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] md:hover:border-[#0B1A2D]/40 dark:md:hover:border-[#B7F229]/50 transition-[transform,border-color,box-shadow] duration-200 ease-out md:hover:-translate-y-0.5 md:hover:shadow-md md:hover:shadow-[#0B1A2D]/5 dark:md:hover:shadow-black/25 motion-reduce:transform-none motion-reduce:transition-none flex flex-col justify-between space-y-4 min-w-0"
                      >
                        <div className="space-y-2">
                          <div className="text-xs font-semibold text-[#64748B] dark:text-slate-300">
                            {item.label}
                          </div>
                          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-[#B7F229] font-display">
                            {item.value}
                          </div>
                          <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
                            {item.detail}
                          </p>
                        </div>
                        {item.points && item.points.length > 0 && (
                          <ul className="space-y-1.5 pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] text-xs text-[#0B1A2D] dark:text-slate-200">
                            {item.points.map((pt) => (
                              <li key={pt} className="flex items-start gap-2 leading-relaxed">
                                <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="p-6 sm:p-7 rounded-2xl border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <h2 className="text-lg font-bold text-[#0B1A2D] dark:text-white font-display">
                        {activeSegment.outcomeTitle}
                      </h2>
                      <span className="text-xs font-medium text-[#64748B] dark:text-slate-300">
                        Suscripción modular con instalación inicial guiada
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {activeSegment.outcomes.map((outcome) => (
                        <div
                          key={outcome}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-[#0B1A2D] dark:text-slate-200 leading-relaxed"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
                          <span>{outcome}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Horizontal Carousel to the 7 Other Profiles */}
            <SolutionReveal>
              <OtherProfilesCarousel
                segments={otherSegments}
                onSelectRole={handleSelectRole}
                onViewAll={handleBackToHub}
                reducedMotion={reducedMotion}
              />
            </SolutionReveal>
          </CorporateContainer>
        </section>

        {/* 3. CLOSING DARK CTA BANNER */}
        <section id="cta-final" className="pt-16 sm:pt-20 pb-14 sm:pb-18 scroll-mt-24">
          <CorporateContainer>
            <SolutionReveal>
              {(() => {
                const ctaBySegment: Record<string, { title: string; subtitle: string }> = {
                  clubes: {
                    title: 'Centraliza pistas, socios y marca blanca en tu club',
                    subtitle: 'Ponemos en marcha tu dominio propio, tu cuadrante de reservas y la domótica por PIN con migración asistida.',
                  },
                  escuelas: {
                    title: 'Ordena grupos, niveles y cuotas de tu escuela',
                    subtitle: 'Configura la matriz docente, evaluaciones y remesas periódicas sin hojas de cálculo paralelas.',
                  },
                  profesores: {
                    title: 'Profesionaliza tus clases particulares y bonos',
                    subtitle: 'Gestiona tu agenda semanal, seguimiento técnico de alumnos y cobros directos desde un único panel.',
                  },
                  administraciones: {
                    title: 'Moderniza la reserva municipal de pistas públicas',
                    subtitle: 'Despliegue preparado para tasas de empadronados, cesión a clubes locales y apertura autónoma sin recepción.',
                  },
                  federaciones: {
                    title: 'Unifica licencias, circuitos oficiales y rankings',
                    subtitle: 'Coordina clubes afiliados, inscripciones y actas de competición bajo una infraestructura propia.',
                  },
                  equipos: {
                    title: 'Coordina convocatorias, alineaciones y bote del equipo',
                    subtitle: 'Organiza jornadas de liga, confirmación de disponibilidad y reparto de gastos de forma transparente.',
                  },
                  profesionales: {
                    title: 'Reúne tu gira, patrocinadores y clinics en un mismo lugar',
                    subtitle: 'Proyecta tu marca personal con calendario oficial, dossier para partners y gestión directa de campus.',
                  },
                  'organizador-eventos': {
                    title: 'Publica torneos, cuadros y resultados en directo',
                    subtitle: 'Automatiza inscripciones por categoría, programación de pistas y rankings en cada edición.',
                  },
                };
                const customCta = ctaBySegment[activeSegment.id] || {
                  title: `Activa Setmio Pro · ${activeSegment.shortTitle}`,
                  subtitle: 'Inicia el alta de tu suscripción modular con puesta en marcha asistida o explora la plataforma.',
                };
                return (
                  <SolucionesCtaBanner
                    eyebrow={`Setmio Pro · ${activeSegment.shortTitle}`}
                    title={customCta.title}
                    subtitle={customCta.subtitle}
                    primaryLabel={t('nav.register', 'Solicitar alta')}
                    onPrimary={handleRegisterClick}
                    secondaryLabel="Explorar demo por perfil"
                    onSecondary={onOpenDemo}
                  />
                );
              })()}
            </SolutionReveal>
          </CorporateContainer>
        </section>
      </div>
    );
  }

  // LEVEL 1 HUB: /soluciones
  return (
    <div className="bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white transition-colors duration-200 overflow-x-clip">
      {/* 1. COMPACT HERO */}
      <section className="border-b border-[#E5E7EB] dark:border-[#1A314D] py-7 sm:py-11">
        <CorporateContainer className="space-y-5 sm:space-y-6">
          <nav aria-label="Ruta de navegación" className="flex items-center gap-1.5 text-xs whitespace-nowrap">
            <button
              type="button"
              onClick={() => navigate('/', 'home')}
              className="font-medium text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-[#B7F229] transition-colors cursor-pointer"
            >
              Inicio
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/60 dark:text-slate-500 shrink-0" aria-hidden="true" />
            <span className="font-semibold text-[#0B1A2D] dark:text-white">
              Soluciones
            </span>
          </nav>

          <div className="max-w-3xl space-y-3.5 animate-float-in">
            <CorporateEyebrow accent="lime">Setmio Pro · Setmio Player</CorporateEyebrow>
            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.08] font-display text-balance">
              Soluciones adaptadas a cada perfil del pádel.
            </h1>
            <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-300 leading-relaxed max-w-2xl">
              Selecciona tu perfil en Setmio Pro para consultar sus capacidades y su flujo operativo. Tu app de club o escuela es tu marca blanca; Setmio Player es la app independiente del jugador.
            </p>
          </div>
        </CorporateContainer>
      </section>

      {/* 2. SETMIO PRO (8 PROFILES) + SETMIO PLAYER CONNECTION */}
      <section className="py-10 sm:py-16 bg-[#E5E7EB]/30 dark:bg-[#081424] border-b border-[#E5E7EB] dark:border-[#1A314D]">
        <CorporateContainer className="space-y-8 sm:space-y-10">
          <SolutionReveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E5E7EB] dark:border-[#1A314D] pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#64748B] dark:text-slate-300">
                  Setmio Pro · Gestión Profesional y Marca Blanca
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B1A2D] dark:text-white mt-1 font-display">
                  Ocho perfiles profesionales en un ecosistema unificado
                </h2>
              </div>
              <span className="text-xs font-medium text-[#64748B] dark:text-slate-300">
                Los perfiles de Setmio Pro pueden trabajar con Setmio Player, la app independiente del jugador.
              </span>
            </div>
          </SolutionReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 items-stretch">
            {SETMIO_PRO_SEGMENTS.map((seg, idx) => {
              const Icon = SEGMENT_ICONS[seg.id];
              return (
                <SolutionReveal key={seg.id} delayMs={(idx % 2) * 60} className="flex">
                  <article className="w-full rounded-2xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] md:hover:border-[#0B1A2D]/40 dark:md:hover:border-[#B7F229]/50 transition-[transform,border-color,box-shadow] duration-200 ease-out md:hover:-translate-y-0.5 md:hover:shadow-md md:hover:shadow-[#0B1A2D]/5 dark:md:hover:shadow-black/25 motion-reduce:transform-none motion-reduce:transition-none flex flex-col min-w-0 group">
                    <button
                      type="button"
                      onClick={() => handleSelectRole(seg.id)}
                      className="w-full h-full p-5 sm:p-6 text-left flex flex-col justify-between gap-5 cursor-pointer"
                    >
                      <div className="space-y-3.5 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] flex items-center justify-center shrink-0">
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className="font-mono text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                            {seg.order}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <h3 className="text-lg sm:text-xl font-bold text-[#0B1A2D] dark:text-white font-display leading-snug group-hover:underline decoration-[#0B1A2D]/40 dark:decoration-[#B7F229]/60 underline-offset-4">
                            {seg.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                            {seg.summary}
                          </p>
                        </div>

                        <ul className="space-y-2 pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] text-xs text-[#0B1A2D] dark:text-slate-200">
                          {seg.highlights.slice(0, 3).map((h) => (
                            <li key={h} className="flex items-start gap-2 leading-relaxed">
                              <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="w-full pt-3.5 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-3 text-xs">
                        <span className="text-[#64748B] dark:text-slate-300 font-medium truncate min-w-0">
                          {seg.recommendedPlan}
                        </span>
                        <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229] inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap">
                          <span>Ver solución</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 md:group-hover:translate-x-0.5 motion-reduce:transform-none" />
                        </span>
                      </div>
                    </button>
                  </article>
                </SolutionReveal>
              );
            })}
          </div>

          {/* Setmio Player Independent Product Block */}
          <SolutionReveal>
            <article className="rounded-2xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-6 sm:p-8">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:gap-10">
                <div className="space-y-3 max-w-2xl min-w-0">
                  <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#8B5CF6]">
                    <Users className="w-4 h-4 shrink-0" />
                    <span>Setmio Player · Producto independiente para el jugador</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B1A2D] dark:text-white font-display leading-snug">
                    Setmio Player es la app propia del jugador, independiente de tu club o escuela.
                  </h2>
                  <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                    Los perfiles de Setmio Pro pueden trabajar con Setmio Player, la app independiente del jugador con pautas de{' '}
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0B1A2D] dark:text-white">
                      <Sparkles className="w-3.5 h-3.5 text-[#8B5CF6]" />
                      Asistente IA
                    </span>
                    . La app de cada club o escuela es su app de marca blanca, no Setmio Player.
                  </p>
                </div>

                <div className="shrink-0 w-full lg:w-auto">
                  <button
                    type="button"
                    onClick={() => navigate('/para-jugadores', 'players_app')}
                    className={SOLUCIONES_BTN_SECONDARY_ADAPTIVE}
                  >
                    <span>Explorar Setmio Player</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>
            </article>
          </SolutionReveal>
        </CorporateContainer>
      </section>

      {/* 3. CLOSING DARK CTA BANNER */}
      <section id="cta-final" className="pt-16 sm:pt-20 pb-14 sm:pb-18 scroll-mt-24">
        <CorporateContainer>
          <SolutionReveal>
            <SolucionesCtaBanner
              eyebrow="Setmio Pro · Suscripción modular con alta guiada"
              title="Activa la solución adecuada para tu entidad"
              subtitle="Configuramos tu plataforma con puesta en marcha asistida, migración inicial de datos y sin comisiones por pista."
              primaryLabel={t('nav.register', 'Solicitar alta')}
              onPrimary={handleRegisterClick}
              secondaryLabel="Explorar demo por perfil"
              onSecondary={onOpenDemo}
            />
          </SolutionReveal>
        </CorporateContainer>
      </section>
    </div>
  );
}

export default SolucionesPage;
