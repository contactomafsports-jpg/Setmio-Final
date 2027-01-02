import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { PlanTier } from '../../types/database';
import {
  CreditCard,
  CheckCircle2,
  Calendar,
  Download,
  Building2,
  ArrowUpRight,
} from 'lucide-react';
import { AdminSectionHeader } from './AdminSectionHeader';
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_CHIP_ACTIVE,
  ADMIN_CHIP_BASE,
  ADMIN_CHIP_INACTIVE,
  ADMIN_INPUT_CLASS,
  AdminTaskSheet,
} from './AdminUI';
import {
  adminT,
  formatAdminCurrency,
  formatAdminDate,
  formatAdminNumber,
} from '../../lib/adminI18n';
import { localizeVenueName } from '../../lib/bookingStatus';
import { VERIFACTU_EMITTER_NIF } from '../../lib/verifactu';
import { getRelativeMonthMeta } from '../../lib/format';
import { getCountryFiscalProfile } from '../../lib/countryFiscal';
import { AdminDocumentViewer, AdminDocumentPayload } from './AdminDocumentViewer';

export const AdminSubscription: React.FC = () => {
  const {
    currentTenant,
    plans,
    getAccessibleVenues,
    selectedVenueId,
    isConsolidatedView,
    isMultiVenue,
    customers,
    courts,
    updateCurrentTenant,
    triggerDemoToast,
    adminLanguage,
  } = useApp();
  const tt = (key: string, params?: Record<string, string | number>) =>
    adminT(adminLanguage, key, params);
  const currency = currentTenant?.currency || 'EUR';
  const courtUnit = (n: number) =>
    adminT(adminLanguage, n === 1 ? 'dialog.court' : 'dialog.courts').toLowerCase();

  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [cardBrand, setCardBrand] = useState('Mastercard');
  const [cardLast4, setCardLast4] = useState('4829');
  const [cardExpiry, setCardExpiry] = useState('09/28');
  const [cardHolder, setCardHolder] = useState(currentTenant?.name || 'Centro de Pádel San Mateo');
  const [selectedSubInvoiceDoc, setSelectedSubInvoiceDoc] = useState<AdminDocumentPayload | null>(null);

  const plansSectionRef = useRef<HTMLDivElement>(null);

  const currentPlan = plans.find((p) => p.id === currentTenant.planId) || plans[3] || plans[0];

  const concreteVenues = getAccessibleVenues().filter((v) => v.id !== 'all' && !v.archived);
  const isMultiVenueActive = Boolean(isMultiVenue) && concreteVenues.length > 1;
  const isAllVenues =
    !isMultiVenueActive || isConsolidatedView || !selectedVenueId || selectedVenueId === 'all';
  const activeConcreteVenue = !isAllVenues
    ? concreteVenues.find((v) => v.id === selectedVenueId) || concreteVenues[0]
    : undefined;
  const activeVenueShortLabel = activeConcreteVenue
    ? localizeVenueName(activeConcreteVenue.shortName || activeConcreteVenue.name, adminLanguage)
    : '';

  const prevMonth1 = getRelativeMonthMeta(-1);
  const prevMonth2 = getRelativeMonthMeta(-2);
  const prevMonth3 = getRelativeMonthMeta(-3);
  const nextMonth = getRelativeMonthMeta(1);
  const invoices = [
    { id: `INV-${prevMonth1.isoPrefix}`, dateIso: prevMonth1.firstDayIso, amountNum: 159, plan: `${tt('sub.invoicePlanMonthly', { plan: currentPlan.name })}${activeVenueShortLabel ? ` · ${activeVenueShortLabel}` : ''}`, status: tt('sub.invoicePaid') },
    { id: `INV-${prevMonth2.isoPrefix}`, dateIso: prevMonth2.firstDayIso, amountNum: 159, plan: `${tt('sub.invoicePlanMonthly', { plan: currentPlan.name })}${activeVenueShortLabel ? ` · ${activeVenueShortLabel}` : ''}`, status: tt('sub.invoicePaid') },
    { id: `INV-${prevMonth3.isoPrefix}`, dateIso: prevMonth3.firstDayIso, amountNum: 159, plan: `${tt('sub.invoicePlanMonthly', { plan: currentPlan.name })}${activeVenueShortLabel ? ` · ${activeVenueShortLabel}` : ''}`, status: tt('sub.invoicePaid') },
  ];

  const activeVenuesCount = concreteVenues.length || 1;
  const maxVenues = currentPlan.id === 'elite' ? 10 : currentPlan.id === 'pro' ? 3 : 1;
  const totalClubCourts = Math.max(
    1,
    concreteVenues.reduce((sum, v) => sum + (v.courtsCount || 0), 0) || courts?.length || 1
  );
  const selectedVenueCourtsCount = activeConcreteVenue
    ? courts.filter((c) => c.venueId === activeConcreteVenue.id).length || activeConcreteVenue.courtsCount || 1
    : totalClubCourts;
  const storageUsedGb = activeConcreteVenue
    ? Number(Math.max(0.3, (2.4 * selectedVenueCourtsCount) / totalClubCourts).toFixed(1))
    : 2.4;
  const storageLimitGb = Math.max(1, Math.round((currentPlan.storageLimitMb || 20480) / 1024));
  const defaultFallbackVenueId = concreteVenues[0]?.id || 'venue-san-mateo';
  const venueScopedCustomers = isAllVenues
    ? customers || []
    : (customers || []).filter((c) => (c.venueId || defaultFallbackVenueId) === selectedVenueId);
  const usersCount = venueScopedCustomers.length;
  const maxUsers = currentPlan.id === 'elite' ? 2500 : currentPlan.id === 'pro' ? 1000 : 300;

  const usageMetrics = [
    {
      id: 'venues',
      label: activeConcreteVenue
        ? tt('sub.venuesConnectedVenue', { venue: activeVenueShortLabel })
        : tt('sub.venuesConnected'),
      valueLabel: `${formatAdminNumber(adminLanguage, activeVenuesCount)} / ${formatAdminNumber(adminLanguage, maxVenues)}`,
      percent: Math.min(100, Math.round((activeVenuesCount / maxVenues) * 100)),
      accent: 'primary' as const,
    },
    {
      id: 'storage',
      label: activeConcreteVenue
        ? tt('sub.storageVenue', { venue: activeVenueShortLabel })
        : tt('sub.storage'),
      valueLabel: `${formatAdminNumber(adminLanguage, storageUsedGb, 1)} GB / ${formatAdminNumber(adminLanguage, storageLimitGb)} GB`,
      percent: Math.min(100, Math.max(8, Math.round((storageUsedGb / storageLimitGb) * 100))),
      accent: 'lime' as const,
    },
    {
      id: 'users',
      label: activeConcreteVenue
        ? tt('sub.activeUsersVenue', { venue: activeVenueShortLabel })
        : tt('sub.activeUsers'),
      valueLabel: `${formatAdminNumber(adminLanguage, usersCount)} / ${formatAdminNumber(adminLanguage, maxUsers)}`,
      percent: Math.min(100, Math.max(6, Math.round((usersCount / maxUsers) * 100))),
      accent: 'primary' as const,
    },
  ];

  const handlePlanChange = (tier: PlanTier) => {
    updateCurrentTenant({ planId: tier });
    triggerDemoToast(
      tt('sub.toastPlanTitle'),
      tt('sub.toastPlanDesc', { tier: tier.toUpperCase() }),
      'success'
    );
  };

  const handleSavePaymentMethod = (e: React.FormEvent) => {
    e.preventDefault();
    setIsPaymentModalOpen(false);
    triggerDemoToast(
      tt('sub.toastPayTitle'),
      tt('sub.toastPayDesc', { brand: cardBrand, last4: cardLast4 }),
      'success'
    );
  };

  const scrollToPlans = () => {
    plansSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const getDisplayPrice = (monthly: number) => {
    if (billingCycle === 'yearly') {
      return Math.round(monthly * 0.85);
    }
    return monthly;
  };

  return (
    <div className="max-w-7xl mx-auto pb-24 sm:pb-16 space-y-5 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased animate-in fade-in duration-150">
      {/* =====================================================================
          1. CABECERA LIMPIA + SELECTOR DE SEDE UNIFICADO
          ===================================================================== */}
      <AdminSectionHeader
        title={tt('sub.title')}
        allowAllVenues={true}
        showVenueChip={true}
        wrapActionsBelowOnMobile={true}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPaymentModalOpen(true)}
              className="min-h-[48px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs border border-[#E5E7EB] dark:border-[#1A314D] flex items-center gap-1.5 transition cursor-pointer active:scale-95 shadow-2xs whitespace-nowrap"
              title={tt('sub.updatePayment')}
            >
              <CreditCard className="w-3.5 h-3.5 shrink-0" />
              <span>{tt('sub.updatePayment')}</span>
            </button>

            <button
              type="button"
              onClick={scrollToPlans}
              className="min-h-[48px] px-4 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs border border-[#B7F229] flex items-center gap-1.5 transition cursor-pointer active:scale-95 whitespace-nowrap"
              title={tt('sub.changePlan')}
            >
              <span>{tt('sub.changePlan')}</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        }
      />

      {/* =====================================================================
          2. TARJETA PRINCIPAL DE PLAN ACTUAL + CONSUMO SUTIL
          ===================================================================== */}
      <section className={`p-5 sm:p-6 ${ADMIN_CARD_CLASS} shadow-2xs grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start`}>
        {/* Resumen del Plan */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-1 rounded-full bg-[#B7F229] text-[#0B1A2D] text-[11px] font-extrabold uppercase tracking-wide">
                {currentPlan.name}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] dark:text-slate-400">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B7F229]" />
                <span>{tt('sub.activeStatus')}</span>
              </span>
            </div>

            <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
              {billingCycle === 'yearly' ? tt('sub.billingYearly') : tt('sub.billingMonthly')}
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl sm:text-4xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums tracking-tight">
                {formatAdminCurrency(adminLanguage, getDisplayPrice(currentPlan.priceMonthly), currency)}
              </span>
              <span className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 font-medium">
                {getCountryFiscalProfile(currentTenant.country).isSpain
                  ? tt('sub.perMonthVat')
                  : tt('sub.perMonthVat').replace(/\b(IVA|IVE|VAT|moms)\b/i, getCountryFiscalProfile(currentTenant.country).taxName)}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed max-w-xl">
              {adminT(adminLanguage, `sub.plan.desc.${currentPlan.id}`, undefined, currentPlan.description)}
            </p>
          </div>

          {/* Metadatos en fila limpia con divisores sutiles */}
          <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#1A314D] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="flex items-center gap-2 text-[#64748B] dark:text-slate-300">
              <Calendar className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
              <span>
                {tt('sub.renewal')} <strong className="text-[#0B1A2D] dark:text-white tabular-nums">{formatAdminDate(adminLanguage, nextMonth.firstDayIso)}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2 text-[#64748B] dark:text-slate-300">
              <CreditCard className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
              <span>
                {cardBrand} ···· <strong className="text-[#0B1A2D] dark:text-white tabular-nums">{cardLast4}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2 text-[#64748B] dark:text-slate-300">
              <Building2 className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
              <span>
                {getCountryFiscalProfile(currentTenant.country).isSpain
                  ? tt('sub.taxId')
                  : `${getCountryFiscalProfile(currentTenant.country).taxIdShort}:`}{' '}
                <strong className="text-[#0B1A2D] dark:text-white tabular-nums">
                  {currentTenant.taxId || (getCountryFiscalProfile(currentTenant.country).isSpain ? VERIFACTU_EMITTER_NIF : '—')}
                </strong>
              </span>
            </div>
          </div>
        </div>

        {/* Consumo de Recursos con Líneas Finas */}
        <div className="lg:col-span-5 lg:border-l lg:border-[#E5E7EB] lg:dark:border-[#1A314D] lg:pl-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
              {tt('sub.usageLimits')}
            </h2>{' '}
            <span className="text-xs tabular-nums text-[#64748B] dark:text-slate-400">
              {activeConcreteVenue
                ? tt('sub.courtsInVenue', { count: selectedVenueCourtsCount, unit: courtUnit(selectedVenueCourtsCount), venue: activeVenueShortLabel })
                : tt('sub.courtsTotal', { used: totalClubCourts, max: currentPlan.maxCourts, unit: courtUnit(currentPlan.maxCourts) })}
            </span>
          </div>

          <div className="space-y-4">
            {usageMetrics.map((metric) => (
              <div key={metric.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#64748B] dark:text-slate-300">
                    {metric.label}
                  </span>{' '}
                  <span className="font-bold text-[#0B1A2D] dark:text-white tabular-nums">
                    {metric.valueLabel}
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-[#071220] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      metric.accent === 'lime'
                        ? 'bg-[#B7F229]'
                        : 'bg-[#0B1A2D] dark:bg-[#B7F229]/80'
                    }`}
                    style={{ width: `${metric.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. COMPARATIVA DE PLANES
          ===================================================================== */}
      <section ref={plansSectionRef} className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white">
              {tt('sub.plansTitle')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {tt('sub.plansSubtitle')}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              aria-pressed={billingCycle === 'monthly'}
              onClick={() => setBillingCycle('monthly')}
              className={`${ADMIN_CHIP_BASE} ${
                billingCycle === 'monthly' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
              }`}
            >
              {tt('sub.monthly')}
            </button>
            <button
              type="button"
              aria-pressed={billingCycle === 'yearly'}
              onClick={() => setBillingCycle('yearly')}
              className={`${ADMIN_CHIP_BASE} ${
                billingCycle === 'yearly' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
              }`}
            >
              <span>{tt('sub.yearly')}</span>{' '}
              <span
                className={`text-[10px] tabular-nums ${
                  billingCycle === 'yearly'
                    ? 'text-[#B7F229] dark:text-[#0B1A2D]'
                    : 'text-[#0B1A2D] dark:text-[#B7F229]'
                }`}
              >
                -15%
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {plans.map((p) => {
            const isCurrent = p.id === currentTenant.planId;
            const displayPrice = getDisplayPrice(p.priceMonthly);

            return (
              <div
                key={p.id}
                className={`p-5 rounded-[20px] border flex flex-col justify-between space-y-5 transition ${
                  isCurrent
                    ? 'bg-white dark:bg-[#0E2239] border-[#0B1A2D] dark:border-[#B7F229] shadow-sm'
                    : 'bg-white dark:bg-[#0E2239] border-[#E5E7EB] dark:border-[#1A314D] hover:border-[#64748B]/60 dark:hover:border-slate-600 shadow-2xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-[#0B1A2D] dark:text-white text-sm">{p.name}</h3>
                    {isCurrent ? (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#B7F229] text-[#0B1A2D] font-extrabold">
                        {tt('sub.currentBadge')}
                      </span>
                    ) : p.badge ? (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D] font-bold">
                        {adminT(adminLanguage, `sub.plan.badge.${p.id}`, undefined, p.badge)}
                      </span>
                    ) : null}
                  </div>

                  <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums mt-2.5">
                    {formatAdminCurrency(adminLanguage, displayPrice, currency)}{' '}
                    <span className="text-xs font-normal text-[#64748B] dark:text-slate-400">
                      {tt('sub.perMonth')}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 leading-relaxed min-h-[32px]">
                    {adminT(adminLanguage, `sub.plan.desc.${p.id}`, undefined, p.description)}
                  </p>

                  <ul className="mt-4 pt-3 border-t border-slate-100 dark:border-[#1A314D] space-y-2 text-xs text-slate-700 dark:text-slate-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                      <span>
                        {tt('sub.upToCourts', { count: p.maxCourts, unit: courtUnit(p.maxCourts) })}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 ${
                          p.hasPublicWeb
                            ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                            : 'text-slate-300 dark:text-slate-700'
                        }`}
                      />
                      <span className={p.hasPublicWeb ? '' : 'text-slate-400 dark:text-slate-500'}>
                        {p.hasPublicWeb ? tt('sub.featWhiteLabel') : tt('sub.featInternalOnly')}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 ${
                          p.hasCustomDomain
                            ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                            : 'text-slate-300 dark:text-slate-700'
                        }`}
                      />
                      <span className={p.hasCustomDomain ? '' : 'text-slate-400 dark:text-slate-500'}>
                        {p.hasCustomDomain ? tt('sub.featCustomDomain') : tt('sub.featSubdomain')}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 ${
                          p.hasSmartCourtAutomation
                            ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                            : 'text-slate-300 dark:text-slate-700'
                        }`}
                      />
                      <span
                        className={
                          p.hasSmartCourtAutomation ? '' : 'text-slate-400 dark:text-slate-500'
                        }
                      >
                        {p.hasSmartCourtAutomation ? tt('sub.featIot') : tt('sub.featStandard')}
                      </span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handlePlanChange(p.id)}
                  disabled={isCurrent}
                  className={`w-full min-h-[44px] py-2.5 px-4 rounded-full text-xs font-bold transition ${
                    isCurrent
                      ? 'bg-slate-100 dark:bg-[#071220] text-slate-500 dark:text-[#B7F229] cursor-default border border-slate-200/80 dark:border-[#1A314D]'
                      : 'bg-slate-50 hover:bg-[#0B1A2D] hover:text-white dark:bg-[#071220] dark:hover:bg-[#B7F229] dark:hover:text-[#0B1A2D] text-[#0B1A2D] dark:text-slate-200 border border-slate-200 dark:border-[#1A314D] cursor-pointer active:scale-95'
                  }`}
                >
                  {isCurrent ? tt('sub.currentBtn') : tt('sub.changePlan')}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          4. HISTORIAL DE FACTURAS DE SOFTWARE (LISTA LIMPIA SIN CAJAS DOBLES)
          ===================================================================== */}
      <section className={`${ADMIN_CARD_CLASS} shadow-2xs overflow-hidden mb-8`}>
        <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
              {tt('sub.invoicesTitle')}
            </h2>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
              {tt('sub.invoicesSubtitle')}
            </p>
          </div>
          <span className="text-[11px] font-bold text-[#64748B] dark:text-slate-400">PDF</span>
        </div>

        <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
          {invoices.map((inv) => {
            const invDateFormatted = formatAdminDate(adminLanguage, inv.dateIso);
            const invAmountFormatted = formatAdminCurrency(adminLanguage, inv.amountNum, currency);
            return (
            <div
              key={inv.id}
              className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs hover:bg-[#F5F7F8]/70 dark:hover:bg-[#132A45]/40 transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-white shrink-0">
                  {inv.id}
                </span>
                <span className="tabular-nums text-[#64748B] dark:text-slate-400 shrink-0">{invDateFormatted}</span>
                <span className="text-[#64748B] dark:text-slate-300 hidden sm:inline truncate">
                  {inv.plan}
                </span>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3">
                <span className="font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                  {invAmountFormatted}
                </span>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] text-[10px] font-bold">
                    {inv.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const numericAmount = inv.amountNum;
                      setSelectedSubInvoiceDoc({
                        kind: 'factura',
                        id: inv.id,
                        number: inv.id,
                        title: tt('sub.invoiceTitleDoc', { plan: inv.plan }),
                        subtitle: tt('sub.invoiceSubtitleDoc'),
                        issueDate: invDateFormatted,
                        statusLabel: inv.status,
                        statusTone: 'paid',
                        paymentMethodLabel: tt('sub.cardEnding', { brand: cardBrand, last4: cardLast4 }),
                        issuer: {
                          label: tt('sub.issuerLabel'),
                          name: 'Setmio Sports Cloud S.L.',
                          taxId: 'NIF: B70889911',
                          address: 'Av. de la Marina 42, A Coruña',
                          email: 'facturacion@setmio.com',
                        },
                        recipient: {
                          label: tt('sub.clientLabel'),
                          name: currentTenant.name,
                          taxId: `${getCountryFiscalProfile(currentTenant.country).isSpain ? 'CIF' : getCountryFiscalProfile(currentTenant.country).taxIdShort}: ${currentTenant.taxId || (getCountryFiscalProfile(currentTenant.country).isSpain ? VERIFACTU_EMITTER_NIF : '—')}`,
                          address: currentTenant.address,
                          email: currentTenant.contactEmail,
                        },
                        items: [
                          {
                            id: inv.id,
                            description: tt('sub.itemDesc', { plan: inv.plan }),
                            subtitle: tt('sub.itemSub', { count: activeVenuesCount, unit: activeVenuesCount === 1 ? tt('sub.venueOne') : tt('sub.venueMany') }),
                            quantity: 1,
                            unitPrice: Number((numericAmount / (1 + getCountryFiscalProfile(currentTenant.country).defaultTaxRate / 100)).toFixed(2)),
                            taxPercent: getCountryFiscalProfile(currentTenant.country).defaultTaxRate,
                            total: numericAmount,
                          },
                        ],
                        subtotal: Number((numericAmount / (1 + getCountryFiscalProfile(currentTenant.country).defaultTaxRate / 100)).toFixed(2)),
                        taxLabel: getCountryFiscalProfile(currentTenant.country).isSpain
                          ? tt('sub.vat21')
                          : `${getCountryFiscalProfile(currentTenant.country).taxName} (${getCountryFiscalProfile(currentTenant.country).defaultTaxRate}%)`,
                        taxAmount: Number((numericAmount - numericAmount / (1 + getCountryFiscalProfile(currentTenant.country).defaultTaxRate / 100)).toFixed(2)),
                        total: numericAmount,
                        shareRecipientHint: currentTenant.contactEmail,
                      });
                    }}
                    className="w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0 text-[#64748B] hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-[#B7F229] hover:bg-[#F5F7F8] dark:hover:bg-[#071220] transition cursor-pointer"
                    title={tt('sub.viewDownload')}
                    aria-label={tt('sub.viewInvoiceAria', { id: inv.id })}
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          SHEET: ACTUALIZAR MÉTODO DE PAGO
          ===================================================================== */}
      <AdminTaskSheet
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        title={tt('sub.updatePayment')}
        subtitle={tt('sub.modalSubtitle')}
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setIsPaymentModalOpen(false)}
              className={ADMIN_BTN_SECONDARY}
            >
              {tt('common.cancel')}
            </button>
            <button type="submit" form="subscription-payment-form" className={ADMIN_BTN_PRIMARY}>
              {tt('sub.saveCard')}
            </button>
          </div>
        }
      >
        <form id="subscription-payment-form" onSubmit={handleSavePaymentMethod} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-300 mb-1.5">
              {tt('sub.cardHolder')}
            </label>
            <input
              type="text"
              required
              value={cardHolder}
              onChange={(e) => setCardHolder(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-300 mb-1.5">
                {tt('sub.cardBrand')}
              </label>
              <select
                value={cardBrand}
                onChange={(e) => setCardBrand(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="Mastercard">Mastercard</option>
                <option value="Visa">Visa</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-300 mb-1.5">
                {tt('sub.cardLast4')}
              </label>
              <input
                type="text"
                required
                maxLength={4}
                pattern="\d{4}"
                value={cardLast4}
                onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              />
            </div>

            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-300 mb-1.5">
                {tt('sub.cardExpiry')}
              </label>
              <input
                type="text"
                required
                value={cardExpiry}
                onChange={(e) => setCardExpiry(e.target.value)}
                placeholder="09/28"
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              />
            </div>
          </div>
        </form>
      </AdminTaskSheet>
      <AdminDocumentViewer
        isOpen={Boolean(selectedSubInvoiceDoc)}
        onClose={() => setSelectedSubInvoiceDoc(null)}
        documentData={selectedSubInvoiceDoc}
      />
    </div>
  );
};

export default AdminSubscription;
