import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Cpu,
  Layers,
  Minus,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useApp, PublicPage } from '../../context/AppContext';
import { usePublicLanguage } from '../../context/PublicLanguageContext';
import {
  getCorporateCommon,
  getPricingCopy,
  PricingTierLocalized,
} from '../../locales/corporate';
import { RoleSelectorModal } from '../common/RoleSelectorModal';
import {
  CorporateContainer,
  CorporateEyebrow,
  navigateCorporateRoute,
} from './corporate/CorporatePrimitives';
import {
  FeaturesCtaBanner,
  FeaturesRevealBlock,
  usePrefersReducedMotion,
} from './FeaturesView';

interface PricingViewProps {
  onBack?: () => void;
  onOpenDemo?: () => void;
  onOpenRegister?: () => void;
}

const PRICING_CYCLE_STORAGE_KEY = 'setmio_pricing_billing_cycle';

function getInitialBillingCycle(): 'monthly' | 'yearly' {
  if (typeof window === 'undefined') return 'monthly';
  try {
    const saved = window.localStorage.getItem(PRICING_CYCLE_STORAGE_KEY);
    if (saved === 'yearly' || saved === 'monthly') return saved;
  } catch {
    // Ignore storage read restrictions
  }
  return 'monthly';
}

type ProPlanColId = 'esencial' | 'club' | 'pro' | 'custom';
type PlayerPlanColId = 'gratis' | 'plus' | 'premium';

const PRO_COL_ORDER: ProPlanColId[] = ['esencial', 'club', 'pro', 'custom'];
const PLAYER_COL_ORDER: PlayerPlanColId[] = ['gratis', 'plus', 'premium'];

function getInitialProductTrack(): 'pro' | 'player' {
  if (typeof window === 'undefined') return 'pro';
  const param = new URLSearchParams(window.location.search).get('producto');
  return param === 'player' ? 'player' : 'pro';
}

