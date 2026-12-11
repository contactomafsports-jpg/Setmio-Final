import React, { useState, useEffect } from 'react';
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

export const PricingView: React.FC<PricingViewProps> = ({
  onBack: _onBack,
  onOpenDemo,
  onOpenRegister,
}) => {
  const [productTrack, setProductTrack] = useState<'pro' | 'player'>('pro');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>(getInitialBillingCycle);
  const [visibleProPlans, setVisibleProPlans] = useState<ProPlanColId[]>(PRO_COL_ORDER);
  const [onlyProDiffs, setOnlyProDiffs] = useState(false);
  const [visiblePlayerPlans, setVisiblePlayerPlans] = useState<PlayerPlanColId[]>(PLAYER_COL_ORDER);
  const [onlyPlayerDiffs, setOnlyPlayerDiffs] = useState(false);
  const [localDemoModalOpen, setLocalDemoModalOpen] = useState(false);
  const [activeFAQ, setActiveFAQ] = useState<number | null>(0);
  const reducedMotion = usePrefersReducedMotion();
  const { setPublicPage, triggerDemoToast, language } = useApp();

  const copy = getPricingCopy(language);
  const common = getCorporateCommon(language);
  const activeFaqs = productTrack === 'player' ? copy.faq.playerFaqs : copy.faq.proFaqs;

  void _onBack;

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

  const renderComparisonCell = (val: string | boolean) => {
    if (val === true) {
      return (
        <span
          className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#B7F229] text-[#0B1A2D]"
          aria-label={copy.comparison.includedAria}
        >
          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
        </span>
      );
    }
    if (val === false) {
      return (
        <span
          className="inline-flex items-center justify-center text-[#64748B] dark:text-slate-400"
          aria-label={copy.comparison.notIncludedAria}
        >
          <Minus className="w-4 h-4" />
        </span>
      );
    }
    return (
      <span className="text-[12px] font-medium text-[#0B1A2D] dark:text-slate-200 leading-snug inline-block">
        {val}
      </span>
    );
  };

  const toggleProPlanCol = (id: ProPlanColId) => {
    setVisibleProPlans((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 2) return prev;
        return prev.filter((item) => item !== id);
      }
      return PRO_COL_ORDER.filter((item) => prev.includes(item) || item === id);
    });
  };

  const togglePlayerPlanCol = (id: PlayerPlanColId) => {
    setVisiblePlayerPlans((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 2) return prev;
        return prev.filter((item) => item !== id);
      }
      return PLAYER_COL_ORDER.filter((item) => prev.includes(item) || item === id);
    });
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
    const rawRows = copy.comparison.rows.slice(startIdx, endIdx);
    const filteredRows = onlyProDiffs
      ? rawRows.filter((row) => new Set(visibleProPlans.map((col) => String(row[col]))).size > 1)
      : rawRows;
    return {
      groupIndex,
      title: extras.proGroupTitles[groupIndex] ?? '',
      rows: filteredRows,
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

  const playerGroupedRows = [0, 1, 2].map((groupIndex) => {
    const rawRows = extras.playerComparison.rows.filter((r) => r.groupIndex === groupIndex);
    const filteredRows = onlyPlayerDiffs
      ? rawRows.filter(
          (row) => new Set(visiblePlayerPlans.map((col) => String(row[col]))).size > 1
        )
      : rawRows;
    return {
      groupIndex,
      title: extras.playerComparison.groupTitles[groupIndex] ?? '',
      rows: filteredRows,
    };
  });

  return (
    <div className="bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white transition-colors duration-200 overflow-x-clip">
      {/* 1. STATIC SHARED HERO + HORIZONTAL PRODUCT SWITCHER */}
      <section className="border-b border-[#E5E7EB] dark:border-[#1A314D] py-7 sm:py-11">
        <CorporateContainer className="space-y-6 sm:space-y-7">
          <nav
            aria-label={common.breadcrumbs.ariaLabel}
            className="flex items-center gap-1.5 text-xs whitespace-nowrap"
          >
            <button
              type="button"
              onClick={() => navigate('/', 'home')}
              className="inline-flex min-h-[44px] sm:min-h-0 items-center font-medium text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-[#B7F229] transition-colors cursor-pointer"
            >
              {common.breadcrumbs.home}
            </button>
            <ChevronRight
              className="w-3.5 h-3.5 text-[#64748B] dark:text-slate-500 shrink-0 rtl:rotate-180"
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
            <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-300 leading-relaxed max-w-2xl">
              {copy.sharedHero.subtitle}
            </p>
          </div>

          {/* Horizontal Segmented Tablist (fixed height across switches, >= 44px touch targets) */}
          <div className="pt-1">
            <div
              role="tablist"
              aria-label={copy.sharedHero.tablistAria}
              className="inline-flex h-[54px] flex-row items-center gap-1 p-1 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F7F9FC] dark:bg-[#0E2239] max-w-full"
            >
              <button
                type="button"
                role="tab"
                aria-selected={productTrack === 'pro'}
                onClick={() => {
                  setProductTrack('pro');
                  setActiveFAQ(0);
                }}
                className={`h-[44px] px-3.5 sm:px-5 rounded-full text-[11px] sm:text-xs font-bold transition-colors duration-150 motion-reduce:transition-none cursor-pointer whitespace-nowrap inline-flex items-center justify-center ${
                  productTrack === 'pro'
                    ? 'bg-[#B7F229] text-[#0B1A2D]'
                    : 'text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
                }`}
              >
                <span className="sm:hidden">{copy.sharedHero.proTabShort}</span>
                <span className="hidden sm:inline">{copy.sharedHero.proTab}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={productTrack === 'player'}
                onClick={() => {
                  setProductTrack('player');
                  setActiveFAQ(0);
                }}
                className={`h-[44px] px-3.5 sm:px-5 rounded-full text-[11px] sm:text-xs font-bold transition-colors duration-150 motion-reduce:transition-none cursor-pointer whitespace-nowrap inline-flex items-center justify-center ${
                  productTrack === 'player'
                    ? 'bg-[#8B5CF6] text-white'
                    : 'text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
                }`}
              >
                <span className="sm:hidden">{copy.sharedHero.playerTabShort}</span>
                <span className="hidden sm:inline">{copy.sharedHero.playerTab}</span>
              </button>
            </div>
          </div>
        </CorporateContainer>
      </section>

      {/* 2. TRACK-SPECIFIC SUBHEADER, BILLING TOGGLE & PLANS / LEVELS */}
      {productTrack === 'player' ? (
        <section className="py-10 sm:py-16 bg-[#F7F9FC] dark:bg-[#081424] border-b border-[#E5E7EB] dark:border-[#1A314D]">
          <CorporateContainer className="space-y-8 sm:space-y-10">
            {/* Track-specific heading placed strictly BELOW the tablist */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#E5E7EB] dark:border-[#1A314D]">
              <div className="max-w-2xl space-y-2.5">
                <CorporateEyebrow accent="violet">{copy.trackHeader.playerEyebrow}</CorporateEyebrow>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1A2D] dark:text-white font-display leading-tight">
                  {copy.trackHeader.playerTitle}
                </h2>
                <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-300 leading-relaxed">
                  {copy.trackHeader.playerSubtitle}
                </p>
              </div>
              <span className="text-xs text-[#64748B] dark:text-slate-300 lg:text-end shrink-0">
                {copy.trackHeader.playerBillingNote}
              </span>
            </div>

            <FeaturesRevealBlock reducedMotion={reducedMotion}>
              <div className="rounded-2xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-6 sm:p-10 space-y-8">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                  <div className="max-w-2xl space-y-2.5">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#8B5CF6]/15 text-[#8B5CF6] text-[11px] font-bold uppercase tracking-[0.14em]">
                      {copy.playerTrack.badge}
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2D] dark:text-white font-display tracking-tight">
                      {copy.playerTrack.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-300 leading-relaxed">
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
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-bold text-xs sm:text-sm px-6 py-2.5 transition-colors duration-150 motion-reduce:transition-none cursor-pointer"
                    >
                      <span>{copy.playerTrack.notifyCta}</span>
                      <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/para-jugadores', 'players_app')}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-[#0B1A2D] dark:border-white bg-transparent hover:bg-[#0B1A2D]/5 dark:hover:bg-white/10 text-[#0B1A2D] dark:text-white font-semibold text-xs sm:text-sm px-5 py-2.5 transition-colors duration-150 motion-reduce:transition-none cursor-pointer"
                    >
                      <span>{copy.playerTrack.knowCta}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {copy.playerTrack.levels.map((level, idx) => (
                    <div
                      key={level.name}
                      className={`rounded-2xl p-6 border flex flex-col justify-between gap-4 ${
                        idx === 1
                          ? 'bg-[#0B1A2D] text-white border-[#8B5CF6]'
                          : 'bg-[#F7F9FC] dark:bg-[#132A45] text-[#0B1A2D] dark:text-white border-[#E5E7EB] dark:border-[#1A314D]'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xl font-extrabold font-display">{level.name}</span>
                          <span
                            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                              idx === 1
                                ? 'bg-[#8B5CF6] text-white'
                                : 'bg-white dark:bg-[#0B1A2D] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                            }`}
                          >
                            {copy.playerTrack.tbdBadge}
                          </span>
                        </div>
                        <p
                          className={`text-xs font-semibold ${
                            idx === 1 ? 'text-[#B7F229]' : 'text-[#8B5CF6] dark:text-[#A78BFA]'
                          }`}
                        >
                          {level.subtitle}
                        </p>
                        <p
                          className={`text-xs sm:text-sm leading-relaxed ${
                            idx === 1 ? 'text-slate-300' : 'text-[#64748B] dark:text-slate-300'
                          }`}
                        >
                          {level.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </FeaturesRevealBlock>

            {/* 3-LEVEL PLAYER COMPARISON TABLE (never mixed with Pro rows) */}
            <FeaturesRevealBlock delayMs={70} reducedMotion={reducedMotion}>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <CorporateEyebrow accent="violet">{extras.playerComparison.eyebrow}</CorporateEyebrow>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2D] dark:text-white font-display tracking-tight">
                    {extras.playerComparison.title}
                  </h3>
                </div>

                {/* Controls: Comparar column pills (min 2) + Solo diferencias + Mobile scroll hint */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-bold text-[#64748B] dark:text-slate-300 me-1">
                      {extras.compareLabel}:
                    </span>
                    {PLAYER_COL_ORDER.map((colId) => {
                      const active = visiblePlayerPlans.includes(colId);
                      const col = playerColMeta[colId];
                      return (
                        <button
                          key={colId}
                          type="button"
                          aria-pressed={active}
                          onClick={() => togglePlayerPlanCol(colId)}
                          className={`min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                            active
                              ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#8B5CF6] dark:text-white dark:border-[#8B5CF6]'
                              : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D] hover:border-[#0B1A2D]/40'
                          }`}
                        >
                          <span>{col.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={onlyPlayerDiffs}
                      onClick={() => setOnlyPlayerDiffs((v) => !v)}
                      className="inline-flex min-h-[44px] items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] text-xs font-semibold text-[#0B1A2D] dark:text-white cursor-pointer"
                    >
                      <span
                        aria-hidden="true"
                        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                          onlyPlayerDiffs ? 'bg-[#8B5CF6]' : 'bg-[#E5E7EB] dark:bg-[#1A314D]'
                        }`}
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                            onlyPlayerDiffs ? 'translate-x-4 rtl:-translate-x-4' : 'translate-x-1 rtl:-translate-x-1'
                          }`}
                        />
                      </span>
                      <span>{extras.onlyDiffsLabel}</span>
                    </button>

                    <span className="md:hidden text-xs font-semibold text-[#64748B] dark:text-slate-300">
                      {extras.swipeHint}
                    </span>
                  </div>
                </div>

                {/* Multi-Column Responsive Sticky-First-Column Comparison Table */}
                <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] overflow-hidden">
                  <div className="overflow-auto max-h-[76vh] md:max-h-none md:overflow-x-auto">
                    <table className="w-full min-w-[540px] text-start border-collapse">
                      <thead>
                        <tr className="border-b border-[#E5E7EB] dark:border-[#1A314D]">
                          <th className="sticky top-0 start-0 z-30 w-[156px] min-w-[152px] max-w-[164px] sm:w-[250px] sm:min-w-[230px] sm:max-w-[280px] bg-[#F7F9FC] dark:bg-[#142A45] py-4 px-3.5 sm:px-5 text-start align-bottom border-e border-[#E5E7EB] dark:border-[#1A314D]">
                            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#64748B] dark:text-slate-300">
                              <span className="sm:hidden">{extras.colFeatureShort}</span>
                              <span className="hidden sm:inline">{copy.comparison.colFeature}</span>
                            </span>
                          </th>
                          {visiblePlayerPlans.map((colId) => {
                            const col = playerColMeta[colId];
                            return (
                              <th
                                key={colId}
                                className={`sticky top-0 z-20 min-w-[136px] sm:min-w-[165px] py-4 px-3 sm:px-4 text-center align-bottom border-s border-[#E5E7EB]/60 dark:border-[#1A314D] ${
                                  col.featured
                                    ? 'bg-[#0B1A2D] text-white border-t-2 border-t-[#8B5CF6]'
                                    : 'bg-[#F7F9FC] dark:bg-[#142A45] text-[#0B1A2D] dark:text-white'
                                }`}
                              >
                                <div className="flex flex-col items-center justify-end gap-2">
                                  {col.featured && (
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#8B5CF6] text-white text-[10px] font-bold uppercase tracking-wider">
                                      {extras.mostChosenBadge}
                                    </span>
                                  )}
                                  <div className="text-xs sm:text-sm font-extrabold font-display">
                                    {col.name}
                                  </div>
                                  <div
                                    className={`text-[11px] font-semibold ${
                                      col.featured
                                        ? 'text-slate-300'
                                        : 'text-[#64748B] dark:text-slate-300'
                                    }`}
                                  >
                                    {col.priceText}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={col.onCta}
                                    className={`mt-1 w-full max-w-[140px] min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-full text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                                      col.featured
                                        ? 'bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D]'
                                        : 'bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#193352] dark:hover:bg-[#22436B]'
                                    }`}
                                  >
                                    {col.ctaLabel}
                                  </button>
                                </div>
                              </th>
                            );
                          })}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] text-xs">
                        {playerGroupedRows.map((group) => {
                          if (group.rows.length === 0) return null;
                          return (
                            <React.Fragment key={group.groupIndex}>
                              <tr className="bg-[#F7F9FC] dark:bg-[#132A45]">
                                <th
                                  scope="row"
                                  className="sticky start-0 z-10 w-[156px] min-w-[152px] max-w-[164px] sm:w-[250px] sm:min-w-[230px] sm:max-w-[280px] bg-[#F7F9FC] dark:bg-[#132A45] py-2.5 px-3.5 sm:px-5 text-start text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#64748B] dark:text-slate-300 border-e border-[#E5E7EB] dark:border-[#1A314D]"
                                >
                                  {group.title}
                                </th>
                                <td colSpan={visiblePlayerPlans.length} className="py-2.5 px-4" />
                              </tr>
                              {group.rows.map((row) => (
                                <tr
                                  key={row.feature}
                                  className="hover:bg-[#F7F9FC]/70 dark:hover:bg-[#132A45]/40 transition-colors"
                                >
                                  <th
                                    scope="row"
                                    className="sticky start-0 z-10 w-[156px] min-w-[152px] max-w-[164px] sm:w-[250px] sm:min-w-[230px] sm:max-w-[280px] bg-white dark:bg-[#0E2239] py-3.5 px-3.5 sm:px-5 font-semibold text-[#0B1A2D] dark:text-white align-middle text-start leading-snug border-e border-[#E5E7EB] dark:border-[#1A314D]"
                                  >
                                    {row.feature}
                                  </th>
                                  {visiblePlayerPlans.map((colId) => {
                                    const isFeatured = colId === 'plus';
                                    return (
                                      <td
                                        key={colId}
                                        className={`min-w-[136px] sm:min-w-[165px] py-3.5 px-3 sm:px-4 text-center align-middle border-s border-[#E5E7EB]/50 dark:border-[#1A314D]/60 ${
                                          isFeatured ? 'bg-[#8B5CF6]/[0.04] dark:bg-[#8B5CF6]/[0.08]' : ''
                                        }`}
                                      >
                                        {renderComparisonCell(row[colId])}
                                      </td>
                                    );
                                  })}
                                </tr>
                              ))}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </FeaturesRevealBlock>
          </CorporateContainer>
        </section>
      ) : (
        <section className="py-10 sm:py-16 bg-[#F7F9FC] dark:bg-[#081424] border-b border-[#E5E7EB] dark:border-[#1A314D]">
          <CorporateContainer className="space-y-10 sm:space-y-12">
            {/* Track-specific heading & billing cycle toggle placed strictly BELOW the tablist */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E5E7EB] dark:border-[#1A314D]">
              <div className="max-w-2xl space-y-2.5">
                <CorporateEyebrow accent="lime">{copy.trackHeader.proEyebrow}</CorporateEyebrow>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1A2D] dark:text-white font-display leading-tight">
                  {copy.trackHeader.proTitle}
                </h2>
                <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-300 leading-relaxed">
                  {copy.trackHeader.proSubtitle}
                </p>
              </div>

              <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
                <div
                  role="group"
                  aria-label={copy.trackHeader.periodGroupAria}
                  className="inline-flex items-center gap-1.5 p-1 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239]"
                >
                  <button
                    type="button"
                    onClick={() => setBillingCycle('monthly')}
                    aria-pressed={billingCycle === 'monthly'}
                    className={`min-h-[44px] px-4 sm:px-5 py-2 rounded-full text-xs font-bold transition-colors duration-150 motion-reduce:transition-none cursor-pointer whitespace-nowrap ${
                      billingCycle === 'monthly'
                        ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                        : 'text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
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
                        : 'text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
                    }`}
                  >
                    <span>{copy.trackHeader.yearlyLabel}</span>
                    <span
                      className={`text-[10px] tabular-nums ${
                        billingCycle === 'yearly'
                          ? 'text-[#B7F229] dark:text-[#0B1A2D]/80'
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
                    delayMs={idx * 70}
                    reducedMotion={reducedMotion}
                    className="flex"
                  >
                    <article
                      className={`w-full rounded-2xl p-6 sm:p-8 flex flex-col justify-between transition-[transform,border-color,box-shadow] duration-200 ease-out md:hover:-translate-y-0.5 motion-reduce:transform-none motion-reduce:transition-none min-w-0 ${
                        tier.featured
                          ? 'bg-[#0B1A2D] dark:bg-[#0E2239] text-white border-2 border-[#B7F229] shadow-lg shadow-[#0B1A2D]/10 dark:shadow-black/30'
                          : 'bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] md:hover:border-[#0B1A2D]/40 dark:md:hover:border-[#B7F229]/50 md:hover:shadow-md md:hover:shadow-[#0B1A2D]/5 dark:md:hover:shadow-black/25'
                      }`}
                    >
                      <div className="space-y-5 min-w-0">
                        {/* Tier Header */}
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span
                              className={`font-bold uppercase tracking-[0.14em] ${
                                tier.featured ? 'text-[#B7F229]' : 'text-[#64748B] dark:text-slate-300'
                              }`}
                            >
                              {tier.badge}
                            </span>
                            <span
                              className={`font-mono font-bold tabular-nums ${
                                tier.featured ? 'text-slate-300' : 'text-[#64748B] dark:text-slate-400'
                              }`}
                            >
                              {tier.order}
                            </span>
                          </div>

                          <h3
                            className={`text-2xl font-extrabold font-display tracking-tight ${
                              tier.featured ? 'text-white' : 'text-[#0B1A2D] dark:text-white'
                            }`}
                          >
                            {tier.name}
                          </h3>

                          <p
                            className={`text-xs leading-relaxed ${
                              tier.featured ? 'text-slate-300' : 'text-[#64748B] dark:text-slate-300'
                            }`}
                          >
                            {tier.desc}
                          </p>
                        </div>

                        {/* Price */}
                        <div
                          className={`py-4 border-y ${
                            tier.featured ? 'border-[#1A314D]' : 'border-[#E5E7EB] dark:border-[#1A314D]'
                          }`}
                        >
                          <div className="flex items-baseline gap-1.5">
                            <span
                              className={`text-4xl font-extrabold font-mono tabular-nums tracking-tight ${
                                tier.featured ? 'text-[#B7F229]' : 'text-[#0B1A2D] dark:text-white'
                              }`}
                            >
                              {price}€
                            </span>
                            <span
                              className={`text-xs font-medium ${
                                tier.featured ? 'text-slate-300' : 'text-[#64748B] dark:text-slate-300'
                              }`}
                            >
                              {billingCycle === 'yearly'
                                ? copy.trackHeader.perMonthYearly
                                : copy.trackHeader.perMonthMonthly}
                            </span>
                          </div>
                        </div>

                        {/* Module Summary */}
                        <div className="flex items-center gap-1.5 text-xs font-bold">
                          <Layers
                            className={`w-3.5 h-3.5 shrink-0 ${
                              tier.featured ? 'text-[#B7F229]' : 'text-[#0B1A2D] dark:text-[#B7F229]'
                            }`}
                          />
                          <span>{tier.modulesSummary}</span>
                        </div>

                        {/* Included Modules List */}
                        <ul className="space-y-2.5 pt-1">
                          {tier.includedModules.map((mod) => (
                            <li
                              key={mod.label}
                              className={`text-xs flex items-start gap-2.5 leading-relaxed ${
                                tier.featured ? 'text-slate-200' : 'text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {mod.isAi ? (
                                <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#8B5CF6]" />
                              ) : mod.domoticaHref ? (
                                <Cpu
                                  className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                                    tier.featured ? 'text-[#B7F229]' : 'text-[#0B1A2D] dark:text-[#B7F229]'
                                  }`}
                                />
                              ) : (
                                <Check
                                  className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                                    tier.featured ? 'text-[#B7F229]' : 'text-[#0B1A2D] dark:text-[#B7F229]'
                                  }`}
                                />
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
                      <div
                        className={`pt-6 mt-6 border-t ${
                          tier.featured ? 'border-[#1A314D]' : 'border-[#E5E7EB] dark:border-[#1A314D]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectPlan(tier)}
                          className={`w-full min-h-[44px] px-5 py-3 rounded-full text-xs sm:text-sm font-bold transition-colors duration-150 motion-reduce:transition-none flex items-center justify-center gap-2 cursor-pointer ${
                            tier.featured
                              ? 'bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D]'
                              : 'bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#132A45] dark:hover:bg-[#1B385C] dark:border dark:border-[#2A4A70]'
                          }`}
                        >
                          <span>{tier.cta}</span>
                          <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                        </button>
                      </div>
                    </article>
                  </FeaturesRevealBlock>
                );
              })}
            </div>

            {/* 4. CUSTOM / INSTITUTIONAL INQUIRY PATH */}
            <FeaturesRevealBlock delayMs={60} reducedMotion={reducedMotion}>
              <article className="rounded-2xl border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] p-6 sm:p-8">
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
                      <p className="text-sm font-semibold text-[#0B1A2D] dark:text-slate-200 leading-snug">
                        {copy.customPlan.subtitle}
                      </p>
                      <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed max-w-2xl">
                        {copy.customPlan.desc}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      {copy.customPlan.modules.map((item) => (
                        <div
                          key={item}
                          className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
                        >
                          <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-4 lg:border-s border-[#E5E7EB] dark:border-[#1A314D] lg:ps-8 flex flex-col justify-between gap-4 min-w-0">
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
                      className="w-full min-h-[44px] px-6 py-3 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#132A45] dark:hover:bg-[#1B385C] dark:border dark:border-[#2A4A70] font-bold text-sm transition-colors duration-150 motion-reduce:transition-none flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>{copy.customPlan.cta}</span>
                      <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                    </button>
                  </div>
                </div>
              </article>
            </FeaturesRevealBlock>

            {/* 4-PLAN COMPARISON TABLE */}
            <FeaturesRevealBlock delayMs={60} reducedMotion={reducedMotion}>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <CorporateEyebrow accent="navy">{copy.comparison.eyebrow}</CorporateEyebrow>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2D] dark:text-white font-display tracking-tight">
                    {copy.comparison.title}
                  </h3>
                </div>

                {/* Controls: Comparar column filter pills (min 2) + Solo diferencias + Mobile scroll hint */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-bold text-[#64748B] dark:text-slate-300 me-1">
                      {extras.compareLabel}:
                    </span>
                    {PRO_COL_ORDER.map((colId) => {
                      const active = visibleProPlans.includes(colId);
                      const col = proColMeta[colId];
                      return (
                        <button
                          key={colId}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleProPlanCol(colId)}
                          className={`min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                            active
                              ? col.featured
                                ? 'bg-[#B7F229] text-[#0B1A2D] border-[#B7F229]'
                                : 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#193352] dark:border-[#B7F229]/60'
                              : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D] hover:border-[#0B1A2D]/40'
                          }`}
                        >
                          <span>{col.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={onlyProDiffs}
                      onClick={() => setOnlyProDiffs((v) => !v)}
                      className="inline-flex min-h-[44px] items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] text-xs font-semibold text-[#0B1A2D] dark:text-white cursor-pointer"
                    >
                      <span
                        aria-hidden="true"
                        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                          onlyProDiffs ? 'bg-[#0B1A2D] dark:bg-[#B7F229]' : 'bg-[#E5E7EB] dark:bg-[#1A314D]'
                        }`}
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 rounded-full transition-transform ${
                            onlyProDiffs
                              ? 'translate-x-4 rtl:-translate-x-4 bg-[#B7F229] dark:bg-[#0B1A2D]'
                              : 'translate-x-1 rtl:-translate-x-1 bg-white'
                          }`}
                        />
                      </span>
                      <span>{extras.onlyDiffsLabel}</span>
                    </button>

                    <span className="md:hidden text-xs font-semibold text-[#64748B] dark:text-slate-300">
                      {extras.swipeHint}
                    </span>
                  </div>
                </div>

                {/* Unified Horizontal Scroll Multi-Column Table (Sticky 1st Col + Sticky Plan Header) */}
                <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] overflow-hidden">
                  <div className="overflow-auto max-h-[76vh] md:max-h-none md:overflow-x-auto">
                    <table className="w-full min-w-[680px] text-start border-collapse">
                      <thead>
                        <tr className="border-b border-[#E5E7EB] dark:border-[#1A314D]">
                          <th className="sticky top-0 start-0 z-30 w-[156px] min-w-[152px] max-w-[164px] sm:w-[250px] sm:min-w-[230px] sm:max-w-[280px] bg-[#F7F9FC] dark:bg-[#142A45] py-4 px-3.5 sm:px-5 text-start align-bottom border-e border-[#E5E7EB] dark:border-[#1A314D]">
                            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#64748B] dark:text-slate-300">
                              <span className="sm:hidden">{extras.colFeatureShort}</span>
                              <span className="hidden sm:inline">{copy.comparison.colFeature}</span>
                            </span>
                          </th>
                          {visibleProPlans.map((colId) => {
                            const col = proColMeta[colId];
                            return (
                              <th
                                key={colId}
                                className={`sticky top-0 z-20 min-w-[136px] sm:min-w-[165px] py-4 px-3 sm:px-4 text-center align-bottom border-s border-[#E5E7EB]/60 dark:border-[#1A314D] ${
                                  col.featured
                                    ? 'bg-[#0B1A2D] text-white border-t-2 border-t-[#B7F229]'
                                    : 'bg-[#F7F9FC] dark:bg-[#142A45] text-[#0B1A2D] dark:text-white'
                                }`}
                              >
                                <div className="flex flex-col items-center justify-end gap-1.5">
                                  {col.featured && (
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#B7F229] text-[#0B1A2D] text-[10px] font-bold uppercase tracking-wider">
                                      {extras.mostChosenBadge}
                                    </span>
                                  )}
                                  <div
                                    className={`text-xs sm:text-sm font-extrabold font-display ${
                                      col.featured ? 'text-white' : 'text-[#0B1A2D] dark:text-white'
                                    }`}
                                  >
                                    {col.name}
                                  </div>
                                  <div
                                    className={`font-mono font-extrabold text-xs sm:text-sm tabular-nums ${
                                      col.featured
                                        ? 'text-[#B7F229]'
                                        : 'text-[#0B1A2D] dark:text-slate-200'
                                    }`}
                                  >
                                    {col.priceText}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={col.onCta}
                                    className={`mt-1 w-full max-w-[144px] min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-full text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                                      col.featured
                                        ? 'bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D]'
                                        : 'bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#193352] dark:hover:bg-[#22436B]'
                                    }`}
                                  >
                                    {col.ctaLabel}
                                  </button>
                                </div>
                              </th>
                            );
                          })}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] text-xs">
                        {proGroupedRows.map((group) => {
                          if (group.rows.length === 0) return null;
                          return (
                            <React.Fragment key={group.groupIndex}>
                              <tr className="bg-[#F7F9FC] dark:bg-[#132A45]">
                                <th
                                  scope="row"
                                  className="sticky start-0 z-10 w-[156px] min-w-[152px] max-w-[164px] sm:w-[250px] sm:min-w-[230px] sm:max-w-[280px] bg-[#F7F9FC] dark:bg-[#132A45] py-2.5 px-3.5 sm:px-5 text-start text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#64748B] dark:text-slate-300 border-e border-[#E5E7EB] dark:border-[#1A314D]"
                                >
                                  {group.title}
                                </th>
                                <td colSpan={visibleProPlans.length} className="py-2.5 px-4" />
                              </tr>
                              {group.rows.map((row) => (
                                <tr
                                  key={row.feature}
                                  className="hover:bg-[#F7F9FC]/70 dark:hover:bg-[#132A45]/40 transition-colors"
                                >
                                  <th
                                    scope="row"
                                    className="sticky start-0 z-10 w-[156px] min-w-[152px] max-w-[164px] sm:w-[250px] sm:min-w-[230px] sm:max-w-[280px] bg-white dark:bg-[#0E2239] py-3.5 px-3.5 sm:px-5 font-semibold text-[#0B1A2D] dark:text-white align-middle text-start leading-snug border-e border-[#E5E7EB] dark:border-[#1A314D]"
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
                                  {visibleProPlans.map((colId) => {
                                    const isFeatured = colId === 'club';
                                    return (
                                      <td
                                        key={colId}
                                        className={`min-w-[136px] sm:min-w-[165px] py-3.5 px-3 sm:px-4 text-center align-middle border-s border-[#E5E7EB]/50 dark:border-[#1A314D]/60 ${
                                          isFeatured
                                            ? 'bg-[#B7F229]/[0.07] dark:bg-[#B7F229]/[0.05]'
                                            : ''
                                        }`}
                                      >
                                        {renderComparisonCell(row[colId])}
                                      </td>
                                    );
                                  })}
                                </tr>
                              ))}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </FeaturesRevealBlock>

            {/* Transparency Strip: Installation & Independent Setmio Player */}
            <FeaturesRevealBlock delayMs={60} reducedMotion={reducedMotion}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-2xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-6 sm:p-7 space-y-2.5">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#0B1A2D] dark:text-white font-display">
                    <ShieldCheck className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                    <span>{copy.transparency.installTitle}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                    {copy.transparency.installDesc}
                  </p>
                </div>

                <div className="rounded-2xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-6 sm:p-7 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#8B5CF6]">
                      {copy.transparency.playerEyebrow}
                    </div>
                    <div className="text-sm font-bold text-[#0B1A2D] dark:text-white font-display">
                      {copy.transparency.playerTitle}
                    </div>
                    <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                      {copy.transparency.playerDesc}
                    </p>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => navigate('/para-jugadores', 'players_app')}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-[#0B1A2D] dark:border-white bg-transparent hover:bg-[#0B1A2D]/5 dark:hover:bg-white/10 text-[#0B1A2D] dark:text-white font-semibold text-xs px-5 py-2.5 transition-colors duration-150 motion-reduce:transition-none cursor-pointer"
                    >
                      <span>{copy.transparency.playerCta}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
                    </button>
                  </div>
                </div>
              </div>
            </FeaturesRevealBlock>
          </CorporateContainer>
        </section>
      )}

      {/* 2.5 PRICING FAQ */}
      <section className="py-12 sm:py-16 border-b border-[#E5E7EB] dark:border-[#1A314D]">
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
            <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F7F9FC] dark:bg-[#0E2239] divide-y divide-[#E5E7EB] dark:divide-[#1A314D] overflow-hidden">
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
                      className="w-full min-h-[56px] px-5 sm:px-6 py-4 text-start flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-[#0B1A2D] dark:text-white hover:bg-white/70 dark:hover:bg-[#132A45]/60 transition-colors duration-150 motion-reduce:transition-none cursor-pointer"
                    >
                      <span className="leading-snug">{faq.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
                          isOpen
                            ? 'rotate-180 text-[#0B1A2D] dark:text-[#B7F229]'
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
                        <div className="px-5 sm:px-6 pb-5 pt-0.5 text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed max-w-3xl space-y-2">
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
