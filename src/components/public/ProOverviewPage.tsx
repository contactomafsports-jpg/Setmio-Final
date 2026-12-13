import React, { useEffect, useState } from 'react';
import {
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

const PRO_BTN_SECONDARY_ADAPTIVE =
  'inline-flex w-full sm:w-auto max-w-full min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-[#0B1A2D] dark:border-white bg-transparent hover:bg-[#0B1A2D]/5 dark:hover:bg-white/10 text-[#0B1A2D] dark:text-white font-semibold text-sm px-6 py-[13px] transition-colors duration-200 motion-reduce:transition-none cursor-pointer active:scale-[0.98] whitespace-nowrap text-center leading-snug';

const PRO_BTN_SECONDARY_ON_DARK =
  'inline-flex w-full sm:w-auto max-w-full min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-white bg-transparent hover:bg-white/15 text-white font-semibold text-sm px-6 py-[13px] transition-colors duration-200 motion-reduce:transition-none cursor-pointer active:scale-[0.98] whitespace-nowrap text-center leading-snug';

export function ProOverviewPage({
  onBack: _onBack,
  onOpenDemo: _onOpenDemo,
  onOpenRegister: _onOpenRegister,
}: ProOverviewPageProps) {
  const { setPublicPage, language } = useApp();
  const reducedMotion = usePrefersReducedMotion();
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  void _onBack;
  void _onOpenDemo;
  void _onOpenRegister;

  const common = getCorporateCommon(language);
  const copy = getProOverviewCopy(language);
  const homeLoc = getHomeLocalized(language);
  const platformCopy = homeLoc.platformSection;
  const laptopMockup = homeLoc.proSection.laptopMockup;
  const ex = homeLoc.extras;

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = common.pageTitles.pro;
    }
  }, [common.pageTitles.pro]);

  const navigate = (path: string, page: PublicPage, e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    navigateCorporateRoute(path, page, setPublicPage);
  };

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

  return (
    <div className="bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white transition-colors duration-200 overflow-x-clip">
      {/* 1. HERO VISION GENERAL SETMIO PRO — Imagen club real + interfaz Pro + CTAs */}
      <section className="relative border-b border-[#E5E7EB] dark:border-white/[0.12] py-7 sm:py-12 lg:py-14 overflow-hidden">
        <CorporateContainer className="space-y-6 sm:space-y-8">
          <nav
            aria-label={common.breadcrumbs.ariaLabel}
            className="flex items-center gap-1.5 text-xs whitespace-nowrap min-w-0"
          >
            <a
              href="/"
              onClick={(e) => navigate('/', 'home', e)}
              className="inline-flex min-h-[44px] sm:min-h-0 items-center font-medium text-[#64748B] dark:text-white/70 hover:text-[#0B1A2D] dark:hover:text-white transition-colors cursor-pointer shrink-0"
            >
              {common.breadcrumbs.home}
            </a>
            <ChevronRight
              className="w-3.5 h-3.5 text-[#64748B]/70 dark:text-white/45 shrink-0 rtl:rotate-180"
              aria-hidden="true"
            />
            <span className="font-semibold text-[#0B1A2D] dark:text-white">
              {copy.breadcrumbCurrent}
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-5 min-w-0 text-start animate-float-in motion-reduce:animate-none">
              <CorporateEyebrow accent="lime">{copy.heroEyebrow}</CorporateEyebrow>

              <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.06] font-display text-balance">
                {copy.heroTitle}
              </h1>

              <p className="text-sm sm:text-base lg:text-[17px] text-[#64748B] dark:text-white/80 leading-relaxed max-w-xl">
                {copy.heroSubtitle}
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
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
                  className={PRO_BTN_SECONDARY_ADAPTIVE}
                >
                  <span>{copy.secondaryCta}</span>
                </a>
              </div>
            </div>

            {/* Visual hero: Real club image + Setmio Pro floating management card */}
            <div className="lg:col-span-6 min-w-0 animate-float-in motion-reduce:animate-none">
              <div className="relative rounded-[24px] overflow-hidden border border-[#E5E7EB] dark:border-white/[0.16] bg-[#0B1A2D] shadow-xl shadow-[#0B1A2D]/12 dark:shadow-[0_16px_40px_rgba(0,0,0,0.45)]">
                <div className="relative aspect-[4/3] sm:aspect-[16/11] w-full overflow-hidden bg-[#0B1A2D]">
                  {!heroImgFailed && (
                    <img
                      src="/media/setmio-pro-fondo.jpg"
                      alt={copy.heroImageAlt}
                      fetchPriority="high"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-cover object-[50%_55%]"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,26,45,0.12)_0%,rgba(11,26,45,0.45)_52%,rgba(11,26,45,0.92)_100%)]"
                  />

                  <div className="absolute top-3.5 start-3.5 end-3.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#0B1A2D]/85 backdrop-blur-md border border-white/15 px-3 py-1.5 text-[11px] font-bold text-white">
                      <span className="w-2 h-2 rounded-full bg-[#B7F229]" aria-hidden="true" />
                      <span>{copy.heroClubBadge}</span>
                    </span>
                    <span className="hidden sm:inline-flex items-center rounded-full bg-white/15 backdrop-blur-md border border-white/15 px-3 py-1 text-[11px] font-semibold text-white">
                      {ex.sampleView}
                    </span>
                  </div>
                </div>

                {/* Live Setmio Pro interface preview strip overlaid cleanly at bottom */}
                <div className="sm:absolute sm:bottom-4 sm:inset-x-4 rounded-none sm:rounded-2xl bg-[#0B1A2D] sm:bg-[#0B1A2D]/95 sm:backdrop-blur-md border-t sm:border border-white/[0.16] p-4 sm:p-4.5 text-white space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-b border-white/[0.12] pb-2.5">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0">
                      <SetmioLogo variant="horizontal" theme="dark" size="xs" showSubtitle={false} />
                      <span className="hidden sm:inline text-white/30">|</span>
                      <span className="text-[11px] font-semibold text-white/85 leading-snug">
                        {laptopMockup.clubName}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#B7F229] shrink-0">
                      {ex.sampleDataToday}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 min-[440px]:grid-cols-3 gap-2 sm:gap-2.5">
                    <div className="rounded-xl bg-white/[0.06] border border-white/[0.12] px-2.5 sm:px-3 py-2 min-w-0">
                      <div className="text-[11px] text-white/75 leading-snug">
                        {laptopMockup.bookingsTodayLabel}
                      </div>
                      <div className="text-sm sm:text-base font-extrabold font-mono tabular-nums text-white mt-0.5 leading-tight">
                        {laptopMockup.bookingsTodayValue}
                      </div>
                    </div>

                    <div className="rounded-xl bg-white/[0.06] border border-white/[0.12] px-2.5 sm:px-3 py-2 min-w-0">
                      <div className="text-[11px] text-white/75 leading-snug">
                        {laptopMockup.activePlayersLabel}
                      </div>
                      <div className="text-sm sm:text-base font-extrabold font-mono tabular-nums text-white mt-0.5 leading-tight">
                        {laptopMockup.activePlayersValue}
                      </div>
                    </div>

                    <div className="rounded-xl bg-white/[0.06] border border-white/[0.12] px-2.5 sm:px-3 py-2 min-w-0">
                      <div className="text-[11px] text-white/75 leading-snug">
                        {laptopMockup.monthlyRevenueLabel}
                      </div>
                      <div className="text-sm sm:text-base font-extrabold font-mono tabular-nums text-[#B7F229] mt-0.5 leading-tight">
                        {laptopMockup.monthlyRevenueValue}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CorporateContainer>
      </section>

      {/* 2. BLOQUES DE PLATAFORMA REUTILIZADOS DE INICIO — Marca blanca, Web pública, Asistente IA omnicanal, App clientes/personal */}
      <section className="py-12 sm:py-18 bg-[#F5F7F8] dark:bg-white/[0.03] border-b border-[#E5E7EB] dark:border-white/[0.12]">
        <CorporateContainer className="space-y-8 sm:space-y-10">
          <FeaturesRevealBlock reducedMotion={reducedMotion}>
            <div className="max-w-3xl space-y-2.5 text-start">
              <CorporateEyebrow accent="lime">{copy.platformEyebrow}</CorporateEyebrow>
              <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.12] font-display text-balance">
                {copy.platformTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#64748B] dark:text-white/75 leading-relaxed max-w-2xl">
                {copy.platformSubtitle}
              </p>
            </div>
          </FeaturesRevealBlock>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* 1. Marca blanca + Web pública propia */}
            <FeaturesRevealBlock reducedMotion={reducedMotion} className="flex">
              <article className="w-full p-6 sm:p-7 rounded-[24px] bg-white dark:bg-white/[0.05] border border-[#E5E7EB] dark:border-white/[0.12] flex flex-col justify-between gap-6">
                <div className="space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-white/[0.10] text-[#B7F229] flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white font-display">
                    {platformCopy.whiteLabel.title}
                  </h3>
                  <p className="text-sm text-[#64748B] dark:text-white/75 leading-relaxed">
                    {platformCopy.whiteLabel.description}
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="grid grid-cols-1 min-[370px]:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-2xl bg-[#0B1A2D] border border-white/[0.14] text-white space-y-2.5">
                      <div className="text-[10px] font-semibold text-white/75">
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

                    <div className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#0B1A2D]/85 border border-[#E5E7EB] dark:border-white/[0.14] space-y-2.5">
                      <div className="text-[10px] font-semibold text-[#64748B] dark:text-white/70">
                        {platformCopy.whiteLabel.clubViewLabel}
                      </div>
                      <div className="flex items-start gap-1.5 min-w-0 min-h-[1.25rem]">
                        <span className="w-4 h-4 rounded-md bg-[#0B1A2D] dark:bg-white text-white dark:text-[#0B1A2D] text-[9px] font-black flex items-center justify-center shrink-0 mt-0.5">
                          C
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

                  <div className="rounded-xl bg-[#F5F7F8] dark:bg-[#0B1A2D]/70 border border-[#E5E7EB] dark:border-white/[0.12] px-3.5 py-2.5 flex items-center justify-between gap-2 text-[11px] font-mono text-[#64748B] dark:text-white/75">
                    <span className="flex items-center gap-2 min-w-0">
                      <Globe className="w-3.5 h-3.5 shrink-0 text-[#0B1A2D] dark:text-[#B7F229]" />
                      <span className="truncate">{platformCopy.publicWeb.domainPreview}</span>
                    </span>
                    <span className="text-[10px] font-sans font-semibold shrink-0">
                      {platformCopy.publicWeb.title}
                    </span>
                  </div>
                </div>
              </article>
            </FeaturesRevealBlock>

            {/* 2. App para clientes y personal */}
            <FeaturesRevealBlock delayMs={70} reducedMotion={reducedMotion} className="flex">
              <article className="w-full p-6 sm:p-7 rounded-[24px] bg-white dark:bg-white/[0.05] border border-[#E5E7EB] dark:border-white/[0.12] flex flex-col justify-between gap-6">
                <div className="space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-white/[0.10] text-[#B7F229] flex items-center justify-center">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white font-display">
                    {platformCopy.appCard.title}
                  </h3>
                  <p className="text-sm text-[#64748B] dark:text-white/75 leading-relaxed">
                    {platformCopy.appCard.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 min-[370px]:grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-[#F5F7F8] dark:bg-[#0B1A2D]/85 border border-[#E5E7EB] dark:border-white/[0.14] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#0B1A2D] dark:text-[#B7F229]">
                        {platformCopy.appCard.clientsLabel}
                      </span>
                      <Smartphone className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                    </div>
                    <div className="text-xs font-extrabold text-[#0B1A2D] dark:text-white">
                      {ex.clientCardTitle}
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-white/75 leading-snug">
                      {ex.clientCardSub}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#0B1A2D] border border-white/[0.14] text-white space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#B7F229]">
                        {platformCopy.appCard.staffLabel}
                      </span>
                      <Users className="w-3.5 h-3.5 text-[#B7F229] shrink-0" />
                    </div>
                    <div className="text-xs font-extrabold text-white">
                      {ex.staffCardTitle}
                    </div>
                    <div className="text-[11px] text-white/75 leading-snug">
                      {ex.staffCardSub}
                    </div>
                  </div>
                </div>
              </article>
            </FeaturesRevealBlock>
          </div>

          {/* 3. Asistente IA omnicanal bajo marca blanca del club */}
          <FeaturesRevealBlock delayMs={110} reducedMotion={reducedMotion}>
            <article className="rounded-[24px] bg-white dark:bg-white/[0.05] border border-[#E5E7EB] dark:border-white/[0.12] p-6 sm:p-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                <div className="lg:col-span-6 space-y-3">
                  <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#8B5CF6] dark:text-white">
                    <Sparkles className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                    <span>{platformCopy.aiAgent.agentName}</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#0B1A2D] dark:text-white font-display leading-snug">
                    {platformCopy.aiAgentCard.title}
                  </h3>
                  <p className="text-sm text-[#64748B] dark:text-white/75 leading-relaxed">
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
                        className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#0B1A2D]/85 border border-[#E5E7EB] dark:border-white/[0.14] flex items-center justify-between gap-2.5 min-w-0"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                              isWhatsapp
                                ? 'bg-[#B7F229] text-[#0B1A2D]'
                                : 'bg-white dark:bg-white/[0.10] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-white/10'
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
                              : 'text-[#64748B] dark:text-white/75'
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
          </FeaturesRevealBlock>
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
              <p className="text-sm sm:text-base text-[#64748B] dark:text-white/75 leading-relaxed max-w-2xl">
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
                className="group w-full p-6 sm:p-7 rounded-[24px] bg-[#F5F7F8] dark:bg-white/[0.04] border border-[#E5E7EB] dark:border-white/[0.12] md:hover:border-[#0B1A2D]/40 dark:md:hover:border-[#B7F229]/60 md:hover:-translate-y-0.5 md:hover:shadow-md md:hover:shadow-[#0B1A2D]/5 dark:md:hover:shadow-black/25 transition-[transform,border-color,box-shadow] duration-200 motion-reduce:transform-none motion-reduce:transition-none flex flex-col justify-between gap-6 text-start"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-white/[0.10] text-[#B7F229] flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-bold font-mono text-[#0B1A2D] dark:text-[#B7F229]">
                      {copy.exits.profiles.badge}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white font-display">
                    {copy.exits.profiles.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#64748B] dark:text-white/75 leading-relaxed">
                    {copy.exits.profiles.desc}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E5E7EB] dark:border-white/[0.10] flex items-center justify-between gap-2 text-sm font-bold text-[#0B1A2D] dark:text-[#B7F229]">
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
                className="group w-full p-6 sm:p-7 rounded-[24px] bg-[#F5F7F8] dark:bg-white/[0.04] border border-[#E5E7EB] dark:border-white/[0.12] md:hover:border-[#0B1A2D]/40 dark:md:hover:border-[#B7F229]/60 md:hover:-translate-y-0.5 md:hover:shadow-md md:hover:shadow-[#0B1A2D]/5 dark:md:hover:shadow-black/25 transition-[transform,border-color,box-shadow] duration-200 motion-reduce:transform-none motion-reduce:transition-none flex flex-col justify-between gap-6 text-start"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-white/[0.10] text-[#B7F229] flex items-center justify-center shrink-0">
                      <Layers className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-bold font-mono text-[#0B1A2D] dark:text-[#B7F229]">
                      {copy.exits.modules.badge}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-[#0B1A2D] dark:text-white font-display">
                    {copy.exits.modules.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#64748B] dark:text-white/75 leading-relaxed">
                    {copy.exits.modules.desc}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E5E7EB] dark:border-white/[0.10] flex items-center justify-between gap-2 text-sm font-bold text-[#0B1A2D] dark:text-[#B7F229]">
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
                className="group w-full p-6 sm:p-7 rounded-[24px] bg-[#0B1A2D] dark:bg-white/[0.06] border border-[#0B1A2D] dark:border-white/[0.18] text-white md:hover:border-[#B7F229] md:hover:-translate-y-0.5 md:hover:shadow-md md:hover:shadow-[#0B1A2D]/15 transition-[transform,border-color,box-shadow] duration-200 motion-reduce:transform-none motion-reduce:transition-none flex flex-col justify-between gap-6 text-start"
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
                  <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                    {copy.exits.pricing.desc}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/[0.14] flex items-center justify-between gap-2 text-sm font-bold text-[#B7F229]">
                  <span className="group-hover:underline underline-offset-4">
                    {copy.exits.pricing.cta}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none rtl:rotate-180" />
                </div>
              </a>
            </FeaturesRevealBlock>
          </div>

          {/* Discreet link to Domótica hardware automation */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F5F7F8] dark:bg-white/[0.04] border border-[#E5E7EB] dark:border-white/[0.12] px-5 py-3.5 text-xs sm:text-sm">
            <div className="flex items-center gap-2.5 text-[#64748B] dark:text-white/75">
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
            <div className="rounded-3xl bg-[#0B1A2D] dark:bg-white/[0.05] border border-[#0B1A2D] dark:border-white/25 dark:shadow-[0_16px_36px_rgba(0,0,0,0.45)] pt-10 sm:pt-14 lg:pt-16 pb-8 sm:pb-12 lg:pb-14 px-7 sm:px-12 lg:px-14 text-white">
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