export const PricingView: React.FC<PricingViewProps> = ({
  onBack: _onBack,
  onOpenDemo,
  onOpenRegister,
}) => {
  const [productTrack, setProductTrack] = useState<'pro' | 'player'>(getInitialProductTrack);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>(getInitialBillingCycle);
  const [localDemoModalOpen, setLocalDemoModalOpen] = useState(false);
  const [activeFAQ, setActiveFAQ] = useState<number | null>(0);
  const playerComparisonScrollRef = useRef<HTMLDivElement>(null);
  const proComparisonScrollRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const { setPublicPage, triggerDemoToast } = useApp();
  const { publicLanguage: language } = usePublicLanguage();

  const copy = getPricingCopy(language);
  const common = getCorporateCommon(language);
  const activeFaqs = productTrack === 'player' ? copy.faq.playerFaqs : copy.faq.proFaqs;

  void _onBack;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncProductFromUrl = () => {
      const param = new URLSearchParams(window.location.search).get('producto');
      if (param === 'player') {
        setProductTrack('player');
      } else if (param === 'pro') {
        setProductTrack('pro');
      }
    };
    syncProductFromUrl();
    window.addEventListener('popstate', syncProductFromUrl);
    return () => window.removeEventListener('popstate', syncProductFromUrl);
  }, []);

  const handleSelectProductTrack = (nextTrack: 'pro' | 'player') => {
    setProductTrack(nextTrack);
    setActiveFAQ(0);
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      params.set('producto', nextTrack);
      const qs = params.toString();
      const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
      window.history.replaceState({}, '', nextUrl);
    }
  };

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = copy.pageTitle;
    }
  }, [copy.pageTitle]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(PRICING_CYCLE_STORAGE_KEY, billingCycle);
    } catch {
      // Ignore storage write restrictions
    }
  }, [billingCycle]);

  useEffect(() => {
    if (productTrack === 'player' && playerComparisonScrollRef.current) {
      playerComparisonScrollRef.current.scrollLeft = 0;
    }
    if (productTrack === 'pro' && proComparisonScrollRef.current) {
      proComparisonScrollRef.current.scrollLeft = 0;
    }
  }, [productTrack]);

  const navigate = (path: string, page: PublicPage) => {
    navigateCorporateRoute(path, page, setPublicPage);
  };

  const handleSelectPlan = (tier: PricingTierLocalized) => {
    if (typeof window !== 'undefined') {
      window.history.pushState({ plan: tier.param }, '', `/registro?plan=${tier.param}`);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    onOpenRegister?.();
  };

  const handleRegisterCta = () => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/registro');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    onOpenRegister?.();
  };

  const handleOpenDemoClick = () => {
    if (onOpenDemo) {
      onOpenDemo();
    } else {
      setLocalDemoModalOpen(true);
    }
  };

  const renderComparisonCell = (val: string | boolean, track: 'pro' | 'player' = 'pro') => {
    if (val === true) {
      return (
        <span
          className={`inline-flex items-center justify-center w-6 h-6 rounded-full ${
            track === 'player'
              ? 'bg-[#8B5CF6] text-white'
              : 'bg-[#B7F229] text-[#0B1A2D]'
          }`}
          aria-label={copy.comparison.includedAria}
        >
          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
        </span>
      );
    }
    if (val === false) {
      return (
        <span
          className="inline-flex items-center justify-center text-[#64748B] dark:text-white/50"
          aria-label={copy.comparison.notIncludedAria}
        >
          <Minus className="w-4 h-4" />
        </span>
      );
    }
    return (
      <span className="text-[12px] font-medium text-[#0B1A2D] dark:text-white/90 leading-snug inline-block">
        {val}
      </span>
    );
  };

  const tierEsencial = copy.tiers[0];
  const tierClub = copy.tiers[1];
  const tierPro = copy.tiers[2];
  const extras = copy.comparisonExtras;

  const proColMeta: Record<
    ProPlanColId,
    {
      id: ProPlanColId;
      name: string;
      priceText: string;
      ctaLabel: string;
      onCta: () => void;
      featured: boolean;
    }
  > = {
    esencial: {
      id: 'esencial',
      name: tierEsencial?.name ?? 'Esencial',
      priceText:
        billingCycle === 'yearly'
          ? `${tierEsencial?.priceYearly ?? 63}€${copy.comparison.perMonth}`
          : `${tierEsencial?.priceMonthly ?? 79}€${copy.comparison.perMonth}`,
      ctaLabel: tierEsencial?.cta ?? common.nav.register,
      onCta: () => tierEsencial && handleSelectPlan(tierEsencial),
      featured: false,
    },
    club: {
      id: 'club',
      name: tierClub?.name ?? 'Club & Academia',
      priceText:
        billingCycle === 'yearly'
          ? `${tierClub?.priceYearly ?? 119}€${copy.comparison.perMonth}`
          : `${tierClub?.priceMonthly ?? 149}€${copy.comparison.perMonth}`,
      ctaLabel: tierClub?.cta ?? common.nav.register,
      onCta: () => tierClub && handleSelectPlan(tierClub),
      featured: true,
    },
    pro: {
      id: 'pro',
      name: tierPro?.name ?? 'Pro 360',
      priceText:
        billingCycle === 'yearly'
          ? `${tierPro?.priceYearly ?? 199}€${copy.comparison.perMonth}`
          : `${tierPro?.priceMonthly ?? 249}€${copy.comparison.perMonth}`,
      ctaLabel: tierPro?.cta ?? common.nav.register,
      onCta: () => tierPro && handleSelectPlan(tierPro),
      featured: false,
    },
    custom: {
      id: 'custom',
      name: copy.comparison.colCustom,
      priceText: copy.comparison.colCustomSub,
      ctaLabel: copy.customPlan.cta,
      onCta: () => navigate('/contacto', 'contact'),
      featured: false,
    },
  };

  const proGroupedRows = [0, 1, 2].map((groupIndex) => {
    const startIdx = groupIndex === 0 ? 0 : groupIndex === 1 ? 5 : 8;
    const endIdx = groupIndex === 0 ? 5 : groupIndex === 1 ? 8 : copy.comparison.rows.length;
    return {
      groupIndex,
      title: extras.proGroupTitles[groupIndex] ?? '',
      rows: copy.comparison.rows.slice(startIdx, endIdx),
    };
  });

  const playerColMeta: Record<
    PlayerPlanColId,
    {
      id: PlayerPlanColId;
      name: string;
      priceText: string;
      ctaLabel: string;
      onCta: () => void;
      featured: boolean;
    }
  > = {
    gratis: {
      id: 'gratis',
      name: copy.playerTrack.levels[0]?.name ?? 'Gratis',
      priceText: '0 €',
      ctaLabel: extras.playerComparison.notifyShortCta,
      onCta: () =>
        triggerDemoToast(
          copy.playerTrack.notifyToastTitle,
          copy.playerTrack.notifyToastDesc,
          'info'
        ),
      featured: false,
    },
    plus: {
      id: 'plus',
      name: copy.playerTrack.levels[1]?.name ?? 'Plus',
      priceText: copy.playerTrack.tbdBadge,
      ctaLabel: extras.playerComparison.notifyShortCta,
      onCta: () =>
        triggerDemoToast(
          copy.playerTrack.notifyToastTitle,
          copy.playerTrack.notifyToastDesc,
          'info'
        ),
      featured: true,
    },
    premium: {
      id: 'premium',
      name: copy.playerTrack.levels[2]?.name ?? 'Premium',
      priceText: copy.playerTrack.tbdBadge,
      ctaLabel: extras.playerComparison.notifyShortCta,
      onCta: () =>
        triggerDemoToast(
          copy.playerTrack.notifyToastTitle,
          copy.playerTrack.notifyToastDesc,
          'info'
        ),
      featured: false,
    },
  };

  const playerGroupedRows = [0, 1, 2].map((groupIndex) => ({
    groupIndex,
    title: extras.playerComparison.groupTitles[groupIndex] ?? '',
    rows: extras.playerComparison.rows.filter((r) => r.groupIndex === groupIndex),
  }));

  return (
    <div className="bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white transition-colors duration-200 overflow-x-clip">
      {/* 1. STATIC SHARED HERO + TWO-CARD PRODUCT SWITCHER */}
      <section className="border-b border-[#E5E7EB] dark:border-white/[0.12] pt-3 pb-7 sm:pt-4 sm:pb-11">
        <CorporateContainer className="space-y-6 sm:space-y-7">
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
              className="inline-flex min-h-[44px] sm:min-h-0 items-center font-medium text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition-colors cursor-pointer shrink-0"
            >
              {common.breadcrumbs.home}
            </a>
            <ChevronRight
              className="w-3.5 h-3.5 text-[#64748B]/70 dark:text-white/55 shrink-0 rtl:rotate-180"
              aria-hidden="true"
            />
            <span className="font-semibold text-[#0B1A2D] dark:text-white">
              {copy.breadcrumbCurrent}
            </span>
          </nav>

          {/* Static Shared Hero — identical in height & copy regardless of productTrack */}
          <div className="max-w-3xl space-y-3.5 animate-float-in motion-reduce:animate-none">
            <CorporateEyebrow accent="navy">{copy.sharedHero.eyebrow}</CorporateEyebrow>
            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.08] font-display text-balance">
              {copy.sharedHero.title}
            </h1>
            <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-200 leading-relaxed max-w-2xl">
              {copy.sharedHero.subtitle}
            </p>
          </div>

          {/* Selector Pro / Player — 2 tarjetas lado a lado (76-84 px, radio 20-24 px, tinte pálido + borde + check) */}
          <div className="pt-1">
            <div
              role="tablist"
              aria-label={copy.sharedHero.tablistAria}
              className="grid grid-cols-2 gap-3 sm:gap-4 w-full max-w-xl"
            >
              <button
                type="button"
                role="tab"
                aria-selected={productTrack === 'pro'}
                onClick={() => handleSelectProductTrack('pro')}
                className={`min-w-0 min-h-[76px] h-[80px] max-h-[84px] px-3.5 sm:px-5 py-3 rounded-[22px] flex items-center justify-between gap-2.5 text-start transition-colors duration-150 motion-reduce:transition-none cursor-pointer ${
                  productTrack === 'pro'
                    ? 'bg-[#B7F229]/15 dark:bg-[color-mix(in_srgb,#B7F229_12%,color-mix(in_srgb,#FFFFFF_8%,#0B1A2D))] border-2 border-[#B7F229] dark:shadow-[0_10px_24px_rgba(3,9,20,0.36)]'
                    : 'bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.16] dark:shadow-[0_8px_20px_rgba(3,9,20,0.32)] hover:border-[#0B1A2D]/35 dark:hover:border-white/35'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[13px] sm:text-base font-extrabold font-display leading-tight text-[#0B1A2D] dark:text-white">
                    Setmio Pro
                  </div>
                  <div className="text-[11px] sm:text-xs font-medium leading-tight mt-0.5 text-[#64748B] dark:text-slate-200">
                    {copy.sharedHero.proCardSub}
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    productTrack === 'pro'
                      ? 'bg-[#B7F229] text-[#0B1A2D]'
                      : 'border border-[#E5E7EB] dark:border-white/30 bg-transparent text-transparent'
                  }`}
                >
                  {productTrack === 'pro' && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={productTrack === 'player'}
                onClick={() => handleSelectProductTrack('player')}
                className={`min-w-0 min-h-[76px] h-[80px] max-h-[84px] px-3.5 sm:px-5 py-3 rounded-[22px] flex items-center justify-between gap-2.5 text-start transition-colors duration-150 motion-reduce:transition-none cursor-pointer ${
                  productTrack === 'player'
                    ? 'bg-[#8B5CF6]/12 dark:bg-[color-mix(in_srgb,#8B5CF6_18%,color-mix(in_srgb,#FFFFFF_8%,#0B1A2D))] border-2 border-[#8B5CF6] dark:shadow-[0_10px_24px_rgba(3,9,20,0.36)]'
                    : 'bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.16] dark:shadow-[0_8px_20px_rgba(3,9,20,0.32)] hover:border-[#8B5CF6]/50 dark:hover:border-[#8B5CF6]/65'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[13px] sm:text-base font-extrabold font-display leading-tight text-[#0B1A2D] dark:text-white">
                    Setmio Player
                  </div>
                  <div className="text-[11px] sm:text-xs font-medium leading-tight mt-0.5 text-[#64748B] dark:text-slate-200">
                    {copy.sharedHero.playerCardSub}
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    productTrack === 'player'
                      ? 'bg-[#8B5CF6] text-white'
                      : 'border border-[#E5E7EB] dark:border-white/30 bg-transparent text-transparent'
                  }`}
                >
                  {productTrack === 'player' && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                </span>
              </button>
            </div>
          </div>
        </CorporateContainer>
      </section>

      {/* 2. TRACK-SPECIFIC SUBHEADER, BILLING TOGGLE & PLANS / LEVELS */}
      {productTrack === 'player' ? (
        <section className="py-10 sm:py-16 bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_3%,#0B1A2D)] border-b border-[#E5E7EB] dark:border-white/[0.12]">
          <CorporateContainer className="space-y-8 sm:space-y-10">
            {/* Track-specific heading placed strictly BELOW the tablist */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#E5E7EB] dark:border-white/[0.12]">
              <div className="max-w-2xl space-y-2.5">
                <CorporateEyebrow accent="violet">{copy.trackHeader.playerEyebrow}</CorporateEyebrow>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1A2D] dark:text-white font-display leading-tight">
                  {copy.trackHeader.playerTitle}
                </h2>
                <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-200 leading-relaxed">
                  {copy.trackHeader.playerSubtitle}
                </p>
              </div>
              <span className="text-xs text-[#64748B] dark:text-slate-300 lg:text-end shrink-0">
                {copy.trackHeader.playerBillingNote}
              </span>
            </div>

            <FeaturesRevealBlock reducedMotion={reducedMotion}>
              <div className="rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] p-6 sm:p-10 space-y-8">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#E5E7EB] dark:border-white/[0.12]">
                  <div className="max-w-2xl space-y-2.5">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#8B5CF6]/15 dark:bg-[#8B5CF6] text-[#8B5CF6] dark:text-white text-[11px] font-bold uppercase tracking-[0.14em]">
                      {copy.playerTrack.badge}
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2D] dark:text-white font-display tracking-tight">
                      {copy.playerTrack.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-200 leading-relaxed">
                      {copy.playerTrack.desc}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        triggerDemoToast(
                          copy.playerTrack.notifyToastTitle,
                          copy.playerTrack.notifyToastDesc,
                          'info'
                        )
                      }
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#8B5CF6] hover:bg-[#8B5CF6]/90 text-white font-bold text-xs sm:text-sm px-6 py-2.5 transition-colors duration-150 motion-reduce:transition-none cursor-pointer"
                    >
                      <span>{copy.playerTrack.notifyCta}</span>
                      <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                    </button>
                    <a
                      href="/para-jugadores"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate('/para-jugadores', 'players_app');
                      }}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-[#0B1A2D] dark:border-white bg-transparent hover:bg-[#0B1A2D]/5 dark:hover:bg-white/10 text-[#0B1A2D] dark:text-white font-semibold text-xs sm:text-sm px-5 py-2.5 transition-colors duration-150 motion-reduce:transition-none cursor-pointer"
                    >
                      <span>{copy.playerTrack.knowCta}</span>
                    </a>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {copy.playerTrack.levels.map((level, idx) => {
                    const isFeatured = idx === 1;
                    const levelPriceLabel = idx === 0 ? '0 €' : copy.playerTrack.tbdBadge;
                    return (
                      <div
                        key={level.name}
                        className={`rounded-2xl overflow-hidden flex flex-col justify-between ${
                          isFeatured
                            ? 'bg-white dark:bg-[color-mix(in_srgb,#8B5CF6_16%,color-mix(in_srgb,#FFFFFF_14%,#0B1A2D))] text-[#0B1A2D] dark:text-white border-2 border-[#8B5CF6] shadow-md shadow-[#8B5CF6]/10 dark:shadow-[0_16px_38px_rgba(3,9,20,0.52)]'
                            : 'bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-white/[0.20] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)]'
                        }`}
                      >
                        {isFeatured && (
                          <div className="h-1.5 w-full bg-[#8B5CF6]" aria-hidden="true" />
                        )}
                        <div className="p-6 space-y-3.5 flex-1">
                          <div className="space-y-2">
                            {isFeatured && (
                              <div>
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#8B5CF6] text-white text-[10px] font-bold uppercase tracking-[0.12em]">
                                  {extras.mostChosenBadge}
                                </span>
                              </div>
                            )}
                            <div className="text-xl font-extrabold font-display text-[#0B1A2D] dark:text-white">
                              {level.name}
                            </div>
                            <p className="text-xs font-semibold text-[#8B5CF6] dark:text-white/95">
                              {level.subtitle}
                            </p>
                          </div>

                          <div className="py-3 border-y border-[#E5E7EB] dark:border-white/[0.14]">
                            <span
                              className={`text-base sm:text-lg font-extrabold font-mono tabular-nums tracking-tight ${
                                idx === 0
                                  ? 'text-[#0B1A2D] dark:text-white'
                                  : isFeatured
                                    ? 'text-[#8B5CF6] dark:text-white'
                                    : 'text-[#0B1A2D] dark:text-white/90'
                              }`}
                            >
                              {levelPriceLabel}
                            </span>
                          </div>

                          <p className="text-xs sm:text-sm leading-relaxed text-[#64748B] dark:text-slate-200">
                            {level.detail}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </FeaturesRevealBlock>

            {/* 3-LEVEL PLAYER COMPARISON TABLE (Gratis 0 € visible first, sticky first column, blue + violet) */}
            <FeaturesRevealBlock delayMs={70} reducedMotion={reducedMotion}>
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <div className="space-y-1.5">
                    <CorporateEyebrow accent="violet">{extras.playerComparison.eyebrow}</CorporateEyebrow>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2D] dark:text-white font-display tracking-tight">
                      {extras.playerComparison.title}
                    </h3>
                  </div>

                  <span className="md:hidden text-xs font-semibold text-[#64748B] dark:text-slate-300 self-end shrink-0">
                    {extras.swipeHint}
                  </span>
                </div>

                {/* Multi-Column Responsive Sticky-First-Column Comparison Table */}
                <div className="relative rounded-2xl border border-[#E5E7EB] dark:border-white/[0.15] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] overflow-hidden">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none md:hidden absolute top-0 bottom-0 end-0 w-5 z-10 bg-gradient-to-l from-[#0B1A2D]/[0.07] dark:from-[#0B1A2D]/70 to-transparent"
                  />
                  <div
                    ref={playerComparisonScrollRef}
                    className="overflow-auto max-h-[75vh] md:max-h-[78vh] snap-x snap-mandatory scroll-smooth"
                  >
                    <table className="w-full min-w-[520px] sm:min-w-[608px] text-start border-separate border-spacing-0">
                      <thead>
                        <tr>
                          <th className="sticky top-0 start-0 z-40 w-[124px] min-w-[124px] max-w-[132px] min-[480px]:w-[164px] min-[480px]:min-w-[164px] min-[480px]:max-w-[174px] sm:w-[255px] sm:min-w-[235px] sm:max-w-[285px] bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)] py-3.5 px-3 sm:px-5 text-start align-bottom border-e border-b border-[#E5E7EB] dark:border-white/[0.18] shadow-[4px_4px_10px_-3px_rgba(11,26,45,0.14)] dark:shadow-[4px_4px_12px_-3px_rgba(0,0,0,0.55)]">
                            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#64748B] dark:text-slate-300">
                              <span className="sm:hidden">{extras.colFeatureShort}</span>
                              <span className="hidden sm:inline">{copy.comparison.colFeature}</span>
                            </span>
                          </th>
                          {PLAYER_COL_ORDER.map((colId) => {
                            const col = playerColMeta[colId];
                            return (
                              <th
                                key={colId}
                                className={`sticky top-0 z-30 w-[132px] min-w-[132px] sm:w-auto sm:min-w-[168px] snap-start py-3.5 px-2.5 sm:px-4 text-center align-bottom border-b border-[#E5E7EB] dark:border-white/[0.18] ${
                                  col.featured
                                    ? 'bg-[color-mix(in_srgb,#8B5CF6_14%,#FFFFFF)] dark:bg-[color-mix(in_srgb,#8B5CF6_22%,color-mix(in_srgb,#FFFFFF_8%,#0B1A2D))] text-[#0B1A2D] dark:text-white border-x-2 border-x-[#8B5CF6] shadow-[inset_0_3px_0_0_#8B5CF6,0_4px_10px_-3px_rgba(11,26,45,0.12)] dark:shadow-[inset_0_3px_0_0_#8B5CF6,0_4px_12px_-3px_rgba(0,0,0,0.55)]'
                                    : 'bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)] text-[#0B1A2D] dark:text-white border-s border-s-[#E5E7EB] dark:border-s-white/[0.14] shadow-[0_4px_10px_-3px_rgba(11,26,45,0.12)] dark:shadow-[0_4px_12px_-3px_rgba(0,0,0,0.55)]'
                                }`}
                              >
                                <div className="flex flex-col items-center justify-end gap-1">
                                  {col.featured && (
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#8B5CF6] text-white text-[10px] font-bold uppercase tracking-wider">
                                      {extras.mostChosenBadge}
                                    </span>
                                  )}
                                  <div className="text-xs sm:text-sm font-extrabold font-display text-[#0B1A2D] dark:text-white">
                                    {col.name}
                                  </div>
                                  <div
                                    className={`text-[11px] font-mono tabular-nums font-bold ${
                                      col.featured
                                        ? 'text-[#8B5CF6] dark:text-white'
                                        : col.id === 'gratis'
                                          ? 'text-[#0B1A2D] dark:text-white'
                                          : 'text-[#64748B] dark:text-slate-300'
                                    }`}
                                  >
                                    {col.priceText}
                                  </div>
                                </div>
                              </th>
                            );
                          })}
                        </tr>
                      </thead>
                      <tbody className="text-xs">
                        {playerGroupedRows.map((group) => {
                          if (group.rows.length === 0) return null;
                          return (
                            <React.Fragment key={group.groupIndex}>
                              <tr className="bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)]">
                                <th
                                  scope="row"
                                  className="sticky start-0 z-20 w-[124px] min-w-[124px] max-w-[132px] min-[480px]:w-[164px] min-[480px]:min-w-[164px] min-[480px]:max-w-[174px] sm:w-[255px] sm:min-w-[235px] sm:max-w-[285px] bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)] py-2 px-3 sm:px-5 text-start text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#64748B] dark:text-slate-200 whitespace-normal break-words leading-snug border-e border-b border-[#E5E7EB] dark:border-white/[0.14] shadow-[4px_0_12px_-4px_rgba(11,26,45,0.12)] dark:shadow-[4px_0_14px_-4px_rgba(0,0,0,0.45)]"
                                >
                                  {group.title}
                                </th>
                                {PLAYER_COL_ORDER.map((colId) => {
                                  const isFeatured = colId === 'plus';
                                  return (
                                    <td
                                      key={colId}
                                      className={`py-2 px-3 border-b border-[#E5E7EB] dark:border-white/[0.14] ${
                                        isFeatured
                                          ? 'bg-[color-mix(in_srgb,#8B5CF6_16%,#F5F7F8)] dark:bg-[color-mix(in_srgb,#8B5CF6_20%,color-mix(in_srgb,#FFFFFF_8%,#0B1A2D))] border-x-2 border-x-[#8B5CF6]'
                                          : 'border-s border-s-[#E5E7EB]/60 dark:border-s-white/[0.12]'
                                      }`}
                                    />
                                  );
                                })}
                              </tr>
                              {group.rows.map((row) => (
                                <tr
                                  key={row.feature}
                                  className="hover:bg-[#F5F7F8]/60 dark:hover:bg-white/[0.04] transition-colors"
                                >
                                  <th
                                    scope="row"
                                    className="sticky start-0 z-20 w-[124px] min-w-[124px] max-w-[132px] min-[480px]:w-[164px] min-[480px]:min-w-[164px] min-[480px]:max-w-[174px] sm:w-[255px] sm:min-w-[235px] sm:max-w-[285px] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] py-3 px-3 sm:px-5 font-semibold text-[#0B1A2D] dark:text-white align-middle text-start leading-snug border-e border-b border-[#E5E7EB] dark:border-white/[0.14] shadow-[4px_0_12px_-4px_rgba(11,26,45,0.12)] dark:shadow-[4px_0_14px_-4px_rgba(0,0,0,0.45)]"
                                  >
                                    {row.feature}
                                  </th>
                                  {PLAYER_COL_ORDER.map((colId) => {
                                    const isFeatured = colId === 'plus';
                                    return (
                                      <td
                                        key={colId}
                                        className={`w-[132px] min-w-[132px] sm:w-auto sm:min-w-[168px] py-3 px-2.5 sm:px-4 text-center align-middle border-b border-[#E5E7EB] dark:border-white/[0.14] ${
                                          isFeatured
                                            ? 'bg-[#8B5CF6]/[0.10] dark:bg-[color-mix(in_srgb,#8B5CF6_16%,color-mix(in_srgb,#FFFFFF_7%,#0B1A2D))] border-x-2 border-x-[#8B5CF6]'
                                            : 'border-s border-s-[#E5E7EB]/60 dark:border-s-white/[0.12]'
                                        }`}
                                      >
                                        {renderComparisonCell(row[colId], 'player')}
                                      </td>
                                    );
                                  })}
                                </tr>
                              ))}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                      <tfoot>
                        <tr className="bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)]">
                          <td className="sticky start-0 z-20 w-[124px] min-w-[124px] max-w-[132px] min-[480px]:w-[164px] min-[480px]:min-w-[164px] min-[480px]:max-w-[174px] sm:w-[255px] sm:min-w-[235px] sm:max-w-[285px] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] py-4 px-3 sm:px-5 border-e border-[#E5E7EB] dark:border-white/[0.14] shadow-[4px_0_12px_-4px_rgba(11,26,45,0.12)] dark:shadow-[4px_0_14px_-4px_rgba(0,0,0,0.45)]" />
                          {PLAYER_COL_ORDER.map((colId) => {
                            const col = playerColMeta[colId];
                            return (
                              <td
                                key={colId}
                                className={`w-[132px] min-w-[132px] sm:w-auto sm:min-w-[168px] py-4 px-2.5 sm:px-4 text-center align-middle ${
                                  col.featured
                                    ? 'bg-[#8B5CF6]/[0.10] dark:bg-[color-mix(in_srgb,#8B5CF6_16%,color-mix(in_srgb,#FFFFFF_7%,#0B1A2D))] border-x-2 border-b-2 border-[#8B5CF6]'
                                    : 'border-s border-s-[#E5E7EB]/60 dark:border-s-white/[0.12]'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={col.onCta}
                                  className={`w-full max-w-[144px] min-h-[44px] px-3 py-2 rounded-full text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                                    col.featured
                                      ? 'bg-[#8B5CF6] hover:bg-[#8B5CF6]/90 text-white'
                                      : 'bg-[#0B1A2D] hover:bg-[#0B1A2D]/90 text-white dark:bg-[color-mix(in_srgb,#FFFFFF_14%,#0B1A2D)] dark:hover:bg-[color-mix(in_srgb,#FFFFFF_20%,#0B1A2D)] dark:border dark:border-white/25'
                                  }`}
                                >
                                  {col.ctaLabel}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              </div>
            </FeaturesRevealBlock>
          </CorporateContainer>
        </section>
      ) : (
        <section className="py-10 sm:py-16 bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_3%,#0B1A2D)] border-b border-[#E5E7EB] dark:border-white/[0.12]">
          <CorporateContainer className="space-y-10 sm:space-y-12">
            {/* Track-specific heading & billing cycle toggle placed strictly BELOW the tablist */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E5E7EB] dark:border-white/[0.12]">
              <div className="max-w-2xl space-y-2.5">
                <CorporateEyebrow accent="lime">{copy.trackHeader.proEyebrow}</CorporateEyebrow>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1A2D] dark:text-white font-display leading-tight">
                  {copy.trackHeader.proTitle}
                </h2>
                <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-200 leading-relaxed">
                  {copy.trackHeader.proSubtitle}
                </p>
              </div>

              <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
                <div
                  role="group"
                  aria-label={copy.trackHeader.periodGroupAria}
                  className="inline-flex items-center gap-1.5 p-1 rounded-full border border-[#E5E7EB] dark:border-white/[0.16] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] dark:shadow-[0_8px_20px_rgba(3,9,20,0.32)]"
                >
                  <button
                    type="button"
                    onClick={() => setBillingCycle('monthly')}
                    aria-pressed={billingCycle === 'monthly'}
                    className={`min-h-[44px] px-4 sm:px-5 py-2 rounded-full text-xs font-bold transition-colors duration-150 motion-reduce:transition-none cursor-pointer whitespace-nowrap ${
                      billingCycle === 'monthly'
                        ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                        : 'text-[#64748B] dark:text-slate-200 hover:text-[#0B1A2D] dark:hover:text-white'
                    }`}
                  >
                    {copy.trackHeader.monthlyLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillingCycle('yearly')}
                    aria-pressed={billingCycle === 'yearly'}
                    className={`min-h-[44px] px-4 sm:px-5 py-2 rounded-full text-xs font-bold transition-colors duration-150 motion-reduce:transition-none cursor-pointer inline-flex items-center gap-2 whitespace-nowrap ${
                      billingCycle === 'yearly'
                        ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                        : 'text-[#64748B] dark:text-slate-200 hover:text-[#0B1A2D] dark:hover:text-white'
                    }`}
                  >
                    <span>{copy.trackHeader.yearlyLabel}</span>
                    <span
                      className={`text-[10px] tabular-nums ${
                        billingCycle === 'yearly'
                          ? 'text-[#B7F229] dark:text-[#0B1A2D]/85'
                          : 'text-[#64748B] dark:text-slate-300'
                      }`}
                    >
                      {copy.trackHeader.discountBadge}
                    </span>
                  </button>
                </div>
                <span className="text-xs text-[#64748B] dark:text-slate-300">
                  {copy.trackHeader.proBillingNote}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {copy.tiers.map((tier, idx) => {
                const price = billingCycle === 'yearly' ? tier.priceYearly : tier.priceMonthly;

                return (
                  <FeaturesRevealBlock
                    key={tier.id}
                    delayMs={idx * 55}
                    reducedMotion={reducedMotion}
                    className="flex"
                  >
                    <article
                      className={`w-full rounded-2xl overflow-hidden flex flex-col justify-between transition-[transform,border-color,box-shadow] duration-[180ms] ease-out md:hover:-translate-y-[2px] motion-reduce:transform-none motion-reduce:transition-none min-w-0 ${
                        tier.featured
                          ? 'bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] text-[#0B1A2D] dark:text-white border-2 border-[#B7F229] shadow-lg shadow-[#0B1A2D]/10 dark:shadow-[0_20px_50px_rgba(3,9,20,0.56)]'
                          : 'bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] md:hover:border-[#0B1A2D]/40 dark:md:hover:border-[#B7F229]/55 md:hover:shadow-md md:hover:shadow-[#0B1A2D]/5 dark:md:hover:shadow-[0_16px_38px_rgba(3,9,20,0.52)]'
                      }`}
                    >
                      {tier.featured && (
                        <div className="h-1.5 w-full bg-[#B7F229] shrink-0" aria-hidden="true" />
                      )}
                      <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between min-w-0">
                        <div className="space-y-5 min-w-0">
                          {/* Tier Header */}
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <span
                                className={
                                  tier.featured
                                    ? 'inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#B7F229] text-[#0B1A2D] font-bold uppercase tracking-[0.12em]'
                                    : 'font-bold uppercase tracking-[0.14em] text-[#64748B] dark:text-slate-300'
                                }
                              >
                                {tier.featured ? extras.mostChosenBadge : tier.badge}
                              </span>
                              <span className="font-mono font-bold tabular-nums text-[#64748B] dark:text-slate-300">
                                {tier.order}
                              </span>
                            </div>

                            <h3 className="text-2xl font-extrabold font-display tracking-tight text-[#0B1A2D] dark:text-white">
                              {tier.name}
                            </h3>

                            <p className="text-xs leading-relaxed text-[#64748B] dark:text-slate-200">
                              {tier.desc}
                            </p>
                          </div>

                          {/* Price */}
                          <div className="py-4 border-y border-[#E5E7EB] dark:border-white/[0.14]">
                            <div className="flex items-baseline gap-1.5">
                              <span
                                className={`text-4xl font-extrabold font-mono tabular-nums tracking-tight ${
                                  tier.featured
                                    ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                                    : 'text-[#0B1A2D] dark:text-white'
                                }`}
                              >
                                {price}€
                              </span>
                              <span className="text-xs font-medium text-[#64748B] dark:text-slate-300">
                                {billingCycle === 'yearly'
                                  ? copy.trackHeader.perMonthYearly
                                  : copy.trackHeader.perMonthMonthly}
                              </span>
                            </div>
                          </div>

                          {/* Module Summary */}
                          <div className="flex items-center gap-1.5 text-xs font-bold text-[#0B1A2D] dark:text-white">
                            <Layers className="w-3.5 h-3.5 shrink-0 text-[#0B1A2D] dark:text-[#B7F229]" />
                            <span>{tier.modulesSummary}</span>
                          </div>

                          {/* Included Modules List */}
                          <ul className="space-y-2.5 pt-1">
                            {tier.includedModules.map((mod) => (
                              <li
                                key={mod.label}
                                className="text-xs flex items-start gap-2.5 leading-relaxed text-[#0B1A2D]/85 dark:text-slate-200"
                              >
                                {mod.isAi ? (
                                  <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                                ) : mod.domoticaHref ? (
                                  <Cpu className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                                ) : (
                                  <Check className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                                )}
                                {mod.domoticaHref ? (
                                  <a
                                    href={mod.domoticaHref}
                                    onClick={(e) => {
                                      e.preventDefault();
                                      navigate(mod.domoticaHref!, 'modules');
                                    }}
                                    className="font-semibold text-[#0B1A2D] dark:text-[#B7F229] hover:underline underline-offset-4"
                                  >
                                    {mod.label}
                                  </a>
                                ) : (
                                  <span>{mod.label}</span>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Unified Pill Card CTA */}
                        <div className="pt-6 mt-6 border-t border-[#E5E7EB] dark:border-white/[0.14]">
                          <button
                            type="button"
                            onClick={() => handleSelectPlan(tier)}
                            className={`w-full min-h-[44px] px-5 py-3 rounded-full text-xs sm:text-sm font-bold transition-colors duration-150 motion-reduce:transition-none flex items-center justify-center gap-2 cursor-pointer ${
                              tier.featured
                                ? 'bg-[#B7F229] hover:bg-[#B7F229]/90 text-[#0B1A2D]'
                                : 'bg-[#0B1A2D] hover:bg-[#0B1A2D]/90 text-white dark:bg-[color-mix(in_srgb,#FFFFFF_14%,#0B1A2D)] dark:hover:bg-[color-mix(in_srgb,#FFFFFF_20%,#0B1A2D)] dark:border dark:border-white/25'
                            }`}
                          >
                            <span>{tier.cta}</span>
                            <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                          </button>
                        </div>
                      </div>
                    </article>
                  </FeaturesRevealBlock>
                );
              })}
            </div>

            {/* 4. CUSTOM / INSTITUTIONAL INQUIRY PATH */}
            <FeaturesRevealBlock delayMs={60} reducedMotion={reducedMotion}>
              <article className="rounded-2xl border border-[#E5E7EB] dark:border-white/[0.15] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] p-6 sm:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
                  <div className="lg:col-span-8 space-y-4 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#64748B] dark:text-slate-300">
                      <Building2 className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                      <span>{copy.customPlan.eyebrow}</span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white font-display tracking-tight">
                        {copy.customPlan.title}
                      </h3>
                      <p className="text-sm font-semibold text-[#0B1A2D] dark:text-white/95 leading-snug">
                        {copy.customPlan.subtitle}
                      </p>
                      <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-200 leading-relaxed max-w-2xl">
                        {copy.customPlan.desc}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      {copy.customPlan.modules.map((item) => (
                        <div
                          key={item}
                          className="flex items-start gap-2 text-xs text-[#0B1A2D]/85 dark:text-slate-200 leading-relaxed"
                        >
                          <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-4 lg:border-s border-[#E5E7EB] dark:border-white/[0.14] lg:ps-8 flex flex-col justify-between gap-4 min-w-0">
                    <div className="space-y-1">
                      <div className="text-lg font-extrabold text-[#0B1A2D] dark:text-white font-display">
                        {copy.customPlan.priceLabel}
                      </div>
                      <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
                        {copy.customPlan.priceNote}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate('/contacto', 'contact')}
                      className="w-full min-h-[44px] px-6 py-3 rounded-full bg-[#0B1A2D] hover:bg-[#0B1A2D]/90 text-white dark:bg-[color-mix(in_srgb,#FFFFFF_14%,#0B1A2D)] dark:hover:bg-[color-mix(in_srgb,#FFFFFF_20%,#0B1A2D)] dark:border dark:border-white/25 font-bold text-sm transition-colors duration-150 motion-reduce:transition-none flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>{copy.customPlan.cta}</span>
                      <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                    </button>
                  </div>
                </div>
              </article>
            </FeaturesRevealBlock>

            {/* 4-PLAN COMPARISON TABLE (no selectors, compact sticky header, CTA footer row) */}
            <FeaturesRevealBlock delayMs={60} reducedMotion={reducedMotion}>
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <div className="space-y-1.5">
                    <CorporateEyebrow accent="navy">{copy.comparison.eyebrow}</CorporateEyebrow>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2D] dark:text-white font-display tracking-tight">
                      {copy.comparison.title}
                    </h3>
                  </div>

                  <span className="md:hidden text-xs font-semibold text-[#64748B] dark:text-slate-300 self-end shrink-0">
                    {extras.swipeHint}
                  </span>
                </div>

                {/* Unified Horizontal Scroll Multi-Column Table (Sticky 1st Col + Compact Sticky Header + Bottom CTA Row) */}
                <div className="relative rounded-2xl border border-[#E5E7EB] dark:border-white/[0.15] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] overflow-hidden">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none md:hidden absolute top-0 bottom-0 end-0 w-5 z-10 bg-gradient-to-l from-[#0B1A2D]/[0.07] dark:from-[#0B1A2D]/70 to-transparent"
                  />
                  <div
                    ref={proComparisonScrollRef}
                    className="overflow-auto max-h-[75vh] md:max-h-[78vh] snap-x snap-mandatory scroll-smooth"
                  >
                    <table className="w-full min-w-[666px] sm:min-w-[880px] text-start border-separate border-spacing-0">
                      <thead>
                        <tr>
                          <th className="sticky top-0 start-0 z-40 w-[130px] min-w-[130px] max-w-[138px] min-[480px]:w-[180px] min-[480px]:min-w-[180px] min-[480px]:max-w-[192px] sm:w-[255px] sm:min-w-[235px] sm:max-w-[285px] bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)] py-3.5 px-3 sm:px-5 text-start align-bottom border-e border-b border-[#E5E7EB] dark:border-white/[0.18] shadow-[4px_4px_10px_-3px_rgba(11,26,45,0.14)] dark:shadow-[4px_4px_12px_-3px_rgba(0,0,0,0.55)]">
                            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#64748B] dark:text-slate-300">
                              <span className="sm:hidden">{extras.colFeatureShort}</span>
                              <span className="hidden sm:inline">{copy.comparison.colFeature}</span>
                            </span>
                          </th>
                          {PRO_COL_ORDER.map((colId) => {
                            const col = proColMeta[colId];
                            return (
                              <th
                                key={colId}
                                className={`sticky top-0 z-30 w-[134px] min-w-[134px] sm:w-auto sm:min-w-[168px] snap-start py-3.5 px-2.5 sm:px-4 text-center align-bottom border-b border-[#E5E7EB] dark:border-white/[0.18] ${
                                  col.featured
                                    ? 'bg-[color-mix(in_srgb,#B7F229_20%,#FFFFFF)] dark:bg-[color-mix(in_srgb,#B7F229_14%,color-mix(in_srgb,#FFFFFF_8%,#0B1A2D))] text-[#0B1A2D] dark:text-white border-x-2 border-x-[#B7F229] shadow-[inset_0_3px_0_0_#B7F229,0_4px_10px_-3px_rgba(11,26,45,0.12)] dark:shadow-[inset_0_3px_0_0_#B7F229,0_4px_12px_-3px_rgba(0,0,0,0.55)]'
                                    : 'bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)] text-[#0B1A2D] dark:text-white border-s border-s-[#E5E7EB] dark:border-s-white/[0.14] shadow-[0_4px_10px_-3px_rgba(11,26,45,0.12)] dark:shadow-[0_4px_12px_-3px_rgba(0,0,0,0.55)]'
                                }`}
                              >
                                <div className="flex flex-col items-center justify-end gap-1">
                                  {col.featured && (
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#B7F229] text-[#0B1A2D] text-[10px] font-bold uppercase tracking-wider">
                                      {extras.mostChosenBadge}
                                    </span>
                                  )}
                                  <div className="text-xs sm:text-sm font-extrabold font-display text-[#0B1A2D] dark:text-white">
                                    {col.name}
                                  </div>
                                  <div
                                    className={`font-mono font-extrabold text-xs sm:text-sm tabular-nums ${
                                      col.featured
                                        ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                                        : 'text-[#0B1A2D] dark:text-white/95'
                                    }`}
                                  >
                                    {col.priceText}
                                  </div>
                                </div>
                              </th>
                            );
                          })}
                        </tr>
                      </thead>
                      <tbody className="text-xs">
                        {proGroupedRows.map((group) => {
                          if (group.rows.length === 0) return null;
                          return (
                            <React.Fragment key={group.groupIndex}>
                              <tr className="bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)]">
                                <th
                                  scope="row"
                                  className="sticky start-0 z-20 w-[130px] min-w-[130px] max-w-[138px] min-[480px]:w-[180px] min-[480px]:min-w-[180px] min-[480px]:max-w-[192px] sm:w-[255px] sm:min-w-[235px] sm:max-w-[285px] bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_11%,#0B1A2D)] py-2 px-3 sm:px-5 text-start text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#64748B] dark:text-slate-200 whitespace-normal break-words leading-snug border-e border-b border-[#E5E7EB] dark:border-white/[0.14] shadow-[4px_0_12px_-4px_rgba(11,26,45,0.12)] dark:shadow-[4px_0_14px_-4px_rgba(0,0,0,0.45)]"
                                >
                                  {group.title}
                                </th>
                                {PRO_COL_ORDER.map((colId) => {
                                  const isFeatured = colId === 'club';
                                  return (
                                    <td
                                      key={colId}
                                      className={`py-2 px-3 border-b border-[#E5E7EB] dark:border-white/[0.14] ${
                                        isFeatured
                                          ? 'bg-[color-mix(in_srgb,#B7F229_22%,#F5F7F8)] dark:bg-[color-mix(in_srgb,#B7F229_12%,color-mix(in_srgb,#FFFFFF_8%,#0B1A2D))] border-x-2 border-x-[#B7F229]'
                                          : 'border-s border-s-[#E5E7EB]/60 dark:border-s-white/[0.12]'
                                      }`}
                                    />
                                  );
                                })}
                              </tr>
                              {group.rows.map((row) => (
                                <tr
                                  key={row.feature}
                                  className="hover:bg-[#F5F7F8]/60 dark:hover:bg-white/[0.04] transition-colors"
                                >
                                  <th
                                    scope="row"
                                    className="sticky start-0 z-20 w-[130px] min-w-[130px] max-w-[138px] min-[480px]:w-[180px] min-[480px]:min-w-[180px] min-[480px]:max-w-[192px] sm:w-[255px] sm:min-w-[235px] sm:max-w-[285px] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] py-3 px-3 sm:px-5 font-semibold text-[#0B1A2D] dark:text-white align-middle text-start leading-snug border-e border-b border-[#E5E7EB] dark:border-white/[0.14] shadow-[4px_0_12px_-4px_rgba(11,26,45,0.12)] dark:shadow-[4px_0_14px_-4px_rgba(0,0,0,0.45)]"
                                  >
                                    {row.domoticaLink ? (
                                      <a
                                        href="/domotica"
                                        onClick={(e) => {
                                          e.preventDefault();
                                          navigate('/domotica', 'modules');
                                        }}
                                        className="inline-flex items-center gap-1.5 font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline underline-offset-4"
                                      >
                                        <span>{row.feature}</span>
                                        <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
                                      </a>
                                    ) : (
                                      <span>{row.feature}</span>
                                    )}
                                  </th>
                                  {PRO_COL_ORDER.map((colId) => {
                                    const isFeatured = colId === 'club';
                                    return (
                                      <td
                                        key={colId}
                                        className={`w-[134px] min-w-[134px] sm:w-auto sm:min-w-[168px] py-3 px-2.5 sm:px-4 text-center align-middle border-b border-[#E5E7EB] dark:border-white/[0.14] ${
                                          isFeatured
                                            ? 'bg-[#B7F229]/[0.10] dark:bg-[color-mix(in_srgb,#B7F229_10%,color-mix(in_srgb,#FFFFFF_7%,#0B1A2D))] border-x-2 border-x-[#B7F229]'
                                            : 'border-s border-s-[#E5E7EB]/60 dark:border-s-white/[0.12]'
                                        }`}
                                      >
                                        {renderComparisonCell(row[colId], 'pro')}
                                      </td>
                                    );
                                  })}
                                </tr>
                              ))}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                      <tfoot>
                        <tr className="bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)]">
                          <td className="sticky start-0 z-20 w-[130px] min-w-[130px] max-w-[138px] min-[480px]:w-[180px] min-[480px]:min-w-[180px] min-[480px]:max-w-[192px] sm:w-[255px] sm:min-w-[235px] sm:max-w-[285px] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] py-4 px-3 sm:px-5 border-e border-[#E5E7EB] dark:border-white/[0.14] shadow-[4px_0_12px_-4px_rgba(11,26,45,0.12)] dark:shadow-[4px_0_14px_-4px_rgba(0,0,0,0.45)]" />
                          {PRO_COL_ORDER.map((colId) => {
                            const col = proColMeta[colId];
                            return (
                              <td
                                key={colId}
                                className={`w-[134px] min-w-[134px] sm:w-auto sm:min-w-[168px] py-4 px-2.5 sm:px-4 text-center align-middle ${
                                  col.featured
                                    ? 'bg-[#B7F229]/[0.10] dark:bg-[color-mix(in_srgb,#B7F229_10%,color-mix(in_srgb,#FFFFFF_7%,#0B1A2D))] border-x-2 border-b-2 border-[#B7F229]'
                                    : 'border-s border-s-[#E5E7EB]/60 dark:border-s-white/[0.12]'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={col.onCta}
                                  className={`w-full max-w-[144px] min-h-[44px] px-3 py-2 rounded-full text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                                    col.featured
                                      ? 'bg-[#B7F229] hover:bg-[#B7F229]/90 text-[#0B1A2D]'
                                      : 'bg-[#0B1A2D] hover:bg-[#0B1A2D]/90 text-white dark:bg-[color-mix(in_srgb,#FFFFFF_14%,#0B1A2D)] dark:hover:bg-[color-mix(in_srgb,#FFFFFF_20%,#0B1A2D)] dark:border dark:border-white/25'
                                  }`}
                                >
                                  {col.ctaLabel}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              </div>
            </FeaturesRevealBlock>

            {/* Transparency Strip: Installation & Independent Setmio Player */}
            <FeaturesRevealBlock delayMs={60} reducedMotion={reducedMotion}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] p-6 sm:p-7 space-y-2.5">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#0B1A2D] dark:text-white font-display">
                    <ShieldCheck className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                    <span>{copy.transparency.installTitle}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-200 leading-relaxed">
                    {copy.transparency.installDesc}
                  </p>
                </div>

                <div className="rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] p-6 sm:p-7 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#8B5CF6] dark:text-white">
                      <span className="h-[2px] w-3 bg-[#8B5CF6] shrink-0" aria-hidden="true" />
                      <span>{copy.transparency.playerEyebrow}</span>
                    </div>
                    <div className="text-sm font-bold text-[#0B1A2D] dark:text-white font-display">
                      {copy.transparency.playerTitle}
                    </div>
                    <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-200 leading-relaxed">
                      {copy.transparency.playerDesc}
                    </p>
                  </div>
                  <div>
                    <a
                      href="/para-jugadores"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate('/para-jugadores', 'players_app');
                      }}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-[#0B1A2D] dark:border-white bg-transparent hover:bg-[#0B1A2D]/5 dark:hover:bg-white/10 text-[#0B1A2D] dark:text-white font-semibold text-xs px-5 py-2.5 transition-colors duration-150 motion-reduce:transition-none cursor-pointer"
                    >
                      <span>{copy.transparency.playerCta}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
                    </a>
                  </div>
                </div>
              </div>
            </FeaturesRevealBlock>
          </CorporateContainer>
        </section>
      )}

      {/* 2.5 PRICING FAQ */}
      <section className="py-12 sm:py-16 border-b border-[#E5E7EB] dark:border-white/[0.12]">
        <CorporateContainer className="space-y-6 sm:space-y-8">
          <FeaturesRevealBlock delayMs={50} reducedMotion={reducedMotion}>
            <div className="max-w-2xl space-y-2.5">
              <CorporateEyebrow accent={productTrack === 'player' ? 'violet' : 'lime'}>
                {productTrack === 'player' ? copy.faq.playerEyebrow : copy.faq.proEyebrow}
              </CorporateEyebrow>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2D] dark:text-white font-display tracking-tight">
                {productTrack === 'player' ? copy.faq.playerTitle : copy.faq.proTitle}
              </h2>
            </div>
          </FeaturesRevealBlock>

          <FeaturesRevealBlock delayMs={70} reducedMotion={reducedMotion}>
            <div className="rounded-2xl border border-[#E5E7EB] dark:border-white/[0.15] bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] divide-y divide-[#E5E7EB] dark:divide-white/[0.14] overflow-hidden">
              {activeFaqs.map((faq, idx) => {
                const isOpen = activeFAQ === idx;
                const panelId = `pricing-faq-panel-${idx}`;
                const triggerId = `pricing-faq-trigger-${idx}`;

                return (
                  <div key={faq.q}>
                    <button
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setActiveFAQ(isOpen ? null : idx)}
                      className="w-full min-h-[56px] px-5 sm:px-6 py-4 text-start flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-[#0B1A2D] dark:text-white hover:bg-white/70 dark:hover:bg-white/[0.06] transition-colors duration-150 motion-reduce:transition-none cursor-pointer"
                    >
                      <span className="leading-snug">{faq.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
                          isOpen
                            ? productTrack === 'player'
                              ? 'rotate-180 text-[#8B5CF6] dark:text-white'
                              : 'rotate-180 text-[#0B1A2D] dark:text-[#B7F229]'
                            : 'text-[#64748B] dark:text-slate-300'
                        }`}
                      />
                    </button>

                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="px-5 sm:px-6 pb-5 pt-0.5 text-xs sm:text-sm text-[#64748B] dark:text-slate-200 leading-relaxed max-w-3xl space-y-2">
                          <p>{faq.a}</p>
                          {faq.hasDomoticaLink && (
                            <p>
                              <a
                                href="/domotica"
                                onClick={(e) => {
                                  e.preventDefault();
                                  navigate('/domotica', 'modules');
                                }}
                                className="inline-flex items-center gap-1.5 font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline underline-offset-4"
                              >
                                <span>{copy.faq.domoticaLinkLabel}</span>
                                <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
                              </a>
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </FeaturesRevealBlock>
        </CorporateContainer>
      </section>

      {/* 3. CLOSING DARK CTA BANNER */}
      <section id="cta-final" className="pt-16 sm:pt-20 pb-14 sm:pb-18 scroll-mt-24">
        <CorporateContainer>
          <FeaturesRevealBlock delayMs={60} reducedMotion={reducedMotion}>
            {productTrack === 'player' ? (
              <FeaturesCtaBanner
                eyebrow={copy.ctaBanner.playerEyebrow}
                title={copy.ctaBanner.playerTitle}
                subtitle={copy.ctaBanner.playerSubtitle}
                primaryLabel={common.nav.register}
                onPrimary={handleRegisterCta}
                secondaryLabel={copy.ctaBanner.playerSecondary}
                onSecondary={() => navigate('/para-jugadores', 'players_app')}
                tertiaryLabel={copy.ctaBanner.playerTertiary}
                onTertiary={handleOpenDemoClick}
              />
            ) : (
              <FeaturesCtaBanner
                eyebrow={copy.ctaBanner.proEyebrow}
                title={copy.ctaBanner.proTitle}
                subtitle={copy.ctaBanner.proSubtitle}
                primaryLabel={common.nav.register}
                onPrimary={handleRegisterCta}
                secondaryLabel={copy.ctaBanner.proSecondary}
                onSecondary={handleOpenDemoClick}
                tertiaryLabel={copy.ctaBanner.proTertiary}
                onTertiary={() => navigate('/contacto', 'contact')}
              />
            )}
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

export default PricingView;
